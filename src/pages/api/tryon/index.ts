/**
 * POST /api/tryon/ — Virtual Atelier: starts one FASHN try-on and returns { id }.
 * Body: multipart/form-data with slug, photo (JPEG/PNG/WebP, ≤ 4 MB) and the Turnstile token.
 * Order of checks: enabled → product → photo → Turnstile → daily limit → FASHN.
 * Nothing is stored; the photo and the result are never logged.
 */
import type { APIRoute } from 'astro';
import { isAtelierEnabled, MAX_PHOTO_BYTES } from '../../../features/virtual-atelier/config';
import { errorResponse, json } from '../../../features/virtual-atelier/errors';
import { getTryOnProduct, productImageInput } from '../../../features/virtual-atelier/product-image';
import { verifyTurnstile } from '../../../features/virtual-atelier/turnstile';
import { takeTry } from '../../../features/virtual-atelier/rate-limit';
import { startTryOn } from '../../../features/virtual-atelier/fashn';

export const prerender = false;

/** Detects the real image type from the first bytes (the file name and Content-Type can lie). */
function imageType(bytes: Uint8Array): string | undefined {
  if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) return 'image/jpeg';
  if (bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47) return 'image/png';
  const ascii = (from: number, to: number) => String.fromCharCode(...bytes.subarray(from, to));
  if (ascii(0, 4) === 'RIFF' && ascii(8, 12) === 'WEBP') return 'image/webp';
  return undefined;
}

export const POST: APIRoute = async ({ request, url, clientAddress }) => {
  if (!isAtelierEnabled()) return errorResponse('unavailable', 503);

  const length = Number(request.headers.get('content-length') ?? 0);
  if (length > MAX_PHOTO_BYTES + 64 * 1024) return errorResponse('bad-photo', 413);

  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return errorResponse('bad-photo', 400);
  }

  const product = await getTryOnProduct(String(form.get('slug') ?? ''));
  if (!product) return errorResponse('not-found', 404);

  const photo = form.get('photo');
  if (!(photo instanceof File) || photo.size === 0 || photo.size > MAX_PHOTO_BYTES) {
    return errorResponse('bad-photo', 400);
  }
  const bytes = new Uint8Array(await photo.arrayBuffer());
  const type = imageType(bytes);
  if (!type) return errorResponse('bad-photo', 415);

  let ip: string | undefined;
  try {
    ip = clientAddress;
  } catch {
    ip = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim();
  }

  const token = String(form.get('cf-turnstile-response') ?? '');
  if (!(await verifyTurnstile(token, ip))) return errorResponse('verification', 403);

  const limit = await takeTry(ip);
  if (!limit.ok) return errorResponse(limit.code, limit.code === 'too-many' ? 429 : 503);

  const started = await startTryOn({
    productImage: await productImageInput(product, url),
    modelImage: `data:${type};base64,${Buffer.from(bytes).toString('base64')}`,
    prompt: product.prompt,
  });
  if (!started.ok) {
    await limit.release();
    const status = started.code === 'unavailable' ? 503 : started.code === 'busy' ? 429 : started.code === 'bad-photo' ? 400 : 502;
    return errorResponse(started.code, status);
  }
  return json({ id: started.id });
};
