import crypto from 'node:crypto';
import { Storage } from '@google-cloud/storage';
import { isProductionMode } from '../db/env.ts';
import { safeErrorMessage } from './logRedactor.ts';

let cachedGcsClient: Storage | null = null;

function getGcsClient(): Storage {
  if (!cachedGcsClient) {
    cachedGcsClient = new Storage();
  }
  return cachedGcsClient;
}

export function getGcsPhotosBucketName(env: NodeJS.ProcessEnv = process.env): string | null {
  const bucket = (env.GCS_PHOTOS_BUCKET || '').trim();
  return bucket || null;
}

export function isGcsPhotoStorageEnabled(env: NodeJS.ProcessEnv = process.env): boolean {
  return Boolean(getGcsPhotosBucketName(env));
}

export function buildGcsPhotoObjectPath(
  objectKey: string,
  mimeType: string,
  now = new Date(),
  env: NodeJS.ProcessEnv = process.env
): string {
  const prefix = (env.GCS_PHOTOS_PREFIX || 'members/photos').trim().replace(/^\/+|\/+$/g, '');
  const yyyy = String(now.getUTCFullYear());
  const mm = String(now.getUTCMonth() + 1).padStart(2, '0');
  const ext =
    mimeType === 'image/webp' ? 'webp' : mimeType === 'image/png' ? 'png' : 'jpg';
  return `${prefix}/${yyyy}/${mm}/${objectKey}.${ext}`;
}

export interface PersistedPhotoDbRecord {
  objectKey: string;
  mimeType: string;
  byteSize: number;
  sha256: string;
  dataBase64: string | null;
  storageProvider: 'gcs' | 'postgres_base64';
  gcsBucket: string | null;
  gcsObjectPath: string | null;
  width: number;
  height: number;
}

/**
 * Stores a server-processed private member photograph binary object.
 * - When GCS_PHOTOS_BUCKET is configured: uploads private binary object to Google Cloud Storage
 *   and returns a PostgreSQL metadata-only record (dataBase64: null).
 * - In local/dev/test when GCS_PHOTOS_BUCKET is unset: stores compressed WebP in PostgreSQL
 *   for backward compatibility.
 * - In production (NODE_ENV=production): requires GCS_PHOTOS_BUCKET unless explicitly allowed
 *   via ALLOW_POSTGRES_BASE64_PHOTOS_IN_PROD=true.
 */
export async function persistProcessedMemberPhoto(params: {
  objectKey: string;
  buffer: Buffer;
  mimeType: string;
  sha256: string;
  width: number;
  height: number;
  env?: NodeJS.ProcessEnv;
  gcsUploader?: (args: {
    bucket: string;
    objectPath: string;
    buffer: Buffer;
    mimeType: string;
    metadata: Record<string, string>;
  }) => Promise<void>;
}): Promise<PersistedPhotoDbRecord> {
  const env = params.env ?? process.env;
  const bucketName = getGcsPhotosBucketName(env);

  if (bucketName) {
    const objectPath = buildGcsPhotoObjectPath(params.objectKey, params.mimeType, new Date(), env);
    const customMetadata: Record<string, string> = {
      objectKey: params.objectKey,
      sha256: params.sha256,
      width: String(params.width),
      height: String(params.height)
    };

    if (params.gcsUploader) {
      await params.gcsUploader({
        bucket: bucketName,
        objectPath,
        buffer: params.buffer,
        mimeType: params.mimeType,
        metadata: customMetadata
      });
    } else {
      const storage = getGcsClient();
      const file = storage.bucket(bucketName).file(objectPath);
      await file.save(params.buffer, {
        resumable: false,
        validation: 'crc32c',
        contentType: params.mimeType,
        metadata: {
          cacheControl: 'private, max-age=3600',
          contentDisposition: 'inline',
          metadata: customMetadata
        }
      });
    }

    return {
      objectKey: params.objectKey,
      mimeType: params.mimeType,
      byteSize: params.buffer.length,
      sha256: params.sha256,
      dataBase64: null,
      storageProvider: 'gcs',
      gcsBucket: bucketName,
      gcsObjectPath: objectPath,
      width: params.width,
      height: params.height
    };
  }

  const allowDbFallbackInProd =
    (env.ALLOW_POSTGRES_BASE64_PHOTOS_IN_PROD || '').trim().toLowerCase() === 'true';
  if (isProductionMode(env) && !allowDbFallbackInProd) {
    throw new Error(
      'GCS_PHOTOS_BUCKET_NOT_CONFIGURED: Configure private GCS_PHOTOS_BUCKET for production member photograph storage.'
    );
  }

  return {
    objectKey: params.objectKey,
    mimeType: params.mimeType,
    byteSize: params.buffer.length,
    sha256: params.sha256,
    dataBase64: params.buffer.toString('base64'),
    storageProvider: 'postgres_base64',
    gcsBucket: null,
    gcsObjectPath: null,
    width: params.width,
    height: params.height
  };
}

/**
 * Best-effort cleanup of a newly uploaded GCS object if the accompanying PostgreSQL
 * transaction rolls back (e.g. duplicate mobile or collision retry).
 */
export async function deleteOrphanGcsPhotoBestEffort(
  bucket: string | null | undefined,
  objectPath: string | null | undefined
): Promise<void> {
  if (!bucket || !objectPath) return;
  try {
    await getGcsClient().bucket(bucket).file(objectPath).delete({ ignoreNotFound: true });
  } catch (err) {
    console.warn('[photo-storage] Orphan GCS cleanup skipped:', safeErrorMessage(err));
  }
}

export async function downloadGcsPhotoBuffer(
  bucketName: string,
  objectPath: string
): Promise<Buffer> {
  const storage = getGcsClient();
  const [buffer] = await storage.bucket(bucketName).file(objectPath).download({
    validation: 'crc32c'
  });
  return buffer;
}

/**
 * Dual-read loader supporting both private Google Cloud Storage objects
 * and backward-compatible legacy PostgreSQL Base64 records.
 */
export async function loadStoredMemberPhotoBuffer(
  row: {
    storageProvider?: string | null;
    gcsBucket?: string | null;
    gcsObjectPath?: string | null;
    dataBase64?: string | null;
  },
  gcsDownloader: (bucket: string, objectPath: string) => Promise<Buffer> = downloadGcsPhotoBuffer
): Promise<Buffer | null> {
  if (row.storageProvider === 'gcs' && row.gcsBucket && row.gcsObjectPath) {
    try {
      return await gcsDownloader(row.gcsBucket, row.gcsObjectPath);
    } catch (err) {
      // If a legacy Base64 copy was preserved during migration, allow graceful read fallback
      if (row.dataBase64) {
        console.warn(
          '[photo-storage] GCS read failed; falling back to preserved legacy Base64 copy:',
          safeErrorMessage(err)
        );
        return Buffer.from(row.dataBase64, 'base64');
      }
      throw err;
    }
  }
  if (row.dataBase64) {
    return Buffer.from(row.dataBase64, 'base64');
  }
  return null;
}

export function computeSha256Hex(buffer: Buffer): string {
  return crypto.createHash('sha256').update(buffer).digest('hex');
}
