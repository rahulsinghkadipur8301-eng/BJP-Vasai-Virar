export const DEFAULT_GOOGLE_MAPS_MAP_ID = 'DEMO_MAP_ID';
export const GOOGLE_MAPS_ATTRIBUTION_ID = 'gmp_mcp_codeassist_v1_aistudio';
export const GOOGLE_MAPS_CONFIG_FAILED_EVENT = 'gmp-map-config-failed';
export const GOOGLE_MAPS_QUOTA_EXCEEDED_EVENT = 'gmp-quota-exceeded';

export type GoogleMapsErrorCategory = 'quota' | 'map_config' | 'auth';

const INVALID_MAP_ID_PLACEHOLDERS = new Set([
  'YOUR_MAP_ID',
  'MAP_ID',
  'UNDEFINED',
  'NULL',
  'NONE'
]);

const INVALID_API_KEY_PLACEHOLDERS = new Set([
  'YOUR_API_KEY',
  'YOUR_GOOGLE_MAPS_API_KEY',
  'GOOGLE_MAPS_API_KEY',
  'API_KEY',
  'REPLACE_ME',
  'UNDEFINED',
  'NULL',
  'NONE'
]);

let sessionMapConfigFailed = false;

export function hasSessionMapConfigFailed(): boolean {
  return sessionMapConfigFailed;
}

export function markSessionMapConfigFailed(): void {
  sessionMapConfigFailed = true;
}

export function resetSessionMapConfigFailed(): void {
  sessionMapConfigFailed = false;
}

/**
 * Resolves `VITE_GOOGLE_MAPS_API_KEY` cleanly, treating empty, whitespace,
 * or placeholder strings as missing (`""`).
 */
export function resolveGoogleMapsApiKey(rawApiKey?: string | null): string {
  const trimmed = typeof rawApiKey === 'string' ? rawApiKey.trim() : '';
  if (!trimmed) return '';
  if (INVALID_API_KEY_PLACEHOLDERS.has(trimmed.toUpperCase())) return '';
  if (/^<.+>$/.test(trimmed) || /\s/.test(trimmed)) return '';
  return trimmed;
}

/**
 * Resolves a valid Cloud Console Map ID when provided via environment config,
 * or falls back to Google's documented DEMO_MAP_ID required for Advanced Markers (CF9).
 */
export function resolveGoogleMapsMapId(rawMapId?: string | null): string {
  const trimmed = typeof rawMapId === 'string' ? rawMapId.trim() : '';
  if (!trimmed) {
    return DEFAULT_GOOGLE_MAPS_MAP_ID;
  }
  if (INVALID_MAP_ID_PLACEHOLDERS.has(trimmed.toUpperCase())) {
    return DEFAULT_GOOGLE_MAPS_MAP_ID;
  }
  if (/\s/.test(trimmed)) {
    return DEFAULT_GOOGLE_MAPS_MAP_ID;
  }
  return trimmed;
}

/**
 * Classifies runtime Google Maps JavaScript API console & network errors so the UI
 * gracefully activates the interactive embed fallback when quota, mapId config, or auth fails.
 */
export function classifyGoogleMapsConsoleError(message: string): GoogleMapsErrorCategory | null {
  if (!message) return null;
  const text = String(message);

  if (
    text.includes('OverQuotaMapError') ||
    text.includes('QuotaExceededError') ||
    text.includes('QuotaExceeded') ||
    text.includes('OverQueryLimit') ||
    text.includes('OVER_QUERY_LIMIT') ||
    text.includes('RESOURCE_EXHAUSTED')
  ) {
    return 'quota';
  }

  if (
    text.includes('Unable to fetch configuration for mapId') ||
    text.includes('without a valid Map ID') ||
    text.includes('ApiProjectMapError') ||
    text.includes('VectorMapNotAvailable') ||
    text.includes('mapConfigs:batchGet')
  ) {
    return 'map_config';
  }

  if (
    text.includes('InvalidKeyMapError') ||
    text.includes('RefererNotAllowedMapError') ||
    text.includes('ApiNotActivatedMapError') ||
    text.includes('ApiTargetBlockedMapError') ||
    text.includes('BillingNotEnabledMapError')
  ) {
    return 'auth';
  }

  return null;
}

/**
 * Gates AdvancedMarker mounting behind map.getMapCapabilities().isAdvancedMarkersAvailable
 * so Google Maps JS API never emits "initialized without a valid Map ID" errors when
 * map configuration is still loading or fails.
 */
export function shouldRenderAdvancedMarkers(
  capabilitiesVerified: boolean,
  isFallbackActive: boolean
): boolean;
export function shouldRenderAdvancedMarkers(state: {
  isMapReady: boolean;
  isAdvancedMarkersAvailable: boolean;
  hasConfigFailure: boolean;
}): boolean;
export function shouldRenderAdvancedMarkers(
  arg1:
    | boolean
    | {
        isMapReady: boolean;
        isAdvancedMarkersAvailable: boolean;
        hasConfigFailure: boolean;
      },
  isFallbackActive = false
): boolean {
  if (typeof arg1 === 'boolean') {
    return arg1 && !isFallbackActive;
  }
  return arg1.isMapReady && arg1.isAdvancedMarkersAvailable && !arg1.hasConfigFailure;
}

/**
 * Determines whether the interactive Google Maps embed fallback should replace
 * the JS SDK map canvas.
 */
export function shouldActivateEmbedFallback(state: {
  apiKeyMissing?: boolean;
  authFailed?: boolean;
  tilesTimedOut?: boolean;
  capabilityUnsupported?: boolean;
  apiKey?: string;
  loadingStatus?: string | null;
  hasConfigFailure?: boolean;
}): boolean {
  if (
    state.apiKeyMissing ||
    state.authFailed ||
    state.tilesTimedOut ||
    state.capabilityUnsupported
  ) {
    return true;
  }
  if ('apiKey' in state && !resolveGoogleMapsApiKey(state.apiKey)) {
    return true;
  }
  if (state.hasConfigFailure) {
    return true;
  }
  return state.loadingStatus === 'FAILED' || state.loadingStatus === 'AUTH_FAILURE';
}
