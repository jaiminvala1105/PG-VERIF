import React, { useState } from 'react';
import {
  X,
  AlertTriangle,
  Send,
  Loader2,
  CheckCircle2,
  AlertCircle,
  Building,
} from 'lucide-react';
import { Button, Input, Select } from '@/components/ui';
import { useAuth } from '@/features/auth';
import { useCreateComplaint } from '../useComplaints';
import {
  createComplaintSchema,
  complaintCategoryValues,
  complaintSeverityValues,
  type CreateComplaintFormData,
} from '../complaintSchema';
import type { ComplaintCategory, ComplaintSeverity } from '../types';

export interface FileComplaintModalProps {
  isOpen: boolean;
  onClose: () => void;
  pgId: string;
  pgName: string;
  ownerId: string;
  onSuccess?: () => void;
}

export const FileComplaintModal: React.FC<FileComplaintModalProps> = ({
  isOpen,
  onClose,
  pgId,
  pgName,
  ownerId,
  onSuccess,
}) => {
  const { user, profile } = useAuth();
  const createMutation = useCreateComplaint(user?.uid);

  const [formData, setFormData] = useState<CreateComplaintFormData>({
    title: '',
    category: 'maintenance',
    severity: 'medium',
    description: '',
  });

  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isSuccess, setIsSuccess] = useState(false);

  if (!isOpen) return null;

  const handleChange = <K extends keyof CreateComplaintFormData>(
    field: K,
    value: CreateComplaintFormData[K]
  ) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (formErrors[field]) {
      setFormErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError(null);
    setFormErrors({});

    if (!user) {
      setSubmitError('Please sign in to lodge a complaint.');
      return;
    }

    const validation = createComplaintSchema.safeParse(formData);
    if (!validation.success) {
      const fieldErrors: Record<string, string> = {};
      validation.error.issues.forEach((err) => {
        const path = err.path.join('.');
        fieldErrors[path] = err.message;
      });
      setFormErrors(fieldErrors);
      return;
    }

    const valid = validation.data;

    try {
      await createMutation.mutateAsync({
        pgId,
        pgName,
        ownerId,
        userId: user.uid,
        userName: profile?.fullName || user.displayName || 'Resident',
        userEmail: user.email || undefined,
        title: valid.title,
        description: valid.description,
        category: valid.category as ComplaintCategory,
        severity: valid.severity as ComplaintSeverity,
      });

      setIsSuccess(true);
      setTimeout(() => {
        onSuccess?.();
        onClose();
        setIsSuccess(false);
        setFormData({
          title: '',
          category: 'maintenance',
          severity: 'medium',
          description: '',
        });
      }, 1500);
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : 'Failed to submit complaint.');
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[var(--color-ink)]/60 backdrop-blur-xs animate-in fade-in"
      role="dialog"
      aria-modal="true"
      aria-labelledby="complaint-modal-title"
    >
      <div className="w-full max-w-lg rounded-2xl bg-[var(--color-paper-raised)] shadow-xl border border-[var(--color-rule)] overflow-hidden">
        {/* Modal Header */}
        <div className="flex items-center justify-between border-b border-[var(--color-rule)] p-4 sm:px-6">
          <div className="flex items-center gap-2 text-rose-600">
            <AlertTriangle className="h-5 w-5" aria-hidden="true" />
            <h2 id="complaint-modal-title" className="text-base font-bold text-[var(--color-ink)]">
              Lodge a Complaint
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={createMutation.isPending}
            className="rounded-lg p-1 text-[var(--color-ink-muted)] hover:text-[var(--color-ink-muted)] hover:bg-[var(--color-paper-sunken)] transition-colors cursor-pointer"
            aria-label="Close dialog"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Accommodation context */}
        <div className="bg-[var(--color-paper-sunken)] px-6 py-2.5 border-b border-[var(--color-rule)] flex items-center gap-2 text-xs text-[var(--color-ink-muted)]">
          <Building className="h-3.5 w-3.5 text-[var(--color-ink-muted)] shrink-0" />
          <span className="font-semibold text-[var(--color-ink)]">{pgName}</span>
        </div>

        {isSuccess ? (
          <div className="p-8 text-center space-y-3">
            <CheckCircle2 className="mx-auto h-12 w-12 text-emerald-600 animate-in zoom-in" />
            <h3 className="text-lg font-bold text-[var(--color-ink)]">Complaint Registered!</h3>
            <p className="text-xs text-[var(--color-ink-muted)]">
              Your ticket has been logged and assigned to the PG manager. You can track updates on your complaints page.
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="p-6 space-y-4" noValidate>
            {submitError && (
              <div
                role="alert"
                className="flex items-center gap-2 rounded-xl bg-rose-50 p-3 text-xs text-rose-700 border border-rose-200"
              >
                <AlertCircle className="h-4 w-4 shrink-0" />
                <span>{submitError}</span>
              </div>
            )}

            <Input
              id="complaintTitle"
              label="Subject / Issue Title *"
              value={formData.title}
              onChange={(e) => handleChange('title', e.target.value)}
              error={formErrors.title}
              placeholder="e.g. Geyser in Room 204 not working"
              disabled={createMutation.isPending}
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <Select
                  id="complaintCategory"
                  label="Category *"
                  value={formData.category}
                  onChange={(e) =>
                    handleChange('category', e.target.value as ComplaintCategory)
                  }
                  disabled={createMutation.isPending}
                  error={formErrors.category}
                  className="capitalize"
                >
                  {complaintCategoryValues.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </Select>
              </div>

              <div>
                <Select
                  id="complaintSeverity"
                  label="Severity Level *"
                  value={formData.severity}
                  onChange={(e) =>
                    handleChange('severity', e.target.value as ComplaintSeverity)
                  }
                  disabled={createMutation.isPending}
                  error={formErrors.severity}
                  className="capitalize"
                >
                  {complaintSeverityValues.map((sev) => (
                    <option key={sev} value={sev}>
                      {sev}
                    </option>
                  ))}
                </Select>
              </div>
            </div>

            <div>
              <label
                htmlFor="complaintDescription"
                className="block text-xs font-semibold tracking-wide text-[var(--color-ink)] mb-1.5"
              >
                Detailed Description *
              </label>
              <textarea
                id="complaintDescription"
                rows={4}
                value={formData.description}
                onChange={(e) => handleChange('description', e.target.value)}
                disabled={createMutation.isPending}
                aria-invalid={formErrors.description ? 'true' : 'false'}
                placeholder="Explain the issue clearly including dates, locations, or any previous actions taken..."
                className={`block w-full rounded-lg border bg-[var(--color-paper-raised)] px-3 py-2 text-sm text-[var(--color-ink)] focus:outline-none focus:ring-2 ${
                  formErrors.description
                    ? 'border-[var(--color-crimson)] focus:border-[var(--color-crimson)] focus:ring-[var(--color-crimson)]/20'
                    : 'border-[var(--color-rule-strong)] focus:border-[var(--color-seal)] focus:ring-[var(--color-seal)]/20'
                }`}
              />
              {formErrors.description ? (
                <p className="mt-1 text-xs text-rose-600" role="alert">
                  {formErrors.description}
                </p>
              ) : (
                <p className="mt-1 text-xs text-[var(--color-ink-muted)]">Minimum 20 characters.</p>
              )}
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t border-[var(--color-rule)]">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={onClose}
                disabled={createMutation.isPending}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                variant="primary"
                size="sm"
                disabled={createMutation.isPending}
                aria-busy={createMutation.isPending}
                className="inline-flex items-center gap-1.5 bg-rose-600 hover:bg-rose-700"
              >
                {createMutation.isPending ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                    <span>Filing Ticket...</span>
                  </>
                ) : (
                  <>
                    <Send className="h-4 w-4" aria-hidden="true" />
                    <span>Submit Complaint</span>
                  </>
                )}
              </Button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
