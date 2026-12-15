import type express from 'express';

export interface GcpWifOidcConfig {
  /**
   * Full Google Workload Identity Provider resource name, e.g.:
   * `projects/<PROJECT_NUMBER>/locations/global/workloadIdentityPools/<POOL_ID>/providers/<PROVIDER_ID>`
   * or prefixed with `//iam.googleapis.com/`.
   */
  workloadIdentityProvider: string;
  /**
   * Target Google Service Account email granted `roles/run.invoker` on the private Cloud Run service
   * and `roles/iam.workloadIdentityUser` + `roles/iam.serviceAccountTokenCreator` for the WIF principal.
   */
  serviceAccountEmail: string;
  /**
   * Target Cloud Run service URL (origin) used as the ID token `audience`.
   */
  audience: string;
}

export interface GcpOidcTokenResult {
  token: string;
  expiresAtMs: number;
  cached: boolean;
}

interface CachedIdToken {
  token: string;
  expiresAtMs: number;
}

const TOKEN_REFRESH_SKEW_MS = 60_000;
const DEFAULT_TOKEN_TTL_MS = 50 * 60 * 1000;
const STS_TOKEN_ENDPOINT = 'https://sts.googleapis.com/v1/token';

const tokenCache = new Map<string, CachedIdToken>();

export function clearGcpOidcTokenCache(): void {
  tokenCache.clear();
}

export function normalizeWorkloadIdentityAudience(provider: string): string {
  const trimmed = provider.trim();
  if (!trimmed) return '';
  if (trimmed.startsWith('//iam.googleapis.com/')) {
    return trimmed;
  }
  return `//iam.googleapis.com/${trimmed.replace(/^\/+/, '')}`;
}

export function resolveGcpWifOidcConfig(
  targetAudience: string,
  env: NodeJS.ProcessEnv = process.env
): GcpWifOidcConfig | null {
  const workloadIdentityProvider = (env.GCP_WORKLOAD_IDENTITY_PROVIDER || '').trim();
  const serviceAccountEmail = (env.GCP_SERVICE_ACCOUNT_EMAIL || '').trim();
  if (!workloadIdentityProvider || !serviceAccountEmail) {
    return null;
  }

  const audience = ((env.GCP_OIDC_AUDIENCE || '').trim() || targetAudience.trim()).replace(/\/+$/, '');
  if (!audience) {
    return null;
  }

  return {
    workloadIdentityProvider,
    serviceAccountEmail,
    audience
  };
}

export function extractVercelOidcToken(
  req?: Pick<express.Request, 'headers'>,
  env: NodeJS.ProcessEnv = process.env
): string {
  const headerVal = req?.headers?.['x-vercel-oidc-token'];
  if (typeof headerVal === 'string' && headerVal.trim()) {
    return headerVal.trim();
  }
  if (Array.isArray(headerVal) && typeof headerVal[0] === 'string' && headerVal[0].trim()) {
    return headerVal[0].trim();
  }
  const envToken = (env.VERCEL_OIDC_TOKEN || '').trim();
  if (envToken) {
    return envToken;
  }
  return '';
}

export function decodeJwtExpiryMs(jwt: string, fallbackNowMs: number = Date.now()): number {
  const parts = jwt.split('.');
  if (parts.length !== 3) {
    return fallbackNowMs + DEFAULT_TOKEN_TTL_MS;
  }
  try {
    const payloadJson = Buffer.from(parts[1], 'base64url').toString('utf8');
    const parsed = JSON.parse(payloadJson) as { exp?: unknown };
    if (typeof parsed.exp === 'number' && Number.isFinite(parsed.exp) && parsed.exp > 0) {
      return parsed.exp * 1000;
    }
  } catch {
    // Fall back to conservative default TTL if JWT payload cannot be decoded
  }
  return fallbackNowMs + DEFAULT_TOKEN_TTL_MS;
}

/**
 * Exchanges a short-lived Vercel OIDC token for a Google Cloud Run OIDC ID token using
 * Workload Identity Federation (Google STS -> IAM Credentials generateIdToken).
 *
 * No static JSON service-account keys are stored on Vercel.
 */
