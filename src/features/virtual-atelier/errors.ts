/**
 * Error codes shared by the API and the browser. The browser shows the matching text from
 * src/features/virtual-atelier/i18n.ts (`errors`). Never send raw provider messages to the customer.
 */
export const ERROR_CODES = [
  'bad-photo', // unreadable file, wrong type, too large, or the AI could not use the photo
  'timeout', // no result within ~90 s
  'unavailable', // switched off, missing keys, no credits, invalid key
  'busy', // FASHN rate or concurrency limit
  'too-many', // daily limit for this visitor or for the whole site
  'verification', // Turnstile failed or token reused
  'not-found', // slug without tryOn.enabled
  'failed', // anything else
] as const;

export type ErrorCode = (typeof ERROR_CODES)[number];

export function errorResponse(code: ErrorCode, status: number): Response {
  return json({ error: code }, status);
}

export function json(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' },
  });
}
