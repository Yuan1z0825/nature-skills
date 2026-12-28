import { saveFullTextResponse } from "./direct-download.mjs";
import { classifyProviderFailure } from "./provider-utils.mjs";
import { STATUS } from "./status-codes.mjs";
import { PROVIDER_REGISTRY } from "./provider-registry.mjs";

export const PROVIDER_CONFIG_URLS = Object.freeze(Object.fromEntries(
  Object.entries(PROVIDER_REGISTRY).map(([provider, descriptor]) => [provider, descriptor.config_url])
));

const SECRET_QUERY_PARAM_RE = /^(?:api[_-]?key|apikey|secret|password|authtoken|insttoken|access[_-]?token|authorization)$/i;

function safeSourceUrl(value) {
  const url = new URL(value);
  for (const key of [...url.searchParams.keys()]) {
    if (SECRET_QUERY_PARAM_RE.test(key)) url.searchParams.delete(key);
  }
  return String(url);
}

function providerRequest(article, provider, credentials, springerService) {
  const doi = encodeURIComponent(article.doi || "");
  if (provider === "elsevier") {
    const headers = { Accept: "application/pdf", "X-ELS-APIKey": credentials.api_key };
    if (credentials.insttoken) headers["X-ELS-Insttoken"] = credentials.insttoken;
    if (credentials.authtoken) headers["X-ELS-Authtoken"] = credentials.authtoken;
    return { url: `https://api.elsevier.com/content/article/doi/${doi}?httpAccept=application/pdf`, options: { headers } };
  }
  if (provider === "springer_nature") {
    const url = new URL("https://api.springernature.com/xmldata/jats");
    url.searchParams.set("q", `doi:${article.doi}`);
    url.searchParams.set("api_key", credentials.api_key);
    if (springerService === "openaccess") {
      url.hostname = "api.springernature.com";
      url.pathname = "/openaccess/jats";
    }
    return { url, options: { headers: { Accept: "application/xml" } } };
  }
  if (provider === "ieee") {
    if (!credentials.fulltext_endpoint) {
      return { unavailable: "IEEE metadata API key is configured, but paid Full-Text Access API product/endpoint is missing" };
    }
    const endpoint = credentials.fulltext_endpoint.replace("{doi}", encodeURIComponent(article.doi || ""));
    const url = new URL(endpoint);
    if (!url.searchParams.has("apikey")) url.searchParams.set("apikey", credentials.api_key);
    return { url, options: { headers: { Accept: "application/pdf, text/html, application/xml" } } };
  }
  throw new Error(`unsupported publisher provider: ${provider}`);
}

function failureResult(provider, status, extra = {}) {
  return {
    provider,
    status,
    fallbackConfirmationRequired: status === STATUS.API_NOT_ENTITLED || status === STATUS.API_FULLTEXT_UNAVAILABLE,
    ...extra,
  };
}

const MAX_AUTO_RETRY_AFTER_MS = 30_000;

export function parseRetryAfterMs(headerValue, nowMs = Date.now()) {
  if (headerValue == null || headerValue === "") return null;
  const text = String(headerValue).trim();
  if (/^\d+(?:\.\d+)?$/.test(text)) {
    return Math.max(0, Math.round(Number(text) * 1000));
  }
  const parsed = Date.parse(text);
  if (Number.isFinite(parsed)) {
    return Math.max(0, parsed - nowMs);
  }
  return null;
}

