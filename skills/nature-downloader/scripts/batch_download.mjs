#!/usr/bin/env node
// Institution-neutral literature downloader with strict campus-IP anti-ban safeguards.
//
// Runs the whole chain inside Node + the web-access CDP proxy, so large data
// (search DOMs, PDF bytes) never enters the agent's context. Only compact
// per-paper status is printed.
//
// Campus IP Safety Policy:
//   - Official Publisher APIs (Elsevier, Springer Nature, IEEE with valid keys) and
//     dedicated public open repositories (PMC, arXiv, non-publisher OA repositories)
//     support batch --dois downloads because APIs enforce their own quotas and public
//     repositories do not consume institutional subscriptions.
//   - Institutional browser routes (Web Access, CNKI, browser SI) are strictly capped
//     at 3 papers per run, guarded by cross-process cooldowns, rolling hourly/daily
//     quotas, and a persistent 24-hour circuit breaker on any anti-bot/403/429 signal.
//   - Automated Web of Science (--topic) scraping and automatic CAPTCHA/slider/robot
//     bypass are permanently disabled to prevent publisher warnings against universities.
//
// Usage:
//   Every download requires exactly one of --si / --no-si.
//   node batch_download.mjs --dois 10.x/a,10.y/b --out <dir> --no-si
//   node batch_download.mjs --title "<exact title>" --out <dir> --no-si
//   node batch_download.mjs --pdf-url "https://..." --title "<title>" --out <dir> --no-si
//   node batch_download.mjs --guard-status
//   node batch_download.mjs --reset-circuit-breaker [bucket|all]
//   options: [--proxy http://127.0.0.1:3456] [--debug] [--legacy-status]

import fs from "node:fs";
import crypto from "node:crypto";
import path from "node:path";
import { pathToFileURL } from "node:url";
import {
  DEFAULT_PROXY,
  healthCheck,
  evalJs,
  newTab,
  navigate,
  closeTab,
  sleep,
  waitForComplete,
} from "./lib/cdp-utils.mjs";
import { classifyWall, STATUS, isSuccess } from "./lib/status-codes.mjs";
import { fetchToFile, fetchAnyToFile } from "./lib/pdf-utils.mjs";
import {
  discoveryUrlFromConfig,
  loadSchoolConfig,
  schoolSummary,
} from "./lib/school-config.mjs";
import { findArxivByTitle } from "./lib/open-access.mjs";
import { safeArticleTitle } from "./lib/wos-supporting-information.mjs";
import {
  DEFAULT_CNKI_URL,
  createCnkiTransport,
  downloadCnkiDirectUrl,
  downloadCnkiTitle,
} from "./lib/cnki.mjs";
import {
  classifyPublisher,
  chooseDirectUrlRoute,
  hasUsablePublisherCredentials,
  isInstitutionalBrowserProvider,
  parseSiChoice,
  chooseRoute,
  isChineseLiterature,
} from "./lib/routing.mjs";
import { fetchCrossrefByDoi, findCrossrefByTitle } from "./lib/metadata.mjs";
import { downloadOpenAccessArticle } from "./lib/open-access-provider.mjs";
import { downloadPublisherArticle } from "./lib/publisher-providers.mjs";
import { providerCredentials } from "./lib/credentials.mjs";
import { loadSettings } from "./lib/settings.mjs";
import { saveFullTextResponse } from "./lib/direct-download.mjs";
import { writeManifest } from "./lib/manifest.mjs";
import {
  INSTITUTIONAL_LIMITS,
  createInstitutionalGuard,
  getGuardStatus,
  jitterMs,
  normalizeInstitutionalBucket,
  resetCircuitBreaker,
} from "./lib/institutional-guard.mjs";

