import React, { useCallback, useEffect, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  Calendar,
  CheckCircle2,
  Copy,
  Download,
  Edit3,
  Eye,
  EyeOff,
  KeyRound,
  Plus,
  QrCode,
  RefreshCw,
  RotateCcw,
  ShieldOff,
  Users,
  X,
  XCircle
} from 'lucide-react';
import { BvaQrScannerPanel } from '../membership/BvaQrScannerPanel';
import { OpsLang, StaffProfile, opsDownloadFile, opsFetch } from './opsApi';

interface EventListItem {
  eventId: string;
  title: string;
  description: string;
  venue: string;
  startAt: string;
  endAt: string;
  startAtIst: string;
  endAtIst: string;
  status: string;
  organizerName: string;
  wardId: string | null;
  wardNumber: number | null;
  capacity: number | null;
  allowMultiSession: boolean;
  assignedStaffEmails: string[];
  uniqueCheckedIn: number;
  duplicateAttempts: number;
  failedAttempts: number;
  totalScans: number;
}

interface EventDetailResponse {
  event: {
    eventId: string;
    title: string;
    description: string;
    venue: string;
    startAt: string;
    endAt: string;
    startAtIst: string;
    endAtIst: string;
    status: string;
    organizerName: string;
    wardId: string | null;
    capacity: number | null;
    allowMultiSession: boolean;
  };
  stats: {
    uniqueCheckedIn: number;
    duplicateAttempts: number;
    failedScans: number;
    totalScans: number;
    firstCheckInIst: string | null;
    latestCheckInIst: string | null;
  };
  checkInsOverTime: Array<{ bucket: string; count: number }>;
  operatorActivity: Array<{ staffEmail: string; checkedIn: number; duplicates: number; failed: number }>;
  assignedStaff: Array<{ staffEmail: string; roleInEvent: string }>;
  availableStaff: Array<{ email: string; fullName: string; role: string }>;
  attendance: Array<{
    id: number;
    membershipCode: string;
    fullName: string;
    mobileNumber?: string | null;
    mobileMasked?: string | null;
    wardId: string | null;
    locality: string;
    recordStatus: string;
    sessionKey: string;
    checkinMethod: string;
    attendanceStatus: string;
    staffEmail: string;
    note: string;
    checkedInAtIst: string;
  }>;
  corrections: Array<{
    id: number;
    membershipCode: string;
    previousStatus: string;
    newStatus: string;
    reason: string;
    staffEmail: string;
    correctedAtIst: string;
  }>;
}

interface CheckInFeedback {
  outcome: string;
  membershipCode?: string;
  message: string;
  checkedInAtIst?: string;
  originalCheckedInAtIst?: string;
  member?: {
    membershipCode: string;
    fullName: string;
    locality: string;
    wardId: string | null;
    recordStatus: string;
    photoUrl: string | null;
  };
}

interface EventOrganizerAccountRow {
  id: number;
  username: string;
  displayName: string;
  status: 'active' | 'suspended' | string;
  credentialVersion: number;
  createdByStaffEmail: string | null;
  activeSessions: number;
  lastLoginAt: string | null;
  lastLoginAtIst: string | null;
  rotatedAt: string | null;
  createdAt: string;
  createdAtIst: string;
}

function generateStrongEventPassword(): string {
  const upper = 'ABCDEFGHJKLMNPQRSTUVWXYZ';
  const lower = 'abcdefghijkmnpqrstuvwxyz';
  const digits = '23456789';
  const special = '@#$%&*!';
  const all = upper + lower + digits + special;
  const pick = (pool: string) => {
    const arr = new Uint32Array(1);
    crypto.getRandomValues(arr);
    return pool[arr[0] % pool.length];
  };
  const chars = [pick(upper), pick(lower), pick(digits), pick(special)];
  for (let i = 0; i < 10; i++) {
    chars.push(pick(all));
  }
  for (let i = chars.length - 1; i > 0; i--) {
    const arr = new Uint32Array(1);
    crypto.getRandomValues(arr);
    const j = arr[0] % (i + 1);
    [chars[i], chars[j]] = [chars[j], chars[i]];
  }
  return chars.join('');
}

interface OpsEventsPanelProps {
  token: string;
  staff: StaffProfile;
  lang: OpsLang;
  activeCheckInEventId: string | null;
  onOpenCheckIn: (eventId: string | null) => void;
}

