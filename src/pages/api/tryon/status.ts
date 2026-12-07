/**
 * GET /api/tryon/status/?id=… — Virtual Atelier: status of one prediction.
 * Returns { status: 'pending' } | { status: 'completed', image } | { status: 'failed', error }.
 * The image is a data URI that FASHN keeps for 60 minutes; we do not store it.
 */
import type { APIRoute } from 'astro';
import { isAtelierEnabled } from '../../../features/virtual-atelier/config';
import { errorResponse, json } from '../../../features/virtual-atelier/errors';
import { getTryOnStatus } from '../../../features/virtual-atelier/fashn';

export const prerender = false;

export const GET: APIRoute = async ({ url }) => {
  if (!isAtelierEnabled()) return errorResponse('unavailable', 503);

  const id = url.searchParams.get('id') ?? '';
  if (!/^[A-Za-z0-9-]{8,100}$/.test(id)) return errorResponse('not-found', 400);

  const res = await getTryOnStatus(id);
  if (!res.ok) return errorResponse(res.code, res.code === 'unavailable' ? 503 : 502);
  return json(res.result);
};