export function parseArgs(argv) {
  const a = {
    out: ".",
    si: false,
    noSi: false,
    proxy: DEFAULT_PROXY,
    debug: false,
    legacyStatus: false,
    guardStatus: false,
    resetCircuitBreaker: null,
  };
  for (let i = 2; i < argv.length; i++) {
    const k = argv[i];
    if (k === "--topic") a.topic = argv[++i];
    else if (k === "--title") a.title = argv[++i];
    else if (k === "--pdf-url") a.pdfUrl = argv[++i];
    else if (k === "--open-access") a.openAccess = true;
    else if (k === "--cnki-url") a.cnkiUrl = argv[++i];
    else if (k === "--cnki-format") a.cnkiFormat = argv[++i];
    else if (k === "--dois") a.dois = argv[++i].split(",").map((s) => s.trim()).filter(Boolean);
    else if (k === "--count") a.count = Number(argv[++i]);
    else if (k === "--out") a.out = argv[++i];
    else if (k === "--si") a.si = true;
    else if (k === "--no-si") a.noSi = true;
    else if (k === "--language") a.language = argv[++i];
    else if (k === "--route") a.route = argv[++i];
    else if (k === "--unpaywall-email") a.unpaywallEmail = argv[++i];
    else if (k === "--source-url") a.sourceUrl = argv[++i];
    else if (k === "--api-fallback-web") a.apiFallbackWeb = true;
    else if (k === "--no-api-fallback-web") a.apiFallbackWeb = false;
    else if (k === "--api-fallback-web-for") a.apiFallbackWebFor = argv[++i].split(",").map((s) => s.trim()).filter(Boolean);
    else if (k === "--no-api-fallback-web-for") a.noApiFallbackWebFor = argv[++i].split(",").map((s) => s.trim()).filter(Boolean);
    else if (k === "--proxy") a.proxy = argv[++i].replace(/\/$/, "");
    else if (k === "--debug") a.debug = true;
    else if (k === "--legacy-status") a.legacyStatus = true;
    else if (k === "--guard-status") a.guardStatus = true;
    else if (k === "--reset-circuit-breaker") {
      const next = argv[i + 1];
      if (next && !next.startsWith("--")) {
        a.resetCircuitBreaker = argv[++i];
      } else {
        a.resetCircuitBreaker = "all";
      }
    } else throw new Error("unknown arg " + k);
  }
  if (a.guardStatus || a.resetCircuitBreaker !== null) return a;
  if (a.topic) {
    throw new Error(
      "--topic Web of Science scraping is disabled to prevent campus IP warnings. Search via open metadata APIs (such as Crossref or nature-academic-search) and pass explicit --dois or --title instead."
    );
  }
  const primaryModes = [a.pdfUrl, a.dois?.length].filter(Boolean).length;
  if (primaryModes > 1 || (a.title && a.dois?.length)) {
    throw new Error("--pdf-url and --dois are mutually exclusive; --title may accompany --pdf-url");
  }
  if (a.cnkiFormat && !["pdf", "any"].includes(a.cnkiFormat)) {
    throw new Error("--cnki-format must be pdf or any");
  }
  if (a.route && !["cnki", "open_access", "elsevier", "springer_nature", "ieee", "web_access"].includes(a.route)) {
    throw new Error("--route must be cnki, open_access, elsevier, springer_nature, ieee, or web_access");
  }
  parseSiChoice(a);
  if (!a.title && !a.pdfUrl && !a.dois?.length) {
    throw new Error("one of --title, --pdf-url, or --dois is required");
  }
  if (a.count !== undefined && (!Number.isInteger(a.count) || a.count < 1)) {
    throw new Error("--count must be a positive integer");
  }
  if (a.route && isInstitutionalBrowserProvider(a.route) && a.dois?.length) {
    const effective = selectBatchDois(a.dois, a.count);
    if (effective.length > INSTITUTIONAL_LIMITS.MAX_PER_RUN) {
      throw new Error(
        `Institutional route "${a.route}" is hard-limited to at most ${INSTITUTIONAL_LIMITS.MAX_PER_RUN} DOIs per run to protect campus IP access (received ${effective.length}).`
      );
    }
  }
  return a;
}

export function selectBatchDois(dois = [], count) {
  const unique = [...new Set(dois)];
  return count === undefined ? unique : unique.slice(0, count);
}

function cnkiUrlFromConfig(config, argUrl) {
  return (
    argUrl ||
    config?.discovery?.cnki_url ||
    config?.discovery?.cnki ||
    DEFAULT_CNKI_URL
  );
}

async function captureBrowserFullTextHtml(proxy, tab, outDir, doi, fallbackTitle = "") {
  const raw = await evalJs(
    proxy,
    tab,
    `(()=>{const root=document.querySelector('article,.article-body,.article__body,.c-article-body,#body,#fulltext');if(!root)return '';const text=(root.innerText||'').trim();if(text.length<500)return '';const title=document.querySelector('meta[name=citation_title]')?.content||document.querySelector('h1')?.innerText||${JSON.stringify(fallbackTitle)};return JSON.stringify({title,html:'<!doctype html><meta charset="utf-8"><title>'+String(title).replace(/[<&]/g,'')+'</title>'+root.outerHTML});})()`
  ).catch(() => "");
  if (!raw) return null;
  const value = JSON.parse(raw);
  const safe = safeArticleTitle(value.title || fallbackTitle || doi);
  const file = path.join(outDir, "FullText", `${safe}.html`);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, value.html, "utf8");
  return { file, bytes: Buffer.byteLength(value.html), format: "html", status: STATUS.FULL_TEXT_HTML_AVAILABLE };
}

