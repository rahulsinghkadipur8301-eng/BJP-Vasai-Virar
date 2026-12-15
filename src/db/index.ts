import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createRequire } from 'node:module';
import { drizzle as drizzlePg, type NodePgDatabase } from 'drizzle-orm/node-postgres';
import { Pool } from 'pg';
import * as schema from './schema.ts';
import {
  assertIsolatedBjpDatabase,
  hasCloudSqlConfig,
  isBvaDatabaseNameCollision,
  isProductionMode,
  resolveCloudSqlHost,
  resolveConfiguredDatabaseName,
  resolveDatabaseUrlFromEnv
} from './env.ts';
import { safeErrorMessage } from '../server/logRedactor.ts';

interface MinimalPgliteClient {
  waitReady: Promise<void>;
  close: () => Promise<void>;
}

interface DevPgliteModules {
  PGlite: new (dataDir?: string) => MinimalPgliteClient;
  drizzlePglite: (client: MinimalPgliteClient, opts: { schema: typeof schema }) => unknown;
}

const lazyRequire = createRequire(import.meta.url);
let cachedDevPgliteModules: DevPgliteModules | null | undefined;

function loadDevPgliteModules(): DevPgliteModules | null {
  if (isProductionMode()) return null;
  if (cachedDevPgliteModules !== undefined) return cachedDevPgliteModules;
  try {
    const pgliteMod = lazyRequire('@electric-sql/pglite') as {
      PGlite: DevPgliteModules['PGlite'];
    };
    const drizzleMod = lazyRequire('drizzle-orm/pglite') as {
      drizzle: DevPgliteModules['drizzlePglite'];
    };
    cachedDevPgliteModules = {
      PGlite: pgliteMod.PGlite,
      drizzlePglite: drizzleMod.drizzle
    };
    return cachedDevPgliteModules;
  } catch {
    cachedDevPgliteModules = null;
    return null;
  }
}

export {
  assertIsolatedBjpDatabase,
  isBvaDatabaseNameCollision,
  isProductionMode,
  resolveConfiguredDatabaseName,
  resolveDatabaseUrlFromEnv
};

declare global {
  var _postgresPool: Pool | undefined;
  var _pgliteClient: MinimalPgliteClient | undefined;
  var _pgliteInitFailed: boolean | undefined;
  var _drizzleDb: NodePgDatabase<typeof schema> | undefined;
}

export interface DatabaseRuntimeSummary {
  configured: boolean;
  external: boolean;
  provider: 'google_cloud_sql' | 'postgres_url' | 'embedded_pglite' | 'unconfigured';
  transport: 'unix_socket' | 'tcp' | 'embedded' | 'none';
  isolationViolation?: boolean;
}

function getDatabaseUrl(): string | null {
  return resolveDatabaseUrlFromEnv(process.env);
}

export function isExternalPostgresConfigured(env: NodeJS.ProcessEnv = process.env): boolean {
  return hasCloudSqlConfig(env) || Boolean(resolveDatabaseUrlFromEnv(env));
}

export function isEmbeddedFallbackPermitted(env: NodeJS.ProcessEnv = process.env): boolean {
  // CRITICAL PRODUCTION GUARD:
  // In production (NODE_ENV=production), NEVER silently initialize an empty temporary
  // embedded PGlite, SQLite, or JSON database.
  if (isProductionMode(env)) {
    return false;
  }
  if ((env.DISABLE_EMBEDDED_DB || '').trim().toLowerCase() === 'true') {
    return false;
  }
  return true;
}

function resolveEmbeddedPgliteDataDir(): string {
  const explicitDir = (process.env.PGLITE_DATA_DIR || '').trim();
  if (explicitDir) return explicitDir;
  if (process.env.VERCEL) {
    return path.join(os.tmpdir(), 'bjp-vvp-pgdata');
  }
  return path.resolve(process.cwd(), 'data', 'pgdata');
}

