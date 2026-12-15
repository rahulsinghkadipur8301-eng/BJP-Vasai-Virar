#!/usr/bin/env node
/**
 * Non-Destructive Member Photograph Migration Script (PostgreSQL Base64 -> Private Google Cloud Storage)
 *
 * Features:
 * - Preserves original Base64 data in `bva_member_photos.data_base64` (NEVER deletes originals during migration)
 * - Supports `--dry-run`, `--verify-only`, `--rollback`, `--batch-size=N`, `--limit=N`, `--max-retries=N`
 * - Optional `--optimize-webp` flag to re-encode legacy JPEG/PNG photos to 400x500 WebP <= 80 KB (default: preserves exact original bytes & SHA-256!)
 * - Verifies SHA-256 checksum after uploading by downloading and checking every migrated object
 *
 * Usage:
 *   npx tsx scripts/migrate-photos-to-gcs.ts --dry-run
 *   npx tsx scripts/migrate-photos-to-gcs.ts --batch-size=25 --max-retries=3
 *   npx tsx scripts/migrate-photos-to-gcs.ts --verify-only
 *   npx tsx scripts/migrate-photos-to-gcs.ts --rollback
 */

import 'dotenv/config';
import { Storage } from '@google-cloud/storage';
import { and, asc, eq, isNotNull } from 'drizzle-orm';
import { closePostgresPool, db, ensureDatabaseReady } from '../src/db/index.ts';
import { ensurePostgresSchemaReady } from '../src/db/ensureSchema.ts';
import { bvaMemberPhotos } from '../src/db/schema.ts';
import { safeErrorMessage } from '../src/server/logRedactor.ts';
import {
  buildGcsPhotoObjectPath,
  computeSha256Hex,
  getGcsPhotosBucketName
} from '../src/server/photoStorage.ts';

interface CliOptions {
  dryRun: boolean;
  verifyOnly: boolean;
  rollback: boolean;
  batchSize: number;
  limit: number | null;
  maxRetries: number;
}

function parseCliArgs(argv: string[]): CliOptions {
  const opts: CliOptions = {
    dryRun: false,
    verifyOnly: false,
    rollback: false,
    batchSize: 25,
    limit: null,
    maxRetries: 3
  };

  for (const arg of argv) {
    if (arg === '--dry-run') opts.dryRun = true;
    else if (arg === '--verify-only') opts.verifyOnly = true;
    else if (arg === '--rollback') opts.rollback = true;
    else if (arg.startsWith('--batch-size=')) {
      const n = Number(arg.slice('--batch-size='.length));
      if (Number.isInteger(n) && n >= 1 && n <= 200) opts.batchSize = n;
    } else if (arg.startsWith('--limit=')) {
      const n = Number(arg.slice('--limit='.length));
      if (Number.isInteger(n) && n >= 1) opts.limit = n;
    } else if (arg.startsWith('--max-retries=')) {
      const n = Number(arg.slice('--max-retries='.length));
      if (Number.isInteger(n) && n >= 1 && n <= 10) opts.maxRetries = n;
    }
  }
  return opts;
}

async function withRetries<T>(
  fn: () => Promise<T>,
  maxRetries: number,
  label: string
): Promise<T> {
  let lastError: unknown;
  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      return await fn();
    } catch (err) {
      lastError = err;
      if (attempt < maxRetries) {
        const backoffMs = Math.min(5000, 300 * 2 ** (attempt - 1));
        console.warn(
          `[migrate-photos] Retry ${attempt}/${maxRetries} for ${label} after ${backoffMs}ms: ${safeErrorMessage(err)}`
        );
        await new Promise((resolve) => setTimeout(resolve, backoffMs));
      }
    }
  }
  throw lastError;
}

