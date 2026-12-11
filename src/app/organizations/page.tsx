'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  Building2,
  Plus,
  ShieldCheck,
  AlertTriangle,
  Clock,
  CheckCircle2,
  Lock,
  Download,
  Trash2,
  LogOut,
  Info,
  RefreshCw,
  Phone,
  User,
  MapPin,
  SlidersHorizontal,
  Check,
  Minus,
  KeyRound,
  GraduationCap,
  Briefcase,
  Home,
  ChevronDown,
} from 'lucide-react';
import { apiClient, type UserOrganizationConnection } from '@/lib/api-client';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { Skeleton } from '@/components/ui/Skeleton';
import { useToast } from '@/components/Toast';

const SCOPE_DETAILS: Record<string, { label: string; short: string; desc: string; icon: any }> = {
  profile: {
    label: 'Your name and photo',
    short: 'Name & photo',
    desc: 'Safety officers see your real name and photo instead of an anonymous placeholder.',
    icon: User,
  },
  contact_info: {
    label: 'Phone number and email',
    short: 'Phone & email',
    desc: 'Your organisation’s safety team can see your phone number and verified email so they can reach you.',
    icon: Phone,
  },
  location_sharing: {
    label: 'Live location during campus hours',
    short: 'Live location',
    desc: 'Campus safety officers can see your live location during campus hours for preventive patrols.',
    icon: MapPin,
  },
};

const SCOPE_KEYS = Object.keys(SCOPE_DETAILS);

function orgTypeIcon(type?: string) {
  const t = (type || '').toLowerCase();
  if (t.includes('college') || t.includes('school') || t.includes('univ') || t.includes('campus')) return GraduationCap;
  if (t.includes('company') || t.includes('work') || t.includes('corporate')) return Briefcase;
  if (t.includes('resid') || t.includes('society') || t.includes('apartment')) return Home;
  return Building2;
}

function formatDate(value?: string) {
  if (!value) return 'Recently';
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return 'Recently';
  return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
}

function formatRole(role?: string) {
  if (!role) return 'Member';
  const r = role.toLowerCase().replace(/_/g, ' ');
  return r.charAt(0).toUpperCase() + r.slice(1);
}

/** A small on/off switch, matching the brand blue. */
function Toggle({
  checked,
  disabled,
  label,
  onChange,
}: {
  checked: boolean;
  disabled?: boolean;
  label: string;
  onChange: (next: boolean) => void;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 ${
        checked ? 'bg-brand' : 'bg-slate-200'
      } ${disabled ? 'opacity-60 cursor-not-allowed' : 'cursor-pointer'}`}
    >
      <span
        className={`inline-block h-5 w-5 rounded-full bg-white shadow-sm transition-transform ${
          checked ? 'translate-x-[22px]' : 'translate-x-0.5'
        }`}
      />
    </button>
  );
}

/** One permission row with an icon, a description and a switch. */
function ScopeRow({
  scope,
  checked,
  locked,
  onChange,
}: {
  scope: string;
  checked: boolean;
  locked?: boolean;
  onChange: (next: boolean) => void;
}) {
  const info = SCOPE_DETAILS[scope];
  const Icon = info.icon;
  return (
    <div className="flex items-start gap-3.5 rounded-2xl border border-slate-200/80 bg-white p-4">
      <div
        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
          checked ? 'bg-brand-tint text-brand' : 'bg-mist text-slate-400'
        }`}
      >
        <Icon className="h-4 w-4" />
      </div>
      <div className="min-w-0 flex-1">
        <div className="text-sm font-semibold text-ink">{info.label}</div>
        <p className="mt-0.5 text-xs leading-relaxed text-slate-500">{info.desc}</p>
        {locked && (
          <p className="mt-1.5 inline-flex items-center gap-1 text-[11px] font-medium text-slate-400">
            <Lock className="h-3 w-3" />
            Required while you are a member
          </p>
        )}
      </div>
      <Toggle checked={checked} disabled={locked} label={info.label} onChange={onChange} />
    </div>
  );
}