// --- Download main PDF (and optionally SI) for a DOI via the authenticated browser ---
// Never attempts automated CAPTCHA/slider/robot bypass: any wall stops immediately so
// the caller trips the 24-hour institutional circuit breaker.
async function downloadDoi(proxy, doi, outDir, wantSi, debug, { bundleTitle = "" } = {}) {
  const tab = (await newTab(proxy, "https://doi.org/" + doi)).targetId;
  try {
    const info = await waitForComplete(proxy, tab);
    const wall = classifyWall(info.url || "", info.title || "");
    if (wall) {
      if (debug) process.stderr.write(`[debug][doi] wall detected: ${wall.status} "${wall.reason}" — stopping immediately\n`);
      return {
        doi,
        status: wall.status,
        url: info.url,
        reason: wall.reason,
      };
    }
    // Poll briefly: publisher landings often JS-redirect (e.g. linkinghub -> sciencedirect)
    // and inject citation_pdf_url late.
    let meta = {};
    for (let i = 0; i < 4; i++) {
      await sleep(1200);
      meta = JSON.parse(
        (await evalJs(
          proxy,
          tab,
          `(()=>{
        const m=document.querySelector('meta[name=citation_pdf_url]');
        const cand=[]; if(m&&m.content)cand.push(m.content);
        document.querySelectorAll('a').forEach(a=>{const h=a.href||'';if(/\\/pdf|pdfdirect|pdfft|\\.pdf(\\?|$)|\\/doi\\/epdf/i.test(h))cand.push(h);});
        const articleTitle=document.querySelector('meta[name=citation_title]')?.content||document.querySelector('meta[property="og:title"]')?.content||document.querySelector('h1')?.innerText||'';
        return JSON.stringify({cand:[...new Set(cand)].slice(0,4),title:document.title||'',articleTitle,url:location.href,body:(document.body.innerText||'').slice(0,240)});
      })()`
        )) || "{}"
      );
      const w = classifyWall(meta.url || "", meta.title || "", meta.body || "");
      if (w) {
        if (debug) process.stderr.write(`[debug][doi] meta-stage wall: ${w.status} "${w.reason}" — stopping immediately\n`);
        return {
          doi,
          status: w.status,
          url: meta.url,
          reason: w.reason,
        };
      }
      if (meta.cand && meta.cand.length) break;
    }
    // Publisher quirk: Wiley's citation_pdf_url/epdf opens a viewer, not raw bytes.
    // The pdfdirect?download=true endpoint returns the actual PDF in the same session.
    if (/wiley\.com/i.test(meta.url || "") || (meta.cand || []).some((c) => /wiley\.com/i.test(c))) {
      meta.cand = [
        `https://onlinelibrary.wiley.com/doi/pdfdirect/${doi}?download=true`,
        ...(meta.cand || []),
      ];
    }
    if (!meta.cand || !meta.cand.length) {
      const html = await captureBrowserFullTextHtml(proxy, tab, outDir, doi, bundleTitle || meta.articleTitle || "");
      if (html) return { doi, ...html, via: meta.url, provider: "web_access", accessMode: "institution_browser" };
      if (debug) {
        process.stderr.write(
          `[debug][doi] ${doi} no PDF candidates. url=${meta.url||'?'} title=${meta.title||'?'}\n`
        );
      }
      return { doi, status: STATUS.NO_AUTHORIZED_PDF_FOUND, url: meta.url };
    }

    const safe = doi.replace(/[\/:*?"<>|]/g, "_");
    const pdfPath = path.join(outDir, "PDFs", safe + ".pdf");
    const candidates = meta.cand.slice(0, INSTITUTIONAL_LIMITS.MAX_PDF_CANDIDATES);
    for (let idx = 0; idx < candidates.length; idx += 1) {
      if (idx > 0) await sleep(INSTITUTIONAL_LIMITS.PDF_CANDIDATE_DELAY_MS);
      const pdfUrl = candidates[idx];
      const got = await fetchToFile(proxy, tab, pdfUrl, pdfPath);
      if (got.ok) {
        const res = {
          doi,
          status: STATUS.DOWNLOADED,
          file: got.file,
          bytes: got.bytes,
          via: meta.url,
        };
        if (wantSi) {
          const si = await downloadSi(proxy, tab, meta.url, doi, outDir);
          res.si = si;
          if ((si?.downloaded || si?.count || 0) > 0) res.status = STATUS.DOWNLOADED_WITH_SI;
        }
        return res;
      }
      if (got.httpStatus === 429) {
        return { doi, status: STATUS.RATE_LIMITED, url: meta.url, reason: "Publisher PDF endpoint returned HTTP 429" };
      }
      if (got.httpStatus === 403) {
        return { doi, status: STATUS.PUBLISHER_BLOCKED_WAITING_USER, url: meta.url, reason: "Publisher PDF endpoint returned HTTP 403" };
      }
    }
    return { doi, status: STATUS.PDF_FETCH_FAILED, url: meta.url };
  } finally {
    await closeTab(proxy, tab);
  }
}

async function downloadDirectUrl(pdfUrl, outDir, title = "") {
  const response = await fetch(pdfUrl, { headers: { Accept: "application/pdf, text/html, application/xml" }, signal: AbortSignal.timeout(60000) });
  const saved = await saveFullTextResponse(response, { outDir, title, source: pdfUrl });
  if (!saved.ok) return { title, status: STATUS.PDF_FETCH_FAILED, url: pdfUrl, err: saved.reason || `HTTP ${saved.httpStatus}` };
  return {
    title,
    status: saved.format === "pdf"
      ? STATUS.OPEN_ACCESS_DOWNLOADED
      : saved.format === "html"
        ? STATUS.FULL_TEXT_HTML_AVAILABLE
        : STATUS.NATIVE_FULLTEXT_DOWNLOADED,
    provider: "direct_url",
    accessMode: "open_access",
    ...saved,
  };
}

async function downloadSi(proxy, tab, landingUrl, doi, outDir, { sleepImpl = sleep } = {}) {
  // Single-paper bounded SI download: max 5 files, human-paced 4-8s between attachments,
  // reject HTML challenges, and stop immediately on 403/429/block.
  await navigate(proxy, tab, landingUrl);
  await waitForComplete(proxy, tab);
  await sleepImpl(1000);
  const maxSi = INSTITUTIONAL_LIMITS.MAX_SI_ATTACHMENTS;
  const links = JSON.parse(
    (await evalJs(
      proxy,
      tab,
      `JSON.stringify([...new Set(Array.from(document.querySelectorAll('a')).map(a=>a.href).filter(h=>/downloadSupplement|\\/suppl|supplementary|mmc\\d|_si_/i.test(h)))].slice(0,${maxSi}))`
    )) || "[]"
  );
  const safe = doi.replace(/[\/:*?"<>|]/g, "_");
  let n = 0;
  let wallStatus = "";
  for (let idx = 0; idx < links.length; idx += 1) {
    if (idx > 0) await sleepImpl(jitterMs(INSTITUTIONAL_LIMITS.SI_ATTACHMENT_DELAY_MS));
    const u = links[idx];
    const name = (u.split("file=")[1] || u.split("/").pop() || "si" + (idx + 1))
      .replace(/[\/:*?"<>|]/g, "_")
      .slice(0, 80);
    const got = await fetchAnyToFile(
      proxy,
      tab,
      u,
      path.join(outDir, "SupportingInformation", safe + "__" + name),
      { rejectHtml: true }
    );
    if (got.ok) {
      n++;
    } else if (got.httpStatus === 429) {
      wallStatus = STATUS.RATE_LIMITED;
      break;
    } else if (got.httpStatus === 403) {
      wallStatus = STATUS.PUBLISHER_BLOCKED_WAITING_USER;
      break;
    } else if (/HTML response rejected/i.test(got.err || "")) {
      break;
    }
  }
  return {
    count: n,
    found: links.length,
    ...(wallStatus ? { status: wallStatus, reason: `SI stopped immediately on ${wallStatus}` } : {}),
  };
}

async function downloadSiForDoi(proxy, doi, outDir) {
  const tab = (await newTab(proxy, `https://doi.org/${doi}`)).targetId;
  try {
    const info = await waitForComplete(proxy, tab);
    const wall = classifyWall(info.url || "", info.title || "");
    if (wall) return { status: wall.status, count: 0, found: 0, reason: wall.reason };
    const result = await downloadSi(proxy, tab, info.url, doi, outDir);
    if (result.status) return result;
    return { status: result.count > 0 ? "downloaded" : "not_found", ...result };
  } finally {
    await closeTab(proxy, tab);
  }
}

function decorateResult(result, article, route, wantSi) {
  const integrity = result.file && fs.existsSync(result.file)
    ? {
        sha256: result.sha256 || crypto.createHash("sha256").update(fs.readFileSync(result.file)).digest("hex"),
        format: result.format || path.extname(result.file).replace(/^\./, "").toLowerCase(),
      }
    : {};
  return {
    doi: article.doi || result.doi || "",
    title: article.title || result.title || "",
    language: article.language || "",
    publisher: article.publisher || "",
    route: route.provider,
    route_reason: route.reason,
    si_requested: wantSi,
    ...result,
    ...integrity,
  };
}

async function attachSupportingInformation(result, doi, article, args, context, deps) {
  if (!args.si || !isSuccess(result.status)) return result;
  // Never spawn the institutional browser to fetch SI during multi-paper API/OA batches.
  if (context.isBatchRun) {
    result.si = {
      status: "skipped_in_batch_mode",
      count: 0,
      reason: "Browser-based SI fetching is disabled in multi-paper runs to protect campus IP access. Run a single-paper command when SI is specifically needed.",
    };
    return result;
  }
  const bucket = normalizeInstitutionalBucket({
    route: "web_access",
    doi,
    publisher: article.publisher,
    url: article.sourceUrl,
  });
  const precheck = context.guard.peek(bucket);
  if (!precheck.allowed) {
    result.si = {
      status: precheck.status,
      count: 0,
      reason: precheck.reason,
      guard: precheck,
    };
    return result;
  }
  try {
    await context.ensureBrowser();
    const decision = await context.guard.checkAndAcquire(bucket, { route: "web_access_si" });
    if (!decision.allowed) {
      result.si = {
        status: decision.status,
        count: 0,
        reason: decision.reason,
        guard: decision,
      };
      return result;
    }
    result.si = await deps.downloadSiForDoi(args.proxy, doi, args.out);
    const breaker = context.guard.recordOutcome(bucket, result.si);
    if (breaker) result.si.circuit_breaker = breaker;
  } catch (error) {
    result.si = { status: "fetch_failed", count: 0, reason: String(error?.message || error).slice(0, 160) };
  }
  if ((result.si?.count || 0) > 0) result.status = STATUS.DOWNLOADED_WITH_SI;
  return result;
}

async function runWebAccess(doi, article, args, context, deps) {
  const bucket = normalizeInstitutionalBucket({
    route: "web_access",
    doi,
    publisher: article.publisher,
    url: article.sourceUrl,
  });
  const precheck = context.guard.peek(bucket);
  if (!precheck.allowed) {
    return {
      doi,
      status: precheck.status,
      reason: precheck.reason,
      next_action: precheck.next_action,
      manual_url: doi ? `https://doi.org/${doi}` : article.sourceUrl || "",
      guard: precheck,
      provider: "web_access",
      accessMode: "blocked_by_campus_guard",
    };
  }
  await context.ensureBrowser();
  const decision = await context.guard.checkAndAcquire(bucket, { route: "web_access" });
  if (!decision.allowed) {
    return {
      doi,
      status: decision.status,
      reason: decision.reason,
      next_action: decision.next_action,
      manual_url: doi ? `https://doi.org/${doi}` : article.sourceUrl || "",
      guard: decision,
      provider: "web_access",
      accessMode: "blocked_by_campus_guard",
    };
  }
  const allowBrowserSi = Boolean(args.si && !context.isBatchRun);
  const result = await deps.downloadDoi(args.proxy, doi, args.out, allowBrowserSi, args.debug, {
    bundleTitle: args.title || article.title || "",
  });
  if (args.si && context.isBatchRun && isSuccess(result.status)) {
    result.si = {
      status: "skipped_in_batch_mode",
      count: 0,
      reason: "Browser-based SI fetching is disabled in multi-paper runs to protect campus IP access. Run a single-paper command when SI is specifically needed.",
    };
  }
  const resolvedBucket = normalizeInstitutionalBucket({
    route: "web_access",
    doi,
    publisher: article.publisher,
    url: result.via || result.url || article.sourceUrl || "",
  });
  const breaker =
    context.guard.recordOutcome(resolvedBucket, result) ||
    (result.si ? context.guard.recordOutcome(resolvedBucket, result.si) : null);
  if (breaker && resolvedBucket !== bucket) {
    context.guard.tripCircuitBreaker(bucket, { status: breaker.status, reason: breaker.reason });
  }
  return {
    ...result,
    ...(breaker ? { circuit_breaker: breaker } : {}),
  };
}

async function downloadArxivTitle(title, args) {
  const hit = await findArxivByTitle(title).catch(() => null);
  if (!hit?.pdfUrl) return null;
  const downloaded = await downloadDirectUrl(hit.pdfUrl, args.out, hit.title).catch((error) => ({ status: STATUS.FAILED_AFTER_RETRY, err: String(error).slice(0, 120) }));
  return { ...downloaded, title: hit.title, arxiv: hit.id, route: "open_access", route_reason: "arxiv_exact_title", si_requested: args.si, ...(args.si ? { si: { status: "not_found" } } : {}) };
}

async function runGuardedCnkiTitle(title, args, context, deps) {
  const precheck = context.guard.peek("cnki");
  if (!precheck.allowed) {
    return {
      title,
      status: precheck.status,
      reason: precheck.reason,
      next_action: precheck.next_action,
      manual_url: context.cnkiUrl,
      guard: precheck,
      source: "cnki",
      accessMode: "blocked_by_campus_guard",
    };
  }
  await context.ensureBrowser();
  const decision = await context.guard.checkAndAcquire("cnki", { route: "cnki" });
  if (!decision.allowed) {
    return {
      title,
      status: decision.status,
      reason: decision.reason,
      next_action: decision.next_action,
      manual_url: context.cnkiUrl,
      guard: decision,
      source: "cnki",
      accessMode: "blocked_by_campus_guard",
    };
  }
  process.stderr.write(`[cnki] searching Chinese title: ${title}\n`);
  const allowBrowserSi = Boolean(args.si && !context.isBatchRun);
  const result = await deps.downloadCnkiTitle(args.proxy, title, args.out, {
    cnkiUrl: context.cnkiUrl,
    format: args.cnkiFormat || "any",
    debug: args.debug,
    wantSi: allowBrowserSi,
    transport: context.cnkiTransport,
  }).catch((error) => ({
    title,
    status: STATUS.FAILED_AFTER_RETRY,
    err: String(error).slice(0, 120),
    source: "cnki",
  }));
  if (args.si && context.isBatchRun && isSuccess(result.status)) {
    result.si = {
      status: "skipped_in_batch_mode",
      count: 0,
      reason: "Browser-based SI fetching is disabled in multi-paper runs to protect campus IP access. Run a single-paper command when SI is specifically needed.",
    };
  }
  const breaker =
    context.guard.recordOutcome("cnki", result) ||
    (result.si ? context.guard.recordOutcome("cnki", result.si) : null);
  return {
    ...result,
    ...(breaker ? { circuit_breaker: breaker } : {}),
  };
}

async function downloadCnkiByTitle(args, context, deps) {
  if (!args.title) {
    return {
      title: "",
      status: STATUS.METADATA_AMBIGUOUS,
      reason: "CNKI title search requires --title when --pdf-url is not a CNKI URL",
      source: "cnki",
    };
  }
  return runGuardedCnkiTitle(args.title, args, context, deps);
}

function attemptSummary(result, provider) {
  if (!result) return null;
  return {
    provider,
    status: result.status,
    ...(result.httpStatus ? { http_status: result.httpStatus } : {}),
  };
}

const DEFAULT_DEPS = Object.freeze({
  fetchCrossrefByDoi,
  providerCredentials,
  downloadPublisherArticle,
  downloadOpenAccessArticle,
  downloadDoi,
  downloadCnkiTitle,
  downloadCnkiDirectUrl,
  downloadSiForDoi,
  sleepImpl: sleep,
});

export async function routeDoiDownload(doi, args, context, depsOverride = {}) {
  const deps = { ...DEFAULT_DEPS, ...depsOverride };
  let article;
  try {
    article = await deps.fetchCrossrefByDoi(doi, { mailto: context.contactEmail });
  } catch (error) {
    article = { doi, title: args.title || doi, language: args.language || "", metadata_error: String(error?.message || error).slice(0, 160) };
  }
  if (args.title && context.singleDoi) article.title = args.title;
  if (args.language) article.language = args.language;
  if (args.sourceUrl) article.sourceUrl = args.sourceUrl;
  if (args.route) article.routeOverride = args.route;

  if (isChineseLiterature(article) || args.route === "cnki") {
    const route = { provider: "cnki", reason: args.route ? "explicit_override" : "chinese_literature" };
    const result = await runGuardedCnkiTitle(article.title || doi, args, context, deps);
    return decorateResult(result, article, route, args.si);
  }

  const publisherProvider = classifyPublisher(article);
  const publisherCredentials = publisherProvider === "other" ? null : deps.providerCredentials(publisherProvider);
  const initialRoute = chooseRoute({
    ...article,
    routeOverride: args.route,
    hasPublisherCredentials: hasUsablePublisherCredentials(publisherProvider, publisherCredentials),
  });
  const useApiFirst = !args.route && initialRoute.reason === "publisher_api_credentials_available";
  let apiResult = null;
  let oaResult = null;

  if (useApiFirst) {
    apiResult = await deps.downloadPublisherArticle(article, {
      provider: publisherProvider,
      credentials: publisherCredentials,
      outDir: args.out,
    });
    if (isSuccess(apiResult.status)) {
      apiResult.oa_status = "not_checked_api_first";
      await attachSupportingInformation(apiResult, doi, article, args, context, deps);
      return decorateResult(apiResult, article, {
        provider: initialRoute.provider,
        reason: initialRoute.reason,
      }, args.si);
    }
  }

  if (!args.route || args.route === "open_access") {
    const oa = await deps.downloadOpenAccessArticle(article, {
      email: context.contactEmail,
      outDir: args.out,
      batchSafeOnly: Boolean(context.isBatchRun),
    });
    oaResult = oa;
    if (isSuccess(oa.status)) {
      if (apiResult) oa.api_attempt = attemptSummary(apiResult, publisherProvider);
      await attachSupportingInformation(oa, doi, article, args, context, deps);
      return decorateResult(oa, article, {
        provider: "open_access",
        reason: apiResult ? "publisher_api_failed_oa_fallback" : "article_level_oa",
      }, args.si);
    }
    if (args.route === "open_access") return decorateResult(oa, article, { provider: "open_access", reason: "explicit_override" }, args.si);
  }

  const route = chooseRoute({
    ...article,
    isOa: false,
    routeOverride: args.route,
    hasPublisherCredentials: hasUsablePublisherCredentials(publisherProvider, publisherCredentials),
  });
  if (route.provider === "web_access") {
    const result = await runWebAccess(doi, article, args, context, deps);
    return decorateResult({
      ...result,
      provider: "web_access",
      accessMode: result.accessMode || "institution_browser",
      ...(oaResult ? { oa_attempt: { status: oaResult.status, assessment: oaResult.oaAssessment || "unknown" } } : {}),
    }, article, route, args.si);
  }

  const credentials = route.provider === publisherProvider ? publisherCredentials : deps.providerCredentials(route.provider);
  if (!apiResult) {
    apiResult = await deps.downloadPublisherArticle(article, {
      provider: route.provider,
      credentials,
      outDir: args.out,
    });
  }
  if (isSuccess(apiResult.status)) {
    await attachSupportingInformation(apiResult, doi, article, args, context, deps);
    return decorateResult(apiResult, article, route, args.si);
  }
  const oaAttempt = oaResult
    ? { status: oaResult.status, assessment: oaResult.oaAssessment || "unknown" }
    : null;
  if (!apiResult.fallbackConfirmationRequired) {
    return decorateResult({ ...apiResult, ...(oaAttempt ? { oa_attempt: oaAttempt } : {}) }, article, route, args.si);
  }
  const providerFallback = args.apiFallbackWebFor?.includes(route.provider)
    ? true
    : args.noApiFallbackWebFor?.includes(route.provider)
      ? false
      : args.apiFallbackWeb;
  if (providerFallback === undefined) {
    return decorateResult({
      ...apiResult,
      api_status: apiResult.status,
      ...(oaAttempt ? { oa_attempt: oaAttempt } : {}),
      status: STATUS.API_FALLBACK_CONFIRMATION_REQUIRED,
      next_action: `Publisher API and OA fallback failed. Ask once for ${route.provider}, then re-run with --api-fallback-web-for ${route.provider} or --no-api-fallback-web-for ${route.provider} (institutional browser fallback is hard-limited to ${INSTITUTIONAL_LIMITS.MAX_PER_RUN} papers per run)`,
    }, article, route, args.si);
  }
  if (!providerFallback) return decorateResult({ ...apiResult, ...(oaAttempt ? { oa_attempt: oaAttempt } : {}), web_fallback: "declined" }, article, route, args.si);
  const web = await runWebAccess(doi, article, args, context, deps);
  return decorateResult({
    ...web,
    provider: "web_access",
    accessMode: web.accessMode || "institution_browser",
    api_attempt: attemptSummary(apiResult, route.provider),
    ...(oaAttempt ? { oa_attempt: oaAttempt } : {}),
    web_fallback: web.accessMode === "blocked_by_campus_guard" ? "blocked_by_campus_guard" : "accepted",
  }, article, route, args.si);
}

export async function processBatchDois(dois, args, context, depsOverride = {}) {
  const deps = { ...DEFAULT_DEPS, ...depsOverride };
  const results = [];
  for (let index = 0; index < dois.length; index += 1) {
    const doi = dois[index];
    const r = await routeDoiDownload(doi, args, context, deps).catch((e) => {
      const msg = String(e).slice(0, 120);
      const isLogic = /unknown arg|mutually exclusive|required|not reachable/i.test(msg);
      return {
        doi,
        status: isLogic ? STATUS.DO_NOT_AUTO_RETRY : STATUS.FAILED_AFTER_RETRY,
        err: msg,
      };
    });
    if (args.legacyStatus) {
      r.status = reverseMapStatus(r.status);
    }
    results.push(r);
    process.stderr.write(
      `[dl] ${doi} -> ${r.status}${r.bytes ? " " + r.bytes + "B" : ""}\n`
    );
    // Polite inter-paper pacing for batch API and public-repository OA runs.
    // Institutional browser routes enforce their own longer pacing inside institutional-guard.mjs.
    if (index < dois.length - 1) {
      if (r.accessMode === "open_access") {
        await deps.sleepImpl(jitterMs(INSTITUTIONAL_LIMITS.OA_BATCH_PACING_MS));
      } else if (r.accessMode === "publisher_api") {
        await deps.sleepImpl(jitterMs(INSTITUTIONAL_LIMITS.API_BATCH_PACING_MS));
      }
    }
  }
  return results;
}

function outputAndManifest(args, results, t0) {
  const secs = ((Date.now() - t0) / 1000).toFixed(1);
  const summary = {
    total: results.length,
    downloaded: results.filter((result) => isSuccess(result.status)).length,
    institutional_blocked: results.filter((result) =>
      result.status === STATUS.INSTITUTIONAL_BATCH_BLOCKED ||
      result.status === STATUS.INSTITUTIONAL_COOLDOWN_ACTIVE ||
      result.status === STATUS.INSTITUTIONAL_QUOTA_EXCEEDED ||
      result.status === STATUS.CIRCUIT_BREAKER_TRIPPED
    ).length,
    seconds: Number(secs),
  };
  const manifest = writeManifest(args.out, {
    request: {
      title: args.title || "",
      dois: args.dois || [],
      pdf_url: args.pdfUrl || "",
      si_requested: args.si,
      language_override: args.language || "",
      route_override: args.route || "",
      source_url: args.sourceUrl || "",
      api_fallback_web: args.apiFallbackWeb ?? null,
      api_fallback_web_for: args.apiFallbackWebFor || [],
      no_api_fallback_web_for: args.noApiFallbackWebFor || [],
    },
    summary,
    results,
  });
  const output = { summary, manifest, results };
  console.log(JSON.stringify(output, null, 2));
  return output;
}

async function main() {
  const args = parseArgs(process.argv);
  if (args.guardStatus) {
    console.log(JSON.stringify(getGuardStatus(), null, 2));
    return;
  }
  if (args.resetCircuitBreaker !== null) {
    console.log(JSON.stringify(resetCircuitBreaker(args.resetCircuitBreaker), null, 2));
    return;
  }
  const siChoice = parseSiChoice(args);
  if (!siChoice.confirmed) {
    console.log(JSON.stringify({
      summary: { total: 0, downloaded: 0, seconds: 0 },
      results: [{ status: STATUS.SI_CONFIRMATION_REQUIRED, next_action: "Ask whether to download Supporting Information, then re-run with --si or --no-si" }],
    }, null, 2));
    process.exitCode = 2;
    return;
  }
  fs.mkdirSync(args.out, { recursive: true });
  const schoolConfig = loadSchoolConfig();
  const settings = loadSettings();
  const discoveryUrl = discoveryUrlFromConfig(schoolConfig);
  const cnkiUrl = cnkiUrlFromConfig(schoolConfig, args.cnkiUrl);
  const contactEmail = args.unpaywallEmail || settings?.open_access?.contact_email || process.env.UNPAYWALL_EMAIL || "";
  if (args.openAccess && !args.route) args.route = "open_access";
  process.stderr.write(`[config] ${schoolSummary(schoolConfig)}; discovery=${discoveryUrl}; cnki=${cnkiUrl}\n`);
  const results = [];
  const t0 = Date.now();
  let browserReady = false;
  const ensureBrowser = async () => {
    if (!browserReady) {
      await healthCheck(args.proxy);
      browserReady = true;
    }
  };
  const guard = createInstitutionalGuard();
  const selectedDois = selectBatchDois(args.dois || [], args.count);
  const context = {
    ensureBrowser,
    cnkiUrl,
    contactEmail,
    singleDoi: selectedDois.length === 1,
    isBatchRun: selectedDois.length > 1,
    guard,
  };

  context.cnkiTransport = createCnkiTransport({
    mode: schoolConfig?.discovery?.cnki_transport?.mode || "browser",
    entryUrl: cnkiUrl,
    webvpnUrlTemplate: schoolConfig?.discovery?.cnki_transport?.webvpn_url_template || "",
  });

  if (args.pdfUrl) {
    const directRoute = chooseDirectUrlRoute(args);
    if (directRoute.mode === "title_search") {
      const cnki = await downloadCnkiByTitle(args, context, DEFAULT_DEPS);
      results.push({ ...cnki, route: "cnki", route_reason: directRoute.reason, si_requested: args.si });
      outputAndManifest(args, results, t0);
      return;
    }
    if (directRoute.provider === "cnki") {
      const precheck = guard.peek("cnki");
      if (!precheck.allowed) {
        results.push({
          title: args.title || "cnki-paper",
          status: precheck.status,
          reason: precheck.reason,
          next_action: precheck.next_action,
          manual_url: args.pdfUrl,
          guard: precheck,
          route: "cnki",
          route_reason: directRoute.reason,
          accessMode: "blocked_by_campus_guard",
          si_requested: args.si,
        });
        outputAndManifest(args, results, t0);
        return;
      }
      await ensureBrowser();
      const decision = await guard.checkAndAcquire("cnki", { route: "cnki" });
      if (!decision.allowed) {
        results.push({
          title: args.title || "cnki-paper",
          status: decision.status,
          reason: decision.reason,
          next_action: decision.next_action,
          manual_url: args.pdfUrl,
          guard: decision,
          route: "cnki",
          route_reason: directRoute.reason,
          accessMode: "blocked_by_campus_guard",
          si_requested: args.si,
        });
        outputAndManifest(args, results, t0);
        return;
      }
      const cnki = await downloadCnkiDirectUrl(args.proxy, args.pdfUrl, args.title || "cnki-paper", args.out, { debug: args.debug, wantSi: args.si });
      const breaker =
        guard.recordOutcome("cnki", cnki) ||
        (cnki.si ? guard.recordOutcome("cnki", cnki.si) : null);
      results.push({
        ...cnki,
        ...(breaker ? { circuit_breaker: breaker } : {}),
        route: "cnki",
        route_reason: directRoute.reason,
        si_requested: args.si,
      });
      outputAndManifest(args, results, t0);
      return;
    }
    const r = await downloadDirectUrl(args.pdfUrl, args.out, args.title || "").catch((e) => ({
      title: args.title || "",
      status: STATUS.FAILED_AFTER_RETRY,
      url: args.pdfUrl,
      err: String(e).slice(0, 120),
    }));
    results.push({ ...r, si_requested: args.si, ...(args.si ? { si: { status: "not_found", reason: "A direct PDF URL does not identify a supporting-information landing page" } } : {}) });
    outputAndManifest(args, results, t0);
    return;
  }

  if (args.title && (isChineseLiterature({ title: args.title, language: args.language, sourceUrl: args.sourceUrl }) || args.route === "cnki")) {
    const r = await downloadCnkiByTitle(args, context, DEFAULT_DEPS);
    results.push({ ...r, route: "cnki", route_reason: "chinese_literature", si_requested: args.si });
    outputAndManifest(args, results, t0);
    return;
  }

  let dois = selectedDois;

  if (!dois.length && args.title) {
    if (args.openAccess) {
      const arxiv = await downloadArxivTitle(args.title, args);
      if (arxiv) {
        results.push(arxiv);
        outputAndManifest(args, results, t0);
        return;
      }
    }
    const metadata = await findCrossrefByTitle(args.title, { mailto: contactEmail }).catch(() => null);
    if (metadata?.doi) {
      dois = [metadata.doi];
      context.singleDoi = true;
      context.isBatchRun = false;
    } else {
      process.stderr.write(`[oa] no exact Crossref record; trying arXiv exact title: ${args.title}\n`);
      const arxiv = await downloadArxivTitle(args.title, args);
      if (arxiv) {
        results.push(arxiv);
      } else {
        results.push({ title: args.title, status: args.openAccess ? STATUS.OA_NOT_FOUND : STATUS.METADATA_AMBIGUOUS, err: "no exact Crossref or arXiv title match", si_requested: args.si });
      }
      outputAndManifest(args, results, t0);
      return;
    }
  }

  const batchResults = await processBatchDois(dois, args, context, DEFAULT_DEPS);
  results.push(...batchResults);
  outputAndManifest(args, results, t0);
}

// Reverse mapping: canonical -> legacy (only for --legacy-status output).
// Best-effort; some canonical codes have no legacy equivalent and pass through.
function reverseMapStatus(s) {
  const m = {
    [STATUS.CARSI_WAITING_USER]: "needs_user_login",
    [STATUS.PUBLISHER_VERIFICATION_WAITING_USER]: "needs_user_verify",
    [STATUS.SCIENCEDIRECT_ROBOT_CHECK]: "needs_user_verify",
    [STATUS.PUBLISHER_BLOCKED_WAITING_USER]: "publisher_blocked",
    [STATUS.NO_FULL_TEXT_LINK]: "no_pdf_link",
    [STATUS.NO_AUTHORIZED_PDF_FOUND]: "no_pdf_link",
    [STATUS.FAILED_AFTER_RETRY]: "error",
    [STATUS.DO_NOT_AUTO_RETRY]: "error",
  };
  return m[s] || s;
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  main().catch((e) => {
    console.error(e.stack || String(e));
    process.exit(1);
  });
}
