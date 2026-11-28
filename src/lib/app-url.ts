/**
 * The site's canonical origin, without a trailing slash.
 *
 * Resolution order:
 *   APP_URL                        — explicit, server-only (preferred)
 *   NEXT_PUBLIC_APP_URL            — legacy name, still honoured
 *   VERCEL_PROJECT_PRODUCTION_URL  — set automatically by Vercel
 *   http://localhost:3000
 *
 * Only server code reads this, so it deliberately avoids the NEXT_PUBLIC_
 * prefix: that prefix inlines a value into the browser bundle, and Vercel
 * (correctly) warns against marking such a variable sensitive.
 */
export function appUrl() {
  const vercel = process.env.VERCEL_PROJECT_PRODUCTION_URL;

  // When no explicit override is set (the Cloudflare Worker sets none of the
  // env vars above — VERCEL_* never exists here), DO NOT fall back to localhost
  // in production: a `http://localhost:3000` callback_url makes the live payment
  // gateway reject checkout with a 403. Use the canonical production origin
  // (same host as GATEWAY_BASE below). Local dev still falls back to localhost.
  const fallback =
    process.env.NODE_ENV === "production" ? "https://zephiel.com" : "http://localhost:3000";

  const raw =
    process.env.APP_URL ??
    process.env.NEXT_PUBLIC_APP_URL ??
    (vercel ? `https://${vercel}` : fallback);

  return raw.replace(/\/$/, "");
}

/**
 * Public base for gateway calls, shown in documentation and code samples.
 *
 * This is a literal rather than `appUrl()` because client components render it
 * too, and it must match the route that actually serves the gateway:
 * /api/v1/{slug}/{path}.
 */
export const GATEWAY_BASE = "https://zephiel.com/api/v1";
