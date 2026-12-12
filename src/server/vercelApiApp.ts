import express from 'express';
import { sql } from 'drizzle-orm';
import {
  db,
  ensureDatabaseReady,
  getDatabaseRuntimeSummary,
  isExternalPostgresConfigured,
  isPostgresConfigured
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
 * - If `CLOUD_RUN_API_URL` is configured, transparently forwards `/api/*` to Google Cloud Run.
 * - Otherwise (default for Vercel), serves the complete Express API directly against
 *   the configured external PostgreSQL / Neon / Supabase database, or automatically boots
 *   the built-in embedded PostgreSQL engine (PGlite) so Memberships, Operations Centre,
 *   and Event Portal all work out of the box with zero 503 errors.
 */
export function resolveVercelApiMode(env: NodeJS.ProcessEnv = process.env): VercelApiRoutingMode {
  const cloudRunUrl = (env.CLOUD_RUN_API_URL || '').trim();
  return cloudRunUrl ? 'cloud_run_proxy' : 'direct_postgres';
}

export function createVercelApiApp(options?: {
  env?: NodeJS.ProcessEnv;
  allowLocalHttpForTesting?: boolean;
}) {
  const env = options?.env ?? process.env;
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
        allowLocalHttpForTesting: options?.allowLocalHttpForTesting
      })
    );
  } else {
    app.use('/api', createStrictCorsMiddleware(env));

    // Tag direct Vercel backend responses & auto-ensure PostgreSQL schema/columns once per cold start
    app.use('/api', (_req, res, next) => {
      res.setHeader('X-BVA-Backend-Route', 'vercel-direct-postgres');
      void ensurePostgresSchemaReady().finally(() => next());
    });

    const membershipApi = createMembershipApiRouter({
      fallbackStoreFactory: () => new EphemeralMembershipStore(),
      fallbackProviderLabel: 'vercel_ephemeral_fallback',
      fallbackTransportLabel: 'serverless_tmp_file'
    });

    app.get('/api/health', async (req, res) => {
      res.setHeader('Cache-Control', 'no-store');
      res.setHeader('X-Content-Type-Options', 'nosniff');
      const summary = getDatabaseRuntimeSummary();
      let dbConnected = false;
      let schemaReady = getSchemaCompatStatus().ready;
      if (isPostgresConfigured()) {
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
      const externalPersistent = isExternalPostgresConfigured() && dbConnected;
      const postgresActive = summary.configured && dbConnected;
      const fallbackActive = !summary.configured;
      const ok = postgresActive || fallbackActive;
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
          provider: postgresActive ? summary.provider : 'vercel_ephemeral_fallback',
          transport: postgresActive ? summary.transport : 'serverless_tmp_file'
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
