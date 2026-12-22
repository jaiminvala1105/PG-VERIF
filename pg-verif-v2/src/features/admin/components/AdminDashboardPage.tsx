import React from 'react';
import { Link } from 'react-router-dom';
import {
  Users,
  Building,
  ShieldAlert,
  ArrowRight,
  RefreshCw,
  AlertCircle,
} from 'lucide-react';
import { Button, Skeleton } from '@/components/ui';
import { useAuth } from '@/features/auth';
import { useAdminDashboardStats } from '../useAdmin';

export const AdminDashboardPage: React.FC = () => {
  const { user, profile } = useAuth();
  const { data: stats, isLoading, isError, error, refetch } = useAdminDashboardStats();

  const adminName = profile?.fullName || user?.displayName || 'Administrator';

  if (isLoading) {
    return (
      <div className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-6 lg:px-8">
        <Skeleton className="h-10 w-64 rounded-lg" />
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Skeleton className="h-28 rounded-lg" />
          <Skeleton className="h-28 rounded-lg" />
          <Skeleton className="h-28 rounded-lg" />
          <Skeleton className="h-28 rounded-lg" />
        </div>
        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          <Skeleton className="h-52 rounded-lg" />
          <Skeleton className="h-52 rounded-lg" />
          <Skeleton className="h-52 rounded-lg" />
        </div>
      </div>
    );
  }

  if (isError || !stats) {
    return (
      <div className="mx-auto max-w-md px-4 py-16 text-center">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-lg border border-rose-200 bg-rose-50 text-rose-600">
          <AlertCircle className="h-6 w-6" aria-hidden="true" />
        </div>
        <h2 className="mt-4 text-lg font-semibold text-slate-900">
          Failed to load platform statistics
        </h2>
        <p className="mt-1 text-xs text-slate-500">
          {error instanceof Error ? error.message : 'Please check your connection and retry.'}
        </p>
        <div className="mt-6">
          <Button variant="outline" size="sm" onClick={() => refetch()} className="gap-2">
            <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Retry</span>
          </Button>
        </div>
      </div>
    );
  }

  const allAccountsCount = stats.totalUsers + stats.totalOwners + stats.totalAdmins;

  return (
    <div className="mx-auto max-w-7xl space-y-10 px-4 py-8 sm:px-6 lg:px-8">
      <header className="flex flex-col gap-4 border-b border-slate-200 pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[var(--color-seal)]">
            ADMINISTRATION
          </p>
          <h1 className="mt-1.5 text-balance text-2xl font-semibold tracking-tight text-slate-950 sm:text-3xl">
            Platform Oversight
          </h1>
          <p className="mt-1.5 text-xs text-slate-600 sm:text-sm">
            Signed in as <span className="font-medium text-slate-900">{adminName}</span>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Link to="/admin/pgs">
            <Button variant="primary" size="sm" className="gap-1.5 text-xs">
              <Building className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Moderate PGs</span>
            </Button>
          </Link>
          <Link to="/admin/users">
            <Button variant="outline" size="sm" className="gap-1.5 text-xs">
              <Users className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Manage Users</span>
            </Button>
          </Link>
          <Link to="/admin/complaints">
            <Button variant="outline" size="sm" className="gap-1.5 text-xs">
              <ShieldAlert className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Resolve Complaints</span>
            </Button>
          </Link>
        </div>
      </header>

      {/* Number-led metrics */}
      <section aria-label="Platform summary statistics">
        <h2 className="mb-3 text-xs font-semibold uppercase tracking-wider text-slate-500">
          Platform Summary
        </h2>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-lg border border-slate-200 bg-white p-5">
            <p className="text-xs font-medium text-slate-500">Total Accounts</p>
            <p className="mt-2 font-mono text-3xl font-semibold text-slate-950 tabular-nums">
              {allAccountsCount}
            </p>
            <p className="mt-3 border-t border-slate-100 pt-2 text-[11px] text-slate-500">
              {stats.totalUsers} Users · {stats.totalOwners} Owners · {stats.totalAdmins} Admins
            </p>
          </div>

          <div className="rounded-lg border border-slate-200 bg-white p-5">
            <p className="text-xs font-medium text-slate-500">Accommodations</p>
            <p className="mt-2 font-mono text-3xl font-semibold text-slate-950 tabular-nums">
              {stats.totalPGs}
            </p>
            <p className="mt-3 border-t border-slate-100 pt-2 text-[11px] text-slate-500">
              <span className="font-medium text-emerald-700">{stats.verifiedPGs} Verified</span> ·{' '}
              <span className="font-medium text-amber-700">{stats.pendingPGs} Pending</span>
            </p>
          </div>

          <div className="rounded-lg border border-slate-200 bg-white p-5">
            <p className="text-xs font-medium text-slate-500">Tenant Tickets</p>
            <p className="mt-2 font-mono text-3xl font-semibold text-slate-950 tabular-nums">
              {stats.totalComplaints}
            </p>
            <p className="mt-3 border-t border-slate-100 pt-2 text-[11px] text-slate-500">
              <span className="font-medium text-rose-700">{stats.activeComplaints} Active</span> ·{' '}
              <span>{stats.totalComplaints - stats.activeComplaints} Closed</span>
            </p>
          </div>

          <div className="rounded-lg border border-amber-200 bg-amber-50/40 p-5">
            <p className="text-xs font-medium text-amber-900">Moderation Queue</p>
            <p className="mt-2 font-mono text-3xl font-semibold text-amber-950 tabular-nums">
              {stats.pendingPGs}
            </p>
            <p className="mt-3 border-t border-amber-200/60 pt-2 text-[11px] text-amber-800">
              {stats.pendingPGs === 0
                ? 'All submissions reviewed'
                : `${stats.pendingPGs} listings awaiting review`}
            </p>
          </div>
        </div>
      </section>

      {/* Administrative Modules */}
      <section aria-label="Administrative modules">
        <h2 className="mb-3 text-xs font-semibold uppercase tracking-wider text-slate-500">
          Modules
        </h2>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
          <Link
            to="/admin/pgs"
            className="group flex flex-col justify-between rounded-lg border border-slate-200 bg-white p-6 transition-colors hover:border-indigo-300"
          >
            <div>
              <div className="flex items-center justify-between">
                <Building className="h-5 w-5 text-indigo-600" aria-hidden="true" />
                <span className="font-mono text-xs font-medium text-amber-800">
                  {stats.pendingPGs} pending
                </span>
              </div>
              <h3 className="mt-4 text-base font-semibold text-slate-900 group-hover:text-indigo-600">
                PG Moderation
              </h3>
              <p className="mt-1.5 text-pretty text-xs leading-relaxed text-slate-600">
                Inspect submitted amenities and pricing, and approve or reject listings.
              </p>
            </div>
            <div className="mt-6 flex items-center justify-between border-t border-slate-100 pt-3 text-xs font-medium text-slate-700 group-hover:text-indigo-600">
              <span>Open Moderation Queue</span>
              <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
            </div>
          </Link>

          <Link
            to="/admin/users"
            className="group flex flex-col justify-between rounded-lg border border-slate-200 bg-white p-6 transition-colors hover:border-indigo-300"
          >
            <div>
              <div className="flex items-center justify-between">
                <Users className="h-5 w-5 text-indigo-600" aria-hidden="true" />
                <span className="font-mono text-xs font-medium text-slate-500">
                  {allAccountsCount} accounts
                </span>
              </div>
              <h3 className="mt-4 text-base font-semibold text-slate-900 group-hover:text-indigo-600">
                User &amp; Role Directory
              </h3>
              <p className="mt-1.5 text-pretty text-xs leading-relaxed text-slate-600">
                Filter accounts by role and manage transitions between User and Owner access.
              </p>
            </div>
            <div className="mt-6 flex items-center justify-between border-t border-slate-100 pt-3 text-xs font-medium text-slate-700 group-hover:text-indigo-600">
              <span>Open User Directory</span>
              <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
            </div>
          </Link>

          <Link
            to="/admin/complaints"
            className="group flex flex-col justify-between rounded-lg border border-slate-200 bg-white p-6 transition-colors hover:border-indigo-300"
          >
            <div>
              <div className="flex items-center justify-between">
                <ShieldAlert className="h-5 w-5 text-indigo-600" aria-hidden="true" />
                <span className="font-mono text-xs font-medium text-rose-700">
                  {stats.activeComplaints} active
                </span>
              </div>
              <h3 className="mt-4 text-base font-semibold text-slate-900 group-hover:text-indigo-600">
                Dispute Resolution
              </h3>
              <p className="mt-1.5 text-pretty text-xs leading-relaxed text-slate-600">
                Inspect SLA deadlines, review resolution timelines, and close resolved tickets.
              </p>
            </div>
            <div className="mt-6 flex items-center justify-between border-t border-slate-100 pt-3 text-xs font-medium text-slate-700 group-hover:text-indigo-600">
              <span>Open Resolution Center</span>
              <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
            </div>
          </Link>
        </div>
      </section>
    </div>
  );
};