function getOrCreatePgliteClient(): MinimalPgliteClient | null {
  if (isExternalPostgresConfigured()) return null;
  if (!isEmbeddedFallbackPermitted()) return null;
  if (global._pgliteClient) return global._pgliteClient;
  if (global._pgliteInitFailed) return null;

  const mods = loadDevPgliteModules();
  if (!mods) {
    global._pgliteInitFailed = true;
    return null;
  }

  const dataDir = resolveEmbeddedPgliteDataDir();
  try {
    if (dataDir !== 'memory://') {
      fs.mkdirSync(dataDir, { recursive: true });
    }
    global._pgliteClient = new mods.PGlite(dataDir === 'memory://' ? undefined : dataDir);
    return global._pgliteClient;
  } catch (fsErr) {
    console.warn(
      '[db-pglite] Filesystem dataDir unavailable; falling back to in-memory embedded PostgreSQL:',
      safeErrorMessage(fsErr)
    );
    try {
      global._pgliteClient = new mods.PGlite();
      return global._pgliteClient;
    } catch (memErr) {
      global._pgliteInitFailed = true;
      console.error(
        '[db-pglite] Failed to initialize embedded PostgreSQL:',
        safeErrorMessage(memErr)
      );
      return null;
    }
  }
}

export function getDatabaseRuntimeSummary(env: NodeJS.ProcessEnv = process.env): DatabaseRuntimeSummary {
  const dbName = resolveConfiguredDatabaseName(env);
  const isolationViolation = isProductionMode(env) && isBvaDatabaseNameCollision(dbName);
  if (isolationViolation) {
    return {
      configured: false,
      external: false,
      provider: 'unconfigured',
      transport: 'none',
      isolationViolation: true
    };
  }
  if (hasCloudSqlConfig(env)) {
    const host = resolveCloudSqlHost(env) || '';
    return {
      configured: true,
      external: true,
      provider: 'google_cloud_sql',
      transport: host.startsWith('/') ? 'unix_socket' : 'tcp'
    };
  }
  const url = resolveDatabaseUrlFromEnv(env);
  if (url) {
    return {
      configured: true,
      external: true,
      provider: 'postgres_url',
      transport: 'tcp'
    };
  }
  if (isEmbeddedFallbackPermitted(env) && env === process.env && getOrCreatePgliteClient()) {
    return {
      configured: true,
      external: false,
      provider: 'embedded_pglite',
      transport: 'embedded'
    };
  }
  return {
    configured: false,
    external: false,
    provider: 'unconfigured',
    transport: 'none'
  };
}

export function isPostgresConfigured(env: NodeJS.ProcessEnv = process.env): boolean {
  if (isProductionMode(env)) {
    if (isBvaDatabaseNameCollision(resolveConfiguredDatabaseName(env))) {
      return false;
    }
    return isExternalPostgresConfigured(env);
  }
  return isExternalPostgresConfigured(env) || (env === process.env && Boolean(getOrCreatePgliteClient()));
}

export async function ensureDatabaseReady(): Promise<boolean> {
  if (isProductionMode()) {
    assertIsolatedBjpDatabase();
    return isExternalPostgresConfigured();
  }
  if (isExternalPostgresConfigured()) return true;
  const pglite = getOrCreatePgliteClient();
  if (!pglite) return false;
  try {
    await pglite.waitReady;
    return true;
  } catch (err) {
    console.error('[db-pglite] waitReady failed:', safeErrorMessage(err));
    return false;
  }
}

function parseBoundedInt(raw: string | undefined, fallback: number, min: number, max: number): number {
  const parsed = Number(raw);
  if (!Number.isFinite(parsed)) return fallback;
  return Math.max(min, Math.min(max, Math.floor(parsed)));
}

function resolveSslCa(): string | undefined {
  const inlineCa = (process.env.PG_SSL_CA || '').trim();
  if (inlineCa) {
    if (inlineCa.includes('BEGIN CERTIFICATE')) {
      return inlineCa.replace(/\\n/g, '\n');
    }
    if (fs.existsSync(inlineCa)) {
      return fs.readFileSync(inlineCa, 'utf8');
    }
  }
  const caPath = (process.env.PG_SSL_CA_PATH || '').trim();
  if (caPath && fs.existsSync(caPath)) {
    return fs.readFileSync(caPath, 'utf8');
  }
  return undefined;
}

