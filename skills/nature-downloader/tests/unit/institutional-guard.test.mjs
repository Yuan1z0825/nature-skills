import { describe, test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
  INSTITUTIONAL_LIMITS,
  createInstitutionalGuard,
  getGuardStatus,
  normalizeInstitutionalBucket,
  resetCircuitBreaker,
} from "../../scripts/lib/institutional-guard.mjs";
import { handleVerification } from "../../scripts/lib/anti-bot.mjs";
import { processBatchDois } from "../../scripts/batch_download.mjs";
import { STATUS } from "../../scripts/lib/status-codes.mjs";

function makeTempEnv() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "inst-guard-"));
  return { LIT_DL_CONFIG_DIR: dir };
}

describe("institutional guard limits and persistence", () => {
  test("hard-caps institutional browser downloads at 3 per run with in-run pacing", async () => {
    const env = makeTempEnv();
    let nowMs = 1_700_000_000_000;
    const sleeps = [];
    const guard = createInstitutionalGuard({
      env,
      now: () => nowMs,
      sleepImpl: async (ms) => {
        sleeps.push(ms);
        nowMs += ms;
      },
      random: () => 0,
    });

    const d1 = await guard.checkAndAcquire("wiley");
    const d2 = await guard.checkAndAcquire("acs");
    const d3 = await guard.checkAndAcquire("wiley");
    const d4 = await guard.checkAndAcquire("rsc");

    assert.equal(d1.allowed, true);
    assert.equal(d1.runIndex, 1);
    assert.equal(d2.allowed, true);
    assert.equal(d2.runIndex, 2);
    assert.equal(d3.allowed, true);
    assert.equal(d3.runIndex, 3);
    // Different bucket pacing = 25s, same bucket pacing = 45s (with random=0).
    assert.deepEqual(sleeps, [
      INSTITUTIONAL_LIMITS.IN_RUN_PACING_MS[0],
      INSTITUTIONAL_LIMITS.IN_RUN_SAME_BUCKET_PACING_MS[0],
    ]);

    assert.equal(d4.allowed, false);
    assert.equal(d4.status, STATUS.INSTITUTIONAL_BATCH_BLOCKED);
    assert.equal(d4.max_per_run, 3);
  });

  test("enforces cross-run cooldowns immediately to prevent shell loop circumvention", async () => {
    const env = makeTempEnv();
    let nowMs = 1_700_000_000_000;
    const g1 = createInstitutionalGuard({ env, now: () => nowMs, sleepImpl: async () => {} });
    assert.equal((await g1.checkAndAcquire("wiley")).allowed, true);

    // Separate invocation 10s later -> global 60s cooldown blocks even a different publisher.
    nowMs += 10_000;
    const g2 = createInstitutionalGuard({ env, now: () => nowMs, sleepImpl: async () => {} });
    const blockedGlobal = await g2.checkAndAcquire("acs");
    assert.equal(blockedGlobal.allowed, false);
    assert.equal(blockedGlobal.status, STATUS.INSTITUTIONAL_COOLDOWN_ACTIVE);
    assert.equal(blockedGlobal.scope, "global");

    // 70s later -> global cooldown passed, different publisher allowed, same publisher still blocked (<120s).
    nowMs += 60_000;
    const g3 = createInstitutionalGuard({ env, now: () => nowMs, sleepImpl: async () => {} });
    const blockedSame = await g3.checkAndAcquire("wiley");
    assert.equal(blockedSame.allowed, false);
    assert.equal(blockedSame.status, STATUS.INSTITUTIONAL_COOLDOWN_ACTIVE);
    assert.equal(blockedSame.scope, "publisher");

    const allowedOther = await g3.checkAndAcquire("acs");
    assert.equal(allowedOther.allowed, true);
  });

  test("enforces rolling hourly and daily quotas per publisher and globally", async () => {
    const env = makeTempEnv();
    let nowMs = 1_700_000_000_000;

    // 3 CNKI downloads across 3 runs spaced 3 minutes apart hit hourly per-publisher limit (3/hr).
    for (let i = 0; i < 3; i++) {
      const g = createInstitutionalGuard({ env, now: () => nowMs, sleepImpl: async () => {} });
      assert.equal((await g.checkAndAcquire("cnki")).allowed, true);
      nowMs += 180_000;
    }

    const g4 = createInstitutionalGuard({ env, now: () => nowMs, sleepImpl: async () => {} });
    const cnkiBlocked = await g4.checkAndAcquire("cnki");
    assert.equal(cnkiBlocked.allowed, false);
    assert.equal(cnkiBlocked.status, STATUS.INSTITUTIONAL_QUOTA_EXCEEDED);
    assert.equal(cnkiBlocked.scope, "hourly_publisher");

    // 2 more downloads on other publishers reach hourly global limit (5/hr).
    assert.equal((await g4.checkAndAcquire("wiley")).allowed, true);
    nowMs += 180_000;
    const g5 = createInstitutionalGuard({ env, now: () => nowMs, sleepImpl: async () => {} });
    assert.equal((await g5.checkAndAcquire("acs")).allowed, true);
    nowMs += 180_000;

    const g6 = createInstitutionalGuard({ env, now: () => nowMs, sleepImpl: async () => {} });
    const globalBlocked = await g6.checkAndAcquire("rsc");
    assert.equal(globalBlocked.allowed, false);
    assert.equal(globalBlocked.status, STATUS.INSTITUTIONAL_QUOTA_EXCEEDED);
    assert.equal(globalBlocked.scope, "hourly_global");

    const status = getGuardStatus({ env, now: () => nowMs });
    assert.equal(status.usage.hourly_global, 5);
    assert.equal(status.usage.hourly_by_bucket.cnki, 3);
  });

  test("trips persistent 24-hour circuit breaker on anti-bot/403/429 and supports explicit reset", async () => {
    const env = makeTempEnv();
    let nowMs = 1_700_000_000_000;
    const g1 = createInstitutionalGuard({ env, now: () => nowMs, sleepImpl: async () => {} });
    assert.equal((await g1.checkAndAcquire("elsevier")).allowed, true);

    const tripped = g1.recordOutcome("elsevier", {
      status: STATUS.SCIENCEDIRECT_ROBOT_CHECK,
      reason: "ScienceDirect robot check",
    });
    assert.equal(tripped.bucket, "elsevier");

    // Same run is halted immediately for ALL buckets.
    const sameRunOther = await g1.checkAndAcquire("wiley");
    assert.equal(sameRunOther.allowed, false);
    assert.equal(sameRunOther.status, STATUS.CIRCUIT_BREAKER_TRIPPED);

    // Even 2 hours later in a new run, elsevier remains locked for 24h.
    nowMs += 2 * 60 * 60 * 1000;
    const g2 = createInstitutionalGuard({ env, now: () => nowMs, sleepImpl: async () => {} });
    const stillLocked = await g2.checkAndAcquire("elsevier");
    assert.equal(stillLocked.allowed, false);
    assert.equal(stillLocked.status, STATUS.CIRCUIT_BREAKER_TRIPPED);
    assert.equal(stillLocked.bucket, "elsevier");

    // Manual reset clears it.
    const reset = resetCircuitBreaker("elsevier", { env, now: () => nowMs });
    assert.deepEqual(reset.cleared, ["elsevier"]);
    const g3 = createInstitutionalGuard({ env, now: () => nowMs, sleepImpl: async () => {} });
    assert.equal((await g3.checkAndAcquire("elsevier")).allowed, true);
  });

  test("normalizes publisher, CNKI, and DOI buckets accurately", () => {
    assert.equal(normalizeInstitutionalBucket({ route: "cnki" }), "cnki");
    assert.equal(normalizeInstitutionalBucket({ url: "https://kns.cnki.net/kcms/detail" }), "cnki");
    assert.equal(normalizeInstitutionalBucket({ url: "https://www.sciencedirect.com/science/article/pii/S1" }), "elsevier");
    assert.equal(normalizeInstitutionalBucket({ doi: "10.1111/pbi.14066" }), "wiley");
    assert.equal(normalizeInstitutionalBucket({ doi: "10.1021/jacs.0c00001" }), "acs");
  });
});

