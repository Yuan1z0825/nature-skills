// Automatic CAPTCHA / robot-check / anti-bot bypass is intentionally DISABLED.
//
// First-principles safeguard: encountering a publisher robot check, CAPTCHA,
// Cloudflare challenge, CNKI slider, or 403 block is a direct abuse-monitoring
// warning. Attempting automated clicks or slider drags escalates a single check
// into a campus-wide IP ban and library compliance warning.
//
// Keep this minimal compatibility export so any caller receives an immediate
// non-attempt handoff signal and trips the institutional circuit breaker.

import { STATUS } from "./status-codes.mjs";

export async function handleVerification(_proxy, _target, wallInfo = {}, _opts = {}) {
  return {
    passed: false,
    attempted: false,
    disabled: true,
    status: wallInfo.status || STATUS.PUBLISHER_VERIFICATION_WAITING_USER,
    reason:
      "Automatic verification bypass is disabled to protect campus IP access. Complete verification manually in Chrome.",
  };
}

export { STATUS };
