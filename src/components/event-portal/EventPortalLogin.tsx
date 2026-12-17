import React, { useState } from 'react';
import { ArrowLeft, Eye, EyeOff, Lock, ScanLine, ShieldCheck, UserCheck } from 'lucide-react';
import {
  EventOrganizerProfile,
  EventPortalApiError,
  loginEventOrganizer,
  setupFirstEventOrganizer
} from './eventPortalApi';

interface EventPortalLoginProps {
  needsSetup: boolean;
  envManaged: boolean;
  sessionMessage?: string | null;
  onAuthenticated: (organizer: EventOrganizerProfile, envManaged: boolean) => void;
  onBackToWebsite: () => void;
}

export const EventPortalLogin: React.FC<EventPortalLoginProps> = ({
  needsSetup,
  envManaged,
  sessionMessage,
  onAuthenticated,
  onBackToWebsite
}) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [displayName, setDisplayName] = useState('BJP VVP Event Coordinator');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    const cleanUser = username.trim();
    if (!cleanUser || !password) {
      setErrorMsg('Enter both your Gmail / User ID and password to continue.');
      return;
    }

    if (needsSetup) {
      if (password !== confirmPassword) {
        setErrorMsg('Passwords do not match. Please re-enter carefully.');
        return;
      }
      if (password.length < 10) {
        setErrorMsg('Use at least 10 characters with uppercase, lowercase, and a number.');
        return;
      }
    }

    setSubmitting(true);
    try {
      if (needsSetup) {
        const res = await setupFirstEventOrganizer({
          username: cleanUser,
          password,
          displayName: displayName.trim() || 'BJP VVP Event Coordinator'
        });
        onAuthenticated(res.organizer, false);
      } else {
        const res = await loginEventOrganizer({
          username: cleanUser,
          password
        });
        onAuthenticated(res.organizer, Boolean(res.envManaged ?? envManaged));
      }
    } catch (err) {
      if (err instanceof EventPortalApiError) {
        setErrorMsg(err.message);
      } else {
        setErrorMsg('Unable to sign in right now. Please try again.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-[100dvh] bg-[#FAF9F5] text-[#111827] flex flex-col pt-safe pb-safe">
      {/* Top Bar */}
      <header className="w-full bg-[#111827] text-white border-b-2 border-[#FF6B00]">
        <div className="max-w-lg mx-auto px-4 py-3.5 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="w-9 h-9 rounded-lg bg-[#FF6B00] text-white flex items-center justify-center shrink-0 shadow-xs">
              <ScanLine className="w-5 h-5" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-amber-300 leading-tight">
                BJP Vasai Virar Palghar
              </p>
              <h1 className="text-sm font-extrabold tracking-tight text-white truncate">
                Event Information Portal
              </h1>
            </div>
          </div>

          <button
            type="button"
            onClick={onBackToWebsite}
            className="min-h-[44px] px-3 py-2 rounded-lg bg-white/10 hover:bg-white/20 text-white text-xs font-bold inline-flex items-center gap-1.5 transition-colors cursor-pointer shrink-0"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>Back to Website</span>
          </button>
        </div>
      </header>

      {/* Main Centered Mobile Login Card */}
      <main className="flex-1 w-full max-w-md mx-auto px-4 py-6 sm:py-10 flex flex-col justify-center">
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 sm:p-7 space-y-5">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-orange-50 text-[#B44300] text-[11px] font-bold uppercase tracking-wider">
              {needsSetup ? (
                <>
                  <UserCheck className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Organizer Account Setup</span>
                </>
              ) : (
                <>
                  <Lock className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Authorized Event Access</span>
                </>
              )}
            </div>

            <h2 className="text-2xl font-extrabold tracking-tight text-[#111827] font-display">
              {needsSetup ? 'Create Organizer Account' : 'Event Portal Login'}
            </h2>
            <p className="text-sm text-[#475569] leading-relaxed">
              {needsSetup
                ? 'Set up the organizer account for the BJP Vasai Virar Palghar Event Information Portal.'
                : 'Sign in with your admin-issued Gmail / User ID and password to manage events, QR check-ins, and attendance reporting.'}
            </p>
          </div>

          <div
            data-testid="event-login-no-authenticator-notice"
            className="rounded-xl bg-[#F4F7FC] border border-[#DCE3EE] px-3.5 py-2.5 text-xs text-[#0A1B42] flex items-start gap-2.5"
          >
            <ShieldCheck className="w-4 h-4 text-[#073997] shrink-0 mt-0.5" aria-hidden="true" />
            <div>
              <p className="font-bold">Password Login Only · No Authenticator Required</p>
              <p className="text-[11px] text-[#475569] mt-0.5 leading-snug">
                No Google Authenticator / 2FA code is needed here. If you forgot your password, an Operations Centre admin can issue or reset a Gmail / User ID login under Events &amp; Attendance.
              </p>
            </div>
          </div>

          {sessionMessage && (
            <div
              role="status"
              className="rounded-xl bg-amber-50 border border-amber-300 px-3.5 py-3 text-xs font-semibold text-amber-900"
            >
              {sessionMessage}
            </div>
          )}

          {errorMsg && (
            <div
              role="alert"
              data-testid="event-login-error"
              className="rounded-xl bg-red-50 border border-red-300 px-3.5 py-3 text-xs font-semibold text-red-800"
            >
              {errorMsg}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
            {needsSetup && (
              <div>
                <label
                  htmlFor="event-display-name"
                  className="block text-xs font-bold uppercase tracking-wider text-[#0A1B42] mb-1.5"
                >
                  Organizer Display Name
                </label>
                <input
                  id="event-display-name"
                  type="text"
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  placeholder="BJP VVP Event Desk"
                  autoComplete="name"
                  className="w-full min-h-[48px] px-3.5 rounded-xl border border-slate-300 bg-white text-base text-[#0A1B42] focus:outline-none focus:ring-2 focus:ring-[#073997] focus:border-[#073997]"
                />
              </div>
            )}

            <div>
              <label
                htmlFor="event-username"
                className="block text-xs font-bold uppercase tracking-wider text-[#0A1B42] mb-1.5"
              >
                Gmail / Email or User ID
              </label>
              <input
                id="event-username"
                name="username"
                type="text"
                inputMode="email"
                autoComplete="username"
                autoCapitalize="none"
                autoCorrect="off"
                spellCheck={false}
                enterKeyHint="next"
                required
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="e.g. coordinator@gmail.com or event-desk"
                className="w-full min-h-[48px] px-3.5 rounded-xl border border-slate-300 bg-white text-base text-[#0A1B42] focus:outline-none focus:ring-2 focus:ring-[#073997] focus:border-[#073997]"
              />
            </div>

            <div>
              <label
                htmlFor="event-password"
                className="block text-xs font-bold uppercase tracking-wider text-[#0A1B42] mb-1.5"
              >
                Password
              </label>
              <div className="relative">
                <input
                  id="event-password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete={needsSetup ? 'new-password' : 'current-password'}
                  autoCapitalize="none"
                  autoCorrect="off"
                  spellCheck={false}
                  enterKeyHint={needsSetup ? 'next' : 'go'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={needsSetup ? 'Min 10 chars (Aa1...)' : 'Enter password'}
                  className="w-full min-h-[48px] pl-3.5 pr-12 rounded-xl border border-slate-300 bg-white text-base text-[#0A1B42] focus:outline-none focus:ring-2 focus:ring-[#073997] focus:border-[#073997]"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-1 top-1/2 -translate-y-1/2 w-11 h-11 rounded-lg flex items-center justify-center text-slate-500 hover:text-[#073997] cursor-pointer"
                >
                  {showPassword ? (
                    <EyeOff className="w-5 h-5" aria-hidden="true" />
                  ) : (
                    <Eye className="w-5 h-5" aria-hidden="true" />
                  )}
                </button>
              </div>
              {needsSetup && (
                <p className="mt-1.5 text-[11px] text-slate-500">
                  Minimum 10 characters with uppercase, lowercase, and at least one number.
                </p>
              )}
            </div>

            {needsSetup && (
              <div>
                <label
                  htmlFor="event-confirm-password"
                  className="block text-xs font-bold uppercase tracking-wider text-[#0A1B42] mb-1.5"
                >
                  Confirm Password
                </label>
                <input
                  id="event-confirm-password"
                  name="confirmPassword"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  enterKeyHint="go"
                  required
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Re-enter password"
                  className="w-full min-h-[48px] px-3.5 rounded-xl border border-slate-300 bg-white text-base text-[#0A1B42] focus:outline-none focus:ring-2 focus:ring-[#073997] focus:border-[#073997]"
                />
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              data-testid="event-login-submit"
              className="w-full min-h-[52px] px-5 rounded-xl bg-[#FF6B00] hover:bg-[#B44300] disabled:opacity-60 text-white font-extrabold text-base tracking-tight shadow-sm transition-colors cursor-pointer flex items-center justify-center gap-2"
            >
              <ScanLine className="w-5 h-5 text-white" aria-hidden="true" />
              <span>
                {submitting
                  ? needsSetup
                    ? 'Saving Account…'
                    : 'Signing In…'
                  : needsSetup
                  ? 'Create Organizer Account & Enter'
                  : 'Log In'}
              </span>
            </button>
          </form>

          <div className="pt-2 border-t border-slate-200 flex items-center justify-between gap-2 text-xs text-slate-500">
            <span className="inline-flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-[#138808] shrink-0" aria-hidden="true" />
              <span>Encrypted Organizer Session</span>
            </span>
            <button
              type="button"
              onClick={onBackToWebsite}
              className="min-h-[44px] px-2 font-bold text-[#B44300] hover:underline cursor-pointer"
            >
              Back to Website
            </button>
          </div>
        </div>
      </main>
    </div>
  );
};
