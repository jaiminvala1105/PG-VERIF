import type { ComplaintSeverity, ComplaintStatus } from './types';

/**
 * Severity-to-SLA configuration model.
 * Defines standard resolution target timeframes by severity level.
 * Values are clearly documented placeholder configurations that can be modified
 * as business policies evolve.
 */
export interface SLATargetConfig {
  hours: number;
  label: string;
  description: string;
}

export const SLA_CONFIG: Record<ComplaintSeverity, SLATargetConfig> = {
  critical: {
    hours: 12,
    label: '12 Hours',
    description: 'Urgent emergency resolution target (safety, power, severe water failure)',
  },
  high: {
    hours: 24,
    label: '24 Hours',
    description: 'High priority issue (AC breakdown, appliance failure, food issues)',
  },
  medium: {
    hours: 48,
    label: '48 Hours',
    description: 'Standard maintenance issue (plumbing, Wi-Fi, carpentry)',
  },
  low: {
    hours: 72,
    label: '72 Hours',
    description: 'General inquiry or minor non-disruptive feedback',
  },
};

/**
 * Standard progression order of complaint statuses in the resolution workflow.
 */
export const COMPLAINT_WORKFLOW_STEPS: {
  status: ComplaintStatus;
  label: string;
  stepNumber: number;
  description: string;
}[] = [
  {
    status: 'pending',
    label: 'Ticket Lodged',
    stepNumber: 1,
    description: 'Complaint registered by tenant and awaiting property review.',
  },
  {
    status: 'in-review',
    label: 'Under Review',
    stepNumber: 2,
    description: 'Assigned to PG management/staff and currently being inspected.',
  },
  {
    status: 'resolved',
    label: 'Resolved',
    stepNumber: 3,
    description: 'Issue has been addressed and rectified by the accommodation.',
  },
  {
    status: 'closed',
    label: 'Closed',
    stepNumber: 4,
    description: 'Ticket finalized and archived after tenant verification.',
  },
];

/**
 * Validates allowed owner transitions:
 * - 'pending' -> 'in-review'
 * - 'in-review' -> 'resolved'
 * Owners cannot set status to 'closed'.
 */
export function isValidOwnerStatusTransition(
  currentStatus: ComplaintStatus,
  targetStatus: ComplaintStatus
): boolean {
  if (currentStatus === 'pending' && targetStatus === 'in-review') {
    return true;
  }
  if (currentStatus === 'in-review' && targetStatus === 'resolved') {
    return true;
  }
  return false;
}

/**
 * Validates allowed admin transitions:
 * - 'pending' -> 'in-review'
 * - 'in-review' -> 'resolved'
 * - 'resolved' -> 'closed'
 */
export function isValidAdminStatusTransition(
  currentStatus: ComplaintStatus,
  targetStatus: ComplaintStatus
): boolean {
  if (currentStatus === 'pending' && targetStatus === 'in-review') {
    return true;
  }
  if (currentStatus === 'in-review' && targetStatus === 'resolved') {
    return true;
  }
  if (currentStatus === 'resolved' && targetStatus === 'closed') {
    return true;
  }
  return false;
}


export interface SLAStatusDetails {
  slaTargetHours: number;
  slaTargetLabel: string;
  deadlineDate: Date;
  isOverdue: boolean;
  isResolvedOrClosed: boolean;
  remainingHours: number;
  displayText: string;
}

/**
 * Computes the SLA status and deadline for a complaint without altering its actual status.
 */
export function getComplaintSLAStatus(
  submittedAt: string,
  severity: ComplaintSeverity,
  status: ComplaintStatus
): SLAStatusDetails {
  const config = SLA_CONFIG[severity] || SLA_CONFIG.medium;
  const submittedTime = new Date(submittedAt).getTime();
  const deadlineTime = submittedTime + config.hours * 60 * 60 * 1000;
  const deadlineDate = new Date(deadlineTime);
  const now = Date.now();

  const isResolvedOrClosed = status === 'resolved' || status === 'closed';
  const remainingMs = deadlineTime - now;
  const remainingHours = Math.round(remainingMs / (1000 * 60 * 60));
  const isOverdue = !isResolvedOrClosed && remainingMs < 0;

  const displayText = isResolvedOrClosed
    ? `Resolved within ${config.label} target window`
    : isOverdue
    ? `Target passed (${Math.abs(remainingHours)}h overdue)`
    : remainingHours <= 1
    ? 'Due within 1 hour'
    : `Target: ${remainingHours}h remaining (${config.label} SLA)`;

  return {
    slaTargetHours: config.hours,
    slaTargetLabel: config.label,
    deadlineDate,
    isOverdue,
    isResolvedOrClosed,
    remainingHours,
    displayText,
  };
}
