import React, { Suspense, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  Check,
  Copy,
  IdCard,
  Loader2,
  Lock,
  Move3d,
  Pin,
  QrCode,
  RefreshCw,
  ShieldCheck,
  Smartphone,
  Trash2,
  WifiOff
} from 'lucide-react';
import { Lang } from '../../data/dossier/types';
import {
  CardLanguage,
  PublicMembershipCardRecord,
  SavedMembershipCardRecord,
  buildMembershipCardModel,
  detectSavedCardLookupInput,
  extractMembershipCodeFromAnyInput,
  getMembershipCodeLookupCandidates,
  isValidIndianMobileFormat
} from '../../utils/membershipRules';
import {
  fetchMembershipRecordByCode,
  inlinePhotoForOfflineStorage,
  lookupMembershipRecordsByMobile,
  unlockPersonalMembershipCard
} from '../../utils/membershipClient';
import {
  PinnedCardManageAction,
  PinnedMembershipCard,
  getOfflineSectionCopy,
  resolvePinnedCardActionGate
} from '../../utils/pwaRules';
import { MembershipCardPreview } from './MembershipCardPreview';
import { lazyWithRetry } from '../../utils/lazyWithRetry';

const MembershipCard3D = lazyWithRetry(() =>
  import('./MembershipCard3D').then((m) => ({ default: m.MembershipCard3D }))
);

interface PinnedMembershipCardBoxProps {
  currentLang: Lang;
  isOnline: boolean;
  prefersReducedMotion: boolean;
  pinnedCard: PinnedMembershipCard | null;
  onPinCard: (record: SavedMembershipCardRecord, inlinePhotoDataUrl?: string | null) => void;
  onClearPinnedCard: () => void;
  onEnlargeQr: (record: SavedMembershipCardRecord) => void;
  onCopyCode: (code: string) => void;
  sectionRef?: React.RefObject<HTMLDivElement | null>;
}

