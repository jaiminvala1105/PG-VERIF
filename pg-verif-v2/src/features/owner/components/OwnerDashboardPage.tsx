import React from 'react';
import { Link } from 'react-router-dom';
import {
  User as UserIcon,
  Mail,
  ShieldCheck,
  Building,
  ShieldAlert,
  Users,
  LayoutDashboard,
  ArrowRight,
  Phone,
  MapPin,
  Clock,
} from 'lucide-react';
import { useAuth } from '@/features/auth';
import { Badge, Button } from '@/components/ui';

export const OwnerDashboardPage: React.FC = () => {
  const { user, profile, role } = useAuth();

  const ownerName = profile?.fullName || user?.displayName || 'Property Owner';
  const ownerEmail = profile?.email || user?.email || 'N/A';
  const ownerRole = role || profile?.role || 'owner';
  const ownerPhone = profile?.phoneNumber || null;
  const ownerCity = profile?.city || null;

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-8">
      {/* Header Banner */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-6">
          <div className="flex items-start sm:items-center gap-4">
            <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600 border border-indigo-100">
              <UserIcon className="h-8 w-8" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
                  {ownerName}
                </h1>
                <Badge variant="default" size="sm">
                  Role: {ownerRole}
                </Badge>
              </div>
              <p className="mt-1 text-sm text-slate-500">
                Welcome to your Property Owner Dashboard. Manage your listings, inquiries, and resident support tickets.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Link to="/owner/complaints">
              <Button variant="primary" size="md" className="gap-2">
                <ShieldAlert className="h-4 w-4" />
                <span>Manage Complaints</span>
              </Button>
            </Link>
          </div>
        </div>
      </div>

      {/* Account & Profile Details Card */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-4">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
            <ShieldCheck className="h-5 w-5 text-indigo-600" />
            <span>Owner Account Information</span>
          </h2>
          <span className="text-xs text-slate-400">Authenticated Profile</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="rounded-xl bg-slate-50 p-4 border border-slate-100">
            <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
              <UserIcon className="h-4 w-4 text-slate-400" />
              <span>Owner Name</span>
            </div>
            <p className="mt-2 text-sm font-semibold text-slate-900 truncate">
              {ownerName}
            </p>
          </div>

          <div className="rounded-xl bg-slate-50 p-4 border border-slate-100">
            <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
              <Mail className="h-4 w-4 text-slate-400" />
              <span>Email Address</span>
            </div>
            <p className="mt-2 text-sm font-semibold text-slate-900 truncate">
              {ownerEmail}
            </p>
          </div>

          <div className="rounded-xl bg-slate-50 p-4 border border-slate-100">
            <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
              <ShieldCheck className="h-4 w-4 text-slate-400" />
              <span>Assigned Role</span>
            </div>
            <div className="mt-2 flex items-center gap-2">
              <Badge variant="success" size="sm" dot>
                {ownerRole.toUpperCase()}
              </Badge>
            </div>
          </div>

          <div className="rounded-xl bg-slate-50 p-4 border border-slate-100">
            <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
              {ownerCity ? <MapPin className="h-4 w-4 text-slate-400" /> : <Phone className="h-4 w-4 text-slate-400" />}
              <span>{ownerCity ? 'City Location' : 'Contact Phone'}</span>
            </div>
            <p className="mt-2 text-sm font-semibold text-slate-900 truncate">
              {ownerCity || ownerPhone || 'Not specified'}
            </p>
          </div>
        </div>
      </div>

      {/* Navigation Sections Grid */}
      <div>
        <h2 className="text-lg font-bold text-slate-900 mb-4">
          Portal Modules & Navigation
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
          {/* Dashboard */}
          <div className="group rounded-2xl border border-indigo-200 bg-indigo-50/40 p-5 transition-all shadow-xs flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-xs">
                  <LayoutDashboard className="h-5 w-5" />
                </span>
                <Badge variant="default" size="sm">
                  Active View
                </Badge>
              </div>
              <h3 className="mt-4 text-base font-bold text-slate-900">
                Dashboard
              </h3>
              <p className="mt-1 text-xs text-slate-600 leading-relaxed">
                Overview of your owner profile, portal sections, and account verification status.
              </p>
            </div>
            <div className="mt-4 pt-3 border-t border-indigo-100">
              <span className="text-xs font-semibold text-indigo-600">
                Currently Viewing
              </span>
            </div>
          </div>

          {/* My PGs */}
          <Link
            to="/owner/pgs"
            className="group rounded-2xl border border-slate-200 bg-white p-5 hover:border-indigo-300 hover:shadow-md transition-all flex flex-col justify-between"
          >
            <div>
              <div className="flex items-center justify-between">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-600 group-hover:bg-blue-600 group-hover:text-white transition-colors">
                  <Building className="h-5 w-5" />
                </span>
                <Badge variant="success" size="sm">
                  Active
                </Badge>
              </div>
              <h3 className="mt-4 text-base font-bold text-slate-900 group-hover:text-indigo-600 transition-colors">
                My PGs
              </h3>
              <p className="mt-1 text-xs text-slate-500 leading-relaxed">
                Manage your PG listings, update room availability, amenities, and rental rates.
              </p>
            </div>
            <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs font-medium text-slate-600 group-hover:text-indigo-600">
              <span>Go to My PGs</span>
              <ArrowRight className="h-3.5 w-3.5 group-hover:translate-x-1 transition-transform" />
            </div>
          </Link>

          {/* Complaints */}
          <Link
            to="/owner/complaints"
            className="group rounded-2xl border border-slate-200 bg-white p-5 hover:border-indigo-300 hover:shadow-md transition-all flex flex-col justify-between"
          >
            <div>
              <div className="flex items-center justify-between">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-rose-50 text-rose-600 group-hover:bg-rose-600 group-hover:text-white transition-colors">
                  <ShieldAlert className="h-5 w-5" />
                </span>
                <Badge variant="success" size="sm">
                  Ready
                </Badge>
              </div>
              <h3 className="mt-4 text-base font-bold text-slate-900 group-hover:text-indigo-600 transition-colors">
                Complaints
              </h3>
              <p className="mt-1 text-xs text-slate-500 leading-relaxed">
                Review resident support tickets, transition ticket statuses, and inspect SLA timelines.
              </p>
            </div>
            <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs font-medium text-slate-600 group-hover:text-indigo-600">
              <span>Go to Complaints</span>
              <ArrowRight className="h-3.5 w-3.5 group-hover:translate-x-1 transition-transform" />
            </div>
          </Link>

          {/* Leads */}
          <Link
            to="/owner/leads"
            className="group rounded-2xl border border-slate-200 bg-white p-5 hover:border-indigo-300 hover:shadow-md transition-all flex flex-col justify-between"
          >
            <div>
              <div className="flex items-center justify-between">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-50 text-amber-600 group-hover:bg-amber-600 group-hover:text-white transition-colors">
                  <Users className="h-5 w-5" />
                </span>
                <Badge variant="success" size="sm">
                  Active
                </Badge>
              </div>
              <h3 className="mt-4 text-base font-bold text-slate-900 group-hover:text-indigo-600 transition-colors">
                Leads
              </h3>
              <p className="mt-1 text-xs text-slate-500 leading-relaxed">
                Monitor student and working professional inquiries, visit scheduling, and conversion status.
              </p>
            </div>
            <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs font-medium text-slate-600 group-hover:text-indigo-600">
              <span>Go to Leads</span>
              <ArrowRight className="h-3.5 w-3.5 group-hover:translate-x-1 transition-transform" />
            </div>
          </Link>
        </div>
      </div>

      {/* Portal Scope & Status Notice */}
      <div className="rounded-xl border border-slate-200 bg-slate-50/80 p-4 text-xs text-slate-600 flex items-start gap-3">
        <Clock className="h-4 w-4 text-slate-400 shrink-0 mt-0.5" />
        <div>
          <span className="font-semibold text-slate-800">
            Owner Portal Active:
          </span>{' '}
          All owner management modules are fully enabled. You can manage listed PG properties, track prospective resident visits via Leads, and resolve resident complaints.
        </div>
      </div>
    </div>
  );
};
