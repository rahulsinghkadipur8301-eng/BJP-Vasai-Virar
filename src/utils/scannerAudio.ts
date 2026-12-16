export type ScannerAudioKind = 'success' | 'error';

export const SCANNER_SOUND_STORAGE_KEY = 'bjp_vvp_scanner_sound_v1';
export const DEFAULT_SCANNER_ERROR_COOLDOWN_MS = 2200;

export interface ToneNoteSpec {
  frequencyHz: number;
  startOffsetSec: number;
  durationSec: number;
  peakGain: number;
  type: OscillatorType;
}

export interface StorageReadWriteLike {
  getItem: (key: string) => string | null;
  setItem: (key: string, value: string) => void;
}

/**
 * Pure acoustic envelope specification for subtle QR scanner feedback:
 * - `success`: warm ascending two-note sine chime (A5 -> E6)
 * - `error`: gentle descending low double-pulse (F4 -> C4)
 */
export function getScannerToneSpec(kind: ScannerAudioKind): ToneNoteSpec[] {
  if (kind === 'success') {
    return [
      {
        frequencyHz: 880,
        startOffsetSec: 0,
        durationSec: 0.11,
        peakGain: 0.05,
        type: 'sine'
      },
      {
        frequencyHz: 1318.51,
        startOffsetSec: 0.075,
        durationSec: 0.18,
        peakGain: 0.055,
        type: 'sine'
      }
    ];
  }

  return [
    {
      frequencyHz: 330,
      startOffsetSec: 0,
      durationSec: 0.095,
      peakGain: 0.045,
      type: 'triangle'
    },
    {
      frequencyHz: 247,
      startOffsetSec: 0.1,
      durationSec: 0.13,
      peakGain: 0.04,
      type: 'triangle'
    }
  ];
}

export function readScannerSoundEnabled(storage?: StorageReadWriteLike | null): boolean {
  if (!storage) return true;
  try {
    const raw = storage.getItem(SCANNER_SOUND_STORAGE_KEY);
    if (raw === '0' || raw === 'false') return false;
    return true;
  } catch {
    return true;
  }
}

export function saveScannerSoundEnabled(
  storage: StorageReadWriteLike | null | undefined,
  enabled: boolean
): void {
  if (!storage) return;
  try {
    storage.setItem(SCANNER_SOUND_STORAGE_KEY, enabled ? '1' : '0');
  } catch {
    // Ignore storage quota or private browsing errors
  }
}

export function shouldPlayScannerErrorSound(params: {
  nowMs: number;
  lastPlayedMs: number;
  cooldownMs?: number;
}): boolean {
  const cooldown = params.cooldownMs ?? DEFAULT_SCANNER_ERROR_COOLDOWN_MS;
  if (params.lastPlayedMs <= 0) return true;
  return params.nowMs - params.lastPlayedMs >= cooldown;
}

let sharedAudioContext: AudioContext | null = null;

function resolveAudioContextCtor(): typeof AudioContext | null {
  if (typeof window === 'undefined') return null;
  return (
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext ||
    null
  );
}

function getOrCreateSharedAudioContext(): AudioContext | null {
  const Ctor = resolveAudioContextCtor();
  if (!Ctor) return null;
  if (sharedAudioContext && sharedAudioContext.state !== 'closed') {
    return sharedAudioContext;
  }
  try {
    sharedAudioContext = new Ctor();
    return sharedAudioContext;
  } catch {
    return null;
  }
}

/**
 * Unlocks / primes the shared Web Audio context synchronously inside a user gesture
 * (e.g. clicking "Scan Card QR" or "Open Camera to Scan") so asynchronous camera scan
 * callbacks can play subtle chimes reliably on iOS Safari and Android Chrome.
 */
export function primeScannerAudio(): void {
  const ctx = getOrCreateSharedAudioContext();
  if (!ctx) return;
  if (ctx.state === 'suspended') {
    void ctx.resume().catch(() => {});
  }
}

function scheduleToneNotes(ctx: AudioContext, notes: ToneNoteSpec[]): void {
  const baseTime = ctx.currentTime + 0.005;
  for (const note of notes) {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = note.type;
    osc.frequency.setValueAtTime(note.frequencyHz, baseTime + note.startOffsetSec);

    const start = baseTime + note.startOffsetSec;
    const attackEnd = start + 0.012;
    const stopTime = start + note.durationSec;

    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(Math.max(0.001, note.peakGain), attackEnd);
    gain.gain.exponentialRampToValueAtTime(0.0001, stopTime);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(start);
    osc.stop(stopTime + 0.01);
  }
}

/**
 * Plays a subtle Web Audio chime (`success`) or error tone (`error`).
 * Never throws when muted, headless, or restricted by browser autoplay policy.
 */
export function playScannerTone(
  kind: ScannerAudioKind,
  options?: { enabled?: boolean }
): boolean {
  if (options?.enabled === false) return false;
  const ctx = getOrCreateSharedAudioContext();
  if (!ctx) return false;

  const notes = getScannerToneSpec(kind);
  try {
    if (ctx.state === 'suspended') {
      void ctx
        .resume()
        .then(() => {
          scheduleToneNotes(ctx, notes);
        })
        .catch(() => {});
      return true;
    }
    scheduleToneNotes(ctx, notes);
    return true;
  } catch {
    return false;
  }
}
