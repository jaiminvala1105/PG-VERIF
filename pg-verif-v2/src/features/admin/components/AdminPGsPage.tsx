import React, { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  Building2,
  Search,
  Filter,
  CheckCircle2,
  Clock,
  XCircle,
  AlertCircle,
  MapPin,
  Calendar,
  Phone,
  Mail,
  Utensils,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  ShieldCheck,
  RefreshCw,
  Loader2,
  IndianRupee,
  Users,
} from 'lucide-react';
import { Button, Skeleton, Badge, Select, EmptyState } from '@/components/ui';
import { useAuth } from '@/features/auth';
import type { PG, PGStatus } from '@/features/pgs/types';
import { useAdminPGs, useUpdatePGStatusByAdmin } from '../useAdmin';
import { filterAdminPGs, paginatePGs } from '../adminPGWorkflow';

export const AdminPGsPage: React.FC = () => {
  const { user: currentAdmin } = useAuth();
  const adminId = currentAdmin?.uid;

  const { data: pgs = [], isLoading, isError, error, refetch } = useAdminPGs();
  const updateStatusMutation = useUpdatePGStatusByAdmin(adminId);

  // Filters & Pagination State
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | PGStatus>('all');
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 8;

  // Status Action Modal State
  const [targetPG, setTargetPG] = useState<PG | null>(null);
  const [targetNewStatus, setTargetNewStatus] = useState<PGStatus | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  // Derived metrics
  const totalCount = pgs.length;
  const pendingCount = pgs.filter((p) => p.status === 'pending').length;
  const verifiedCount = pgs.filter((p) => p.status === 'verified').length;
  const rejectedCount = pgs.filter((p) => p.status === 'rejected').length;

  // Filtered list
  const filteredPGs = useMemo(() => {
    return filterAdminPGs(pgs, searchQuery, statusFilter);
  }, [pgs, searchQuery, statusFilter]);

  // Paginated list
  const paginationResult = useMemo(() => {
    return paginatePGs(filteredPGs, currentPage, pageSize);
  }, [filteredPGs, currentPage, pageSize]);

  const handleOpenAction = (pg: PG, nextStatus: PGStatus) => {
    setTargetPG(pg);
    setTargetNewStatus(nextStatus);
    setActionError(null);
  };

  const handleCloseAction = () => {
    setTargetPG(null);
    setTargetNewStatus(null);
    setActionError(null);
  };

  const handleConfirmStatusChange = async () => {
    if (!targetPG || !targetNewStatus || !adminId) return;

    setActionError(null);
    setSuccessMessage(null);

    try {
      await updateStatusMutation.mutateAsync({
        pgId: targetPG.id,
        newStatus: targetNewStatus,
      });

      setSuccessMessage(
        `Successfully updated status of "${targetPG.name}" to "${targetNewStatus}".`
      );
      handleCloseAction();
    } catch (err) {
      setActionError(
        err instanceof Error ? err.message : 'Failed to update PG status.'
      );
    }
  };

  const renderStatusBadge = (status: PGStatus) => {
    switch (status) {
      case 'verified':
        return (
          <Badge variant="success" size="sm" dot>
            Verified
          </Badge>
        );
      case 'rejected':
        return (
          <Badge variant="danger" size="sm" dot>
            Rejected
          </Badge>
        );
      case 'pending':
      default:
        return (
          <Badge variant="warning" size="sm" dot>
            Pending Review
          </Badge>
        );
    }
  };

  const formatGender = (gender: string) => {
    if (gender === 'male') return 'Boys PG';
    if (gender === 'female') return 'Girls PG';
    return 'Unisex / Co-ed';
  };

  const formatDate = (isoString: string) => {
    try {
      return new Date(isoString).toLocaleDateString('en-IN', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      });
    } catch {
      return 'N/A';
    }
  };

  if (isLoading) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-6">
        <Skeleton className="h-10 w-64 rounded-xl" />
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
          <Skeleton className="h-24 rounded-2xl" />
          <Skeleton className="h-24 rounded-2xl" />
          <Skeleton className="h-24 rounded-2xl" />
          <Skeleton className="h-24 rounded-2xl" />
        </div>
        <Skeleton className="h-96 rounded-2xl" />
      </div>
    );
  }

  if (isError) {
    return (
      <div className="mx-auto max-w-md px-4 py-16 text-center">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-rose-50 text-rose-600">
          <AlertCircle className="h-6 w-6" />
        </div>
        <h2 className="mt-4 text-lg font-bold text-[var(--color-ink)]">
          Failed to load PG listings
        </h2>
        <p className="mt-1 text-xs text-[var(--color-ink-muted)]">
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
      {/* Header Banner */}
      <div className="rounded-2xl border border-[var(--color-rule)] bg-[var(--color-paper-raised)] p-6 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-purple-50 text-purple-600 border border-purple-100">
              <Building2 className="h-6 w-6" />
            </span>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-xl font-bold tracking-tight text-[var(--color-ink)] sm:text-2xl">
                  PG Moderation & Verification
                </h1>
                <Badge variant="default" size="sm">
                  Phase 7.5
                </Badge>
              </div>
              <p className="mt-0.5 text-xs text-[var(--color-ink-muted)]">
                Inspect accommodation submissions, audit pricing & amenities, and control verification status.
              </p>
            </div>
          </div>

          <Button
            variant="outline"
            size="sm"
            onClick={() => refetch()}
            className="gap-2 text-xs self-start sm:self-auto"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            <span>Refresh</span>
          </Button>
        </div>
      </div>

      {/* Metric Counters */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="rounded-2xl border border-[var(--color-rule)] bg-[var(--color-paper-raised)] p-4 shadow-xs">
          <div className="flex items-center justify-between text-[var(--color-ink-muted)] text-xs font-semibold">
            <span>Total Listings</span>
            <Building2 className="h-4 w-4 text-[var(--color-ink-muted)]" />
          </div>
          <p className="mt-2 text-2xl font-bold text-[var(--color-ink)]">{totalCount}</p>
        </div>

        <div className="rounded-2xl border border-amber-200 bg-amber-50/50 p-4 shadow-xs">
          <div className="flex items-center justify-between text-amber-700 text-xs font-semibold">
            <span>Pending Review</span>
            <Clock className="h-4 w-4 text-amber-600" />
          </div>
          <p className="mt-2 text-2xl font-bold text-amber-900">{pendingCount}</p>
        </div>

        <div className="rounded-2xl border border-emerald-200 bg-emerald-50/50 p-4 shadow-xs">
          <div className="flex items-center justify-between text-emerald-700 text-xs font-semibold">
            <span>Verified Live</span>
            <CheckCircle2 className="h-4 w-4 text-emerald-600" />
          </div>
          <p className="mt-2 text-2xl font-bold text-emerald-900">{verifiedCount}</p>
        </div>

        <div className="rounded-2xl border border-rose-200 bg-rose-50/50 p-4 shadow-xs">
          <div className="flex items-center justify-between text-rose-700 text-xs font-semibold">
            <span>Rejected</span>
            <XCircle className="h-4 w-4 text-rose-600" />
          </div>
          <p className="mt-2 text-2xl font-bold text-rose-900">{rejectedCount}</p>
        </div>
      </div>

      {/* Success Notification */}
      {successMessage && (
        <div className="flex items-center justify-between rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-xs font-medium text-emerald-800 animate-in fade-in duration-200">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
            <span>{successMessage}</span>
          </div>
          <button
            onClick={() => setSuccessMessage(null)}
            className="text-emerald-600 hover:text-emerald-900 font-bold ml-2"
          >
            ✕
          </button>
        </div>
      )}

      {/* Search and Filters Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 rounded-2xl border border-[var(--color-rule)] bg-[var(--color-paper-raised)] p-4 shadow-xs">
        <div className="relative flex-1">
          <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--color-ink-muted)]" />
          <input
            type="text"
            placeholder="Search by PG name, city, address, owner contact..."
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setCurrentPage(1);
            }}
            className="w-full rounded-xl border border-[var(--color-rule)] bg-[var(--color-paper-sunken)]/50 pl-10 pr-4 py-2 text-xs text-[var(--color-ink)] placeholder:text-[var(--color-ink-muted)]/70 focus:border-[var(--color-seal)] focus:bg-[var(--color-paper-raised)] focus:outline-none focus:ring-1 focus:ring-[var(--color-seal)] transition-colors"
          />
        </div>

        <div className="w-full sm:w-52">
          <Select
            aria-label="Filter properties by status"
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value as 'all' | PGStatus);
              setCurrentPage(1);
            }}
            startIcon={<Filter className="h-3.5 w-3.5" aria-hidden="true" />}
          >
            <option value="all">All Statuses ({totalCount})</option>
            <option value="pending">Pending ({pendingCount})</option>
            <option value="verified">Verified ({verifiedCount})</option>
            <option value="rejected">Rejected ({rejectedCount})</option>
          </Select>
        </div>
      </div>

      {/* PG Listings Grid */}
      {paginationResult.items.length === 0 ? (
        <EmptyState
          icon={<Building2 className="h-6 w-6 text-[var(--color-ink-muted)]" aria-hidden="true" />}
          title="No properties match criteria"
          description="Try adjusting your search terms or status filter."
          action={
            (searchQuery || statusFilter !== 'all') ? (
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  setSearchQuery('');
                  setStatusFilter('all');
                  setCurrentPage(1);
                }}
              >
                Reset Filters
              </Button>
            ) : undefined
          }
        />
      ) : (
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {paginationResult.items.map((pg) => {
              const isActionInProgress =
                updateStatusMutation.isPending &&
                updateStatusMutation.variables?.pgId === pg.id;

              return (
                <div
                  key={pg.id}
                  className="rounded-2xl border border-[var(--color-rule)] bg-[var(--color-paper-raised)] p-5 shadow-xs hover:border-[var(--color-rule-strong)] transition-all flex flex-col justify-between"
                >
                  <div className="space-y-4">
                    {/* Top Row: Name, Status & Gender */}
                    <div className="flex items-start justify-between gap-3">
                      <div className="space-y-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <h3 className="text-base font-bold text-[var(--color-ink)] truncate">
                            {pg.name}
                          </h3>
                        </div>
                        <p className="flex items-center gap-1.5 text-xs text-[var(--color-ink-muted)]">
                          <MapPin className="h-3.5 w-3.5 shrink-0 text-[var(--color-ink-muted)]" />
                          <span className="truncate">{pg.address}, {pg.city}</span>
                        </p>
                      </div>
                      <div className="flex flex-col items-end gap-1 shrink-0">
                        {renderStatusBadge(pg.status)}
                        <span className="text-[11px] font-semibold text-[var(--color-ink-muted)]">
                          {formatGender(pg.gender)}
                        </span>
                      </div>
                    </div>

                    {/* Pricing, Deposit & Notice Details */}
                    <div className="grid grid-cols-3 gap-2 rounded-xl bg-[var(--color-paper-sunken)] p-3 text-xs border border-[var(--color-rule)]">
                      <div>
                        <span className="text-[10px] text-[var(--color-ink-muted)] block font-medium">Starts At</span>
                        <span className="font-bold text-[var(--color-seal)] flex items-center">
                          <IndianRupee className="h-3 w-3 inline" />
                          {pg.minPrice.toLocaleString('en-IN')}/mo
                        </span>
                      </div>
                      <div>
                        <span className="text-[10px] text-[var(--color-ink-muted)] block font-medium">Deposit</span>
                        <span className="font-semibold text-[var(--color-ink)]">
                          ₹{pg.deposit.toLocaleString('en-IN')}
                        </span>
                      </div>
                      <div>
                        <span className="text-[10px] text-[var(--color-ink-muted)] block font-medium">Notice Period</span>
                        <span className="font-semibold text-[var(--color-ink)] truncate block">
                          {pg.noticePeriod || '30 Days'}
                        </span>
                      </div>
                    </div>

                    {/* Amenities & Food */}
                    <div className="space-y-2 text-xs">
                      <div>
                        <span className="text-[11px] font-semibold text-[var(--color-ink-muted)] block mb-1">
                          Amenities ({pg.amenities?.length || 0})
                        </span>
                        <div className="flex flex-wrap gap-1">
                          {pg.amenities && pg.amenities.length > 0 ? (
                            pg.amenities.slice(0, 5).map((amenity, idx) => (
                              <span
                                key={idx}
                                className="rounded-md bg-[var(--color-paper-sunken)] px-2 py-0.5 text-[10px] text-[var(--color-ink-muted)] font-medium"
                              >
                                {amenity}
                              </span>
                            ))
                          ) : (
                            <span className="text-[11px] text-[var(--color-ink-muted)]">None specified</span>
                          )}
                          {pg.amenities && pg.amenities.length > 5 && (
                            <span className="rounded-md bg-[var(--color-paper-sunken)] px-2 py-0.5 text-[10px] text-[var(--color-ink-muted)] font-medium">
                              +{pg.amenities.length - 5} more
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5 text-[var(--color-ink-muted)] text-xs">
                        <Utensils className="h-3.5 w-3.5 text-[var(--color-ink-muted)] shrink-0" />
                        <span>
                          Food:{' '}
                          {pg.food?.available ? (
                            <span className="font-semibold text-emerald-700 capitalize">
                              {pg.food.type || 'Included'}
                            </span>
                          ) : (
                            <span className="text-[var(--color-ink-muted)]">Not provided / Self-cooking</span>
                          )}
                        </span>
                      </div>
                    </div>

                    {/* Owner & Submission Metadata */}
                    <div className="rounded-xl border border-[var(--color-rule)] bg-[var(--color-paper-sunken)]/70 p-3 text-xs space-y-1.5">
                      <div className="flex items-center justify-between">
                        <span className="text-[11px] text-[var(--color-ink-muted)] flex items-center gap-1">
                          <Users className="h-3 w-3" />
                          Owner UID
                        </span>
                        <span className="font-mono text-[11px] text-[var(--color-ink)] select-all font-semibold">
                          {pg.ownerId}
                        </span>
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-[var(--color-rule)]/60 text-[11px] text-[var(--color-ink-muted)]">
                        <span className="flex items-center gap-1">
                          <Phone className="h-3 w-3 text-[var(--color-ink-muted)]" />
                          <span>{pg.contactPhone || 'No phone'}</span>
                        </span>
                        <span className="flex items-center gap-1">
                          <Mail className="h-3 w-3 text-[var(--color-ink-muted)]" />
                          <span className="truncate max-w-[150px]">{pg.contactEmail || 'No email'}</span>
                        </span>
                      </div>

                      <div className="flex items-center justify-between pt-1 border-t border-[var(--color-rule)]/60 text-[10px] text-[var(--color-ink-muted)]">
                        <span className="flex items-center gap-1">
                          <Calendar className="h-3 w-3" />
                          Created: {formatDate(pg.createdAt)}
                        </span>
                        <span>
                          Updated: {formatDate(pg.updatedAt)}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Moderation Actions Bar */}
                  <div className="mt-5 pt-4 border-t border-[var(--color-rule)] flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2 flex-1">
                      {/* Action for pending -> verified or rejected -> verified */}
                      {pg.status !== 'verified' && (
                        <Button
                          variant="primary"
                          size="sm"
                          disabled={isActionInProgress}
                          onClick={() => handleOpenAction(pg, 'verified')}
                          className="flex-1 gap-1 text-xs bg-emerald-600 hover:bg-emerald-700"
                        >
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          <span>Verify PG</span>
                        </Button>
                      )}

                      {/* Action for pending -> rejected or verified -> rejected */}
                      {pg.status !== 'rejected' && (
                        <Button
                          variant="outline"
                          size="sm"
                          disabled={isActionInProgress}
                          onClick={() => handleOpenAction(pg, 'rejected')}
                          className="flex-1 gap-1 text-xs text-rose-600 hover:bg-rose-50 hover:text-rose-700 hover:border-rose-200"
                        >
                          <XCircle className="h-3.5 w-3.5" />
                          <span>Reject PG</span>
                        </Button>
                      )}
                    </div>

                    {/* View public listing if verified */}
                    {pg.status === 'verified' && (
                      <Link to={`/explore/${pg.id}`} target="_blank" rel="noopener noreferrer">
                        <Button variant="ghost" size="sm" className="gap-1 text-xs text-[var(--color-seal)]">
                          <ExternalLink className="h-3.5 w-3.5" />
                          <span>View Page</span>
                        </Button>
                      </Link>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Pagination Controls */}
          {paginationResult.totalPages > 1 && (
            <div className="flex items-center justify-between rounded-2xl border border-[var(--color-rule)] bg-[var(--color-paper-raised)] px-4 py-3 shadow-xs">
              <span className="text-xs text-[var(--color-ink-muted)]">
                Showing{' '}
                <span className="font-semibold text-[var(--color-ink)]">
                  {(paginationResult.currentPage - 1) * pageSize + 1}
                </span>{' '}
                to{' '}
                <span className="font-semibold text-[var(--color-ink)]">
                  {Math.min(
                    paginationResult.currentPage * pageSize,
                    paginationResult.totalItems
                  )}
                </span>{' '}
                of{' '}
                <span className="font-semibold text-[var(--color-ink)]">
                  {paginationResult.totalItems}
                </span>{' '}
                properties
              </span>

              <div className="flex items-center gap-1.5">
                <Button
                  variant="outline"
                  size="sm"
                  disabled={paginationResult.currentPage === 1}
                  onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                  className="h-8 w-8 p-0"
                  aria-label="Previous Page"
                >
                  <ChevronLeft className="h-4 w-4" />
                </Button>

                <span className="px-2 text-xs font-semibold text-[var(--color-ink)]">
                  Page {paginationResult.currentPage} of {paginationResult.totalPages}
                </span>

                <Button
                  variant="outline"
                  size="sm"
                  disabled={
                    paginationResult.currentPage === paginationResult.totalPages
                  }
                  onClick={() =>
                    setCurrentPage((p) =>
                      Math.min(paginationResult.totalPages, p + 1)
                    )
                  }
                  className="h-8 w-8 p-0"
                  aria-label="Next Page"
                >
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Confirmation Modal */}
      {targetPG && targetNewStatus && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[var(--color-ink)]/40 backdrop-blur-xs p-4 animate-in fade-in duration-150">
          <div className="w-full max-w-md rounded-2xl border border-[var(--color-rule)] bg-[var(--color-paper-raised)] p-6 shadow-xl space-y-4">
            <div className="flex items-center gap-3">
              <span
                className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
                  targetNewStatus === 'verified'
                    ? 'bg-emerald-50 text-emerald-600 border border-emerald-100'
                    : 'bg-rose-50 text-rose-600 border border-rose-100'
                }`}
              >
                {targetNewStatus === 'verified' ? (
                  <CheckCircle2 className="h-5 w-5" />
                ) : (
                  <XCircle className="h-5 w-5" />
                )}
              </span>
              <div>
                <h3 className="text-base font-bold text-[var(--color-ink)]">
                  {targetNewStatus === 'verified'
                    ? 'Verify Property Listing'
                    : 'Reject Property Listing'}
                </h3>
                <p className="text-xs text-[var(--color-ink-muted)]">
                  Review moderation action before confirming.
                </p>
              </div>
            </div>

            <div className="rounded-xl border border-[var(--color-rule)] bg-[var(--color-paper-sunken)] p-3.5 text-xs space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[var(--color-ink-muted)]">Property:</span>
                <span className="font-bold text-[var(--color-ink)]">{targetPG.name}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[var(--color-ink-muted)]">City / Address:</span>
                <span className="text-[var(--color-ink)]">{targetPG.city}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[var(--color-ink-muted)]">Current Status:</span>
                <span>{renderStatusBadge(targetPG.status)}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[var(--color-ink-muted)]">Target Status:</span>
                <span>{renderStatusBadge(targetNewStatus)}</span>
              </div>
            </div>

            <div className="text-xs text-[var(--color-ink-muted)] leading-relaxed">
              {targetNewStatus === 'verified' ? (
                <span>
                  This listing will be marked as <strong className="text-emerald-700">Verified</strong> and will immediately become discoverable to tenants on public explore pages.
                </span>
              ) : (
                <span>
                  This listing will be marked as <strong className="text-rose-700">Rejected</strong> and will not be displayed on public search/explore pages.
                </span>
              )}
            </div>

            {actionError && (
              <div className="flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs text-rose-700">
                <AlertCircle className="h-4 w-4 shrink-0" />
                <span>{actionError}</span>
              </div>
            )}

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-[var(--color-rule)]">
              <Button
                variant="outline"
                size="sm"
                disabled={updateStatusMutation.isPending}
                onClick={handleCloseAction}
                className="text-xs"
              >
                Cancel
              </Button>
              <Button
                variant={targetNewStatus === 'verified' ? 'primary' : 'danger'}
                size="sm"
                disabled={updateStatusMutation.isPending}
                onClick={handleConfirmStatusChange}
                className={`text-xs gap-1.5 ${
                  targetNewStatus === 'verified'
                    ? 'bg-emerald-600 hover:bg-emerald-700 text-white'
                    : ''
                }`}
              >

                {updateStatusMutation.isPending ? (
                  <>
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    <span>Updating...</span>
                  </>
                ) : (
                  <>
                    <ShieldCheck className="h-3.5 w-3.5" />
                    <span>Confirm {targetNewStatus === 'verified' ? 'Verification' : 'Rejection'}</span>
                  </>
                )}
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
