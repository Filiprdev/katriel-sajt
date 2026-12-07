/**
 * Daily limits (server only), stored in Upstash Redis through its REST API (no npm package).
 * - per visitor: TRYON_USER_DAILY_LIMIT tries, keyed by a one-way hash of the IP (the IP itself is never stored)
 * - whole site: TRYON_DAILY_CAP tries, so many IPs cannot use up all credits
 * Keys expire after 24 hours. Without Upstash env variables only the browser-side limit applies.
 */
import { limits } from './config';
import type { ErrorCode } from './errors';

type LimitResult = { ok: true; release: () => Promise<void> } | { ok: false; code: ErrorCode };

async function pipeline(commands: (string | number)[][]): Promise<{ result?: unknown }[]> {
  const { url, token } = limits.upstash!;
  const res = await fetch(`${url.replace(/\/$/, '')}/pipeline`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify(commands),
  });
  if (!res.ok) throw new Error(`Upstash HTTP ${res.status}`);
  return res.json();
}

async function hash(value: string): Promise<string> {
  const bytes = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(value));
  return Array.from(new Uint8Array(bytes), (b) => b.toString(16).padStart(2, '0')).join('').slice(0, 32);
}

/** Counts one try. Call release() if FASHN refused the request, so the try is not counted. */
export async function takeTry(ip: string | undefined): Promise<LimitResult> {
  if (!limits.upstash) return { ok: true, release: async () => {} };

  const day = new Date().toISOString().slice(0, 10);
  // The Upstash token doubles as the salt, so the hash cannot be reversed without it.
  const userKey = `atelier:user:${await hash(`${ip ?? 'unknown'}|${limits.upstash.token}`)}:${day}`;
  const siteKey = `atelier:site:${day}`;
  const ttl = 60 * 60 * 24;

  try {
    const [user, , site] = await pipeline([
      ['INCR', userKey],
      ['EXPIRE', userKey, ttl, 'NX'],
      ['INCR', siteKey],
      ['EXPIRE', siteKey, ttl, 'NX'],
    ]);
    const release = async () => {
      await pipeline([['DECR', userKey], ['DECR', siteKey]]).catch(() => {});
    };
    if (Number(user.result) > limits.perUserPerDay || Number(site.result) > limits.sitePerDay) {
      await release();
      return { ok: false, code: 'too-many' };
    }
    return { ok: true, release };
  } catch {
    // If Redis is down, fail closed: every try costs a credit.
    console.warn('[virtual-atelier] rate limit store unreachable');
    return { ok: false, code: 'unavailable' };
  }
}
