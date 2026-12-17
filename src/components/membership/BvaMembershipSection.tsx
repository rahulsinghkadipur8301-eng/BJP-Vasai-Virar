import React, { Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { createPortal, flushSync } from 'react-dom';
import QRCode from 'qrcode';
import {
  AlertCircle,
  Camera,
  CameraOff,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Copy,
  Download,
  Droplets,
  FileText,
  IdCard,
  Image as ImageIcon,
  Layers,
  Loader2,
  Lock,
  MapPin,
  Move3d,
  Pin,
  QrCode,
  RefreshCw,
  RotateCcw,
  ScanLine,
  Search,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Unlock,
  Upload,
  UserPlus,
  WifiOff,
  X
} from 'lucide-react';
import { Lang } from '../../data/dossier/types';
import { useOnlineStatus } from '../../hooks/useOnlineStatus';
import {
  BLOOD_GROUP_OPTIONS,
  BloodGroupCode,
  CARD_EXPORT_DPI,
  CARD_EXPORT_PNG_HEIGHT,
  CARD_EXPORT_PNG_WIDTH,
  CARD_HEIGHT_MM,
  CARD_WIDTH_MM,
  CardFocusField,
  CardLanguage,
  CardSide,
  DEFAULT_PHOTO_CROP,
  FIELD_LIMITS,
  GENDER_OPTIONS,
  GenderCode,
  MANUAL_LOCATION_VALUE,
  MEMBERSHIP_TAB_LABELS,
  MOTHER_TONGUE_OPTIONS,
  MembershipDraftInput,
  MembershipValidationErrors,
  MotherTongueCode,
  OFFICIAL_BJP_MEMBERSHIP_URL,
  PhotoCropTransform,
  PublicMembershipCardRecord,
  REGIONAL_STATION_TOWNS,
  SavedMembershipCardRecord,
  VIDHAN_SABHA_CONSTITUENCIES,
  VOTER_STATUS_OPTIONS,
  buildMembershipCardModel,
  detectSavedCardLookupInput,
  extractCardCodeFromLocation,
  extractMembershipCodeFromAnyInput,
  extractReferralCodeFromLocation,
  findRegionalStationTown,
  findVidhanSabhaOption,
  getMembershipCodeLookupCandidates,
  getRegionalPlacesForConstituency,
  isPersonalMembershipRecord,
  isValidIndianMobileFormat,
  isVvcmcWardRequired,
  normalizeIndianPinCode,
  normalizeMembershipCode,
  normalizeMobileDigits,
  normalizeReferralCode,
  resolveAutoCardSide,
  validateMembershipDraft
} from '../../utils/membershipRules';
import {
  BackendHealthStatus,
  ClientReferralValidationResponse,
  checkMembershipBackendHealth,
  createClientIdempotencyKey,
  createMembershipRecord,
  fetchLocationReferenceBundle,
  fetchMembershipRecordByCode,
  fetchVerifiedWards,
  inlinePhotoForOfflineStorage,
  lookupMembershipRecordsByMobile,
  renderFittedPortraitDataUrl,
  suggestResidentialWards,
  unlockPersonalMembershipCard,
  validateAndLoadPhotoFile,
  validatePublicReferralCodeClient
} from '../../utils/membershipClient';
import {
  LocationReferenceBundle,
  WardSuggestionCandidate,
  WardSuggestionResponse,
  computeWardSuggestions,
  filterContextualLocalities
} from '../../utils/wardSuggestionRules';
import { getStaticLocationReferenceBundle } from '../../utils/staticLocationBundle';
import {
  exportCombinedMembershipCardPngBlob,
  exportMembershipCardPdfBlob,
  exportMembershipCardPngBlob,
  triggerBlobDownload
} from '../../utils/membershipCardCanvas';
import {
  PinnedMembershipCard,
  clearPinnedMembershipCard,
  getOfflineSectionCopy,
  readOfflineCachedCards,
  readPinnedMembershipCard,
  removeCardFromOfflineCache,
  saveCardToOfflineCache,
  savePinnedMembershipCard,
  shouldEvictStalePinnedCard
} from '../../utils/pwaRules';
import { MembershipCardPreview } from './MembershipCardPreview';
import { PinnedMembershipCardBox } from './PinnedMembershipCardBox';
import { BvaQrScannerPanel, BvaQrScannerHandle, QrCameraState } from './BvaQrScannerPanel';
import { lazyWithRetry } from '../../utils/lazyWithRetry';
import {
  playScannerTone,
  primeScannerAudio,
  readScannerSoundEnabled
} from '../../utils/scannerAudio';
import { getWardGeoProfileByNumber } from '../../data/dossier/wardProfiles';
import { BJP_NAGARSEVAKS_2026 } from '../../data/dossier/nagarsevaks2026';

const MembershipCard3D = lazyWithRetry(() =>
  import('./MembershipCard3D').then((m) => ({ default: m.MembershipCard3D }))
);

interface BvaMembershipSectionProps {
  currentLang: Lang;
  prefersReducedMotion?: boolean;
  initialTab?: 'register' | 'lookup';
  /** When rendered inline on the homepage, hides the duplicate inner title banner and scopes mobile floating preview trigger */
  embedded?: boolean;
}

type ActiveTab = 'register' | 'lookup';
type ExportFormat = 'front' | 'back' | 'combined' | 'pdf';

const INITIAL_DRAFT: MembershipDraftInput = {
  fullName: '',
  mobileNumber: '',
  dateOfBirth: '',
  bloodGroup: '',
  stationTown: '',
  assemblyConstituency: '',
  localityId: null,
  locality: '',
  pinCode: '',
  address: '',
  cardLanguage: 'en',
  photoDataUrl: '',
  consentVoluntary: false,
  consentPublicCard: false,
  wardJurisdiction: 'VVCMC',
  residentialWardId: '',
  residentialWardNumber: null,
  referralCode: '',
  referralConfirmed: false,
  gender: '',
  genderSelfDescribe: '',
  motherTongue: '',
  motherTongueOther: '',
  isVoter: null
};

export const BvaMembershipSection: React.FC<BvaMembershipSectionProps> = ({
  currentLang,
  prefersReducedMotion = false,
  initialTab = 'register',
  embedded = false
}) => {
  const isOnline = useOnlineStatus();
  const offlineCopy = getOfflineSectionCopy(currentLang);
  const tabLabels = MEMBERSHIP_TAB_LABELS[currentLang];

  const tr = useCallback(
    (en: string, mr: string, hi: string) =>
      currentLang === 'mr' ? mr : currentLang === 'hi' ? hi : en,
    [currentLang]
  );

  // Refs
  const sectionRootRef = useRef<HTMLElement | null>(null);
  const pinnedBoxRef = useRef<HTMLDivElement | null>(null);
  const lookupInputRef = useRef<HTMLInputElement | null>(null);
  const scannerPanelRef = useRef<BvaQrScannerHandle | null>(null);
  const scannerBoxRef = useRef<HTMLDivElement | null>(null);
  const lookupResultRef = useRef<HTMLDivElement | null>(null);
  const photoFileInputRef = useRef<HTMLInputElement | null>(null);
  const idempotencyKeyRef = useRef<string>(createClientIdempotencyKey());
  const lookupAbortRef = useRef<AbortController | null>(null);
  const suggestAbortRef = useRef<AbortController | null>(null);

  // Top-level tabs, mobile sticky preview dock & global feedback
  const [activeTab, setActiveTab] = useState<ActiveTab>(initialTab);
  const [lookupDob, setLookupDob] = useState<string>('');
  const [activeFocusField, setActiveFocusField] = useState<CardFocusField | null>(null);
  const [mobilePreviewExpanded, setMobilePreviewExpanded] = useState<boolean>(true);
  const [toastMessage, setToastMessage] = useState<string>('');
  const toastTimerRef = useRef<number | null>(null);

  useEffect(() => {
    setActiveTab(initialTab);
  }, [initialTab]);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToastMessage('');
      toastTimerRef.current = null;
    }, 3600);
  }, []);

  // Part A: Fixed "My Saved Card" Box (Offline-Safe)
  const [pinnedCard, setPinnedCard] = useState<PinnedMembershipCard | null>(() => {
    if (typeof window === 'undefined') return null;
    return readPinnedMembershipCard(window.localStorage);
  });

  // Enlarged QR Lightbox Modal
  const [enlargedQrRecord, setEnlargedQrRecord] = useState<SavedMembershipCardRecord | null>(null);
  const [enlargedQrDataUrl, setEnlargedQrDataUrl] = useState<string>('');

  useEffect(() => {
    if (!enlargedQrRecord?.qrUrl) {
      setEnlargedQrDataUrl('');
      return;
    }
    let cancelled = false;
    QRCode.toDataURL(enlargedQrRecord.qrUrl, {
      errorCorrectionLevel: 'M',
      margin: 2,
      width: 340,
      color: { dark: '#0F172A', light: '#FFFFFF' }
    })
      .then((url) => {
        if (!cancelled) setEnlargedQrDataUrl(url);
      })
      .catch(() => {
        if (!cancelled) setEnlargedQrDataUrl('');
      });
    return () => {
      cancelled = true;
    };
  }, [enlargedQrRecord?.qrUrl]);

  // Listen for global "open saved card" triggers from navbar / offline bar
  useEffect(() => {
    const handleOpenSaved = () => {
      if (pinnedBoxRef.current) {
        pinnedBoxRef.current.scrollIntoView({
          behavior: prefersReducedMotion ? 'auto' : 'smooth',
          block: 'start'
        });
      }
    };
    window.addEventListener('bva:open-saved-card', handleOpenSaved);
    return () => window.removeEventListener('bva:open-saved-card', handleOpenSaved);
  }, [prefersReducedMotion]);

  const handlePinCard = useCallback(
    (record: SavedMembershipCardRecord, inlinePhotoDataUrl?: string | null) => {
      if (typeof window === 'undefined') return;
      const saved = savePinnedMembershipCard(window.localStorage, record, {
        inlinePhotoDataUrl
      });
      saveCardToOfflineCache(window.localStorage, saved);
      setPinnedCard(saved);
      showToast(
        tr(
          `Saved ${record.membershipCode} to My Saved Card for offline use.`,
          `${record.membershipCode} ऑफलाइन वापरासाठी जतन केले.`,
          `${record.membershipCode} ऑफ़लाइन उपयोग के लिए सहेजा गया।`
        )
      );
    },
    [showToast, tr]
  );

  const handleClearPinnedCard = useCallback(() => {
    if (typeof window === 'undefined') return;
    const currentCode = readPinnedMembershipCard(window.localStorage)?.membershipCode;
    clearPinnedMembershipCard(window.localStorage);
    if (currentCode) {
      removeCardFromOfflineCache(window.localStorage, currentCode);
    }
    setPinnedCard(null);
    showToast(
      tr(
        'Saved card removed from this device.',
        'जतन केलेले कार्ड या उपकरणावरून काढले.',
        'सहेजा गया कार्ड इस डिवाइस से हटा दिया गया।'
      )
    );
  }, [showToast, tr]);

  const [backendHealth, setBackendHealth] = useState<BackendHealthStatus | null>(null);
  useEffect(() => {
    const controller = new AbortController();
    void checkMembershipBackendHealth(controller.signal).then((status) => {
      if (!controller.signal.aborted) {
        setBackendHealth(status);
      }
    });
    return () => controller.abort();
  }, []);

  // Reconcile locally pinned card against the live database whenever online:
  // - If a card is explicitly revoked (`CARD_REVOKED`), ALWAYS evict it from pinned & offline cache.
  // - If persistent Cloud Postgres confirms 404 NOT_FOUND, evict the stale card cleanly.
  // - On ephemeral/preview DBs (`persistent === false`), preserve locally saved device cards
  //   so preview container restarts never erase a member's saved offline card.
  const reconciledPinnedCodeRef = useRef<string | null>(null);
  useEffect(() => {
    const code = pinnedCard?.membershipCode;
    if (!isOnline || !code || !backendHealth) return;
    if (reconciledPinnedCodeRef.current === code) return;
    reconciledPinnedCodeRef.current = code;

    let finished = false;
    const controller = new AbortController();
    void fetchMembershipRecordByCode(code, controller.signal).then((res) => {
      if (controller.signal.aborted) return;
      finished = true;
      if (!res.ok) {
        const isRevoked =
          res.code === 'CARD_REVOKED' || res.fieldErrors?.verificationStatus === 'revoked';
        if (isRevoked) {
          clearPinnedMembershipCard(window.localStorage);
          removeCardFromOfflineCache(window.localStorage, code);
          setPinnedCard(null);
        } else if (
          backendHealth.persistent &&
          shouldEvictStalePinnedCard({ isOnline, status: res.status, code: res.code })
        ) {
          clearPinnedMembershipCard(window.localStorage);
          removeCardFromOfflineCache(window.localStorage, code);
          setPinnedCard(null);
        } else {
          // Transient error or non-persistent preview server — preserve local saved card
          if (res.status !== 404) {
            reconciledPinnedCodeRef.current = null;
          }
        }
        return;
      }
      if (res.record) {
        const existingPhoto = pinnedCard.photoDataUrl.startsWith('data:')
          ? pinnedCard.photoDataUrl
          : null;
        const refreshed = savePinnedMembershipCard(window.localStorage, res.record, {
          pinnedAtIso: pinnedCard.pinnedAt,
          inlinePhotoDataUrl: existingPhoto
        });
        saveCardToOfflineCache(window.localStorage, refreshed);
        setPinnedCard(refreshed);
      }
    });

    return () => {
      controller.abort();
      if (!finished && reconciledPinnedCodeRef.current === code) {
        reconciledPinnedCodeRef.current = null;
      }
    };
  }, [isOnline, pinnedCard?.membershipCode, backendHealth]);

  const handleCopyCode = useCallback(
    (code: string) => {
      if (typeof navigator !== 'undefined' && navigator.clipboard) {
        navigator.clipboard.writeText(code).catch(() => {});
      }
      showToast(
        tr(
          `Copied membership number ${code}`,
          `सदस्य क्रमांक ${code} कॉपी केला`,
          `सदस्यता क्रमांक ${code} कॉपी किया गया`
        )
      );
    },
    [showToast, tr]
  );

  // Location & Verified VVCMC Ward Reference Bundle (seeded synchronously from client bundle, then refreshed from API)
  const [locationBundle, setLocationBundle] = useState<LocationReferenceBundle | null>(() =>
    getStaticLocationReferenceBundle()
  );
  const [selectedPlaceId, setSelectedPlaceId] = useState<string>('');
  const [selectedTownId, setSelectedTownId] = useState<string>('');
  const [manualLocationMode, setManualLocationMode] = useState<boolean>(false);
  const [manualConstituencyMode, setManualConstituencyMode] = useState<boolean>(false);
  const [localityManualMode, setLocalityManualMode] = useState<boolean>(false);
  const [localitySearch, setLocalitySearch] = useState<string>('');
  const [wardSuggestion, setWardSuggestion] = useState<WardSuggestionResponse | null>(null);
  const [wardSuggestBusy, setWardSuggestBusy] = useState<boolean>(false);

  useEffect(() => {
    const controller = new AbortController();
    fetchLocationReferenceBundle(controller.signal).then(async (bundle) => {
      if (controller.signal.aborted) return;
      if (bundle) {
        if (bundle.wards.length >= 29) {
          setLocationBundle(bundle);
          return;
        }
        const liveWards = await fetchVerifiedWards(controller.signal);
        if (controller.signal.aborted) return;
        const staticBundle = getStaticLocationReferenceBundle();
        const staticByNumber = new Map(
          staticBundle.wards.map((ward) => [ward.wardNumber, ward])
        );
        const normalizedLiveWards = liveWards.map((live) => {
          const fallback = staticByNumber.get(live.wardNumber);
          return {
            ...(fallback || {}),
            ...live,
            effectiveDate: fallback?.effectiveDate || '2026-01-17',
            sourceDocument:
              fallback?.sourceDocument ||
              'VVCMC Official Ward Delimitation & Jan 2026 Municipal Gazette',
            verificationStatus: fallback?.verificationStatus || 'verified'
          };
        });
        const mergedWards =
          normalizedLiveWards.length >= bundle.wards.length
            ? normalizedLiveWards
            : bundle.wards;
        setLocationBundle({
          ...staticBundle,
          ...bundle,
          wards: mergedWards.length >= 29 ? mergedWards : staticBundle.wards
        });
      }
    });
    return () => controller.abort();
  }, []);

  // Part B: Registration Draft & Photo Crop State
  const [draft, setDraft] = useState<MembershipDraftInput>({
    ...INITIAL_DRAFT,
    cardLanguage: currentLang
  });
  const [formErrors, setFormErrors] = useState<MembershipValidationErrors>({});
  const [submitBusy, setSubmitBusy] = useState<boolean>(false);
  const [submitError, setSubmitError] = useState<string>('');
  const [duplicateMobileConflict, setDuplicateMobileConflict] = useState<string>('');
  const [sourcePhotoUrl, setSourcePhotoUrl] = useState<string>('');
  const [photoCrop, setPhotoCrop] = useState<PhotoCropTransform>(DEFAULT_PHOTO_CROP);
  const [photoError, setPhotoError] = useState<string>('');

  // Referral code live validation state
  const [referralBusy, setReferralBusy] = useState<boolean>(false);
  const [referralResult, setReferralResult] = useState<ClientReferralValidationResponse | null>(null);

  // Live Preview side management
  const [previewSide, setPreviewSide] = useState<CardSide>('front');
  const [previewManualOverride, setPreviewManualOverride] = useState<boolean>(false);
  const [previousFocusGroup, setPreviousFocusGroup] = useState<CardSide | null>('front');

  // Newly issued record (kept strictly in JS memory — personalAccessToken never goes to localStorage)
  const [issuedRecord, setIssuedRecord] = useState<SavedMembershipCardRecord | null>(null);
  const [, setIssuedAccessToken] = useState<string>('');
  const [issuedDisplayLang, setIssuedDisplayLang] = useState<CardLanguage>(currentLang);
  const [issuedCardSide, setIssuedCardSide] = useState<CardSide>('front');
  const [issuedViewMode, setIssuedViewMode] = useState<'3d' | '2d'>('3d');

  // Part C: Lookup, Scanner & Unlock State
  const [lookupInput, setLookupInput] = useState<string>('');
  const [lookupBusy, setLookupBusy] = useState<boolean>(false);
  const [lookupStatus, setLookupStatus] = useState<
    'idle' | 'finding' | 'found' | 'not-found' | 'error'
  >('idle');
  const [lookupError, setLookupError] = useState<string>('');
  const [lookupMatches, setLookupMatches] = useState<PublicMembershipCardRecord[]>([]);
  const [lookupRecord, setLookupRecord] = useState<SavedMembershipCardRecord | null>(null);
  const [, setLookupAccessToken] = useState<string>('');
  const [lookupCardSide, setLookupCardSide] = useState<CardSide>('front');
  const [lookupViewMode, setLookupViewMode] = useState<'3d' | '2d'>('3d');
  const [lookupDisplayLang, setLookupDisplayLang] = useState<CardLanguage>(currentLang);
  const [showScanner, setShowScanner] = useState<boolean>(false);
  const [scannerCameraState, setScannerCameraState] = useState<QrCameraState>('idle');
  const pendingScannerScrollRef = useRef<boolean>(false);
  const pendingQrAudioRef = useRef<boolean>(false);

  const emitQrVerificationAudio = useCallback((kind: 'success' | 'error') => {
    if (!pendingQrAudioRef.current) return;
    pendingQrAudioRef.current = false;
    const enabled =
      typeof window === 'undefined' ? true : readScannerSoundEnabled(window.localStorage);
    playScannerTone(kind, { enabled });
  }, []);

  useEffect(() => {
    if (!pendingScannerScrollRef.current || scannerCameraState === 'idle') return;
    pendingScannerScrollRef.current = false;
    const rafId = window.requestAnimationFrame(() => {
      scannerBoxRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    });
    return () => window.cancelAnimationFrame(rafId);
  }, [scannerCameraState]);

  const handleTriggerCameraScan = useCallback(() => {
    if (scannerCameraState === 'active' || scannerCameraState === 'requesting') {
      pendingScannerScrollRef.current = false;
      scannerPanelRef.current?.stopCamera();
      return;
    }
    primeScannerAudio();
    pendingScannerScrollRef.current = true;
    if (activeTab !== 'lookup' || !showScanner) {
      flushSync(() => {
        setActiveTab('lookup');
        setShowScanner(true);
      });
    }
    void scannerPanelRef.current?.openCamera();
  }, [activeTab, scannerCameraState, showScanner]);

  // Unlock Back Form State
  const [unlockMobileInput, setUnlockMobileInput] = useState<string>('');
  const [unlockBusy, setUnlockBusy] = useState<boolean>(false);
  const [unlockError, setUnlockError] = useState<string>('');

  // Export busy state (shared for Issued & Lookup cards)
  const [exportBusy, setExportBusy] = useState<ExportFormat | null>(null);
  const [pinningBusy, setPinningBusy] = useState<boolean>(false);
  const [isFormFocused, setIsFormFocused] = useState<boolean>(false);
  const [showTermsModal, setShowTermsModal] = useState<boolean>(false);

  useEffect(() => {
    if (!showTermsModal) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setShowTermsModal(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [showTermsModal]);

  // Cleanup object URLs and timers
  useEffect(() => {
    return () => {
      if (sourcePhotoUrl && sourcePhotoUrl.startsWith('blob:')) {
        URL.revokeObjectURL(sourcePhotoUrl);
      }
      lookupAbortRef.current?.abort();
      suggestAbortRef.current?.abort();
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, [sourcePhotoUrl]);

  // Refit photo whenever crop changes
  useEffect(() => {
    if (!sourcePhotoUrl) return;
    let cancelled = false;
    renderFittedPortraitDataUrl(sourcePhotoUrl, photoCrop)
      .then((fitted) => {
        if (!cancelled) {
          setDraft((prev) => ({ ...prev, photoDataUrl: fitted }));
          setFormErrors((prev) => ({ ...prev, photoDataUrl: undefined }));
        }
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [sourcePhotoUrl, photoCrop]);

  // Hybrid Instant (0ms) + Authoritative Server (260ms debounced) VVCMC Ward Suggestion Engine
  useEffect(() => {
    if (!isVvcmcWardRequired(draft.wardJurisdiction) || manualLocationMode) {
      suggestAbortRef.current?.abort();
      setWardSuggestion(null);
      setWardSuggestBusy(false);
      return;
    }

    const cleanPin = normalizeIndianPinCode(draft.pinCode || '');
    const hasSignal =
      Boolean(draft.localityId) ||
      (draft.locality || '').trim().length >= 2 ||
      (draft.address || '').trim().length >= 4 ||
      cleanPin.length === 6;

    if (!hasSignal) {
      suggestAbortRef.current?.abort();
      setWardSuggestion(null);
      setWardSuggestBusy(false);
      return;
    }

    const effectiveTownId =
      selectedTownId && selectedTownId !== MANUAL_LOCATION_VALUE ? selectedTownId : undefined;

    const payload = {
      jurisdictionId: 'VVCMC',
      townId: effectiveTownId,
      stationTown: draft.stationTown || '',
      assemblyConstituency: draft.assemblyConstituency || '',
      localityId: draft.localityId || null,
      localityText: draft.locality,
      addressText: draft.address,
      pinCode: cleanPin
    };

    // 1. Instant 0ms deterministic client computation once reference bundle is loaded
    if (locationBundle) {
      setWardSuggestion(computeWardSuggestions(locationBundle, payload));
    }

    if (!isOnline) {
      setWardSuggestBusy(false);
      return;
    }

    // 2. Debounced 260ms authoritative server verification with AbortController
    const timer = window.setTimeout(() => {
      suggestAbortRef.current?.abort();
      const controller = new AbortController();
      suggestAbortRef.current = controller;

      setWardSuggestBusy(true);
      suggestResidentialWards(payload, controller.signal)
        .then((remote) => {
          if (remote && !controller.signal.aborted) {
            setWardSuggestion(remote);
          }
        })
        .finally(() => {
          if (!controller.signal.aborted) {
            setWardSuggestBusy(false);
          }
        });
    }, 260);

    return () => {
      window.clearTimeout(timer);
    };
  }, [
    draft.wardJurisdiction,
    draft.stationTown,
    draft.assemblyConstituency,
    draft.localityId,
    draft.locality,
    draft.address,
    draft.pinCode,
    selectedTownId,
    manualLocationMode,
    locationBundle,
    isOnline
  ]);

  const handleFieldFocus = useCallback(
    (field: CardFocusField) => {
      setActiveFocusField(field);
      const next = resolveAutoCardSide({
        focusField: field,
        previousGroup: previousFocusGroup,
        currentSide: previewSide,
        manualOverride: previewManualOverride
      });
      setPreviewSide(next.nextSide);
      setPreviewManualOverride(next.nextManualOverride);
      setPreviousFocusGroup(next.nextGroup);
    },
    [previousFocusGroup, previewSide, previewManualOverride]
  );

  const selectedRegionalPlace = useMemo(
    () => (selectedPlaceId ? findRegionalStationTown(selectedPlaceId) : null),
    [selectedPlaceId]
  );

  const visibleRegionalPlaces = useMemo(() => {
    if (manualConstituencyMode || draft.assemblyConstituency === 'OTHER') {
      return [];
    }
    return getRegionalPlacesForConstituency(draft.assemblyConstituency || '');
  }, [draft.assemblyConstituency, manualConstituencyMode]);

  const activeConstituencyOption = useMemo(
    () => findVidhanSabhaOption(draft.assemblyConstituency || ''),
    [draft.assemblyConstituency]
  );

  // Contextual filtered localities for selected VVCMC town
  const contextualLocalities = useMemo(() => {
    if (!locationBundle || !isVvcmcWardRequired(draft.wardJurisdiction)) return [];
    const vvcmcTownId =
      selectedTownId && selectedTownId.startsWith('VVCMC-') ? selectedTownId : undefined;
    return filterContextualLocalities({
      localities: locationBundle.localities,
      jurisdictionId: 'VVCMC',
      townId: vvcmcTownId,
      query: localitySearch
    }).slice(0, 18);
  }, [locationBundle, draft.wardJurisdiction, selectedTownId, localitySearch]);

  const jurisdictionWards = useMemo(() => {
    if (!locationBundle) return [];
    return locationBundle.wards
      .filter((w) => w.jurisdiction === 'VVCMC')
      .sort((a, b) => a.wardNumber - b.wardNumber);
  }, [locationBundle]);

  const selectedVvcmcWardProfile = useMemo(() => {
    if (!isVvcmcWardRequired(draft.wardJurisdiction) || manualLocationMode) return null;
    return getWardGeoProfileByNumber(draft.residentialWardNumber);
  }, [draft.wardJurisdiction, manualLocationMode, draft.residentialWardNumber]);

  const selectedWardBjpCorporators = useMemo(() => {
    if (!selectedVvcmcWardProfile) return [];
    return BJP_NAGARSEVAKS_2026.filter(
      (c) => c.wardNumber === selectedVvcmcWardProfile.wardNumber
    );
  }, [selectedVvcmcWardProfile]);

  const handlePhotoFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    setPhotoError('');
    const result = await validateAndLoadPhotoFile(file);
    if (!result.ok) {
      if (result.errorKey === 'type') {
        setPhotoError(
          tr(
            'Please upload a JPEG, PNG, or WebP photograph.',
            'कृपया JPEG, PNG किंवा WebP छायाचित्र अपलोड करा.',
            'कृपया JPEG, PNG या WebP फ़ोटो अपलोड करें।'
          )
        );
      } else if (result.errorKey === 'size') {
        setPhotoError(
          tr(
            'Photo file must be 8 MB or smaller.',
            'छायाचित्र ८ MB किंवा त्यापेक्षा लहान असावे.',
            'फ़ोटो फ़ाइल 8 MB या उससे छोटी होनी चाहिए।'
          )
        );
      } else {
        setPhotoError(
          tr(
            'Could not read this image. Please choose a clear portrait photo.',
            'हे छायाचित्र वाचता आले नाही. कृपया स्पष्ट पासपोर्ट छायाचित्र निवडा.',
            'यह छवि पढ़ी नहीं जा सकी। कृपया स्पष्ट फ़ोटो चुनें।'
          )
        );
      }
      return;
    }

    if (sourcePhotoUrl && sourcePhotoUrl.startsWith('blob:')) {
      URL.revokeObjectURL(sourcePhotoUrl);
    }
    setSourcePhotoUrl(result.loaded.objectUrl);
    setPhotoCrop(DEFAULT_PHOTO_CROP);
    handleFieldFocus('photo');
  };

  const handleValidateReferral = async () => {
    const cleaned = normalizeReferralCode(draft.referralCode || '');
    if (!cleaned) {
      setReferralResult(null);
      return;
    }
    setDraft((prev) => ({ ...prev, referralCode: cleaned, referralConfirmed: false }));
    setReferralBusy(true);
    try {
      const res = await validatePublicReferralCodeClient(cleaned);
      setReferralResult(res);
      if (res.valid) {
        setFormErrors((prev) => ({ ...prev, referralCode: undefined }));
      }
    } finally {
      setReferralBusy(false);
    }
  };

  const handleSelectSuggestedWard = (candidate: WardSuggestionCandidate) => {
    setDraft((prev) => ({
      ...prev,
      wardJurisdiction: candidate.jurisdiction || prev.wardJurisdiction || 'VVCMC',
      residentialWardId: candidate.wardId,
      residentialWardNumber: candidate.wardNumber
    }));
    setFormErrors((prev) => ({ ...prev, residentialWard: undefined }));
    handleFieldFocus('ward');
  };

  // Tab 2 Lookup Execution (2-Factor Mobile + DOB when searching by mobile)
  const executeLookup = useCallback(
    async (rawInput: string, dobOverride?: string) => {
      if (!isOnline) {
        setLookupStatus('error');
        setLookupError(offlineCopy.scanningTitle);
        emitQrVerificationAudio('error');
        return;
      }
      const parsed = detectSavedCardLookupInput(rawInput);
      if (parsed.kind === 'invalid') {
        setLookupStatus('error');
        setLookupError(
          tr(
            'Enter a valid Membership Number (e.g. BJPVV-7K9M2) or 10-digit Indian mobile number.',
            'वैध सदस्य क्रमांक (उदा. BJPVV-7K9M2) किंवा १०-अंकी मोबाईल क्रमांक प्रविष्ट करा.',
            'मान्य सदस्यता क्रमांक (उदा. BJPVV-7K9M2) या 10-अंकीय मोबाइल नंबर दर्ज करें।'
          )
        );
        emitQrVerificationAudio('error');
        return;
      }

      const effectiveDob = (dobOverride ?? lookupDob).trim();
      if (parsed.kind === 'mobile' && !/^\d{4}-\d{2}-\d{2}$/.test(effectiveDob)) {
        setLookupStatus('error');
        setLookupError(
          tr(
            'For member privacy, enter your registered Date of Birth along with your 10-digit mobile number.',
            'सदस्य गोपनीयतेसाठी, १०-अंकी मोबाईल क्रमांकासोबत तुमची नोंदणीकृत जन्मतारीख प्रविष्ट करा.',
            'सदस्य गोपनीयता के लिए, 10-अंकीय मोबाइल नंबर के साथ अपनी पंजीकृत जन्म तिथि दर्ज करें।'
          )
        );
        emitQrVerificationAudio('error');
        return;
      }

      lookupAbortRef.current?.abort();
      const controller = new AbortController();
      lookupAbortRef.current = controller;

      setLookupBusy(true);
      setLookupStatus('finding');
      setLookupError('');
      setLookupMatches([]);
      setLookupRecord(null);
      setLookupAccessToken('');
      setUnlockMobileInput(parsed.kind === 'mobile' ? parsed.normalized : '');
      setUnlockError('');

      try {
        if (parsed.kind === 'code') {
          const codeCandidates = getMembershipCodeLookupCandidates(rawInput);
          const queryCode =
            codeCandidates.length > 1
              ? extractMembershipCodeFromAnyInput(rawInput)
              : parsed.normalized;
          const res = await fetchMembershipRecordByCode(queryCode, controller.signal);
          if (controller.signal.aborted) return;
          if (!res.ok) {
            const isRevoked =
              res.code === 'CARD_REVOKED' || res.fieldErrors?.verificationStatus === 'revoked';
            if (isRevoked && typeof window !== 'undefined') {
              for (const candidate of codeCandidates) {
                removeCardFromOfflineCache(window.localStorage, candidate);
                if (pinnedCard?.membershipCode === candidate) {
                  clearPinnedMembershipCard(window.localStorage);
                  setPinnedCard(null);
                }
              }
            }
            if (res.status === 404 && !isRevoked && typeof window !== 'undefined') {
              const candidateSet = new Set(
                codeCandidates.length > 0 ? codeCandidates : [parsed.normalized]
              );
              const pinnedMatch = readPinnedMembershipCard(window.localStorage);
              const cachedList = readOfflineCachedCards(window.localStorage);
              const localFallback =
                (pinnedMatch && candidateSet.has(pinnedMatch.membershipCode)
                  ? pinnedMatch
                  : cachedList.find((c) => candidateSet.has(c.membershipCode))) || null;
              if (localFallback) {
                setLookupRecord(localFallback);
                setLookupDisplayLang(localFallback.cardLanguage);
                setLookupCardSide('front');
                setLookupStatus('found');
                emitQrVerificationAudio('success');
                showToast(
                  tr(
                    `Loaded ${localFallback.membershipCode} from this device's saved card cache.`,
                    `${localFallback.membershipCode} या डिव्हाइसवरील जतन कार्डमधून उघडले.`,
                    `${localFallback.membershipCode} इस डिवाइस के सहेजे गए कार्ड से लोड किया गया।`
                  )
                );
                return;
              }
            }
            setLookupStatus(res.status === 404 ? 'not-found' : 'error');
            emitQrVerificationAudio('error');
            setLookupError(
              isRevoked
                ? res.message
                : res.status === 404
                ? backendHealth && backendHealth.persistent === false
                  ? tr(
                      'No card found for this number on this preview server. Cards created in another session or on the live portal are not stored here — register below or search using Mobile + Date of Birth if saved on this preview.',
                      'या क्रमांकाचे ओळखपत्र या प्रिव्ह्यू सर्व्हरवर आढळले नाही. दुसऱ्या सत्रात किंवा लाइव्ह पोर्टलवर तयार केलेले कार्ड येथे नसते — कृपया खाली नवीन नोंदणी करा.',
                      'इस नंबर का कार्ड इस प्रीव्यू सर्वर पर नहीं मिला। किसी अन्य सत्र या लाइव पोर्टल पर बना कार्ड यहाँ सहेजा नहीं गया है — कृपया नीचे पंजीकरण करें।'
                    )
                  : tr(
                      'No card found for this number. Please double-check the Membership Number or search using your registered 10-digit mobile number and Date of Birth.',
                      'या क्रमांकासाठी कोणतेही ओळखपत्र आढळले नाही. कृपया सदस्य क्रमांक तपासा किंवा नोंदणीकृत १०-अंकी मोबाईल क्रमांक व जन्मतारखेने शोधा.',
                      'इस नंबर के लिए कोई कार्ड नहीं मिला। कृपया सदस्यता क्रमांक पुनः जांचें या अपने पंजीकृत 10-अंकीय मोबाइल नंबर और जन्म तिथि से खोजें।'
                    )
                : res.message
            );
            return;
          }
          setLookupRecord(res.record);
          setLookupDisplayLang(res.record.cardLanguage);
          setLookupCardSide('front');
          setLookupStatus('found');
          emitQrVerificationAudio('success');
        } else {
          const res = await lookupMembershipRecordsByMobile(
            parsed.normalized,
            effectiveDob,
            controller.signal
          );
          if (controller.signal.aborted) return;
          if (!res.ok) {
            setLookupStatus(res.status === 404 ? 'not-found' : 'error');
            emitQrVerificationAudio('error');
            setLookupError(res.message);
            return;
          }
          if (res.records.length === 1) {
            setLookupRecord(res.records[0]);
            setLookupDisplayLang(res.records[0].cardLanguage);
            setLookupCardSide('front');
            setLookupStatus('found');
          } else {
            setLookupMatches(res.records);
            setLookupStatus('found');
          }
          emitQrVerificationAudio('success');
        }
      } finally {
        if (!controller.signal.aborted) {
          setLookupBusy(false);
        }
      }
    },
    [
      backendHealth,
      emitQrVerificationAudio,
      isOnline,
      lookupDob,
      offlineCopy.scanningTitle,
      pinnedCard?.membershipCode,
      showToast,
      tr
    ]
  );

  // Auto-handle ?card=... or ?ref=... query/hash params on initial load
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const cardParam = extractCardCodeFromLocation(window.location.search, window.location.hash);
    const refParam = extractReferralCodeFromLocation(window.location.search, window.location.hash);

    if (refParam && refParam.trim()) {
      const normalized = normalizeReferralCode(refParam);
      if (normalized) {
        setDraft((prev) => ({ ...prev, referralCode: normalized }));
      }
    }

    if (cardParam && cardParam.trim()) {
      const normalized = normalizeMembershipCode(cardParam);
      setActiveTab('lookup');
      setLookupInput(normalized);
      void executeLookup(normalized);
    }
  }, [executeLookup]);

  const handleJumpToExistingCard = (mobileDigits: string) => {
    setActiveTab('lookup');
    setLookupInput(mobileDigits);
    if (draft.dateOfBirth) {
      setLookupDob(draft.dateOfBirth);
    }
    setDuplicateMobileConflict('');
    if (draft.dateOfBirth) {
      void executeLookup(mobileDigits, draft.dateOfBirth);
    }
  };

  // Submit Registration Form
  const handleRegistrationSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError('');
    setDuplicateMobileConflict('');

    if (!isOnline) {
      setSubmitError(offlineCopy.membershipTitle);
      return;
    }

    const validation = validateMembershipDraft(draft, currentLang);
    const mergedErrors: MembershipValidationErrors = { ...validation.errors };
    if (!manualLocationMode && !(draft.assemblyConstituency || '').trim()) {
      mergedErrors.assemblyConstituency = tr(
        'Please select your Vidhan Sabha / Assembly Constituency or pick a Place below.',
        'कृपया तुमचा विधानसभा मतदारसंघ किंवा खालील ठिकाण निवडा.',
        'कृपया अपना विधानसभा निर्वाचन क्षेत्र या नीचे स्थान चुनें।'
      );
    }
    if (Object.keys(mergedErrors).length > 0) {
      setFormErrors(mergedErrors);
      setSubmitError(
        tr(
          'Please review the highlighted fields before generating your card.',
          'कृपया ओळखपत्र तयार करण्यापूर्वी अधोरेखित रकाने तपासा.',
          'कृपया कार्ड बनाने से पहले चिह्नित फ़ील्ड जांचें।'
        )
      );
      return;
    }

    // If a referral code was entered and validated, ensure user ticked confirmation
    if ((draft.referralCode || '').trim() && referralResult?.valid && !draft.referralConfirmed) {
      setFormErrors((prev) => ({
        ...prev,
        referralCode: tr(
          'Please tick the confirmation box to link this referral code.',
          'हा संदर्भ कोड जोडण्यासाठी कृपया पुष्टी बॉक्स निवडा.',
          'इस संदर्भ कोड को जोड़ने के लिए कृपया पुष्टि बॉक्स चुनें।'
        )
      }));
      return;
    }

    setFormErrors({});
    setSubmitBusy(true);

    try {
      const res = await createMembershipRecord(draft, idempotencyKeyRef.current);
      if (!res.ok) {
        if (res.fieldErrors) {
          setFormErrors(res.fieldErrors as MembershipValidationErrors);
        }
        if (res.status === 409 || res.code === 'DUPLICATE_MOBILE_NUMBER') {
          const digits = normalizeMobileDigits(draft.mobileNumber);
          setDuplicateMobileConflict(digits);
          setSubmitError(
            res.message ||
              tr(
                'This 10-digit mobile number already has an active BJP Vasai-Virar membership card (strictly 1 active card per mobile number).',
                'या १०-अंकी मोबाईल क्रमांकावर आधीच सक्रिय भाजप वसई-विरार ओळखपत्र नोंदणीकृत आहे.',
                'इस 10-अंकीय मोबाइल नंबर पर पहले से एक सक्रिय भाजपा वसई-विरार सदस्यता कार्ड पंजीकृत है।'
              )
          );
          return;
        }
        setSubmitError(res.message);
        return;
      }

      setIssuedRecord(res.record);
      setIssuedAccessToken(res.personalAccessToken);
      setIssuedDisplayLang(res.record.cardLanguage);
      setIssuedCardSide('front');
      setIssuedViewMode('3d');

      // Automatically cache public card face locally (never storing PII/tokens) so the member
      // always retains instant offline access to their newly issued card on this device.
      if (typeof window !== 'undefined') {
        const inlinePhoto =
          draft.photoDataUrl && draft.photoDataUrl.startsWith('data:image/')
            ? draft.photoDataUrl
            : null;
        const cachedRecord = {
          ...res.record,
          photoDataUrl: inlinePhoto || res.record.photoDataUrl
        };
        saveCardToOfflineCache(window.localStorage, cachedRecord);
        if (!pinnedCard) {
          const savedPin = savePinnedMembershipCard(window.localStorage, res.record, {
            inlinePhotoDataUrl: inlinePhoto
          });
          setPinnedCard(savedPin);
        }
      }

      showToast(
        tr(
          `Membership card ${res.record.membershipCode} issued and saved to this device!`,
          `सदस्यत्व ओळखपत्र ${res.record.membershipCode} यशस्वीरित्या तयार व जतन झाले!`,
          `सदस्यता कार्ड ${res.record.membershipCode} सफलतापूर्वक जारी और सहेजा गया!`
        )
      );
    } finally {
      setSubmitBusy(false);
    }
  };

  const handleResetForNewMember = () => {
    idempotencyKeyRef.current = createClientIdempotencyKey();
    setIssuedRecord(null);
    setIssuedAccessToken('');
    setDraft({ ...INITIAL_DRAFT, cardLanguage: currentLang });
    setSelectedPlaceId('');
    setSelectedTownId('');
    setManualLocationMode(false);
    setManualConstituencyMode(false);
    setLocalityManualMode(false);
    setLocalitySearch('');
    setWardSuggestion(null);
    setReferralResult(null);
    setFormErrors({});
    setSubmitError('');
    setDuplicateMobileConflict('');
    if (sourcePhotoUrl && sourcePhotoUrl.startsWith('blob:')) {
      URL.revokeObjectURL(sourcePhotoUrl);
    }
    setSourcePhotoUrl('');
    setPhotoCrop(DEFAULT_PHOTO_CROP);
    setPreviewSide('front');
  };

  // Unlock Back & Downloads in Tab 2
  const handleUnlockCard = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!lookupRecord) return;
    if (!isOnline) {
      setUnlockError(offlineCopy.scanningTitle);
      return;
    }
    if (!isValidIndianMobileFormat(unlockMobileInput)) {
      setUnlockError(
        tr(
          'Enter the registered 10-digit Indian mobile number.',
          'नोंदणीकृत १०-अंकी भारतीय मोबाईल क्रमांक प्रविष्ट करा.',
          'पंजीकृत 10-अंकीय भारतीय मोबाइल नंबर दर्ज करें।'
        )
      );
      return;
    }

    setUnlockBusy(true);
    setUnlockError('');
    try {
      const res = await unlockPersonalMembershipCard({
        code: lookupRecord.membershipCode,
        mobileNumber: unlockMobileInput
      });
      if (!res.ok) {
        setUnlockError(res.message);
        return;
      }
      setLookupRecord(res.record);
      setLookupAccessToken(res.personalAccessToken);
      setLookupCardSide('back');
      showToast(
        tr(
          'Card unlocked for 30 minutes (memory-only session). Back side and 600 DPI exports are ready.',
          'ओळखपत्र ३० मिनिटांसाठी अनलॉक झाले. मागील बाजू आणि ६०० DPI डाउनलोड उपलब्ध आहे.',
          'कार्ड 30 मिनट के लिए अनलॉक हो गया। पिछला भाग और 600 DPI डाउनलोड तैयार हैं।'
        )
      );
    } finally {
      setUnlockBusy(false);
    }
  };

  // Pin any card to "My Saved Card" with offline-safe inline portrait
  const handleSaveToPinnedBox = async (record: SavedMembershipCardRecord) => {
    setPinningBusy(true);
    try {
      const inlinePhoto = await inlinePhotoForOfflineStorage(record.photoDataUrl);
      handlePinCard(record, inlinePhoto);
    } finally {
      setPinningBusy(false);
    }
  };

  // Shared 600 DPI CR80 Print Exports
  const handleExportCard = async (
    model: ReturnType<typeof buildMembershipCardModel>,
    format: ExportFormat
  ) => {
    if (exportBusy) return;
    setExportBusy(format);
    const safeCode = (model.membershipCode || 'BJPVV-CARD').replace(/[^A-Z0-9-]/gi, '');
    try {
      if (format === 'front') {
        const blob = await exportMembershipCardPngBlob(model, 'front');
        triggerBlobDownload(blob, `${safeCode}-Front-600DPI-CR80.png`);
      } else if (format === 'back') {
        const blob = await exportMembershipCardPngBlob(model, 'back');
        triggerBlobDownload(blob, `${safeCode}-Back-600DPI-CR80.png`);
      } else if (format === 'combined') {
        const blob = await exportCombinedMembershipCardPngBlob(model);
        triggerBlobDownload(blob, `${safeCode}-Front-Back-600DPI-CR80.png`);
      } else {
        const blob = await exportMembershipCardPdfBlob(model);
        triggerBlobDownload(blob, `${safeCode}-CR80-Print-Ready.pdf`);
      }
      showToast(
        tr(
          'Print-ready 600 DPI CR80 file downloaded.',
          'प्रिंट-रेडी ६०० DPI CR80 फाईल डाउनलोड झाली.',
          'प्रिंट-रेडी 600 DPI CR80 फ़ाइल डाउनलोड हो गई।'
        )
      );
    } catch {
      showToast(
        tr(
          'Export failed. Please try again.',
          'डाउनलोड अयशस्वी झाले. कृपया पुन्हा प्रयत्न करा.',
          'डाउनलोड विफल रहा। कृपया पुनः प्रयास करें।'
        )
      );
    } finally {
      setExportBusy(null);
    }
  };

  // Models for Preview, Issued Card, and Lookup Card
  const livePreviewModel = useMemo(
    () =>
      buildMembershipCardModel({
        draft,
        displayLanguage: draft.cardLanguage
      }),
    [draft]
  );

  const issuedCardModel = useMemo(
    () =>
      issuedRecord
        ? buildMembershipCardModel({
            savedRecord: issuedRecord,
            displayLanguage: issuedDisplayLang
          })
        : null,
    [issuedRecord, issuedDisplayLang]
  );

  const lookupCardModel = useMemo(
    () =>
      lookupRecord
        ? buildMembershipCardModel({
            savedRecord: lookupRecord,
            displayLanguage: lookupDisplayLang
          })
        : null,
    [lookupRecord, lookupDisplayLang]
  );

  const renderExportButtons = (
    model: ReturnType<typeof buildMembershipCardModel>,
    unlocked: boolean
  ) => (
    <div className="space-y-2.5">
      <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-semibold text-slate-600">
        <span>
          {tr(
            `Print-Ready ISO CR80 (${CARD_WIDTH_MM.toFixed(2)} × ${CARD_HEIGHT_MM.toFixed(2)} mm · ${CARD_EXPORT_DPI} DPI · ${CARD_EXPORT_PNG_WIDTH}×${CARD_EXPORT_PNG_HEIGHT} px)`,
            `प्रिंट-रेडी ISO CR80 (${CARD_WIDTH_MM.toFixed(2)} × ${CARD_HEIGHT_MM.toFixed(2)} मिमी · ६०० DPI)`,
            `प्रिंट-रेडी ISO CR80 (${CARD_WIDTH_MM.toFixed(2)} × ${CARD_HEIGHT_MM.toFixed(2)} मिमी · 600 DPI)`
          )}
        </span>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        <button
          type="button"
          disabled={Boolean(exportBusy)}
          onClick={() => void handleExportCard(model, 'front')}
          className="inline-flex items-center justify-center gap-2 px-3.5 py-2.5 min-h-[44px] rounded-xl border border-[#F4D391] bg-[#FAF9F5] hover:border-[#FF6B00] hover:bg-orange-50/70 disabled:opacity-60 text-[#1F2937] text-xs font-bold cursor-pointer transition-colors"
        >
          {exportBusy === 'front' ? (
            <Loader2 className="w-4 h-4 animate-spin text-[#FF6B00]" />
          ) : (
            <ImageIcon className="w-4 h-4 text-[#FF6B00]" />
          )}
          <span>{tr('Download Front PNG (600 DPI)', 'समोरील PNG डाउनलोड', 'सामने PNG डाउनलोड')}</span>
        </button>

        <button
          type="button"
          disabled={!unlocked || Boolean(exportBusy)}
          onClick={() => void handleExportCard(model, 'back')}
          title={
            !unlocked
              ? tr('Unlock with mobile number first', 'आधी मोबाईलने अनलॉक करा', 'पहले मोबाइल से अनलॉक करें')
              : undefined
          }
          className="inline-flex items-center justify-center gap-2 px-3.5 py-2.5 min-h-[44px] rounded-xl border border-emerald-200 bg-emerald-50/50 hover:border-[#075A39] disabled:opacity-50 text-[#075A39] text-xs font-bold cursor-pointer transition-colors"
        >
          {exportBusy === 'back' ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : unlocked ? (
            <ImageIcon className="w-4 h-4" />
          ) : (
            <Lock className="w-3.5 h-3.5" />
          )}
          <span>{tr('Download Back PNG (600 DPI)', 'मागील PNG डाउनलोड', 'पीछे PNG डाउनलोड')}</span>
        </button>

        <button
          type="button"
          disabled={!unlocked || Boolean(exportBusy)}
          onClick={() => void handleExportCard(model, 'combined')}
          className="inline-flex items-center justify-center gap-2 px-3.5 py-2.5 min-h-[44px] rounded-xl border border-slate-300 bg-white hover:border-[#FF6B00] disabled:opacity-50 text-slate-800 text-xs font-bold cursor-pointer transition-colors"
        >
          {exportBusy === 'combined' ? (
            <Loader2 className="w-4 h-4 animate-spin text-[#FF6B00]" />
          ) : unlocked ? (
            <Layers className="w-4 h-4 text-[#B44300]" />
          ) : (
            <Lock className="w-3.5 h-3.5 text-slate-400" />
          )}
          <span>
            {tr('Download Front + Back PNG', 'पुढील + मागील एकत्रित PNG', 'आगे + पीछे संयुक्त PNG')}
          </span>
        </button>

        <button
          type="button"
          disabled={!unlocked || Boolean(exportBusy)}
          onClick={() => void handleExportCard(model, 'pdf')}
          className="inline-flex items-center justify-center gap-2 px-3.5 py-2.5 min-h-[44px] rounded-xl bg-[#075A39] hover:bg-[#05452B] disabled:opacity-50 text-white text-xs font-bold cursor-pointer shadow-sm transition-colors"
        >
          {exportBusy === 'pdf' ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : unlocked ? (
            <FileText className="w-4 h-4 text-[#F4D391]" />
          ) : (
            <Lock className="w-3.5 h-3.5 text-[#F4D391]" />
          )}
          <span>
            {tr('Download CR80 2-Page PDF', 'प्रिंट-रेडी CR80 PDF', 'प्रिंट-रेडी CR80 PDF')}
          </span>
        </button>
      </div>
    </div>
  );

  return (
    <section
      ref={sectionRootRef}
      id={embedded ? 'bva-membership-inline' : 'bva-membership'}
      aria-labelledby={embedded ? 'heading-digital-membership' : 'bjp-vv-membership-heading'}
      className={
        embedded
          ? 'relative overflow-x-clip'
          : 'relative overflow-x-clip scroll-mt-20 py-6 sm:py-8 bg-[#FAF8F3] border-t border-[#E6DFD3]'
      }
    >
      {/* Toast notification */}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-20 md:bottom-6 right-4 z-50 max-w-sm rounded-xl bg-[#075A39] text-white px-4 py-3 shadow-xl border border-[#F4D391]/60 flex items-center gap-2.5 text-xs sm:text-sm font-semibold"
        >
          <CheckCircle2 className="w-4 h-4 text-[#F4D391] shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}

      <div className={embedded ? 'relative flex flex-col gap-5' : 'relative bva-container flex flex-col gap-4'}>
        {/* Standardised Clean Centred Section Heading (suppressed when embedded to prevent duplicate headings) */}
        {!embedded && (
          <div className="bva-section-header order-1 w-full">
            <div className="bva-section-eyebrow mb-1.5">
              {tr(
                'BJP Vasai-Virar District Organisation · Palghar',
                'भारतीय जनता पक्ष – वसई-विरार जिल्हा संघटना · पालघर',
                'भारतीय जनता पार्टी – वसई-विरार जिला संगठन · पालघर'
              )}
            </div>

            <h2
              id="bjp-vv-membership-heading"
              className="bva-section-title"
            >
              {tr(
                'BJP Vasai-Virar Local Membership Card',
                'भाजप वसई-विरार स्थानिक सदस्यत्व ओळखपत्र',
                'भाजपा वसई-विरार स्थानीय सदस्यता पहचान पत्र'
              )}
            </h2>
          </div>
        )}

        {!embedded && (
          <p
            data-testid="membership-card-summary-info"
            className="bva-section-summary text-center mt-2 md:-mt-2 px-1 md:px-0 order-4 md:order-2"
          >
            {tr(
              'Digital and ISO CR80 print-ready local membership card for Vasai, Virar, Nalasopara, Naigaon, and verified VVCMC wards — with offline saved card access, QR verification, and Marathi / English / Hindi support.',
              'वसई, विरार, नालासोपारा, नायगाव आणि सत्यापित VVCMC प्रभागांतील नागरिकांसाठी डिजिटल व ISO CR80 प्रिंट-रेडी स्थानिक सदस्यत्व ओळखपत्र — ऑफलाइन कार्ड, QR पडताळणी आणि मराठी / इंग्रजी / हिंदी भाषेत उपलब्ध.',
              'वसई, विरार, नालासोपारा, नायगांव और सत्यापित VVCMC वार्डों के नागरिकों के लिए डिजिटल व ISO CR80 प्रिंट-रेडी स्थानीय सदस्यता पहचान पत्र — ऑफ़लाइन कार्ड, QR सत्यापन और मराठी / अंग्रेजी / हिंदी में उपलब्ध।'
            )}
          </p>
        )}

        <p
          data-testid="membership-card-scope-info"
          className="max-w-3xl mx-auto text-center text-xs text-slate-600 leading-relaxed px-1 md:px-0 order-5 md:order-3"
        >
          {tr(
            'Local Organisational Scope (Approved by MLA Rajan Balkrishna Naik — Nalasopara & MLA Adv. Sneha Dube Pandit — Vasai). Does not replace national BJP membership (bjp.org). Never collects Aadhaar, PAN, Voter ID, or banking data.',
            'स्थानिक संघटना व्याप्ती (आ. राजन बाळकृष्ण नाईक — नालासोपारा व आ. अ‍ॅड. स्नेहा दुबे पंडित — वसई यांच्या मान्यतेने). हे राष्ट्रीय भाजपा सदस्यत्वाचा (bjp.org) पर्याय नाही. आधार, पॅन किंवा बँक माहिती घेतली जात नाही.',
            'स्थानीय संगठन दायरा (विधायक राजन बालकृष्ण नाइक — नालासोपारा व विधायक एड. स्नेहा दुबे पंडित — वसई की स्वीकृति से)। राष्ट्रीय भाजपा सदस्यता (bjp.org) का विकल्प नहीं है। आधार, पैन या बैंक विवरण नहीं लिया जाता।'
          )}{' '}
          <a
            href={OFFICIAL_BJP_MEMBERSHIP_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="font-bold text-[#B44300] underline hover:text-[#FF6B00]"
          >
            bjp.org
          </a>
          {' · '}
          <button
            type="button"
            data-testid="membership-terms-trigger"
            onClick={() => setShowTermsModal(true)}
            className="font-bold text-[#075A39] underline hover:text-[#111827] cursor-pointer"
          >
            {tr(
              'Membership Terms & Privacy Policy',
              'सदस्यत्व अटी व गोपनीयता धोरण',
              'सदस्यता शर्तें एवं गोपनीयता नीति'
            )}
          </button>
        </p>

        {/* PART A: FIXED "MY SAVED CARD" BOX (ALWAYS AT TOP — WORKS 100% OFFLINE) */}
        <div className="order-2 md:order-4 w-full">
          <PinnedMembershipCardBox
            currentLang={currentLang}
            isOnline={isOnline}
            prefersReducedMotion={prefersReducedMotion}
            pinnedCard={pinnedCard}
            onPinCard={handlePinCard}
            onClearPinnedCard={handleClearPinnedCard}
            onEnlargeQr={(rec) => setEnlargedQrRecord(rec)}
            onCopyCode={handleCopyCode}
            sectionRef={pinnedBoxRef}
          />
        </div>

        {/* MAIN 2-TAB MEMBERSHIP PORTAL (overflow-x-clip preserves sticky live card preview on both mobile & desktop) */}
        <div className="order-3 md:order-5 rounded-2xl bg-[#FFFDF8]/92 md:bg-white border border-[#E2D9C9] shadow-[0_12px_36px_rgba(23,29,26,0.06)] overflow-x-clip">
          {/* Tab Switcher */}
          <div
            role="tablist"
            aria-label={tr('Membership Actions', 'सदस्यत्व पर्याय', 'सदस्यता विकल्प')}
            className="grid grid-cols-1 sm:grid-cols-2 border-b border-[#E6DFD3] bg-[#F4EFE6] rounded-t-2xl overflow-hidden"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'register'}
              onClick={() => setActiveTab('register')}
              className={`flex items-center justify-center gap-2.5 px-5 py-4 min-h-[56px] text-sm sm:text-base font-bold transition-all cursor-pointer border-b-2 ${
                activeTab === 'register'
                  ? 'bg-white text-[#171D1A] border-[#F28B32]'
                  : 'text-[#4D5752] border-transparent hover:text-[#171D1A] hover:bg-white/60'
              }`}
            >
              <UserPlus className="w-4 h-4 shrink-0 text-[#B8570E]" />
              <span>{tabLabels.register}</span>
            </button>

            <button
              type="button"
              role="tab"
              data-testid="membership-tab-scan-card"
              aria-selected={activeTab === 'lookup'}
              onClick={() => setActiveTab('lookup')}
              className={`bjp-scan-tab-highlight flex items-center justify-center gap-2.5 px-5 py-4 min-h-[56px] text-sm sm:text-base font-extrabold transition-all cursor-pointer border-b-2 ${
                activeTab === 'lookup'
                  ? 'bg-gradient-to-r from-[#FFF7EC] via-white to-[#ECF6F1] text-[#126B45] border-[#E87722] shadow-[inset_0_-2px_0_#126B45]'
                  : 'bg-gradient-to-r from-[#FFF5E8]/85 via-[#FFFDF8] to-[#ECF6F1]/85 text-[#9A3412] border-[#FF9933]/40 hover:from-[#FFEBD6] hover:to-[#E2F2E9]'
              }`}
            >
              {/* Animated sweeping sheen across the Scan & Find Card tab */}
              <span
                aria-hidden="true"
                className="bjp-scan-tab-sheen pointer-events-none absolute inset-y-0 -left-1/3 w-1/2"
              />
              <span className="relative z-10 inline-flex items-center justify-center w-7 h-7 rounded-lg bg-gradient-to-br from-[#FF9933] to-[#E87722] text-white shadow-[0_4px_12px_rgba(232,119,34,0.35)] shrink-0">
                <ScanLine className="w-4 h-4" aria-hidden="true" />
              </span>
              <span className="relative z-10">{tabLabels.lookup}</span>
              <span className="relative z-10 inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#126B45] text-white text-[10px] font-extrabold uppercase tracking-wider shrink-0">
                <span className="w-1.5 h-1.5 rounded-full bg-[#FFCB7D] animate-pulse" />
                {tr('QR Scan', 'QR स्कॅन', 'QR स्कैन')}
              </span>
            </button>
          </div>

          {/* =========================================================
              PART B: TAB 1 — BECOME A BJP VASAI-VIRAR MEMBER
             ========================================================= */}
          {activeTab === 'register' && (
            <div className="p-4 sm:p-6 lg:p-8">
              {!isOnline ? (
                <div className="rounded-2xl border border-amber-300 bg-amber-50 p-6 sm:p-8 text-center max-w-xl mx-auto my-6">
                  <WifiOff className="w-10 h-10 text-[#B44300] mx-auto mb-3" />
                  <h3 className="text-lg font-extrabold text-slate-900">
                    {offlineCopy.membershipTitle}
                  </h3>
                  <p className="mt-2 text-sm text-slate-700 leading-relaxed">
                    {tr(
                      'New membership registration requires a live connection to assign your unique BJP Vasai-Virar membership number and QR code. Your pinned card above remains available offline.',
                      'नवीन सदस्य नोंदणी व अद्वितीय सदस्य क्रमांक तयार करण्यासाठी इंटरनेट कनेक्शन आवश्यक आहे. वरील जतन केलेले कार्ड ऑफलाइन उपलब्ध आहे.',
                      'नए सदस्य पंजीकरण और यूनिक सदस्यता क्रमांक जारी करने के लिए इंटरनेट कनेक्शन आवश्यक है। ऊपर सहेजा गया कार्ड ऑफ़लाइन उपलब्ध है।'
                    )}
                  </p>
                </div>
              ) : issuedRecord && issuedCardModel ? (
                /* ISSUED CARD SUCCESS VIEW */
                <div className="space-y-6">
                  <div className="rounded-2xl bg-emerald-50 border border-emerald-200 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="flex items-start gap-3">
                      <CheckCircle2 className="w-6 h-6 text-[#075A39] shrink-0 mt-0.5" />
                      <div>
                        <h3 className="text-base sm:text-lg font-extrabold text-[#075A39]">
                          {tr(
                            'Your BJP Vasai-Virar Local Membership Card is Ready!',
                            'तुमचे भाजप वसई-विरार स्थानिक सदस्यत्व ओळखपत्र तयार आहे!',
                            'आपका भाजपा वसई-विरार स्थानीय सदस्यता कार्ड तैयार है!'
                          )}
                        </h3>
                        <p className="text-xs sm:text-sm text-emerald-900/80 mt-0.5">
                          {tr(
                            `Membership Number: ${issuedRecord.membershipCode} · Both Front & Back sides are unlocked for immediate CR80 600 DPI download.`,
                            `सदस्य क्रमांक: ${issuedRecord.membershipCode} · पुढील व मागील दोन्ही बाजू त्वरित डाउनलोडसाठी उपलब्ध आहेत.`,
                            `सदस्यता क्रमांक: ${issuedRecord.membershipCode} · आगे और पीछे दोनों भाग 600 DPI डाउनलोड के लिए अनलॉक हैं।`
                          )}
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={handleResetForNewMember}
                      className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 min-h-[42px] rounded-xl border border-emerald-300 bg-white hover:bg-emerald-50 text-[#075A39] text-xs font-bold cursor-pointer shrink-0"
                    >
                      <UserPlus className="w-4 h-4" />
                      <span>
                        {tr('Register Another Member', 'आणखी सदस्य नोंदवा', 'अन्य सदस्य पंजीकृत करें')}
                      </span>
                    </button>
                  </div>

                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                    <div className="lg:col-span-7 space-y-4">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="inline-flex flex-wrap items-center gap-1 rounded-xl border border-[#DFC9A4] bg-[#FAF6EE] p-1">
                          <button
                            type="button"
                            data-testid="issued-view-3d-btn"
                            onClick={() => setIssuedViewMode('3d')}
                            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-extrabold cursor-pointer transition-colors ${
                              issuedViewMode === '3d'
                                ? 'bg-[#EA580C] text-white shadow-xs'
                                : 'text-[#4D5752] hover:text-[#171D1A]'
                            }`}
                          >
                            <Move3d className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                            <span>{tr('3D 360° Card', '३D ३६०° कार्ड', '3D 360° कार्ड')}</span>
                          </button>
                          <button
                            type="button"
                            data-testid="issued-view-2d-front-btn"
                            onClick={() => {
                              setIssuedViewMode('2d');
                              setIssuedCardSide('front');
                            }}
                            className={`px-3 py-1.5 rounded-lg text-xs font-extrabold cursor-pointer transition-colors ${
                              issuedViewMode === '2d' && issuedCardSide === 'front'
                                ? 'bg-[#FF6B00] text-white'
                                : 'text-slate-600 hover:text-slate-900'
                            }`}
                          >
                            {tr('2D Front', '२D पुढील', '2D सामने')}
                          </button>
                          <button
                            type="button"
                            data-testid="issued-view-2d-back-btn"
                            onClick={() => {
                              setIssuedViewMode('2d');
                              setIssuedCardSide('back');
                            }}
                            className={`px-3 py-1.5 rounded-lg text-xs font-extrabold cursor-pointer transition-colors ${
                              issuedViewMode === '2d' && issuedCardSide === 'back'
                                ? 'bg-[#075A39] text-white'
                                : 'text-slate-600 hover:text-slate-900'
                            }`}
                          >
                            {tr('2D Back', '२D मागील', '2D पीछे')}
                          </button>
                        </div>

                        <div className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white p-1 notranslate" translate="no">
                          {(['mr', 'en', 'hi'] as CardLanguage[]).map((lng) => (
                            <button
                              key={lng}
                              type="button"
                              translate="no"
                              onClick={() => setIssuedDisplayLang(lng)}
                              className={`notranslate px-2.5 py-1 rounded-lg text-[11px] font-bold cursor-pointer ${
                                issuedDisplayLang === lng
                                  ? 'bg-[#B44300] text-white'
                                  : 'text-slate-600 hover:bg-orange-50'
                              }`}
                            >
                              {lng === 'mr' ? 'मराठी' : lng === 'hi' ? 'हिन्दी' : 'English'}
                            </button>
                          ))}
                        </div>
                      </div>

                      {issuedViewMode === '3d' ? (
                        <Suspense
                          fallback={
                            <div className="rounded-2xl border border-[#E2CFAF] bg-[#FAF4E8] h-[340px] flex flex-col items-center justify-center gap-2.5">
                              <Loader2 className="w-6 h-6 text-[#EA580C] animate-spin" />
                              <span className="text-xs font-bold text-[#5A4B3C]">
                                {tr(
                                  'Preparing 3D Metallic Card…',
                                  '३D ओळखपत्र तयार होत आहे…',
                                  '3D कार्ड तैयार हो रहा है…'
                                )}
                              </span>
                            </div>
                          }
                        >
                          <MembershipCard3D
                            model={issuedCardModel}
                            currentLang={currentLang}
                            prefersReducedMotion={prefersReducedMotion}
                            playRevealFlourish={true}
                            onFacingSideChange={setIssuedCardSide}
                          />
                        </Suspense>
                      ) : (
                        <MembershipCardPreview
                          model={issuedCardModel}
                          activeSide={issuedCardSide}
                          prefersReducedMotion={prefersReducedMotion}
                        />
                      )}
                    </div>

                    <div className="lg:col-span-5 space-y-4">
                      <div className="rounded-2xl border border-[#F4D391] bg-[#FAF9F5] p-4 space-y-3">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                            {tr('Issued Membership No.', 'जारी सदस्य क्रमांक', 'जारी सदस्यता क्रमांक')}
                          </span>
                          <span className="font-mono text-base font-extrabold text-[#B44300]">
                            {issuedRecord.membershipCode}
                          </span>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-1 gap-2">
                          <button
                            type="button"
                            disabled={pinningBusy}
                            onClick={() => void handleSaveToPinnedBox(issuedRecord)}
                            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 min-h-[44px] rounded-xl bg-[#FF6B00] hover:bg-[#B44300] text-white text-xs font-extrabold cursor-pointer shadow-sm transition-colors"
                          >
                            {pinningBusy ? (
                              <Loader2 className="w-4 h-4 animate-spin" />
                            ) : (
                              <Pin className="w-4 h-4" />
                            )}
                            <span>
                              {tr(
                                'Save to My Saved Card (Offline)',
                                'माझे जतन कार्डमध्ये सेव्ह करा',
                                'माई सेव्ड कार्ड में सहेजें (ऑफ़लाइन)'
                              )}
                            </span>
                          </button>

                          <div className="grid grid-cols-2 gap-2">
                            <button
                              type="button"
                              onClick={() => handleCopyCode(issuedRecord.membershipCode)}
                              className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 min-h-[42px] rounded-xl border border-slate-300 bg-white hover:border-[#FF6B00] text-slate-800 text-xs font-bold cursor-pointer"
                            >
                              <Copy className="w-3.5 h-3.5 text-[#FF6B00]" />
                              <span>{tr('Copy Number', 'क्रमांक कॉपी', 'नंबर कॉपी')}</span>
                            </button>

                            <button
                              type="button"
                              onClick={() => setEnlargedQrRecord(issuedRecord)}
                              className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 min-h-[42px] rounded-xl border border-slate-300 bg-white hover:border-[#075A39] text-[#075A39] text-xs font-bold cursor-pointer"
                            >
                              <QrCode className="w-3.5 h-3.5" />
                              <span>{tr('Enlarge QR', 'QR मोठा करा', 'QR बड़ा करें')}</span>
                            </button>
                          </div>
                        </div>
                      </div>

                      <div className="rounded-2xl border border-slate-200 bg-white p-4">
                        {renderExportButtons(issuedCardModel, true)}
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
                /* RESPONSIVE FORM + STICKY LIVE CARD PREVIEW (Top-sticky on <lg, Side-sticky on lg+) */
                <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1.22fr)_minmax(0,1fr)] gap-6 lg:gap-8 items-start">
                  {/* LEFT (55% on desktop, full-width on mobile/tablet): STICKY TOP PREVIEW (<lg) + REGISTRATION FORM */}
                  <div className="relative space-y-5 min-w-0">
                    {/* MOBILE & TABLET STICKY LIVE CARD PREVIEW DOCK — starts at top of form, stays sticky through all fields, stops at form end */}
                    <div
                      data-testid="mobile-sticky-live-card-dock"
                      data-active-side={previewSide}
                      className="lg:hidden sticky top-[74px] sm:top-[78px] z-30 -mx-2 sm:mx-0 px-2 sm:px-0 pt-0.5 pb-1.5"
                    >
                      <div className="rounded-2xl bg-[#FFFDF8]/96 border border-[#DFD5C3] shadow-[0_12px_28px_-10px_rgba(23,29,26,0.18)] p-2.5 sm:p-3.5 space-y-2.5">
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-1.5 min-w-0">
                            <span
                              aria-hidden="true"
                              className="w-2 h-2 rounded-full bg-[#126B45] shrink-0"
                            />
                            <span className="text-[11px] font-extrabold uppercase tracking-[0.1em] text-[#B8570E] whitespace-nowrap">
                              {tr('Live Card', 'थेट कार्ड', 'लाइव कार्ड')}
                            </span>
                          </div>

                          <div className="flex items-center gap-1.5 shrink-0">
                            <div className="inline-flex rounded-lg border border-[#D8CFC0] bg-white p-0.5">
                              <button
                                type="button"
                                data-testid="mobile-live-card-front-btn"
                                onClick={() => {
                                  setPreviewSide('front');
                                  setPreviewManualOverride(true);
                                  if (!mobilePreviewExpanded) setMobilePreviewExpanded(true);
                                }}
                                className={`px-2 py-1 rounded-md text-[11px] font-bold cursor-pointer transition-colors ${
                                  previewSide === 'front'
                                    ? 'bg-[#F28B32] text-[#171D1A]'
                                    : 'text-[#4D5752] hover:text-[#171D1A]'
                                }`}
                              >
                                {tr('Front', 'पुढील', 'सामने')}
                              </button>
                              <button
                                type="button"
                                data-testid="mobile-live-card-back-btn"
                                onClick={() => {
                                  setPreviewSide('back');
                                  setPreviewManualOverride(true);
                                  if (!mobilePreviewExpanded) setMobilePreviewExpanded(true);
                                }}
                                className={`px-2 py-1 rounded-md text-[11px] font-bold cursor-pointer transition-colors ${
                                  previewSide === 'back'
                                    ? 'bg-[#174F3B] text-[#FAF8F3]'
                                    : 'text-[#4D5752] hover:text-[#171D1A]'
                                }`}
                              >
                                {tr('Back', 'मागील', 'पीछे')}
                              </button>
                            </div>

                            <button
                              type="button"
                              data-testid="mobile-live-card-toggle"
                              aria-expanded={mobilePreviewExpanded}
                              onClick={() => setMobilePreviewExpanded((prev) => !prev)}
                              className="inline-flex items-center gap-1 px-2 py-1 rounded-lg border border-[#D8CFC0] bg-white text-[11px] font-bold text-[#171D1A] cursor-pointer"
                            >
                              <span>
                                {mobilePreviewExpanded
                                  ? tr('Hide', 'लपवा', 'छुपाएँ')
                                  : tr('Show', 'पहा', 'दिखाएँ')}
                              </span>
                              {mobilePreviewExpanded ? (
                                <ChevronUp className="w-3.5 h-3.5 text-[#58626B]" aria-hidden="true" />
                              ) : (
                                <ChevronDown className="w-3.5 h-3.5 text-[#58626B]" aria-hidden="true" />
                              )}
                            </button>
                          </div>
                        </div>

                        {mobilePreviewExpanded && (
                          <div className="max-w-[248px] min-[390px]:max-w-[264px] sm:max-w-[320px] mx-auto">
                            <div className="rounded-xl overflow-hidden shadow-[0_8px_22px_rgba(23,29,26,0.14)]">
                              <MembershipCardPreview
                                model={livePreviewModel}
                                activeSide={previewSide}
                                focusedField={activeFocusField}
                                isFormFocused={isFormFocused || Boolean(exportBusy) || showScanner}
                                prefersReducedMotion={prefersReducedMotion}
                                compact={true}
                              />
                            </div>
                          </div>
                        )}
                      </div>
                    </div>

                    <form
                      onSubmit={handleRegistrationSubmit}
                      onFocusCapture={() => setIsFormFocused(true)}
                      onBlurCapture={(e) => {
                        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
                          setIsFormFocused(false);
                          setActiveFocusField(null);
                        }
                      }}
                      noValidate
                      className="space-y-6"
                    >
                    {submitError && (
                      <div
                        role="alert"
                        className="rounded-2xl border border-red-200 bg-red-50 p-4 space-y-3"
                      >
                        <div className="flex items-start gap-2.5 text-sm font-semibold text-red-900">
                          <AlertCircle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
                          <span>{submitError}</span>
                        </div>
                        {duplicateMobileConflict && (
                          <button
                            type="button"
                            onClick={() => handleJumpToExistingCard(duplicateMobileConflict)}
                            className="inline-flex items-center gap-2 px-4 py-2.5 min-h-[42px] rounded-xl bg-[#B44300] hover:bg-[#8E3500] text-white text-xs font-extrabold cursor-pointer shadow-sm"
                          >
                            <Search className="w-4 h-4" />
                            <span>
                              {tr(
                                'View My Existing Card',
                                'माझे विद्यमान ओळखपत्र पहा',
                                'मेरा मौजूदा कार्ड देखें'
                              )}
                            </span>
                          </button>
                        )}
                      </div>
                    )}

                    {/* 1. Member Photograph */}
                    <div className="rounded-2xl border border-slate-200 bg-[#FAF9F5] p-4 space-y-3">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <label className="text-xs sm:text-sm font-extrabold text-slate-900">
                          {tr('1. Member Photograph *', '१. सदस्य छायाचित्र *', '1. सदस्य फ़ोटो *')}
                        </label>
                        <span className="text-[11px] font-medium text-slate-500">
                          {tr(
                            'JPEG / PNG / WebP · Max 8 MB · Shown on Front',
                            'JPEG / PNG / WebP · कमाल ८ MB · समोर दिसेल',
                            'JPEG / PNG / WebP · अधिकतम 8 MB · सामने दिखेगा'
                          )}
                        </span>
                      </div>

                      <div className="flex flex-wrap items-center gap-4">
                        <div className="w-20 h-24 rounded-xl border-2 border-[#F4D391] bg-white overflow-hidden flex items-center justify-center shrink-0">
                          {draft.photoDataUrl ? (
                            <img
                              src={draft.photoDataUrl}
                              alt="Member portrait preview"
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <Camera className="w-6 h-6 text-slate-300" />
                          )}
                        </div>

                        <div className="flex-1 min-w-[200px] space-y-2">
                          <input
                            ref={photoFileInputRef}
                            type="file"
                            accept="image/jpeg,image/png,image/webp"
                            onChange={handlePhotoFileChange}
                            className="hidden"
                            id="bjp-member-photo-input"
                          />
                          <div className="flex flex-wrap gap-2">
                            <button
                              type="button"
                              onClick={() => photoFileInputRef.current?.click()}
                              className="inline-flex items-center gap-2 px-4 py-2.5 min-h-[42px] rounded-xl bg-[#FF6B00] hover:bg-[#B44300] text-white text-xs font-extrabold cursor-pointer transition-colors"
                            >
                              <Upload className="w-4 h-4" />
                              <span>
                                {draft.photoDataUrl
                                  ? tr('Change Photo', 'छायाचित्र बदला', 'फ़ोटो बदलें')
                                  : tr('Upload Member Photo', 'छायाचित्र अपलोड करा', 'फ़ोटो अपलोड करें')}
                              </span>
                            </button>
                            {sourcePhotoUrl && (
                              <button
                                type="button"
                                onClick={() => setPhotoCrop(DEFAULT_PHOTO_CROP)}
                                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 text-xs font-bold cursor-pointer"
                              >
                                <RotateCcw className="w-3.5 h-3.5" />
                                <span>{tr('Reset Crop', 'रिसेट', 'रीसेट')}</span>
                              </button>
                            )}
                          </div>

                          {sourcePhotoUrl && (
                            <div className="grid grid-cols-3 gap-2 pt-1">
                              <label className="text-[10px] font-bold text-slate-600">
                                {tr('Zoom', 'झूम', 'ज़ूम')}
                                <input
                                  type="range"
                                  min={1}
                                  max={2.2}
                                  step={0.05}
                                  value={photoCrop.zoom}
                                  onChange={(e) =>
                                    setPhotoCrop((c) => ({ ...c, zoom: Number(e.target.value) }))
                                  }
                                  className="w-full accent-[#FF6B00]"
                                />
                              </label>
                              <label className="text-[10px] font-bold text-slate-600">
                                {tr('Horizontal', 'आडवे', 'क्षैतिज')}
                                <input
                                  type="range"
                                  min={-50}
                                  max={50}
                                  step={2}
                                  value={photoCrop.offsetX}
                                  onChange={(e) =>
                                    setPhotoCrop((c) => ({ ...c, offsetX: Number(e.target.value) }))
                                  }
                                  className="w-full accent-[#FF6B00]"
                                />
                              </label>
                              <label className="text-[10px] font-bold text-slate-600">
                                {tr('Vertical', 'उभे', 'ऊर्ध्वाधर')}
                                <input
                                  type="range"
                                  min={-50}
                                  max={50}
                                  step={2}
                                  value={photoCrop.offsetY}
                                  onChange={(e) =>
                                    setPhotoCrop((c) => ({ ...c, offsetY: Number(e.target.value) }))
                                  }
                                  className="w-full accent-[#FF6B00]"
                                />
                              </label>
                            </div>
                          )}
                        </div>
                      </div>

                      {(photoError || formErrors.photoDataUrl) && (
                        <p className="text-xs font-semibold text-red-600">
                          {photoError || formErrors.photoDataUrl}
                        </p>
                      )}
                    </div>

                    {/* 2, 3, 4: Full Name, Mobile Number, Date of Birth */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="sm:col-span-2">
                        <label
                          htmlFor="bjp-full-name"
                          className="block text-xs font-extrabold text-slate-800 mb-1.5"
                        >
                          {tr('2. Full Name *', '२. पूर्ण नाव *', '2. पूरा नाम *')}
                        </label>
                        <input
                          id="bjp-full-name"
                          type="text"
                          maxLength={FIELD_LIMITS.fullNameMax}
                          value={draft.fullName}
                          onFocus={() => handleFieldFocus('fullName')}
                          onChange={(e) => {
                            setDraft((p) => ({ ...p, fullName: e.target.value }));
                            setFormErrors((er) => ({ ...er, fullName: undefined }));
                          }}
                          placeholder={tr(
                            'e.g. Rajeshwar Patil',
                            'उदा. राजेश्वर पाटील',
                            'उदा. राजेश्वर पाटिल'
                          )}
                          className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#FF6B00]/40 focus:border-[#FF6B00]"
                        />
                        {formErrors.fullName && (
                          <p className="mt-1 text-xs font-semibold text-red-600">
                            {formErrors.fullName}
                          </p>
                        )}
                      </div>

                      <div>
                        <label
                          htmlFor="bjp-mobile-number"
                          className="block text-xs font-extrabold text-slate-800 mb-1.5"
                        >
                          {tr(
                            '3. 10-Digit Mobile Number *',
                            '३. १०-अंकी मोबाईल क्रमांक *',
                            '3. 10-अंकीय मोबाइल नंबर *'
                          )}
                        </label>
                        <input
                          id="bjp-mobile-number"
                          type="tel"
                          inputMode="numeric"
                          maxLength={14}
                          value={draft.mobileNumber}
                          onChange={(e) => {
                            setDraft((p) => ({ ...p, mobileNumber: e.target.value }));
                            setFormErrors((er) => ({ ...er, mobileNumber: undefined }));
                            setDuplicateMobileConflict('');
                          }}
                          placeholder="98XXXXXXXX"
                          className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-mono font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#FF6B00]/40 focus:border-[#FF6B00]"
                        />
                        <p className="mt-1 text-[11px] text-slate-500">
                          {tr(
                            '1 mobile = 1 active card. Private — never printed on card or QR.',
                            '१ मोबाईल = १ कार्ड. गोपनीय — कार्ड किंवा QR वर छापला जात नाही.',
                            '1 मोबाइल = 1 सक्रिय कार्ड। निजी — कार्ड या QR पर नहीं छपता।'
                          )}
                        </p>
                        {formErrors.mobileNumber && (
                          <p className="mt-1 text-xs font-semibold text-red-600">
                            {formErrors.mobileNumber}
                          </p>
                        )}
                      </div>

                      <div>
                        <label
                          htmlFor="bjp-dob"
                          className="block text-xs font-extrabold text-slate-800 mb-1.5"
                        >
                          {tr(
                            '4. Date of Birth * (Back of Card)',
                            '४. जन्मतारीख * (मागील बाजूस)',
                            '4. जन्म तिथि * (कार्ड के पीछे)'
                          )}
                        </label>
                        <input
                          id="bjp-dob"
                          type="date"
                          value={draft.dateOfBirth}
                          onFocus={() => handleFieldFocus('dateOfBirth')}
                          onChange={(e) => {
                            setDraft((p) => ({ ...p, dateOfBirth: e.target.value }));
                            setFormErrors((er) => ({ ...er, dateOfBirth: undefined }));
                          }}
                          className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#FF6B00]/40 focus:border-[#FF6B00]"
                        />
                        {formErrors.dateOfBirth && (
                          <p className="mt-1 text-xs font-semibold text-red-600">
                            {formErrors.dateOfBirth}
                          </p>
                        )}
                      </div>
                    </div>

                    {/* Blood Group Section (Compulsory — Printed on Front of Card) */}
                    <div
                      data-testid="membership-blood-group-section"
                      className="rounded-2xl border border-red-200/80 bg-gradient-to-br from-red-50/55 via-white to-orange-50/35 p-4 space-y-3"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <label className="flex items-center gap-2 text-xs font-extrabold text-slate-900">
                          <span className="inline-flex h-6 w-6 items-center justify-center rounded-lg bg-red-100 text-red-700">
                            <Droplets className="w-3.5 h-3.5" />
                          </span>
                          <span>
                            {tr(
                              'Blood Group * (Front of Card)',
                              'रक्तगट * (ओळखपत्राच्या पुढील बाजूस)',
                              'रक्त समूह * (कार्ड के सामने)'
                            )}
                          </span>
                        </label>
                        <span className="text-[11px] font-semibold text-red-800/80">
                          {tr(
                            'Printed on card · Emergency readiness',
                            'ओळखपत्रावर छापले जाते · आपत्कालीन मदतीसाठी',
                            'कार्ड पर छपता है · आपातकालीन सहायता हेतु'
                          )}
                        </span>
                      </div>

                      <div
                        role="radiogroup"
                        aria-label={tr('Blood Group', 'रक्तगट', 'रक्त समूह')}
                        data-testid="membership-blood-group-grid"
                        className="grid grid-cols-4 sm:grid-cols-8 gap-2"
                      >
                        {BLOOD_GROUP_OPTIONS.map((opt) => {
                          const selected = draft.bloodGroup === opt.value;
                          return (
                            <button
                              key={opt.value}
                              type="button"
                              role="radio"
                              aria-checked={selected}
                              data-testid={`blood-group-btn-${opt.value}`}
                              onFocus={() => handleFieldFocus('bloodGroup')}
                              onClick={() => {
                                handleFieldFocus('bloodGroup');
                                setDraft((p) => ({
                                  ...p,
                                  bloodGroup: opt.value as BloodGroupCode
                                }));
                                setFormErrors((er) => ({ ...er, bloodGroup: undefined }));
                              }}
                              className={`cursor-pointer rounded-xl border py-2.5 px-2 text-sm font-extrabold tracking-wide transition-all ${
                                selected
                                  ? 'border-red-600 bg-red-600 text-white shadow-sm ring-2 ring-red-500/25'
                                  : 'border-slate-300 bg-white text-slate-800 hover:border-red-400 hover:bg-red-50/70'
                              }`}
                            >
                              {opt.value}
                            </button>
                          );
                        })}
                      </div>

                      {formErrors.bloodGroup && (
                        <p
                          data-testid="membership-blood-group-error"
                          className="text-xs font-semibold text-red-600"
                        >
                          {formErrors.bloodGroup}
                        </p>
                      )}
                    </div>

                    {/* Cohesive Vidhan Sabha Constituency, Residential Location & Assisted Municipal Ward Module */}
                    <div
                      data-testid="location-ward-module"
                      className="rounded-2xl border border-[#EAD7B7] bg-[#FFFDF8] p-4 sm:p-5 space-y-5 shadow-[0_1px_2px_rgba(180,67,0,0.04)]"
                    >
                      {/* 1. Section Header Row */}
                      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#EFE3CE]">
                        <div className="flex items-center gap-2 text-xs sm:text-sm font-extrabold uppercase tracking-wider text-[#075A39]">
                          <MapPin className="w-4 h-4 shrink-0 text-[#EA580C]" />
                          <span>
                            {tr(
                              'Vidhan Sabha Constituency & Residential Location',
                              'विधानसभा मतदारसंघ व निवासी ठिकाण',
                              'विधानसभा निर्वाचन क्षेत्र एवं निवास स्थान'
                            )}
                          </span>
                        </div>
                        <span
                          data-testid="active-ac-badge"
                          className={`inline-flex items-center px-2.5 py-1 rounded-full text-[11px] font-extrabold border ${
                            activeConstituencyOption && activeConstituencyOption.code !== 'OTHER'
                              ? 'bg-[#FFF3E3] text-[#B44300] border-[#F2CE98]'
                              : manualLocationMode
                                ? 'bg-slate-100 text-slate-700 border-slate-300'
                                : 'bg-emerald-50 text-[#075A39] border-emerald-200'
                          }`}
                        >
                          {activeConstituencyOption && activeConstituencyOption.code !== 'OTHER'
                            ? currentLang === 'mr'
                              ? activeConstituencyOption.shortMr
                              : currentLang === 'hi'
                                ? activeConstituencyOption.shortHi
                                : activeConstituencyOption.shortEn
                            : manualLocationMode
                              ? tr('Custom Location', 'स्वतःचे ठिकाण', 'कस्टम स्थान')
                              : tr('Palghar District · All ACs', 'पालघर जिल्हा · सर्व मतदारसंघ', 'पालघर जिला · सभी क्षेत्र')}
                        </span>
                      </div>

                      {/* 2. Vidhan Sabha / Assembly Constituency Dropdown */}
                      <div data-testid="bjp-vidhan-sabha-section" className="space-y-1.5">
                        <label
                          htmlFor="bjp-constituency"
                          className="block text-xs font-extrabold text-slate-900"
                        >
                          {tr(
                            'Vidhan Sabha / Assembly Constituency',
                            'विधानसभा मतदारसंघ',
                            'विधानसभा निर्वाचन क्षेत्र'
                          )}
                        </label>
                        <select
                          id="bjp-constituency"
                          data-testid="bjp-constituency-select"
                          value={
                            manualConstituencyMode
                              ? 'OTHER'
                              : activeConstituencyOption?.code || ''
                          }
                          onFocus={() => handleFieldFocus('assemblyConstituency')}
                          onChange={(e) => {
                            const nextCode = e.target.value;
                            if (!nextCode) {
                              setManualConstituencyMode(false);
                              setManualLocationMode(false);
                              setDraft((p) => ({
                                ...p,
                                assemblyConstituency: ''
                              }));
                              setFormErrors((er) => ({ ...er, assemblyConstituency: undefined }));
                              return;
                            }
                            if (nextCode === 'OTHER') {
                              setManualConstituencyMode(true);
                              setManualLocationMode(true);
                              setSelectedPlaceId('');
                              setSelectedTownId(MANUAL_LOCATION_VALUE);
                              setLocalityManualMode(true);
                              setLocalitySearch('');
                              setDraft((p) => ({
                                ...p,
                                assemblyConstituency: '',
                                stationTown: '',
                                wardJurisdiction: 'CUSTOM',
                                localityId: null,
                                locality: '',
                                residentialWardId: '',
                                residentialWardNumber: null
                              }));
                              setFormErrors((er) => ({
                                ...er,
                                assemblyConstituency: undefined,
                                residentialWard: undefined
                              }));
                              return;
                            }

                            setManualConstituencyMode(false);
                            setManualLocationMode(false);
                            const opt = findVidhanSabhaOption(nextCode);
                            const currentPlace = selectedPlaceId
                              ? findRegionalStationTown(selectedPlaceId)
                              : null;
                            const keepCurrentPlace =
                              currentPlace && currentPlace.constituencyCode === nextCode;

                            if (!keepCurrentPlace) {
                              setSelectedPlaceId('');
                              setSelectedTownId('');
                              setLocalitySearch('');
                              setLocalityManualMode(false);
                            }

                            setDraft((p) => {
                              const nextJurisdiction = keepCurrentPlace
                                ? currentPlace.jurisdictionId
                                : opt?.defaultJurisdiction || 'VVCMC';
                              const outsideVvcmc = !isVvcmcWardRequired(nextJurisdiction);
                              return {
                                ...p,
                                assemblyConstituency: nextCode,
                                wardJurisdiction: nextJurisdiction,
                                stationTown: keepCurrentPlace ? p.stationTown : '',
                                localityId: keepCurrentPlace ? p.localityId : null,
                                locality: keepCurrentPlace ? p.locality : '',
                                residentialWardId:
                                  !keepCurrentPlace || outsideVvcmc ? '' : p.residentialWardId,
                                residentialWardNumber:
                                  !keepCurrentPlace || outsideVvcmc
                                    ? null
                                    : p.residentialWardNumber
                              };
                            });
                            setFormErrors((er) => ({
                              ...er,
                              assemblyConstituency: undefined,
                              residentialWard: undefined
                            }));
                          }}
                          className="w-full rounded-xl border border-[#DFD1B8] bg-white px-3.5 py-2.5 text-sm font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#EA580C]/35 focus:border-[#EA580C]"
                        >
                          <option value="">
                            {tr(
                              'All Palghar District Vidhan Sabha Constituencies (Auto-select by Place)',
                              'पालघर जिल्ह्यातील सर्व विधानसभा मतदारसंघ (ठिकाणानुसार आपोआप निवड)',
                              'पालघर जिले के सभी विधानसभा क्षेत्र (स्थान के अनुसार स्वतः चयन)'
                            )}
                          </option>
                          {VIDHAN_SABHA_CONSTITUENCIES.map((c) => (
                            <option key={c.code} value={c.code}>
                              {currentLang === 'mr' ? c.mr : currentLang === 'hi' ? c.hi : c.en}
                            </option>
                          ))}
                        </select>
                        <p className="text-[11px] text-slate-600">
                          {tr(
                            'Selecting your constituency filters places below — or click any Place directly to auto-select its Vidhan Sabha.',
                            'मतदारसंघ निवडल्यास खालील ठिकाणे फिल्टर होतील — किंवा खालील ठिकाण निवडल्यास विधानसभा आपोआप निवडली जाईल.',
                            'निर्वाचन क्षेत्र चुनने पर नीचे के स्थान फ़िल्टर होंगे — या सीधे स्थान चुनकर विधानसभा स्वतः चुनें।'
                          )}
                        </p>
                        {formErrors.assemblyConstituency && (
                          <p className="text-xs font-semibold text-red-600">
                            {formErrors.assemblyConstituency}
                          </p>
                        )}
                      </div>

                      {/* 3. Step 4: Station / Town / Place Pill Selector (18 Places + 19th Manual Toggle) */}
                      <div className="space-y-2.5">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <label className="text-xs font-extrabold text-slate-900">
                            {tr(
                              '4. Vidhan Sabha / Constituency · Place * · Shown on Card Front',
                              '४. विधानसभा / मतदारसंघ · ठिकाण * · ओळखपत्राच्या समोर दिसेल',
                              '4. विधानसभा / क्षेत्र · स्थान * · कार्ड के सामने दिखेगा'
                            )}
                          </label>
                          {draft.stationTown && (
                            <span
                              data-testid="selected-place-card-badge"
                              className="inline-flex items-center px-2.5 py-0.5 rounded-md text-[11px] font-mono font-extrabold uppercase tracking-wider bg-[#075A39] text-[#FFFDF8]"
                            >
                              {draft.stationTown}
                            </span>
                          )}
                        </div>

                        <div
                          role="group"
                          aria-label={tr(
                            'Select your Station, Town, or Place',
                            'तुमचे स्थानक, शहर किंवा ठिकाण निवडा',
                            'अपना स्टेशन, शहर या स्थान चुनें'
                          )}
                          data-testid="regional-places-grid"
                          className="flex flex-wrap gap-2"
                        >
                          {visibleRegionalPlaces.map((place) => {
                            const isSelected =
                              !manualLocationMode && selectedPlaceId === place.placeId;
                            const label =
                              currentLang === 'mr'
                                ? place.nameMr
                                : currentLang === 'hi'
                                  ? place.nameHi
                                  : place.nameEn;
                            return (
                              <button
                                key={place.placeId}
                                type="button"
                                data-testid={`place-pill-${place.placeId}`}
                                aria-pressed={isSelected}
                                onFocus={() => handleFieldFocus('stationTown')}
                                onClick={() => {
                                  setSelectedPlaceId(place.placeId);
                                  setSelectedTownId(place.townId);
                                  setManualLocationMode(false);
                                  setManualConstituencyMode(false);
                                  setLocalityManualMode(false);
                                  setLocalitySearch('');
                                  setDraft((p) => ({
                                    ...p,
                                    stationTown: place.cardDisplayLabel,
                                    assemblyConstituency: place.constituencyCode,
                                    wardJurisdiction: place.jurisdictionId,
                                    localityId: null,
                                    locality: '',
                                    pinCode: '',
                                    residentialWardId: '',
                                    residentialWardNumber: null
                                  }));
                                  setFormErrors((er) => ({
                                    ...er,
                                    stationTown: undefined,
                                    assemblyConstituency: undefined,
                                    locality: undefined,
                                    residentialWard: undefined
                                  }));
                                  handleFieldFocus('stationTown');
                                }}
                                className={`px-3 py-1.5 min-h-[36px] rounded-full text-xs font-bold border transition-all cursor-pointer ${
                                  isSelected
                                    ? 'bg-[#EA580C] text-white border-[#C2410C] shadow-xs ring-2 ring-[#EA580C]/25'
                                    : place.jurisdictionId === 'VVCMC'
                                      ? 'bg-white text-slate-800 border-[#E5D3B3] hover:border-[#EA580C] hover:bg-[#FFF6EB]'
                                      : 'bg-[#FAF8F4] text-slate-700 border-slate-300 hover:border-[#075A39] hover:bg-emerald-50/50'
                                }`}
                              >
                                {label}
                              </button>
                            );
                          })}

                          {/* 19th Button: Other / Type Your Location */}
                          <button
                            type="button"
                            data-testid="bjp-toggle-manual-location"
                            aria-pressed={manualLocationMode}
                            onClick={() => {
                              if (manualLocationMode) {
                                setManualLocationMode(false);
                                setManualConstituencyMode(false);
                                setSelectedPlaceId('');
                                setSelectedTownId('');
                                setLocalityManualMode(false);
                                setDraft((p) => ({
                                  ...p,
                                  stationTown: '',
                                  wardJurisdiction: 'VVCMC',
                                  assemblyConstituency: '',
                                  localityId: null,
                                  locality: '',
                                  residentialWardId: '',
                                  residentialWardNumber: null
                                }));
                              } else {
                                setManualLocationMode(true);
                                setSelectedPlaceId('');
                                setSelectedTownId(MANUAL_LOCATION_VALUE);
                                setLocalityManualMode(true);
                                setLocalitySearch('');
                                setDraft((p) => ({
                                  ...p,
                                  stationTown: '',
                                  wardJurisdiction: 'CUSTOM',
                                  localityId: null,
                                  residentialWardId: '',
                                  residentialWardNumber: null
                                }));
                              }
                              setFormErrors((er) => ({
                                ...er,
                                stationTown: undefined,
                                residentialWard: undefined
                              }));
                              handleFieldFocus('stationTown');
                            }}
                            className={`px-3 py-1.5 min-h-[36px] rounded-full text-xs font-extrabold border transition-all cursor-pointer ${
                              manualLocationMode
                                ? 'bg-[#075A39] text-white border-[#05452B] shadow-xs'
                                : 'bg-white text-[#B44300] border-dashed border-[#D99B52] hover:bg-[#FFF6EB]'
                            }`}
                          >
                            {tr(
                              'Other / Type Your Location',
                              'इतर / तुमचे ठिकाण स्वतः लिहा',
                              'अन्य / अपना स्थान स्वयं लिखें'
                            )}
                          </button>
                        </div>

                        {/* Manual Custom Location + Optional Custom Constituency Inputs */}
                        {manualLocationMode && (
                          <div
                            data-testid="manual-location-panel"
                            className="rounded-xl border border-[#F2CE98] bg-white p-3.5 grid grid-cols-1 sm:grid-cols-2 gap-3"
                          >
                            <div className="space-y-1">
                              <div className="flex items-center justify-between gap-2">
                                <label
                                  htmlFor="bjp-station-town-manual"
                                  className="text-xs font-extrabold text-slate-900"
                                >
                                  {tr(
                                    'Town / City / Village *',
                                    'शहर / गाव / स्थानक *',
                                    'शहर / गांव / स्टेशन *'
                                  )}
                                </label>
                                <span className="text-[10px] font-mono text-slate-500">
                                  {(draft.stationTown || '').length}/{FIELD_LIMITS.stationTownMax}
                                </span>
                              </div>
                              <input
                                id="bjp-station-town-manual"
                                data-testid="bjp-station-town-manual-input"
                                type="text"
                                maxLength={FIELD_LIMITS.stationTownMax}
                                value={draft.stationTown || ''}
                                onFocus={() => handleFieldFocus('stationTown')}
                                onChange={(e) => {
                                  const nextVal = e.target.value;
                                  setDraft((p) => ({
                                    ...p,
                                    stationTown: nextVal,
                                    wardJurisdiction: 'CUSTOM'
                                  }));
                                  setFormErrors((er) => ({ ...er, stationTown: undefined }));
                                }}
                                placeholder={tr(
                                  'e.g. Mira Road, Kelve Beach, Bordi, Custom Village...',
                                  'उदा. मीरा रोड, केळवे बीच, बोर्डी, गावाचे नाव...',
                                  'उदा. मीरा रोड, केलवे बीच, बोर्डी, गांव का नाम...'
                                )}
                                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#EA580C]/35 focus:border-[#EA580C]"
                              />
                            </div>

                            <div className="space-y-1">
                              <label
                                htmlFor="bjp-constituency-manual"
                                className="block text-xs font-extrabold text-slate-900"
                              >
                                {tr(
                                  'Custom Vidhan Sabha / Constituency (Optional)',
                                  'विधानसभा मतदारसंघ (ऐच्छिक)',
                                  'विधानसभा निर्वाचन क्षेत्र (वैकल्पिक)'
                                )}
                              </label>
                              <input
                                id="bjp-constituency-manual"
                                data-testid="bjp-constituency-manual-input"
                                type="text"
                                maxLength={FIELD_LIMITS.assemblyConstituencyMax}
                                value={
                                  draft.assemblyConstituency === 'OTHER'
                                    ? ''
                                    : draft.assemblyConstituency || ''
                                }
                                onFocus={() => handleFieldFocus('assemblyConstituency')}
                                onChange={(e) => {
                                  setDraft((p) => ({
                                    ...p,
                                    assemblyConstituency: e.target.value
                                  }));
                                  setFormErrors((er) => ({
                                    ...er,
                                    assemblyConstituency: undefined
                                  }));
                                }}
                                placeholder={tr(
                                  'e.g. 145 – Mira Bhayandar, Bhiwandi Rural...',
                                  'उदा. १४५ – मीरा भाईंदर, भिवंडी ग्रामीण...',
                                  'उदा. 145 – मीरा भाईंदर, भिवंडी ग्रामीण...'
                                )}
                                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#EA580C]/35 focus:border-[#EA580C]"
                              />
                            </div>
                          </div>
                        )}

                        {formErrors.stationTown && (
                          <p className="text-xs font-semibold text-red-600">
                            {formErrors.stationTown}
                          </p>
                        )}
                      </div>

                      {/* 4. Step 5: Locality / Area Picker (Verified Searchable Picker + "My locality isn't listed" Manual Toggle) */}
                      <div className="space-y-2">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <label
                            htmlFor={
                              localityManualMode || manualLocationMode
                                ? 'bjp-locality'
                                : 'bjp-locality-search'
                            }
                            className="text-xs font-extrabold text-slate-900"
                          >
                            {tr('5. Locality / Area *', '५. परिसर / विभाग *', '5. क्षेत्र / परिसर *')}
                          </label>
                          {!manualLocationMode && (
                            <button
                              type="button"
                              data-testid="toggle-locality-manual-btn"
                              onClick={() => {
                                setLocalityManualMode((prev) => {
                                  const next = !prev;
                                  if (next) {
                                    setDraft((p) => ({ ...p, localityId: null }));
                                  } else {
                                    setLocalitySearch('');
                                  }
                                  return next;
                                });
                              }}
                              className="text-[11px] font-extrabold text-[#B44300] hover:text-[#EA580C] underline underline-offset-2 cursor-pointer"
                            >
                              {localityManualMode
                                ? tr(
                                    'Choose from verified localities',
                                    'सत्यापित परिसरातून निवडा',
                                    'सत्यापित क्षेत्रों से चुनें'
                                  )
                                : tr(
                                    "My locality isn't listed",
                                    'माझा परिसर यादीत नाही',
                                    'मेरा क्षेत्र सूची में नहीं है'
                                  )}
                            </button>
                          )}
                        </div>

                        {localityManualMode || manualLocationMode ? (
                          <input
                            id="bjp-locality"
                            data-testid="bjp-locality-manual-input"
                            type="text"
                            maxLength={FIELD_LIMITS.localityMax}
                            value={draft.locality}
                            onFocus={() => handleFieldFocus('locality')}
                            onChange={(e) => {
                              setDraft((p) => ({
                                ...p,
                                locality: e.target.value,
                                localityId: null
                              }));
                              setFormErrors((er) => ({ ...er, locality: undefined }));
                            }}
                            placeholder={tr(
                              'Type your exact locality, road, or village area...',
                              'तुमचा परिसर, रस्ता किंवा गावाचे नाव लिहा...',
                              'अपना क्षेत्र, मार्ग या गांव का नाम लिखें...'
                            )}
                            className="w-full rounded-xl border border-[#DFD1B8] bg-white px-3.5 py-2.5 text-sm font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#EA580C]/35 focus:border-[#EA580C]"
                          />
                        ) : isVvcmcWardRequired(draft.wardJurisdiction) ? (
                          <div className="space-y-2.5">
                            <div className="relative">
                              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                              <input
                                id="bjp-locality-search"
                                data-testid="bjp-locality-search-input"
                                type="text"
                                value={localitySearch}
                                onFocus={() => handleFieldFocus('locality')}
                                onChange={(e) => {
                                  const val = e.target.value;
                                  setLocalitySearch(val);
                                  setDraft((p) => ({
                                    ...p,
                                    locality: val,
                                    localityId: null
                                  }));
                                  setFormErrors((er) => ({ ...er, locality: undefined }));
                                }}
                                placeholder={tr(
                                  'Search locality in English, Marathi, Hindi, alias or PIN (e.g. Oswal Nagari, 401209)...',
                                  'परिसर मराठी, हिंदी, इंग्रजी किंवा पिन कोडने शोधा (उदा. ओसवाल नगरी, 401209)...',
                                  'क्षेत्र हिंदी, मराठी, अंग्रेज़ी या पिन कोड से खोजें (उदा. ओसवाल नगरी, 401209)...'
                                )}
                                className="w-full rounded-xl border border-[#DFD1B8] bg-white pl-9 pr-3.5 py-2.5 text-sm font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#EA580C]/35 focus:border-[#EA580C]"
                              />
                            </div>

                            {contextualLocalities.length > 0 ? (
                              <div
                                data-testid="verified-locality-pills"
                                className="flex flex-wrap gap-1.5 max-h-40 overflow-y-auto p-2 rounded-xl border border-[#EFE3CE] bg-white"
                              >
                                {contextualLocalities.map((loc) => {
                                  const isPicked = draft.localityId === loc.localityId;
                                  const locName =
                                    currentLang === 'mr'
                                      ? loc.nameMr
                                      : currentLang === 'hi'
                                        ? loc.nameHi
                                        : loc.nameEn;
                                  return (
                                    <button
                                      key={loc.localityId}
                                      type="button"
                                      data-testid={`locality-pill-${loc.localityId}`}
                                      onClick={() => {
                                        const matchedRegional = REGIONAL_STATION_TOWNS.find(
                                          (r) => r.townId === loc.townId
                                        );
                                        const autoSelectingPlace = Boolean(
                                          matchedRegional && !selectedPlaceId
                                        );
                                        if (autoSelectingPlace && matchedRegional) {
                                          setSelectedPlaceId(matchedRegional.placeId);
                                          setSelectedTownId(matchedRegional.townId);
                                        }
                                        setLocalitySearch(locName);
                                        setDraft((p) => ({
                                          ...p,
                                          localityId: loc.localityId,
                                          locality: loc.nameEn,
                                          stationTown: autoSelectingPlace && matchedRegional
                                            ? matchedRegional.cardDisplayLabel
                                            : p.stationTown ||
                                              matchedRegional?.cardDisplayLabel ||
                                              p.stationTown,
                                          assemblyConstituency: autoSelectingPlace && matchedRegional
                                            ? matchedRegional.constituencyCode
                                            : p.assemblyConstituency ||
                                              matchedRegional?.constituencyCode ||
                                              p.assemblyConstituency,
                                          wardJurisdiction: 'VVCMC',
                                          pinCode: loc.pinCodes[0] || p.pinCode || '',
                                          residentialWardId:
                                            p.localityId === loc.localityId
                                              ? p.residentialWardId
                                              : '',
                                          residentialWardNumber:
                                            p.localityId === loc.localityId
                                              ? p.residentialWardNumber
                                              : null
                                        }));
                                        setFormErrors((er) => ({
                                          ...er,
                                          locality: undefined,
                                          stationTown: undefined,
                                          assemblyConstituency: undefined
                                        }));
                                      }}
                                      className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-bold border transition-colors cursor-pointer ${
                                        isPicked
                                          ? 'bg-[#075A39] text-white border-[#05452B]'
                                          : 'bg-[#FAF9F5] text-slate-800 border-[#E5D7BF] hover:border-[#EA580C] hover:bg-[#FFF5E8]'
                                      }`}
                                    >
                                      <span>{locName}</span>
                                      {loc.pinCodes[0] && (
                                        <span
                                          className={`font-mono text-[10px] px-1.5 py-0.5 rounded ${
                                            isPicked
                                              ? 'bg-white/20 text-white'
                                              : 'bg-white text-slate-500 border border-slate-200'
                                          }`}
                                        >
                                          {loc.pinCodes[0]}
                                        </span>
                                      )}
                                    </button>
                                  );
                                })}
                              </div>
                            ) : (
                              <p className="text-[11px] font-medium text-slate-600 px-1">
                                {tr(
                                  'No matching verified locality found. Click "My locality isn\'t listed" above to enter manually.',
                                  'जुळणारा परिसर आढळला नाही. स्वतः टाइप करण्यासाठी वरील "माझा परिसर यादीत नाही" वर क्लिक करा.',
                                  'कोई मिलान क्षेत्र नहीं मिला। स्वयं लिखने के लिए ऊपर "मेरा क्षेत्र सूची में नहीं है" पर क्लिक करें।'
                                )}
                              </p>
                            )}
                          </div>
                        ) : (
                          /* Non-VVCMC Palghar District Place: Quick-pick defaultLocalities + direct text input */
                          <div className="space-y-2">
                            <input
                              id="bjp-locality-search"
                              data-testid="bjp-palghar-locality-input"
                              type="text"
                              maxLength={FIELD_LIMITS.localityMax}
                              value={draft.locality}
                              onFocus={() => handleFieldFocus('locality')}
                              onChange={(e) => {
                                setDraft((p) => ({
                                  ...p,
                                  locality: e.target.value,
                                  localityId: null
                                }));
                                setFormErrors((er) => ({ ...er, locality: undefined }));
                              }}
                              placeholder={tr(
                                'Pick a suggested area below or type your locality...',
                                'खालील परिसर निवडा किंवा स्वतः टाइप करा...',
                                'नीचे सुझाया क्षेत्र चुनें या स्वयं लिखें...'
                              )}
                              className="w-full rounded-xl border border-[#DFD1B8] bg-white px-3.5 py-2.5 text-sm font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#EA580C]/35 focus:border-[#EA580C]"
                            />
                            {selectedRegionalPlace &&
                              selectedRegionalPlace.defaultLocalities.length > 0 && (
                                <div className="flex flex-wrap gap-1.5">
                                  {selectedRegionalPlace.defaultLocalities.map((locName) => {
                                    const active = draft.locality === locName;
                                    return (
                                      <button
                                        key={locName}
                                        type="button"
                                        onClick={() => {
                                          setDraft((p) => ({
                                            ...p,
                                            locality: locName,
                                            localityId: null
                                          }));
                                          setFormErrors((er) => ({ ...er, locality: undefined }));
                                        }}
                                        className={`px-2.5 py-1 rounded-lg text-xs font-bold border transition-colors cursor-pointer ${
                                          active
                                            ? 'bg-[#075A39] text-white border-[#05452B]'
                                            : 'bg-white text-slate-700 border-slate-300 hover:border-[#075A39]'
                                        }`}
                                      >
                                        {locName}
                                      </button>
                                    );
                                  })}
                                </div>
                              )}
                          </div>
                        )}

                        {formErrors.locality && (
                          <p className="text-xs font-semibold text-red-600">{formErrors.locality}</p>
                        )}
                      </div>

                      {/* 5. Step 6: Residential Address (with 0/180 counter) + 6-Digit PIN Code Grid */}
                      <div className="grid grid-cols-1 sm:grid-cols-[1fr_150px] gap-3 items-start">
                        <div className="space-y-1.5">
                          <div className="flex items-center justify-between gap-2">
                            <label
                              htmlFor="bjp-address"
                              className="text-xs font-extrabold text-slate-900"
                            >
                              {tr(
                                '6. Residential Address * (Back of Card)',
                                '६. संपूर्ण निवासी पत्ता * (मागील बाजूस)',
                                '6. निवासी पता * (कार्ड के पीछे)'
                              )}
                            </label>
                            <span
                              data-testid="bjp-address-counter"
                              className="text-[11px] font-mono font-semibold text-slate-500"
                            >
                              {draft.address.length}/{FIELD_LIMITS.addressMax}
                            </span>
                          </div>
                          <textarea
                            id="bjp-address"
                            rows={2}
                            maxLength={FIELD_LIMITS.addressMax}
                            value={draft.address}
                            onFocus={() => handleFieldFocus('address')}
                            onChange={(e) => {
                              setDraft((p) => ({ ...p, address: e.target.value }));
                              setFormErrors((er) => ({ ...er, address: undefined }));
                            }}
                            placeholder={tr(
                              'Flat / House No., Building / Society, Road, Landmark',
                              'फ्लॅट / घर क्र., इमारत / सोसायटी, रस्ता, जवळची खूण',
                              'फ्लैट / मकान नं., बिल्डिंग / सोसायटी, मार्ग, लैंडमार्क'
                            )}
                            className="w-full rounded-xl border border-[#DFD1B8] bg-white px-3.5 py-2.5 text-sm font-medium text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#EA580C]/35 focus:border-[#EA580C]"
                          />
                          {formErrors.address && (
                            <p className="text-xs font-semibold text-red-600">
                              {formErrors.address}
                            </p>
                          )}
                        </div>

                        <div className="space-y-1.5">
                          <label
                            htmlFor="bjp-pincode"
                            className="block text-xs font-extrabold text-slate-900"
                          >
                            {tr('PIN Code', 'पिन कोड', 'पिन कोड')}
                          </label>
                          <input
                            id="bjp-pincode"
                            type="text"
                            inputMode="numeric"
                            maxLength={6}
                            value={draft.pinCode || ''}
                            onChange={(e) => {
                              setDraft((p) => ({
                                ...p,
                                pinCode: normalizeIndianPinCode(e.target.value)
                              }));
                              setFormErrors((er) => ({ ...er, pinCode: undefined }));
                            }}
                            placeholder="401209"
                            className="w-full rounded-xl border border-[#DFD1B8] bg-white px-3.5 py-2.5 text-sm font-mono font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#EA580C]/35 focus:border-[#EA580C]"
                          />
                          {formErrors.pinCode && (
                            <p className="text-xs font-semibold text-red-600">
                              {formErrors.pinCode}
                            </p>
                          )}
                        </div>
                      </div>

                      {/* 6. Assisted Municipal Ward Suggestions Panel (VVCMC only, never silently auto-assigns) */}
                      {isVvcmcWardRequired(draft.wardJurisdiction) &&
                        !manualLocationMode &&
                        wardSuggestion && (
                          <div
                            data-testid="ward-suggestions-panel"
                            className="rounded-xl border border-[#E7C992] bg-[#FFF8EB] p-3.5 sm:p-4 space-y-3"
                          >
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <div className="flex items-center gap-2 text-xs font-extrabold text-[#9A3412]">
                                <Sparkles className="w-4 h-4 shrink-0 text-[#EA580C]" />
                                <span>
                                  {tr(
                                    'Suggested Municipal Wards (Please Confirm)',
                                    'सुचवलेले महानगरपालिका प्रभाग (कृपया खात्री करा)',
                                    'सुझाए गए नगर निगम वार्ड (कृपया पुष्टि करें)'
                                  )}
                                </span>
                              </div>
                              {wardSuggestBusy && (
                                <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#B44300]">
                                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                                  <span>
                                    {tr('Verifying...', 'पडताळणी सुरू...', 'सत्यापन जारी...')}
                                  </span>
                                </span>
                              )}
                            </div>

                            <p className="text-xs font-medium text-[#7C4A1D] leading-relaxed">
                              {currentLang === 'mr'
                                ? wardSuggestion.advisoryMr
                                : currentLang === 'hi'
                                  ? wardSuggestion.advisoryHi
                                  : wardSuggestion.advisoryEn}
                            </p>

                            {wardSuggestion.suggestions.length > 0 && (
                              <div className="space-y-2">
                                {wardSuggestion.suggestions.slice(0, 4).map((cand) => {
                                  const isConfirmed =
                                    draft.residentialWardNumber === cand.wardNumber;
                                  const wardTitle =
                                    currentLang === 'mr'
                                      ? cand.wardNameMr
                                      : currentLang === 'hi'
                                        ? cand.wardNameHi
                                        : cand.wardNameEn;
                                  const explanation =
                                    currentLang === 'mr'
                                      ? cand.explanationMr
                                      : currentLang === 'hi'
                                        ? cand.explanationHi
                                        : cand.explanationEn;

                                  return (
                                    <div
                                      key={cand.wardId}
                                      data-testid={`ward-suggestion-card-${cand.wardNumber}`}
                                      data-match-type={cand.matchType}
                                      data-confidence={cand.confidence}
                                      className={`rounded-xl border p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3 transition-colors ${
                                        isConfirmed
                                          ? 'border-[#075A39] bg-emerald-50/70'
                                          : 'border-[#EAD3A8] bg-white'
                                      }`}
                                    >
                                      <div className="min-w-0 space-y-1">
                                        <div className="flex flex-wrap items-center gap-2">
                                          <span className="font-mono text-xs sm:text-sm font-extrabold text-[#171D1A]">
                                            {tr(
                                              `Ward No. ${cand.wardNumber} · VVCMC — ${wardTitle}`,
                                              `प्रभाग क्र. ${cand.wardNumber} · VVCMC — ${wardTitle}`,
                                              `वार्ड क्र. ${cand.wardNumber} · VVCMC — ${wardTitle}`
                                            )}
                                          </span>
                                          <span
                                            className={`inline-flex items-center px-2 py-0.5 rounded text-[10px] font-extrabold uppercase tracking-wider border ${
                                              cand.matchType === 'primary' ||
                                              cand.matchType === 'address_match'
                                                ? 'bg-[#FFF2E0] text-[#B44300] border-[#F2CE98]'
                                                : cand.matchType === 'neighboring'
                                                  ? 'bg-amber-50 text-amber-800 border-amber-200'
                                                  : 'bg-slate-100 text-slate-700 border-slate-200'
                                            }`}
                                          >
                                            {cand.matchType === 'primary'
                                              ? tr('Primary Match', 'प्रमुख जुळणी', 'प्राथमिक मिलान')
                                              : cand.matchType === 'address_match'
                                                ? tr('Address Match', 'पत्ता जुळणी', 'पता मिलान')
                                                : cand.matchType === 'neighboring'
                                                  ? tr('Neighboring', 'लगतचा प्रभाग', 'निकटवर्ती')
                                                  : tr('PIN Match', 'पिन जुळणी', 'पिन मिलान')}
                                          </span>
                                        </div>
                                          <p className="text-[11px] text-slate-600 leading-snug">
                                            {explanation}
                                          </p>
                                          {(cand.prabhagSamiti || cand.seatCount || cand.assemblyConstituency) && (
                                            <p className="text-[10.5px] font-semibold text-[#7C4A1D]">
                                              {[
                                                cand.prabhagSamiti
                                                  ? tr(
                                                      `Samiti ${cand.prabhagSamiti}`,
                                                      `समिती ${cand.prabhagSamiti}`,
                                                      `समिति ${cand.prabhagSamiti}`
                                                    )
                                                  : '',
                                                cand.seatCount
                                                  ? tr(
                                                      `${cand.seatCount} Seats (${cand.seatLabels?.join(', ') || ''})`,
                                                      `${cand.seatCount} जागा (${cand.seatLabels?.join(', ') || ''})`,
                                                      `${cand.seatCount} सीटें (${cand.seatLabels?.join(', ') || ''})`
                                                    )
                                                  : '',
                                                cand.assemblyConstituency || ''
                                              ]
                                                .filter(Boolean)
                                                .join(' · ')}
                                            </p>
                                          )}
                                        </div>

                                      <button
                                        type="button"
                                        data-testid={`confirm-ward-btn-${cand.wardNumber}`}
                                        onClick={() => handleSelectSuggestedWard(cand)}
                                        className={`inline-flex items-center justify-center gap-1.5 px-3.5 py-2 min-h-[38px] rounded-lg text-xs font-extrabold cursor-pointer shrink-0 transition-colors ${
                                          isConfirmed
                                            ? 'bg-[#075A39] text-white shadow-xs'
                                            : 'bg-[#EA580C] hover:bg-[#C2410C] text-white shadow-xs'
                                        }`}
                                      >
                                        {isConfirmed ? (
                                          <>
                                            <Check className="w-3.5 h-3.5 shrink-0" />
                                            <span>
                                              {tr('Confirmed', 'निश्चित केले', 'पुष्टीकृत')}
                                            </span>
                                          </>
                                        ) : (
                                          <span>
                                            {tr(
                                              'Confirm This Ward',
                                              'हा प्रभाग निश्चित करा',
                                              'इस वार्ड की पुष्टि करें'
                                            )}
                                          </span>
                                        )}
                                      </button>
                                    </div>
                                  );
                                })}
                              </div>
                            )}
                          </div>
                        )}

                      {/* 7. Step 7: Official Municipal Ward Confirmation Dropdown (Required for VVCMC, Optional outside) */}
                      <div className="space-y-2 pt-1">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <label
                            htmlFor="bjp-ward"
                            className="text-xs font-extrabold text-slate-900"
                          >
                            {isVvcmcWardRequired(draft.wardJurisdiction) && !manualLocationMode
                              ? tr(
                                  '7. Your Municipal Ward (Required) · Back of Card',
                                  '७. तुमचा महानगरपालिका प्रभाग (आवश्यक) · मागील बाजूस',
                                  '7. आपका नगर निगम वार्ड (आवश्यक) · कार्ड के पीछे'
                                )
                              : tr(
                                  '7. Your Municipal Ward (Optional — Outside VVCMC)',
                                  '७. महानगरपालिका प्रभाग (ऐच्छिक — VVCMC बाहेरील)',
                                  '7. नगर निगम वार्ड (वैकल्पिक — VVCMC के बाहर)'
                                )}
                          </label>

                          {isVvcmcWardRequired(draft.wardJurisdiction) &&
                            !manualLocationMode &&
                            draft.residentialWardNumber && (
                              <span
                                data-testid="confirmed-ward-badge"
                                className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-mono font-extrabold bg-emerald-50 text-[#075A39] border border-emerald-200"
                              >
                                <Check className="w-3 h-3 shrink-0" />
                                <span>
                                  {tr(
                                    `Ward No. ${draft.residentialWardNumber} · VVCMC`,
                                    `प्रभाग क्र. ${draft.residentialWardNumber} · VVCMC`,
                                    `वार्ड क्र. ${draft.residentialWardNumber} · VVCMC`
                                  )}
                                </span>
                              </span>
                            )}
                        </div>

                        {!isVvcmcWardRequired(draft.wardJurisdiction) || manualLocationMode ? (
                          <div
                            data-testid="bjp-palghar-ward-notice"
                            className="rounded-xl border border-emerald-200 bg-emerald-50/70 px-3.5 py-2.5 text-xs font-semibold text-[#075A39]"
                          >
                            {tr(
                              'This location is outside Vasai–Virar City Municipal Corporation (VVCMC). Municipal Ward confirmation is optional — your Place and Vidhan Sabha Constituency are saved directly.',
                              'हे ठिकाण वसई-विरार शहर महानगरपालिकेच्या (VVCMC) बाहेरील आहे. महानगरपालिका प्रभाग ऐच्छिक आहे — तुमचे ठिकाण आणि विधानसभा मतदारसंघ थेट जतन होतील.',
                              'यह स्थान वसई-विरार शहर महानगरपालिका (VVCMC) के बाहर है। नगर निगम वार्ड वैकल्पिक है — आपका स्थान और विधानसभा निर्वाचन क्षेत्र सीधे सहेजे जाएंगे।'
                            )}
                          </div>
                        ) : (
                          <>
                            <select
                              id="bjp-ward"
                              data-testid="bjp-ward-select"
                              value={draft.residentialWardNumber ?? ''}
                              onFocus={() => handleFieldFocus('ward')}
                              onChange={(e) => {
                                const num = Number(e.target.value);
                                if (!num) {
                                  setDraft((p) => ({
                                    ...p,
                                    residentialWardId: '',
                                    residentialWardNumber: null
                                  }));
                                  return;
                                }
                                const matched = jurisdictionWards.find((w) => w.wardNumber === num);
                                const inferredAc = matched?.assemblyConstituency
                                  ? findVidhanSabhaOption(matched.assemblyConstituency)?.code
                                  : undefined;
                                setDraft((p) => ({
                                  ...p,
                                  wardJurisdiction: 'VVCMC',
                                  assemblyConstituency:
                                    p.assemblyConstituency || inferredAc || p.assemblyConstituency,
                                  residentialWardId:
                                    matched?.wardId ||
                                    `VVCMC-W${String(num).padStart(2, '0')}`,
                                  residentialWardNumber: num
                                }));
                                setFormErrors((er) => ({
                                  ...er,
                                  assemblyConstituency: undefined,
                                  residentialWard: undefined
                                }));
                              }}
                              className="w-full rounded-xl border border-[#DFD1B8] bg-white px-3.5 py-2.5 text-sm font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#EA580C]/35 focus:border-[#EA580C]"
                            >
                              <option value="">
                                {tr(
                                  '-- Select & Confirm Your Official VVCMC Ward (1–29) --',
                                  '-- तुमचा अधिकृत VVCMC प्रभाग निवडा (१–२९) --',
                                  '-- अपना आधिकारिक VVCMC वार्ड चुनें (1–29) --'
                                )}
                              </option>
                              {jurisdictionWards.map((w) => {
                                const prof = getWardGeoProfileByNumber(w.wardNumber);
                                const samitiTag = w.prabhagSamiti || prof?.prabhagSamiti || '';
                                const seatsTag = w.seatCount || prof?.seatCount || (w.wardNumber === 29 ? 3 : 4);
                                return (
                                  <option key={w.wardId} value={w.wardNumber}>
                                    {tr(
                                      `Ward No. ${w.wardNumber} · VVCMC — ${w.wardNameEn}${samitiTag ? ` (Samiti ${samitiTag} · ${seatsTag} Seats)` : ''}`,
                                      `प्रभाग क्र. ${w.wardNumber} · VVCMC — ${w.wardNameMr}${samitiTag ? ` (समिती ${samitiTag} · ${seatsTag} जागा)` : ''}`,
                                      `वार्ड क्र. ${w.wardNumber} · VVCMC — ${w.wardNameHi}${samitiTag ? ` (समिति ${samitiTag} · ${seatsTag} सीटें)` : ''}`
                                    )}
                                  </option>
                                );
                              })}
                            </select>

                            {selectedVvcmcWardProfile && (
                              <div
                                data-testid="selected-prabhag-details"
                                className="rounded-xl border border-[#E7C992] bg-[#FFFDF8] p-3 space-y-2 text-[11.5px]"
                              >
                                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#EFE3CE] pb-1.5">
                                  <span className="font-extrabold text-[#15243A]">
                                    {currentLang === 'mr'
                                      ? selectedVvcmcWardProfile.prabhagSamitiName.mr
                                      : currentLang === 'hi'
                                        ? selectedVvcmcWardProfile.prabhagSamitiName.hi
                                        : selectedVvcmcWardProfile.prabhagSamitiName.en}
                                  </span>
                                  <span className="font-mono font-bold text-[#9A3412]">
                                    {tr(
                                      `${selectedVvcmcWardProfile.seatCount} Seats (${selectedVvcmcWardProfile.seatLabels.join(', ')})`,
                                      `${selectedVvcmcWardProfile.seatCount} जागा (${selectedVvcmcWardProfile.seatLabels.join(', ')})`,
                                      `${selectedVvcmcWardProfile.seatCount} सीटें (${selectedVvcmcWardProfile.seatLabels.join(', ')})`
                                    )}
                                  </span>
                                </div>
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-slate-700">
                                  <p>
                                    <span className="font-bold text-slate-900">
                                      {tr('Vidhan Sabha:', 'विधानसभा:', 'विधानसभा:')}{' '}
                                    </span>
                                    {currentLang === 'mr'
                                      ? selectedVvcmcWardProfile.constituencyLabel.mr
                                      : currentLang === 'hi'
                                        ? selectedVvcmcWardProfile.constituencyLabel.hi
                                        : selectedVvcmcWardProfile.constituencyLabel.en}
                                  </p>
                                  <p>
                                    <span className="font-bold text-slate-900">
                                      {tr('PIN Codes:', 'पिन कोड:', 'पिन कोड:')}{' '}
                                    </span>
                                    <span className="font-mono font-semibold">
                                      {selectedVvcmcWardProfile.pinCodes.join(', ')}
                                    </span>
                                  </p>
                                </div>
                                {selectedWardBjpCorporators.length > 0 && (
                                  <div className="pt-1 border-t border-[#EFE3CE]">
                                    <p className="font-bold text-[#075A39] mb-1">
                                      {tr(
                                        `BJP Elected Corporators in Prabhag ${selectedVvcmcWardProfile.wardNumber} (${selectedWardBjpCorporators.length}/${selectedVvcmcWardProfile.seatCount} Seats):`,
                                        `प्रभाग ${selectedVvcmcWardProfile.wardNumber} मधील भाजप नगरसेवक (${selectedWardBjpCorporators.length}/${selectedVvcmcWardProfile.seatCount} जागा):`,
                                        `प्रभाग ${selectedVvcmcWardProfile.wardNumber} में भाजपा नगरसेवक (${selectedWardBjpCorporators.length}/${selectedVvcmcWardProfile.seatCount} सीटें):`
                                      )}
                                    </p>
                                    <p className="text-[11px] text-slate-700 leading-relaxed">
                                      {selectedWardBjpCorporators
                                        .map((c) => {
                                          const cname =
                                            currentLang === 'mr'
                                              ? c.localizedName.mr
                                              : currentLang === 'hi'
                                                ? c.localizedName.hi
                                                : c.name;
                                          return `${c.seat}: ${cname}`;
                                        })
                                        .join(' · ')}
                                    </p>
                                  </div>
                                )}
                              </div>
                            )}

                            <p className="text-[11px] text-slate-500">
                              {tr(
                                'Your residential ward is always based on your home address — independent of any referral code.',
                                'तुमचा निवासी प्रभाग नेहमी तुमच्या पत्त्यानुसार असतो — संदर्भ कोडपासून स्वतंत्र.',
                                'आपका निवासी वार्ड हमेशा आपके पते के अनुसार होता है — किसी भी संदर्भ कोड से स्वतंत्र।'
                              )}
                            </p>
                            {formErrors.residentialWard && (
                              <p className="text-xs font-semibold text-red-600">
                                {formErrors.residentialWard}
                              </p>
                            )}
                          </>
                        )}
                      </div>
                    </div>

                    {/* 11. Referral Code (Optional) */}
                    <div className="rounded-2xl border border-slate-200 bg-[#FAF9F5] p-4 space-y-3">
                      <label
                        htmlFor="bjp-referral-code"
                        className="block text-xs font-extrabold text-slate-800"
                      >
                        {tr(
                          '11. Referral / Representative Code (Optional)',
                          '११. संदर्भ / प्रतिनिधी कोड (ऐच्छिक)',
                          '11. संदर्भ / प्रतिनिधि कोड (वैकल्पिक)'
                        )}
                      </label>
                      <div className="flex flex-col sm:flex-row gap-2">
                        <input
                          id="bjp-referral-code"
                          type="text"
                          value={draft.referralCode || ''}
                          onChange={(e) => {
                            setDraft((p) => ({
                              ...p,
                              referralCode: e.target.value,
                              referralConfirmed: false
                            }));
                            setReferralResult(null);
                            setFormErrors((er) => ({ ...er, referralCode: undefined }));
                          }}
                          placeholder="BJPVV-XXXXX"
                          className="flex-1 rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-mono uppercase font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#FF6B00]/40 focus:border-[#FF6B00]"
                        />
                        <button
                          type="button"
                          disabled={referralBusy || !(draft.referralCode || '').trim()}
                          onClick={() => void handleValidateReferral()}
                          className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 min-h-[42px] rounded-xl border border-[#B44300] bg-white hover:bg-orange-50 disabled:opacity-50 text-[#B44300] text-xs font-extrabold cursor-pointer shrink-0"
                        >
                          {referralBusy ? (
                            <Loader2 className="w-4 h-4 animate-spin" />
                          ) : (
                            <ShieldCheck className="w-4 h-4" />
                          )}
                          <span>{tr('Verify Code', 'कोड तपासा', 'कोड सत्यापित करें')}</span>
                        </button>
                      </div>

                      {referralResult && (
                        <div
                          className={`rounded-xl p-3 text-xs font-semibold space-y-2 ${
                            referralResult.valid
                              ? 'bg-emerald-50 border border-emerald-200 text-[#075A39]'
                              : 'bg-red-50 border border-red-200 text-red-700'
                          }`}
                        >
                          <p>
                            {currentLang === 'mr'
                              ? referralResult.messageMr
                              : currentLang === 'hi'
                                ? referralResult.messageHi
                                : referralResult.messageEn}
                          </p>
                          {referralResult.valid && (
                            <label className="flex items-start gap-2 cursor-pointer text-slate-800">
                              <input
                                type="checkbox"
                                checked={Boolean(draft.referralConfirmed)}
                                onChange={(e) =>
                                  setDraft((p) => ({
                                    ...p,
                                    referralConfirmed: e.target.checked
                                  }))
                                }
                                className="mt-0.5 rounded accent-[#075A39]"
                              />
                              <span>
                                {tr(
                                  `Confirm linking referral code ${referralResult.normalizedCode} to this enrolment.`,
                                  `संदर्भ कोड ${referralResult.normalizedCode} या नोंदणीशी जोडण्यास संमती.`,
                                  `इस नामांकन के साथ संदर्भ कोड ${referralResult.normalizedCode} जोड़ने की पुष्टि करें।`
                                )}
                              </span>
                            </label>
                          )}
                        </div>
                      )}

                      {formErrors.referralCode && (
                        <p className="text-xs font-semibold text-red-600">
                          {formErrors.referralCode}
                        </p>
                      )}
                    </div>

                    {/* 12 & 13: Required Private Profile Fields (Gender & Mother Tongue) */}
                    <div className="rounded-2xl border border-slate-200 bg-white p-4 space-y-4">
                      <div>
                        <p className="text-xs font-extrabold text-slate-800">
                          {tr(
                            'Community Profile * (Required · Private — Never Printed on Card or QR)',
                            'समुदाय माहिती * (आवश्यक · गोपनीय — ओळखपत्रावर किंवा QR वर छापली जात नाही)',
                            'सामुदायिक विवरण * (आवश्यक · निजी — कार्ड या QR पर कभी नहीं छपता)'
                          )}
                        </p>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        {/* 12. Gender (Required) */}
                        <div className="space-y-2">
                          <label
                            htmlFor="bjp-gender"
                            className="block text-xs font-bold text-slate-800"
                          >
                            {tr('12. Gender *', '१२. लिंग *', '12. लिंग *')}
                          </label>
                          <select
                            id="bjp-gender"
                            data-testid="membership-gender-select"
                            required
                            aria-required="true"
                            aria-invalid={Boolean(formErrors.gender)}
                            value={draft.gender || ''}
                            onChange={(e) => {
                              const nextVal = e.target.value as GenderCode | '';
                              setDraft((p) => ({
                                ...p,
                                gender: nextVal,
                                genderSelfDescribe:
                                  nextVal === 'self_describe' ? p.genderSelfDescribe : ''
                              }));
                              if (formErrors.gender || formErrors.genderSelfDescribe) {
                                setFormErrors((prev) => ({
                                  ...prev,
                                  gender: undefined,
                                  genderSelfDescribe: undefined
                                }));
                              }
                            }}
                            className={`w-full rounded-xl border bg-white px-3.5 py-2.5 text-sm font-medium text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#FF6B00]/40 focus:border-[#FF6B00] ${
                              formErrors.gender ? 'border-red-500 ring-1 ring-red-400/40' : 'border-slate-300'
                            }`}
                          >
                            <option value="">
                              {tr('-- Select Gender --', '-- लिंग निवडा --', '-- लिंग चुनें --')}
                            </option>
                            {GENDER_OPTIONS.map((opt) => (
                              <option key={opt.value} value={opt.value}>
                                {opt[currentLang]}
                              </option>
                            ))}
                          </select>

                          {formErrors.gender && (
                            <p
                              data-testid="membership-gender-error"
                              className="text-xs font-semibold text-red-600"
                            >
                              {formErrors.gender}
                            </p>
                          )}

                          {draft.gender === 'self_describe' && (
                            <div className="space-y-1">
                              <input
                                type="text"
                                required
                                aria-required="true"
                                maxLength={FIELD_LIMITS.selfDescribeMax}
                                value={draft.genderSelfDescribe || ''}
                                onChange={(e) => {
                                  setDraft((p) => ({ ...p, genderSelfDescribe: e.target.value }));
                                  if (formErrors.genderSelfDescribe) {
                                    setFormErrors((prev) => ({
                                      ...prev,
                                      genderSelfDescribe: undefined
                                    }));
                                  }
                                }}
                                placeholder={tr(
                                  'Self-describe * (max 60 chars)',
                                  'स्वतः नमूद करा * (कमाल ६० अक्षरे)',
                                  'स्वयं बताएं * (अधिकतम 60 अक्षर)'
                                )}
                                className={`w-full rounded-xl border bg-white px-3 py-2 text-xs font-medium text-slate-900 ${
                                  formErrors.genderSelfDescribe ? 'border-red-500' : 'border-slate-300'
                                }`}
                              />
                              {formErrors.genderSelfDescribe && (
                                <p className="text-xs font-semibold text-red-600">
                                  {formErrors.genderSelfDescribe}
                                </p>
                              )}
                            </div>
                          )}
                        </div>

                        {/* 13. Mother Tongue (Required) */}
                        <div className="space-y-2">
                          <label
                            htmlFor="bjp-mother-tongue"
                            className="block text-xs font-bold text-slate-800"
                          >
                            {tr('13. Mother Tongue *', '१३. मातृभाषा *', '13. मातृभाषा *')}
                          </label>
                          <select
                            id="bjp-mother-tongue"
                            data-testid="membership-mother-tongue-select"
                            required
                            aria-required="true"
                            aria-invalid={Boolean(formErrors.motherTongue)}
                            value={draft.motherTongue || ''}
                            onChange={(e) => {
                              const nextVal = e.target.value as MotherTongueCode | '';
                              setDraft((p) => ({
                                ...p,
                                motherTongue: nextVal,
                                motherTongueOther:
                                  nextVal === 'other' ? p.motherTongueOther : ''
                              }));
                              if (formErrors.motherTongue || formErrors.motherTongueOther) {
                                setFormErrors((prev) => ({
                                  ...prev,
                                  motherTongue: undefined,
                                  motherTongueOther: undefined
                                }));
                              }
                            }}
                            className={`w-full rounded-xl border bg-white px-3.5 py-2.5 text-sm font-medium text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#FF6B00]/40 focus:border-[#FF6B00] ${
                              formErrors.motherTongue
                                ? 'border-red-500 ring-1 ring-red-400/40'
                                : 'border-slate-300'
                            }`}
                          >
                            <option value="">
                              {tr(
                                '-- Select Mother Tongue --',
                                '-- मातृभाषा निवडा --',
                                '-- मातृभाषा चुनें --'
                              )}
                            </option>
                            {MOTHER_TONGUE_OPTIONS.map((opt) => (
                              <option key={opt.value} value={opt.value}>
                                {opt[currentLang]}
                              </option>
                            ))}
                          </select>

                          {formErrors.motherTongue && (
                            <p
                              data-testid="membership-mother-tongue-error"
                              className="text-xs font-semibold text-red-600"
                            >
                              {formErrors.motherTongue}
                            </p>
                          )}

                          {draft.motherTongue === 'other' && (
                            <div className="space-y-1">
                              <input
                                type="text"
                                required
                                aria-required="true"
                                maxLength={FIELD_LIMITS.motherTongueOtherMax}
                                value={draft.motherTongueOther || ''}
                                onChange={(e) => {
                                  setDraft((p) => ({ ...p, motherTongueOther: e.target.value }));
                                  if (formErrors.motherTongueOther) {
                                    setFormErrors((prev) => ({
                                      ...prev,
                                      motherTongueOther: undefined
                                    }));
                                  }
                                }}
                                placeholder={tr(
                                  'Specify mother tongue * (max 60 chars)',
                                  'मातृभाषा नमूद करा * (कमाल ६० अक्षरे)',
                                  'मातृभाषा लिखें * (अधिकतम 60 अक्षर)'
                                )}
                                className={`w-full rounded-xl border bg-white px-3 py-2 text-xs font-medium text-slate-900 ${
                                  formErrors.motherTongueOther ? 'border-red-500' : 'border-slate-300'
                                }`}
                              />
                              {formErrors.motherTongueOther && (
                                <p className="text-xs font-semibold text-red-600">
                                  {formErrors.motherTongueOther}
                                </p>
                              )}
                            </div>
                          )}
                        </div>
                      </div>

                      {/* 13A. Registered Voter Status (Optional · Private) */}
                      <div className="space-y-2 pt-2 border-t border-slate-200/70" data-testid="membership-voter-section">
                        <span className="block text-xs font-bold text-slate-800">
                          {tr(
                            '13A. Registered Voter Status (Optional · Private)',
                            '१३अ. नोंदणीकृत मतदार स्थिती (ऐच्छिक · गोपनीय)',
                            '13A. पंजीकृत मतदाता स्थिति (वैकल्पिक · गोपनीय)'
                          )}
                        </span>
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                          {VOTER_STATUS_OPTIONS.map((opt) => {
                            const mappedVal =
                              opt.value === 'yes' ? true : opt.value === 'no' ? false : null;
                            const isSelected =
                              opt.value === 'yes'
                                ? draft.isVoter === true
                                : opt.value === 'no'
                                  ? draft.isVoter === false
                                  : draft.isVoter === null || draft.isVoter === undefined;
                            return (
                              <button
                                key={opt.value}
                                type="button"
                                data-testid={`membership-voter-${opt.value}`}
                                onClick={() => setDraft((p) => ({ ...p, isVoter: mappedVal }))}
                                className={`min-h-[40px] px-3 py-2 rounded-xl border text-xs font-bold text-center transition-colors cursor-pointer ${
                                  isSelected
                                    ? 'bg-[#073997] border-[#073997] text-white shadow-xs'
                                    : 'bg-white border-slate-300 text-slate-700 hover:border-[#073997]'
                                }`}
                              >
                                {opt[currentLang]}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    </div>

                    {/* 14. Card Language */}
                    <div className="space-y-2">
                      <span className="block text-xs font-extrabold text-slate-800">
                        {tr('14. Card Language *', '१४. ओळखपत्राची भाषा *', '14. कार्ड की भाषा *')}
                      </span>
                      <div className="grid grid-cols-3 gap-2 notranslate" translate="no">
                        {(
                          [
                            { code: 'mr', label: 'मराठी (Marathi)' },
                            { code: 'en', label: 'English' },
                            { code: 'hi', label: 'हिन्दी (Hindi)' }
                          ] as const
                        ).map((item) => (
                          <button
                            key={item.code}
                            type="button"
                            translate="no"
                            onClick={() =>
                              setDraft((p) => ({ ...p, cardLanguage: item.code }))
                            }
                            className={`notranslate px-3 py-2.5 min-h-[42px] rounded-xl text-xs font-extrabold border transition-colors cursor-pointer ${
                              draft.cardLanguage === item.code
                                ? 'bg-[#B44300] text-white border-[#B44300]'
                                : 'bg-white text-slate-700 border-slate-300 hover:border-[#FF6B00]'
                            }`}
                          >
                            {item.label}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* 15. Two Required Consent Checkboxes */}
                    <div className="rounded-2xl border border-[#F4D391] bg-[#FAF9F5] p-4 space-y-3">
                      <span className="block text-xs font-extrabold text-slate-900">
                        {tr(
                          '15. Voluntary Membership & QR Verification Consent *',
                          '१५. ऐच्छिक सदस्यत्व व QR पडताळणी संमती *',
                          '15. स्वैच्छिक सदस्यता एवं QR सत्यापन सहमति *'
                        )}
                      </span>

                      <label className="flex items-start gap-2.5 text-xs text-slate-700 cursor-pointer leading-relaxed">
                        <input
                          type="checkbox"
                          checked={draft.consentVoluntary}
                          onChange={(e) => {
                            setDraft((p) => ({ ...p, consentVoluntary: e.target.checked }));
                            setFormErrors((er) => ({ ...er, consentVoluntary: undefined }));
                          }}
                          className="mt-0.5 w-4 h-4 rounded accent-[#FF6B00] shrink-0"
                        />
                        <span>
                          {tr(
                            'I voluntarily join the BJP Vasai-Virar District local organisational membership structure (Palghar District) and confirm the details entered are accurate.',
                            'मी स्वखुशीने भाजप वसई-विरार जिल्हा स्थानिक संघटनेचे सदस्यत्व स्वीकारत आहे आणि दिलेली माहिती अचूक आहे.',
                            'मैं स्वेच्छा से भाजपा वसई-विरार जिला स्थानीय संगठन की सदस्यता ले रहा/रही हूँ और दर्ज विवरण सही हैं।'
                          )}
                        </span>
                      </label>
                      {formErrors.consentVoluntary && (
                        <p className="text-xs font-semibold text-red-600 pl-6">
                          {formErrors.consentVoluntary}
                        </p>
                      )}

                      <label className="flex items-start gap-2.5 text-xs text-slate-700 cursor-pointer leading-relaxed">
                        <input
                          type="checkbox"
                          checked={draft.consentPublicCard}
                          onChange={(e) => {
                            setDraft((p) => ({ ...p, consentPublicCard: e.target.checked }));
                            setFormErrors((er) => ({ ...er, consentPublicCard: undefined }));
                          }}
                          className="mt-0.5 w-4 h-4 rounded accent-[#075A39] shrink-0"
                        />
                        <span>
                          {tr(
                            'I consent to displaying only my public front-of-card details (photo, name, station/town, membership number) when my card QR code is scanned. Mobile number, DOB, residential address, gender, and mother tongue remain protected.',
                            'ओळखपत्राचा QR कोड स्कॅन केल्यास फक्त पुढील बाजूची सार्वजनिक माहिती (छायाचित्र, नाव, शहर, सदस्य क्रमांक) दाखवण्यास माझी संमती आहे. मोबाईल, जन्मतारीख, पत्ता व वैयक्तिक माहिती सुरक्षित राहील.',
                            'मैं सहमत हूँ कि QR कोड स्कैन करने पर केवल सामने का सार्वजनिक विवरण (फ़ोटो, नाम, शहर, सदस्यता क्रमांक) दिखाई देगा। मोबाइल, जन्म तिथि, पता और निजी विवरण सुरक्षित रहेंगे।'
                          )}
                        </span>
                      </label>
                      {formErrors.consentPublicCard && (
                        <p className="text-xs font-semibold text-red-600 pl-6">
                          {formErrors.consentPublicCard}
                        </p>
                      )}
                    </div>

                    {/* Submit CTA — High-Contrast Saffron (#F28B32) + Deep Charcoal Ink (#171D1A) */}
                    <button
                      type="submit"
                      disabled={submitBusy}
                      className="w-full bjp-btn-primary !py-4 !rounded-xl !text-sm sm:!text-base disabled:opacity-60"
                    >
                      {submitBusy ? (
                        <>
                          <Loader2 className="w-5 h-5 animate-spin" />
                          <span>
                            {tr(
                              'Generating Membership Card...',
                              'ओळखपत्र तयार होत आहे...',
                              'सदस्यता कार्ड बन रहा है...'
                            )}
                          </span>
                        </>
                      ) : (
                        <>
                          <IdCard className="w-5 h-5" />
                          <span>
                            {tr(
                              'Generate BJP Vasai-Virar Membership Card',
                              'भाजप वसई-विरार सदस्यत्व ओळखपत्र तयार करा',
                              'भाजपा वसई-विरार सदस्यता कार्ड बनाएं'
                            )}
                          </span>
                        </>
                      )}
                    </button>
                    </form>
                  </div>

                  {/* RIGHT (45%): STICKY LIVE FRONT & BACK CARD PREVIEW (Desktop — stops at bottom of form) */}
                  <div
                    data-testid="desktop-sticky-live-card-dock"
                    data-active-side={previewSide}
                    className="hidden lg:block lg:sticky lg:top-24 space-y-4"
                  >
                    <div className="bjp-glass-panel rounded-2xl p-5 space-y-4">
                      <div className="flex items-center justify-between gap-2">
                        <div>
                          <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#B8570E]">
                            {tr('Live Card Preview · Application Draft', 'थेट ओळखपत्र प्रिव्ह्यू · अर्ज मसुदा', 'लाइव कार्ड प्रीव्यू · आवेदन ड्राफ्ट')}
                          </p>
                          <p className="text-xs text-[#4D5752] mt-0.5">
                            {tr(
                              'Updates live as you type. Draft stays on your device until you submit.',
                              'टाइप करताच थेट अद्ययावत होते. सबमिट करेपर्यंत मसुदा तुमच्या डिव्हाइसवर राहतो.',
                              'टाइप करते ही अपडेट होता है। सबमिट करने तक ड्राफ्ट आपके डिवाइस पर रहता है।'
                            )}
                          </p>
                        </div>

                        <div className="inline-flex rounded-lg border border-[#D8CFC0] bg-white p-1 shrink-0">
                          <button
                            type="button"
                            onClick={() => {
                              setPreviewSide('front');
                              setPreviewManualOverride(true);
                            }}
                            className={`px-3 py-1.5 rounded-md text-xs font-bold cursor-pointer transition-colors ${
                              previewSide === 'front'
                                ? 'bg-[#F28B32] text-[#171D1A]'
                                : 'text-[#4D5752] hover:text-[#171D1A]'
                            }`}
                          >
                            {tr('Front (4)', 'पुढील (४)', 'सामने (4)')}
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setPreviewSide('back');
                              setPreviewManualOverride(true);
                            }}
                            className={`px-3 py-1.5 rounded-md text-xs font-bold cursor-pointer transition-colors ${
                              previewSide === 'back'
                                ? 'bg-[#174F3B] text-[#FAF8F3]'
                                : 'text-[#4D5752] hover:text-[#171D1A]'
                            }`}
                          >
                            {tr('Back (3)', 'मागील (३)', 'पीछे (3)')}
                          </button>
                        </div>
                      </div>

                      <div className="rounded-xl overflow-hidden shadow-[0_14px_34px_rgba(23,29,26,0.12)]">
                        <MembershipCardPreview
                          model={livePreviewModel}
                          activeSide={previewSide}
                          focusedField={activeFocusField}
                          isFormFocused={isFormFocused || Boolean(exportBusy) || showScanner}
                          prefersReducedMotion={prefersReducedMotion}
                        />
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-2 pt-2 text-[11px] font-semibold text-[#4D5752] border-t border-[#E6DFD3]">
                        <span className="font-mono">
                          ISO CR80 · {CARD_WIDTH_MM.toFixed(2)} × {CARD_HEIGHT_MM.toFixed(2)} mm
                        </span>
                        <span className="text-[#174F3B]">
                          {tr('600 DPI Print Ready', '६०० DPI प्रिंट-रेडी', '600 DPI प्रिंट-रेडी')}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* =========================================================
              PART C: TAB 2 — SCAN & VERIFY MEMBERSHIP CARD (HIGHLIGHTED SPOTLIGHT)
             ========================================================= */}
          {activeTab === 'lookup' && (
            <div className="p-4 sm:p-6 lg:p-8 space-y-6">
              {/* Highlighted Animated Spotlight Header for Scan & Find Card */}
              <div
                data-testid="scan-card-spotlight-banner"
                className="bjp-scan-section-spotlight relative overflow-hidden rounded-2xl border border-[#F2C38B] bg-gradient-to-r from-[#FFF7EC] via-[#FFFDF9] to-[#EDF7F2] p-4 sm:p-5"
              >
                {/* Animated subtle saffron-emerald sheen sweep */}
                <span
                  aria-hidden="true"
                  className="bjp-scan-tab-sheen pointer-events-none absolute inset-y-0 -left-1/3 w-1/2 opacity-60"
                />
                <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="flex items-start sm:items-center gap-3.5 min-w-0">
                    {/* Animated Scanner Emblem */}
                    <div className="relative w-12 h-12 rounded-2xl bg-gradient-to-br from-[#FF9933] via-[#E87722] to-[#C2410C] text-white flex items-center justify-center shadow-[0_10px_24px_-6px_rgba(232,119,34,0.55)] shrink-0 overflow-hidden">
                      <ScanLine className="w-6 h-6 relative z-10" aria-hidden="true" />
                      <span
                        aria-hidden="true"
                        className="bjp-scan-beam-line absolute inset-x-1.5 h-[2px] rounded-full bg-[#FFF7D6] shadow-[0_0_8px_#FFFFFF]"
                      />
                    </div>
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-base sm:text-lg font-extrabold text-[#15191D] tracking-tight">
                          {tr(
                            'Scan & Verify Your Membership Card',
                            'तुमचे सदस्यत्व कार्ड स्कॅन आणि पडताळणी करा',
                            'अपना सदस्यता कार्ड स्कैन और सत्यापित करें'
                          )}
                        </h3>
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#126B45]/10 border border-[#126B45]/25 text-[#126B45] text-[10px] font-extrabold uppercase tracking-wider">
                          <span className="w-1.5 h-1.5 rounded-full bg-[#126B45] animate-pulse" />
                          {tr('Instant QR Check', 'त्वरित QR तपासणी', 'तुरंत QR जांच')}
                        </span>
                      </div>
                      <p className="mt-0.5 text-xs sm:text-sm text-[#4A544E]">
                        {tr(
                          'Scan the QR code printed on any card using your camera, upload a card photo, or search by Membership / Mobile Number.',
                          'कोणत्याही कार्डवरील QR कोड कॅमेऱ्याने स्कॅन करा, कार्डचा फोटो अपलोड करा किंवा सदस्य / मोबाईल क्रमांकाने शोधा.',
                          'किसी भी कार्ड पर छपे QR कोड को कैमरे से स्कैन करें, कार्ड फोटो अपलोड करें या सदस्यता / मोबाइल नंबर से खोजें।'
                        )}
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    data-testid="spotlight-scan-qr-btn"
                    onClick={handleTriggerCameraScan}
                    className={`!py-2.5 !px-4 !text-xs sm:!text-sm shrink-0 inline-flex items-center justify-center gap-2 rounded-xl font-extrabold transition-all cursor-pointer ${
                      scannerCameraState === 'active'
                        ? 'bg-[#111827] hover:bg-slate-800 text-white shadow-md'
                        : 'bjp-btn-primary shadow-[0_10px_24px_-10px_rgba(232,119,34,0.7)]'
                    }`}
                  >
                    {scannerCameraState === 'requesting' ? (
                      <Loader2 className="w-4 h-4 shrink-0 animate-spin" aria-hidden="true" />
                    ) : scannerCameraState === 'active' ? (
                      <CameraOff className="w-4 h-4 shrink-0" aria-hidden="true" />
                    ) : (
                      <Camera className="w-4 h-4 shrink-0" aria-hidden="true" />
                    )}
                    <span>
                      {scannerCameraState === 'requesting'
                        ? tr('Opening Camera…', 'कॅमेरा सुरू होत आहे…', 'कैमरा खुल रहा है…')
                        : scannerCameraState === 'active'
                        ? tr('Stop Camera', 'कॅमेरा बंद करा', 'कैमरा बंद करें')
                        : tr('Scan Card QR', 'कार्ड QR स्कॅन करा', 'कार्ड QR स्कैन करें')}
                    </span>
                  </button>
                </div>
              </div>

              {/* 3 Retrieval Methods Bar */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
                <div className="lg:col-span-7 space-y-4">
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      pendingQrAudioRef.current = false;
                      void executeLookup(lookupInput);
                    }}
                    className="rounded-2xl border border-[#E8CFA8] bg-gradient-to-b from-[#FFFDF9] to-[#FAF6EE] p-4 sm:p-5 space-y-3 shadow-[0_10px_28px_-18px_rgba(232,119,34,0.22)]"
                  >
                    <label
                      htmlFor="bjp-lookup-input"
                      className="block text-xs sm:text-sm font-extrabold text-slate-900"
                    >
                      {tr(
                        'Scan QR or Search by Membership Number / 10-Digit Mobile',
                        'QR स्कॅन करा किंवा सदस्य क्रमांक / १०-अंकी मोबाईल क्रमांकाने शोधा',
                        'QR स्कैन करें या सदस्यता क्रमांक / 10-अंकीय मोबाइल से खोजें'
                      )}
                    </label>

                    <div className="flex flex-col sm:flex-row gap-2.5">
                      <div className="relative flex-1">
                        <Search className="w-4 h-4 text-[#6B7470] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                        <input
                          ref={lookupInputRef}
                          id="bjp-lookup-input"
                          type="text"
                          value={lookupInput}
                          onChange={(e) => setLookupInput(e.target.value)}
                          placeholder={tr(
                            'e.g. BJPVV-7K9M2 or 98XXXXXXXX',
                            'उदा. BJPVV-7K9M2 किंवा 98XXXXXXXX',
                            'उदा. BJPVV-7K9M2 या 98XXXXXXXX'
                          )}
                          className="w-full rounded-xl border border-[#D8CFC0] bg-white pl-10 pr-3.5 py-2.5 text-sm font-mono font-semibold text-[#171D1A] focus:outline-none focus:ring-2 focus:ring-[#174F3B]/25 focus:border-[#174F3B]"
                        />
                      </div>

                      {detectSavedCardLookupInput(lookupInput).kind === 'mobile' && (
                        <div className="sm:w-44 shrink-0">
                          <label htmlFor="bjp-lookup-dob" className="sr-only">
                            {tr('Registered Date of Birth', 'नोंदणीकृत जन्मतारीख', 'पंजीकृत जन्म तिथि')}
                          </label>
                          <input
                            id="bjp-lookup-dob"
                            data-testid="lookup-dob-input"
                            type="date"
                            value={lookupDob}
                            onChange={(e) => setLookupDob(e.target.value)}
                            aria-label={tr('Registered Date of Birth', 'नोंदणीकृत जन्मतारीख', 'पंजीकृत जन्म तिथि')}
                            className="w-full rounded-xl border border-[#D8CFC0] bg-white px-3 py-2.5 text-sm text-[#171D1A] focus:outline-none focus:ring-2 focus:ring-[#174F3B]/25 focus:border-[#174F3B]"
                          />
                        </div>
                      )}

                      <button
                        type="submit"
                        disabled={lookupBusy || !lookupInput.trim()}
                        className="bjp-btn-forest !py-2.5 !px-5 !text-xs sm:!text-sm disabled:opacity-50 shrink-0"
                      >
                        {lookupBusy ? (
                          <Loader2 className="w-4 h-4 animate-spin" />
                        ) : (
                          <Search className="w-4 h-4" />
                        )}
                        <span>{tr('Verify & Find', 'तपासा आणि शोधा', 'सत्यापित करें')}</span>
                      </button>
                    </div>
                    {detectSavedCardLookupInput(lookupInput).kind === 'mobile' && (
                      <p className="text-[11px] font-medium text-[#174F3B]">
                        {tr(
                          '2-Factor Privacy Check: Enter your registered Date of Birth alongside your 10-digit mobile number.',
                          'दुहेरी गोपनीयता तपासणी: १०-अंकी मोबाईल क्रमांकासोबत तुमची नोंदणीकृत जन्मतारीख प्रविष्ट करा.',
                          '2-फ़ैक्टर गोपनीयता जांच: 10-अंकीय मोबाइल नंबर के साथ अपनी पंजीकृत जन्म तिथि दर्ज करें।'
                        )}
                      </p>
                    )}

                    <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                      <span className="text-[11px] text-slate-500">
                        {tr(
                          'Public lookup shows Front only. Verify your mobile number below to unlock Back & 600 DPI downloads.',
                          'सार्वजनिक शोधात फक्त पुढील बाजू दिसते. मागील बाजू व डाउनलोडसाठी मोबाईल पडताळणी करा.',
                          'सार्वजनिक खोज में केवल सामने का भाग दिखता है। पीछे व डाउनलोड हेतु मोबाइल सत्यापित करें।'
                        )}
                      </span>
                      <button
                        type="button"
                        onClick={handleTriggerCameraScan}
                        className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[#B44300] hover:text-[#FF6B00] cursor-pointer"
                      >
                        {scannerCameraState === 'active' ? (
                          <CameraOff className="w-4 h-4" />
                        ) : (
                          <ScanLine className="w-4 h-4" />
                        )}
                        <span>
                          {scannerCameraState === 'active'
                            ? tr('Stop Camera', 'कॅमेरा बंद करा', 'कैमरा बंद करें')
                            : tr('Scan Card QR Code', 'कार्ड QR स्कॅन करा', 'कार्ड QR स्कैन करें')}
                        </span>
                      </button>
                    </div>
                  </form>

                  {/* Lookup Error */}
                  {lookupError && (
                    <div
                      role="alert"
                      className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs sm:text-sm font-semibold text-red-800 flex items-start gap-2.5"
                    >
                      <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
                      <span>{lookupError}</span>
                    </div>
                  )}

                  {/* Multiple Matches Selector (legacy records) */}
                  {lookupMatches.length > 1 && !lookupRecord && (
                    <div className="rounded-2xl border border-[#F4D391] bg-white p-4 space-y-2.5">
                      <p className="text-xs font-extrabold text-slate-800">
                        {tr(
                          'Select your membership card:',
                          'तुमचे ओळखपत्र निवडा:',
                          'अपना सदस्यता कार्ड चुनें:'
                        )}
                      </p>
                      <div className="space-y-2">
                        {lookupMatches.map((m) => (
                          <button
                            key={m.membershipCode}
                            type="button"
                            onClick={() => {
                              setLookupRecord(m);
                              setLookupDisplayLang(m.cardLanguage);
                              setLookupCardSide('front');
                            }}
                            className="w-full text-left rounded-xl border border-slate-200 hover:border-[#FF6B00] px-3.5 py-2.5 flex items-center justify-between gap-3 cursor-pointer"
                          >
                            <div>
                              <p className="text-sm font-bold text-slate-900">{m.fullName}</p>
                              <p className="text-xs text-slate-500">
                                {m.assemblyConstituency || m.stationTown || m.locality}
                              </p>
                            </div>
                            <span className="font-mono text-xs font-extrabold text-[#B44300]">
                              {m.membershipCode}
                            </span>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                {/* Built-in Camera & Photo QR Scanner Panel */}
                <div
                  ref={scannerBoxRef}
                  className={`lg:col-span-5 scroll-mt-24 ${
                    scannerCameraState !== 'idle' ? 'order-first lg:order-none' : ''
                  }`}
                >
                  {showScanner || !lookupRecord ? (
                    <BvaQrScannerPanel
                      ref={scannerPanelRef}
                      currentLang={currentLang}
                      isOnline={isOnline}
                      prefersReducedMotion={prefersReducedMotion}
                      lookupStatus={lookupStatus}
                      deferSuccessAudio={true}
                      onCameraStateChange={setScannerCameraState}
                      onCodeDetected={(code) => {
                        pendingQrAudioRef.current = true;
                        setLookupInput(code);
                        void executeLookup(code).then(() => {
                          window.setTimeout(() => {
                            lookupResultRef.current?.scrollIntoView({
                              behavior: 'smooth',
                              block: 'start'
                            });
                          }, 120);
                        });
                      }}
                      onFocusManualEntry={() => lookupInputRef.current?.focus()}
                    />
                  ) : (
                    <div className="rounded-2xl border border-slate-200 bg-[#FAF9F5] p-4 flex items-center justify-between gap-3">
                      <div className="flex items-center gap-2.5">
                        <ScanLine className="w-5 h-5 text-[#FF6B00]" />
                        <span className="text-xs font-bold text-slate-700">
                          {tr('Need to scan another card?', 'दुसरे कार्ड स्कॅन करायचे आहे का?', 'अन्य कार्ड स्कैन करना है?')}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={handleTriggerCameraScan}
                        className="px-3.5 py-2 rounded-xl bg-white border border-slate-300 hover:border-[#FF6B00] text-xs font-extrabold text-slate-800 cursor-pointer"
                      >
                        {tr('Open Camera Scanner', 'कॅमेरा स्कॅनर उघडा', 'कैमरा स्कैनर खोलें')}
                      </button>
                    </div>
                  )}
                </div>
              </div>

              {/* RETRIEVED CARD DISPLAY + UNLOCK + 600 DPI EXPORTS */}
              {lookupRecord && lookupCardModel && (
                <div
                  ref={lookupResultRef}
                  data-testid="lookup-verified-card-result"
                  className="pt-4 border-t border-slate-200 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start scroll-mt-24"
                >
                  <div className="lg:col-span-7 space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="inline-flex flex-wrap items-center gap-1 rounded-xl border border-[#DFC9A4] bg-[#FAF6EE] p-1">
                        <button
                          type="button"
                          data-testid="lookup-view-3d-btn"
                          onClick={() => setLookupViewMode('3d')}
                          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-extrabold cursor-pointer transition-colors ${
                            lookupViewMode === '3d'
                              ? 'bg-[#EA580C] text-white shadow-xs'
                              : 'text-[#4D5752] hover:text-[#171D1A]'
                          }`}
                        >
                          <Move3d className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                          <span>{tr('3D 360° Card', '३D ३६०° कार्ड', '3D 360° कार्ड')}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setLookupViewMode('2d');
                            setLookupCardSide('front');
                          }}
                          className={`px-3 py-1.5 rounded-lg text-xs font-extrabold cursor-pointer ${
                            lookupViewMode === '2d' && lookupCardSide === 'front'
                              ? 'bg-[#FF6B00] text-white'
                              : 'text-slate-600 hover:text-slate-900'
                          }`}
                        >
                          {tr('2D Front', '२D पुढील', '2D सामने')}
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setLookupViewMode('2d');
                            setLookupCardSide('back');
                          }}
                          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-extrabold cursor-pointer ${
                            lookupViewMode === '2d' && lookupCardSide === 'back'
                              ? 'bg-[#075A39] text-white'
                              : 'text-slate-600 hover:text-slate-900'
                          }`}
                        >
                          {isPersonalMembershipRecord(lookupRecord) ? (
                            <Unlock className="w-3.5 h-3.5" />
                          ) : (
                            <Lock className="w-3.5 h-3.5" />
                          )}
                          <span>
                            {isPersonalMembershipRecord(lookupRecord)
                              ? tr('2D Back', '२D मागील', '2D पीछे')
                              : tr('2D Back (Locked)', '२D मागील (लॉक)', '2D पीछे (लॉक)')}
                          </span>
                        </button>
                      </div>

                      <div className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white p-1 notranslate" translate="no">
                        {(['mr', 'en', 'hi'] as CardLanguage[]).map((lng) => (
                          <button
                            key={lng}
                            type="button"
                            translate="no"
                            onClick={() => setLookupDisplayLang(lng)}
                            className={`notranslate px-2.5 py-1 rounded-lg text-[11px] font-bold cursor-pointer ${
                              lookupDisplayLang === lng
                                ? 'bg-[#B44300] text-white'
                                : 'text-slate-600 hover:bg-orange-50'
                            }`}
                          >
                            {lng === 'mr' ? 'मराठी' : lng === 'hi' ? 'हिन्दी' : 'English'}
                          </button>
                        ))}
                      </div>
                    </div>

                    {lookupViewMode === '3d' ? (
                      <Suspense
                        fallback={
                          <div className="rounded-2xl border border-[#E2CFAF] bg-[#FAF4E8] h-[340px] flex flex-col items-center justify-center gap-2.5">
                            <Loader2 className="w-6 h-6 text-[#EA580C] animate-spin" />
                            <span className="text-xs font-bold text-[#5A4B3C]">
                              {tr(
                                'Preparing 3D Metallic Card…',
                                '३D ओळखपत्र तयार होत आहे…',
                                '3D कार्ड तैयार हो रहा है…'
                              )}
                            </span>
                          </div>
                        }
                      >
                        <MembershipCard3D
                          model={lookupCardModel}
                          currentLang={currentLang}
                          prefersReducedMotion={prefersReducedMotion}
                          playRevealFlourish={true}
                          onFacingSideChange={setLookupCardSide}
                        />
                      </Suspense>
                    ) : (
                      <MembershipCardPreview
                        model={lookupCardModel}
                        activeSide={lookupCardSide}
                        prefersReducedMotion={prefersReducedMotion}
                      />
                    )}
                  </div>

                  <div className="lg:col-span-5 space-y-4">
                    {/* Quick Card Actions */}
                    <div className="rounded-2xl border border-[#F4D391] bg-[#FAF9F5] p-4 space-y-3">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-extrabold text-slate-700">
                          {lookupRecord.fullName}
                        </span>
                        <span className="font-mono text-xs font-extrabold text-[#B44300] bg-white px-2.5 py-1 rounded-lg border border-[#F4D391]">
                          {lookupRecord.membershipCode}
                        </span>
                      </div>

                      <div className="grid grid-cols-1 gap-2">
                        <button
                          type="button"
                          disabled={pinningBusy}
                          onClick={() => void handleSaveToPinnedBox(lookupRecord)}
                          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 min-h-[44px] rounded-xl bg-[#FF6B00] hover:bg-[#B44300] text-white text-xs font-extrabold cursor-pointer shadow-sm"
                        >
                          {pinningBusy ? (
                            <Loader2 className="w-4 h-4 animate-spin" />
                          ) : (
                            <Pin className="w-4 h-4" />
                          )}
                          <span>
                            {tr(
                              'Save to My Saved Card (Works Offline)',
                              'माझे जतन कार्डमध्ये सेव्ह करा (ऑफलाइन)',
                              'माई सेव्ड कार्ड में सहेजें (ऑफ़लाइन)'
                            )}
                          </span>
                        </button>

                        <div className="grid grid-cols-2 gap-2">
                          <button
                            type="button"
                            onClick={() => handleCopyCode(lookupRecord.membershipCode)}
                            className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 min-h-[42px] rounded-xl border border-slate-300 bg-white hover:border-[#FF6B00] text-slate-800 text-xs font-bold cursor-pointer"
                          >
                            <Copy className="w-3.5 h-3.5 text-[#FF6B00]" />
                            <span>{tr('Copy Number', 'क्रमांक कॉपी', 'नंबर कॉपी')}</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => setEnlargedQrRecord(lookupRecord)}
                            className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 min-h-[42px] rounded-xl border border-slate-300 bg-white hover:border-[#075A39] text-[#075A39] text-xs font-bold cursor-pointer"
                          >
                            <QrCode className="w-3.5 h-3.5" />
                            <span>{tr('Enlarge QR', 'QR मोठा करा', 'QR बड़ा करें')}</span>
                          </button>
                        </div>
                      </div>
                    </div>

                    {/* Protected Back Unlock Gate */}
                    {!isPersonalMembershipRecord(lookupRecord) ? (
                      <form
                        onSubmit={handleUnlockCard}
                        className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-4 space-y-3"
                      >
                        <div className="flex items-start gap-2.5">
                          <Lock className="w-4 h-4 text-[#075A39] shrink-0 mt-0.5" />
                          <div>
                            <h4 className="text-xs font-extrabold text-[#075A39]">
                              {tr(
                                'Unlock Back Side & 600 DPI Downloads',
                                'मागील बाजू व ६०० DPI डाउनलोड अनलॉक करा',
                                'पीछे का भाग व 600 DPI डाउनलोड अनलॉक करें'
                              )}
                            </h4>
                            <p className="text-[11px] text-emerald-900/80 mt-0.5 leading-relaxed">
                              {tr(
                                'Verify your registered 10-digit mobile number to view DOB, full residential address, and unlock Back PNG / Combined PNG / CR80 PDF. Access stays strictly in memory for 30 minutes.',
                                'जन्मतारीख, संपूर्ण पत्ता व सर्व प्रिंट-रेडी डाउनलोडसाठी तुमचा नोंदणीकृत १०-अंकी मोबाईल क्रमांक तपासा.',
                                'जन्म तिथि, पूरा पता व सभी प्रिंट-रेडी डाउनलोड अनलॉक करने हेतु पंजीकृत 10-अंकीय मोबाइल सत्यापित करें।'
                              )}
                            </p>
                          </div>
                        </div>

                        <div className="flex gap-2">
                          <div className="relative flex-1">
                            <Smartphone className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                            <input
                              type="tel"
                              inputMode="numeric"
                              maxLength={14}
                              value={unlockMobileInput}
                              onChange={(e) => {
                                setUnlockMobileInput(e.target.value);
                                setUnlockError('');
                              }}
                              placeholder={tr('10-digit mobile', '१०-अंकी मोबाईल', '10-अंकीय मोबाइल')}
                              className="w-full rounded-xl border border-emerald-300 bg-white pl-9 pr-3 py-2 text-xs font-mono font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#075A39]/35"
                            />
                          </div>

                          <button
                            type="submit"
                            disabled={unlockBusy || !unlockMobileInput.trim()}
                            className="inline-flex items-center justify-center gap-1.5 px-4 py-2 min-h-[40px] rounded-xl bg-[#075A39] hover:bg-[#05452B] disabled:opacity-50 text-white text-xs font-extrabold cursor-pointer shrink-0"
                          >
                            {unlockBusy ? (
                              <Loader2 className="w-4 h-4 animate-spin" />
                            ) : (
                              <Unlock className="w-3.5 h-3.5" />
                            )}
                            <span>{tr('Unlock', 'अनलॉक', 'अनलॉक')}</span>
                          </button>
                        </div>

                        {unlockError && (
                          <p className="text-xs font-semibold text-red-700">{unlockError}</p>
                        )}
                      </form>
                    ) : (
                      <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 flex items-center gap-2 text-xs font-bold text-[#075A39]">
                        <Check className="w-4 h-4 shrink-0" />
                        <span>
                          {tr(
                            'Verified session active (memory-only, 30 min). Back & full print exports unlocked.',
                            'पडताळणी पूर्ण (३० मिनिटे). मागील बाजू व सर्व प्रिंट डाउनलोड अनलॉक.',
                            'सत्यापित सत्र सक्रिय (30 मिनट)। पीछे का भाग व सभी प्रिंट डाउनलोड अनलॉक।'
                          )}
                        </span>
                      </div>
                    )}

                    {/* Print-Ready Exports */}
                    <div className="rounded-2xl border border-slate-200 bg-white p-4">
                      {renderExportButtons(
                        lookupCardModel,
                        isPersonalMembershipRecord(lookupRecord)
                      )}
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* ENLARGED QR CODE MODAL */}
      {enlargedQrRecord &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-label={tr('Enlarged Membership QR Code', 'मोठा सदस्यत्व QR कोड', 'बड़ा सदस्यता QR कोड')}
            className="fixed inset-0 z-[120] bg-slate-950/75 backdrop-blur-sm flex items-center justify-center p-4"
            onClick={() => setEnlargedQrRecord(null)}
          >
            <div
              className="w-full max-w-sm rounded-3xl bg-white border-2 border-[#F4D391] shadow-2xl overflow-hidden"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="bg-gradient-to-r from-[#FF6B00] to-[#B44300] px-5 py-4 flex items-center justify-between text-white">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-full bg-white flex items-center justify-center p-1">
                    <img src="/bjp_logo.svg" alt="BJP Lotus" className="w-full h-full object-contain" />
                  </div>
                  <div>
                    <p className="text-xs font-extrabold uppercase tracking-wider text-[#F4D391]">
                      {tr('BJP Vasai-Virar QR', 'भाजप वसई-विरार QR', 'भाजपा वसई-विरार QR')}
                    </p>
                    <p className="text-sm font-extrabold leading-tight">
                      {enlargedQrRecord.fullName}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setEnlargedQrRecord(null)}
                  aria-label={tr('Close', 'बंद करा', 'बंद करें')}
                  className="p-1.5 rounded-full hover:bg-white/20 text-white cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="p-6 flex flex-col items-center text-center space-y-4">
                <div className="p-3 rounded-2xl border-2 border-[#F4D391] bg-white shadow-inner">
                  {enlargedQrDataUrl ? (
                    <img
                      src={enlargedQrDataUrl}
                      alt={`QR for ${enlargedQrRecord.membershipCode}`}
                      className="w-60 h-60 object-contain"
                    />
                  ) : (
                    <div className="w-60 h-60 flex items-center justify-center text-slate-400">
                      <Loader2 className="w-8 h-8 animate-spin" />
                    </div>
                  )}
                </div>

                <div>
                  <p className="font-mono text-lg font-extrabold text-[#B44300]">
                    {enlargedQrRecord.membershipCode}
                  </p>
                  <p className="text-xs font-semibold text-slate-500 mt-0.5">
                    {enlargedQrRecord.assemblyConstituency ||
                      enlargedQrRecord.stationTown ||
                      enlargedQrRecord.locality}
                  </p>
                </div>

                <div className="w-full flex gap-2">
                  <button
                    type="button"
                    onClick={() => handleCopyCode(enlargedQrRecord.membershipCode)}
                    className="flex-1 inline-flex items-center justify-center gap-1.5 px-4 py-2.5 min-h-[42px] rounded-xl bg-[#075A39] hover:bg-[#05452B] text-white text-xs font-extrabold cursor-pointer"
                  >
                    <Copy className="w-4 h-4" />
                    <span>{tr('Copy Number', 'क्रमांक कॉपी', 'नंबर कॉपी')}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setEnlargedQrRecord(null)}
                    className="px-4 py-2.5 min-h-[42px] rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 text-xs font-bold cursor-pointer"
                  >
                    {tr('Close', 'बंद करा', 'बंद करें')}
                  </button>
                </div>
              </div>
            </div>
          </div>,
          document.body
        )}
      {/* MEMBERSHIP TERMS & PRIVACY POLICY MODAL */}
      {showTermsModal &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-label={tr(
              'BJP Vasai-Virar Local Membership Terms & Privacy Policy',
              'भाजप वसई-विरार स्थानिक सदस्यत्व अटी व गोपनीयता धोरण',
              'भाजपा वसई-विरार स्थानीय सदस्यता शर्तें एवं गोपनीयता नीति'
            )}
            data-testid="membership-terms-modal"
            className="fixed inset-0 z-[120] bg-slate-950/75 backdrop-blur-sm flex items-center justify-center p-4"
            onClick={() => setShowTermsModal(false)}
          >
          <div
            className="w-full max-w-xl max-h-[85vh] rounded-3xl bg-white border border-[#F4D391] shadow-2xl overflow-hidden flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="bg-gradient-to-r from-[#FF6B00] to-[#B44300] px-5 py-4 flex items-center justify-between text-white shrink-0">
              <div className="flex items-center gap-2.5 min-w-0">
                <ShieldCheck className="w-5 h-5 text-[#F4D391] shrink-0" aria-hidden="true" />
                <h3 className="text-sm sm:text-base font-extrabold leading-tight font-marathi truncate">
                  {tr(
                    'Local Membership Terms & Privacy Policy',
                    'स्थानिक सदस्यत्व अटी व गोपनीयता धोरण',
                    'स्थानीय सदस्यता शर्तें एवं गोपनीयता नीति'
                  )}
                </h3>
              </div>
              <button
                type="button"
                data-testid="membership-terms-close"
                onClick={() => setShowTermsModal(false)}
                aria-label={tr('Close', 'बंद करा', 'बंद करें')}
                className="p-1.5 rounded-full hover:bg-white/20 text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-5 sm:p-6 overflow-y-auto space-y-4 text-xs sm:text-sm text-slate-700 leading-relaxed font-marathi">
              <div>
                <h4 className="font-extrabold text-[#1E293B]">
                  {tr(
                    '1. Local Organisational Scope & Approval',
                    '१. स्थानिक संघटना व्याप्ती व मान्यता',
                    '1. स्थानीय संगठन दायरा एवं स्वीकृति'
                  )}
                </h4>
                <p className="mt-1">
                  {tr(
                    'This membership card serves the BJP Vasai-Virar local organisational and ward-level structure within Palghar district (Vasai, Virar, Nalasopara, Naigaon, and verified VVCMC municipal wards) under approval from MLA Rajan Balkrishna Naik (132-Nalasopara) and MLA Adv. Sneha Dube Pandit (133-Vasai). It is not a national BJP membership card and does not replace bjp.org.',
                    'हे ओळखपत्र पालघर जिल्ह्यातील भाजप वसई-विरार स्थानिक संघटनेसाठी (वसई, विरार, नालासोपारा, नायगाव व सत्यापित VVCMC प्रभाग) आ. राजन बाळकृष्ण नाईक व आ. अ‍ॅड. स्नेहा दुबे पंडित यांच्या मान्यतेने तयार केले आहे. हे राष्ट्रीय भाजपा सदस्यत्वाचा (bjp.org) पर्याय नाही.',
                    'यह पहचान पत्र पालघर जिले में भाजपा वसई-विरार स्थानीय संगठन (वसई, विरार, नालासोपारा, नायगांव एवं सत्यापित VVCMC वार्ड) के लिए विधायक राजन बालकृष्ण नाइक व विधायक एड. स्नेहा दुबे पंडित की स्वीकृति से है। यह राष्ट्रीय भाजपा सदस्यता (bjp.org) का विकल्प नहीं है।'
                  )}
                </p>
              </div>

              <div>
                <h4 className="font-extrabold text-[#1E293B]">
                  {tr(
                    '2. Strict Data Minimisation (Zero Sensitive IDs)',
                    '२. मर्यादित माहिती संकलन (कोणतेही संवेदनशील दस्तऐवज नाहीत)',
                    '2. सीमित डेटा संग्रहण (कोई संवेदनशील दस्तावेज़ नहीं)'
                  )}
                </h4>
                <p className="mt-1">
                  {tr(
                    'We strictly do NOT collect Aadhaar numbers, PAN cards, Voter ID / EPIC numbers, passport details, or bank/UPI information. Only voluntary contact, ward location, and portrait information needed to issue and verify your local card is processed.',
                    'या पोर्टलवर आधार क्रमांक, पॅन कार्ड, मतदार ओळखपत्र (EPIC), पासपोर्ट किंवा बँक/UPI माहिती कधीही घेतली जात नाही. फक्त ओळखपत्र निर्मिती व प्रभाग पडताळणीसाठी आवश्यक ऐच्छिक माहिती वापरली जाते.',
                    'इस पोर्टल पर आधार नंबर, पैन कार्ड, वोटर आईडी (EPIC), पासपोर्ट या बैंक/UPI विवरण कभी नहीं लिए जाते। केवल कार्ड जारी करने और वार्ड सत्यापन के लिए आवश्यक स्वैच्छिक विवरण ही लिए जाते हैं।'
                  )}
                </p>
              </div>

              <div>
                <h4 className="font-extrabold text-[#1E293B]">
                  {tr(
                    '3. Public QR Front vs Protected Personal Back',
                    '३. सार्वजनिक QR पुढील बाजू व संरक्षित वैयक्तिक मागील बाजू',
                    '3. सार्वजनिक QR सामने का भाग एवं सुरक्षित निजी पिछला भाग'
                  )}
                </h4>
                <p className="mt-1">
                  {tr(
                    'Scanning your card QR code displays only public front details (Name, Membership Code, Station/Town, Portrait, Issue Date, Active Status). Your Mobile Number, Date of Birth, Residential Address, PIN code, Gender, and Mother Tongue remain locked and require registered mobile verification to unlock (30-minute memory-only session).',
                    'QR कोड स्कॅन केल्यावर फक्त पुढील बाजूची सार्वजनिक माहिती दिसते. मोबाईल क्रमांक, जन्मतारीख, पत्ता, पिनकोड आणि वैयक्तिक माहिती संरक्षित राहते व नोंदणीकृत मोबाईल पडताळणीनंतरच ३० मिनिटांसाठी तात्पुरती उघडते.',
                    'QR कोड स्कैन करने पर केवल सामने का सार्वजनिक विवरण दिखता है। मोबाइल नंबर, जन्म तिथि, पता, पिनकोड व निजी जानकारी सुरक्षित रहती है और पंजीकृत मोबाइल सत्यापन के बाद ही 30 मिनट के लिए खुलती है।'
                  )}
                </p>
              </div>

              <div>
                <h4 className="font-extrabold text-[#1E293B]">
                  {tr(
                    '4. Local Device Storage, Correction & Deletion Rights',
                    '४. डिव्हाइस साठवणूक, दुरुस्ती व हटविण्याचे अधिकार',
                    '4. डिवाइस स्टोरेज, सुधार एवं हटाने के अधिकार'
                  )}
                </h4>
                <p className="mt-1">
                  {tr(
                    'When you pin your card to "My Saved Card", only the public front face and offline-safe portrait are stored locally on your device — you can delete it locally even while offline. For official database corrections, revocations, or deletion requests, contact your local BJP Vasai-Virar Jansampark Office.',
                    '‘माझे जतन ओळखपत्र’ मध्ये फक्त पुढील बाजूची सार्वजनिक माहिती जतन होते व तुम्ही ती ऑफलाइन असतानाही डिव्हाइसवरून हटवू शकता. मुख्य नोंदणीतील दुरुस्ती किंवा काढण्यासाठी स्थानिक भाजप वसई-विरार जनसंपर्क कार्यालयाशी संपर्क साधा.',
                    '“मेरा सहेजा गया कार्ड” में केवल सामने का सार्वजनिक विवरण स्थानीय डिवाइस पर रहता है जिसे आप ऑफ़लाइन भी हटा सकते हैं। मुख्य रिकॉर्ड में सुधार या हटाने के लिए स्थानीय भाजपा वसई-विरार जनसंपर्क कार्यालय से संपर्क करें।'
                  )}
                </p>
              </div>
            </div>

            <div className="px-5 py-3.5 bg-[#FAF9F5] border-t border-slate-200 flex justify-end shrink-0">
              <button
                type="button"
                onClick={() => setShowTermsModal(false)}
                className="px-5 py-2.5 min-h-[42px] rounded-xl bg-[#FF6B00] hover:bg-[#B44300] text-white text-xs font-extrabold cursor-pointer"
              >
                {tr('Understood', 'समजले', 'समझ गया')}
              </button>
            </div>
          </div>
        </div>,
          document.body
        )}
    </section>
  );
};

// Backward-compatible export alias
export const BjpSampleMembershipSection = BvaMembershipSection;
export default BvaMembershipSection;