function buildTlsSslOption(): { rejectUnauthorized: boolean; ca?: string } {
  const ca = resolveSslCa();
  const explicitReject = (process.env.PG_SSL_REJECT_UNAUTHORIZED || '').trim().toLowerCase();
  if (ca) {
    return {
      ca,
      rejectUnauthorized: explicitReject !== 'false'
    };
  }
  if (explicitReject === 'true') {
    return { rejectUnauthorized: true };
  }
  if (explicitReject === 'false') {
    return { rejectUnauthorized: false };
  }
  // When PG_SSL_STRICT=true without custom CA, validate against system root CAs
  if ((process.env.PG_SSL_STRICT || '').trim().toLowerCase() === 'true') {
    return { rejectUnauthorized: true };
  }
  return { rejectUnauthorized: false };
}

function shouldUseSsl(
  connectionString: string | null,
  resolvedHost: string | null
): boolean | { rejectUnauthorized: boolean; ca?: string } {
  const explicit = (process.env.PG_SSL || '').trim().toLowerCase();
  if (explicit === 'false' || explicit === '0' || explicit === 'disable') return false;
  if (explicit === 'true' || explicit === '1' || explicit === 'require' || explicit === 'verify-full') {
    return buildTlsSslOption();
  }
  if (connectionString) {
    const lower = connectionString.toLowerCase();
    if (lower.includes('sslmode=disable') || lower.includes('localhost') || lower.includes('127.0.0.1')) {
      return false;
    }
    const isManagedCloudPostgres =
      lower.includes('neon.tech') ||
      lower.includes('supabase.co') ||
      lower.includes('supabase.com') ||
      lower.includes('vercel-storage.com') ||
      lower.includes('rds.amazonaws.com') ||
      lower.includes('render.com') ||
      lower.includes('aivencloud.com') ||
      lower.includes('cockroachlabs.cloud');
    if (
      lower.includes('sslmode=require') ||
      lower.includes('sslmode=verify') ||
      isManagedCloudPostgres ||
      Boolean(process.env.VERCEL) ||
      isProductionMode()
    ) {
      return buildTlsSslOption();
    }
    return false;
  }
  const host = (resolvedHost || '').trim();
  // Cloud SQL Auth Proxy Unix sockets (/cloudsql/... or /app/cloudsql/...) encrypt via IAM mTLS outside pg SSL
  if (!host || host.startsWith('/') || host === 'localhost' || host === '127.0.0.1') {
    return false;
  }
  return Boolean(process.env.VERCEL) || isProductionMode() ? buildTlsSslOption() : false;
}

function isExpectedIdleDisconnect(err: unknown): boolean {
  if (!err || typeof err !== 'object') return false;
  const record = err as { code?: unknown; message?: unknown };
  const code = typeof record.code === 'string' ? record.code : '';
  const message = typeof record.message === 'string' ? record.message : '';
  return (
    code === 'ECONNRESET' ||
    code === 'EPIPE' ||
    code === 'ETIMEDOUT' ||
    code === '57P01' ||
    code === '57P02' ||
    code === '57P03' ||
    code === '08003' ||
    code === '08006' ||
    /connection terminated unexpectedly/i.test(message) ||
    /terminating connection due to administrator command/i.test(message) ||
    /server closed the connection unexpectedly/i.test(message)
  );
}

