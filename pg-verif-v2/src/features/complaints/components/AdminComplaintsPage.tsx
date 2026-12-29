import React, { useState, useMemo } from 'react';
import {
  ShieldCheck,
  Search,
  Filter,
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
  XCircle,
  Edit3,
} from 'lucide-react';
import { Button } from '@/components/ui';
import { useAuth } from '@/features/auth';
import {
  useAllComplaints,
  useUpdateComplaintStatusByAdmin,
} from '../useComplaints';
import {
  ComplaintStatusBadge,
  ComplaintSeverityBadge,
  ComplaintSLABadge,
  ComplaintStatusWorkflow,
} from './ComplaintWorkflowPresentation';
import type { Complaint, ComplaintSeverity, ComplaintStatus } from '../types';

export const AdminComplaintsPage: React.FC = () => {
  const { user } = useAuth();
  const adminId = user?.uid;

  const {
    data: complaints = [],
    isLoading,
    isError,
    error,
  } = useAllComplaints();

  const updateMutation = useUpdateComplaintStatusByAdmin();

  // Filters & Search
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | ComplaintStatus>('all');
  const [severityFilter, setSeverityFilter] = useState<'all' | ComplaintSeverity>('all');

  // Interactive UI state
  const [expandedComplaintId, setExpandedComplaintId] = useState<string | null>(null);
  const [activeActionComplaintId, setActiveActionComplaintId] = useState<string | null>(null);
  const [actionNextStatus, setActionNextStatus] = useState<ComplaintStatus | null>(null);
  const [actionNote, setActionNote] = useState('');
  const [adminNotesInput, setAdminNotesInput] = useState('');
  const [actionError, setActionError] = useState<string | null>(null);

  // Admin notes direct editor state
  const [editingNotesComplaintId, setEditingNotesComplaintId] = useState<string | null>(null);
  const [standaloneAdminNotes, setStandaloneAdminNotes] = useState('');
  const [notesError, setNotesError] = useState<string | null>(null);

  const toggleExpand = (id: string) => {
    setExpandedComplaintId((prev) => (prev === id ? null : id));
  };

  const startStatusTransition = (
    complaint: Complaint,
    nextStatus: ComplaintStatus
  ) => {
    setActiveActionComplaintId(complaint.id);
    setActionNextStatus(nextStatus);
    setAdminNotesInput(complaint.adminNotes || '');
    if (nextStatus === 'in-review') {
      setActionNote('Admin verified ticket details and expedited review with owner.');
    } else if (nextStatus === 'resolved') {
      setActionNote('Issue resolved and confirmed on platform.');
    } else if (nextStatus === 'closed') {
      setActionNote('Ticket officially closed after full verification.');
    }
    setActionError(null);
  };

  const cancelStatusTransition = () => {
    setActiveActionComplaintId(null);
    setActionNextStatus(null);
    setActionNote('');
    setAdminNotesInput('');
    setActionError(null);
  };

  const handleConfirmTransition = async (complaintId: string) => {
    if (!adminId || !actionNextStatus) return;

    if (!actionNote.trim()) {
      setActionError('Please provide a timeline update note.');
      return;
    }

    setActionError(null);

    try {
      await updateMutation.mutateAsync({
        complaintId,
        adminId,
        nextStatus: actionNextStatus,
        note: actionNote.trim(),
        adminNotes: adminNotesInput.trim(),
      });
      cancelStatusTransition();
    } catch (err) {
      setActionError(
        err instanceof Error ? err.message : 'Failed to update complaint status.'
      );
    }
  };

  const openEditNotes = (complaint: Complaint) => {
    setEditingNotesComplaintId(complaint.id);
    setStandaloneAdminNotes(complaint.adminNotes || '');
    setNotesError(null);
  };

  const cancelEditNotes = () => {
    setEditingNotesComplaintId(null);
    setStandaloneAdminNotes('');
    setNotesError(null);
  };

  const handleSaveNotesOnly = async (complaint: Complaint) => {
    if (!adminId) return;

    setNotesError(null);

    try {
      // Keep status unchanged, append a timeline record of admin notes update
      await updateMutation.mutateAsync({
        complaintId: complaint.id,
        adminId,
        nextStatus: complaint.status,
        note: 'Admin updated internal notes.',
        adminNotes: standaloneAdminNotes.trim(),
      });
      cancelEditNotes();
    } catch (err) {
      // Note: if same status transition is prevented by validator, update status
      setNotesError(
        err instanceof Error ? err.message : 'Failed to update admin notes.'
      );
    }
  };

  // Filter complaints
  const filteredComplaints = useMemo(() => {
    return complaints.filter((item) => {
      // Status filter
      if (statusFilter !== 'all' && item.status !== statusFilter) {
        return false;
      }

      // Severity filter
      if (severityFilter !== 'all' && item.severity !== severityFilter) {
        return false;
      }

      // Search term matching ticketId, pgName, or title
      if (searchTerm.trim()) {
        const query = searchTerm.toLowerCase().trim();
        const matchesTicket = item.ticketId.toLowerCase().includes(query);
        const matchesPg = item.pgName.toLowerCase().includes(query);
        const matchesTitle = item.title.toLowerCase().includes(query);
        const matchesUser = item.userName.toLowerCase().includes(query);
        return matchesTicket || matchesPg || matchesTitle || matchesUser;
      }

      return true;
    });
  }, [complaints, statusFilter, severityFilter, searchTerm]);

  // Status counts for overview tabs
  const counts = useMemo(() => {
    return {
      all: complaints.length,
      pending: complaints.filter((c) => c.status === 'pending').length,
      'in-review': complaints.filter((c) => c.status === 'in-review').length,
      resolved: complaints.filter((c) => c.status === 'resolved').length,
      closed: complaints.filter((c) => c.status === 'closed').length,
    };
  }, [complaints]);

  if (isLoading) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 space-y-4">
        <div className="h-8 w-64 bg-[var(--color-paper-sunken)] animate-pulse rounded-lg" />
        <div className="h-14 w-full bg-[var(--color-paper-sunken)] animate-pulse rounded-xl" />
        {[1, 2, 3].map((i) => (
          <div
            key={i}
            className="h-44 rounded-2xl bg-[var(--color-paper-sunken)] animate-pulse border border-[var(--color-rule)]"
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
          Failed to load complaints
        </h2>
        <p className="mt-1 text-xs text-[var(--color-ink-muted)]">
          {error instanceof Error ? error.message : 'Please check your connection and refresh.'}
        </p>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-6">
      {/* Header */}
      <div className="border-b border-[var(--color-rule)] pb-5">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 text-xs font-semibold text-purple-700 bg-purple-50 px-2.5 py-1 rounded-full mb-2">
              <ShieldCheck className="h-3.5 w-3.5" />
              <span>Admin Operations</span>
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-[var(--color-ink)] sm:text-3xl">
              Complaint Management
            </h1>
            <p className="mt-1 text-sm text-[var(--color-ink-muted)]">
              Oversee platform tickets across all accommodations, enforce SLAs, and moderate resolutions.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold text-[var(--color-ink)] bg-[var(--color-paper-sunken)] px-3 py-1.5 rounded-lg border border-[var(--color-rule)]">
              Total: <strong>{complaints.length}</strong> tickets
            </span>
          </div>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="rounded-2xl border border-[var(--color-rule)] bg-[var(--color-paper-raised)] p-4 shadow-xs space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {/* Search */}
          <div className="relative">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-[var(--color-ink-muted)]" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search ticket ID, PG name, title, tenant..."
              className="block w-full rounded-xl border border-[var(--color-rule)] bg-[var(--color-paper-sunken)]/50 pl-9 pr-3 py-2 text-xs text-[var(--color-ink)] placeholder:text-[var(--color-ink-muted)] focus:border-purple-600 focus:bg-[var(--color-paper-raised)] focus:outline-none focus:ring-1 focus:ring-purple-600"
            />
            {searchTerm && (
              <button
                type="button"
                onClick={() => setSearchTerm('')}
                className="absolute right-2.5 top-2.5 text-[var(--color-ink-muted)] hover:text-[var(--color-ink-muted)]"
              >
                <XCircle className="h-4 w-4" />
              </button>
            )}
          </div>

          {/* Status Filter */}
          <div className="flex items-center gap-2">
            <Filter className="h-4 w-4 text-[var(--color-ink-muted)] shrink-0" />
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as 'all' | ComplaintStatus)}
              className="block w-full rounded-xl border border-[var(--color-rule)] bg-[var(--color-paper-sunken)]/50 px-3 py-2 text-xs text-[var(--color-ink)] focus:border-purple-600 focus:bg-[var(--color-paper-raised)] focus:outline-none focus:ring-1 focus:ring-purple-600"
            >
              <option value="all">All Statuses ({counts.all})</option>
              <option value="pending">Pending ({counts.pending})</option>
              <option value="in-review">In Review ({counts['in-review']})</option>
              <option value="resolved">Resolved ({counts.resolved})</option>
              <option value="closed">Closed ({counts.closed})</option>
            </select>
          </div>

          {/* Severity Filter */}
          <div>
            <select
              value={severityFilter}
              onChange={(e) => setSeverityFilter(e.target.value as 'all' | ComplaintSeverity)}
              className="block w-full rounded-xl border border-[var(--color-rule)] bg-[var(--color-paper-sunken)]/50 px-3 py-2 text-xs text-[var(--color-ink)] focus:border-purple-600 focus:bg-[var(--color-paper-raised)] focus:outline-none focus:ring-1 focus:ring-purple-600"
            >
              <option value="all">All Severities</option>
              <option value="critical">Critical</option>
              <option value="high">High</option>
              <option value="medium">Medium</option>
              <option value="low">Low</option>
            </select>
          </div>
        </div>

        {/* Quick status tabs */}
        <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-[var(--color-rule)]">
          {(
            [
              { key: 'all', label: 'All' },
              { key: 'pending', label: 'Pending' },
              { key: 'in-review', label: 'In Review' },
              { key: 'resolved', label: 'Resolved' },
              { key: 'closed', label: 'Closed' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => setStatusFilter(tab.key)}
              className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition-colors cursor-pointer ${
                statusFilter === tab.key
                  ? 'bg-[var(--color-seal)] text-[var(--color-paper)]'
                  : 'bg-[var(--color-paper-sunken)] text-[var(--color-ink-muted)] hover:bg-stone-200/70'
              }`}
            >
              {tab.label} ({counts[tab.key]})
            </button>
          ))}
          {(searchTerm || statusFilter !== 'all' || severityFilter !== 'all') && (
            <button
              type="button"
              onClick={() => {
                setSearchTerm('');
                setStatusFilter('all');
                setSeverityFilter('all');
              }}
              className="text-xs text-purple-600 hover:text-purple-800 ml-auto cursor-pointer font-medium"
            >
              Reset Filters
            </button>
          )}
        </div>
      </div>

      {/* Complaints List */}
      {filteredComplaints.length === 0 ? (
        <div className="mx-auto max-w-md px-4 py-16 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[var(--color-paper-sunken)] text-[var(--color-ink-muted)]">
            <CheckCircle2 className="h-6 w-6" />
          </div>
          <h3 className="mt-4 text-lg font-bold text-[var(--color-ink)]">No complaints found</h3>
          <p className="mt-1 text-xs text-[var(--color-ink-muted)]">
            {complaints.length === 0
              ? 'There are currently no complaints lodged on the platform.'
              : 'No complaints match your search or filter criteria.'}
          </p>
        </div>
      ) : (
        <div className="space-y-5">
          {filteredComplaints.map((complaint: Complaint) => {
            const isExpanded = expandedComplaintId === complaint.id;
            const isActing = activeActionComplaintId === complaint.id;
            const isEditingNotes = editingNotesComplaintId === complaint.id;

            return (
              <div
                key={complaint.id}
                className="overflow-hidden rounded-2xl border border-[var(--color-rule)] bg-[var(--color-paper-raised)] shadow-xs hover:border-[var(--color-rule-strong)] transition-all"
              >
                {/* Header Row */}
                <div className="p-5">
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <span className="font-mono text-xs font-bold text-purple-700 bg-purple-50 px-2.5 py-1 rounded-md border border-purple-100">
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

                  {/* Workflow Stepper */}
                  <div className="mt-5 mb-2 px-2">
                    <ComplaintStatusWorkflow status={complaint.status} />
                  </div>

                  {/* Body Content */}
                  <div className="mt-4">
                    <h3 className="text-base font-bold text-[var(--color-ink)]">
                      {complaint.title}
                    </h3>

                    <div className="mt-1 flex flex-wrap items-center gap-3 text-xs text-[var(--color-ink-muted)]">
                      <div className="flex items-center gap-1.5 font-medium text-[var(--color-ink)]">
                        <Building className="h-3.5 w-3.5 text-[var(--color-ink-muted)]" />
                        <span>{complaint.pgName}</span>
                      </div>
                      <span className="text-stone-300">•</span>
                      <div className="flex items-center gap-1.5 text-[var(--color-ink-muted)]">
                        <UserIcon className="h-3.5 w-3.5 text-[var(--color-ink-muted)]" />
                        <span>
                          Tenant: {complaint.userName}
                          {complaint.userEmail ? ` (${complaint.userEmail})` : ''}
                        </span>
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

                    <p className="mt-2.5 text-xs text-[var(--color-ink-muted)] leading-relaxed">
                      {complaint.description}
                    </p>
                  </div>

                  {/* Admin Notes Preview (if exists) */}
                  {complaint.adminNotes && !isEditingNotes && (
                    <div className="mt-3 flex items-start justify-between gap-3 rounded-xl bg-amber-50/80 p-3 text-xs text-amber-900 border border-amber-200">
                      <div className="flex items-start gap-2">
                        <MessageSquare className="h-4 w-4 shrink-0 text-amber-700 mt-0.5" />
                        <div>
                          <strong className="block font-semibold">Admin Internal Notes:</strong>
                          <span className="mt-0.5 block text-[var(--color-ink)]">{complaint.adminNotes}</span>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => openEditNotes(complaint)}
                        className="inline-flex items-center gap-1 text-[11px] font-semibold text-amber-800 hover:text-amber-950 cursor-pointer"
                      >
                        <Edit3 className="h-3 w-3" />
                        <span>Edit</span>
                      </button>
                    </div>
                  )}

                  {/* Standalone Admin Notes Editor */}
                  {isEditingNotes && (
                    <div className="mt-3 rounded-xl bg-[var(--color-paper-sunken)] p-3.5 border border-[var(--color-rule)] space-y-2.5 animate-in fade-in">
                      <div className="flex items-center justify-between">
                        <label
                          htmlFor={`adminNotes-${complaint.id}`}
                          className="block text-xs font-bold text-[var(--color-ink)]"
                        >
                          Edit Admin Internal Notes
                        </label>
                        <span className="text-[11px] text-[var(--color-ink-muted)]">
                          Visible only to platform staff
                        </span>
                      </div>
                      {notesError && (
                        <p className="text-xs text-rose-600">{notesError}</p>
                      )}
                      <textarea
                        id={`adminNotes-${complaint.id}`}
                        rows={2}
                        value={standaloneAdminNotes}
                        onChange={(e) => setStandaloneAdminNotes(e.target.value)}
                        placeholder="Add internal resolution instructions or owner coordination logs..."
                        className="block w-full rounded-lg border border-[var(--color-rule-strong)] bg-[var(--color-paper-raised)] p-2.5 text-xs text-[var(--color-ink)] focus:outline-none focus:ring-2 focus:ring-purple-100 focus:border-purple-600"
                      />
                      <div className="flex justify-end gap-2">
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={cancelEditNotes}
                          disabled={updateMutation.isPending}
                        >
                          Cancel
                        </Button>
                        <Button
                          type="button"
                          variant="primary"
                          size="sm"
                          onClick={() => handleSaveNotesOnly(complaint)}
                          disabled={updateMutation.isPending}
                          className="text-xs bg-purple-600 hover:bg-purple-700"
                        >
                          {updateMutation.isPending ? 'Saving...' : 'Save Notes'}
                        </Button>
                      </div>
                    </div>
                  )}

                  {/* Actions & Timeline Controls */}
                  <div className="mt-5 pt-3 border-t border-[var(--color-rule)] flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <button
                        type="button"
                        onClick={() => toggleExpand(complaint.id)}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-purple-600 hover:text-purple-700 cursor-pointer"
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

                      {!complaint.adminNotes && !isEditingNotes && (
                        <button
                          type="button"
                          onClick={() => openEditNotes(complaint)}
                          className="inline-flex items-center gap-1 text-xs text-[var(--color-ink-muted)] hover:text-[var(--color-ink)] cursor-pointer"
                        >
                          <Edit3 className="h-3 w-3" />
                          <span>Add Admin Notes</span>
                        </button>
                      )}
                    </div>

                    {/* Admin Workflow Transition Buttons */}
                    {!isActing && (
                      <div className="flex items-center gap-2">
                        {complaint.status === 'pending' && (
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => startStatusTransition(complaint, 'in-review')}
                            className="inline-flex items-center gap-1 text-xs border-purple-200 text-purple-700 hover:bg-purple-50"
                          >
                            <span>Mark In Review</span>
                            <ArrowRight className="h-3.5 w-3.5" />
                          </Button>
                        )}

                        {complaint.status === 'in-review' && (
                          <Button
                            type="button"
                            variant="primary"
                            size="sm"
                            onClick={() => startStatusTransition(complaint, 'resolved')}
                            className="inline-flex items-center gap-1 text-xs bg-emerald-600 hover:bg-emerald-700"
                          >
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            <span>Mark Resolved</span>
                          </Button>
                        )}

                        {complaint.status === 'resolved' && (
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => startStatusTransition(complaint, 'closed')}
                            className="inline-flex items-center gap-1 text-xs border-[var(--color-rule-strong)] text-[var(--color-ink)] hover:bg-[var(--color-paper-sunken)]"
                          >
                            <XCircle className="h-3.5 w-3.5" />
                            <span>Close Ticket</span>
                          </Button>
                        )}

                        {complaint.status === 'closed' && (
                          <span className="text-xs font-semibold text-[var(--color-ink-muted)] bg-[var(--color-paper-sunken)] px-3 py-1 rounded-full border border-[var(--color-rule)]">
                            Ticket Closed & Archived
                          </span>
                        )}
                      </div>
                    )}
                  </div>

                  {/* Transition Form / Confirmation */}
                  {isActing && (
                    <div className="mt-4 rounded-xl bg-purple-50/60 p-4 border border-purple-100 space-y-3 animate-in fade-in">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-purple-900">
                          Admin Status Update:{' '}
                          <span className="uppercase text-purple-700 font-extrabold">
                            {actionNextStatus}
                          </span>
                        </span>
                        <span className="text-[11px] text-[var(--color-ink-muted)]">
                          Timeline entry will be signed with role: <strong>admin</strong>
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
                          Timeline Resolution Note *
                        </label>
                        <input
                          id={`actionNote-${complaint.id}`}
                          type="text"
                          value={actionNote}
                          onChange={(e) => setActionNote(e.target.value)}
                          disabled={updateMutation.isPending}
                          placeholder="e.g. Verified with property owner and tenant that issue was resolved."
                          className="block w-full rounded-lg border border-[var(--color-rule-strong)] bg-[var(--color-paper-raised)] px-3 py-2 text-xs text-[var(--color-ink)] focus:outline-none focus:ring-2 focus:ring-purple-100 focus:border-purple-600"
                        />
                      </div>

                      <div>
                        <label
                          htmlFor={`actionAdminNotes-${complaint.id}`}
                          className="block text-xs font-semibold text-[var(--color-ink)] mb-1"
                        >
                          Admin Internal Notes (Optional)
                        </label>
                        <input
                          id={`actionAdminNotes-${complaint.id}`}
                          type="text"
                          value={adminNotesInput}
                          onChange={(e) => setAdminNotesInput(e.target.value)}
                          disabled={updateMutation.isPending}
                          placeholder="Internal admin comments..."
                          className="block w-full rounded-lg border border-[var(--color-rule-strong)] bg-[var(--color-paper-raised)] px-3 py-2 text-xs text-[var(--color-ink)] focus:outline-none focus:ring-2 focus:ring-purple-100 focus:border-purple-600"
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
                          className="inline-flex items-center gap-1.5 bg-purple-600 hover:bg-purple-700"
                        >
                          {updateMutation.isPending ? (
                            <>
                              <Loader2 className="h-3.5 w-3.5 animate-spin" />
                              <span>Updating Ticket...</span>
                            </>
                          ) : (
                            <span>Confirm & Update Timeline</span>
                          )}
                        </Button>
                      </div>
                    </div>
                  )}
                </div>

                {/* Expanded Timeline View */}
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
                              <div className="absolute -left-1.5 mt-1.5 h-3 w-3 rounded-full border-2 border-white bg-purple-600 shadow-xs" />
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
                                <span
                                  className={`rounded px-1.5 py-0.2 text-[10px] font-semibold uppercase ${
                                    entry.authorRole === 'admin'
                                      ? 'bg-[var(--color-seal-tint)] text-[var(--color-seal-hover)] border border-[var(--color-seal)]/25'
                                      : 'bg-[var(--color-paper-sunken)] text-[var(--color-ink)]'
                                  }`}
                                >
                                  {entry.authorRole}
                                </span>
                              </div>
                              <p className="mt-1 text-xs text-[var(--color-ink)]">{entry.note}</p>
                            </li>
                          ))}
                      </ol>
                    ) : (
                      <p className="text-xs text-[var(--color-ink-muted)] italic">No timeline logs recorded.</p>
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