export const PinnedMembershipCardBox: React.FC<PinnedMembershipCardBoxProps> = ({
  currentLang,
  isOnline,
  prefersReducedMotion,
  pinnedCard,
  onPinCard,
  onClearPinnedCard,
  onEnlargeQr,
  onCopyCode,
  sectionRef
}) => {
  const [editing, setEditing] = useState<boolean>(false);
  const [expandedEmpty, setExpandedEmpty] = useState<boolean>(false);
  const [numberInput, setNumberInput] = useState<string>('');
  const [dobInput, setDobInput] = useState<string>('');
  const [busy, setBusy] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string>('');
  const [matches, setMatches] = useState<PublicMembershipCardRecord[]>([]);
  const [displayLang, setDisplayLang] = useState<CardLanguage>(
    pinnedCard?.cardLanguage ?? currentLang
  );
  const [copiedLocal, setCopiedLocal] = useState<boolean>(false);
  const [pinnedViewMode, setPinnedViewMode] = useState<'2d' | '3d'>('2d');
  const [pendingAction, setPendingAction] = useState<PinnedCardManageAction | null>(null);
  const [verifyMobileInput, setVerifyMobileInput] = useState<string>('');
  const [verifyBusy, setVerifyBusy] = useState<boolean>(false);
  const [verifyError, setVerifyError] = useState<string>('');
  const abortRef = useRef<AbortController | null>(null);

  const tr = (en: string, mr: string, hi: string) =>
    currentLang === 'mr' ? mr : currentLang === 'hi' ? hi : en;

  const offlineCopy = getOfflineSectionCopy(currentLang);

  // Sync card display language when a new card is pinned
  useEffect(() => {
    if (pinnedCard) {
      setDisplayLang(pinnedCard.cardLanguage);
    }
  }, [pinnedCard?.membershipCode, pinnedCard?.cardLanguage]);

  const [confirmOfflineDelete, setConfirmOfflineDelete] = useState<boolean>(false);

  const formattedSyncTime = useMemo(() => {
    const iso = pinnedCard?.pinnedAt || pinnedCard?.cachedAt;
    if (!iso) return '';
    const dt = new Date(iso);
    if (Number.isNaN(dt.getTime())) return '';
    return dt.toLocaleString(
      currentLang === 'mr' ? 'mr-IN' : currentLang === 'hi' ? 'hi-IN' : 'en-IN',
      { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }
    );
  }, [pinnedCard?.pinnedAt, pinnedCard?.cachedAt, currentLang]);

  // In Offline Mode, cancel online-only Change/verify prompts while permitting local deletion
  useEffect(() => {
    if (!isOnline) {
      if (pendingAction === 'change') {
        setPendingAction(null);
        setVerifyMobileInput('');
        setVerifyError('');
      }
      if (pinnedCard && editing) {
        setEditing(false);
        setMatches([]);
        setErrorMsg('');
      }
    } else {
      setConfirmOfflineDelete(false);
    }
  }, [isOnline, pinnedCard, editing, pendingAction]);

  useEffect(() => {
    return () => {
      abortRef.current?.abort();
    };
  }, []);

  const pinnedCardModel = useMemo(
    () =>
      pinnedCard
        ? buildMembershipCardModel({
            savedRecord: pinnedCard,
            displayLanguage: displayLang
          })
        : null,
    [pinnedCard, displayLang]
  );

  const finalizePin = async (record: PublicMembershipCardRecord) => {
    setBusy(true);
    try {
      const inlinePhoto = await inlinePhotoForOfflineStorage(record.photoDataUrl);
      onPinCard(record, inlinePhoto);
      setEditing(false);
      setNumberInput('');
      setMatches([]);
      setErrorMsg('');
    } finally {
      setBusy(false);
    }
  };

  const handleFetchAndPin = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setMatches([]);

    if (!isOnline) {
      setErrorMsg(offlineCopy.membershipTitle);
      return;
    }

    const detected = detectSavedCardLookupInput(numberInput);
    if (detected.kind === 'invalid') {
      setErrorMsg(
        tr(
          'Enter a valid Membership Number (e.g. BJPVV-7K4M9) or your registered 10-digit Mobile Number.',
          'कृपया वैध सदस्य क्रमांक (उदा. BJPVV-7K4M9) किंवा नोंदणीकृत १०-अंकी मोबाईल क्रमांक प्रविष्ट करा.',
          'कृपया मान्य सदस्य क्रमांक (जैसे BJPVV-7K4M9) या पंजीकृत 10-अंकीय मोबाइल नंबर दर्ज करें।'
        )
      );
      return;
    }

    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;
    setBusy(true);

    try {
      if (detected.kind === 'mobile') {
        if (!/^\d{4}-\d{2}-\d{2}$/.test(dobInput.trim())) {
          setErrorMsg(
            tr(
              'For your privacy, enter your registered Date of Birth along with your 10-digit mobile number.',
              'गोपनीयतेसाठी, तुमच्या १०-अंकी मोबाईल क्रमांकासोबत नोंदणीकृत जन्मतारीख प्रविष्ट करा.',
              'गोपनीयता के लिए, 10-अंकीय मोबाइल नंबर के साथ अपनी पंजीकृत जन्म तिथि दर्ज करें।'
            )
          );
          return;
        }
        const res = await lookupMembershipRecordsByMobile(
          detected.normalized,
          dobInput.trim(),
          controller.signal
        );
        if (!res.ok) {
          if (res.code === 'ABORTED') return;
          setErrorMsg(
            res.status === 404
              ? tr(
                  'No active membership card matches this mobile number and date of birth.',
                  'या मोबाईल क्रमांक व जन्मतारखेशी जुळणारे कोणतेही सक्रिय ओळखपत्र सापडले नाही.',
                  'इस मोबाइल नंबर और जन्म तिथि से मेल खाने वाला कोई सक्रिय सदस्य कार्ड नहीं मिला।'
                )
              : !navigator.onLine
              ? offlineCopy.membershipTitle
              : res.message ||
                tr(
                  'Unable to fetch card right now. Please try again.',
                  'सध्या कार्ड मिळवता आले नाही. कृपया पुन्हा प्रयत्न करा.',
                  'अभी कार्ड प्राप्त नहीं हो सका। कृपया पुनः प्रयास करें।'
                )
          );
          return;
        }
        if (res.records.length === 1) {
          await finalizePin(res.records[0]);
        } else {
          setMatches(res.records);
        }
        return;
      }

      const codeCandidates = getMembershipCodeLookupCandidates(numberInput);
      const queryCode =
        codeCandidates.length > 1
          ? extractMembershipCodeFromAnyInput(numberInput)
          : detected.normalized;
      const res = await fetchMembershipRecordByCode(queryCode, controller.signal);
      if (!res.ok) {
        if (res.code === 'ABORTED') return;
        setErrorMsg(
          res.status === 404
            ? tr(
                'No active membership card matches this membership number.',
                'या सदस्य क्रमांकाशी जुळणारे कोणतेही सक्रिय ओळखपत्र सापडले नाही.',
                'इस सदस्य क्रमांक से मेल खाने वाला कोई सक्रिय कार्ड नहीं मिला।'
              )
            : !navigator.onLine
            ? offlineCopy.membershipTitle
            : res.message ||
              tr(
                'Unable to fetch card right now. Please try again.',
                'सध्या कार्ड मिळवता आले नाही. कृपया पुन्हा प्रयत्न करा.',
                'अभी कार्ड प्राप्त नहीं हो सका। कृपया पुनः प्रयास करें।'
              )
        );
        return;
      }

      await finalizePin(res.record);
    } finally {
      setBusy(false);
    }
  };

  const handleCopyPinnedCode = () => {
    if (!pinnedCard) return;
    onCopyCode(pinnedCard.membershipCode);
    setCopiedLocal(true);
    window.setTimeout(() => setCopiedLocal(false), 1800);
  };

  const handleRequestManageAction = (action: PinnedCardManageAction) => {
    const gate = resolvePinnedCardActionGate(isOnline, action);
    if (!gate.allowed || !pinnedCard) return;
    setPendingAction(action);
    setVerifyMobileInput('');
    setVerifyError('');
  };

  const handleCancelVerification = () => {
    setPendingAction(null);
    setVerifyMobileInput('');
    setVerifyError('');
  };

  const handleVerifyAndProceed = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pinnedCard || !pendingAction) return;

    const gate = resolvePinnedCardActionGate(isOnline, pendingAction);
    if (!gate.allowed) {
      setVerifyError(offlineCopy.pinnedChangeOfflineHint);
      return;
    }

    if (!isValidIndianMobileFormat(verifyMobileInput)) {
      setVerifyError(
        tr(
          'Enter the valid 10-digit Indian mobile number registered with this card.',
          'या कार्डसाठी नोंदणीकृत वैध १०-अंकी भारतीय मोबाईल क्रमांक प्रविष्ट करा.',
          'इस कार्ड के साथ पंजीकृत मान्य 10-अंकीय भारतीय मोबाइल नंबर दर्ज करें।'
        )
      );
      return;
    }

    setVerifyBusy(true);
    setVerifyError('');
    try {
      const res = await unlockPersonalMembershipCard({
        code: pinnedCard.membershipCode,
        mobileNumber: verifyMobileInput
      });

      if (!res.ok) {
        if (res.status === 404 || res.code === 'NOT_FOUND') {
          // Card no longer exists in the live database — clear the stale local entry cleanly
          const staleAction = pendingAction;
          setPendingAction(null);
          setVerifyMobileInput('');
          setVerifyError('');
          onClearPinnedCard();
          setEditing(staleAction === 'change');
          setNumberInput('');
          setMatches([]);
          setErrorMsg('');
          return;
        }
        if (res.status === 403 || res.code === 'VERIFICATION_FAILED') {
          setVerifyError(
            tr(
              'Mobile number did not match this membership card. Please enter the exact registered 10-digit mobile number.',
              'प्रविष्ट केलेला मोबाईल क्रमांक या ओळखपत्राशी जुळत नाही. कृपया नोंदणीकृत १०-अंकी मोबाईल क्रमांक टाका.',
              'दर्ज किया गया मोबाइल नंबर इस सदस्य कार्ड से मेल नहीं खाता। कृपया पंजीकृत 10-अंकीय मोबाइल नंबर दर्ज करें।'
            )
          );
        } else if (res.status === 429) {
          setVerifyError(
            tr(
              'Too many verification attempts. Please wait a minute and try again.',
              'खूप वेळा पडताळणी प्रयत्न झाले आहेत. कृपया एक मिनिट थांबून पुन्हा प्रयत्न करा.',
              'बहुत अधिक सत्यापन प्रयास हुए हैं। कृपया एक मिनट प्रतीक्षा करें और पुनः प्रयास करें।'
            )
          );
        } else if (!navigator.onLine) {
          setVerifyError(offlineCopy.pinnedChangeOfflineHint);
        } else {
          setVerifyError(
            res.message ||
              tr(
                'Unable to verify your mobile number right now. Please try again.',
                'सध्या मोबाईल पडताळणी करता आली नाही. कृपया पुन्हा प्रयत्न करा.',
                'अभी मोबाइल सत्यापित नहीं हो सका। कृपया पुनः प्रयास करें।'
              )
          );
        }
        return;
      }

      // Server confirmed registered mobile number matches this card
      const confirmedAction = pendingAction;
      setPendingAction(null);
      setVerifyMobileInput('');
      setVerifyError('');

      if (confirmedAction === 'remove') {
        onClearPinnedCard();
        setEditing(false);
        setNumberInput('');
        setMatches([]);
        setErrorMsg('');
      } else {
        setEditing(true);
        setNumberInput('');
        setErrorMsg('');
        setMatches([]);
      }
    } finally {
      setVerifyBusy(false);
    }
  };

  const showPinnedCardView = Boolean(pinnedCard && pinnedCardModel && !editing);
  const showCompactEmptyBar = !showPinnedCardView && !editing && !expandedEmpty && isOnline;
  const detectedEmptyKind = detectSavedCardLookupInput(numberInput).kind;

  return (
    <div
      ref={sectionRef}
      id="bva-my-saved-card"
      data-testid="fixed-saved-card-section"
      className="rounded-2xl border border-[#DFD6C7] bg-white p-4 sm:p-5 shadow-[0_6px_22px_rgba(23,29,26,0.05)] space-y-4"
    >
      {/* Header Row */}
      <div
        className={`flex flex-wrap items-center justify-between gap-2.5 ${
          showCompactEmptyBar ? '' : 'pb-3 border-b border-[#EFEAE0]'
        }`}
      >
        <div className="flex items-center gap-2.5 min-w-0">
          <span className="w-9 h-9 rounded-xl bg-[#174F3B] text-[#F4D391] flex items-center justify-center shrink-0">
            <IdCard className="w-5 h-5" aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <h3 className="text-base font-bold text-[#171D1A] font-heading leading-tight">
              {tr('My Saved Card (Offline Ready)', 'माझे जतन ओळखपत्र (ऑफलाइन उपलब्ध)', 'मेरा सहेजा गया कार्ड (ऑफ़लाइन तैयार)')}
            </h3>
            <p className="text-xs text-[#4D5752] leading-snug">
              {showPinnedCardView
                ? !isOnline
                  ? offlineCopy.pinnedOfflineBanner
                  : tr(
                      'Pinned on this device · Always visible even in Offline Mode',
                      'या डिव्हाइसवर कायम जतन · ऑफलाइन मोडमध्येही नेहमी उपलब्ध',
                      'इस डिवाइस पर स्थायी रूप से सहेजा गया · ऑफ़लाइन मोड में भी उपलब्ध'
                    )
                : tr(
                    'Already a member? Pin your card to this device for instant offline QR access.',
                    'आधीच सदस्य आहात का? ऑफलाइन QR साठी तुमचे ओळखपत्र या डिव्हाइसवर जतन करा.',
                    'पहले से सदस्य हैं? ऑफ़लाइन QR के लिए अपना कार्ड इस डिवाइस पर सहेजें।'
                  )}
            </p>
          </div>
        </div>

        {/* Clean Unboxed Status / Expand Trigger */}
        <div className="flex items-center gap-2 text-xs font-bold shrink-0">
          {showCompactEmptyBar ? (
            <button
              type="button"
              onClick={() => setExpandedEmpty(true)}
              data-testid="fixed-card-expand-btn"
              className="px-3.5 py-2 rounded-lg border border-[#D8CFC0] bg-[#FAF8F3] hover:border-[#174F3B] text-[#174F3B] text-xs font-bold cursor-pointer transition-colors"
            >
              {tr('Pin Saved Card', 'जतन कार्ड जोडा', 'कार्ड पिन करें')}
            </button>
          ) : !isOnline ? (
            <span
              data-testid="fixed-card-offline-status"
              className="inline-flex items-center gap-1.5 text-amber-800"
            >
              <WifiOff className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>
                {tr('Offline Mode', 'ऑफलाइन मोड', 'ऑफ़लाइन मोड')}
              </span>
            </span>
          ) : showPinnedCardView ? (
            <span
              data-testid="fixed-card-saved-status"
              className="inline-flex items-center gap-1.5 text-[#174F3B]"
            >
              <ShieldCheck className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>
                {tr('Saved Offline Ready', 'ऑफलाइन उपलब्ध', 'ऑफ़लाइन तैयार')}
              </span>
            </span>
          ) : (
            <button
              type="button"
              onClick={() => setExpandedEmpty(false)}
              className="text-xs font-semibold text-[#6B7470] hover:text-[#171D1A] cursor-pointer"
            >
              {tr('Hide', 'लपवा', 'छिपाएं')}
            </button>
          )}
        </div>
      </div>

      {/* STATE A: PINNED SAVED CARD VISIBLE (WORKS 100% OFFLINE) */}
      {showPinnedCardView && pinnedCard && pinnedCardModel ? (
        <div
          data-testid="fixed-saved-card-display"
          className="grid grid-cols-1 lg:grid-cols-[minmax(0,440px)_minmax(0,1fr)] gap-5 items-center"
        >
          <div className="w-full max-w-[460px] mx-auto lg:mx-0 space-y-2.5">
            <div className="flex items-center justify-end">
              <div className="inline-flex rounded-lg border border-[#DFC9A4] bg-[#FAF6EE] p-0.5">
                <button
                  type="button"
                  data-testid="fixed-card-2d-btn"
                  onClick={() => setPinnedViewMode('2d')}
                  className={`px-2.5 py-1 rounded-md text-[11px] font-extrabold cursor-pointer transition-colors ${
                    pinnedViewMode === '2d'
                      ? 'bg-white text-[#171D1A] shadow-xs'
                      : 'text-[#5A4B3C] hover:text-[#171D1A]'
                  }`}
                >
                  {tr('2D Card', '२D कार्ड', '2D कार्ड')}
                </button>
                <button
                  type="button"
                  data-testid="fixed-card-3d-btn"
                  onClick={() => setPinnedViewMode('3d')}
                  className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-extrabold cursor-pointer transition-colors ${
                    pinnedViewMode === '3d'
                      ? 'bg-[#EA580C] text-white shadow-xs'
                      : 'text-[#5A4B3C] hover:text-[#171D1A]'
                  }`}
                >
                  <Move3d className="w-3 h-3 shrink-0" aria-hidden="true" />
                  <span>{tr('3D 360°', '३D ३६०°', '3D 360°')}</span>
                </button>
              </div>
            </div>

            {pinnedViewMode === '3d' ? (
              <Suspense
                fallback={
                  <div className="rounded-2xl border border-[#E2CFAF] bg-[#FAF4E8] h-[270px] flex items-center justify-center">
                    <Loader2 className="w-5 h-5 text-[#EA580C] animate-spin" />
                  </div>
                }
              >
                <MembershipCard3D
                  model={pinnedCardModel}
                  currentLang={currentLang}
                  prefersReducedMotion={prefersReducedMotion}
                  playRevealFlourish={true}
                  compact={true}
                />
              </Suspense>
            ) : (
              <MembershipCardPreview
                model={pinnedCardModel}
                activeSide="front"
                prefersReducedMotion={prefersReducedMotion}
              />
            )}
          </div>

          <div className="space-y-4 min-w-0">
            <div className="space-y-1">
              <p className="text-xs font-semibold text-slate-500">
                {tr('Saved Member', 'जतन सदस्य', 'सहेजा गया सदस्य')}
              </p>
              <p
                data-testid="fixed-card-member-name"
                className="text-lg font-extrabold text-[#111827] font-marathi leading-snug"
              >
                {pinnedCard.fullName}
              </p>
              <p className="text-xs sm:text-sm text-slate-600 flex flex-wrap items-center gap-x-2 gap-y-0.5">
                <span
                  data-testid="fixed-card-member-code"
                  className="font-mono font-extrabold text-[#B44300] tabular-nums"
                >
                  {pinnedCard.membershipCode}
                </span>
                {(pinnedCard.assemblyConstituency || pinnedCard.stationTown || pinnedCard.locality) && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="font-marathi">
                      {pinnedCard.assemblyConstituency || pinnedCard.stationTown || pinnedCard.locality}
                    </span>
                  </>
                )}
              </p>
              {formattedSyncTime && (
                <p
                  data-testid="fixed-card-last-sync"
                  className="text-[11px] font-medium text-slate-500 font-marathi"
                >
                  {tr('Last synced:', 'शेवटचे सिंक:', 'अंतिम सिंक:')} {formattedSyncTime}
                </p>
              )}
            </div>

            {/* Instant Offline Card Language Switcher */}
            <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Saved card language">
              {(['mr', 'en', 'hi'] as CardLanguage[]).map((langOpt) => (
                <button
                  key={langOpt}
                  type="button"
                  data-testid={`fixed-card-lang-${langOpt}`}
                  aria-pressed={displayLang === langOpt}
                  onClick={() => setDisplayLang(langOpt)}
                  className={`px-3 py-1.5 min-h-[40px] rounded-lg text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
                    displayLang === langOpt
                      ? 'bg-[#FF6B00] text-white'
                      : 'bg-slate-100 text-[#111827] hover:bg-orange-50'
                  }`}
                >
                  {langOpt === 'mr' ? 'मराठी' : langOpt === 'hi' ? 'हिंदी' : 'English'}
                </button>
              ))}
            </div>

            {/* Primary Offline-Capable Actions */}
            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                data-testid="fixed-card-enlarge-qr-btn"
                onClick={() => onEnlargeQr(pinnedCard)}
                className="inline-flex items-center justify-center gap-2 px-4 py-2.5 min-h-[44px] rounded-xl bg-[#FF6B00] hover:bg-[#B44300] text-white text-xs sm:text-sm font-bold transition-colors cursor-pointer whitespace-nowrap"
              >
                <QrCode className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>{tr('Enlarge QR', 'मोठा QR पहा', 'बड़ा QR देखें')}</span>
              </button>

              <button
                type="button"
                data-testid="fixed-card-copy-btn"
                onClick={handleCopyPinnedCode}
                className="inline-flex items-center justify-center gap-2 px-4 py-2.5 min-h-[44px] rounded-xl bg-[#FAF9F5] hover:bg-orange-50 border border-[#F4D391] text-[#111827] text-xs sm:text-sm font-bold transition-colors cursor-pointer whitespace-nowrap"
              >
                {copiedLocal ? (
                  <Check className="w-4 h-4 text-[#075A39] shrink-0" aria-hidden="true" />
                ) : (
                  <Copy className="w-4 h-4 shrink-0 text-[#B44300]" aria-hidden="true" />
                )}
                <span>
                  {copiedLocal
                    ? tr('Copied', 'कॉपी झाले', 'कॉपी हुआ')
                    : tr('Copy Number', 'क्रमांक कॉपी करा', 'क्रमांक कॉपी करें')}
                </span>
              </button>
            </div>

            {/* Secondary Card Management Controls (Local Delete always allowed offline; Change requires online verification) */}
            <div className="pt-2 border-t border-slate-100 space-y-3">
              {!isOnline ? (
                <div className="space-y-2.5">
                  <p
                    data-testid="fixed-card-offline-manage-lock"
                    className="inline-flex items-start gap-2 text-xs font-semibold text-amber-800 font-marathi leading-snug"
                  >
                    <Lock className="w-3.5 h-3.5 shrink-0 mt-0.5" aria-hidden="true" />
                    <span>{offlineCopy.pinnedChangeOfflineHint}</span>
                  </p>

                  {!confirmOfflineDelete ? (
                    <button
                      type="button"
                      data-testid="fixed-card-offline-remove-btn"
                      onClick={() => setConfirmOfflineDelete(true)}
                      className="inline-flex items-center gap-1.5 min-h-[40px] text-xs font-bold text-rose-700 hover:text-rose-900 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      <span>
                        {tr(
                          'Remove from This Device (Offline)',
                          'या डिव्हाइसवरून काढा (ऑफलाइन)',
                          'इस डिवाइस से हटाएं (ऑफ़लाइन)'
                        )}
                      </span>
                    </button>
                  ) : (
                    <div
                      data-testid="fixed-card-offline-remove-confirm"
                      className="rounded-xl border border-rose-200 bg-rose-50 p-3 space-y-2"
                    >
                      <p className="text-xs font-bold text-rose-900 font-marathi">
                        {tr(
                          'Delete this saved card from your device storage now?',
                          'हे जतन केलेले कार्ड तुमच्या डिव्हाइसवरून आता काढायचे का?',
                          'क्या यह सहेजा गया कार्ड अभी आपके डिवाइस से हटाया जाए?'
                        )}
                      </p>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          data-testid="fixed-card-offline-remove-yes"
                          onClick={() => {
                            setConfirmOfflineDelete(false);
                            onClearPinnedCard();
                          }}
                          className="px-3.5 py-2 min-h-[38px] rounded-lg bg-rose-700 hover:bg-rose-800 text-white text-xs font-bold cursor-pointer"
                        >
                          {tr('Confirm Remove', 'काढण्याची पुष्टी करा', 'हटाने की पुष्टि करें')}
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmOfflineDelete(false)}
                          className="px-3.5 py-2 min-h-[38px] rounded-lg border border-slate-300 bg-white text-slate-700 text-xs font-bold cursor-pointer"
                        >
                          {tr('Cancel', 'रद्द करा', 'रद्द करें')}
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <>
                  <div className="flex flex-wrap items-center gap-3 text-xs">
                    <button
                      type="button"
                      data-testid="fixed-card-change-btn"
                      onClick={() => handleRequestManageAction('change')}
                      className={`inline-flex items-center gap-1.5 min-h-[40px] font-bold transition-colors cursor-pointer ${
                        pendingAction === 'change'
                          ? 'text-[#B44300] underline underline-offset-4'
                          : 'text-[#B44300] hover:text-[#111827]'
                      }`}
                    >
                      <RefreshCw className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      <span>{tr('Change Card', 'कार्ड बदला', 'कार्ड बदलें')}</span>
                    </button>

                    <span className="text-slate-300" aria-hidden="true">
                      ·
                    </span>

                    <button
                      type="button"
                      data-testid="fixed-card-remove-btn"
                      onClick={() => handleRequestManageAction('remove')}
                      className={`inline-flex items-center gap-1.5 min-h-[40px] font-bold transition-colors cursor-pointer ${
                        pendingAction === 'remove'
                          ? 'text-rose-700 underline underline-offset-4'
                          : 'text-slate-600 hover:text-rose-700'
                      }`}
                    >
                      <Trash2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      <span>{tr('Remove from Device', 'डिव्हाइसवरून काढा', 'डिवाइस से हटाएं')}</span>
                    </button>
                  </div>

                  {/* Inline Registered Mobile Number Verification Gate */}
                  {pendingAction && (
                    <form
                      onSubmit={(e) => void handleVerifyAndProceed(e)}
                      data-testid="fixed-card-verify-panel"
                      className="rounded-xl border border-[#FF6B00]/30 bg-[#FFFBF5] p-3.5 space-y-2.5"
                    >
                      <div className="flex items-start gap-2">
                        <Smartphone
                          className="w-4 h-4 text-[#B44300] shrink-0 mt-0.5"
                          aria-hidden="true"
                        />
                        <div className="min-w-0 space-y-0.5">
                          <p className="text-xs font-extrabold text-[#111827] font-marathi">
                            {pendingAction === 'remove'
                              ? tr(
                                  'Verify Registered Mobile Number to Remove Card',
                                  'कार्ड काढण्यासाठी नोंदणीकृत मोबाईल क्रमांक पडताळा',
                                  'कार्ड हटाने के लिए पंजीकृत मोबाइल नंबर सत्यापित करें'
                                )
                              : tr(
                                  'Verify Registered Mobile Number to Change Card',
                                  'कार्ड बदलण्यासाठी नोंदणीकृत मोबाईल क्रमांक पडताळा',
                                  'कार्ड बदलने के लिए पंजीकृत मोबाइल नंबर सत्यापित करें'
                                )}
                          </p>
                          <p className="text-[11px] text-slate-600 font-marathi leading-snug">
                            {tr(
                              `Enter the 10-digit mobile number registered for ${pinnedCard.membershipCode}.`,
                              `${pinnedCard.membershipCode} साठी नोंदणीकृत १०-अंकी मोबाईल क्रमांक प्रविष्ट करा.`,
                              `${pinnedCard.membershipCode} के लिए पंजीकृत 10-अंकीय मोबाइल नंबर दर्ज करें।`
                            )}
                          </p>
                        </div>
                      </div>

                      <div className="flex flex-col sm:flex-row gap-2">
                        <label htmlFor="bva-fixed-card-verify-mobile" className="sr-only">
                          {tr(
                            'Registered 10-digit mobile number',
                            'नोंदणीकृत १०-अंकी मोबाईल क्रमांक',
                            'पंजीकृत 10-अंकीय मोबाइल नंबर'
                          )}
                        </label>
                        <input
                          id="bva-fixed-card-verify-mobile"
                          data-testid="fixed-card-verify-mobile-input"
                          type="tel"
                          inputMode="numeric"
                          autoComplete="tel"
                          value={verifyMobileInput}
                          onChange={(e) => {
                            setVerifyMobileInput(e.target.value);
                            if (verifyError) setVerifyError('');
                          }}
                          placeholder={tr(
                            '10-digit registered mobile number',
                            '१०-अंकी नोंदणीकृत मोबाईल क्रमांक',
                            '10-अंकीय पंजीकृत मोबाइल नंबर'
                          )}
                          className="flex-1 px-3.5 py-2.5 min-h-[44px] rounded-xl border border-slate-300 bg-white font-mono text-sm text-[#111827] placeholder:font-sans placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#FF6B00]/30 focus:border-[#FF6B00]"
                        />

                        <div className="flex items-center gap-2 shrink-0">
                          <button
                            type="submit"
                            data-testid="fixed-card-verify-submit-btn"
                            disabled={verifyBusy}
                            className={`flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 px-4 py-2.5 min-h-[44px] rounded-xl text-xs font-bold text-white transition-colors cursor-pointer disabled:opacity-60 whitespace-nowrap ${
                              pendingAction === 'remove'
                                ? 'bg-rose-700 hover:bg-rose-800'
                                : 'bg-[#FF6B00] hover:bg-[#B44300]'
                            }`}
                          >
                            {verifyBusy ? (
                              <Loader2 className="w-3.5 h-3.5 animate-spin shrink-0" aria-hidden="true" />
                            ) : (
                              <ShieldCheck className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                            )}
                            <span>
                              {verifyBusy
                                ? tr('Verifying…', 'पडताळणी सुरू…', 'सत्यापन…')
                                : pendingAction === 'remove'
                                ? tr('Verify & Remove', 'पडताळा आणि काढा', 'सत्यापित कर हटाएं')
                                : tr('Verify & Change', 'पडताळा आणि बदला', 'सत्यापित कर बदलें')}
                            </span>
                          </button>

                          <button
                            type="button"
                            data-testid="fixed-card-verify-cancel-btn"
                            disabled={verifyBusy}
                            onClick={handleCancelVerification}
                            className="px-3.5 py-2.5 min-h-[44px] rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-xs font-bold text-[#111827] cursor-pointer whitespace-nowrap"
                          >
                            {tr('Cancel', 'रद्द करा', 'रद्द करें')}
                          </button>
                        </div>
                      </div>

                      {verifyError && (
                        <p
                          role="alert"
                          data-testid="fixed-card-verify-error"
                          className="text-xs font-semibold text-rose-700 flex items-start gap-1.5"
                        >
                          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                          <span>{verifyError}</span>
                        </p>
                      )}
                    </form>
                  )}
                </>
              )}
            </div>
          </div>
        </div>
      ) : showCompactEmptyBar ? null : (
        /* STATE B: ENTER NUMBER TO FIX YOUR CARD HERE */
        <div data-testid="fixed-saved-card-setup" className="space-y-3">
          {!isOnline ? (
            <div
              role="status"
              data-testid="fixed-card-empty-offline"
              className="rounded-xl border border-amber-300 bg-amber-50 px-4 py-3.5 flex items-start gap-3 text-amber-950"
            >
              <WifiOff className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" aria-hidden="true" />
              <div className="space-y-1">
                <p className="text-sm font-extrabold font-marathi">
                  {offlineCopy.membershipTitle}
                </p>
                <p className="text-xs text-amber-900 leading-relaxed font-marathi">
                  {offlineCopy.pinnedEmptyOfflineHint}
                </p>
              </div>
            </div>
          ) : (
            <form onSubmit={(e) => void handleFetchAndPin(e)} className="space-y-3">
              <div className="flex flex-col sm:flex-row gap-2.5">
                <div className="flex-1 min-w-0">
                  <label htmlFor="bva-fixed-card-input" className="sr-only">
                    {tr(
                      'Enter your Membership Number or 10-digit Mobile Number to fix your card',
                      'तुमचे कार्ड जतन करण्यासाठी सदस्य क्रमांक किंवा १०-अंकी मोबाईल क्रमांक टाका',
                      'अपना कार्ड सहेजने के लिए सदस्य क्रमांक या 10-अंकीय मोबाइल नंबर दर्ज करें'
                    )}
                  </label>
                  <input
                    id="bva-fixed-card-input"
                    data-testid="fixed-card-number-input"
                    type="text"
                    value={numberInput}
                    onChange={(e) => {
                      setNumberInput(e.target.value);
                      if (errorMsg) setErrorMsg('');
                    }}
                    placeholder={tr(
                      'Enter Membership No. (BJPVV-XXXXX) or 10-digit Mobile',
                      'सदस्य क्रमांक (BJPVV-XXXXX) किंवा १०-अंकी मोबाईल टाका',
                      'सदस्य क्रमांक (BJPVV-XXXXX) या 10-अंकीय मोबाइल दर्ज करें'
                    )}
                    autoCapitalize="characters"
                    spellCheck={false}
                    className="w-full px-4 py-3 min-h-[48px] rounded-xl border border-[#D8CFC0] bg-white font-mono text-base sm:text-sm text-[#171D1A] placeholder:font-sans placeholder:text-[#78807C] focus:outline-none focus:ring-2 focus:ring-[#174F3B]/20 focus:border-[#174F3B]"
                  />
                </div>

                {detectedEmptyKind === 'mobile' && (
                  <div className="sm:w-48 shrink-0">
                    <label htmlFor="bva-fixed-card-dob" className="sr-only">
                      {tr('Registered Date of Birth', 'नोंदणीकृत जन्मतारीख', 'पंजीकृत जन्म तिथि')}
                    </label>
                    <input
                      id="bva-fixed-card-dob"
                      data-testid="fixed-card-dob-input"
                      type="date"
                      value={dobInput}
                      onChange={(e) => {
                        setDobInput(e.target.value);
                        if (errorMsg) setErrorMsg('');
                      }}
                      aria-label={tr('Registered Date of Birth', 'नोंदणीकृत जन्मतारीख', 'पंजीकृत जन्म तिथि')}
                      className="w-full px-3.5 py-3 min-h-[48px] rounded-xl border border-[#D8CFC0] bg-white text-sm text-[#171D1A] focus:outline-none focus:ring-2 focus:ring-[#174F3B]/20 focus:border-[#174F3B]"
                    />
                  </div>
                )}

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="submit"
                    data-testid="fixed-card-save-btn"
                    disabled={busy}
                    className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-2 px-5 py-3 min-h-[48px] rounded-xl bg-[#FF6B00] hover:bg-[#B44300] disabled:opacity-60 text-white text-sm font-bold font-marathi transition-colors cursor-pointer whitespace-nowrap"
                  >
                    {busy ? (
                      <Loader2 className="w-4 h-4 animate-spin shrink-0" aria-hidden="true" />
                    ) : (
                      <Pin className="w-4 h-4 text-[#F4D391] shrink-0" aria-hidden="true" />
                    )}
                    <span>
                      {busy
                        ? tr('Saving Card…', 'कार्ड जतन होत आहे…', 'कार्ड सहेजा जा रहा है…')
                        : tr('Save My Card', 'माझे कार्ड जतन करा', 'मेरा कार्ड सहेजें')}
                    </span>
                  </button>

                  {editing && pinnedCard && (
                    <button
                      type="button"
                      onClick={() => {
                        setEditing(false);
                        setErrorMsg('');
                        setMatches([]);
                      }}
                      className="px-4 py-3 min-h-[48px] rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-xs sm:text-sm font-bold text-[#111827] cursor-pointer whitespace-nowrap"
                    >
                      {tr('Cancel', 'रद्द करा', 'रद्द करें')}
                    </button>
                  )}
                </div>
              </div>

              {errorMsg && (
                <p
                  role="alert"
                  data-testid="fixed-card-error"
                  className="text-xs font-semibold text-rose-700 flex items-center gap-1.5"
                >
                  <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>{errorMsg}</span>
                </p>
              )}
            </form>
          )}

          {/* Family Mobile Match Picker (when a 10-digit mobile maps to multiple member cards) */}
          {matches.length > 1 && (
            <div
              data-testid="fixed-card-match-picker"
              className="rounded-xl border border-[#FF6B00]/25 bg-[#FFFBF5] p-3.5 space-y-2.5"
            >
              <p className="text-xs font-extrabold text-[#111827]">
                {tr(
                  'Choose which membership card to fix on this device:',
                  'या डिव्हाइसवर कायम ठेवण्यासाठी ओळखपत्र निवडा:',
                  'इस डिवाइस पर स्थायी रखने के लिए सदस्य कार्ड चुनें:'
                )}
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {matches.map((item) => (
                  <button
                    key={item.membershipCode}
                    type="button"
                    disabled={busy}
                    onClick={() => void finalizePin(item)}
                    className="flex items-center gap-3 p-2.5 min-h-[56px] rounded-xl border border-slate-200 bg-white hover:border-[#FF6B00] text-left transition-colors cursor-pointer"
                  >
                    <img
                      src={item.photoDataUrl}
                      alt={item.fullName}
                      className="w-10 h-12 rounded-lg object-cover border border-slate-200 bg-slate-100 shrink-0"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-extrabold text-[#111827] truncate">
                        {item.fullName}
                      </p>
                      <p className="font-mono text-[11px] font-bold text-[#B44300]">
                        {item.membershipCode}
                      </p>
                      <p className="text-[11px] text-slate-500 truncate">
                        {item.assemblyConstituency || item.stationTown || item.locality}
                      </p>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
