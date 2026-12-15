import crypto from 'node:crypto';
import type express from 'express';
import { isProductionMode } from '../db/env.ts';
import {
  extractVercelOidcToken,
  mintCloudRunIdTokenViaVercelOidc,
  resolveGcpWifOidcConfig
} from './gcpOidcAuth.ts';
import { safeErrorMessage } from './logRedactor.ts';

const PRIVATE_OR_LOOPBACK_HOST_PATTERNS: RegExp[] = [
  /^localhost$/i,
  /\.local$/i,
  /\.internal$/i,
  /^127\./,
  /^10\./,
  /^169\.254\./,
  /^192\.168\./,
  /^172\.(1[6-9]|2\d|3[0-1])\./,
  /^0\./,
  /^\[?::1\]?$/i,
  /^\[?fe80:/i,
  /^\[?fc00:/i,
  /^\[?fd/i
];

const DEFAULT_ALLOWED_ORIGINS: string[] = ['https://bjpvasaivirar.vercel.app'];

const HOP_BY_HOP_REQUEST_HEADERS = new Set([
  'host',
  'connection',
  'keep-alive',
  'proxy-authenticate',
  'proxy-authorization',
  'te',
  'trailer',
  'transfer-encoding',
  'upgrade',
  'content-length',
  'accept-encoding'
]);

const STRIPPED_INTERNAL_REQUEST_HEADERS = new Set([
  'x-bva-proxy-secret',
  'x-bva-forwarded-by',
  'x-bva-authorization',
  'x-serverless-authorization',
  'x-vercel-oidc-token'
]);

const HOP_BY_HOP_RESPONSE_HEADERS = new Set([
  'connection',
  'keep-alive',
  'proxy-authenticate',
  'proxy-authorization',
  'te',
  'trailer',
  'transfer-encoding',
  'upgrade',
  'content-encoding',
  'content-length'
]);

export function normalizeOrigin(raw: string | undefined | null): string | null {
  const trimmed = (raw || '').trim();
  if (!trimmed) return null;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') return null;
    if (parsed.username || parsed.password) return null;
    return parsed.origin;
  } catch {
    return null;
  }
}

function normalizeHostOrOrigin(raw: string | undefined | null): string | null {
  const trimmed = (raw || '').trim();
  if (!trimmed) return null;
  if (trimmed.startsWith('http://') || trimmed.startsWith('https://')) {
    return normalizeOrigin(trimmed);
  }
  return normalizeOrigin(`https://${trimmed}`);
}

export function parseAllowedOrigins(env: NodeJS.ProcessEnv = process.env): Set<string> {
  const origins = new Set<string>(DEFAULT_ALLOWED_ORIGINS);
  const strictHttps =
    isProductionMode(env) && (env.ALLOW_INSECURE_CORS_IN_PROD || '').trim().toLowerCase() !== 'true';

  const candidates = [
    ...(env.ALLOWED_ORIGINS || '').split(','),
    env.PUBLIC_SITE_ORIGIN || '',
    env.APP_URL || '',
    env.VERCEL_PROJECT_PRODUCTION_URL || '',
    env.VERCEL_URL || ''
  ];

  for (const item of candidates) {
    const normalized = normalizeHostOrOrigin(item);
    if (!normalized) continue;
    if (strictHttps && !normalized.startsWith('https://')) {
      continue;
    }
    origins.add(normalized);
  }

  return origins;
}

export function isPrivateOrLoopbackHostname(hostname: string): boolean {
  const cleaned = hostname.trim().toLowerCase();
  if (!cleaned) return true;
  return PRIVATE_OR_LOOPBACK_HOST_PATTERNS.some((pattern) => pattern.test(cleaned));
}

/**
 * Validates that a configured server-side Cloud Run API base URL is safe to proxy to.
 * Enforces HTTPS (with explicit opt-in for http://127.0.0.1 only during automated local tests)
 * and blocks loopback, private RFC1918, and cloud metadata addresses.
 */
export function validateCloudRunTargetUrl(
  rawUrl: string | undefined | null,
  options?: { allowLocalHttpForTesting?: boolean }
): { ok: true; baseUrl: URL } | { ok: false; reason: string } {
  const trimmed = (rawUrl || '').trim().replace(/\/+$/, '');
  if (!trimmed) {
    return { ok: false, reason: 'CLOUD_RUN_API_URL is not configured.' };
  }

  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    return { ok: false, reason: 'CLOUD_RUN_API_URL is not a valid URL.' };
  }

  if (parsed.username || parsed.password) {
    return { ok: false, reason: 'CLOUD_RUN_API_URL must not contain embedded credentials.' };
  }

  if (options?.allowLocalHttpForTesting && parsed.protocol === 'http:' && parsed.hostname === '127.0.0.1') {
    return { ok: true, baseUrl: new URL(parsed.origin) };
  }

  if (parsed.protocol !== 'https:') {
    return { ok: false, reason: 'CLOUD_RUN_API_URL must use HTTPS.' };
  }

  if (isPrivateOrLoopbackHostname(parsed.hostname)) {
    return { ok: false, reason: 'CLOUD_RUN_API_URL cannot target loopback or private network addresses.' };
  }

  if (parsed.pathname && parsed.pathname !== '/') {
    return { ok: false, reason: 'CLOUD_RUN_API_URL must be an origin without a base path.' };
  }

  return { ok: true, baseUrl: new URL(parsed.origin) };
}

/**
 * Resolves a request path safely against the validated Cloud Run origin.
 * Confines forwarding strictly to `/api/*` paths on the exact target origin.
 */
export function buildProxyTargetUrl(
  baseUrl: URL,
  originalUrl: string
): { ok: true; targetUrl: URL } | { ok: false; reason: string } {
  const raw = (originalUrl || '').trim();
  if (!raw.startsWith('/api/') && raw !== '/api') {
    return { ok: false, reason: 'Only /api/* routes may be forwarded.' };
  }
  if (raw.includes('\\') || raw.startsWith('//')) {
    return { ok: false, reason: 'Invalid proxy path.' };
  }

  let targetUrl: URL;
  try {
    targetUrl = new URL(raw, baseUrl);
  } catch {
    return { ok: false, reason: 'Malformed request URL.' };
  }

  if (targetUrl.origin !== baseUrl.origin) {
    return { ok: false, reason: 'Resolved proxy target escaped configured origin.' };
  }
  if (!targetUrl.pathname.startsWith('/api/')) {
    return { ok: false, reason: 'Normalized path escaped /api/ boundary.' };
  }

  return { ok: true, targetUrl };
}

/**
 * Strict exact-origin CORS middleware for Cloud Run API endpoints.
 * Never emits wildcard Access-Control-Allow-Origin: * on authenticated API routes.
 */
export function createStrictCorsMiddleware(env: NodeJS.ProcessEnv = process.env): express.RequestHandler {
  return (req, res, next) => {
    const originHeader = typeof req.headers.origin === 'string' ? req.headers.origin : '';
    const allowedOrigins = parseAllowedOrigins(env);
    const normalizedOrigin = normalizeOrigin(originHeader);
    const isAllowed = Boolean(normalizedOrigin && allowedOrigins.has(normalizedOrigin));

    res.setHeader('Vary', 'Origin');

    if (isAllowed && normalizedOrigin) {
      res.setHeader('Access-Control-Allow-Origin', normalizedOrigin);
      res.setHeader('Access-Control-Allow-Credentials', 'true');
      res.setHeader(
        'Access-Control-Allow-Headers',
        'Content-Type, Authorization, X-Requested-With, Idempotency-Key, Accept'
      );
      res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, PATCH, DELETE, OPTIONS');
      res.setHeader('Access-Control-Expose-Headers', 'Content-Disposition, X-BVA-Export-Id');
      res.setHeader('Access-Control-Max-Age', '600');
    }

    if (req.method === 'OPTIONS') {
      if (originHeader && !isAllowed) {
        return res.status(403).json({
          code: 'CORS_ORIGIN_DENIED',
          message: 'Origin is not permitted to access this API.'
        });
      }
      return res.status(204).end();
    }

    return next();
  };
}

/**
 * Shared proxy secret verification on Cloud Run when BVA_REQUIRE_PROXY_SECRET=true.
 * Uses constant-time comparison and fails closed if enabled without a configured secret.
 */
export function createProxySecretMiddleware(env: NodeJS.ProcessEnv = process.env): express.RequestHandler {
  return (req, res, next) => {
    const requireSecret = (env.BVA_REQUIRE_PROXY_SECRET || '').trim().toLowerCase() === 'true';
    const expected = (env.BVA_PROXY_SHARED_SECRET || '').trim();
    if (!requireSecret) {
      return next();
    }
    if (!expected) {
      return res.status(503).json({
        code: 'PROXY_SECRET_MISCONFIGURED',
        message: 'Proxy authorization is required but BVA_PROXY_SHARED_SECRET is not configured.'
      });
    }
    if (req.method === 'OPTIONS') {
      return next();
    }
    const provided =
      typeof req.headers['x-bva-proxy-secret'] === 'string'
        ? req.headers['x-bva-proxy-secret'].trim()
        : '';
    if (!provided) {
      return res.status(403).json({
        code: 'PROXY_AUTH_REQUIRED',
        message: 'Direct access requires an authorized proxy header.'
      });
    }
    const expectedBuf = Buffer.from(expected, 'utf8');
    const providedBuf = Buffer.from(provided, 'utf8');
    if (expectedBuf.length !== providedBuf.length || !crypto.timingSafeEqual(expectedBuf, providedBuf)) {
      return res.status(403).json({
        code: 'PROXY_AUTH_INVALID',
        message: 'Invalid proxy authorization header.'
      });
    }
    return next();
  };
}

async function readRawRequestBody(req: express.Request, maxBytes: number): Promise<Buffer | undefined> {
  if (req.method === 'GET' || req.method === 'HEAD') return undefined;
  if (Buffer.isBuffer(req.body)) return req.body;
  if (typeof req.body === 'string') return Buffer.from(req.body, 'utf8');
  if (req.body && typeof req.body === 'object' && Object.keys(req.body).length > 0) {
    return Buffer.from(JSON.stringify(req.body), 'utf8');
  }

  return await new Promise<Buffer>((resolve, reject) => {
    const chunks: Buffer[] = [];
    let total = 0;
    req.on('data', (chunk: Buffer | string) => {
      const buf = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk);
      total += buf.length;
      if (total > maxBytes) {
        reject(new Error('PAYLOAD_TOO_LARGE'));
        req.destroy();
        return;
      }
      chunks.push(buf);
    });
    req.on('end', () => resolve(Buffer.concat(chunks)));
    req.on('error', reject);
  });
}

