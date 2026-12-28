// Campus IP anti-ban guard for institutional browser routes (Web Access, CNKI, browser SI).
//
// First-principles goal: prevent triggering publisher / database systematic-downloading
// warnings or campus IP bans. Official Publisher APIs (Elsevier, Springer Nature, IEEE)
// and public open repositories (PMC, arXiv, non-publisher repositories) are NOT restricted
// by this guard because APIs carry publisher-managed keys/quotas and public repos do not
// consume institutional subscriptions.
//
// Hard safeguards enforced here across both batch_download.mjs and browser_pdf_downloader.mjs:
//   1. Hard per-run cap: at most 3 institutional-browser papers per invocation.
//   2. Cross-run cooldown: >= 60s global / >= 120s same publisher/CNKI between separate runs.
//   3. In-run pacing: randomized human-like delay (25-45s global / 45-65s same bucket)
//      between papers inside an allowed <=3 run.
//   4. Rolling quota: <= 5/hour global (<= 3/hour same bucket), <= 15/day global
//      (<= 8/day same bucket), persisted in ~/.config/lit-dl/institutional-guard.json.
//   5. Persistent 24h circuit breaker: immediately locks a publisher/CNKI bucket and halts
//      the current run on any CAPTCHA, robot check, Cloudflare challenge, 403, or 429.

import crypto from "node:crypto";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { classifyPublisher } from "./routing.mjs";
import { STATUS, isCircuitBreakerWall } from "./status-codes.mjs";

const HOUR_MS = 60 * 60 * 1000;
const DAY_MS = 24 * HOUR_MS;

export const INSTITUTIONAL_LIMITS = Object.freeze({
  MAX_PER_RUN: 3,
  MAX_SI_ATTACHMENTS: 5,
  MAX_PDF_CANDIDATES: 2,
  PDF_CANDIDATE_DELAY_MS: 3000,
  MIN_CROSS_RUN_COOLDOWN_MS: 60 * 1000,
  MIN_SAME_BUCKET_COOLDOWN_MS: 120 * 1000,
  IN_RUN_PACING_MS: Object.freeze([25 * 1000, 45 * 1000]),
  IN_RUN_SAME_BUCKET_PACING_MS: Object.freeze([45 * 1000, 65 * 1000]),
  SI_ATTACHMENT_DELAY_MS: Object.freeze([4 * 1000, 8 * 1000]),
  OA_BATCH_PACING_MS: Object.freeze([1500, 2500]),
  API_BATCH_PACING_MS: Object.freeze([250, 500]),
  HOURLY_GLOBAL_LIMIT: 5,
  HOURLY_BUCKET_LIMIT: 3,
  DAILY_GLOBAL_LIMIT: 15,
  DAILY_BUCKET_LIMIT: 8,
  CIRCUIT_BREAKER_LOCK_MS: DAY_MS,
});

const HOST_BUCKETS = [
  [/(^|\.)cnki\.(?:net|com\.cn)$/i, "cnki"],
  [/(^|\.)(?:sciencedirect|elsevier)\.com$/i, "elsevier"],
  [/(^|\.)(?:springer|springernature|nature|biomedcentral)\.com$/i, "springer_nature"],
  [/(^|\.)ieee\.org$/i, "ieee"],
  [/(^|\.)wiley\.com$/i, "wiley"],
  [/(^|\.)acs\.org$/i, "acs"],
  [/(^|\.)tandfonline\.com$/i, "taylor_and_francis"],
  [/(^|\.)rsc\.org$/i, "rsc"],
  [/(^|\.)oup\.com$/i, "oup"],
  [/(^|\.)science\.org$/i, "science"],
  [/(^|\.)pnas\.org$/i, "pnas"],
  [/(^|\.)cell\.com$/i, "elsevier"],
  [/(^|\.)sagepub\.com$/i, "sage"],
  [/(^|\.)cambridge\.org$/i, "cambridge"],
  [/(^|\.)(?:webofscience|webofknowledge|clarivate)\./i, "wos"],
];

