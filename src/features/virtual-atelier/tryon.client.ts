/**
 * Virtual Atelier in the browser. No secrets here: only the slug, the Turnstile site key and texts.
 * - The photo is resized to ≤ 1536 px, turned upright (EXIF) and re-encoded as JPEG ~85 % (< 4 MB),
 *   which also converts iPhone HEIC photos in browsers that can display them.
 * - One request at a time; the Turnstile token is single-use, so a resubmit cannot start a second try.
 * - Polls the status every 2 s and gives up after 90 s.
 */

interface Config {
  slug: string;
  lang: string;
  siteKey: string;
  limit: number;
  errors: Record<string, string>;
  resultAlt: string;
  shareTitle: string;
  shareText: string;
  fileName: string;
}

interface Turnstile {
  render(el: HTMLElement, opts: Record<string, unknown>): string;
  reset(id?: string): void;
}
declare global {
  interface Window {
    turnstile?: Turnstile;
  }
}

const MAX_SIDE = 1536;
const MAX_BYTES = 3.9 * 1024 * 1024;
const MIN_SIDE = 256;
const POLL_MS = 2000;
const TIMEOUT_MS = 90_000;
const STORAGE_KEY = 'katriel-atelier-tries';

// ---------- Photo ----------

async function loadImage(file: Blob): Promise<HTMLImageElement> {
  const url = URL.createObjectURL(file);
  try {
    const img = new Image();
    img.src = url;
    await img.decode(); // modern browsers apply the EXIF orientation when decoding
    return img;
  } finally {
    URL.revokeObjectURL(url);
  }
}

async function preparePhoto(file: File): Promise<Blob> {
  const img = await loadImage(file);
  const w = img.naturalWidth;
  const h = img.naturalHeight;
  if (Math.min(w, h) < MIN_SIDE) throw new Error('bad-photo');
  const scale = Math.min(1, MAX_SIDE / Math.max(w, h));
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(w * scale);
  canvas.height = Math.round(h * scale);
  const ctx = canvas.getContext('2d')!;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
  for (const quality of [0.85, 0.75, 0.65]) {
    const blob = await new Promise<Blob | null>((r) => canvas.toBlob(r, 'image/jpeg', quality));
    if (blob && blob.size <= MAX_BYTES) return blob;
  }
  throw new Error('bad-photo');
}

// ---------- Daily limit in the browser (the server limit is the real one) ----------

function triesToday(): number {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '{}') as { day?: string; count?: number };
    return saved.day === new Date().toDateString() ? saved.count ?? 0 : 0;
  } catch {
    return 0;
  }
}
function countTry() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ day: new Date().toDateString(), count: triesToday() + 1 }));
  } catch {
    /* private mode */
  }
}

// ---------- Turnstile ----------

let turnstileScript: Promise<Turnstile> | undefined;
function loadTurnstile(): Promise<Turnstile> {
  turnstileScript ??= new Promise((resolve, reject) => {
    const s = document.createElement('script');
    s.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
    s.async = true;
    s.onload = () => (window.turnstile ? resolve(window.turnstile) : reject(new Error('turnstile')));
    s.onerror = () => reject(new Error('turnstile'));
    document.head.append(s);
  });
  return turnstileScript;
}

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

// ---------- Flow ----------

