/**
 * Slug → product photo for FASHN (server only). The browser never sends a product image or URL,
 * so our key can only be used for pieces with tryOn.enabled.
 */
import { getEntry } from 'astro:content';
import { siteUrl } from './config';

export interface TryOnProduct {
  slug: string;
  kind: 'garment' | 'jewelry';
  image: string;
  prompt?: string;
}

export async function getTryOnProduct(slug: string): Promise<TryOnProduct | undefined> {
  if (!/^[a-z0-9-]{1,120}$/.test(slug)) return undefined;
  const product = await getEntry('products', slug);
  const tryOn = product?.data.tryOn;
  if (!product || !tryOn?.enabled) return undefined;
  return { slug: product.id, kind: tryOn.kind, image: tryOn.image, prompt: tryOn.prompt };
}

const LOCAL_HOSTS = new Set(['localhost', '127.0.0.1', '[::1]', '::1']);
/** Addresses FASHN cannot reach: this computer and the local network (phone testing via 192.168.x.x). */
const isLocalHost = (host: string) =>
  LOCAL_HOSTS.has(host) ||
  host.endsWith('.local') ||
  /^(10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)/.test(host);
const MIME: Record<string, string> = { jpg: 'image/jpeg', jpeg: 'image/jpeg', png: 'image/png', webp: 'image/webp' };

/**
 * Production: an absolute URL FASHN can fetch (SITE_URL, else the deployment's own origin).
 * Local dev (localhost or the local network): FASHN cannot reach it, so the file is read from public/ and sent as base64.
 */
export async function productImageInput(product: TryOnProduct, requestUrl: URL): Promise<string> {
  const base = siteUrl ? new URL(siteUrl) : requestUrl;
  if (!isLocalHost(base.hostname)) return new URL(product.image, base.origin).href;

  const { readFile } = await import('node:fs/promises');
  const { join } = await import('node:path');
  const bytes = await readFile(join(process.cwd(), 'public', product.image));
  const ext = product.image.split('.').pop()!.toLowerCase();
  return `data:${MIME[ext] ?? 'image/jpeg'};base64,${bytes.toString('base64')}`;
}
