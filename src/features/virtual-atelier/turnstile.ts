/**
 * Cloudflare Turnstile check (server only). A token is valid once: a second submit of the same form
 * fails here, which also stops a double click from starting two paid generations.
 */
import { turnstile } from './config';

export async function verifyTurnstile(token: string, ip?: string): Promise<boolean> {
  if (!token || token.length > 2048 || !turnstile.secretKey) return false;
  const body = new URLSearchParams({ secret: turnstile.secretKey, response: token });
  if (ip) body.set('remoteip', ip);
  try {
    const res = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', { method: 'POST', body });
    const data = (await res.json()) as { success?: boolean };
    return data.success === true;
  } catch {
    console.warn('[virtual-atelier] Turnstile unreachable');
    return false;
  }
}
