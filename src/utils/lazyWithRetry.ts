import { ComponentType, LazyExoticComponent, lazy } from 'react';

const RELOAD_COOLDOWN_KEY = 'bjp_vvp_chunk_reload_at';
const RELOAD_COOLDOWN_MS = 15_000;

export function isDynamicImportError(error: unknown): boolean {
  const message =
    error instanceof Error
      ? `${error.name} ${error.message}`
      : typeof error === 'string'
      ? error
      : String(error ?? '');

  return /Failed to fetch dynamically imported module|error loading dynamically imported module|Importing a module script failed|Loading chunk|ChunkLoadError|Unable to preload CSS|Failed to load module script/i.test(
    message
  );
}

export function clearChunkReloadMarker(
  storage: Pick<Storage, 'removeItem'> | null | undefined =
    typeof window !== 'undefined' ? window.sessionStorage : null
): void {
  try {
    storage?.removeItem(RELOAD_COOLDOWN_KEY);
  } catch {
    // Ignore storage access errors in restricted iframes
  }
}

export function attemptStaleChunkRecovery(
  error: unknown,
  storage: Pick<Storage, 'getItem' | 'setItem'> | null | undefined =
    typeof window !== 'undefined' ? window.sessionStorage : null,
  reloadFn: (() => void) | undefined =
    typeof window !== 'undefined' ? () => window.location.reload() : undefined,
  nowMs: number = Date.now()
): boolean {
  if (!isDynamicImportError(error) || !reloadFn) {
    return false;
  }
  try {
    const rawLast = storage?.getItem(RELOAD_COOLDOWN_KEY);
    const lastAttempt = rawLast ? Number(rawLast) : 0;
    if (Number.isFinite(lastAttempt) && lastAttempt > 0 && nowMs - lastAttempt < RELOAD_COOLDOWN_MS) {
      return false;
    }
    storage?.setItem(RELOAD_COOLDOWN_KEY, String(nowMs));
  } catch {
    // Ignore storage errors and still attempt a reload once
  }
  reloadFn();
  return true;
}

export async function loadModuleWithRetry<T>(
  loader: () => Promise<T>,
  options: { retries?: number; retryDelayMs?: number } = {}
): Promise<T> {
  const retries = options.retries ?? 2;
  const baseDelayMs = options.retryDelayMs ?? 300;
  let lastError: unknown;

  for (let attempt = 0; attempt <= retries; attempt += 1) {
    try {
      const mod = await loader();
      clearChunkReloadMarker();
      return mod;
    } catch (err) {
      lastError = err;
      if (!isDynamicImportError(err) || attempt >= retries) {
        throw err;
      }
      const waitMs = baseDelayMs * (attempt + 1);
      await new Promise((resolve) => setTimeout(resolve, waitMs));
    }
  }

  throw lastError;
}

export function lazyWithRetry<T extends ComponentType<any>>(
  loader: () => Promise<{ default: T }>
): LazyExoticComponent<T> {
  return lazy(() => loadModuleWithRetry(loader));
}