export async function mintCloudRunIdTokenViaVercelOidc(options: {
  config: GcpWifOidcConfig;
  subjectToken: string;
  fetchImpl?: typeof fetch;
  nowMs?: number;
  timeoutMs?: number;
}): Promise<GcpOidcTokenResult> {
  const nowMs = options.nowMs ?? Date.now();
  const fetchFn = options.fetchImpl ?? fetch;
  const timeoutMs = options.timeoutMs ?? 8_000;

  const subjectToken = options.subjectToken.trim();
  if (!subjectToken) {
    throw new Error(
      'VERCEL_OIDC_TOKEN_MISSING: Enable Vercel OIDC Federation (x-vercel-oidc-token / VERCEL_OIDC_TOKEN) before calling private Cloud Run.'
    );
  }

  const normalizedWifAudience = normalizeWorkloadIdentityAudience(options.config.workloadIdentityProvider);
  const serviceAccountEmail = options.config.serviceAccountEmail.trim();
  const targetAudience = options.config.audience.trim().replace(/\/+$/, '');

  const cacheKey = `${normalizedWifAudience}|${serviceAccountEmail}|${targetAudience}`;
  const existing = tokenCache.get(cacheKey);
  if (existing && existing.expiresAtMs - TOKEN_REFRESH_SKEW_MS > nowMs) {
    return {
      token: existing.token,
      expiresAtMs: existing.expiresAtMs,
      cached: true
    };
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    // Step 1: Exchange Vercel OIDC JWT for a federated Google STS access token
    const stsResponse = await fetchFn(STS_TOKEN_ENDPOINT, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json'
      },
      body: JSON.stringify({
        audience: normalizedWifAudience,
        grantType: 'urn:ietf:params:oauth:grant-type:token-exchange',
        requestedTokenType: 'urn:ietf:params:oauth:token-type:access_token',
        scope: 'https://www.googleapis.com/auth/cloud-platform',
        subjectTokenType: 'urn:ietf:params:oauth:token-type:jwt',
        subjectToken
      }),
      signal: controller.signal
    });

    if (!stsResponse.ok) {
      throw new Error(`GCP_STS_EXCHANGE_FAILED: HTTP ${stsResponse.status}`);
    }

    const stsJson = (await stsResponse.json()) as { access_token?: unknown };
    const federatedAccessToken = typeof stsJson.access_token === 'string' ? stsJson.access_token.trim() : '';
    if (!federatedAccessToken) {
      throw new Error('GCP_STS_EXCHANGE_FAILED: Missing federated access_token in STS response.');
    }

    // Step 2: Impersonate the Cloud Run invoker service account to mint an OIDC ID token
    const iamUrl = `https://iamcredentials.googleapis.com/v1/projects/-/serviceAccounts/${encodeURIComponent(
      serviceAccountEmail
    )}:generateIdToken`;

    const iamResponse = await fetchFn(iamUrl, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${federatedAccessToken}`,
        'Content-Type': 'application/json',
        Accept: 'application/json'
      },
      body: JSON.stringify({
        audience: targetAudience,
        includeEmail: true
      }),
      signal: controller.signal
    });

    if (!iamResponse.ok) {
      throw new Error(`GCP_IAM_ID_TOKEN_FAILED: HTTP ${iamResponse.status}`);
    }

    const iamJson = (await iamResponse.json()) as { token?: unknown };
    const idToken = typeof iamJson.token === 'string' ? iamJson.token.trim() : '';
    if (!idToken) {
      throw new Error('GCP_IAM_ID_TOKEN_FAILED: Missing OIDC id token in IAM response.');
    }

    const expiresAtMs = decodeJwtExpiryMs(idToken, nowMs);
    tokenCache.set(cacheKey, { token: idToken, expiresAtMs });

    return {
      token: idToken,
      expiresAtMs,
      cached: false
    };
  } finally {
    clearTimeout(timer);
  }
}
