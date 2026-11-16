import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  Clock,
  CheckCircle2,
  Calendar,
  Building,
  AlertCircle,
  ChevronDown,
  ChevronUp,
  RefreshCw,
} from 'lucide-react';

import { Button } from '@/components/ui';
import { useAuth } from '@/features/auth';
import { useUserComplaints } from '../useComplaints';
import {
  ComplaintStatusBadge,
  ComplaintSeverityBadge,
  ComplaintSLABadge,
  ComplaintStatusWorkflow,
} from './ComplaintWorkflowPresentation';
import type { Complaint } from '../types';

export const MyComplaintsPage: React.FC = () => {
  const { user } = useAuth();
  const userId = user?.uid;

  const { data: complaints = [], isLoading, isError, error, refetch } = useUserComplaints(userId);
  const [expandedComplaintId, setExpandedComplaintId] = useState<string | null>(null);

  const toggleExpand = (id: string) => {
    setExpandedComplaintId((prev) => (prev === id ? null : id));
  };

  if (isLoading) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-16 sm:px-6 lg:px-8 space-y-4">
        {[1, 2, 3].map((i) => (
          <div key={i} className="h-32 rounded-2xl bg-slate-100 animate-pulse border border-slate-200" />
        ))}
      </div>
    );
  }

  if (isError) {
    return (
      <div className="mx-auto max-w-md px-4 py-16 text-center">
        <AlertCircle className="mx-auto h-10 w-10 text-rose-500" />
        <h2 className="mt-3 text-lg font-bold text-slate-900">Failed to load complaints</h2>
        <p className="mt-1 text-xs text-slate-500">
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
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8 space-y-6">
      {/* Header */}
      <div className="border-b border-slate-200 pb-5">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 text-xs font-semibold text-rose-600 bg-rose-50 px-2.5 py-1 rounded-full mb-2">
              <AlertTriangle className="h-3.5 w-3.5" />
              <span>Issue Resolution</span>
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              My Complaints & Tickets
            </h1>
            <p className="mt-1 text-sm text-slate-500">
              Track the progress, responses, and resolution status of your filed accommodation issues.
            </p>
          </div>

          <Link to="/explore">
            <Button variant="outline" size="sm">
              Browse Listings
            </Button>
          </Link>
        </div>
      </div>

      {/* Complaints List */}
      {complaints.length === 0 ? (
        <div className="mx-auto max-w-md px-4 py-16 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-500">
            <CheckCircle2 className="h-6 w-6 text-emerald-600" />
          </div>
          <h3 className="mt-4 text-lg font-bold text-slate-900">No complaints registered</h3>
          <p className="mt-1 text-xs text-slate-500">
            You currently have no active or historical complaint tickets filed. To lodge a complaint, navigate to any PG's detail page.
          </p>
          <div className="mt-6">
            <Link to="/explore">
              <Button variant="primary" size="sm">
                Explore Accommodations
              </Button>
            </Link>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          {complaints.map((complaint: Complaint) => {
            const isExpanded = expandedComplaintId === complaint.id;

            return (
              <div
                key={complaint.id}
                className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs hover:border-slate-300 transition-all"
              >
                {/* Header row */}
                <div className="p-5">
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <span className="font-mono text-xs font-bold text-indigo-600 bg-indigo-50 px-2.5 py-1 rounded-md">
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
                      <div className="flex items-center gap-1.5 text-xs text-slate-400">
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

                  {/* Workflow progression stepper */}
                  <div className="mt-5 mb-2 px-2">
                    <ComplaintStatusWorkflow status={complaint.status} />
                  </div>

                  <div className="mt-4">
                    <h3 className="text-base font-bold text-slate-900">
                      {complaint.title}
                    </h3>

                    <div className="mt-1 flex flex-wrap items-center gap-4 text-xs text-slate-500">
                      <div className="flex items-center gap-1.5 font-medium text-slate-700">
                        <Building className="h-3.5 w-3.5 text-slate-400" />
                        <Link
                          to={`/explore/${complaint.pgId}`}
                          className="hover:text-indigo-600 hover:underline"
                        >
                          {complaint.pgName}
                        </Link>
                      </div>
                      <span className="text-slate-300">•</span>
                      <span className="capitalize">Category: {complaint.category}</span>
                      <span className="text-slate-300">•</span>
                      <span>
                        Updated {new Date(complaint.updatedAt).toLocaleDateString('en-IN', {
                          day: 'numeric',
                          month: 'short',
                        })}
                      </span>
                    </div>

                    <p className="mt-2 text-xs text-slate-600 line-clamp-2 leading-relaxed">
                      {complaint.description}
                    </p>
                  </div>

                  {/* Toggle timeline button */}
                  <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between">
                    <button
                      type="button"
                      onClick={() => toggleExpand(complaint.id)}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:text-indigo-700 cursor-pointer"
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

                    {complaint.adminNotes && (
                      <span className="text-[11px] text-slate-400 italic">
                        Note: {complaint.adminNotes}
                      </span>
                    )}
                  </div>
                </div>

                {/* Expanded Resolution Timeline */}
                {isExpanded && (
                  <div className="border-t border-slate-100 bg-slate-50/70 p-5 space-y-4 animate-in slide-in-from-top-2">
                    <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center gap-1.5">
                      <Clock className="h-3.5 w-3.5 text-slate-400" />
                      <span>Resolution Timeline (Chronological)</span>
                    </h4>

                    {complaint.resolutionTimeline && complaint.resolutionTimeline.length > 0 ? (
                      <ol className="relative border-l border-slate-200 ml-3 space-y-4">
                        {[...complaint.resolutionTimeline]
                          .sort(
                            (a, b) =>
                              new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime()
                          )
                          .map((entry, idx) => (
                            <li key={idx} className="ml-4">
                              <div className="absolute -left-1.5 mt-1.5 h-3 w-3 rounded-full border-2 border-white bg-indigo-600 shadow-xs" />
                              <div className="flex flex-wrap items-center gap-2">
                                <ComplaintStatusBadge status={entry.status} />
                                <span className="text-[11px] text-slate-400">
                                  {new Date(entry.timestamp).toLocaleString('en-IN', {
                                    day: 'numeric',
                                    month: 'short',
                                    hour: '2-digit',
                                    minute: '2-digit',
                                  })}
                                </span>
                                <span className="rounded bg-slate-200 px-1.5 py-0.2 text-[10px] font-semibold text-slate-700 uppercase">
                                  {entry.authorRole}
                                </span>
                              </div>
                              <p className="mt-1 text-xs text-slate-700">
                                {entry.note}
                              </p>
                            </li>
                          ))}
                      </ol>
                    ) : (
                      <p className="text-xs text-slate-500 italic">
                        No timeline logs yet. Our team has received your ticket and will update you shortly.
                      </p>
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