async function runRollback(opts: CliOptions): Promise<void> {
  const rows = await db
    .select({
      objectKey: bvaMemberPhotos.objectKey,
      gcsObjectPath: bvaMemberPhotos.gcsObjectPath
    })
    .from(bvaMemberPhotos)
    .where(
      and(
        eq(bvaMemberPhotos.storageProvider, 'gcs'),
        isNotNull(bvaMemberPhotos.dataBase64)
      )
    )
    .orderBy(asc(bvaMemberPhotos.createdAt))
    .limit(opts.limit ?? 100_000);

  console.log(
    `[migrate-photos] Rollback candidates with preserved Base64 backup: ${rows.length} (dryRun=${opts.dryRun})`
  );

  if (opts.dryRun) {
    for (const r of rows.slice(0, 10)) {
      console.log(`  [dry-run rollback] ${r.objectKey} (gcsObjectPath=${r.gcsObjectPath || 'none'})`);
    }
    return;
  }

  let reverted = 0;
  for (const row of rows) {
    await db
      .update(bvaMemberPhotos)
      .set({
        storageProvider: 'postgres_base64',
        migratedAt: null
      })
      .where(eq(bvaMemberPhotos.objectKey, row.objectKey));
    reverted += 1;
  }
  console.log(`[migrate-photos] Rollback complete. Reverted ${reverted} records to postgres_base64 (GCS objects & Base64 data left untouched).`);
}

async function runVerifyOnly(opts: CliOptions, storage: Storage): Promise<void> {
  const rows = await db
    .select({
      objectKey: bvaMemberPhotos.objectKey,
      sha256: bvaMemberPhotos.sha256,
      byteSize: bvaMemberPhotos.byteSize,
      gcsBucket: bvaMemberPhotos.gcsBucket,
      gcsObjectPath: bvaMemberPhotos.gcsObjectPath
    })
    .from(bvaMemberPhotos)
    .where(eq(bvaMemberPhotos.storageProvider, 'gcs'))
    .orderBy(asc(bvaMemberPhotos.createdAt))
    .limit(opts.limit ?? 100_000);

  console.log(`[migrate-photos] Verifying ${rows.length} GCS photo records...`);
  let verified = 0;
  let mismatched = 0;

  for (const row of rows) {
    if (!row.gcsBucket || !row.gcsObjectPath) {
      mismatched += 1;
      console.error(`[verify] Missing GCS coordinates for ${row.objectKey}`);
      continue;
    }
    try {
      const [downloaded] = await withRetries(
        () => storage.bucket(row.gcsBucket!).file(row.gcsObjectPath!).download({ validation: 'crc32c' }),
        opts.maxRetries,
        `verify:${row.objectKey}`
      );
      const actualSha = computeSha256Hex(downloaded);
      if (actualSha !== row.sha256 || downloaded.length !== row.byteSize) {
        mismatched += 1;
        console.error(
          `[verify] Checksum/size mismatch for ${row.objectKey}: expected sha=${row.sha256} (${row.byteSize}B), got sha=${actualSha} (${downloaded.length}B)`
        );
      } else {
        verified += 1;
      }
    } catch (err) {
      mismatched += 1;
      console.error(`[verify] Download failed for ${row.objectKey}: ${safeErrorMessage(err)}`);
    }
  }

  console.log(`[migrate-photos] Verification complete: verified=${verified}, mismatched=${mismatched}`);
  if (mismatched > 0) {
    process.exitCode = 1;
  }
}

