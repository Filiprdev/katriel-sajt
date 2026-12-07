/**
 * Virtual Atelier settings, read from environment variables (astro.config.mjs → env.schema).
 * Server only: importing astro:env/server secrets from browser code fails the build.
 * Nothing here depends on whose FASHN account is used: switching accounts = new FASHN_API_KEY.
 */
import {
  TRYON_ENABLED,
  FASHN_API_KEY,
  FASHN_MODEL,
  FASHN_MODE,
  FASHN_RESOLUTION,
  FASHN_SEED,
  SITE_URL,
  TURNSTILE_SECRET_KEY,
  TURNSTILE_SITE_KEY,
  TRYON_USER_DAILY_LIMIT,
  TRYON_DAILY_CAP,
  UPSTASH_REDIS_REST_URL,
  UPSTASH_REDIS_REST_TOKEN,
} from 'astro:env/server';

export const fashn = {
  apiKey: FASHN_API_KEY,
  model: FASHN_MODEL,
  mode: FASHN_MODE,
  resolution: FASHN_RESOLUTION,
  seed: FASHN_SEED,
};

export const siteUrl = SITE_URL;

export const turnstile = { siteKey: TURNSTILE_SITE_KEY, secretKey: TURNSTILE_SECRET_KEY };

export const limits = {
  perUserPerDay: TRYON_USER_DAILY_LIMIT,
  sitePerDay: TRYON_DAILY_CAP,
  upstash: UPSTASH_REDIS_REST_URL && UPSTASH_REDIS_REST_TOKEN
    ? { url: UPSTASH_REDIS_REST_URL, token: UPSTASH_REDIS_REST_TOKEN }
    : undefined,
};

/**
 * The atelier works only when it is switched on and every key is present.
 * Pages read this at build time (button, badge, home section); the API reads it on every request.
 */
export function isAtelierEnabled(): boolean {
  return Boolean(TRYON_ENABLED && FASHN_API_KEY && TURNSTILE_SITE_KEY && TURNSTILE_SECRET_KEY);
}

/** Largest customer photo the API accepts (the browser sends ~1536px JPEGs well under this). */
export const MAX_PHOTO_BYTES = 4 * 1024 * 1024;