describe("end-to-end mixed batch campus-IP isolation", () => {
  test("allows unlimited official API batch while capping institutional routes at 3/run without touching CDP on excess", async () => {
    const env = makeTempEnv();
    let nowMs = 1_700_000_000_000;
    const guard = createInstitutionalGuard({
      env,
      now: () => nowMs,
      sleepImpl: async (ms) => { nowMs += ms; },
      random: () => 0,
    });
    const outDir = fs.mkdtempSync(path.join(os.tmpdir(), "mixed-batch-"));
    let browserLaunchCalls = 0;
    let webDownloadCalls = 0;
    let apiCalls = 0;

    const dois = [
      "10.1016/j.cell.2026.01.001",
      "10.1016/j.cell.2026.01.002",
      "10.1016/j.cell.2026.01.003",
      "10.1016/j.cell.2026.01.004",
      "10.1016/j.cell.2026.01.005",
      "10.1111/wiley.1",
      "10.1021/acs.2",
      "10.1039/rsc.3",
      "10.1093/oup.4",
    ];

    const results = await processBatchDois(
      dois,
      { out: outDir, si: true, noSi: false, proxy: "http://127.0.0.1:3456", debug: false, legacyStatus: false },
      {
        ensureBrowser: async () => { browserLaunchCalls += 1; },
        cnkiUrl: "https://kns.cnki.net/kns8s/defaultresult/index",
        contactEmail: "",
        singleDoi: false,
        isBatchRun: true,
        guard,
      },
      {
        fetchCrossrefByDoi: async (doi) => ({
          doi,
          title: `Paper ${doi}`,
          publisher: doi.startsWith("10.1016/") ? "Elsevier BV" : "Other Publisher",
          language: "en",
        }),
        providerCredentials: (provider) => provider === "elsevier" ? { api_key: "test-key" } : null,
        downloadPublisherArticle: async (article) => {
          apiCalls += 1;
          return {
            provider: "elsevier",
            status: STATUS.DOWNLOADED,
            accessMode: "publisher_api",
            bytes: 1234,
            title: article.title,
          };
        },
        downloadOpenAccessArticle: async (article, opts) => {
          assert.equal(opts.batchSafeOnly, true, "multi-paper run must enable batchSafeOnly OA mode");
          return { status: STATUS.OA_NOT_FOUND, provider: "open_access", oaAssessment: "confirmed_closed" };
        },
        downloadDoi: async (_proxy, doi, _outDir, wantSi) => {
          webDownloadCalls += 1;
          assert.equal(wantSi, false, "multi-paper run must never fetch browser SI");
          return { doi, status: STATUS.DOWNLOADED, bytes: 2345 };
        },
        downloadSiForDoi: async () => {
          throw new Error("must not fetch browser SI in batch mode");
        },
        sleepImpl: async () => {},
      }
    );

    assert.equal(apiCalls, 5, "all 5 official API papers must succeed");
    assert.equal(webDownloadCalls, 3, "institutional browser downloads must stop at 3");
    assert.equal(browserLaunchCalls, 3, "browser must never be touched for API papers or 4th institutional paper");

    // Verify API papers skipped browser SI safely.
    for (let i = 0; i < 5; i++) {
      assert.equal(results[i].status, STATUS.DOWNLOADED);
      assert.equal(results[i].si.status, "skipped_in_batch_mode");
    }
    // Verify 1st-3rd institutional papers succeeded, 4th was blocked cleanly with manual_url.
    assert.equal(results[5].status, STATUS.DOWNLOADED);
    assert.equal(results[6].status, STATUS.DOWNLOADED);
    assert.equal(results[7].status, STATUS.DOWNLOADED);
    assert.equal(results[8].status, STATUS.INSTITUTIONAL_BATCH_BLOCKED);
    assert.equal(results[8].manual_url, "https://doi.org/10.1093/oup.4");
  });

  test("halts remaining institutional papers immediately when first hits a publisher robot check", async () => {
    const env = makeTempEnv();
    let nowMs = 1_700_000_000_000;
    const guard = createInstitutionalGuard({
      env,
      now: () => nowMs,
      sleepImpl: async (ms) => { nowMs += ms; },
      random: () => 0,
    });
    let webCalls = 0;

    const results = await processBatchDois(
      ["10.1111/wiley.1", "10.1021/acs.2", "10.1039/rsc.3"],
      { out: fs.mkdtempSync(path.join(os.tmpdir(), "breaker-batch-")), si: false, noSi: true, proxy: "http://127.0.0.1:3456" },
      {
        ensureBrowser: async () => {},
        cnkiUrl: "https://kns.cnki.net/kns8s/defaultresult/index",
        contactEmail: "",
        singleDoi: false,
        isBatchRun: true,
        guard,
      },
      {
        fetchCrossrefByDoi: async (doi) => ({ doi, title: `Paper ${doi}`, publisher: "Other", language: "en" }),
        providerCredentials: () => null,
        downloadOpenAccessArticle: async () => ({ status: STATUS.OA_NOT_FOUND, provider: "open_access", oaAssessment: "confirmed_closed" }),
        downloadDoi: async (_proxy, doi) => {
          webCalls += 1;
          return { doi, status: STATUS.PUBLISHER_VERIFICATION_WAITING_USER, reason: "Cloudflare challenge" };
        },
        sleepImpl: async () => {},
      }
    );

    assert.equal(webCalls, 1, "must stop immediately after first wall without calling browser for subsequent papers");
    assert.equal(results[0].status, STATUS.PUBLISHER_VERIFICATION_WAITING_USER);
    assert.equal(results[0].circuit_breaker.bucket, "wiley");
    assert.equal(results[1].status, STATUS.CIRCUIT_BREAKER_TRIPPED);
    assert.equal(results[2].status, STATUS.CIRCUIT_BREAKER_TRIPPED);
  });

  test("anti-bot verification bypass is permanently disabled", async () => {
    const res = await handleVerification("http://127.0.0.1:1", "tab-1", {
      status: STATUS.SCIENCEDIRECT_ROBOT_CHECK,
      reason: "ScienceDirect robot check",
    });
    assert.equal(res.passed, false);
    assert.equal(res.attempted, false);
    assert.equal(res.disabled, true);
  });

  test("browser_pdf_downloader.mjs enforces shared guard before contacting CDP", () => {
    const env = makeTempEnv();
    const g = createInstitutionalGuard({ env, sleepImpl: async () => {} });
    g.tripCircuitBreaker("elsevier", {
      status: STATUS.SCIENCEDIRECT_ROBOT_CHECK,
      reason: "test lock",
    });

    const script = fileURLToPath(new URL("../../scripts/browser_pdf_downloader.mjs", import.meta.url));
    const out = path.join(env.LIT_DL_CONFIG_DIR, "paper.pdf");
    const run = spawnSync(
      process.execPath,
      [script, "--url", "https://www.sciencedirect.com/science/article/pii/S0092867426000010/pdfft", "--out", out],
      { encoding: "utf8", env: { ...process.env, ...env } }
    );
    assert.equal(run.status, 3);
    assert.match(run.stdout, /circuit_breaker_tripped/);
    assert.equal(fs.existsSync(out), false);
  });
});