function StatusPill({ org }: { org: UserOrganizationConnection }) {
  const isPending = org.status?.toLowerCase() === 'pending';
  const isSuspended = org.orgStatus?.toLowerCase() === 'suspended';
  if (isPending) {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-2.5 py-1 text-[11px] font-semibold text-amber-800 ring-1 ring-amber-200">
        <Clock className="h-3 w-3" />
        Awaiting approval
      </span>
    );
  }
  if (isSuspended) {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-red-50 px-2.5 py-1 text-[11px] font-semibold text-red-700 ring-1 ring-red-200">
        <AlertTriangle className="h-3 w-3" />
        Suspended
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-semibold text-emerald-700 ring-1 ring-emerald-200">
      <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
      Connected
    </span>
  );
}

function OrgCardSkeleton() {
  return (
    <div className="rounded-3xl border border-slate-200/80 bg-white p-6 space-y-5">
      <div className="flex items-center gap-4">
        <Skeleton className="h-12 w-12 rounded-2xl" />
        <div className="flex-1 space-y-2">
          <Skeleton className="h-4 w-1/2" />
          <Skeleton className="h-3 w-1/3" />
        </div>
      </div>
      <div className="flex gap-2">
        <Skeleton className="h-7 w-24 rounded-full" />
        <Skeleton className="h-7 w-24 rounded-full" />
        <Skeleton className="h-7 w-24 rounded-full" />
      </div>
      <Skeleton className="h-9 w-full rounded-full" />
    </div>
  );
}

