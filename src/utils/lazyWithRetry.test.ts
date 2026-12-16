import test from 'node:test';
import assert from 'node:assert/strict';
import {
  attemptStaleChunkRecovery,
  isDynamicImportError,
  loadModuleWithRetry
} from './lazyWithRetry';

test('isDynamicImportError recognises Vite/ESM dynamic module fetch errors', () => {
  assert.equal(
    isDynamicImportError(
      new TypeError(
        'Failed to fetch dynamically imported module: https://ais-dev.example/src/views/MembershipView.tsx'
      )
    ),
    true
  );
  assert.equal(
    isDynamicImportError(new Error('Importing a module script failed.')),
    true
  );
  assert.equal(isDynamicImportError(new Error('Loading chunk 42 failed.')), true);
  assert.equal(isDynamicImportError(new Error('Ordinary render error')), false);
});

test('loadModuleWithRetry retries transient dynamic import errors before resolving', async () => {
  let calls = 0;
  const result = await loadModuleWithRetry(
    async () => {
      calls += 1;
      if (calls < 3) {
        throw new TypeError(
          'Failed to fetch dynamically imported module: /src/views/MembershipView.tsx'
        );
      }
      return { default: 'ok' };
    },
    { retries: 2, retryDelayMs: 5 }
  );

  assert.equal(calls, 3);
  assert.deepEqual(result, { default: 'ok' });
});

test('loadModuleWithRetry does not retry non-module errors', async () => {
  let calls = 0;
  await assert.rejects(
    loadModuleWithRetry(
      async () => {
        calls += 1;
        throw new SyntaxError('Unexpected token');
      },
      { retries: 2, retryDelayMs: 5 }
    ),
    /Unexpected token/
  );
  assert.equal(calls, 1);
});

test('attemptStaleChunkRecovery reloads once per 15s cooldown for module fetch errors', () => {
  const store = new Map<string, string>();
  const storage = {
    getItem: (k: string) => store.get(k) ?? null,
    setItem: (k: string, v: string) => {
      store.set(k, v);
    }
  };

  let reloads = 0;
  const err = new TypeError('Failed to fetch dynamically imported module');

  assert.equal(
    attemptStaleChunkRecovery(err, storage, () => {
      reloads += 1;
    }, 100_000),
    true
  );
  assert.equal(reloads, 1);

  // Within 15s cooldown, refuse to trigger an infinite reload loop
  assert.equal(
    attemptStaleChunkRecovery(err, storage, () => {
      reloads += 1;
    }, 105_000),
    false
  );
  assert.equal(reloads, 1);

  // After cooldown expires, allow another clean recovery
  assert.equal(
    attemptStaleChunkRecovery(err, storage, () => {
      reloads += 1;
    }, 120_000),
    true
  );
  assert.equal(reloads, 2);

  // Non-module error never triggers auto-reload
  assert.equal(
    attemptStaleChunkRecovery(new Error('Normal component crash'), storage, () => {
      reloads += 1;
    }, 150_000),
    false
  );
  assert.equal(reloads, 2);
});