export interface VercelCloudRunProxyOptions {
  targetBaseUrl?: string;
  proxySecret?: string;
  env?: NodeJS.ProcessEnv;
  timeoutMs?: number;
  maxBodyBytes?: number;
  allowLocalHttpForTesting?: boolean;
  /**
   * Optional custom fetch implementation used for Google STS/IAM OIDC exchanges (testing/injection).
   */
  oidcFetchImpl?: typeof fetch;
  /**
   * Optional custom ID token provider overriding WIF OIDC exchange (testing/custom IAM bridges).
   */
  idTokenProvider?: (req: express.Request, audience: string) => Promise<string | null>;
}

/**
 * Transparent reverse-proxy handler used by Vercel `/api/*` to forward every request
 * to the private Google Cloud Run API using Vercel OIDC + Google Workload Identity Federation.
 *
 * Uses `X-Serverless-Authorization: Bearer <google-id-token>` by default so application-level
 * `Authorization: Bearer bva_ops_...` / `bva_pat_...` tokens remain completely intact.
 * Setting `CLOUD_RUN_AUTH_HEADER=authorization` moves the application bearer token into
 * `X-BVA-Authorization` and places the Google ID token in `Authorization`.
 */
export function createVercelCloudRunProxyHandler(
  options?: VercelCloudRunProxyOptions
): express.RequestHandler {
  const timeoutMs = options?.timeoutMs ?? 25_000;
  const maxBodyBytes = options?.maxBodyBytes ?? 10 * 1024 * 1024; // 10 MB for photo uploads

  return async (req, res) => {
    const env = options?.env ?? process.env;
    const rawTarget = options?.targetBaseUrl ?? env.CLOUD_RUN_API_URL;
    const validated = validateCloudRunTargetUrl(rawTarget, {
      allowLocalHttpForTesting: options?.allowLocalHttpForTesting
    });

    if (!validated.ok) {
      res.setHeader('Cache-Control', 'no-store');
      return res.status(503).json({
        code: 'CLOUD_RUN_BACKEND_NOT_CONFIGURED',
        message:
          'The shared Google Cloud Run API backend is not configured on this deployment. Set CLOUD_RUN_API_URL in Vercel Environment Variables.'
      });
    }

    // Prevent proxy loops (header marker or self-targeting host)
    const existingForwardMarker =
      typeof req.headers['x-bva-forwarded-by'] === 'string'
        ? req.headers['x-bva-forwarded-by'].toLowerCase()
        : '';
    if (existingForwardMarker.includes('vercel-cloud-run-proxy')) {
      res.setHeader('Cache-Control', 'no-store');
      return res.status(508).json({
        code: 'PROXY_LOOP_DETECTED',
        message: 'Circular proxy request rejected.'
      });
    }

    const incomingHost =
      (typeof req.headers['x-forwarded-host'] === 'string' && req.headers['x-forwarded-host'].split(',')[0].trim()) ||
      (typeof req.headers.host === 'string' && req.headers.host.trim()) ||
      '';
    if (incomingHost && incomingHost.toLowerCase() === validated.baseUrl.host.toLowerCase()) {
      res.setHeader('Cache-Control', 'no-store');
      return res.status(508).json({
        code: 'PROXY_LOOP_DETECTED',
        message: 'CLOUD_RUN_API_URL cannot point back to the same Vercel host.'
      });
    }

    const resolved = buildProxyTargetUrl(validated.baseUrl, req.originalUrl || req.url);
    if (!resolved.ok) {
      return res.status(400).json({
        code: 'INVALID_PROXY_PATH',
        message: resolved.reason
      });
    }

    let bodyBuf: Buffer | undefined;
    try {
      bodyBuf = await readRawRequestBody(req, maxBodyBytes);
    } catch (err) {
      if (err instanceof Error && err.message === 'PAYLOAD_TOO_LARGE') {
        return res.status(413).json({
          code: 'PAYLOAD_TOO_LARGE',
          message: 'Request payload exceeds maximum allowed size.'
        });
      }
      return res.status(400).json({
        code: 'INVALID_REQUEST_BODY',
        message: 'Unable to read request body.'
      });
    }

    const forwardHeaders = new Headers();
    for (const [key, value] of Object.entries(req.headers)) {
      const lower = key.toLowerCase();
      if (HOP_BY_HOP_REQUEST_HEADERS.has(lower)) continue;
      if (STRIPPED_INTERNAL_REQUEST_HEADERS.has(lower)) continue;
      if (typeof value === 'string') {
        forwardHeaders.set(key, value);
      } else if (Array.isArray(value)) {
        for (const item of value) {
          forwardHeaders.append(key, item);
        }
      }
    }

    if (incomingHost) {
      forwardHeaders.set('x-forwarded-host', incomingHost);
    }
    forwardHeaders.set('x-forwarded-proto', 'https');
    forwardHeaders.set('x-bva-forwarded-by', 'vercel-cloud-run-proxy');

    // Obtain Google Cloud Run IAM OIDC ID token via Vercel OIDC + Workload Identity Federation
    let cloudRunIdToken: string | null = null;
    try {
      if (options?.idTokenProvider) {
        cloudRunIdToken = await options.idTokenProvider(req, validated.baseUrl.origin);
      } else {
        const wifConfig = resolveGcpWifOidcConfig(validated.baseUrl.origin, env);
        if (wifConfig) {
          const vercelOidcToken = extractVercelOidcToken(req, env);
          const minted = await mintCloudRunIdTokenViaVercelOidc({
            config: wifConfig,
            subjectToken: vercelOidcToken,
            fetchImpl: options?.oidcFetchImpl
          });
          cloudRunIdToken = minted.token;
        }
      }
    } catch (err) {
      console.error('Vercel-to-Cloud-Run OIDC authentication error:', safeErrorMessage(err));
      res.setHeader('Cache-Control', 'no-store');
      return res.status(502).json({
        code: 'CLOUD_RUN_OIDC_AUTH_FAILED',
        message: 'Unable to authenticate with private Google Cloud Run backend.'
      });
    }

    if (cloudRunIdToken) {
      const authHeaderMode = (env.CLOUD_RUN_AUTH_HEADER || 'x-serverless-authorization').trim().toLowerCase();
      if (authHeaderMode === 'authorization') {
        const existingAppAuth = forwardHeaders.get('authorization');
        if (existingAppAuth) {
          forwardHeaders.set('x-bva-authorization', existingAppAuth);
        }
        forwardHeaders.set('authorization', `Bearer ${cloudRunIdToken}`);
      } else {
        // Cloud Run natively validates X-Serverless-Authorization for IAM invocation
        // while leaving application-level Authorization headers untouched.
        forwardHeaders.set('x-serverless-authorization', `Bearer ${cloudRunIdToken}`);
      }
    }

    const proxySecret = (options?.proxySecret ?? env.BVA_PROXY_SHARED_SECRET ?? '').trim();
    if (proxySecret) {
      forwardHeaders.set('x-bva-proxy-secret', proxySecret);
    }

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);

    try {
      const upstream = await fetch(resolved.targetUrl.toString(), {
        method: req.method,
        headers: forwardHeaders,
        body: bodyBuf && bodyBuf.length > 0 ? new Uint8Array(bodyBuf) : undefined,
        redirect: 'manual',
        signal: controller.signal
      });

      res.status(upstream.status);

      upstream.headers.forEach((value, key) => {
        const lower = key.toLowerCase();
        if (HOP_BY_HOP_RESPONSE_HEADERS.has(lower) || lower === 'set-cookie') return;
        res.setHeader(key, value);
      });

      const getSetCookie = (upstream.headers as unknown as { getSetCookie?: () => string[] }).getSetCookie;
      if (typeof getSetCookie === 'function') {
        const cookies = getSetCookie.call(upstream.headers);
        if (cookies.length > 0) {
          res.setHeader('Set-Cookie', cookies);
        }
      } else {
        const singleCookie = upstream.headers.get('set-cookie');
        if (singleCookie) {
          res.setHeader('Set-Cookie', singleCookie);
        }
      }

      res.setHeader('X-BVA-Backend-Route', 'cloud-run-proxy');

      if (req.method === 'HEAD' || upstream.status === 204 || upstream.status === 304) {
        return res.end();
      }

      const arrayBuf = await upstream.arrayBuffer();
      return res.send(Buffer.from(arrayBuf));
    } catch (err) {
      const isTimeout = err instanceof Error && err.name === 'AbortError';
      console.error('Cloud Run proxy request failed:', safeErrorMessage(err));
      res.setHeader('Cache-Control', 'no-store');
      return res.status(isTimeout ? 504 : 502).json({
        code: isTimeout ? 'CLOUD_RUN_TIMEOUT' : 'CLOUD_RUN_UNREACHABLE',
        message: isTimeout
          ? 'The configured Cloud Run API timed out while processing the request.'
          : 'Unable to reach the configured Cloud Run API.'
      });
    } finally {
      clearTimeout(timer);
    }
  };
}