async function downloadPublisherRequest(article, {
  provider,
  credentials,
  outDir,
  fetchImpl = fetch,
  sleepImpl = (ms) => new Promise((resolve) => setTimeout(resolve, ms)),
  springerService,
} = {}) {
  if (!credentials?.api_key) {
    return failureResult(provider, STATUS.CREDENTIALS_MISSING, { configureUrl: PROVIDER_CONFIG_URLS[provider] });
  }
  const request = providerRequest(article, provider, credentials, springerService);
  if (request.unavailable) return failureResult(provider, STATUS.API_FULLTEXT_UNAVAILABLE, { detail: request.unavailable });
  let response;
  const maxAttempts = provider === "elsevier" ? 3 : 1;
  let lastError = "";
  let retryAfterSeconds = null;
  let attemptsMade = 0;
  for (let attempt = 1; attempt <= maxAttempts; attempt += 1) {
    attemptsMade = attempt;
    let waitMs = 0;
    try {
      response = await fetchImpl(request.url, { ...request.options, signal: AbortSignal.timeout(60000) });
      if (response.status === 429) {
        const retryAfterMs = parseRetryAfterMs(response.headers?.get?.("retry-after"));
        if (retryAfterMs !== null) {
          retryAfterSeconds = Math.max(1, Math.ceil(retryAfterMs / 1000));
          // Respect publisher quotas strictly: if the publisher asks for a long pause,
          // stop retrying immediately instead of hammering the endpoint.
          if (retryAfterMs > MAX_AUTO_RETRY_AFTER_MS || attempt >= maxAttempts) break;
          waitMs = retryAfterMs;
        } else {
          if (attempt >= maxAttempts) break;
          waitMs = 1000 * (2 ** (attempt - 1));
        }
        lastError = "HTTP 429";
      } else if (provider === "elsevier" && response.status >= 500 && attempt < maxAttempts) {
        lastError = `HTTP ${response.status}`;
        waitMs = 500 * attempt;
      } else {
        break;
      }
    } catch (error) {
      // Fetch errors can contain the request URL, including a Springer service key.
      lastError = provider === "springer_nature" ? "request failed" : String(error?.message || error).slice(0, 200);
      if (attempt === maxAttempts || provider !== "elsevier") break;
      waitMs = 500 * attempt;
    }
    if (waitMs > 0) await sleepImpl(waitMs);
  }
  if (!response) return failureResult(provider, STATUS.API_FULLTEXT_UNAVAILABLE, { reason: lastError || "request failed", attempts: attemptsMade });
  if (!response.ok) {
    return failureResult(provider, classifyProviderFailure({ status: response.status }), {
      httpStatus: response.status,
      attempts: attemptsMade,
      ...(retryAfterSeconds !== null ? { retryAfterSeconds } : {}),
    });
  }

  const saved = await saveFullTextResponse(response, {
    outDir,
    title: article.title,
    doi: article.doi,
    source: safeSourceUrl(request.url),
  });
  if (!saved.ok) {
    return failureResult(provider, STATUS.API_FULLTEXT_UNAVAILABLE, {
      httpStatus: saved.httpStatus,
      contentType: saved.contentType,
      reason: saved.reason,
    });
  }
  return {
    provider,
    status: saved.format === "pdf"
      ? STATUS.DOWNLOADED
      : saved.format === "html"
        ? STATUS.FULL_TEXT_HTML_AVAILABLE
        : STATUS.NATIVE_FULLTEXT_DOWNLOADED,
    accessMode: "publisher_api",
    ...saved,
  };
}

export async function downloadPublisherArticle(article, options = {}) {
  if (options.provider !== "springer_nature") return downloadPublisherRequest(article, options);
  const credentials = options.credentials;
  if (!credentials) return failureResult(options.provider, STATUS.CREDENTIALS_MISSING, { configureUrl: PROVIDER_CONFIG_URLS[options.provider] });
  const services = [
    ["fulltext", credentials.fulltext_api_key || credentials.api_key],
    ["openaccess", credentials.openaccess_api_key],
  ].filter(([, key]) => key);
  if (!services.length) {
    return failureResult(options.provider, STATUS.API_FULLTEXT_UNAVAILABLE, {
      detail: "Springer Meta credentials do not grant full text; configure an Open Access or Full Text service key",
    });
  }
  const serviceAttempts = [];
  for (const [service, api_key] of services) {
    const result = await downloadPublisherRequest(article, {
      ...options, credentials: { api_key }, springerService: service,
    });
    serviceAttempts.push({ service, status: result.status, ...(result.httpStatus ? { httpStatus: result.httpStatus } : {}) });
    if (result.ok || serviceAttempts.length === services.length) return { ...result, service, serviceAttempts };
  }
}