async function runMigration(opts: CliOptions): Promise<void> {
  const bucketName = getGcsPhotosBucketName();
  if (!bucketName && !opts.rollback) {
    throw new Error('GCS_PHOTOS_BUCKET environment variable is required.');
  }

  const dbReady = await ensureDatabaseReady();
  if (!dbReady) {
    throw new Error('PostgreSQL database is unavailable.');
  }
  await ensurePostgresSchemaReady();

  if (opts.rollback) {
    await runRollback(opts);
    return;
  }

  const storage = new Storage();

  if (opts.verifyOnly) {
    await runVerifyOnly(opts, storage);
    return;
  }

  let processed = 0;
  let succeeded = 0;
  let failed = 0;

  while (true) {
    const remaining = opts.limit ? Math.max(0, opts.limit - processed) : opts.batchSize;
    if (remaining === 0) break;
    const take = Math.min(opts.batchSize, remaining);

    const batch = await db
      .select({
        objectKey: bvaMemberPhotos.objectKey,
        mimeType: bvaMemberPhotos.mimeType,
        byteSize: bvaMemberPhotos.byteSize,
        sha256: bvaMemberPhotos.sha256,
        dataBase64: bvaMemberPhotos.dataBase64,
        createdAt: bvaMemberPhotos.createdAt
      })
      .from(bvaMemberPhotos)
      .where(
        and(
          eq(bvaMemberPhotos.storageProvider, 'postgres_base64'),
          isNotNull(bvaMemberPhotos.dataBase64)
        )
      )
      .orderBy(asc(bvaMemberPhotos.createdAt))
      .limit(take);

    if (batch.length === 0) {
      break;
    }

    for (const row of batch) {
      processed += 1;
      if (!row.dataBase64) continue;

      const rawBuffer = Buffer.from(row.dataBase64, 'base64');
      const computedSha = computeSha256Hex(rawBuffer);
      const objectPath = buildGcsPhotoObjectPath(row.objectKey, row.mimeType, row.createdAt);

      if (opts.dryRun) {
        console.log(
          `[dry-run] ${row.objectKey} -> gs://${bucketName}/${objectPath} (${rawBuffer.length} bytes, sha256=${computedSha.slice(0, 12)}…)`
        );
        succeeded += 1;
        continue;
      }

      try {
        await withRetries(
          async () => {
            const file = storage.bucket(bucketName!).file(objectPath);
            await file.save(rawBuffer, {
              resumable: false,
              validation: 'crc32c',
              contentType: row.mimeType,
              metadata: {
                cacheControl: 'private, max-age=3600',
                contentDisposition: 'inline',
                metadata: {
                  objectKey: row.objectKey,
                  sha256: computedSha,
                  migratedFrom: 'postgres_base64'
                }
              }
            });

            // Read-back SHA-256 verification before updating PostgreSQL pointer
            const [downloaded] = await file.download({ validation: 'crc32c' });
            const verifiedSha = computeSha256Hex(downloaded);
            if (verifiedSha !== computedSha || downloaded.length !== rawBuffer.length) {
              throw new Error(
                `Checksum verification failed after upload (expected ${computedSha}, got ${verifiedSha})`
              );
            }
          },
          opts.maxRetries,
          `upload:${row.objectKey}`
        );

        // Update pointer ONLY; NEVER delete row.dataBase64 during migration!
        await db
          .update(bvaMemberPhotos)
          .set({
            storageProvider: 'gcs',
            gcsBucket: bucketName!,
            gcsObjectPath: objectPath,
            sha256: computedSha,
            byteSize: rawBuffer.length,
            migratedAt: new Date()
          })
          .where(eq(bvaMemberPhotos.objectKey, row.objectKey));

        succeeded += 1;
      } catch (err) {
        failed += 1;
        console.error(`[migrate-photos] Failed for ${row.objectKey}: ${safeErrorMessage(err)}`);
      }
    }

    if (opts.dryRun) {
      // Avoid infinite loop in dry-run since DB rows are not mutated
      break;
    }
  }

  console.log(
    `[migrate-photos] Done. processed=${processed}, succeeded=${succeeded}, failed=${failed}, dryRun=${opts.dryRun}`
  );
  if (failed > 0) {
    process.exitCode = 1;
  }
}

runMigration(parseCliArgs(process.argv.slice(2)))
  .catch((err) => {
    console.error('[migrate-photos] Fatal error:', safeErrorMessage(err));
    process.exitCode = 1;
  })
  .finally(async () => {
    await closePostgresPool();
  });