export function initAtelier(root: HTMLElement) {
  const config = JSON.parse(root.dataset.atelier!) as Config;
  const $ = <T extends HTMLElement>(sel: string) => root.querySelector<T>(sel)!;

  const form = $<HTMLFormElement>('[data-form]');
  const fileInputs = root.querySelectorAll<HTMLInputElement>('[data-file]');
  const previewWrap = $('[data-preview-wrap]');
  const preview = $<HTMLImageElement>('[data-preview]');
  const consent = $<HTMLInputElement>('[data-consent]');
  const submit = $<HTMLButtonElement>('[data-submit]');
  const errorBox = $('[data-error]');
  const loading = $('[data-loading]');
  const result = $('[data-result]');
  const resultTitle = $('[data-result-title]');
  const compare = $('[data-compare]');
  const before = $<HTMLImageElement>('[data-before]');
  const after = $<HTMLImageElement>('[data-after]');
  const range = $<HTMLInputElement>('[data-range]');
  const save = $<HTMLAnchorElement>('[data-save]');
  const share = $<HTMLButtonElement>('[data-share]');
  const again = $<HTMLButtonElement>('[data-again]');
  const live = $('[data-live]');
  const uploadLabel = $('[data-file-label]');

  let photo: Blob | undefined;
  let photoUrl: string | undefined;
  let resultUrl: string | undefined;
  let resultFile: File | undefined;
  let token = '';
  let widgetId: string | undefined;
  let busy = false;

  const showError = (code: string) => {
    errorBox.textContent = config.errors[code] ?? config.errors.failed;
    errorBox.hidden = false;
    errorBox.focus();
  };
  const clearError = () => {
    errorBox.hidden = true;
    errorBox.textContent = '';
  };
  const announce = (text: string) => {
    live.textContent = text;
  };
  const setBusy = (value: boolean) => {
    busy = value;
    submit.setAttribute('aria-disabled', String(value));
  };

  // Turnstile widget (rendered once, reset after every submit because tokens are single-use).
  const turnstileBox = $('[data-turnstile]');
  loadTurnstile()
    .then((ts) => {
      widgetId = ts.render(turnstileBox, {
        sitekey: config.siteKey,
        theme: 'light',
        language: config.lang === 'sr' ? 'sr' : 'en',
        callback: (t: string) => (token = t),
        'expired-callback': () => (token = ''),
        'error-callback': () => (token = ''),
      });
    })
    .catch(() => showError('unavailable'));
  const resetTurnstile = () => {
    token = '';
    if (widgetId !== undefined) window.turnstile?.reset(widgetId);
  };

  // Photo picked (upload or camera)
  fileInputs.forEach((input) =>
    input.addEventListener('change', async () => {
      const file = input.files?.[0];
      input.value = '';
      if (!file) return;
      clearError();
      try {
        photo = await preparePhoto(file);
      } catch {
        photo = undefined;
        previewWrap.hidden = true;
        showError('bad-photo');
        return;
      }
      if (photoUrl) URL.revokeObjectURL(photoUrl);
      photoUrl = URL.createObjectURL(photo);
      preview.src = photoUrl;
      previewWrap.hidden = false;
      uploadLabel.textContent = uploadLabel.dataset.changeLabel ?? uploadLabel.textContent;
    }),
  );

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (busy) return;
    clearError();
    if (!photo) return showError('photo');
    if (!consent.checked) return showError('consent');
    if (!token) return showError('verification');
    if (triesToday() >= config.limit) return showError('local-limit');

    setBusy(true);
    form.hidden = true;
    loading.hidden = false;
    announce(loading.querySelector('p')?.textContent ?? '');

    const body = new FormData();
    body.set('slug', config.slug);
    body.set('photo', photo, 'photo.jpg');
    body.set('cf-turnstile-response', token);
    resetTurnstile();

    try {
      const res = await fetch('/api/tryon/', { method: 'POST', body });
      const data = (await res.json().catch(() => ({}))) as { id?: string; error?: string };
      if (!res.ok || !data.id) throw new Error(data.error ?? 'failed');
      countTry();
      const image = await waitForResult(data.id);
      showResult(image);
    } catch (err) {
      const code = err instanceof TypeError ? 'network' : (err as Error).message;
      loading.hidden = true;
      form.hidden = false;
      showError(code);
      announce(config.errors[code] ?? config.errors.failed);
    } finally {
      setBusy(false);
    }
  });

  async function waitForResult(id: string): Promise<string> {
    const started = Date.now();
    let networkFailures = 0;
    while (Date.now() - started < TIMEOUT_MS) {
      await sleep(POLL_MS);
      let data: { status?: string; image?: string; error?: string };
      try {
        const res = await fetch(`/api/tryon/status/?id=${encodeURIComponent(id)}`, { cache: 'no-store' });
        data = await res.json();
        if (!res.ok) throw new Error(data.error ?? 'failed');
        networkFailures = 0;
      } catch (err) {
        if (err instanceof TypeError && ++networkFailures < 3) continue;
        throw err;
      }
      if (data.status === 'completed' && data.image) return data.image;
      if (data.status === 'failed') throw new Error(data.error ?? 'failed');
    }
    throw new Error('timeout');
  }

  async function showResult(image: string) {
    const blob = await (await fetch(image)).blob();
    if (resultUrl) URL.revokeObjectURL(resultUrl);
    resultUrl = URL.createObjectURL(blob);
    before.src = photoUrl!;
    after.src = resultUrl;
    save.href = resultUrl;
    resultFile = new File([blob], config.fileName, { type: blob.type || 'image/jpeg' });
    // Share the image itself where the device supports it (phones, most desktop browsers);
    // otherwise only "Download your look" is shown, as the main button.
    const canShare = Boolean(navigator.canShare?.({ files: [resultFile] }));
    share.hidden = !canShare;
    save.classList.toggle('btn--primary', !canShare);
    save.classList.toggle('btn--outline', canShare);
    range.value = '50';
    compare.style.setProperty('--pos', '50%');
    loading.hidden = true;
    result.hidden = false;
    resultTitle.focus();
    announce(config.resultAlt);
  }

  share.addEventListener('click', async () => {
    if (!resultFile) return;
    try {
      await navigator.share({ files: [resultFile], title: config.shareTitle, text: config.shareText });
    } catch {
      /* closed the share sheet */
    }
  });

  // Before/After divider: drag with a finger or the mouse anywhere on the image; arrow keys via the range input.
  const setPos = (pct: number) => {
    const v = Math.min(100, Math.max(0, pct));
    compare.style.setProperty('--pos', `${v}%`);
    range.value = String(Math.round(v));
  };
  const posFrom = (e: PointerEvent) => {
    const r = compare.getBoundingClientRect();
    setPos(((e.clientX - r.left) / r.width) * 100);
  };
  let dragging = false;
  compare.addEventListener('pointerdown', (e) => {
    dragging = true;
    compare.setPointerCapture(e.pointerId);
    posFrom(e);
  });
  compare.addEventListener('pointermove', (e) => {
    if (dragging) posFrom(e);
  });
  const stop = () => (dragging = false);
  compare.addEventListener('pointerup', stop);
  compare.addEventListener('pointercancel', stop);
  range.addEventListener('input', () => setPos(Number(range.value)));

  again.addEventListener('click', () => {
    result.hidden = true;
    form.hidden = false;
    photo = undefined;
    previewWrap.hidden = true;
    preview.removeAttribute('src');
    clearError();
    fileInputs[0]?.focus();
  });
}