export default function UserOrganizationsPage() {
  const { showToast } = useToast();
  const [orgs, setOrgs] = useState<UserOrganizationConnection[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Join Modal State
  const [isJoinOpen, setIsJoinOpen] = useState(false);
  const [joinCode, setJoinCode] = useState('');
  const [isInviteToken, setIsInviteToken] = useState(false);
  const [joinConsents, setJoinConsents] = useState<Record<string, boolean>>({
    profile: true,
    contact_info: true,
    location_sharing: false,
  });
  const [joining, setJoining] = useState(false);
  const [joinError, setJoinError] = useState<string | null>(null);
  const [joinSuccess, setJoinSuccess] = useState<string | null>(null);

  // Consents Modal State
  const [selectedOrg, setSelectedOrg] = useState<UserOrganizationConnection | null>(null);
  const [consentModalOpen, setConsentModalOpen] = useState(false);
  const [activeConsents, setActiveConsents] = useState<Record<string, boolean>>({});
  const [updatingConsents, setUpdatingConsents] = useState(false);
  const [consentMessage, setConsentMessage] = useState<{ ok: boolean; text: string } | null>(null);

  // Leave / Erase State
  const [actionOrg, setActionOrg] = useState<UserOrganizationConnection | null>(null);
  const [isLeaveModalOpen, setIsLeaveModalOpen] = useState(false);
  const [isEraseModalOpen, setIsEraseModalOpen] = useState(false);
  const [performingAction, setPerformingAction] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);

  // Which card's "More" menu is open
  const [menuOrgId, setMenuOrgId] = useState<number | null>(null);

  useEffect(() => {
    if (menuOrgId === null) return;
    const close = (e: MouseEvent) => {
      if (!(e.target as HTMLElement).closest('[data-org-menu]')) setMenuOrgId(null);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenuOrgId(null);
    };
    document.addEventListener('mousedown', close);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', close);
      document.removeEventListener('keydown', onKey);
    };
  }, [menuOrgId]);

  const loadOrganizations = async (showRefresh = false) => {
    if (showRefresh) setRefreshing(true); else setLoading(true);
    setError(null);

    const res = await apiClient.getMyOrganizations(true);
    setLoading(false);
    setRefreshing(false);

    if (res.ok && res.data) {
      setOrgs(res.data);
    } else {
      setError(res.error || 'Failed to load your organizations.');
    }
  };

  useEffect(() => {
    loadOrganizations();
  }, []);

  const openJoin = () => {
    setJoinError(null);
    setJoinSuccess(null);
    setIsJoinOpen(true);
  };

  const handleOpenConsents = (org: UserOrganizationConnection) => {
    setSelectedOrg(org);
    const map: Record<string, boolean> = {};
    // Only the scopes shown on screen. SOS alerts are never shared with organisations, so the
    // old "location during an SOS" permission is no longer offered.
    org.consents.forEach((c) => {
      if (c.scope in SCOPE_DETAILS) map[c.scope] = c.isGranted;
    });
    SCOPE_KEYS.forEach((s) => {
      if (map[s] === undefined) map[s] = false;
    });
    setActiveConsents(map);
    setConsentMessage(null);
    setConsentModalOpen(true);
  };

  const handleSaveConsents = async () => {
    if (!selectedOrg) return;
    setUpdatingConsents(true);
    setConsentMessage(null);

    const updates = Object.entries(activeConsents).map(([scope, granted]) => ({
      scope,
      granted,
    }));

    const res = await apiClient.updateOrganizationConsents(selectedOrg.organizationId, updates);
    setUpdatingConsents(false);

    if (res.ok && res.data) {
      setConsentMessage({ ok: true, text: 'Saved. Your changes take effect right away.' });
      loadOrganizations(true);
    } else {
      setConsentMessage({ ok: false, text: res.error || 'Failed to update consents.' });
    }
  };

  const handleJoin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!joinCode.trim()) return;

    setJoining(true);
    setJoinError(null);
    setJoinSuccess(null);

    const grantedScopes = Object.entries(joinConsents)
      .filter(([_, v]) => v)
      .map(([k]) => k);

    let res;
    if (isInviteToken || joinCode.trim().startsWith('sabhi_inv_')) {
      res = await apiClient.joinOrganizationByInvite(joinCode.trim(), grantedScopes);
    } else {
      res = await apiClient.joinOrganizationByCode(joinCode.trim(), grantedScopes);
    }

    setJoining(false);

    if (res.ok) {
      const data = res.data as any;
      if (data?.isPendingApproval) {
        setJoinSuccess('Request sent. An administrator of the organisation will review it.');
      } else {
        setJoinSuccess('You have joined the organisation.');
      }
      setJoinCode('');
      loadOrganizations(true);
      setTimeout(() => {
        setIsJoinOpen(false);
        setJoinSuccess(null);
      }, 2000);
    } else {
      setJoinError(res.error || 'Failed to join organization. Please verify your code.');
    }
  };

  const handleExportData = async (org: UserOrganizationConnection) => {
    const res = await apiClient.exportOrganizationData(org.organizationId);
    if (res.ok && res.data) {
      const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(res.data, null, 2));
      const downloadAnchor = document.createElement('a');
      downloadAnchor.setAttribute('href', dataStr);
      downloadAnchor.setAttribute('download', `DPDP_Export_${org.organizationSlug}_${new Date().toISOString().slice(0, 10)}.json`);
      document.body.appendChild(downloadAnchor);
      downloadAnchor.click();
      downloadAnchor.remove();
    } else {
      showToast(res.error || 'Failed to export data.', 'error');
    }
  };

  const handleConfirmLeave = async () => {
    if (!actionOrg) return;
    setPerformingAction(true);
    setActionError(null);

    const res = await apiClient.leaveOrganization(actionOrg.organizationId);
    setPerformingAction(false);

    if (res.ok) {
      setIsLeaveModalOpen(false);
      setActionOrg(null);
      loadOrganizations(true);
    } else {
      setActionError(res.error || 'Could not leave organization.');
    }
  };

  const handleConfirmErase = async () => {
    if (!actionOrg) return;
    setPerformingAction(true);
    setActionError(null);

    const res = await apiClient.eraseOrganizationData(actionOrg.organizationId);
    setPerformingAction(false);

    if (res.ok) {
      setIsEraseModalOpen(false);
      setActionOrg(null);
      loadOrganizations(true);
    } else {
      setActionError(res.error || 'Could not process data erasure.');
    }
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 border-b border-slate-200">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold tracking-[-0.02em] text-ink">
            My organisations
          </h1>
          <p className="mt-1 text-sm text-slate-500 max-w-xl">
            Your college, workplace or residential campus. Get their safety updates, and choose exactly what
            they can see about you.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => loadOrganizations(true)}
            disabled={loading || refreshing}
            className="h-[42px] w-[42px] flex items-center justify-center rounded-full border border-slate-200 bg-white text-slate-500 hover:text-ink hover:border-slate-300 transition disabled:opacity-50"
            title="Refresh"
            aria-label="Refresh organisations"
          >
            <RefreshCw className={`h-4 w-4 ${refreshing ? 'animate-spin' : ''}`} />
          </button>
          <Button variant="primary" onClick={openJoin} leftIcon={<Plus className="h-4 w-4" />}>
            Join organisation
          </Button>
        </div>
      </div>

      {/* Privacy promise */}
      <div className="flex items-start gap-3 rounded-2xl border border-blue-100 bg-brand-tint/60 px-4 py-3.5">
        <ShieldCheck className="h-5 w-5 shrink-0 text-brand mt-0.5" />
        <p className="text-sm leading-relaxed text-slate-700">
          <span className="font-semibold text-ink">Your SOS alerts stay private.</span> Organisations only see
          what you allow below, and you can change or withdraw it any time under the DPDP Act 2023.
        </p>
      </div>

      {error && (
        <div className="flex items-start gap-3 rounded-2xl border border-red-200 bg-red-50 p-4 text-red-800">
          <AlertTriangle className="h-5 w-5 shrink-0 text-red-600 mt-0.5" />
          <div className="flex-1 text-sm font-medium">{error}</div>
          <Button variant="outline" size="sm" onClick={() => loadOrganizations(true)}>
            Try again
          </Button>
        </div>
      )}

      {loading ? (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <OrgCardSkeleton />
          <OrgCardSkeleton />
        </div>
      ) : orgs.length === 0 ? (
        !error && (
          <div className="rounded-3xl border-2 border-dashed border-slate-200 bg-white px-6 py-12 sm:py-16 text-center">
            <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-tint text-brand">
              <Building2 className="h-7 w-7" />
            </div>
            <h2 className="font-display text-xl font-bold text-ink">You haven’t joined an organisation yet</h2>
            <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-slate-500">
              Ask your college, HR team or campus safety coordinator for a join code or invite link, then add it
              here to get their safety updates.
            </p>
            <div className="mt-7 flex flex-col sm:flex-row items-center justify-center gap-3">
              <Button variant="primary" onClick={openJoin} leftIcon={<KeyRound className="h-4 w-4" />}>
                Enter a join code
              </Button>
              <Link
                href="/organization-request"
                className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-full border border-slate-200 bg-white px-5 py-2.5 text-sm font-semibold text-ink transition hover:border-slate-300 hover:bg-mist"
              >
                Register your organisation
              </Link>
            </div>
          </div>
        )
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {orgs.map((org) => {
            const isPending = org.status?.toLowerCase() === 'pending';
            const isSuspended = org.orgStatus?.toLowerCase() === 'suspended';
            const granted = new Set(org.consents.filter((c) => c.isGranted).map((c) => c.scope));
            const TypeIcon = orgTypeIcon(org.organizationType);

            return (
              <article
                key={org.organizationId}
                className="flex flex-col rounded-3xl border border-slate-200/80 bg-white shadow-[0_1px_2px_rgba(11,22,48,0.04)] transition hover:shadow-[0_1px_2px_rgba(11,22,48,0.04),0_12px_32px_-16px_rgba(11,22,48,0.15)]"
              >
                {/* Identity */}
                <div className="flex items-start gap-4 p-5 sm:p-6">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-brand-tint text-brand font-display text-base font-extrabold">
                    {org.organizationName.slice(0, 2).toUpperCase()}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-3">
                      <h2 className="font-display text-lg font-bold leading-snug text-ink">
                        {org.organizationName}
                      </h2>
                      <div className="shrink-0 pt-0.5">
                        <StatusPill org={org} />
                      </div>
                    </div>
                    <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-500">
                      <span className="inline-flex items-center gap-1 capitalize">
                        <TypeIcon className="h-3.5 w-3.5" />
                        {org.organizationType || 'Campus'}
                      </span>
                      <span className="text-slate-300">•</span>
                      <span>{formatRole(org.role)}</span>
                      <span className="text-slate-300">•</span>
                      <span>{isPending ? 'Requested' : 'Joined'} {formatDate(org.joinedAt)}</span>
                    </div>
                  </div>
                </div>

                {/* Notices */}
                {(isPending || isSuspended) && (
                  <div className="px-5 sm:px-6 -mt-1 mb-4">
                    {isPending ? (
                      <div className="flex items-start gap-2 rounded-xl bg-amber-50 px-3.5 py-2.5 text-xs leading-relaxed text-amber-900">
                        <Info className="h-4 w-4 shrink-0 text-amber-600 mt-px" />
                        <span>
                          Your request is with the organisation’s admins. You’ll start getting their safety updates
                          once they approve it.
                        </span>
                      </div>
                    ) : (
                      <div className="flex items-start gap-2 rounded-xl bg-red-50 px-3.5 py-2.5 text-xs leading-relaxed text-red-800">
                        <AlertTriangle className="h-4 w-4 shrink-0 text-red-600 mt-px" />
                        <span>This organisation is suspended, so its safety updates are paused for now.</span>
                      </div>
                    )}
                  </div>
                )}

                {/* What they can see */}
                <div className="mx-5 sm:mx-6 mb-5 rounded-2xl bg-mist p-4">
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-[11px] font-bold uppercase tracking-[0.12em] text-slate-500">
                      What they can see
                    </span>
                    <span className="text-[11px] font-medium text-slate-400">
                      {SCOPE_KEYS.filter((k) => granted.has(k)).length} of {SCOPE_KEYS.length} shared
                    </span>
                  </div>
                  <ul className="mt-3 flex flex-wrap gap-2">
                    {SCOPE_KEYS.map((key) => {
                      const on = granted.has(key);
                      return (
                        <li
                          key={key}
                          className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium ${
                            on
                              ? 'border border-slate-200 bg-white text-ink'
                              : 'border border-dashed border-slate-300 text-slate-400'
                          }`}
                        >
                          {on ? (
                            <Check className="h-3.5 w-3.5 text-emerald-600" />
                          ) : (
                            <Minus className="h-3.5 w-3.5" />
                          )}
                          {SCOPE_DETAILS[key].short}
                        </li>
                      );
                    })}
                  </ul>
                </div>

                {/* Actions */}
                <div className="mt-auto flex items-center justify-between gap-2 px-5 sm:px-6 py-4 border-t border-slate-100">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleOpenConsents(org)}
                    leftIcon={<SlidersHorizontal className="h-3.5 w-3.5" />}
                  >
                    Manage permissions
                  </Button>
                  <div className="relative" data-org-menu>
                    <button
                      type="button"
                      onClick={() => setMenuOrgId(menuOrgId === org.organizationId ? null : org.organizationId)}
                      aria-haspopup="menu"
                      aria-expanded={menuOrgId === org.organizationId}
                      className="inline-flex min-h-[34px] items-center gap-1 rounded-full px-3 text-xs font-semibold text-slate-600 transition hover:bg-mist hover:text-ink"
                    >
                      More
                      <ChevronDown className={`h-3.5 w-3.5 transition-transform ${menuOrgId === org.organizationId ? 'rotate-180' : ''}`} />
                    </button>
                    {menuOrgId === org.organizationId && (
                      <div
                        role="menu"
                        className="absolute right-0 bottom-full mb-2 z-20 w-60 overflow-hidden rounded-2xl border border-slate-200 bg-white p-1.5 shadow-[0_20px_50px_-20px_rgba(11,22,48,0.35)]"
                      >
                        <button
                          type="button"
                          role="menuitem"
                          onClick={() => {
                            setMenuOrgId(null);
                            handleExportData(org);
                          }}
                          className="flex w-full items-start gap-2.5 rounded-xl px-3 py-2.5 text-left transition hover:bg-mist"
                        >
                          <Download className="h-4 w-4 shrink-0 text-slate-500 mt-px" />
                          <span>
                            <span className="block text-sm font-semibold text-ink">Export my data</span>
                            <span className="block text-[11px] text-slate-500">Download what they hold about you</span>
                          </span>
                        </button>
                        <button
                          type="button"
                          role="menuitem"
                          onClick={() => {
                            setMenuOrgId(null);
                            setActionOrg(org);
                            setActionError(null);
                            setIsLeaveModalOpen(true);
                          }}
                          className="flex w-full items-start gap-2.5 rounded-xl px-3 py-2.5 text-left transition hover:bg-mist"
                        >
                          <LogOut className="h-4 w-4 shrink-0 text-slate-500 mt-px" />
                          <span>
                            <span className="block text-sm font-semibold text-ink">Leave</span>
                            <span className="block text-[11px] text-slate-500">Stop getting their safety updates</span>
                          </span>
                        </button>
                        <div className="my-1 h-px bg-slate-100" />
                        <button
                          type="button"
                          role="menuitem"
                          onClick={() => {
                            setMenuOrgId(null);
                            setActionOrg(org);
                            setActionError(null);
                            setIsEraseModalOpen(true);
                          }}
                          className="flex w-full items-start gap-2.5 rounded-xl px-3 py-2.5 text-left transition hover:bg-red-50"
                        >
                          <Trash2 className="h-4 w-4 shrink-0 text-red-600 mt-px" />
                          <span>
                            <span className="block text-sm font-semibold text-red-700">Erase my data &amp; leave</span>
                            <span className="block text-[11px] text-red-600/80">Your DPDP right to erasure</span>
                          </span>
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Register an organisation */}
      {!loading && orgs.length > 0 && (
        <p className="text-center text-xs text-slate-500">
          Run a college, company or residential society?{' '}
          <Link href="/organization-request" className="font-semibold text-brand hover:underline">
            Register your organisation
          </Link>
        </p>
      )}

      {/* ─── JOIN ORGANISATION MODAL ─── */}
      <Modal
        isOpen={isJoinOpen}
        onClose={() => setIsJoinOpen(false)}
        title="Join an organisation"
        description="Enter the join code or invite link you were given."
      >
        <form onSubmit={handleJoin} className="space-y-5">
          {joinError && (
            <div className="flex items-start gap-2 rounded-2xl border border-red-200 bg-red-50 p-3.5 text-sm text-red-800">
              <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
              <span>{joinError}</span>
            </div>
          )}
          {joinSuccess && (
            <div className="flex items-start gap-2 rounded-2xl border border-emerald-200 bg-emerald-50 p-3.5 text-sm text-emerald-800">
              <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5" />
              <span>{joinSuccess}</span>
            </div>
          )}

          <div>
            <label htmlFor="join-code" className="mb-1.5 block text-sm font-semibold text-ink">
              Join code or invite link
            </label>
            <input
              id="join-code"
              type="text"
              value={joinCode}
              onChange={(e) => {
                setJoinCode(e.target.value);
                if (e.target.value.startsWith('sabhi_inv_')) setIsInviteToken(true);
              }}
              placeholder="e.g. CAMPUS-8492"
              className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 font-mono text-sm uppercase text-ink placeholder:font-sans placeholder:normal-case placeholder:text-slate-400 focus:border-transparent focus:outline-none focus:ring-2 focus:ring-brand"
              required
              autoFocus
            />
            <p className="mt-1.5 text-xs text-slate-500">
              Your college admin, HR team or campus safety coordinator can give you one.
            </p>
          </div>

          <div>
            <div className="mb-2.5 flex items-center gap-2">
              <Lock className="h-4 w-4 text-brand" />
              <span className="text-sm font-semibold text-ink">What this organisation can see</span>
            </div>
            <div className="space-y-2.5">
              {SCOPE_KEYS.map((key) => (
                <ScopeRow
                  key={key}
                  scope={key}
                  checked={joinConsents[key] ?? false}
                  onChange={(next) => setJoinConsents((prev) => ({ ...prev, [key]: next }))}
                />
              ))}
            </div>
            <p className="mt-2.5 text-xs text-slate-500">You can change these any time after joining.</p>
          </div>

          <div className="flex items-center justify-end gap-2 pt-1">
            <Button type="button" variant="ghost" onClick={() => setIsJoinOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" loading={joining}>
              {joining ? 'Joining…' : 'Join organisation'}
            </Button>
          </div>
        </form>
      </Modal>

      {/* ─── CONSENT MANAGEMENT MODAL ─── */}
      <Modal
        isOpen={consentModalOpen && !!selectedOrg}
        onClose={() => setConsentModalOpen(false)}
        title="Manage permissions"
        description={selectedOrg ? `What ${selectedOrg.organizationName} can see about you` : undefined}
      >
        <div className="space-y-4">
          <div className="flex items-start gap-2 rounded-2xl bg-brand-tint/70 p-3.5 text-xs leading-relaxed text-slate-700">
            <Info className="h-4 w-4 shrink-0 text-brand mt-px" />
            <span>
              Turning something off takes effect immediately. It is removed from the safety team’s screens right
              away (DPDP Act 2023, Section 6).
            </span>
          </div>

          {consentMessage && (
            <div
              className={`flex items-center gap-2 rounded-2xl border p-3 text-sm font-medium ${
                consentMessage.ok
                  ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                  : 'border-red-200 bg-red-50 text-red-800'
              }`}
            >
              {consentMessage.ok ? (
                <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
              ) : (
                <AlertTriangle className="h-4 w-4 shrink-0 text-red-600" />
              )}
              <span>{consentMessage.text}</span>
            </div>
          )}

          <div className="space-y-2.5">
            {SCOPE_KEYS.map((key) => (
              <ScopeRow
                key={key}
                scope={key}
                locked={key === 'profile'}
                checked={key === 'profile' ? true : activeConsents[key] ?? false}
                onChange={(next) => setActiveConsents((prev) => ({ ...prev, [key]: next }))}
              />
            ))}
          </div>

          <div className="flex items-center justify-end gap-2 border-t border-slate-100 pt-4">
            <Button type="button" variant="ghost" onClick={() => setConsentModalOpen(false)}>
              Close
            </Button>
            <Button type="button" variant="primary" onClick={handleSaveConsents} loading={updatingConsents}>
              {updatingConsents ? 'Saving…' : 'Save changes'}
            </Button>
          </div>
        </div>
      </Modal>

      {/* ─── LEAVE MODAL ─── */}
      <Modal
        isOpen={isLeaveModalOpen && !!actionOrg}
        onClose={() => setIsLeaveModalOpen(false)}
        title={actionOrg ? `Leave ${actionOrg.organizationName}?` : 'Leave organisation?'}
        size="sm"
      >
        <div className="space-y-5">
          <p className="text-sm leading-relaxed text-slate-600">
            You’ll stop getting their safety updates, and their responders will no longer be assigned to your
            emergencies. You can rejoin later with a new code.
          </p>
          {actionError && (
            <div className="flex items-center gap-2 rounded-2xl border border-red-200 bg-red-50 p-3 text-sm text-red-800">
              <AlertTriangle className="h-4 w-4 shrink-0" />
              <span>{actionError}</span>
            </div>
          )}
          <div className="flex items-center justify-end gap-2">
            <Button variant="ghost" onClick={() => setIsLeaveModalOpen(false)}>
              Cancel
            </Button>
            <Button variant="primary" className="bg-ink! hover:bg-ink-soft!" onClick={handleConfirmLeave} loading={performingAction}>
              {performingAction ? 'Leaving…' : 'Leave'}
            </Button>
          </div>
        </div>
      </Modal>

      {/* ─── ERASE & LEAVE MODAL (DPDP) ─── */}
      <Modal
        isOpen={isEraseModalOpen && !!actionOrg}
        onClose={() => setIsEraseModalOpen(false)}
        title="Erase your data and leave?"
        size="sm"
      >
        <div className="space-y-5">
          <div className="flex items-start gap-3 rounded-2xl border border-red-200 bg-red-50 p-4">
            <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-red-600" />
            <p className="text-sm leading-relaxed text-red-900">
              This withdraws every permission, deletes your member details and removes you from{' '}
              <span className="font-semibold">{actionOrg?.organizationName}</span> for good. It can’t be undone.
            </p>
          </div>
          {actionError && (
            <div className="flex items-center gap-2 rounded-2xl border border-red-200 bg-red-50 p-3 text-sm text-red-800">
              <AlertTriangle className="h-4 w-4 shrink-0" />
              <span>{actionError}</span>
            </div>
          )}
          <div className="flex items-center justify-end gap-2">
            <Button variant="ghost" onClick={() => setIsEraseModalOpen(false)}>
              Cancel
            </Button>
            <Button variant="emergency" onClick={handleConfirmErase} loading={performingAction}>
              {performingAction ? 'Erasing…' : 'Erase my data'}
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