export const createPool = () => {
  assertIsolatedBjpDatabase();
  if (isProductionMode() && !isExternalPostgresConfigured()) {
    throw new Error(
      'PRODUCTION_DATABASE_NOT_CONFIGURED: Configure Cloud SQL (CLOUD_SQL_CONNECTION_NAME, SQL_USER, SQL_PASSWORD, SQL_DB_NAME) or DATABASE_URL. Silent local/embedded fallbacks are disabled in production.'
    );
  }
  if (!global._postgresPool) {
    const defaultMax = process.env.VERCEL ? 5 : 20;
    const maxConnections = parseBoundedInt(process.env.PG_POOL_MAX, defaultMax, 2, 50);
    const statementTimeoutMs = parseBoundedInt(process.env.PG_STATEMENT_TIMEOUT_MS, 15000, 1000, 60000);
    const connectionTimeoutMillis = parseBoundedInt(process.env.PG_CONNECTION_TIMEOUT_MS, 15000, 2000, 30000);
    // Keep default idle timeout short (10s) so idle sockets close cleanly before Cloud SQL scale-to-zero / proxy drop.
    const idleTimeoutMillis = parseBoundedInt(process.env.PG_IDLE_TIMEOUT_MS, 10000, 2000, 120000);

    const cloudSqlHost = hasCloudSqlConfig() ? resolveCloudSqlHost() : null;
    const connectionString = cloudSqlHost ? null : getDatabaseUrl();
    const ssl = shouldUseSsl(connectionString, cloudSqlHost);

    if (connectionString) {
      const lowerUrl = connectionString.toLowerCase();
      const isTransactionPooler =
        lowerUrl.includes('pgbouncer=true') ||
        lowerUrl.includes(':6543/') ||
        lowerUrl.includes(':6543?');
      global._postgresPool = new Pool({
        connectionString,
        ssl,
        max: maxConnections,
        connectionTimeoutMillis,
        idleTimeoutMillis,
        keepAlive: true,
        keepAliveInitialDelayMillis: 10000,
        ...(isTransactionPooler ? {} : { statement_timeout: statementTimeoutMs }),
        query_timeout: statementTimeoutMs + 2000
      });
    } else {
      const port = process.env.SQL_PORT ? Number(process.env.SQL_PORT) : undefined;
      const isUnixSocket = Boolean(cloudSqlHost && cloudSqlHost.startsWith('/'));
      global._postgresPool = new Pool({
        host: cloudSqlHost || process.env.SQL_HOST,
        port: !isUnixSocket && Number.isInteger(port) ? port : undefined,
        user: process.env.SQL_USER,
        password: process.env.SQL_PASSWORD,
        database: process.env.SQL_DB_NAME,
        ssl,
        max: maxConnections,
        connectionTimeoutMillis,
        idleTimeoutMillis,
        keepAlive: true,
        keepAliveInitialDelayMillis: 10000,
        statement_timeout: statementTimeoutMs,
        query_timeout: statementTimeoutMs + 2000
      });
    }

    global._postgresPool.on('error', (err) => {
      if (isExpectedIdleDisconnect(err)) {
        console.warn('[pg-pool] Idle database connection closed by server/proxy; pool will reconnect on next query.');
        return;
      }
      const message = safeErrorMessage(err);
      const code =
        err && typeof err === 'object' && 'code' in err && typeof (err as { code?: unknown }).code === 'string'
          ? ` (code=${(err as { code: string }).code})`
          : '';
      console.error(`[pg-pool] SQL pool client error: ${message}${code}`);
    });
  }
  return global._postgresPool;
};

function getOrCreateDrizzleDb(): NodePgDatabase<typeof schema> {
  if (!global._drizzleDb) {
    if (isExternalPostgresConfigured()) {
      global._drizzleDb = drizzlePg(createPool(), { schema });
    } else {
      const pglite = getOrCreatePgliteClient();
      const mods = pglite ? loadDevPgliteModules() : null;
      if (pglite && mods) {
        global._drizzleDb = mods.drizzlePglite(pglite, { schema }) as unknown as NodePgDatabase<typeof schema>;
      } else {
        global._drizzleDb = drizzlePg(createPool(), { schema });
      }
    }
  }
  return global._drizzleDb;
}

// Lazy Proxy guarantees zero PGlite / pg.Pool side effects at module import time
// (critical for Vercel cloud_run_proxy mode and fast side-effect-free unit tests).
export const db: NodePgDatabase<typeof schema> = new Proxy({} as NodePgDatabase<typeof schema>, {
  get(_target, prop, receiver) {
    const instance = getOrCreateDrizzleDb();
    const value = Reflect.get(instance as unknown as object, prop, receiver);
    return typeof value === 'function' ? value.bind(instance) : value;
  }
});

export function getPostgresPoolStats() {
  const activePool = global._postgresPool;
  const defaultMax = process.env.VERCEL ? 5 : 20;
  return {
    configuredMax: parseBoundedInt(process.env.PG_POOL_MAX, defaultMax, 2, 50),
    statementTimeoutMs: parseBoundedInt(process.env.PG_STATEMENT_TIMEOUT_MS, 15000, 1000, 60000),
    totalCount: activePool?.totalCount ?? (global._pgliteClient ? 1 : 0),
    idleCount: activePool?.idleCount ?? 0,
    waitingCount: activePool?.waitingCount ?? 0
  };
}

export const closePostgresPool = async () => {
  global._drizzleDb = undefined;
  if (global._postgresPool) {
    await global._postgresPool.end().catch(() => {});
    global._postgresPool = undefined;
  }
  if (global._pgliteClient) {
    await global._pgliteClient.close().catch(() => {});
    global._pgliteClient = undefined;
  }
};
