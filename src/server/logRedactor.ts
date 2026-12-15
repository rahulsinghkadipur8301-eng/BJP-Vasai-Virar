/**
 * Server-side log redaction utilities.
 * Ensures credentials, connection strings, bearer/session tokens, MFA secrets,
 * base64 photo payloads, and 10-digit Indian mobile numbers never appear in logs.
 */

const REDACTION_PATTERNS: ReadonlyArray<{ pattern: RegExp; replacement: string }> = [
  // PostgreSQL / generic connection strings with embedded credentials
  {
    pattern: /\b(postgres(?:ql)?|mysql|mongodb(?:\+srv)?|redis):\/\/[^\s'"`]+/gi,
    replacement: '$1://[REDACTED_CONNECTION_URI]'
  },
  // Bearer & internal auth tokens
  {
    pattern: /\bBearer\s+[A-Za-z0-9._~+/=-]{8,}/gi,
    replacement: 'Bearer [REDACTED_TOKEN]'
  },
  {
    pattern: /\b(bva_ops_|bva_pat_|bva_evt_)[A-Za-z0-9_-]{8,}/g,
    replacement: '$1[REDACTED]'
  },
  // JWTs (header.payload.signature)
  {
    pattern: /\beyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}\b/g,
    replacement: '[REDACTED_JWT]'
  },
  // Base64 image data URLs
  {
    pattern: /data:image\/[a-z0-9.+-]+;base64,[A-Za-z0-9+/=\s]{16,}/gi,
    replacement: 'data:image/[REDACTED_BASE64]'
  },
  // Key-value secrets in text / JSON logs
  {
    pattern:
      /("(?:password|passwordHash|mfaSecret|totpSecret|secret|token|authorization|mobileNumber|dateOfBirth|address)"\s*:\s*)"[^"]*"/gi,
    replacement: '$1"[REDACTED]"'
  },
  {
    pattern:
      /\b(OPS_MASTER_SECRET|MEMBERSHIP_TOKEN_SECRET|SQL_PASSWORD|DATABASE_URL|BVA_PROXY_SHARED_SECRET|OPS_OWNER_PASSWORD|EVENT_ORGANIZER_PASSWORD)\s*=\s*[^\s,;]+/gi,
    replacement: '$1=[REDACTED]'
  },
  // 10-digit Indian mobile numbers (avoid masking 4-digit years or long timestamps)
  {
    pattern: /(?<!\d)(?:\+?91[\s-]?)?[6-9]\d{9}(?!\d)/g,
    replacement: '[REDACTED_MOBILE]'
  }
];

export function redactSensitiveText(input: string): string {
  if (!input) return '';
  let out = input;
  for (const { pattern, replacement } of REDACTION_PATTERNS) {
    out = out.replace(pattern, replacement);
  }
  return out;
}

export function safeErrorMessage(err: unknown, fallback = 'unexpected error'): string {
  if (!err) return fallback;
  const raw = err instanceof Error ? err.message : String(err);
  const redacted = redactSensitiveText(raw).trim();
  if (!redacted) return fallback;
  return redacted.length > 320 ? `${redacted.slice(0, 320)}…` : redacted;
}
