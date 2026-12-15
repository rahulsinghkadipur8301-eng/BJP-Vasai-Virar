import express from 'express';
import { sql } from 'drizzle-orm';
import {
  db,
  ensureDatabaseReady,
  getDatabaseRuntimeSummary,
  isExternalPostgresConfigured,
  isPostgresConfigured,
  isProductionMode
} from '../db/index.ts';
import {
  ensurePostgresSchemaReady,
  getSchemaCompatStatus
} from '../db/ensureSchema.ts';
import { createMembershipApiRouter, resolvePublicOrigin } from './membershipApiRouter.ts';
import { EphemeralMembershipStore } from './ephemeralMembershipStore.ts';
import { createOpsApiRouter } from './opsRouter.ts';
import { createEventPortalRouter } from './eventPortalRouter.ts';
import {
  createStrictCorsMiddleware,
  createVercelCloudRunProxyHandler
} from './cloudRunSecurity.ts';

export type VercelApiRoutingMode = 'cloud_run_proxy' | 'direct_postgres';

/**
 * Determines how the Vercel `/api/*` serverless entrypoint routes requests:
 * - If `CLOUD_RUN_API_URL` is configured (recommended production topology), transparently
 *   forwards `/api/*` to private Google Cloud Run using Vercel OIDC + Google WIF.
 * - Otherwise, serves the Express API directly against external PostgreSQL.
 *   In production (`NODE_ENV === 'production'`), all ephemeral /tmp and PGlite fallbacks
 *   are strictly disabled and unavailable databases return 503 safely.
 */
export function resolveVercelApiMode(env: NodeJS.ProcessEnv = process.env): VercelApiRoutingMode {
  const cloudRunUrl = (env.CLOUD_RUN_API_URL || '').trim();
  return cloudRunUrl ? 'cloud_run_proxy' : 'direct_postgres';
}

export function createVercelApiApp(options?: {
  env?: NodeJS.ProcessEnv;
  allowLocalHttpForTesting?: boolean;
  oidcFetchImpl?: typeof fetch;
  idTokenProvider?: (req: express.Request, audience: string) => Promise<string | null>;
}) {
  const env = options?.env ?? process.env;
  const prodMode = isProductionMode(env);
  const app = express();
  app.disable('x-powered-by');
  app.set('trust proxy', true);

  const mode = resolveVercelApiMode(env);

  if (mode === 'cloud_run_proxy') {
    app.all(
      '/api/*',
      createVercelCloudRunProxyHandler({
        targetBaseUrl: env.CLOUD_RUN_API_URL,
        proxySecret: env.BVA_PROXY_SHARED_SECRET,
        env,
        allowLocalHttpForTesting: options?.allowLocalHttpForTesting,
        oidcFetchImpl: options?.oidcFetchImpl,
        idTokenProvider: options?.idTokenProvider
      })
    );
  } else {
    app.use('/api', createStrictCorsMiddleware(env));

    const effectiveDbEnv = prodMode ? env : process.env;

    // Tag direct Vercel backend responses & auto-ensure PostgreSQL schema/columns once per cold start
    app.use('/api', (_req, res, next) => {
      res.setHeader('X-BVA-Backend-Route', 'vercel-direct-postgres');
      if (isPostgresConfigured(effectiveDbEnv)) {
        void ensurePostgresSchemaReady().finally(() => next());
      } else {
        next();
      }
    });

    const membershipApi = createMembershipApiRouter(
      prodMode
        ? {}
        : {
            fallbackStoreFactory: () => new EphemeralMembershipStore(),
            fallbackProviderLabel: 'vercel_ephemeral_fallback',
            fallbackTransportLabel: 'serverless_tmp_file'
          }
    );

    app.get('/api/health', async (req, res) => {
      res.setHeader('Cache-Control', 'no-store');
      res.setHeader('X-Content-Type-Options', 'nosniff');
      const summary = getDatabaseRuntimeSummary(effectiveDbEnv);
      let dbConnected = false;
      let schemaReady = getSchemaCompatStatus().ready;
      if (isPostgresConfigured(effectiveDbEnv)) {
        try {
          await ensureDatabaseReady();
          await db.execute(sql`SELECT 1`);
          dbConnected = true;
          if (!schemaReady) {
            schemaReady = await ensurePostgresSchemaReady();
          }
        } catch {
          dbConnected = false;
        }
      }
      const externalPersistent = isExternalPostgresConfigured(effectiveDbEnv) && dbConnected;
      const postgresActive = summary.configured && dbConnected;
      const fallbackActive = !prodMode && !summary.configured;
      const ok = prodMode ? externalPersistent : postgresActive || fallbackActive;
      return res.status(ok ? 200 : 503).json({
        ok,
        service: 'bjp-vvp-vercel-api',
        runtime: 'vercel_serverless',
        persistent: externalPersistent,
        database: {
          connected: dbConnected,
          configured: summary.configured,
          external: summary.external,
          schemaReady: postgresActive ? schemaReady : false,
          provider: postgresActive
            ? summary.provider
            : prodMode
              ? 'unconfigured_production_db'
              : 'vercel_ephemeral_fallback',
          transport: postgresActive ? summary.transport : prodMode ? 'none' : 'serverless_tmp_file'
        },
        publicOriginConfigured: Boolean(resolvePublicOrigin(req))
      });
    });

    app.use('/api/memberships', membershipApi.router);
    app.use('/api/ops', createOpsApiRouter());
    app.use('/api/event-portal', createEventPortalRouter());
  }

  app.use((_req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    res.status(404).json({
      code: 'NOT_FOUND',
      message: 'API endpoint not found.'
    });
  });

  return app;
}
