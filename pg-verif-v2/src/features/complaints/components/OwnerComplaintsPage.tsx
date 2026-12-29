import React, { useState } from 'react';
import {
  ShieldAlert,
  Clock,
  CheckCircle2,
  Calendar,
  Building,
  AlertCircle,
  ChevronDown,
  ChevronUp,
  MessageSquare,
  ArrowRight,
  Loader2,
  User as UserIcon,
  RefreshCw,
} from 'lucide-react';

import { Button } from '@/components/ui';
import { useAuth } from '@/features/auth';
import {
  useOwnerComplaints,
  useUpdateComplaintStatusByOwner,
} from '../useComplaints';
import {
  ComplaintStatusBadge,
  ComplaintSeverityBadge,
  ComplaintSLABadge,
  ComplaintStatusWorkflow,
} from './ComplaintWorkflowPresentation';
import type { Complaint, ComplaintStatus } from '../types';

export const OwnerComplaintsPage: React.FC = () => {
  const { user } = useAuth();
  const ownerId = user?.uid;

  const {
    data: complaints = [],
    isLoading,
    isError,
    error,
    refetch,
  } = useOwnerComplaints(ownerId);


  const updateMutation = useUpdateComplaintStatusByOwner();

  const [expandedComplaintId, setExpandedComplaintId] = useState<string | null>(null);
  const [activeActionComplaintId, setActiveActionComplaintId] = useState<string | null>(null);
  const [actionNextStatus, setActionNextStatus] = useState<ComplaintStatus | null>(null);
  const [actionNote, setActionNote] = useState('');
  const [actionError, setActionError] = useState<string | null>(null);

  const toggleExpand = (id: string) => {
    setExpandedComplaintId((prev) => (prev === id ? null : id));
  };

  const startStatusTransition = (complaintId: string, nextStatus: ComplaintStatus) => {
    setActiveActionComplaintId(complaintId);
    setActionNextStatus(nextStatus);
    setActionNote(
      nextStatus === 'in-review'
        ? 'Assigned staff to inspect and initiate repair work.'
        : 'Maintenance completed and issue verified on-site.'
    );
    setActionError(null);
  };

  const cancelStatusTransition = () => {
    setActiveActionComplaintId(null);
    setActionNextStatus(null);
    setActionNote('');
    setActionError(null);
  };

  const handleConfirmTransition = async (complaintId: string) => {
    if (!ownerId || !actionNextStatus) return;

    if (!actionNote.trim()) {
      setActionError('Please provide a brief note for the tenant on this update.');
      return;
    }

    setActionError(null);

    try {
      await updateMutation.mutateAsync({
        complaintId,
        ownerId,
        nextStatus: actionNextStatus,
        note: actionNote.trim(),
      });
      cancelStatusTransition();
    } catch (err) {
      setActionError(
        err instanceof Error ? err.message : 'Failed to update complaint status.'
      );
    }
  };

  if (isLoading) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8 space-y-4">
        {[1, 2, 3].map((i) => (
          <div
            key={i}
            className="h-36 rounded-2xl bg-[var(--color-paper-sunken)] animate-pulse border border-[var(--color-rule)]"
          />
        ))}
      </div>
    );
  }

  if (isError) {
    return (
      <div className="mx-auto max-w-md px-4 py-16 text-center">
        <AlertCircle className="mx-auto h-10 w-10 text-rose-500" />
        <h2 className="mt-3 text-lg font-bold text-[var(--color-ink)]">
          Failed to load tenant complaints
        </h2>
        <p className="mt-1 text-xs text-[var(--color-ink-muted)]">
          {error instanceof Error ? error.message : 'Please check your connection and retry.'}
        </p>
        <div className="mt-4">
          <Button variant="outline" size="sm" onClick={() => refetch()} className="gap-2 text-xs">
            <RefreshCw className="h-3.5 w-3.5" />
            <span>Retry</span>
          </Button>
        </div>
      </div>
    );
  }


  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8 space-y-6">
      {/* Header */}
      <div className="border-b border-[var(--color-rule)] pb-5">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 text-xs font-semibold text-[var(--color-seal)] bg-[var(--color-seal-tint)] px-2.5 py-1 rounded-full mb-2">
              <ShieldAlert className="h-3.5 w-3.5" />
              <span>Owner Management Portal</span>
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-[var(--color-ink)] sm:text-3xl">
              Property Complaints & SLA
            </h1>
            <p className="mt-1 text-sm text-[var(--color-ink-muted)]">
              Manage incoming tickets from residents, inspect SLA deadlines, and report progress.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold text-[var(--color-ink-muted)] bg-[var(--color-paper-sunken)] px-3 py-1 rounded-full">
              {complaints.length} Total {complaints.length === 1 ? 'Ticket' : 'Tickets'}
            </span>
          </div>
        </div>
      </div>

      {/* Complaints List */}
      {complaints.length === 0 ? (
        <div className="mx-auto max-w-md px-4 py-16 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600">
            <CheckCircle2 className="h-6 w-6" />
          </div>
          <h3 className="mt-4 text-lg font-bold text-[var(--color-ink)]">All clear!</h3>
          <p className="mt-1 text-xs text-[var(--color-ink-muted)]">
            There are currently no active or historical tenant complaints lodged for your properties.
          </p>
        </div>
      ) : (
        <div className="space-y-5">
          {complaints.map((complaint: Complaint) => {
            const isExpanded = expandedComplaintId === complaint.id;
            const isActing = activeActionComplaintId === complaint.id;

            return (
              <div
                key={complaint.id}
                className="overflow-hidden rounded-2xl border border-[var(--color-rule)] bg-[var(--color-paper-raised)] shadow-xs hover:border-[var(--color-rule-strong)] transition-all"
              >
                {/* Header row */}
                <div className="p-5">
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <span className="font-mono text-xs font-bold text-[var(--color-seal)] bg-[var(--color-seal-tint)] px-2.5 py-1 rounded-md">
                        {complaint.ticketId}
                      </span>
                      <ComplaintStatusBadge status={complaint.status} />
                      <ComplaintSeverityBadge severity={complaint.severity} />
                    </div>

                    <div className="flex flex-wrap items-center gap-3">
                      <ComplaintSLABadge
                        submittedAt={complaint.submittedAt}
                        severity={complaint.severity}
                        status={complaint.status}
                      />
                      <div className="flex items-center gap-1.5 text-xs text-[var(--color-ink-muted)]">
                        <Calendar className="h-3.5 w-3.5" />
                        <span>
                          {new Date(complaint.submittedAt).toLocaleDateString('en-IN', {
                            day: 'numeric',
                            month: 'short',
                            year: 'numeric',
                          })}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Workflow stepper */}
                  <div className="mt-5 mb-2 px-2">
                    <ComplaintStatusWorkflow status={complaint.status} />
                  </div>

                  <div className="mt-4">
                    <h3 className="text-base font-bold text-[var(--color-ink)]">
                      {complaint.title}
                    </h3>

                    <div className="mt-1 flex flex-wrap items-center gap-4 text-xs text-[var(--color-ink-muted)]">
                      <div className="flex items-center gap-1.5 font-medium text-[var(--color-ink)]">
                        <Building className="h-3.5 w-3.5 text-[var(--color-ink-muted)]" />
                        <span>{complaint.pgName}</span>
                      </div>
                      <span className="text-stone-300">•</span>
                      <div className="flex items-center gap-1.5 text-[var(--color-ink-muted)]">
                        <UserIcon className="h-3.5 w-3.5 text-[var(--color-ink-muted)]" />
                        <span>Tenant: {complaint.userName}</span>
                      </div>
                      <span className="text-stone-300">•</span>
                      <span className="capitalize">Category: {complaint.category}</span>
                      <span className="text-stone-300">•</span>
                      <span>
                        Updated {new Date(complaint.updatedAt).toLocaleDateString('en-IN', {
                          day: 'numeric',
                          month: 'short',
                        })}
                      </span>
                    </div>

                    <p className="mt-2 text-xs text-[var(--color-ink-muted)] line-clamp-2 leading-relaxed">
                      {complaint.description}
                    </p>
                  </div>

                  {/* Owner Status Transition Actions */}
                  <div className="mt-5 pt-3 border-t border-[var(--color-rule)] flex flex-wrap items-center justify-between gap-3">
                    <button
                      type="button"
                      onClick={() => toggleExpand(complaint.id)}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--color-seal)] hover:text-[var(--color-seal-hover)] cursor-pointer"
                      aria-expanded={isExpanded}
                    >
                      <span>
                        {isExpanded ? 'Hide resolution timeline' : 'View resolution timeline'}
                      </span>
                      {isExpanded ? (
                        <ChevronUp className="h-3.5 w-3.5" />
                      ) : (
                        <ChevronDown className="h-3.5 w-3.5" />
                      )}
                    </button>

                    {/* Action buttons based on workflow transitions */}
                    {!isActing && (
                      <div className="flex items-center gap-2">
                        {complaint.status === 'pending' && (
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => startStatusTransition(complaint.id, 'in-review')}
                            className="inline-flex items-center gap-1 text-xs border-[var(--color-seal)]/30 text-[var(--color-seal-hover)] hover:bg-[var(--color-seal-tint)]"
                          >
                            <span>Mark as In Review</span>
                            <ArrowRight className="h-3.5 w-3.5" />
                          </Button>
                        )}

                        {complaint.status === 'in-review' && (
                          <Button
                            type="button"
                            variant="primary"
                            size="sm"
                            onClick={() => startStatusTransition(complaint.id, 'resolved')}
                            className="inline-flex items-center gap-1 text-xs bg-emerald-600 hover:bg-emerald-700"
                          >
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            <span>Mark as Resolved</span>
                          </Button>
                        )}

                        {complaint.status === 'resolved' && (
                          <span className="text-xs font-semibold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-200">
                            ✓ Resolved (Pending Tenant Closing)
                          </span>
                        )}

                        {complaint.status === 'closed' && (
                          <span className="text-xs font-medium text-[var(--color-ink-muted)] bg-[var(--color-paper-sunken)] px-2.5 py-1 rounded-full">
                            Ticket Closed
                          </span>
                        )}
                      </div>
                    )}
                  </div>

                  {/* Transition Confirmation & Note Prompt */}
                  {isActing && (
                    <div className="mt-4 rounded-xl bg-[var(--color-seal-tint)]/60 p-4 border border-[var(--color-seal)]/20 space-y-3 animate-in fade-in">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-[var(--color-ink)]">
                          Update Status to:{' '}
                          <span className="uppercase text-[var(--color-seal)] font-extrabold">
                            {actionNextStatus}
                          </span>
                        </span>
                        <span className="text-[11px] text-[var(--color-ink-muted)]">
                          A timeline entry will be logged for the tenant.
                        </span>
                      </div>

                      {actionError && (
                        <p className="text-xs font-medium text-rose-600" role="alert">
                          {actionError}
                        </p>
                      )}

                      <div>
                        <label
                          htmlFor={`actionNote-${complaint.id}`}
                          className="block text-xs font-semibold text-[var(--color-ink)] mb-1"
                        >
                          Status Update Note for Tenant *
                        </label>
                        <input
                          id={`actionNote-${complaint.id}`}
                          type="text"
                          value={actionNote}
                          onChange={(e) => setActionNote(e.target.value)}
                          disabled={updateMutation.isPending}
                          placeholder="e.g. Technician scheduled to visit tomorrow at 10 AM"
                          className="block w-full rounded-lg border border-[var(--color-rule-strong)] bg-[var(--color-paper-raised)] px-3 py-2 text-xs text-[var(--color-ink)] focus:outline-none focus:ring-2 focus:ring-indigo-100 focus:border-[var(--color-seal)]"
                        />
                      </div>

                      <div className="flex justify-end gap-2 pt-1">
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={cancelStatusTransition}
                          disabled={updateMutation.isPending}
                        >
                          Cancel
                        </Button>
                        <Button
                          type="button"
                          variant="primary"
                          size="sm"
                          onClick={() => handleConfirmTransition(complaint.id)}
                          disabled={updateMutation.isPending}
                          aria-busy={updateMutation.isPending}
                          className="inline-flex items-center gap-1.5"
                        >
                          {updateMutation.isPending ? (
                            <>
                              <Loader2 className="h-3.5 w-3.5 animate-spin" />
                              <span>Updating Status...</span>
                            </>
                          ) : (
                            <span>Confirm & Update Timeline</span>
                          )}
                        </Button>
                      </div>
                    </div>
                  )}
                </div>

                {/* Expanded Resolution Timeline */}
                {isExpanded && (
                  <div className="border-t border-[var(--color-rule)] bg-[var(--color-paper-sunken)]/70 p-5 space-y-4 animate-in slide-in-from-top-2">
                    <h4 className="text-xs font-bold text-[var(--color-ink)] uppercase tracking-wider flex items-center gap-1.5">
                      <Clock className="h-3.5 w-3.5 text-[var(--color-ink-muted)]" />
                      <span>Resolution Timeline (Chronological)</span>
                    </h4>

                    {complaint.resolutionTimeline && complaint.resolutionTimeline.length > 0 ? (
                      <ol className="relative border-l border-[var(--color-rule)] ml-3 space-y-4">
                        {[...complaint.resolutionTimeline]
                          .sort(
                            (a, b) =>
                              new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime()
                          )
                          .map((entry, idx) => (
                            <li key={idx} className="ml-4">
                              <div className="absolute -left-1.5 mt-1.5 h-3 w-3 rounded-full border-2 border-white bg-[var(--color-seal)] shadow-xs" />
                              <div className="flex flex-wrap items-center gap-2">
                                <ComplaintStatusBadge status={entry.status} />
                                <span className="text-[11px] text-[var(--color-ink-muted)]">
                                  {new Date(entry.timestamp).toLocaleString('en-IN', {
                                    day: 'numeric',
                                    month: 'short',
                                    hour: '2-digit',
                                    minute: '2-digit',
                                  })}
                                </span>
                                <span className="rounded bg-slate-200 px-1.5 py-0.2 text-[10px] font-semibold text-[var(--color-ink)] uppercase">
                                  {entry.authorRole}
                                </span>
                              </div>
                              <p className="mt-1 text-xs text-[var(--color-ink)]">
                                {entry.note}
                              </p>
                            </li>
                          ))}
                      </ol>
                    ) : (
                      <p className="text-xs text-[var(--color-ink-muted)] italic">
                        No timeline logs yet.
                      </p>
                    )}

                    {complaint.adminNotes && (
                      <div className="mt-3 flex items-start gap-2 rounded-lg bg-amber-50 p-2.5 text-xs text-amber-900 border border-amber-200">
                        <MessageSquare className="h-4 w-4 shrink-0 text-amber-700 mt-0.5" />
                        <div>
                          <strong className="block font-semibold">Admin Notes</strong>
                          <span>{complaint.adminNotes}</span>
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
