import React from 'react';
import {
  CheckCircle2,
  Clock,
  ShieldAlert,
} from 'lucide-react';
import { Badge } from '@/components/ui';
import type { ComplaintStatus, ComplaintSeverity } from '../types';
import { COMPLAINT_WORKFLOW_STEPS, getComplaintSLAStatus } from '../complaintWorkflow';

export interface ComplaintStatusWorkflowProps {
  status: ComplaintStatus;
}

export const ComplaintStatusWorkflow: React.FC<ComplaintStatusWorkflowProps> = ({ status }) => {
  const currentStepIndex = COMPLAINT_WORKFLOW_STEPS.findIndex((s) => s.status === status);

  return (
    <div className="w-full py-2">
      <div className="flex items-center justify-between relative">
        {/* Background track line */}
        <div className="absolute top-1/2 left-0 right-0 h-0.5 -translate-y-1/2 bg-[var(--color-rule)] z-0" />

        {COMPLAINT_WORKFLOW_STEPS.map((step, idx) => {
          const isCompleted = currentStepIndex > idx;
          const isCurrent = currentStepIndex === idx;

          let circleClass = 'bg-[var(--color-paper-raised)] border-2 border-[var(--color-rule-strong)] text-[var(--color-ink-muted)]';
          if (isCompleted) {
            circleClass = 'bg-emerald-600 border-2 border-emerald-600 text-white';
          } else if (isCurrent) {
            circleClass = 'bg-[var(--color-seal)] border-2 border-[var(--color-seal)] text-[var(--color-paper)] ring-4 ring-[var(--color-seal-tint)]';
          }

          return (
            <div key={step.status} className="relative z-10 flex flex-col items-center">
              <div
                className={`flex h-7 w-7 items-center justify-center rounded-full text-xs font-bold transition-colors ${circleClass}`}
              >
                {isCompleted ? (
                  <CheckCircle2 className="h-4 w-4" />
                ) : (
                  <span>{step.stepNumber}</span>
                )}
              </div>
              <span
                className={`mt-1.5 text-[10px] sm:text-[11px] font-semibold tracking-tight text-center ${
                  isCurrent
                    ? 'text-[var(--color-seal)]'
                    : isCompleted
                    ? 'text-emerald-700'
                    : 'text-[var(--color-ink-muted)]'
                }`}
              >
                {step.label}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export interface ComplaintSLABadgeProps {
  submittedAt: string;
  severity: ComplaintSeverity;
  status: ComplaintStatus;
}

export const ComplaintSLABadge: React.FC<ComplaintSLABadgeProps> = ({
  submittedAt,
  severity,
  status,
}) => {
  const sla = getComplaintSLAStatus(submittedAt, severity, status);

  if (sla.isResolvedOrClosed) {
    return (
      <div className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-md border border-emerald-200">
        <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
        <span>Resolved ({sla.slaTargetLabel} Target)</span>
      </div>
    );
  }

  if (sla.isOverdue) {
    return (
      <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-rose-700 bg-rose-50 px-2.5 py-1 rounded-md border border-rose-200 animate-pulse">
        <ShieldAlert className="h-3.5 w-3.5 text-rose-600 shrink-0" />
        <span>{sla.displayText}</span>
      </div>
    );
  }

  return (
    <div className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--color-ink)] bg-[var(--color-paper-sunken)] px-2.5 py-1 rounded-md border border-[var(--color-rule)]">
      <Clock className="h-3.5 w-3.5 text-[var(--color-seal)] shrink-0" />
      <span>{sla.displayText}</span>
    </div>
  );
};

export const ComplaintStatusBadge: React.FC<{ status: ComplaintStatus }> = ({ status }) => {
  switch (status) {
    case 'pending':
      return (
        <Badge variant="warning" size="sm">
          Pending Review
        </Badge>
      );
    case 'in-review':
      return (
        <Badge variant="secondary" size="sm" className="bg-[var(--color-seal-tint)] text-[var(--color-seal-hover)] border-[var(--color-seal)]/30">
          In Review
        </Badge>
      );
    case 'resolved':
      return (
        <Badge variant="success" size="sm">
          Resolved
        </Badge>
      );
    case 'closed':
      return (
        <Badge variant="secondary" size="sm">
          Closed
        </Badge>
      );
    default:
      return <Badge variant="secondary" size="sm">{status}</Badge>;
  }
};

export const ComplaintSeverityBadge: React.FC<{ severity: ComplaintSeverity }> = ({ severity }) => {
  switch (severity) {
    case 'critical':
      return (
        <span className="text-[11px] font-bold text-rose-700 bg-rose-50 px-2 py-0.5 rounded-full border border-rose-200 uppercase tracking-wide">
          Critical
        </span>
      );
    case 'high':
      return (
        <span className="text-[11px] font-bold text-orange-700 bg-orange-50 px-2 py-0.5 rounded-full border border-orange-200 uppercase tracking-wide">
          High
        </span>
      );
    case 'medium':
      return (
        <span className="text-[11px] font-semibold text-amber-700 bg-amber-50 px-2 py-0.5 rounded-full border border-amber-200 capitalize">
          Medium
        </span>
      );
    case 'low':
      return (
        <span className="text-[11px] font-medium text-[var(--color-ink-muted)] bg-[var(--color-paper-sunken)] px-2 py-0.5 rounded-full border border-[var(--color-rule)] capitalize">
          Low
        </span>
      );
  }
};