export const OpsEventsPanel: React.FC<OpsEventsPanelProps> = ({
  token,
  staff,
  lang,
  activeCheckInEventId,
  onOpenCheckIn
}) => {
  const tr = (en: string, mr: string) => (lang === 'mr' ? mr : en);
  const canManage = staff.permissions.includes('events:manage');
  const canCheckIn = staff.permissions.includes('events:checkin');
  const canManageEventLogins = canManage || staff.permissions.includes('staff:manage');

  const [events, setEvents] = useState<EventListItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedEventId, setSelectedEventId] = useState<string | null>(null);
  const [detail, setDetail] = useState<EventDetailResponse | null>(null);
  const [detailLoading, setDetailLoading] = useState(false);

  // Create event modal
  const [createOpen, setCreateOpen] = useState(false);
  const [createForm, setCreateForm] = useState({
    title: '',
    description: '',
    venue: '',
    organizerName: staff.fullName,
    startAt: '',
    endAt: '',
    status: 'open',
    wardId: '',
    capacity: ''
  });
  const [createBusy, setCreateBusy] = useState(false);
  const [createErr, setCreateErr] = useState<string | null>(null);

  // Manual attendance correction modal
  const [corrTarget, setCorrTarget] = useState<{ id: number; membershipCode: string; status: string } | null>(null);
  const [corrNewStatus, setCorrNewStatus] = useState<'voided' | 'corrected' | 'checked_in'>('voided');
  const [corrReason, setCorrReason] = useState('');

  // Check-In screen state
  const [manualCode, setManualCode] = useState('');
  const [sessionKey, setSessionKey] = useState('main');
  const [checkInBusy, setCheckInBusy] = useState(false);
  const [lastFeedback, setLastFeedback] = useState<CheckInFeedback | null>(null);
  const [recentSessionScans, setRecentSessionScans] = useState<CheckInFeedback[]>([]);
  const [exporting, setExporting] = useState<string | null>(null);

  // Admin-created Event Portal Logins (Password-only, Zero Authenticator)
  const [organizers, setOrganizers] = useState<EventOrganizerAccountRow[]>([]);
  const [orgEnvFallback, setOrgEnvFallback] = useState<{ configured: boolean; username: string | null }>({
    configured: false,
    username: null
  });
  const [orgLoading, setOrgLoading] = useState(false);
  const [orgError, setOrgError] = useState<string | null>(null);
  const [orgUsername, setOrgUsername] = useState('');
  const [orgDisplayName, setOrgDisplayName] = useState('');
  const [orgPassword, setOrgPassword] = useState('');
  const [orgShowPassword, setOrgShowPassword] = useState(false);
  const [orgCreateBusy, setOrgCreateBusy] = useState(false);
  const [issuedCreds, setIssuedCreds] = useState<{ username: string; password: string; action: string } | null>(null);
  const [copiedCreds, setCopiedCreds] = useState(false);
  const [resetTargetId, setResetTargetId] = useState<number | null>(null);
  const [resetPasswordVal, setResetPasswordVal] = useState('');
  const [resetBusy, setResetBusy] = useState(false);

  const loadEvents = useCallback(async () => {
    setLoading(true);
    setError(null);
    const res = await opsFetch<{ events: EventListItem[] }>('/v7/events', { token });
    setLoading(false);
    if (!res.ok || !res.data) {
      setError(res.message || 'Unable to load events.');
      return;
    }
    setEvents(res.data.events);
  }, [token]);

  const loadOrganizers = useCallback(async () => {
    if (!canManageEventLogins) return;
    setOrgLoading(true);
    setOrgError(null);
    const res = await opsFetch<{
      accounts: EventOrganizerAccountRow[];
      envFallbackConfigured: boolean;
      envFallbackUsername: string | null;
    }>('/v7/event-organizers', { token });
    setOrgLoading(false);
    if (!res.ok || !res.data) {
      setOrgError(res.message || 'Unable to load Event Portal logins.');
      return;
    }
    setOrganizers(res.data.accounts || []);
    setOrgEnvFallback({
      configured: Boolean(res.data.envFallbackConfigured),
      username: res.data.envFallbackUsername || null
    });
  }, [token, canManageEventLogins]);

  const loadEventDetail = useCallback(
    async (evId: string) => {
      setDetailLoading(true);
      const res = await opsFetch<EventDetailResponse>(`/v7/events/${encodeURIComponent(evId)}`, { token });
      setDetailLoading(false);
      if (res.ok && res.data) {
        setDetail(res.data);
      }
    },
    [token]
  );

  useEffect(() => {
    void loadEvents();
    void loadOrganizers();
  }, [loadEvents, loadOrganizers]);

  useEffect(() => {
    const idToLoad = activeCheckInEventId || selectedEventId;
    if (idToLoad) {
      void loadEventDetail(idToLoad);
    } else {
      setDetail(null);
    }
  }, [activeCheckInEventId, selectedEventId, loadEventDetail]);

  const handleCreateEvent = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreateBusy(true);
    setCreateErr(null);
    const res = await opsFetch<{ eventId: string }>('/v7/events', {
      method: 'POST',
      token,
      body: {
        ...createForm,
        capacity: createForm.capacity ? Number(createForm.capacity) : null,
        wardId: createForm.wardId.trim() || null
      }
    });
    setCreateBusy(false);
    if (!res.ok) {
      setCreateErr(res.message || 'Unable to create event.');
      return;
    }
    setCreateOpen(false);
    setCreateForm({
      title: '',
      description: '',
      venue: '',
      organizerName: staff.fullName,
      startAt: '',
      endAt: '',
      status: 'open',
      wardId: '',
      capacity: ''
    });
    await loadEvents();
    if (res.data?.eventId) setSelectedEventId(res.data.eventId);
  };

  const handleStatusChange = async (eventId: string, nextStatus: string) => {
    const res = await opsFetch(`/v7/events/${encodeURIComponent(eventId)}`, {
      method: 'PATCH',
      token,
      body: { status: nextStatus }
    });
    if (res.ok) {
      await loadEvents();
      await loadEventDetail(eventId);
    }
  };

  const submitCheckIn = async (qrOrCode: string, method: 'qr_scan' | 'manual_code') => {
    const evId = activeCheckInEventId;
    if (!evId || !qrOrCode.trim() || checkInBusy) return;
    setCheckInBusy(true);
    const res = await opsFetch<CheckInFeedback>(`/v7/events/${encodeURIComponent(evId)}/check-in`, {
      method: 'POST',
      token,
      body: {
        qrOrCode: qrOrCode.trim(),
        checkinMethod: method,
        sessionKey
      }
    });
    setCheckInBusy(false);
    const fb: CheckInFeedback =
      res.ok && res.data
        ? res.data
        : { outcome: 'error', message: res.message || 'Check-in request failed.' };
    setLastFeedback(fb);
    setRecentSessionScans((prev) => [fb, ...prev.slice(0, 14)]);
    if (method === 'manual_code') setManualCode('');
    void loadEventDetail(evId);
  };

  const handleCorrectAttendance = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!detail || !corrTarget || corrReason.trim().length < 4) return;
    const res = await opsFetch(
      `/v7/events/${encodeURIComponent(detail.event.eventId)}/attendance/${corrTarget.id}/correct`,
      {
        method: 'POST',
        token,
        body: { newStatus: corrNewStatus, reason: corrReason.trim() }
      }
    );
    if (res.ok) {
      setCorrTarget(null);
      setCorrReason('');
      await loadEventDetail(detail.event.eventId);
    }
  };

  const handleExportEvent = async (format: 'xlsx' | 'csv' | 'pdf') => {
    if (!detail) return;
    setExporting(format);
    await opsDownloadFile(`/v7/events/${encodeURIComponent(detail.event.eventId)}/export`, {
      token,
      body: { format, purpose: `Event attendance export for ${detail.event.title}` },
      fallbackFilename: `bjp-vvp-event-${detail.event.eventId}.${format}`
    });
    setExporting(null);
  };

  const handleCreateOrganizer = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canManageEventLogins || orgCreateBusy) return;
    setOrgCreateBusy(true);
    setOrgError(null);
    const submittedUsername = orgUsername.trim().toLowerCase();
    const submittedPassword = orgPassword;
    const res = await opsFetch<{ account: EventOrganizerAccountRow }>('/v7/event-organizers', {
      method: 'POST',
      token,
      body: {
        username: submittedUsername,
        displayName: orgDisplayName.trim() || 'BJP Event Coordinator',
        password: submittedPassword
      }
    });
    setOrgCreateBusy(false);
    if (!res.ok || !res.data?.account) {
      setOrgError(res.message || 'Unable to create Event Portal login.');
      return;
    }
    setIssuedCreds({
      username: res.data.account.username,
      password: submittedPassword,
      action: 'created'
    });
    setCopiedCreds(false);
    setOrgUsername('');
    setOrgDisplayName('');
    setOrgPassword('');
    await loadOrganizers();
  };

  const handleResetOrganizerPassword = async (e: React.FormEvent, acc: EventOrganizerAccountRow) => {
    e.preventDefault();
    if (!canManageEventLogins || resetBusy || !resetPasswordVal) return;
    setResetBusy(true);
    setOrgError(null);
    const nextPw = resetPasswordVal;
    const res = await opsFetch<{ account: EventOrganizerAccountRow }>(
      `/v7/event-organizers/${acc.id}`,
      {
        method: 'PATCH',
        token,
        body: { newPassword: nextPw }
      }
    );
    setResetBusy(false);
    if (!res.ok) {
      setOrgError(res.message || 'Unable to reset organizer password.');
      return;
    }
    setIssuedCreds({
      username: acc.username,
      password: nextPw,
      action: 'password reset'
    });
    setCopiedCreds(false);
    setResetTargetId(null);
    setResetPasswordVal('');
    await loadOrganizers();
  };

  const handleToggleOrganizerStatus = async (acc: EventOrganizerAccountRow) => {
    if (!canManageEventLogins) return;
    setOrgError(null);
    const nextStatus = acc.status === 'active' ? 'suspended' : 'active';
    const res = await opsFetch(`/v7/event-organizers/${acc.id}`, {
      method: 'PATCH',
      token,
      body: { status: nextStatus }
    });
    if (!res.ok) {
      setOrgError(res.message || 'Unable to update organizer status.');
      return;
    }
    await loadOrganizers();
  };

  const handleRevokeOrganizerSessions = async (acc: EventOrganizerAccountRow) => {
    if (!canManageEventLogins) return;
    setOrgError(null);
    const res = await opsFetch(`/v7/event-organizers/${acc.id}/revoke-sessions`, {
      method: 'POST',
      token
    });
    if (!res.ok) {
      setOrgError(res.message || 'Unable to revoke organizer sessions.');
      return;
    }
    await loadOrganizers();
  };

  const handleCopyIssuedCredentials = async () => {
    if (!issuedCreds) return;
    const text = `BJP VVP Event Portal Login (/event/login)\nGmail / User ID: ${issuedCreds.username}\nPassword: ${issuedCreds.password}\n(No Authenticator / 2FA code required)`;
    try {
      await navigator.clipboard.writeText(text);
      setCopiedCreds(true);
      window.setTimeout(() => setCopiedCreds(false), 2500);
    } catch {
      setCopiedCreds(false);
    }
  };

  // =========================================================================
  // DEDICATED AUTHENTICATED EVENT QR CHECK-IN VIEW (/ops/events/:eventId/check-in)
  // =========================================================================
  if (activeCheckInEventId) {
    return (
      <div data-testid="ops-event-checkin-view" className="space-y-4">
        <div className="bg-white border border-slate-200 rounded-xl p-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => {
                setSelectedEventId(activeCheckInEventId);
                onOpenCheckIn(null);
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-xs font-bold text-[#10285D] cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Back to Event
            </button>
            <div>
              <h2 className="text-base font-extrabold text-[#10285D]">
                Live QR Check-In · {detail?.event.title || activeCheckInEventId}
              </h2>
              <p className="text-xs text-slate-500">
                {detail
                  ? `${detail.event.venue} · Status: ${detail.event.status.toUpperCase()} · Unique Checked In: ${detail.stats.uniqueCheckedIn}`
                  : 'Loading event check-in counter...'}
              </p>
            </div>
          </div>

          {detail && (
            <div className="flex items-center gap-3 text-xs tabular-nums">
              <span className="px-2.5 py-1 rounded-lg bg-emerald-50 border border-emerald-200 font-extrabold text-emerald-800">
                Checked In: {detail.stats.uniqueCheckedIn}
              </span>
              <span className="px-2.5 py-1 rounded-lg bg-amber-50 border border-amber-200 font-bold text-amber-800">
                Duplicates: {detail.stats.duplicateAttempts}
              </span>
            </div>
          )}
        </div>

        {/* Instant Visual Check-In Result Banner */}
        {lastFeedback && (
          <div
            data-testid="ops-checkin-feedback"
            className={`rounded-xl border-2 p-4 flex flex-wrap items-center justify-between gap-4 ${
              lastFeedback.outcome === 'checked_in'
                ? 'bg-emerald-50 border-emerald-500 text-emerald-950'
                : lastFeedback.outcome === 'duplicate'
                ? 'bg-amber-50 border-amber-500 text-amber-950'
                : 'bg-rose-50 border-rose-500 text-rose-950'
            }`}
          >
            <div className="flex items-center gap-3">
              {lastFeedback.outcome === 'checked_in' ? (
                <CheckCircle2 className="w-8 h-8 text-emerald-600 shrink-0" />
              ) : lastFeedback.outcome === 'duplicate' ? (
                <AlertTriangle className="w-8 h-8 text-amber-600 shrink-0" />
              ) : (
                <XCircle className="w-8 h-8 text-rose-600 shrink-0" />
              )}
              <div>
                <p className="text-sm font-extrabold uppercase tracking-wide">
                  {lastFeedback.outcome === 'checked_in'
                    ? 'CHECKED IN SUCCESSFULLY'
                    : lastFeedback.outcome === 'duplicate'
                    ? 'ALREADY CHECKED IN'
                    : lastFeedback.outcome.replace('_', ' ').toUpperCase()}
                </p>
                <p className="text-xs font-semibold mt-0.5">{lastFeedback.message}</p>
                {lastFeedback.member && (
                  <p className="text-xs font-mono mt-1">
                    {lastFeedback.member.membershipCode} · {lastFeedback.member.fullName} · {lastFeedback.member.locality}
                  </p>
                )}
              </div>
            </div>
            {lastFeedback.member?.photoUrl && (
              <img
                src={lastFeedback.member.photoUrl}
                alt={lastFeedback.member.fullName}
                className="w-14 h-16 object-cover rounded-lg border border-slate-300 bg-white"
              />
            )}
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {/* Authenticated Camera QR Scanner */}
          <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-3">
            <h3 className="text-xs font-extrabold uppercase text-[#10285D] flex items-center gap-1.5">
              <QrCode className="w-4 h-4 text-[#073997]" />
              Camera / Image QR Scanner (Staff Authenticated)
            </h3>
            <BvaQrScannerPanel
              currentLang={lang === 'mr' ? 'mr' : 'en'}
              onCodeDetected={(code) => {
                void submitCheckIn(code, 'qr_scan');
              }}
            />
          </div>

          {/* Manual Membership ID Check-In + Recent Scan Feed */}
          <div className="space-y-4">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                void submitCheckIn(manualCode, 'manual_code');
              }}
              className="bg-white border border-slate-200 rounded-xl p-4 space-y-3"
            >
              <h3 className="text-xs font-extrabold uppercase text-[#10285D]">
                Manual Membership ID Entry
              </h3>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={manualCode}
                  onChange={(e) => setManualCode(e.target.value.toUpperCase())}
                  placeholder="Enter BJPVV-XXXXX / BVA-XXXXX or paste QR URL..."
                  className="flex-1 h-10 px-3 rounded-lg border border-slate-300 font-mono text-sm"
                />
                <button
                  type="submit"
                  disabled={checkInBusy || !manualCode.trim()}
                  className="h-10 px-4 rounded-lg bg-[#073997] hover:bg-[#10285D] text-white text-xs font-extrabold disabled:opacity-50 cursor-pointer"
                >
                  {checkInBusy ? 'Checking...' : 'Check In'}
                </button>
              </div>
              {detail?.event.allowMultiSession && (
                <div className="flex items-center gap-2 text-xs">
                  <label className="font-bold text-slate-600">Session Key:</label>
                  <input
                    type="text"
                    value={sessionKey}
                    onChange={(e) => setSessionKey(e.target.value)}
                    className="h-8 px-2 rounded border border-slate-300 font-mono text-xs w-40"
                  />
                </div>
              )}
            </form>

            <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-2">
              <h3 className="text-xs font-extrabold uppercase text-[#10285D]">
                Recent Check-In Feed (This Station)
              </h3>
              {recentSessionScans.length === 0 ? (
                <p className="text-xs text-slate-500">Scan a member QR code or enter a Membership ID to begin.</p>
              ) : (
                <div className="divide-y divide-slate-100 text-xs max-h-72 overflow-y-auto">
                  {recentSessionScans.map((s, i) => (
                    <div key={i} className="py-2 flex items-center justify-between gap-2">
                      <div className="min-w-0">
                        <span className="font-mono font-bold text-[#10285D]">
                          {s.membershipCode || 'INVALID'}
                        </span>{' '}
                        <span className="text-slate-600">{s.member?.fullName || s.message}</span>
                      </div>
                      <span
                        className={`px-2 py-0.5 rounded text-[10px] font-extrabold uppercase shrink-0 ${
                          s.outcome === 'checked_in'
                            ? 'bg-emerald-50 text-emerald-700'
                            : s.outcome === 'duplicate'
                            ? 'bg-amber-50 text-amber-800'
                            : 'bg-rose-50 text-rose-700'
                        }`}
                      >
                        {s.outcome}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  }

  // =========================================================================
  // EVENT DETAIL DASHBOARD
  // =========================================================================
  if (selectedEventId && detail) {
    return (
      <div className="space-y-4">
        <div className="bg-white border border-slate-200 rounded-xl p-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSelectedEventId(null)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-xs font-bold text-[#10285D] cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              All Events
            </button>
            <div>
              <h2 className="text-base font-extrabold text-[#10285D]">{detail.event.title}</h2>
              <p className="text-xs text-slate-500">
                {detail.event.eventId} · {detail.event.venue} · {detail.event.startAtIst}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {canManage && (
              <select
                value={detail.event.status}
                onChange={(e) => void handleStatusChange(detail.event.eventId, e.target.value)}
                className="h-9 px-2.5 rounded-lg border border-slate-300 bg-white text-xs font-bold text-[#10285D]"
              >
                <option value="draft">Draft</option>
                <option value="scheduled">Scheduled</option>
                <option value="open">Open for Check-In</option>
                <option value="closed">Closed</option>
                <option value="cancelled">Cancelled</option>
              </select>
            )}
            {canCheckIn && (
              <button
                type="button"
                onClick={() => onOpenCheckIn(detail.event.eventId)}
                className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-lg bg-[#073997] hover:bg-[#10285D] text-white text-xs font-extrabold cursor-pointer"
              >
                <QrCode className="w-3.5 h-3.5" />
                Open Live QR Check-In
              </button>
            )}
            {canManage &&
              (['xlsx', 'csv', 'pdf'] as const).map((fmt) => (
                <button
                  key={fmt}
                  type="button"
                  disabled={exporting !== null}
                  onClick={() => void handleExportEvent(fmt)}
                  className="inline-flex items-center gap-1 h-9 px-2.5 rounded-lg border border-slate-300 bg-white text-xs font-bold text-slate-700 uppercase cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  {fmt}
                </button>
              ))}
          </div>
        </div>

        {/* Event Stats */}
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
          {[
            { label: 'Unique Checked In', val: detail.stats.uniqueCheckedIn, tone: 'text-emerald-700' },
            { label: 'Duplicate Attempts', val: detail.stats.duplicateAttempts, tone: 'text-amber-700' },
            { label: 'Failed Scans', val: detail.stats.failedScans, tone: 'text-rose-700' },
            { label: 'Total Scans', val: detail.stats.totalScans, tone: 'text-[#073997]' },
            { label: 'Capacity', val: detail.event.capacity ?? 'Unlimited', tone: 'text-slate-800' }
          ].map((k) => (
            <div key={k.label} className="bg-white border border-slate-200 rounded-xl p-3.5">
              <p className="text-[11px] font-bold text-slate-500">{k.label}</p>
              <p className={`text-2xl font-extrabold tabular-nums mt-1 ${k.tone}`}>{k.val}</p>
            </div>
          ))}
        </div>

        {/* Attendance List */}
        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="px-4 py-3 border-b border-slate-200 flex items-center justify-between">
            <h3 className="text-xs font-extrabold uppercase text-[#10285D]">
              Attendance Register ({detail.attendance.length})
            </h3>
            <button
              type="button"
              onClick={() => void loadEventDetail(detail.event.eventId)}
              className="inline-flex items-center gap-1 text-xs font-bold text-[#073997] cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5" /> Refresh
            </button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead className="bg-slate-50 border-b border-slate-200 text-[11px] font-bold text-slate-500 text-left">
                <tr>
                  <th className="px-3 py-2">Membership ID</th>
                  <th className="px-3 py-2">Member Name</th>
                  <th className="px-3 py-2">Mobile Number</th>
                  <th className="px-3 py-2">Locality / Ward</th>
                  <th className="px-3 py-2">Method</th>
                  <th className="px-3 py-2">Status</th>
                  <th className="px-3 py-2">Checked In (IST)</th>
                  <th className="px-3 py-2">Staff</th>
                  {canManage && <th className="px-3 py-2 text-right">Action</th>}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {detailLoading ? (
                  <tr>
                    <td colSpan={9} className="px-4 py-8 text-center text-slate-500">Loading attendance...</td>
                  </tr>
                ) : detail.attendance.length === 0 ? (
                  <tr>
                    <td colSpan={9} className="px-4 py-8 text-center text-slate-500">
                      No members checked in yet. Launch Live QR Check-In to scan attendees.
                    </td>
                  </tr>
                ) : (
                  detail.attendance.map((a) => (
                    <tr key={a.id}>
                      <td className="px-3 py-2 font-mono font-bold text-[#073997]">{a.membershipCode}</td>
                      <td className="px-3 py-2 font-bold text-[#15243A]">{a.fullName}</td>
                      <td className="px-3 py-2 font-mono font-semibold text-[#15243A] whitespace-nowrap tabular-nums">
                        {a.mobileNumber || a.mobileMasked || '—'}
                      </td>
                      <td className="px-3 py-2 text-slate-600">{a.locality} {a.wardId ? `(${a.wardId})` : ''}</td>
                      <td className="px-3 py-2 font-mono text-[11px]">{a.checkinMethod}</td>
                      <td className="px-3 py-2 font-bold">{a.attendanceStatus}</td>
                      <td className="px-3 py-2 tabular-nums text-slate-600">{a.checkedInAtIst}</td>
                      <td className="px-3 py-2 text-slate-600">{a.staffEmail}</td>
                      {canManage && (
                        <td className="px-3 py-2 text-right">
                          <button
                            type="button"
                            onClick={() => {
                              setCorrTarget({ id: a.id, membershipCode: a.membershipCode, status: a.attendanceStatus });
                              setCorrNewStatus(a.attendanceStatus === 'voided' ? 'checked_in' : 'voided');
                              setCorrReason('');
                            }}
                            className="inline-flex items-center gap-1 px-2 py-1 rounded border border-slate-300 text-[11px] font-bold text-slate-700 cursor-pointer"
                          >
                            <Edit3 className="w-3 h-3" /> Correct
                          </button>
                        </td>
                      )}
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Manual Attendance Correction Modal */}
        {corrTarget && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
            <form
              onSubmit={(e) => void handleCorrectAttendance(e)}
              className="bg-white border border-slate-200 rounded-xl max-w-md w-full p-5 space-y-3 text-xs"
            >
              <div className="flex items-center justify-between">
                <h4 className="text-sm font-extrabold text-[#10285D]">
                  Audited Attendance Correction · {corrTarget.membershipCode}
                </h4>
                <button type="button" onClick={() => setCorrTarget(null)} className="cursor-pointer">
                  <X className="w-4 h-4 text-slate-400" />
                </button>
              </div>
              <div>
                <label className="block font-bold text-slate-600 mb-1">New Attendance Status</label>
                <select
                  value={corrNewStatus}
                  onChange={(e) => setCorrNewStatus(e.target.value as 'voided' | 'corrected' | 'checked_in')}
                  className="w-full h-9 px-2.5 rounded-lg border border-slate-300 bg-white"
                >
                  <option value="voided">Voided (Remove from attendance count)</option>
                  <option value="corrected">Corrected (Valid with note)</option>
                  <option value="checked_in">Checked In (Restore)</option>
                </select>
              </div>
              <div>
                <label className="block font-bold text-slate-600 mb-1">Mandatory Audit Reason *</label>
                <input
                  type="text"
                  required
                  minLength={4}
                  value={corrReason}
                  onChange={(e) => setCorrReason(e.target.value)}
                  placeholder="e.g. Accidental scan at wrong gate"
                  className="w-full h-9 px-2.5 rounded-lg border border-slate-300"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setCorrTarget(null)}
                  className="px-3 py-1.5 rounded-lg border border-slate-300 font-bold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-3.5 py-1.5 rounded-lg bg-[#073997] text-white font-bold cursor-pointer"
                >
                  Apply Correction
                </button>
              </div>
            </form>
          </div>
        )}
      </div>
    );
  }

  // =========================================================================
  // EVENTS LIST VIEW
  // =========================================================================
  return (
    <div data-testid="ops-events-list" className="space-y-4">
      <div className="bg-white border border-slate-200 rounded-xl p-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-extrabold text-[#10285D]">
            {tr('Events & QR Attendance Management', 'कार्यक्रम आणि QR उपस्थिती व्यवस्थापन')}
          </h2>
          <p className="text-xs text-slate-500">
            Create events, open staff-authenticated QR check-in counters, prevent duplicate check-ins automatically, and export attendance reports.
          </p>
        </div>

        {canManage && (
          <button
            type="button"
            onClick={() => setCreateOpen(true)}
            className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-lg bg-[#073997] hover:bg-[#10285D] text-white text-xs font-extrabold cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            Create Event
          </button>
        )}
      </div>

      {error && (
        <div className="bg-rose-50 border border-rose-200 rounded-xl p-4 text-xs font-semibold text-rose-800">
          {error}
        </div>
      )}

      {loading ? (
        <div className="bg-white border border-slate-200 rounded-xl p-8 text-center text-xs text-slate-500">
          Loading events...
        </div>
      ) : events.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-xl p-8 text-center space-y-2">
          <Calendar className="w-8 h-8 text-slate-300 mx-auto" />
          <p className="text-sm font-bold text-[#10285D]">No events scheduled yet</p>
          <p className="text-xs text-slate-500">
            Create a BJP rally, ward meeting, or convention to start live QR membership attendance tracking.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {events.map((ev) => (
            <div
              key={ev.eventId}
              className="bg-white border border-slate-200 rounded-xl p-4 flex flex-col justify-between gap-3"
            >
              <div className="space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-[11px] font-bold text-[#073997]">{ev.eventId}</span>
                  <span
                    className={`px-2 py-0.5 rounded text-[10px] font-extrabold uppercase ${
                      ev.status === 'open'
                        ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                        : ev.status === 'scheduled'
                        ? 'bg-blue-50 text-blue-700 border border-blue-200'
                        : 'bg-slate-100 text-slate-600'
                    }`}
                  >
                    {ev.status}
                  </span>
                </div>
                <h3 className="text-sm font-extrabold text-[#10285D]">{ev.title}</h3>
                <p className="text-xs text-slate-600">{ev.venue}</p>
                <p className="text-[11px] text-slate-500 tabular-nums">
                  {ev.startAtIst} → {ev.endAtIst}
                </p>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3">
                <div className="flex items-center gap-3 text-xs tabular-nums">
                  <span className="inline-flex items-center gap-1 font-extrabold text-emerald-700">
                    <Users className="w-3.5 h-3.5" /> {ev.uniqueCheckedIn} checked in
                  </span>
                  <span className="text-amber-700 font-semibold">{ev.duplicateAttempts} dup</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setSelectedEventId(ev.eventId)}
                    className="px-3 py-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-xs font-bold text-[#10285D] cursor-pointer"
                  >
                    Dashboard
                  </button>
                  {canCheckIn && (
                    <button
                      type="button"
                      onClick={() => onOpenCheckIn(ev.eventId)}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#073997] text-white text-xs font-bold cursor-pointer"
                    >
                      <QrCode className="w-3.5 h-3.5" />
                      Check-In
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* ADMIN-CREATED EVENT PORTAL LOGINS (PASSWORD ONLY — ZERO AUTHENTICATOR) */}
      {canManageEventLogins && (
        <section
          data-testid="ops-event-portal-logins"
          className="bg-white border border-slate-200 rounded-xl overflow-hidden"
        >
          <div className="px-4 sm:px-5 py-3.5 border-b border-slate-200 bg-[#F7F9FC] flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-sm font-extrabold text-[#10285D] flex items-center gap-2">
                <KeyRound className="w-4 h-4 text-[#073997]" />
                <span>
                  {tr(
                    'Event Portal Logins (Gmail / User ID + Password Only)',
                    'इव्हेंट पोर्टल लॉगिन (Gmail / युझर आयडी व पासवर्ड)'
                  )}
                </span>
                <span className="px-2 py-0.5 rounded bg-emerald-50 border border-emerald-200 text-[10px] font-bold uppercase text-emerald-800">
                  {tr('Zero Authenticator', 'ऑथेंटिकेटर नाही')}
                </span>
              </h3>
              <p className="text-xs text-slate-600 mt-0.5">
                {tr(
                  'Create or reset Gmail / Email / User ID logins for /event/login. Organizers sign in directly with password only — no TOTP authenticator app required.',
                  '/event/login साठी Gmail किंवा युझर आयडी आणि पासवर्ड तयार करा किंवा रीसेट करा. यासाठी ऑथेंटिकेटर कोड लागत नाही.'
                )}
              </p>
            </div>
            <button
              type="button"
              onClick={() => void loadOrganizers()}
              className="p-2 rounded-lg border border-slate-300 bg-white text-slate-700 hover:bg-slate-50 cursor-pointer"
              aria-label="Refresh event portal logins"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${orgLoading ? 'animate-spin' : ''}`} />
            </button>
          </div>

          <div className="p-4 sm:p-5 space-y-4">
            {orgEnvFallback.configured && orgEnvFallback.username && (
              <div className="rounded-lg bg-blue-50/70 border border-blue-200 px-3.5 py-2 text-xs text-[#10285D]">
                Environment organizer fallback is also active for{' '}
                <span className="font-mono font-bold">{orgEnvFallback.username}</span>. Database organizer profiles created below work alongside it cleanly.
              </div>
            )}

            {orgError && (
              <div className="rounded-lg bg-rose-50 border border-rose-200 px-3.5 py-2.5 text-xs font-semibold text-rose-800">
                {orgError}
              </div>
            )}

            {issuedCreds && (
              <div
                data-testid="event-org-credentials-banner"
                className="rounded-xl bg-emerald-50 border border-emerald-300 p-3.5 flex flex-wrap items-center justify-between gap-3 text-xs text-emerald-950"
              >
                <div className="space-y-1">
                  <p className="font-extrabold flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-700" />
                    <span>
                      Event Portal credentials {issuedCreds.action} (share securely with coordinator — shown once)
                    </span>
                  </p>
                  <p className="font-mono text-[11.5px]">
                    Login ID: <strong>{issuedCreds.username}</strong> · Password:{' '}
                    <strong>{issuedCreds.password}</strong> · URL: <strong>/event/login</strong>
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => void handleCopyIssuedCredentials()}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white font-bold cursor-pointer"
                  >
                    <Copy className="w-3.5 h-3.5" />
                    <span>{copiedCreds ? 'Copied!' : 'Copy Credentials'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setIssuedCreds(null)}
                    aria-label="Dismiss credentials banner"
                    className="p-1.5 rounded-lg text-emerald-800 hover:bg-emerald-100 cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}

            {/* Create New Event Portal Login Form */}
            <form
              onSubmit={handleCreateOrganizer}
              data-testid="create-event-organizer-form"
              className="rounded-xl border border-slate-200 bg-[#FAFBFD] p-3.5 space-y-3"
            >
              <p className="text-xs font-extrabold text-[#10285D]">
                {tr('Create New Event Portal Profile', 'नवीन इव्हेंट पोर्टल लॉगिन तयार करा')}
              </p>
              <div className="grid grid-cols-1 md:grid-cols-12 gap-2.5 items-end">
                <div className="md:col-span-4">
                  <label className="block text-[11px] font-bold text-slate-600 mb-1">
                    Gmail / Email or User ID *
                  </label>
                  <input
                    type="text"
                    required
                    data-testid="event-org-username-input"
                    value={orgUsername}
                    onChange={(e) => setOrgUsername(e.target.value)}
                    placeholder="e.g. coordinator@gmail.com"
                    className="w-full h-9 px-2.5 rounded-lg border border-slate-300 bg-white text-xs text-[#15243A]"
                  />
                </div>
                <div className="md:col-span-3">
                  <label className="block text-[11px] font-bold text-slate-600 mb-1">
                    Display Name
                  </label>
                  <input
                    type="text"
                    data-testid="event-org-display-input"
                    value={orgDisplayName}
                    onChange={(e) => setOrgDisplayName(e.target.value)}
                    placeholder="e.g. Virar West Event Desk"
                    className="w-full h-9 px-2.5 rounded-lg border border-slate-300 bg-white text-xs text-[#15243A]"
                  />
                </div>
                <div className="md:col-span-3">
                  <div className="flex items-center justify-between mb-1">
                    <label className="text-[11px] font-bold text-slate-600">Password (10+ chars) *</label>
                    <button
                      type="button"
                      data-testid="event-org-generate-pw"
                      onClick={() => {
                        setOrgPassword(generateStrongEventPassword());
                        setOrgShowPassword(true);
                      }}
                      className="text-[10.5px] font-bold text-[#073997] hover:underline cursor-pointer"
                    >
                      Generate Strong
                    </button>
                  </div>
                  <div className="relative">
                    <input
                      type={orgShowPassword ? 'text' : 'password'}
                      required
                      minLength={10}
                      data-testid="event-org-password-input"
                      value={orgPassword}
                      onChange={(e) => setOrgPassword(e.target.value)}
                      placeholder="Aa1... (10+ chars)"
                      className="w-full h-9 pl-2.5 pr-8 rounded-lg border border-slate-300 bg-white text-xs text-[#15243A]"
                    />
                    <button
                      type="button"
                      onClick={() => setOrgShowPassword((v) => !v)}
                      aria-label={orgShowPassword ? 'Hide password' : 'Show password'}
                      className="absolute right-1 top-1/2 -translate-y-1/2 p-1 text-slate-500 hover:text-[#073997] cursor-pointer"
                    >
                      {orgShowPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                    </button>
                  </div>
                </div>
                <div className="md:col-span-2">
                  <button
                    type="submit"
                    disabled={orgCreateBusy}
                    data-testid="event-org-create-btn"
                    className="w-full h-9 px-3 rounded-lg bg-[#073997] hover:bg-[#10285D] disabled:opacity-50 text-white text-xs font-extrabold cursor-pointer whitespace-nowrap"
                  >
                    {orgCreateBusy ? 'Saving...' : 'Create Login'}
                  </button>
                </div>
              </div>
            </form>

            {/* Organizer Profiles List */}
            {orgLoading ? (
              <p className="text-xs text-slate-500 py-2">Loading Event Portal logins…</p>
            ) : organizers.length === 0 ? (
              <p className="text-xs text-slate-500 py-2">
                No database Event Portal profiles created yet. Use the form above to issue a Gmail / User ID and password.
              </p>
            ) : (
              <div className="overflow-x-auto border border-slate-200 rounded-xl">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 border-b border-slate-200 text-[11px] font-bold text-slate-600">
                    <tr>
                      <th className="px-3 py-2">Gmail / User ID</th>
                      <th className="px-3 py-2">Display Name</th>
                      <th className="px-3 py-2">Status</th>
                      <th className="px-3 py-2">Active Sessions</th>
                      <th className="px-3 py-2">Last Login (IST)</th>
                      <th className="px-3 py-2">Created By</th>
                      <th className="px-3 py-2 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {organizers.map((acc) => (
                      <React.Fragment key={acc.id}>
                        <tr data-testid={`event-org-row-${acc.id}`} className="hover:bg-slate-50/70">
                          <td className="px-3 py-2.5 font-mono font-bold text-[#073997]">{acc.username}</td>
                          <td className="px-3 py-2.5 font-semibold text-[#15243A]">{acc.displayName}</td>
                          <td className="px-3 py-2.5">
                            <span
                              className={`px-2 py-0.5 rounded text-[10px] font-extrabold uppercase ${
                                acc.status === 'active'
                                  ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                  : 'bg-rose-50 text-rose-700 border border-rose-200'
                              }`}
                            >
                              {acc.status}
                            </span>
                          </td>
                          <td className="px-3 py-2.5 tabular-nums font-semibold text-slate-700">
                            {acc.activeSessions}
                          </td>
                          <td className="px-3 py-2.5 text-slate-500 tabular-nums">
                            {acc.lastLoginAtIst || 'Never'}
                          </td>
                          <td className="px-3 py-2.5 text-slate-500">{acc.createdByStaffEmail || 'Setup'}</td>
                          <td className="px-3 py-2.5 text-right whitespace-nowrap">
                            <div className="inline-flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => {
                                  setResetTargetId(resetTargetId === acc.id ? null : acc.id);
                                  setResetPasswordVal('');
                                }}
                                className="inline-flex items-center gap-1 px-2 py-1 rounded border border-slate-300 bg-white hover:bg-slate-50 text-[11px] font-bold text-slate-700 cursor-pointer"
                              >
                                <RotateCcw className="w-3 h-3" />
                                Reset PW
                              </button>
                              <button
                                type="button"
                                onClick={() => void handleToggleOrganizerStatus(acc)}
                                className="px-2 py-1 rounded border border-slate-300 bg-white hover:bg-slate-50 text-[11px] font-bold text-slate-700 cursor-pointer"
                              >
                                {acc.status === 'active' ? 'Suspend' : 'Activate'}
                              </button>
                              {acc.activeSessions > 0 && (
                                <button
                                  type="button"
                                  onClick={() => void handleRevokeOrganizerSessions(acc)}
                                  className="inline-flex items-center gap-1 px-2 py-1 rounded border border-rose-200 bg-rose-50 hover:bg-rose-100 text-[11px] font-bold text-rose-800 cursor-pointer"
                                >
                                  <ShieldOff className="w-3 h-3" />
                                  Revoke
                                </button>
                              )}
                            </div>
                          </td>
                        </tr>
                        {resetTargetId === acc.id && (
                          <tr className="bg-amber-50/50">
                            <td colSpan={7} className="px-3 py-2.5">
                              <form
                                onSubmit={(e) => void handleResetOrganizerPassword(e, acc)}
                                className="flex flex-wrap items-center gap-2"
                              >
                                <span className="font-bold text-[#10285D]">
                                  New Password for {acc.username}:
                                </span>
                                <input
                                  type="text"
                                  required
                                  minLength={10}
                                  value={resetPasswordVal}
                                  onChange={(e) => setResetPasswordVal(e.target.value)}
                                  placeholder="Enter new 10+ char password"
                                  className="h-8 px-2.5 rounded border border-slate-300 bg-white text-xs w-56"
                                />
                                <button
                                  type="button"
                                  onClick={() => setResetPasswordVal(generateStrongEventPassword())}
                                  className="px-2.5 h-8 rounded border border-slate-300 bg-white text-[11px] font-bold text-[#073997] cursor-pointer"
                                >
                                  Generate
                                </button>
                                <button
                                  type="submit"
                                  disabled={resetBusy}
                                  className="px-3 h-8 rounded bg-[#073997] text-white text-xs font-bold cursor-pointer"
                                >
                                  {resetBusy ? 'Saving...' : 'Save & Revoke Old Sessions'}
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setResetTargetId(null)}
                                  className="px-2.5 h-8 rounded border border-slate-300 bg-white text-xs font-semibold cursor-pointer"
                                >
                                  Cancel
                                </button>
                              </form>
                            </td>
                          </tr>
                        )}
                      </React.Fragment>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </section>
      )}

      {/* CREATE EVENT MODAL */}
      {createOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <form
            onSubmit={(e) => void handleCreateEvent(e)}
            className="bg-white border border-slate-200 rounded-2xl max-w-lg w-full p-5 space-y-3 text-xs shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
              <h3 className="text-sm font-extrabold text-[#10285D]">Create New BJP Event</h3>
              <button type="button" onClick={() => setCreateOpen(false)} className="cursor-pointer">
                <X className="w-4 h-4 text-slate-400" />
              </button>
            </div>
            {createErr && (
              <div className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-rose-800 font-semibold">
                {createErr}
              </div>
            )}
            <div>
              <label className="block font-bold text-slate-600 mb-1">Event Title *</label>
              <input
                type="text"
                required
                value={createForm.title}
                onChange={(e) => setCreateForm((f) => ({ ...f, title: e.target.value }))}
                placeholder="e.g. Virar West Karyakarta Melava 2026"
                className="w-full h-9 px-2.5 rounded-lg border border-slate-300"
              />
            </div>
            <div>
              <label className="block font-bold text-slate-600 mb-1">Venue / Location *</label>
              <input
                type="text"
                required
                value={createForm.venue}
                onChange={(e) => setCreateForm((f) => ({ ...f, venue: e.target.value }))}
                placeholder="e.g. Viva College Ground, Virar West"
                className="w-full h-9 px-2.5 rounded-lg border border-slate-300"
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block font-bold text-slate-600 mb-1">Start Date &amp; Time *</label>
                <input
                  type="datetime-local"
                  required
                  value={createForm.startAt}
                  onChange={(e) => setCreateForm((f) => ({ ...f, startAt: e.target.value }))}
                  className="w-full h-9 px-2.5 rounded-lg border border-slate-300"
                />
              </div>
              <div>
                <label className="block font-bold text-slate-600 mb-1">End Date &amp; Time *</label>
                <input
                  type="datetime-local"
                  required
                  value={createForm.endAt}
                  onChange={(e) => setCreateForm((f) => ({ ...f, endAt: e.target.value }))}
                  className="w-full h-9 px-2.5 rounded-lg border border-slate-300"
                />
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block font-bold text-slate-600 mb-1">Initial Status</label>
                <select
                  value={createForm.status}
                  onChange={(e) => setCreateForm((f) => ({ ...f, status: e.target.value }))}
                  className="w-full h-9 px-2 rounded-lg border border-slate-300 bg-white"
                >
                  <option value="open">Open (Ready)</option>
                  <option value="scheduled">Scheduled</option>
                  <option value="draft">Draft</option>
                </select>
              </div>
              <div>
                <label className="block font-bold text-slate-600 mb-1">Ward Scope (Optional)</label>
                <input
                  type="text"
                  value={createForm.wardId}
                  onChange={(e) => setCreateForm((f) => ({ ...f, wardId: e.target.value }))}
                  placeholder="e.g. VVCMC-W01"
                  className="w-full h-9 px-2.5 rounded-lg border border-slate-300"
                />
              </div>
              <div>
                <label className="block font-bold text-slate-600 mb-1">Capacity (Optional)</label>
                <input
                  type="number"
                  min={1}
                  value={createForm.capacity}
                  onChange={(e) => setCreateForm((f) => ({ ...f, capacity: e.target.value }))}
                  placeholder="Unlimited"
                  className="w-full h-9 px-2.5 rounded-lg border border-slate-300"
                />
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setCreateOpen(false)}
                className="px-4 py-2 rounded-lg border border-slate-300 font-bold cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={createBusy}
                className="px-4 py-2 rounded-lg bg-[#073997] text-white font-extrabold disabled:opacity-50 cursor-pointer"
              >
                {createBusy ? 'Creating...' : 'Create Event'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
