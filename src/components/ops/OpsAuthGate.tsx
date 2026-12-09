import React, { useEffect, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  KeyRound,
  Loader2,
  Lock,
  ShieldCheck
} from 'lucide-react';
import { BvaEmblem } from '../BvaEmblem';
import { OpsLang, StaffProfile, opsFetch } from './opsApi';

interface OpsAuthGateProps {
  lang: OpsLang;
  onToggleLang: () => void;
  onAuthenticated: (token: string, staff: StaffProfile) => void;
  onExitToPublic: () => void;
}

interface PendingMfaState {
  sessionToken: string;
  email: string;
  fullName: string;
  requiresMfaSetup: boolean;
  totpSecret?: string;
  qrDataUrl?: string;
}

export const OpsAuthGate: React.FC<OpsAuthGateProps> = ({
  lang,
  onToggleLang,
  onAuthenticated,
  onExitToPublic
}) => {
  const [checkingBootstrap, setCheckingBootstrap] = useState(true);
  const [needsOwnerClaim, setNeedsOwnerClaim] = useState(false);

  // Form states
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [totpCode, setTotpCode] = useState('');

  const [pendingMfa, setPendingMfa] = useState<PendingMfaState | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const tr = (en: string, mr: string) => (lang === 'mr' ? mr : en);

  useEffect(() => {
    let active = true;
    opsFetch<{ needsOwnerClaim: boolean }>('/bootstrap-status').then((res) => {
      if (!active) return;
      if (res.ok && res.data) {
        setNeedsOwnerClaim(Boolean(res.data.needsOwnerClaim));
      } else {
        setError(res.message || 'Operations service unavailable.');
      }
      setCheckingBootstrap(false);
    });
    return () => {
      active = false;
    };
  }, []);

  const handleClaimOwner = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setBusy(true);
    const res = await opsFetch<{
      sessionToken: string;
      requiresMfaSetup: boolean;
      totpSecret: string;
      qrDataUrl: string;
      staff: { email: string; fullName: string };
    }>('/auth/claim-owner', {
      method: 'POST',
      body: { email, fullName, password }
    });
    setBusy(false);

    if (!res.ok || !res.data) {
      setError(res.message || 'Unable to claim System Owner account.');
      return;
    }

    setPendingMfa({
      sessionToken: res.data.sessionToken,
      email: res.data.staff.email,
      fullName: res.data.staff.fullName,
      requiresMfaSetup: true,
      totpSecret: res.data.totpSecret,
      qrDataUrl: res.data.qrDataUrl
    });
    setPassword('');
    setTotpCode('');
  };

  const handleStaffLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setBusy(true);
    const res = await opsFetch<{
      sessionToken: string;
      requiresMfaSetup: boolean;
      totpSecret?: string;
      qrDataUrl?: string;
      staff: { email: string; fullName: string };
    }>('/auth/login', {
      method: 'POST',
      body: { email, password }
    });
    setBusy(false);

    if (!res.ok || !res.data) {
      setError(res.message || 'Invalid credentials.');
      return;
    }

    setPendingMfa({
      sessionToken: res.data.sessionToken,
      email: res.data.staff.email,
      fullName: res.data.staff.fullName,
      requiresMfaSetup: Boolean(res.data.requiresMfaSetup),
      totpSecret: res.data.totpSecret,
      qrDataUrl: res.data.qrDataUrl
    });
    setPassword('');
    setTotpCode('');
  };

  const handleVerifyMfa = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pendingMfa) return;
    setError('');
    setBusy(true);

    const res = await opsFetch<{
      verified: boolean;
      staff: StaffProfile;
    }>('/auth/verify-mfa', {
      method: 'POST',
      token: pendingMfa.sessionToken,
      body: { code: totpCode }
    });
    setBusy(false);

    if (!res.ok || !res.data?.staff) {
      setError(res.message || 'MFA verification failed.');
      return;
    }

    onAuthenticated(pendingMfa.sessionToken, res.data.staff);
  };

  return (
    <div className="min-h-[100dvh] bg-[#F7F9FC] text-[#15243A] flex flex-col">
      {/* Compact Top Bar */}
      <header className="bg-[#111827] text-white border-b-2 border-[#FF6B00]">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <BvaEmblem variant="navbar" size={34} />
            <div className="min-w-0">
              <p className="text-sm sm:text-base font-bold tracking-tight truncate font-marathi">
                {tr('BJP Vasai Virar Palghar Operations Centre', 'भाजपा वसई विरार पालघर व्यवस्थापन केंद्र')}
              </p>
              <p className="text-[11px] text-amber-300 truncate">
                {tr('Demonstration Staff Portal · Mandatory MFA', 'प्रात्यक्षिक कर्मचारी प्रवेश · अनिवार्य MFA')}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onToggleLang}
              className="px-2.5 py-1.5 rounded-lg border border-white/20 text-xs font-semibold text-white hover:bg-white/10 cursor-pointer"
            >
              {lang === 'mr' ? 'English' : 'मराठी'}
            </button>
            <button
              type="button"
              onClick={onExitToPublic}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/15 text-xs font-semibold text-white cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">{tr('Public Website', 'सार्वजनिक संकेतस्थळ')}</span>
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 flex items-center justify-center p-4 sm:p-6 bg-[#FAF9F5]">
        <div className="w-full max-w-md rounded-2xl bg-white border border-slate-200 shadow-lg overflow-hidden">
          <div className="px-6 py-5 bg-[#111827] text-white space-y-1 border-b-2 border-[#FF6B00]">
            <div className="inline-flex items-center gap-2 text-[#FF6B00] text-xs font-bold uppercase tracking-wider">
              <Lock className="w-3.5 h-3.5" />
              <span>{tr('Non-Production Demo Access', 'प्रात्यक्षिक प्रवेश')}</span>
            </div>
            <h1 className="text-lg font-extrabold font-marathi">
              {pendingMfa
                ? tr('Two-Factor Authenticator Verification', 'द्वि-स्तरीय MFA पडताळणी')
                : needsOwnerClaim
                ? tr('Initialize Demo Administrator Account', 'डेमो प्रशासक खाते सक्रिय करा')
                : tr('Staff Authentication', 'कर्मचारी लॉगिन')}
            </h1>
            <p className="text-xs text-slate-300 leading-relaxed">
              {pendingMfa
                ? tr(
                    'Enter the 6-digit TOTP code from your authenticator app to activate your encrypted session.',
                    'सुरक्षित सत्र सुरू करण्यासाठी तुमच्या Authenticator अ‍ॅपमधील ६-अंकी कोड प्रविष्ट करा.'
                  )
                : needsOwnerClaim
                ? tr(
                    'Demonstration workspace setup: claim the administrator account and enroll TOTP MFA. Isolated synthetic database only.',
                    'प्रात्यक्षिक सेटअप: प्रशासक खाते तयार करा आणि TOTP MFA जोडा. ही केवळ स्वतंत्र नमुना प्रणाली आहे.'
                  )
                : tr(
                    'Sign in with your provisioned demonstration staff account. Every access and lookup is audit-logged.',
                    'तुमच्या प्रात्यक्षिक कर्मचारी खात्याने साइन इन करा. प्रत्येक कृतीची नोंद ऑडिट लॉगमध्ये ठेवली जाते.'
                  )}
            </p>
          </div>

          <div className="p-6 space-y-4">
            {checkingBootstrap ? (
              <div className="py-8 flex flex-col items-center justify-center gap-2 text-slate-500 text-sm">
                <Loader2 className="w-6 h-6 animate-spin text-[#FF6B00]" />
                <span>{tr('Verifying operations gateway…', 'प्रवेश तपासत आहे…')}</span>
              </div>
            ) : pendingMfa ? (
              <form onSubmit={handleVerifyMfa} className="space-y-4" data-testid="ops-mfa-form">
                {pendingMfa.requiresMfaSetup && pendingMfa.qrDataUrl && (
                  <div className="rounded-xl border border-slate-200 bg-[#F7F9FC] p-4 space-y-3">
                    <div className="flex items-start gap-2 text-xs text-[#15243A]">
                      <ShieldCheck className="w-4 h-4 text-[#073997] shrink-0 mt-0.5" />
                      <span>
                        {tr(
                          'Scan this QR code with Google Authenticator, Authy, or 1Password, then enter the 6-digit code below.',
                          'Google Authenticator किंवा कोणत्याही TOTP अ‍ॅपने हा QR कोड स्कॅन करा आणि खाली ६-अंकी कोड टाका.'
                        )}
                      </span>
                    </div>
                    <div className="flex justify-center">
                      <img
                        src={pendingMfa.qrDataUrl}
                        alt="TOTP MFA Enrollment QR"
                        className="w-44 h-44 rounded-lg border border-slate-200 bg-white p-1.5"
                      />
                    </div>
                    {pendingMfa.totpSecret && (
                      <div className="text-center space-y-0.5">
                        <p className="text-[11px] font-semibold text-slate-500">
                          {tr('Manual Setup Key', 'मॅन्युअल की')}
                        </p>
                        <p
                          data-testid="ops-totp-secret"
                          className="font-mono text-xs font-bold text-[#10285D] bg-white border border-slate-200 rounded-lg px-2.5 py-1.5 select-all break-all"
                        >
                          {pendingMfa.totpSecret}
                        </p>
                      </div>
                    )}
                  </div>
                )}

                <div className="space-y-1.5">
                  <label htmlFor="ops-totp-input" className="block text-xs font-bold text-[#15243A]">
                    {tr('6-Digit Authenticator Code', '६-अंकी Authenticator कोड')}
                  </label>
                  <input
                    id="ops-totp-input"
                    data-testid="ops-totp-input"
                    type="text"
                    inputMode="numeric"
                    maxLength={6}
                    autoComplete="one-time-code"
                    required
                    value={totpCode}
                    onChange={(e) => setTotpCode(e.target.value.replace(/\D+/g, '').slice(0, 6))}
                    placeholder="000000"
                    className="w-full px-3.5 py-3 rounded-xl border border-slate-300 bg-white text-center font-mono text-lg tracking-[0.35em] font-bold text-[#10285D] focus:outline-none focus:ring-2 focus:ring-[#073997]/30 focus:border-[#073997]"
                  />
                </div>

                {error && (
                  <div
                    role="alert"
                    data-testid="ops-auth-error"
                    className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-semibold text-rose-800 flex items-start gap-2"
                  >
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                    <span>{error}</span>
                  </div>
                )}

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setPendingMfa(null);
                      setError('');
                    }}
                    className="px-4 py-3 rounded-xl border border-slate-300 text-xs font-bold text-slate-700 hover:bg-slate-50 cursor-pointer"
                  >
                    {tr('Back', 'मागे')}
                  </button>
                  <button
                    type="submit"
                    data-testid="ops-verify-mfa-btn"
                    disabled={busy || totpCode.length !== 6}
                    className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-[#073997] hover:bg-[#10285D] disabled:opacity-60 text-white text-sm font-bold cursor-pointer"
                  >
                    {busy ? <Loader2 className="w-4 h-4 animate-spin" /> : <CheckCircle2 className="w-4 h-4" />}
                    <span>{tr('Verify & Enter Console', 'पडताळणी करून प्रवेश करा')}</span>
                  </button>
                </div>
              </form>
            ) : (
              <form
                onSubmit={needsOwnerClaim ? handleClaimOwner : handleStaffLogin}
                className="space-y-4"
                data-testid={needsOwnerClaim ? 'ops-claim-owner-form' : 'ops-login-form'}
              >
                {needsOwnerClaim && (
                  <div className="space-y-1.5">
                    <label htmlFor="ops-owner-name" className="block text-xs font-bold text-[#15243A]">
                      {tr('System Owner Full Name', 'प्रणाली मालक पूर्ण नाव')}
                    </label>
                    <input
                      id="ops-owner-name"
                      data-testid="ops-owner-name-input"
                      type="text"
                      required
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder={tr('e.g. Chief Membership Officer', 'उदा. मुख्य सदस्यत्व अधिकारी')}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-sm text-[#15243A] focus:outline-none focus:ring-2 focus:ring-[#073997]/30 focus:border-[#073997]"
                    />
                  </div>
                )}

                <div className="space-y-1.5">
                  <label htmlFor="ops-email" className="block text-xs font-bold text-[#15243A]">
                    {tr('Official Staff Email', 'अधिकृत कर्मचारी ईमेल')}
                  </label>
                  <input
                    id="ops-email"
                    data-testid="ops-email-input"
                    type="email"
                    required
                    autoComplete="username"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="admin@bjp-vvp-demo.local"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-sm text-[#15243A] focus:outline-none focus:ring-2 focus:ring-[#FF6B00]/30 focus:border-[#FF6B00]"
                  />
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="ops-password" className="block text-xs font-bold text-[#15243A]">
                    {tr('Password', 'पासवर्ड')}
                  </label>
                  <input
                    id="ops-password"
                    data-testid="ops-password-input"
                    type="password"
                    required
                    autoComplete={needsOwnerClaim ? 'new-password' : 'current-password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder={
                      needsOwnerClaim
                        ? tr('Min 12 chars, upper, lower & number', 'किमान १२ अक्षरे, मोठी-लहान अक्षरे व अंक')
                        : '••••••••••••'
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-sm text-[#15243A] focus:outline-none focus:ring-2 focus:ring-[#FF6B00]/30 focus:border-[#FF6B00]"
                  />
                </div>

                {error && (
                  <div
                    role="alert"
                    data-testid="ops-auth-error"
                    className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-semibold text-rose-800 flex items-start gap-2"
                  >
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                    <span>{error}</span>
                  </div>
                )}

                <button
                  type="submit"
                  data-testid="ops-auth-submit-btn"
                  disabled={busy}
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-[#FF6B00] hover:bg-[#B44300] disabled:opacity-60 text-white text-sm font-bold cursor-pointer"
                >
                  {busy ? <Loader2 className="w-4 h-4 animate-spin" /> : <KeyRound className="w-4 h-4" />}
                  <span>
                    {needsOwnerClaim
                      ? tr('Create Demo Admin & Configure MFA', 'डेमो प्रशासक तयार करा व MFA सेट करा')
                      : tr('Continue to MFA Verification', 'MFA पडताळणीकडे पुढे जा')}
                  </span>
                </button>
              </form>
            )}

            <p className="text-[11px] text-slate-500 text-center leading-relaxed pt-2 border-t border-slate-100">
              {tr(
                'Session credentials are kept in memory only and expire automatically. Member referral codes cannot grant staff access.',
                'सत्र माहिती फक्त तात्पुरत्या मेमरीमध्ये राहते आणि आपोआप कालबाह्य होते. सदस्य संदर्भ कोडद्वारे कर्मचारी प्रवेश मिळत नाही.'
              )}
            </p>
          </div>
        </div>
      </main>
    </div>
  );
};