const DOI_PREFIX_BUCKETS = [
  [/^10\.(?:1002|1111)\//i, "wiley"],
  [/^10\.1021\//i, "acs"],
  [/^10\.1080\//i, "taylor_and_francis"],
  [/^10\.1039\//i, "rsc"],
  [/^10\.1093\//i, "oup"],
  [/^10\.1126\//i, "science"],
  [/^10\.1073\//i, "pnas"],
  [/^10\.1177\//i, "sage"],
  [/^10\.1017\//i, "cambridge"],
];

export function guardStatePathFromEnv(env = process.env) {
  const dir = env.LIT_DL_CONFIG_DIR || path.join(os.homedir(), ".config", "lit-dl");
  return path.join(dir, "institutional-guard.json");
}

export function normalizeInstitutionalBucket({ route = "", publisher = "", doi = "", url = "" } = {}) {
  if (route === "cnki") return "cnki";
  if (url) {
    try {
      const host = new URL(url).hostname.toLowerCase().replace(/^www\./, "");
      for (const [pattern, bucket] of HOST_BUCKETS) {
        if (pattern.test(host)) return bucket;
      }
      if (host && host !== "doi.org" && host !== "dx.doi.org") return host;
    } catch {
      // Ignore malformed URL and fall back to publisher/DOI signals.
    }
  }
  const knownProvider = classifyPublisher({ doi, publisher, sourceUrl: url });
  if (knownProvider && knownProvider !== "other") return knownProvider;
  const cleanDoi = String(doi || "").trim();
  for (const [pattern, bucket] of DOI_PREFIX_BUCKETS) {
    if (pattern.test(cleanDoi)) return bucket;
  }
  const prefixMatch = cleanDoi.match(/^(10\.\d{4,9})\//);
  if (prefixMatch) return `doi_prefix:${prefixMatch[1].toLowerCase()}`;
  const cleanPublisher = String(publisher || "")
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_|_$/g, "")
    .slice(0, 48);
  return cleanPublisher || "institutional_generic";
}

export function jitterMs([minMs, maxMs], random = Math.random) {
  const min = Math.max(0, Number(minMs) || 0);
  const max = Math.max(min, Number(maxMs) || min);
  if (max === min) return min;
  return Math.round(min + random() * (max - min));
}

function emptyState() {
  return { version: 1, events: [], breakers: {} };
}

function pruneState(raw, nowMs) {
  const events = Array.isArray(raw?.events)
    ? raw.events.filter((e) => e && Number.isFinite(e.ts) && nowMs - e.ts < DAY_MS && e.ts <= nowMs + 60_000)
    : [];
  const breakers = {};
  if (raw?.breakers && typeof raw.breakers === "object") {
    for (const [bucket, entry] of Object.entries(raw.breakers)) {
      if (entry && Number.isFinite(entry.until) && entry.until > nowMs) {
        breakers[bucket] = entry;
      }
    }
  }
  return { version: 1, events, breakers };
}

export function loadGuardState({ env = process.env, now = () => Date.now() } = {}) {
  const file = guardStatePathFromEnv(env);
  if (!fs.existsSync(file)) return emptyState();
  try {
    const parsed = JSON.parse(fs.readFileSync(file, "utf8"));
    return pruneState(parsed, now());
  } catch {
    return emptyState();
  }
}

export function saveGuardState(state, { env = process.env, now = () => Date.now() } = {}) {
  const file = guardStatePathFromEnv(env);
  const pruned = pruneState(state, now());
  fs.mkdirSync(path.dirname(file), { recursive: true, mode: 0o700 });
  const temp = `${file}.tmp-${process.pid}-${Math.random().toString(36).slice(2, 8)}`;
  fs.writeFileSync(temp, `${JSON.stringify(pruned, null, 2)}\n`, { encoding: "utf8", mode: 0o600 });
  try {
    fs.chmodSync(temp, 0o600);
  } catch {}
  fs.renameSync(temp, file);
  return pruned;
}

export function getGuardStatus({ env = process.env, now = () => Date.now() } = {}) {
  const nowMs = now();
  const state = loadGuardState({ env, now: () => nowMs });
  const hourEvents = state.events.filter((e) => nowMs - e.ts < HOUR_MS);
  const byBucketHour = {};
  const byBucketDay = {};
  for (const e of hourEvents) {
    byBucketHour[e.bucket] = (byBucketHour[e.bucket] || 0) + 1;
  }
  for (const e of state.events) {
    byBucketDay[e.bucket] = (byBucketDay[e.bucket] || 0) + 1;
  }
  const activeBreakers = Object.fromEntries(
    Object.entries(state.breakers).map(([bucket, entry]) => [
      bucket,
      {
        ...entry,
        locked_until: new Date(entry.until).toISOString(),
        remaining_seconds: Math.max(1, Math.ceil((entry.until - nowMs) / 1000)),
      },
    ])
  );
  return {
    state_file: guardStatePathFromEnv(env),
    limits: {
      max_per_run: INSTITUTIONAL_LIMITS.MAX_PER_RUN,
      hourly_global: INSTITUTIONAL_LIMITS.HOURLY_GLOBAL_LIMIT,
      hourly_per_publisher: INSTITUTIONAL_LIMITS.HOURLY_BUCKET_LIMIT,
      daily_global: INSTITUTIONAL_LIMITS.DAILY_GLOBAL_LIMIT,
      daily_per_publisher: INSTITUTIONAL_LIMITS.DAILY_BUCKET_LIMIT,
      cross_run_cooldown_seconds: INSTITUTIONAL_LIMITS.MIN_CROSS_RUN_COOLDOWN_MS / 1000,
      same_publisher_cooldown_seconds: INSTITUTIONAL_LIMITS.MIN_SAME_BUCKET_COOLDOWN_MS / 1000,
    },
    usage: {
      hourly_global: hourEvents.length,
      daily_global: state.events.length,
      hourly_by_bucket: byBucketHour,
      daily_by_bucket: byBucketDay,
    },
    active_breakers: activeBreakers,
  };
}

export function resetCircuitBreaker(bucket = "all", { env = process.env, now = () => Date.now() } = {}) {
  const nowMs = now();
  const state = loadGuardState({ env, now: () => nowMs });
  const cleared = [];
  if (!bucket || bucket === "all" || bucket === "*") {
    cleared.push(...Object.keys(state.breakers));
    state.breakers = {};
  } else if (state.breakers[bucket]) {
    cleared.push(bucket);
    delete state.breakers[bucket];
  }
  saveGuardState(state, { env, now: () => nowMs });
  return { cleared, remaining_breakers: Object.keys(state.breakers) };
}

export function createInstitutionalGuard({
  env = process.env,
  now = () => Date.now(),
  sleepImpl = (ms) => new Promise((resolve) => setTimeout(resolve, ms)),
  random = Math.random,
  limits = INSTITUTIONAL_LIMITS,
} = {}) {
  const runId = crypto.randomUUID();
  let runCount = 0;
  let lastRunAttemptTs = 0;
  const bucketsSeenInRun = new Set();
  let runHaltedBreaker = null;
  let runHaltedLogin = null;

  function remainingSeconds(targetTs, nowMs) {
    return Math.max(1, Math.ceil((targetTs - nowMs) / 1000));
  }

  function evaluateLimits(bucket, nowMs) {
    if (runHaltedBreaker) {
      return {
        allowed: false,
        status: STATUS.CIRCUIT_BREAKER_TRIPPED,
        bucket,
        reason: `Institutional browser downloads halted for this run after ${runHaltedBreaker.status} on ${runHaltedBreaker.bucket}: ${runHaltedBreaker.reason}`,
        next_action: "Stop automated institutional downloads. Verify manually in Chrome and protect campus IP access.",
      };
    }

    if (runHaltedLogin) {
      return {
        allowed: false,
        status: STATUS.CARSI_WAITING_USER,
        bucket,
        reason: `Institutional browser downloads paused for this run while waiting for user authentication (${runHaltedLogin})`,
        next_action: "Complete institutional login manually in Chrome before retrying a single paper.",
      };
    }

    const state = loadGuardState({ env, now: () => nowMs });

    const breaker = state.breakers[bucket] || state.breakers["*"];
    if (breaker && breaker.until > nowMs) {
      return {
        allowed: false,
        status: STATUS.CIRCUIT_BREAKER_TRIPPED,
        bucket,
        locked_until: new Date(breaker.until).toISOString(),
        retry_after_seconds: remainingSeconds(breaker.until, nowMs),
        reason: `Circuit breaker active for "${bucket}" due to prior ${breaker.status} (${breaker.reason})`,
        next_action: `Do not automate "${bucket}" downloads. Open needed papers manually in Chrome, or clear explicitly with --reset-circuit-breaker ${bucket} only after confirming the campus session is clean.`,
      };
    }

    if (runCount >= limits.MAX_PER_RUN) {
      return {
        allowed: false,
        status: STATUS.INSTITUTIONAL_BATCH_BLOCKED,
        bucket,
        max_per_run: limits.MAX_PER_RUN,
        reason: `Institutional browser routes are hard-limited to ${limits.MAX_PER_RUN} papers per run to prevent campus IP warnings.`,
        next_action: "Configure an official publisher API key (Elsevier/Springer Nature/IEEE) for batch downloads, or open the remaining papers manually in Chrome.",
      };
    }

    // Check rolling hourly and daily quotas (global and per-bucket).
    const hourEvents = state.events.filter((e) => nowMs - e.ts < HOUR_MS);
    const bucketHourEvents = hourEvents.filter((e) => e.bucket === bucket);
    const bucketDayEvents = state.events.filter((e) => e.bucket === bucket);

    if (hourEvents.length >= limits.HOURLY_GLOBAL_LIMIT) {
      const oldest = Math.min(...hourEvents.map((e) => e.ts));
      return {
        allowed: false,
        status: STATUS.INSTITUTIONAL_QUOTA_EXCEEDED,
        bucket,
        scope: "hourly_global",
        limit: limits.HOURLY_GLOBAL_LIMIT,
        retry_after_seconds: remainingSeconds(oldest + HOUR_MS, nowMs),
        reason: `Hourly institutional browser quota (${limits.HOURLY_GLOBAL_LIMIT}/hour) reached.`,
        next_action: "Pause institutional browser downloads to protect campus IP access, or use official publisher APIs / open repositories.",
      };
    }

    if (bucketHourEvents.length >= limits.HOURLY_BUCKET_LIMIT) {
      const oldest = Math.min(...bucketHourEvents.map((e) => e.ts));
      return {
        allowed: false,
        status: STATUS.INSTITUTIONAL_QUOTA_EXCEEDED,
        bucket,
        scope: "hourly_publisher",
        limit: limits.HOURLY_BUCKET_LIMIT,
        retry_after_seconds: remainingSeconds(oldest + HOUR_MS, nowMs),
        reason: `Hourly institutional quota for "${bucket}" (${limits.HOURLY_BUCKET_LIMIT}/hour) reached.`,
        next_action: `Wait before downloading more from "${bucket}", open manually in Chrome, or configure an official publisher API key.`,
      };
    }

    if (state.events.length >= limits.DAILY_GLOBAL_LIMIT) {
      const oldest = Math.min(...state.events.map((e) => e.ts));
      return {
        allowed: false,
        status: STATUS.INSTITUTIONAL_QUOTA_EXCEEDED,
        bucket,
        scope: "daily_global",
        limit: limits.DAILY_GLOBAL_LIMIT,
        retry_after_seconds: remainingSeconds(oldest + DAY_MS, nowMs),
        reason: `Daily institutional browser quota (${limits.DAILY_GLOBAL_LIMIT}/day) reached.`,
        next_action: "Do not automate more institutional browser downloads today to protect campus IP access.",
      };
    }

    if (bucketDayEvents.length >= limits.DAILY_BUCKET_LIMIT) {
      const oldest = Math.min(...bucketDayEvents.map((e) => e.ts));
      return {
        allowed: false,
        status: STATUS.INSTITUTIONAL_QUOTA_EXCEEDED,
        bucket,
        scope: "daily_publisher",
        limit: limits.DAILY_BUCKET_LIMIT,
        retry_after_seconds: remainingSeconds(oldest + DAY_MS, nowMs),
        reason: `Daily institutional quota for "${bucket}" (${limits.DAILY_BUCKET_LIMIT}/day) reached.`,
        next_action: `Do not automate more "${bucket}" browser downloads today. Use an official API key or download manually.`,
      };
    }

    // Cross-run cooldown: reject rapid sequential invocations immediately (prevents agent shell loops).
    const priorRunEvents = state.events.filter((e) => e.runId !== runId);
    if (priorRunEvents.length > 0) {
      const lastGlobal = Math.max(...priorRunEvents.map((e) => e.ts));
      if (nowMs - lastGlobal < limits.MIN_CROSS_RUN_COOLDOWN_MS) {
        return {
          allowed: false,
          status: STATUS.INSTITUTIONAL_COOLDOWN_ACTIVE,
          bucket,
          scope: "global",
          retry_after_seconds: remainingSeconds(lastGlobal + limits.MIN_CROSS_RUN_COOLDOWN_MS, nowMs),
          reason: `Cross-run institutional cooldown active (${limits.MIN_CROSS_RUN_COOLDOWN_MS / 1000}s minimum between separate runs).`,
          next_action: "Do not loop single-paper institutional commands. Wait for cooldown or download manually.",
        };
      }
      const priorBucketEvents = priorRunEvents.filter((e) => e.bucket === bucket);
      if (priorBucketEvents.length > 0) {
        const lastBucket = Math.max(...priorBucketEvents.map((e) => e.ts));
        if (nowMs - lastBucket < limits.MIN_SAME_BUCKET_COOLDOWN_MS) {
          return {
            allowed: false,
            status: STATUS.INSTITUTIONAL_COOLDOWN_ACTIVE,
            bucket,
            scope: "publisher",
            retry_after_seconds: remainingSeconds(lastBucket + limits.MIN_SAME_BUCKET_COOLDOWN_MS, nowMs),
            reason: `Cross-run cooldown active for "${bucket}" (${limits.MIN_SAME_BUCKET_COOLDOWN_MS / 1000}s minimum between separate runs).`,
            next_action: `Wait before making another institutional browser request to "${bucket}".`,
          };
        }
      }
    }

    return { allowed: true, bucket };
  }

  function peek(bucketInput) {
    const bucket = typeof bucketInput === "string" ? bucketInput : normalizeInstitutionalBucket(bucketInput);
    return evaluateLimits(bucket, now());
  }

  async function checkAndAcquire(bucketInput, { route = "web_access" } = {}) {
    const bucket = typeof bucketInput === "string" ? bucketInput : normalizeInstitutionalBucket(bucketInput);
    const check = evaluateLimits(bucket, now());
    if (!check.allowed) return check;

    // In-run human-like pacing between papers 1 -> 2 -> 3 inside one allowed run.
    let pacedMs = 0;
    if (runCount > 0 && lastRunAttemptTs > 0) {
      const range = bucketsSeenInRun.has(bucket)
        ? limits.IN_RUN_SAME_BUCKET_PACING_MS
        : limits.IN_RUN_PACING_MS;
      const targetWait = jitterMs(range, random);
      const elapsed = Math.max(0, now() - lastRunAttemptTs);
      const remaining = Math.max(0, targetWait - elapsed);
      if (remaining > 0) {
        await sleepImpl(remaining);
        pacedMs = remaining;
      }
    }

    const acquiredAt = now();
    const freshState = loadGuardState({ env, now: () => acquiredAt });
    freshState.events.push({ ts: acquiredAt, bucket, route, runId });
    saveGuardState(freshState, { env, now: () => acquiredAt });
    runCount += 1;
    lastRunAttemptTs = acquiredAt;
    bucketsSeenInRun.add(bucket);

    return {
      allowed: true,
      bucket,
      runIndex: runCount,
      maxPerRun: limits.MAX_PER_RUN,
      pacedMs,
    };
  }

  function tripCircuitBreaker(bucketInput, { status = STATUS.PUBLISHER_VERIFICATION_WAITING_USER, reason = "anti-bot or access block detected" } = {}) {
    const bucket = typeof bucketInput === "string" ? bucketInput : normalizeInstitutionalBucket(bucketInput);
    const nowMs = now();
    const until = nowMs + limits.CIRCUIT_BREAKER_LOCK_MS;
    const entry = { trippedAt: nowMs, until, status, reason };
    const state = loadGuardState({ env, now: () => nowMs });
    state.breakers[bucket] = entry;
    saveGuardState(state, { env, now: () => nowMs });
    runHaltedBreaker = { bucket, status, reason, until };
    return { bucket, locked_until: new Date(until).toISOString(), status, reason };
  }

  function recordOutcome(bucketInput, result = {}) {
    if (!result?.status) return null;
    if (isCircuitBreakerWall(result.status)) {
      return tripCircuitBreaker(bucketInput, {
        status: result.status,
        reason: result.reason || result.err || result.status,
      });
    }
    if (result.status === STATUS.CARSI_WAITING_USER) {
      runHaltedLogin = result.reason || "institutional authentication required";
    }
    return null;
  }

  return {
    runId,
    limits,
    peek,
    checkAndAcquire,
    tripCircuitBreaker,
    recordOutcome,
    getRunCount: () => runCount,
    isHalted: () => Boolean(runHaltedBreaker || runHaltedLogin),
  };
}
