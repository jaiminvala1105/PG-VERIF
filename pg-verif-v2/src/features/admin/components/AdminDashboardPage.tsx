import React from 'react';
import { Link } from 'react-router-dom';
import {
  ShieldCheck,
  Users,
  Building,
  ShieldAlert,
  Clock,
  CheckCircle2,
  ArrowRight,
  RefreshCw,
  AlertCircle,
  UserCheck,
} from 'lucide-react';
import { Button, Skeleton, Badge } from '@/components/ui';
import { useAuth } from '@/features/auth';
import { useAdminDashboardStats } from '../useAdmin';

export const AdminDashboardPage: React.FC = () => {
  const { user, profile } = useAuth();
  const { data: stats, isLoading, isError, error, refetch } = useAdminDashboardStats();

  const adminName = profile?.fullName || user?.displayName || 'System Administrator';

  if (isLoading) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-6">
        <Skeleton className="h-10 w-64 rounded-xl" />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <Skeleton className="h-32 rounded-2xl" />
          <Skeleton className="h-32 rounded-2xl" />
          <Skeleton className="h-32 rounded-2xl" />
          <Skeleton className="h-32 rounded-2xl" />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Skeleton className="h-64 rounded-2xl" />
          <Skeleton className="h-64 rounded-2xl" />
        </div>
      </div>
    );
  }

  if (isError || !stats) {
    return (
      <div className="mx-auto max-w-md px-4 py-16 text-center">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-rose-50 text-rose-600">
          <AlertCircle className="h-6 w-6" />
        </div>
        <h2 className="mt-4 text-lg font-bold text-slate-900">
          Failed to load platform statistics
        </h2>
        <p className="mt-1 text-xs text-slate-500">
          {error instanceof Error ? error.message : 'Please check your connection and retry.'}
        </p>
        <div className="mt-6">
          <Button variant="outline" size="sm" onClick={() => refetch()} className="gap-2">
            <RefreshCw className="h-3.5 w-3.5" />
            <span>Retry</span>
          </Button>
        </div>
      </div>
    );
  }

  const allAccountsCount = stats.totalUsers + stats.totalOwners + stats.totalAdmins;

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-8">
      {/* Header Banner */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="flex items-center gap-4">
            <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-purple-50 text-purple-600 border border-purple-100">
              <ShieldCheck className="h-8 w-8" />
            </span>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
                  Platform Administration
                </h1>
                <Badge variant="default" size="sm">
                  Super Admin
                </Badge>
              </div>
              <p className="mt-1 text-xs sm:text-sm text-slate-500">
                Logged in as <span className="font-semibold text-slate-700">{adminName}</span>. Global platform oversight, metrics, and permissions management.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Link to="/admin/pgs">
              <Button variant="primary" size="sm" className="gap-1.5 text-xs bg-purple-600 hover:bg-purple-700">
                <Building className="h-3.5 w-3.5" />
                <span>Moderate PGs</span>
              </Button>
            </Link>
            <Link to="/admin/users">
              <Button variant="outline" size="sm" className="gap-1.5 text-xs">
                <Users className="h-3.5 w-3.5" />
                <span>Manage Users</span>
              </Button>
            </Link>
            <Link to="/admin/complaints">
              <Button variant="outline" size="sm" className="gap-1.5 text-xs">
                <ShieldAlert className="h-3.5 w-3.5" />
                <span>Resolve Complaints</span>
              </Button>
            </Link>
          </div>
        </div>
      </div>


      {/* Aggregate Platform Metrics Grid */}
      <div>
        <h2 className="text-sm font-bold uppercase tracking-wider text-slate-500 mb-3">
          Platform Summary Statistics
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Total Accounts */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
            <div className="flex items-center justify-between">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                <Users className="h-4.5 w-4.5" />
              </span>
              <span className="text-[11px] font-semibold text-slate-400">Total Accounts</span>
            </div>
            <p className="mt-3 text-3xl font-extrabold text-slate-900">{allAccountsCount}</p>
            <div className="mt-2 flex items-center justify-between text-[11px] text-slate-500 border-t border-slate-100 pt-2">
              <span>{stats.totalUsers} Users</span>
              <span>•</span>
              <span>{stats.totalOwners} Owners</span>
              <span>•</span>
              <span>{stats.totalAdmins} Admins</span>
            </div>
          </div>

          {/* Properties Overview */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
            <div className="flex items-center justify-between">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                <Building className="h-4.5 w-4.5" />
              </span>
              <span className="text-[11px] font-semibold text-slate-400">Total Accommodations</span>
            </div>
            <p className="mt-3 text-3xl font-extrabold text-slate-900">{stats.totalPGs}</p>
            <div className="mt-2 flex items-center justify-between text-[11px] text-slate-500 border-t border-slate-100 pt-2">
              <span className="text-emerald-700 font-medium flex items-center gap-1">
                <CheckCircle2 className="h-3 w-3" />
                {stats.verifiedPGs} Verified
              </span>
              <span>•</span>
              <span className="text-amber-700 font-medium flex items-center gap-1">
                <Clock className="h-3 w-3" />
                {stats.pendingPGs} Pending
              </span>
            </div>
          </div>

          {/* Complaints Overview */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
            <div className="flex items-center justify-between">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-rose-50 text-rose-600">
                <ShieldAlert className="h-4.5 w-4.5" />
              </span>
              <span className="text-[11px] font-semibold text-slate-400">Tenant Tickets</span>
            </div>
            <p className="mt-3 text-3xl font-extrabold text-slate-900">{stats.totalComplaints}</p>
            <div className="mt-2 flex items-center justify-between text-[11px] text-slate-500 border-t border-slate-100 pt-2">
              <span className="text-rose-700 font-medium flex items-center gap-1">
                <Clock className="h-3 w-3" />
                {stats.activeComplaints} Active Disputes
              </span>
              <span>•</span>
              <span className="text-emerald-700 font-medium">
                {stats.totalComplaints - stats.activeComplaints} Closed
              </span>
            </div>
          </div>

          {/* Pending Verifications Attention */}
          <div className="rounded-2xl border border-amber-200 bg-amber-50/50 p-5 shadow-xs">
            <div className="flex items-center justify-between">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-100 text-amber-700">
                <Clock className="h-4.5 w-4.5" />
              </span>
              <Badge variant="warning" size="sm">
                Action Required
              </Badge>
            </div>
            <p className="mt-3 text-3xl font-extrabold text-amber-900">{stats.pendingPGs}</p>
            <p className="mt-2 text-[11px] text-amber-800 border-t border-amber-200/60 pt-2">
              {stats.pendingPGs === 0
                ? 'All property submissions are up to date'
                : `${stats.pendingPGs} PG listings awaiting moderation`}
            </p>
          </div>
        </div>
      </div>

      {/* Module Navigation Cards */}
      <div>
        <h2 className="text-sm font-bold uppercase tracking-wider text-slate-500 mb-3">
          Administrative Modules
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* PG Moderation & Verification */}
          <Link
            to="/admin/pgs"
            className="group rounded-2xl border border-slate-200 bg-white p-6 shadow-xs hover:border-purple-300 hover:shadow-md transition-all flex flex-col justify-between"
          >
            <div>
              <div className="flex items-center justify-between">
                <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-purple-50 text-purple-600 group-hover:bg-purple-600 group-hover:text-white transition-colors">
                  <Building className="h-6 w-6" />
                </span>
                <span className="text-xs font-semibold text-amber-800 bg-amber-50 px-2.5 py-1 rounded-full border border-amber-200">
                  {stats.pendingPGs} Pending
                </span>
              </div>
              <h3 className="mt-4 text-lg font-bold text-slate-900 group-hover:text-purple-600 transition-colors">
                PG Moderation & Verification
              </h3>
              <p className="mt-1 text-xs text-slate-500 leading-relaxed">
                Review submitted property details, inspect amenities and room pricing, and approve or reject listings for live exploration.
              </p>
            </div>
            <div className="mt-5 pt-3 border-t border-slate-100 flex items-center justify-between text-xs font-medium text-slate-600 group-hover:text-purple-600">
              <span>Open Moderation Queue</span>
              <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
            </div>
          </Link>

          {/* User Directory & Role Assignment */}
          <Link
            to="/admin/users"
            className="group rounded-2xl border border-slate-200 bg-white p-6 shadow-xs hover:border-purple-300 hover:shadow-md transition-all flex flex-col justify-between"
          >
            <div>
              <div className="flex items-center justify-between">
                <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-purple-50 text-purple-600 group-hover:bg-purple-600 group-hover:text-white transition-colors">
                  <UserCheck className="h-6 w-6" />
                </span>
                <span className="text-xs font-semibold text-slate-500 bg-slate-100 px-2.5 py-1 rounded-full">
                  {allAccountsCount} Registered
                </span>
              </div>
              <h3 className="mt-4 text-lg font-bold text-slate-900 group-hover:text-purple-600 transition-colors">
                User & Role Management
              </h3>
              <p className="mt-1 text-xs text-slate-500 leading-relaxed">
                Inspect registered users, filter by assigned roles, and promote or demote accounts between regular User and Property Owner permissions.
              </p>
            </div>
            <div className="mt-5 pt-3 border-t border-slate-100 flex items-center justify-between text-xs font-medium text-slate-600 group-hover:text-purple-600">
              <span>Open User Directory</span>
              <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
            </div>
          </Link>

          {/* Complaint Resolution Center */}
          <Link
            to="/admin/complaints"
            className="group rounded-2xl border border-slate-200 bg-white p-6 shadow-xs hover:border-purple-300 hover:shadow-md transition-all flex flex-col justify-between"
          >
            <div>
              <div className="flex items-center justify-between">
                <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-rose-50 text-rose-600 group-hover:bg-rose-600 group-hover:text-white transition-colors">
                  <ShieldAlert className="h-6 w-6" />
                </span>
                <span className="text-xs font-semibold text-rose-700 bg-rose-50 px-2.5 py-1 rounded-full border border-rose-200">
                  {stats.activeComplaints} Active
                </span>
              </div>
              <h3 className="mt-4 text-lg font-bold text-slate-900 group-hover:text-purple-600 transition-colors">
                Complaints & Dispute Resolution
              </h3>
              <p className="mt-1 text-xs text-slate-500 leading-relaxed">
                Oversee tenant disputes, inspect SLA deadlines, review chronological resolution timelines, and enforce administrative closures.
              </p>
            </div>
            <div className="mt-5 pt-3 border-t border-slate-100 flex items-center justify-between text-xs font-medium text-slate-600 group-hover:text-purple-600">
              <span>Open Resolution Center</span>
              <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
            </div>
          </Link>
        </div>
      </div>

    </div>
  );
};
