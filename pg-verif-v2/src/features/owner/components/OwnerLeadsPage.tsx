import React, { useState, useMemo } from 'react';
import {
  Users,
  Building2,
  Calendar,
  Clock,
  Phone,
  Mail,
  Search,
  Filter,
  CheckCircle2,
  XCircle,
  MessageCircle,
  AlertCircle,
  RefreshCw,
  Loader2,
  FileText,
} from 'lucide-react';
import { Button, Skeleton, Badge } from '@/components/ui';
import { useAuth } from '@/features/auth';
import type { Lead, LeadStatus } from '@/features/leads/types';
import {
  useOwnerLeads,
  useUpdateLeadStatusByOwner,
  getWhatsAppVisitMessage,
  getWhatsAppUrl,
} from '@/features/leads';

export const OwnerLeadsPage: React.FC = () => {
  const { user } = useAuth();
  const ownerId = user?.uid || '';

  const { data: leads = [], isLoading, isError, error, refetch } = useOwnerLeads(ownerId);
  const updateMutation = useUpdateLeadStatusByOwner(ownerId);

  // Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | LeadStatus>('all');
  const [pgFilter, setPgFilter] = useState<'all' | string>('all');

  // Mutation tracking
  const [actingLeadId, setActingLeadId] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  // Extract unique PG names for filter dropdown
  const uniquePGNames = useMemo(() => {
    const names = new Set<string>();
    for (const lead of leads) {
      if (lead.pgName) {
        names.add(lead.pgName);
      }
    }
    return Array.from(names).sort();
  }, [leads]);

  // Metrics
  const totalLeads = leads.length;
  const pendingLeads = leads.filter((l) => l.status === 'pending').length;
  const confirmedLeads = leads.filter((l) => l.status === 'confirmed').length;
  const cancelledLeads = leads.filter((l) => l.status === 'cancelled').length;

  // Filtered Leads
  const filteredLeads = useMemo(() => {
    return leads.filter((lead) => {
      const q = searchQuery.toLowerCase().trim();
      const matchesSearch =
        q === '' ||
        lead.userName.toLowerCase().includes(q) ||
        lead.userPhone.toLowerCase().includes(q) ||
        lead.pgName.toLowerCase().includes(q) ||
        (lead.notes && lead.notes.toLowerCase().includes(q));

      const matchesStatus = statusFilter === 'all' || lead.status === statusFilter;
      const matchesPG = pgFilter === 'all' || lead.pgName === pgFilter;

      return matchesSearch && matchesStatus && matchesPG;
    });
  }, [leads, searchQuery, statusFilter, pgFilter]);

  const handleStatusChange = async (leadId: string, nextStatus: LeadStatus) => {
    setActingLeadId(leadId);
    setActionError(null);
    try {
      await updateMutation.mutateAsync({
        leadId,
        nextStatus,
      });
    } catch (err) {
      setActionError(
        err instanceof Error ? err.message : 'Failed to update visit status.'
      );
    } finally {
      setActingLeadId(null);
    }
  };

  const renderStatusBadge = (status: LeadStatus) => {
    switch (status) {
      case 'confirmed':
        return (
          <Badge variant="success" size="sm" dot>
            Visit Confirmed
          </Badge>
        );
      case 'cancelled':
        return (
          <Badge variant="secondary" size="sm" dot>
            Cancelled
          </Badge>
        );
      case 'pending':
      default:
        return (
          <Badge variant="warning" size="sm" dot>
            Pending Confirmation
          </Badge>
        );
    }
  };

  if (isLoading) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <Skeleton className="h-10 w-64 rounded-xl" />
          <Skeleton className="h-10 w-36 rounded-xl" />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <Skeleton className="h-56 rounded-2xl" />
          <Skeleton className="h-56 rounded-2xl" />
          <Skeleton className="h-56 rounded-2xl" />
        </div>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="mx-auto max-w-md px-4 py-16 text-center">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-rose-50 text-rose-600">
          <AlertCircle className="h-6 w-6" />
        </div>
        <h2 className="mt-4 text-lg font-bold text-slate-900">
          Failed to load tenant inquiries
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

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-8">
      {/* Page Header */}
      <div className="border-b border-slate-200 pb-5">
        <div className="flex items-center gap-2">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600">
            <Users className="h-4 w-4" />
          </span>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Tenant Leads & Visit Inquiries
          </h1>
        </div>
        <p className="mt-1 text-xs sm:text-sm text-slate-500">
          Review visit requests from prospective residents, confirm appointments, and connect on WhatsApp.
        </p>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
          <span className="text-xs font-medium text-slate-500">Total Leads</span>
          <p className="mt-1 text-2xl font-bold text-slate-900">{totalLeads}</p>
        </div>
        <div className="rounded-xl border border-amber-100 bg-amber-50/50 p-4 shadow-xs">
          <span className="text-xs font-medium text-amber-800 flex items-center gap-1.5">
            <Clock className="h-3.5 w-3.5 text-amber-600" />
            <span>Pending</span>
          </span>
          <p className="mt-1 text-2xl font-bold text-amber-900">{pendingLeads}</p>
        </div>
        <div className="rounded-xl border border-emerald-100 bg-emerald-50/50 p-4 shadow-xs">
          <span className="text-xs font-medium text-emerald-800 flex items-center gap-1.5">
            <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
            <span>Confirmed</span>
          </span>
          <p className="mt-1 text-2xl font-bold text-emerald-900">{confirmedLeads}</p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 shadow-xs">
          <span className="text-xs font-medium text-slate-500 flex items-center gap-1.5">
            <XCircle className="h-3.5 w-3.5 text-slate-400" />
            <span>Cancelled</span>
          </span>
          <p className="mt-1 text-2xl font-bold text-slate-700">{cancelledLeads}</p>
        </div>
      </div>

      {actionError && (
        <div className="flex items-start gap-2.5 rounded-xl bg-rose-50 p-3.5 text-xs text-rose-800 border border-rose-200">
          <AlertCircle className="h-4 w-4 shrink-0 text-rose-600 mt-0.5" />
          <span>{actionError}</span>
        </div>
      )}

      {/* Filters & Search */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 rounded-xl bg-white p-3 border border-slate-200">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by tenant name, phone, or PG name..."
            className="w-full rounded-lg border-0 bg-transparent pl-9 pr-3 py-1.5 text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-0"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2 border-t sm:border-t-0 sm:border-l border-slate-100 pt-2 sm:pt-0 sm:pl-3">
          <div className="flex items-center gap-1.5 text-xs text-slate-500">
            <Filter className="h-3 w-3" />
            <span>Property:</span>
            <select
              value={pgFilter}
              onChange={(e) => setPgFilter(e.target.value)}
              className="rounded-lg border border-slate-200 bg-white px-2 py-1 text-xs text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-100 focus:border-indigo-600"
            >
              <option value="all">All Properties</option>
              {uniquePGNames.map((name) => (
                <option key={name} value={name}>
                  {name}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-1.5 text-xs text-slate-500">
            <span>Status:</span>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as 'all' | LeadStatus)}
              className="rounded-lg border border-slate-200 bg-white px-2 py-1 text-xs text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-100 focus:border-indigo-600"
            >
              <option value="all">All Statuses ({totalLeads})</option>
              <option value="pending">Pending ({pendingLeads})</option>
              <option value="confirmed">Confirmed ({confirmedLeads})</option>
              <option value="cancelled">Cancelled ({cancelledLeads})</option>
            </select>
          </div>
        </div>
      </div>

      {/* Leads List */}
      {filteredLeads.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-200 bg-white p-12 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600">
            <Users className="h-7 w-7" />
          </div>
          <h3 className="mt-4 text-base font-bold text-slate-900">
            {leads.length === 0 ? 'No visit inquiries yet' : 'No inquiries match your filters'}
          </h3>
          <p className="mx-auto mt-1 max-w-sm text-xs text-slate-500">
            {leads.length === 0
              ? 'Prospective residents looking at your PG accommodations will appear here when they request a visit or callback.'
              : 'Try clearing your search query or reset the property/status filters.'}
          </p>
          {(searchQuery || statusFilter !== 'all' || pgFilter !== 'all') && (
            <div className="mt-6 flex justify-center">
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  setSearchQuery('');
                  setStatusFilter('all');
                  setPgFilter('all');
                }}
              >
                Clear Filters
              </Button>
            </div>
          )}
        </div>
      ) : (
        <div className="space-y-4">
          {filteredLeads.map((lead: Lead) => {
            const isMutating = updateMutation.isPending && actingLeadId === lead.id;
            const whatsAppMessage = getWhatsAppVisitMessage(
              lead.userName,
              lead.pgName,
              lead.visitDate,
              lead.visitTime
            );
            const whatsAppUrl = getWhatsAppUrl(lead.userPhone, whatsAppMessage);

            return (
              <div
                key={lead.id}
                className="overflow-hidden rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-xs hover:border-slate-300 transition-all space-y-4"
              >
                {/* Header row: PG Name, Status, Date */}
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-b border-slate-100 pb-3">
                  <div className="flex items-center gap-2">
                    <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600 shrink-0">
                      <Building2 className="h-4 w-4" />
                    </span>
                    <div>
                      <h3 className="text-sm font-bold text-slate-900">
                        {lead.pgName}
                      </h3>
                      <span className="text-[11px] text-slate-400">
                        Received on{' '}
                        {new Date(lead.createdAt).toLocaleDateString('en-IN', {
                          day: 'numeric',
                          month: 'short',
                          year: 'numeric',
                        })}
                      </span>
                    </div>
                  </div>

                  <div>{renderStatusBadge(lead.status)}</div>
                </div>

                {/* Details Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 text-xs">
                  {/* Tenant Identity */}
                  <div className="rounded-xl bg-slate-50 p-3.5 border border-slate-100 space-y-1.5">
                    <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider block">
                      Prospective Tenant
                    </span>
                    <p className="text-sm font-bold text-slate-900">
                      {lead.userName}
                    </p>
                    <div className="flex items-center gap-1.5 text-slate-600">
                      <Phone className="h-3.5 w-3.5 text-slate-400" />
                      <span>{lead.userPhone}</span>
                    </div>
                    {lead.userEmail && (
                      <div className="flex items-center gap-1.5 text-slate-600 truncate">
                        <Mail className="h-3.5 w-3.5 text-slate-400" />
                        <span className="truncate">{lead.userEmail}</span>
                      </div>
                    )}
                  </div>

                  {/* Scheduled Visit Slot */}
                  <div className="rounded-xl bg-slate-50 p-3.5 border border-slate-100 space-y-1.5">
                    <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider block">
                      Scheduled Visit Window
                    </span>
                    <div className="flex items-center gap-2 text-slate-800 font-semibold">
                      <Calendar className="h-4 w-4 text-indigo-600" />
                      <span>{lead.visitDate || 'Date not specified'}</span>
                    </div>
                    <div className="flex items-center gap-2 text-slate-600">
                      <Clock className="h-4 w-4 text-slate-400" />
                      <span>{lead.visitTime || 'Time not specified'}</span>
                    </div>
                  </div>

                  {/* Tenant Notes */}
                  <div className="rounded-xl bg-slate-50 p-3.5 border border-slate-100 space-y-1.5 sm:col-span-2 lg:col-span-1">
                    <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider flex items-center gap-1">
                      <FileText className="h-3 w-3" />
                      <span>Inquiry Notes</span>
                    </span>
                    <p className="text-slate-600 italic leading-relaxed line-clamp-3">
                      {lead.notes ? `"${lead.notes}"` : 'No additional notes provided by tenant.'}
                    </p>
                  </div>
                </div>

                {/* Actions Row */}
                <div className="pt-2 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                  {/* WhatsApp Action */}
                  <div>
                    <a
                      href={whatsAppUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700 transition-colors shadow-xs"
                    >
                      <MessageCircle className="h-4 w-4" />
                      <span>Contact on WhatsApp</span>
                    </a>
                  </div>

                  {/* Status Transitions */}
                  <div className="flex items-center gap-2">
                    {lead.status === 'pending' && (
                      <>
                        <Button
                          type="button"
                          variant="primary"
                          size="sm"
                          disabled={isMutating}
                          onClick={() => handleStatusChange(lead.id, 'confirmed')}
                          className="gap-1.5 text-xs bg-emerald-600 hover:bg-emerald-700"
                        >
                          {isMutating ? (
                            <Loader2 className="h-3.5 w-3.5 animate-spin" />
                          ) : (
                            <CheckCircle2 className="h-3.5 w-3.5" />
                          )}
                          <span>Confirm Visit</span>
                        </Button>

                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          disabled={isMutating}
                          onClick={() => handleStatusChange(lead.id, 'cancelled')}
                          className="gap-1.5 text-xs border-rose-200 text-rose-700 hover:bg-rose-50"
                        >
                          {isMutating ? (
                            <Loader2 className="h-3.5 w-3.5 animate-spin" />
                          ) : (
                            <XCircle className="h-3.5 w-3.5" />
                          )}
                          <span>Decline / Cancel</span>
                        </Button>
                      </>
                    )}

                    {lead.status === 'confirmed' && (
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        disabled={isMutating}
                        onClick={() => handleStatusChange(lead.id, 'cancelled')}
                        className="gap-1.5 text-xs border-slate-300 text-slate-700 hover:bg-slate-50"
                      >
                        {isMutating ? (
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        ) : (
                          <XCircle className="h-3.5 w-3.5 text-rose-500" />
                        )}
                        <span>Cancel Visit</span>
                      </Button>
                    )}

                    {lead.status === 'cancelled' && (
                      <span className="text-xs text-slate-400 font-medium">
                        Appointment Cancelled
                      </span>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
