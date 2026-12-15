/**
 * Zero-side-effect database environment resolvers.
 * Safe to import from crypto, security, and pure unit-test modules
 * without initializing `pg.Pool` or embedded PGlite.
 */

export function isProductionMode(env: NodeJS.ProcessEnv = process.env): boolean {
  return (env.NODE_ENV || '').trim().toLowerCase() === 'production';
}

export function resolveCloudSqlHost(env: NodeJS.ProcessEnv = process.env): string | null {
  const explicitHost = (env.SQL_HOST || '').trim();
  if (explicitHost) return explicitHost;
  const connName = (env.CLOUD_SQL_CONNECTION_NAME || '').trim();
  if (connName) {
    return `/cloudsql/${connName.replace(/^\/+/, '')}`;
  }
  return null;
}

export function hasCloudSqlConfig(env: NodeJS.ProcessEnv = process.env): boolean {
  return Boolean(
    resolveCloudSqlHost(env) &&
      (env.SQL_USER || '').trim() &&
      (env.SQL_PASSWORD || '').trim() &&
      (env.SQL_DB_NAME || '').trim()
  );
}

export function resolveDatabaseUrlFromEnv(env: NodeJS.ProcessEnv = process.env): string | null {
  const hasCloudSql = hasCloudSqlConfig(env);
  // Never fall back to DATABASE_URL / POSTGRES_URL when Cloud SQL vars are configured,
  // or when Cloud SQL mode is explicitly forced outside Vercel serverless.
  const dbMode = (env.BVA_DB_MODE || '').trim().toLowerCase();
  if (hasCloudSql || (dbMode === 'cloudsql' && !env.VERCEL)) {
    return null;
  }
  const url = (
    env.DATABASE_URL ||
    env.POSTGRES_URL ||
    env.POSTGRES_PRISMA_URL ||
    env.DATABASE_URL_UNPOOLED ||
    env.POSTGRES_URL_NON_POOLING ||
    env.NEON_DATABASE_URL ||
    env.STORAGE_DATABASE_URL ||
    env.STORAGE_POSTGRES_URL ||
    env.SUPABASE_DB_URL ||
    env.SUPABASE_DATABASE_URL ||
    env.SUPABASE_POSTGRES_URL ||
    env.POSTGRESQL_URL ||
    env.PG_CONNECTION_STRING ||
    ''
  ).trim();
  return url || null;
}

export function resolveConfiguredDatabaseName(env: NodeJS.ProcessEnv = process.env): string | null {
  if (hasCloudSqlConfig(env)) {
    return (env.SQL_DB_NAME || '').trim() || null;
  }
  const explicit = (env.SQL_DB_NAME || '').trim();
  const url = resolveDatabaseUrlFromEnv(env);
  if (url) {
    try {
      const parsed = new URL(url);
      const dbPath = parsed.pathname.replace(/^\/+/, '').trim();
      if (dbPath) return decodeURIComponent(dbPath);
    } catch {
      // Ignore malformed URI here; pg.Pool will surface a safe error
    }
  }
  return explicit || null;
}

/**
 * Ensures the BJP Vasai Virar application uses its own isolated PostgreSQL database
 * and never accidentally connects to a Bahujan Vikas Aghadi (BVA) database.
 * Existing internal `bva_*` table prefixes inside the isolated BJP database remain preserved.
 */
export function isBvaDatabaseNameCollision(dbName: string | null | undefined): boolean {
  const cleaned = (dbName || '').trim().toLowerCase();
  if (!cleaned) return false;
  if (cleaned.includes('bjp')) return false;
  return (
    cleaned === 'bva' ||
    /^bva[_-]/.test(cleaned) ||
    /[_-]bva$/.test(cleaned) ||
    cleaned.includes('bahujan') ||
    cleaned.includes('vikas_aghadi') ||
    cleaned.includes('vikas-aghadi')
  );
}

export function assertIsolatedBjpDatabase(env: NodeJS.ProcessEnv = process.env): void {
  if (!isProductionMode(env)) return;
  const dbName = resolveConfiguredDatabaseName(env);
  if (isBvaDatabaseNameCollision(dbName)) {
    throw new Error(
      `ISOLATED_BJP_DATABASE_VIOLATION: Refusing to connect BJP production service to a BVA-named database ("${dbName}"). Provision and configure an isolated BJP database (e.g. "bjp_vasai_virar_prod").`
    );
  }
}
