import React, { useState, useMemo } from 'react';
import {
  Building2,
  Plus,
  Search,
  Filter,
  AlertCircle,
  Building,
  CheckCircle2,
  Clock,
  RefreshCw,
} from 'lucide-react';
import { Button, Skeleton } from '@/components/ui';
import { useAuth } from '@/features/auth';
import type { PG, PGStatus } from '@/features/pgs/types';
import { useOwnerPGs } from '../useOwnerPGs';
import { OwnerPGCard } from './OwnerPGCard';
import { OwnerPGModal } from './OwnerPGModal';

export const OwnerPGsPage: React.FC = () => {
  const { user, profile } = useAuth();
  const ownerId = user?.uid || '';

  const { data: pgs = [], isLoading, isError, error, refetch } = useOwnerPGs(ownerId);

  // Filter state
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | PGStatus>('all');

  // Modal state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingPG, setEditingPG] = useState<PG | null>(null);

  const openCreateModal = () => {
    setEditingPG(null);
    setIsModalOpen(true);
  };

  const openEditModal = (pg: PG) => {
    setEditingPG(pg);
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setEditingPG(null);
  };

  // Metrics
  const totalCount = pgs.length;
  const verifiedCount = pgs.filter((p) => p.status === 'verified').length;
  const pendingCount = pgs.filter((p) => p.status === 'pending').length;

  // Filtered PGs
  const filteredPGs = useMemo(() => {
    return pgs.filter((pg) => {
      const matchesSearch =
        searchQuery.trim() === '' ||
        pg.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        pg.city.toLowerCase().includes(searchQuery.toLowerCase()) ||
        pg.address.toLowerCase().includes(searchQuery.toLowerCase());

      const matchesStatus =
        statusFilter === 'all' || pg.status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [pgs, searchQuery, statusFilter]);

  if (isLoading) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <Skeleton className="h-10 w-64 rounded-xl" />
          <Skeleton className="h-10 w-36 rounded-xl" />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Skeleton className="h-80 rounded-2xl" />
          <Skeleton className="h-80 rounded-2xl" />
          <Skeleton className="h-80 rounded-2xl" />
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
        <h2 className="mt-4 text-lg font-bold text-[var(--color-ink)]">
          Failed to load your properties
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
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-[var(--color-rule)] pb-5">
        <div>
          <div className="flex items-center gap-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[var(--color-seal-tint)] text-[var(--color-seal)]">
              <Building className="h-4 w-4" />
            </span>
            <h1 className="text-2xl font-bold tracking-tight text-[var(--color-ink)] sm:text-3xl">
              My PG Listings
            </h1>
          </div>
          <p className="mt-1 text-xs sm:text-sm text-[var(--color-ink-muted)]">
            Manage your registered PG accommodations, room pricing, and verification status.
          </p>
        </div>

        <div>
          <Button
            type="button"
            variant="primary"
            size="md"
            onClick={openCreateModal}
            className="gap-2 shadow-sm"
          >
            <Plus className="h-4 w-4" />
            <span>Add New Property</span>
          </Button>
        </div>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="rounded-xl border border-[var(--color-rule)] bg-[var(--color-paper-raised)] p-4 shadow-xs">
          <span className="text-xs font-medium text-[var(--color-ink-muted)]">Total Listed PGs</span>
          <p className="mt-1 text-2xl font-bold text-[var(--color-ink)]">{totalCount}</p>
        </div>
        <div className="rounded-xl border border-emerald-100 bg-emerald-50/50 p-4 shadow-xs">
          <span className="text-xs font-medium text-emerald-800 flex items-center gap-1.5">
            <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
            <span>Verified Properties</span>
          </span>
          <p className="mt-1 text-2xl font-bold text-emerald-900">{verifiedCount}</p>
        </div>
        <div className="rounded-xl border border-amber-100 bg-amber-50/50 p-4 shadow-xs">
          <span className="text-xs font-medium text-amber-800 flex items-center gap-1.5">
            <Clock className="h-3.5 w-3.5 text-amber-600" />
            <span>Pending Review</span>
          </span>
          <p className="mt-1 text-2xl font-bold text-amber-900">{pendingCount}</p>
        </div>
      </div>

      {/* Filters & Search */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 rounded-xl bg-[var(--color-paper-raised)] p-3 border border-[var(--color-rule)]">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-[var(--color-ink-muted)]" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search your properties by name, city, or address..."
            className="w-full rounded-lg border-0 bg-transparent pl-9 pr-3 py-1.5 text-xs text-[var(--color-ink)] placeholder:text-[var(--color-ink-muted)] focus:outline-none focus:ring-0"
          />
        </div>

        <div className="flex items-center gap-2 border-t sm:border-t-0 sm:border-l border-[var(--color-rule)] pt-2 sm:pt-0 sm:pl-3">
          <span className="text-xs text-[var(--color-ink-muted)] flex items-center gap-1">
            <Filter className="h-3 w-3" />
            <span>Status:</span>
          </span>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as 'all' | PGStatus)}
            className="rounded-lg border border-[var(--color-rule)] bg-[var(--color-paper-raised)] px-2.5 py-1 text-xs text-[var(--color-ink)] focus:outline-none focus:ring-2 focus:ring-indigo-100 focus:border-[var(--color-seal)]"
          >
            <option value="all">All Properties ({totalCount})</option>
            <option value="verified">Verified ({verifiedCount})</option>
            <option value="pending">Pending ({pendingCount})</option>
            <option value="rejected">Rejected</option>
          </select>
        </div>
      </div>

      {/* PG Cards Grid */}
      {filteredPGs.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[var(--color-rule)] bg-[var(--color-paper-raised)] p-12 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[var(--color-seal-tint)] text-[var(--color-seal)]">
            <Building2 className="h-7 w-7" />
          </div>
          <h3 className="mt-4 text-base font-bold text-[var(--color-ink)]">
            {pgs.length === 0 ? 'No PG listings found' : 'No properties match your filter'}
          </h3>
          <p className="mx-auto mt-1 max-w-sm text-xs text-[var(--color-ink-muted)]">
            {pgs.length === 0
              ? 'You have not added any accommodations yet. List your first PG property to begin receiving tenant inquiries.'
              : 'Try clearing your search query or switching your status filter.'}
          </p>
          <div className="mt-6 flex justify-center gap-3">
            {pgs.length === 0 ? (
              <Button variant="primary" size="md" onClick={openCreateModal} className="gap-2">
                <Plus className="h-4 w-4" />
                <span>Add Your First PG</span>
              </Button>
            ) : (
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  setSearchQuery('');
                  setStatusFilter('all');
                }}
              >
                Clear Filters
              </Button>
            )}
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredPGs.map((pg) => (
            <OwnerPGCard key={pg.id} pg={pg} onEdit={openEditModal} />
          ))}
        </div>
      )}

      {/* Create / Edit Modal */}
      <OwnerPGModal
        isOpen={isModalOpen}
        onClose={closeModal}
        ownerId={ownerId}
        defaultEmail={profile?.email || user?.email || ''}
        defaultPhone={profile?.phoneNumber || ''}
        editingPG={editingPG}
      />
    </div>
  );
};
