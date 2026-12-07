/**
 * FASHN API client (server only). Docs: https://docs.fashn.ai/llms-full.txt
 * POST /v1/run starts a prediction and returns { id }; GET /v1/status/{id} returns
 * { status: starting | in_queue | processing | completed | failed, output?, error? }.
 * Never log images, results or the API key.
 */
import { fashn } from './config';
import type { ErrorCode } from './errors';

const BASE_URL = 'https://api.fashn.ai/v1';

type Result<T> = ({ ok: true } & T) | { ok: false; code: ErrorCode };

interface TryOnInput {
  /** Product photo: https URL or data URI. */
  productImage: string;
  /** Customer photo as a data URI (base64 keeps it out of FASHN's request history). */
  modelImage: string;
  /** Fixed per product, from tryOn.prompt. Omitted when empty. */
  prompt?: string;
}

/** Inputs for the configured model. tryon-max is the default; tryon-v1.6 uses other field names. */
function buildInputs({ productImage, modelImage, prompt }: TryOnInput): Record<string, unknown> {
  const common = {
    model_image: modelImage,
    output_format: 'jpeg',
    // Result comes back through our status endpoint and expires at FASHN after 60 minutes (no CDN URL).
    return_base64: true,
    ...(fashn.seed !== undefined ? { seed: fashn.seed } : {}),
  };
  if (fashn.model === 'tryon-v1.6') {
    const mode = { fast: 'performance', balanced: 'balanced', quality: 'quality' }[fashn.mode];
    return { ...common, garment_image: productImage, mode };
  }
  return {
    ...common,
    product_image: productImage,
    generation_mode: fashn.mode,
    resolution: fashn.resolution,
    ...(prompt?.trim() ? { prompt: prompt.trim() } : {}),
  };
}

function headers() {
  return { Authorization: `Bearer ${fashn.apiKey}`, 'Content-Type': 'application/json' };
}

/** API-level errors (HTTP status + { error: name }) → our codes. */
async function apiError(res: Response): Promise<ErrorCode> {
  let name = '';
  try {
    name = ((await res.json()) as { error?: string }).error ?? '';
  } catch {
    /* empty body */
  }
  console.warn(`[virtual-atelier] FASHN HTTP ${res.status} ${name}`);
  if (res.status === 401 || name === 'OutOfCredits') return 'unavailable';
  if (res.status === 429) return 'busy';
  if (res.status === 400) return 'bad-photo';
  return 'failed';
}

/** Runtime errors (status "failed") → our codes. */
function runtimeError(name: string | undefined): ErrorCode {
  console.warn(`[virtual-atelier] FASHN prediction failed: ${name ?? 'unknown'}`);
  switch (name) {
    case 'ImageLoadError':
    case 'InputValidationError':
    case 'ContentModerationError':
    case 'PoseError':
      return 'bad-photo';
    case 'UnavailableError':
      return 'busy';
    default:
      return 'failed';
  }
}

export async function startTryOn(input: TryOnInput): Promise<Result<{ id: string }>> {
  try {
    const res = await fetch(`${BASE_URL}/run`, {
      method: 'POST',
      headers: headers(),
      body: JSON.stringify({ model_name: fashn.model, inputs: buildInputs(input) }),
    });
    if (!res.ok) return { ok: false, code: await apiError(res) };
    const data = (await res.json()) as { id?: string; error?: unknown };
    if (!data.id) return { ok: false, code: 'failed' };
    return { ok: true, id: data.id };
  } catch {
    console.warn('[virtual-atelier] FASHN /run unreachable');
    return { ok: false, code: 'failed' };
  }
}

export type TryOnStatus =
  | { status: 'pending' }
  | { status: 'completed'; image: string }
  | { status: 'failed'; error: ErrorCode };

export async function getTryOnStatus(id: string): Promise<Result<{ result: TryOnStatus }>> {
  try {
    const res = await fetch(`${BASE_URL}/status/${encodeURIComponent(id)}`, { headers: headers() });
    if (!res.ok) return { ok: false, code: await apiError(res) };
    const data = (await res.json()) as {
      status?: string;
      output?: string[];
      error?: { name?: string } | null;
    };
    if (data.status === 'completed') {
      const image = data.output?.[0];
      // An expired base64 output (after 60 minutes) has no usable image.
      if (!image || image.startsWith('_')) return { ok: true, result: { status: 'failed', error: 'timeout' } };
      return { ok: true, result: { status: 'completed', image } };
    }
    if (data.status === 'failed') {
      return { ok: true, result: { status: 'failed', error: runtimeError(data.error?.name) } };
    }
    return { ok: true, result: { status: 'pending' } };
  } catch {
    console.warn('[virtual-atelier] FASHN /status unreachable');
    return { ok: false, code: 'failed' };
  }
}
