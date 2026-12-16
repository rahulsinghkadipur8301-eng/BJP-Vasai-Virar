import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DEFAULT_SCANNER_ERROR_COOLDOWN_MS,
  SCANNER_SOUND_STORAGE_KEY,
  getScannerToneSpec,
  playScannerTone,
  primeScannerAudio,
  readScannerSoundEnabled,
  saveScannerSoundEnabled,
  shouldPlayScannerErrorSound
} from './scannerAudio';

test('getScannerToneSpec produces distinct subtle ascending chime for success and descending pulse for error', () => {
  const success = getScannerToneSpec('success');
  assert.equal(success.length, 2);
  assert.ok(success[1].frequencyHz > success[0].frequencyHz);
  assert.ok(success.every((n) => n.peakGain > 0 && n.peakGain <= 0.1));

  const error = getScannerToneSpec('error');
  assert.equal(error.length, 2);
  assert.ok(error[1].frequencyHz < error[0].frequencyHz);
  assert.ok(error.every((n) => n.peakGain > 0 && n.peakGain <= 0.1));
});

test('scanner sound preference defaults to enabled and persists cleanly in storage', () => {
  const map = new Map<string, string>();
  const storage = {
    getItem: (k: string) => map.get(k) ?? null,
    setItem: (k: string, v: string) => {
      map.set(k, v);
    }
  };

  assert.equal(readScannerSoundEnabled(storage), true);
  saveScannerSoundEnabled(storage, false);
  assert.equal(map.get(SCANNER_SOUND_STORAGE_KEY), '0');
  assert.equal(readScannerSoundEnabled(storage), false);

  saveScannerSoundEnabled(storage, true);
  assert.equal(readScannerSoundEnabled(storage), true);
});

test('shouldPlayScannerErrorSound throttles repeated camera frame error beeps cleanly', () => {
  assert.equal(shouldPlayScannerErrorSound({ nowMs: 1000, lastPlayedMs: 0 }), true);
  assert.equal(
    shouldPlayScannerErrorSound({
      nowMs: 1500,
      lastPlayedMs: 1000,
      cooldownMs: DEFAULT_SCANNER_ERROR_COOLDOWN_MS
    }),
    false
  );
  assert.equal(
    shouldPlayScannerErrorSound({
      nowMs: 1000 + DEFAULT_SCANNER_ERROR_COOLDOWN_MS,
      lastPlayedMs: 1000,
      cooldownMs: DEFAULT_SCANNER_ERROR_COOLDOWN_MS
    }),
    true
  );
});

test('playScannerTone schedules oscillators when Web Audio is available and is no-op when muted', () => {
  const scheduled: Array<{ freq: number; type: string; gain: number }> = [];
  class FakeAudioContext {
    state: AudioContextState = 'running';
    currentTime = 1.0;
    destination = {} as AudioDestinationNode;
    resume = async () => {};
    createOscillator() {
      const entry = { freq: 0, type: 'sine', gain: 0 };
      scheduled.push(entry);
      return {
        get type() {
          return entry.type as OscillatorType;
        },
        set type(v: OscillatorType) {
          entry.type = v;
        },
        frequency: {
          setValueAtTime: (f: number) => {
            entry.freq = f;
          }
        },
        connect: () => {},
        start: () => {},
        stop: () => {}
      } as unknown as OscillatorNode;
    }
    createGain() {
      const target = scheduled[scheduled.length - 1];
      return {
        gain: {
          setValueAtTime: () => {},
          exponentialRampToValueAtTime: (val: number) => {
            if (target && val > target.gain) target.gain = val;
          }
        },
        connect: () => {}
      } as unknown as GainNode;
    }
  }

  const prevWindow = (globalThis as { window?: unknown }).window;
  (globalThis as { window?: unknown }).window = {
    AudioContext: FakeAudioContext
  };

  try {
    primeScannerAudio();
    assert.equal(playScannerTone('success', { enabled: false }), false);
    assert.equal(scheduled.length, 0);

    assert.equal(playScannerTone('success', { enabled: true }), true);
    assert.equal(scheduled.length, 2);
    assert.equal(scheduled[0].freq, 880);
    assert.equal(scheduled[1].freq, 1318.51);

    assert.equal(playScannerTone('error', { enabled: true }), true);
    assert.equal(scheduled.length, 4);
    assert.equal(scheduled[2].freq, 330);
    assert.equal(scheduled[3].freq, 247);
  } finally {
    (globalThis as { window?: unknown }).window = prevWindow;
  }
});
