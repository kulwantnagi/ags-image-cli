import { loadReferenceImage } from './reference.js';
import { NB2Error, requestTimeoutMs } from '../lib/errors.js';
import { inspectImage } from '../lib/image-meta.js';
import type { AspectRatio, ImageRequest, ImageResult, ImageSize } from './types.js';

// OpenAI Images API, the only route to GPT Image 2.6 (Sunburst / Flare).
// Written from developers.openai.com docs read 2026-12-07; request shape is
// covered by unit tests but has not yet been live-verified against a key.
// OPENAI_BASE_URL is the OpenAI SDKs' standard override (proxies, gateways).
const BASE = `${(process.env.OPENAI_BASE_URL || 'https://api.openai.com/v1').replace(/\/+$/, '')}/images`;

// GPT Image 2.6 size rules: WIDTHxHEIGHT, both multiples of 16, aspect between
// 1:3 and 3:1, no edge above 3840, total pixels 655,360..8,294,400.
const MAX_EDGE = 3840;
const MIN_PIXELS = 655_360;
const MAX_PIXELS = 8_294_400;

// Pixel targets per tier. 4K is the API maximum (3840x2160 = 8,294,400).
const TARGET_PIXELS: Record<ImageSize, number> = {
  '0.5K': MIN_PIXELS,
  '1K': 1024 * 1024,
  '2K': 2048 * 2048,
  '4K': MAX_PIXELS,
};

// USD per token, for models whose price OpenAI publishes on the model page.
// Flare's page was not read, so its cost falls back to the route estimate.
const PRICES: Record<string, { textIn: number; imageIn: number; imageOut: number }> = {
  'gpt-image-2.6-sunburst': { textIn: 5e-6, imageIn: 8e-6, imageOut: 30e-6 },
};

const floor16 = (n: number) => Math.max(16, Math.floor(n / 16) * 16);

/** Map a size tier and aspect ratio to a legal GPT Image 2.6 `size` string. */
export function openAISizeFor(size: ImageSize, aspect: AspectRatio): string {
  const [rw, rh] = aspect.split(':').map(Number);
  const ratio = rw / rh;
  if (ratio > 3 || ratio < 1 / 3) {
    throw new NB2Error('CAPABILITY_UNSUPPORTED', `GPT Image 2.6 supports aspect ratios between 1:3 and 3:1, not ${aspect}`);
  }
  const pixels = TARGET_PIXELS[size];
  let h = Math.sqrt(pixels / ratio);
  let w = h * ratio;
  // Clamp the long edge, keeping the ratio.
  const scale = Math.min(1, MAX_EDGE / Math.max(w, h));
  w *= scale;
  h *= scale;
  let W = floor16(w);
  let H = floor16(h);
  while (W * H > MAX_PIXELS) {
    if (W >= H) W -= 16; else H -= 16;
  }
  if (W * H < MIN_PIXELS) {
    throw new NB2Error('CAPABILITY_UNSUPPORTED', `Computed size ${W}x${H} is below the API minimum`);
  }
  return `${W}x${H}`;
}

export function buildOpenAIImageFields(modelId: string, request: ImageRequest): Record<string, string> {
  const aspect = request.aspectRatio ?? '1:1';
  let prompt = request.prompt;
  if (request.negativePrompt) prompt += `\n\nAvoid: ${request.negativePrompt}`;
  const fields: Record<string, string> = {
    model: modelId,
    prompt,
    n: '1',
    size: openAISizeFor(request.imageSize ?? '1K', aspect),
    output_format: 'png',
  };
  if (request.quality) fields.quality = request.quality;
  return fields;
}

function costFromUsage(modelId: string, usage: any): number | undefined {
  const price = PRICES[modelId];
  if (!price || !usage) return undefined;
  const inDetails = usage.input_tokens_details ?? {};
  const textIn = inDetails.text_tokens ?? (inDetails.image_tokens === undefined ? usage.input_tokens ?? 0 : 0);
  const imageIn = inDetails.image_tokens ?? 0;
  const out = usage.output_tokens ?? 0;
  return textIn * price.textIn + imageIn * price.imageIn + out * price.imageOut;
}

export async function generateViaOpenAI(
  apiKey: string,
  modelId: string,
  request: ImageRequest,
  basePath?: string,
): Promise<ImageResult> {
  const fields = buildOpenAIImageFields(modelId, request);
  const refs = request.referenceImages ?? [];

  let res: Response;
  const start = Date.now();
  try {
    if (refs.length) {
      // Edits take multipart form data with one `image[]` part per reference.
      const form = new FormData();
      for (const [k, v] of Object.entries(fields)) form.append(k, v);
      let i = 0;
      for (const ref of refs) {
        const { mimeType, data } = await loadReferenceImage(ref, basePath);
        const ext = mimeType.split('/')[1] ?? 'png';
        form.append('image[]', new Blob([Buffer.from(data, 'base64')], { type: mimeType }), `ref${i++}.${ext}`);
      }
      res = await fetch(`${BASE}/edits`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${apiKey}` },
        body: form,
        signal: AbortSignal.timeout(requestTimeoutMs()),
      });
    } else {
      res = await fetch(`${BASE}/generations`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...fields, n: 1 }),
        signal: AbortSignal.timeout(requestTimeoutMs()),
      });
    }
  } catch (err) {
    const e = err as Error;
    if (e.name === 'AbortError' || e.name === 'TimeoutError') {
      throw new NB2Error('TIMEOUT', `OpenAI request timed out after ${requestTimeoutMs()}ms`);
    }
    throw new NB2Error('NETWORK_ERROR', `OpenAI request failed: ${e.message}`);
  }

  if (!res.ok) {
    const text = await res.text().catch(() => '');
    let detail = text;
    let code: string | undefined;
    try {
      const err = JSON.parse(text)?.error;
      detail = err?.message || text;
      code = err?.code;
    } catch { /* not json */ }
    if (res.status === 401 || res.status === 403) throw new NB2Error('AUTH_INVALID', `OpenAI rejected key: ${detail}`);
    if (res.status === 429) throw new NB2Error('RATE_LIMITED', `OpenAI rate limit: ${detail}`);
    if (code === 'moderation_blocked' || /safety|moderation/i.test(detail)) {
      throw new NB2Error('CONTENT_BLOCKED', `OpenAI blocked the request: ${detail}`);
    }
    if (res.status >= 500 || res.status === 408 || res.status === 425) {
      throw new NB2Error('NETWORK_ERROR', `OpenAI ${res.status}: ${detail}`);
    }
    throw new NB2Error('GENERATION_FAILED', `OpenAI ${res.status}: ${detail}`);
  }

  let json: any;
  try {
    json = await res.json();
  } catch (err) {
    throw new NB2Error('NETWORK_ERROR', `OpenAI response body unreadable: ${(err as Error).message}`);
  }
  const b64: string | undefined = json?.data?.[0]?.b64_json;
  if (!b64) throw new NB2Error('GENERATION_FAILED', 'OpenAI returned no image data');
  const buffer = Buffer.from(b64, 'base64');
  const meta = inspectImage(buffer);

  return {
    buffer,
    mimeType: meta.mimeType || 'image/png',
    width: meta.width,
    height: meta.height,
    modelId,
    transport: 'openai-direct',
    durationMs: Date.now() - start,
    costUsd: costFromUsage(modelId, json.usage),
  };
}
