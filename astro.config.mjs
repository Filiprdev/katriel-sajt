// @ts-check
import { defineConfig, envField } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import vercel from '@astrojs/vercel';

const secret = /** @type {const} */ ({ context: 'server', access: 'secret' });

export default defineConfig({
  // Production domain.
  site: 'https://www.katrielaccessories.com',
  // Every page is prerendered. Only the Virtual Atelier API routes (src/pages/api/) run on Vercel functions.
  output: 'static',
  adapter: vercel(),
  // Virtual Atelier settings (see CLAUDE.md). Secrets are read at runtime on the server and never reach the browser.
  env: {
    schema: {
      TRYON_ENABLED: envField.boolean({ ...secret, default: false }),
      FASHN_API_KEY: envField.string({ ...secret, optional: true }),
      FASHN_MODEL: envField.string({ ...secret, default: 'tryon-max' }),
      FASHN_MODE: envField.enum({ ...secret, values: ['fast', 'balanced', 'quality'], default: 'fast' }),
      FASHN_RESOLUTION: envField.enum({ ...secret, values: ['1k', '2k', '4k'], default: '1k' }),
      FASHN_SEED: envField.number({ ...secret, int: true, optional: true }),
      SITE_URL: envField.string({ ...secret, optional: true }),
      TURNSTILE_SITE_KEY: envField.string({ context: 'server', access: 'public', optional: true }),
      TURNSTILE_SECRET_KEY: envField.string({ ...secret, optional: true }),
      TRYON_USER_DAILY_LIMIT: envField.number({ ...secret, int: true, default: 5 }),
      TRYON_DAILY_CAP: envField.number({ ...secret, int: true, default: 100 }),
      UPSTASH_REDIS_REST_URL: envField.string({ ...secret, optional: true }),
      UPSTASH_REDIS_REST_TOKEN: envField.string({ ...secret, optional: true }),
    },
  },
  trailingSlash: 'always',
  build: { format: 'directory' },
  // English at /, Serbian (Latin) at /sr/.
  i18n: {
    locales: ['en', 'sr'],
    defaultLocale: 'en',
    routing: { prefixDefaultLocale: false },
  },
  integrations: [
    sitemap({
      i18n: { defaultLocale: 'en', locales: { en: 'en', sr: 'sr-Latn-RS' } },
    }),
  ],
});
