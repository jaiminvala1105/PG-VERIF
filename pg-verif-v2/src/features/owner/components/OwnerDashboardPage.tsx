import React from 'react';
import { Link } from 'react-router-dom';
import {
  Building,
  ShieldAlert,
  Users,
  ArrowRight,
  Mail,
  MapPin,
  Phone,
} from 'lucide-react';
import { useAuth } from '@/features/auth';
import { Button } from '@/components/ui';

export const OwnerDashboardPage: React.FC = () => {
  const { user, profile, role } = useAuth();

  const ownerName = profile?.fullName || user?.displayName || 'Property Owner';
  const ownerEmail = profile?.email || user?.email || 'N/A';
  const ownerRole = (role || profile?.role || 'owner').toUpperCase();
  const ownerPhone = profile?.phoneNumber || null;
  const ownerCity = profile?.city || null;

  return (
    <div className="mx-auto max-w-7xl space-y-10 px-4 py-8 sm:px-6 lg:px-8">
      {/* Header + quiet metadata strip */}
      <header className="flex flex-col gap-6 border-b border-slate-200 pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[var(--color-seal)]">
            {ownerRole} PORTAL
          </p>
          <h1 className="mt-1.5 text-balance text-2xl font-semibold tracking-tight text-slate-950 sm:text-3xl">
            {ownerName}
          </h1>
          <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-slate-600">
            <span className="inline-flex items-center gap-1.5">
              <Mail className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
              <span>{ownerEmail}</span>
            </span>
            {ownerCity && (
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                <span>{ownerCity}</span>
              </span>
            )}
            {ownerPhone && (
              <span className="inline-flex items-center gap-1.5">
                <Phone className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                <span>{ownerPhone}</span>
              </span>
            )}
          </div>
        </div>

        <Link to="/owner/complaints">
          <Button variant="primary" size="md" className="gap-2">
            <ShieldAlert className="h-4 w-4" aria-hidden="true" />
            <span>Manage Complaints</span>
          </Button>
        </Link>
      </header>

      {/* Owner Operations Grid */}
      <section aria-label="Owner operations">
        <h2 className="mb-4 text-xs font-semibold uppercase tracking-wider text-slate-500">
          Manage Properties &amp; Residents
        </h2>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
          <Link
            to="/owner/pgs"
            className="group flex flex-col justify-between rounded-lg border border-slate-200 bg-white p-6 transition-colors hover:border-indigo-300"
          >
            <div>
              <Building className="h-5 w-5 text-indigo-600" aria-hidden="true" />
              <h3 className="mt-4 text-base font-semibold text-slate-900 group-hover:text-indigo-600">
                My PGs
              </h3>
              <p className="mt-1.5 text-pretty text-xs leading-relaxed text-slate-600">
                Update room availability, amenities, and monthly pricing for your listed properties.
              </p>
            </div>
            <div className="mt-6 flex items-center justify-between border-t border-slate-100 pt-3 text-xs font-medium text-slate-700 group-hover:text-indigo-600">
              <span>Open My PGs</span>
              <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
            </div>
          </Link>

          <Link
            to="/owner/complaints"
            className="group flex flex-col justify-between rounded-lg border border-slate-200 bg-white p-6 transition-colors hover:border-indigo-300"
          >
            <div>
              <ShieldAlert className="h-5 w-5 text-indigo-600" aria-hidden="true" />
              <h3 className="mt-4 text-base font-semibold text-slate-900 group-hover:text-indigo-600">
                Complaints
              </h3>
              <p className="mt-1.5 text-pretty text-xs leading-relaxed text-slate-600">
                Review tenant tickets, update resolution statuses, and track SLA timelines.
              </p>
            </div>
            <div className="mt-6 flex items-center justify-between border-t border-slate-100 pt-3 text-xs font-medium text-slate-700 group-hover:text-indigo-600">
              <span>Open Complaints</span>
              <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
            </div>
          </Link>

          <Link
            to="/owner/leads"
            className="group flex flex-col justify-between rounded-lg border border-slate-200 bg-white p-6 transition-colors hover:border-indigo-300"
          >
            <div>
              <Users className="h-5 w-5 text-indigo-600" aria-hidden="true" />
              <h3 className="mt-4 text-base font-semibold text-slate-900 group-hover:text-indigo-600">
                Visit Leads
              </h3>
              <p className="mt-1.5 text-pretty text-xs leading-relaxed text-slate-600">
                Confirm or cancel scheduled property visits from prospective tenants.
              </p>
            </div>
            <div className="mt-6 flex items-center justify-between border-t border-slate-100 pt-3 text-xs font-medium text-slate-700 group-hover:text-indigo-600">
              <span>Open Leads</span>
              <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
            </div>
          </Link>
        </div>
      </section>
    </div>
  );
};
