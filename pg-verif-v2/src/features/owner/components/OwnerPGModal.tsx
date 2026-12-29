import React, { useState } from 'react';
import { X, Building2, AlertCircle, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui';
import type { PG, PGGender } from '@/features/pgs/types';
import { ownerPGFormSchema, COMMON_AMENITIES } from '../ownerPGSchema';
import { useCreateOwnerPG, useUpdateOwnerPG } from '../useOwnerPGs';

interface OwnerPGModalProps {
  isOpen: boolean;
  onClose: () => void;
  ownerId: string;
  defaultEmail?: string;
  defaultPhone?: string;
  editingPG?: PG | null;
}

interface OwnerPGFormContentProps {
  onClose: () => void;
  ownerId: string;
  defaultEmail: string;
  defaultPhone: string;
  editingPG: PG | null;
}

const OwnerPGFormContent: React.FC<OwnerPGFormContentProps> = ({
  onClose,
  ownerId,
  defaultEmail,
  defaultPhone,
  editingPG,
}) => {
  const isEditing = Boolean(editingPG);

  const createMutation = useCreateOwnerPG(ownerId);
  const updateMutation = useUpdateOwnerPG(ownerId);

  // Initialize form state directly from editingPG or defaults
  const [name, setName] = useState(editingPG?.name || '');
  const [city, setCity] = useState(editingPG?.city || '');
  const [address, setAddress] = useState(editingPG?.address || '');
  const [gender, setGender] = useState<PGGender>(editingPG?.gender || 'unisex');
  const [contactPhone, setContactPhone] = useState(
    editingPG?.contactPhone || defaultPhone
  );
  const [contactEmail, setContactEmail] = useState(
    editingPG?.contactEmail || defaultEmail
  );
  const [deposit, setDeposit] = useState<number | ''>(
    typeof editingPG?.deposit === 'number' ? editingPG.deposit : 5000
  );
  const [noticePeriod, setNoticePeriod] = useState(
    editingPG?.noticePeriod || '30 Days'
  );

  // Pricing State
  const [acSharing1, setAcSharing1] = useState<number | ''>(
    editingPG?.pricing?.ac?.sharing1 ?? ''
  );
  const [acSharing2, setAcSharing2] = useState<number | ''>(
    editingPG?.pricing?.ac?.sharing2 ?? ''
  );
  const [acSharing3, setAcSharing3] = useState<number | ''>(
    editingPG?.pricing?.ac?.sharing3 ?? ''
  );
  const [acSharing4, setAcSharing4] = useState<number | ''>(
    editingPG?.pricing?.ac?.sharing4 ?? ''
  );

  const [nonAcSharing1, setNonAcSharing1] = useState<number | ''>(
    editingPG?.pricing?.nonAc?.sharing1 ?? ''
  );
  const [nonAcSharing2, setNonAcSharing2] = useState<number | ''>(
    editingPG?.pricing?.nonAc?.sharing2 ?? ''
  );
  const [nonAcSharing3, setNonAcSharing3] = useState<number | ''>(
    editingPG?.pricing?.nonAc?.sharing3 ?? ''
  );
  const [nonAcSharing4, setNonAcSharing4] = useState<number | ''>(
    editingPG?.pricing?.nonAc?.sharing4 ?? ''
  );

  // Amenities & Food
  const [selectedAmenities, setSelectedAmenities] = useState<string[]>(
    editingPG?.amenities || ['WiFi', 'RO Water', 'CCTV', 'Power Backup']
  );
  const [foodAvailable, setFoodAvailable] = useState(
    Boolean(editingPG?.food?.available)
  );
  const [foodType, setFoodType] = useState<'veg' | 'non-veg' | 'both'>(
    editingPG?.food?.type || 'veg'
  );
  const [rulesInput, setRulesInput] = useState(
    editingPG?.rules
      ? editingPG.rules.join(', ')
      : 'Gate closes at 10:30 PM, No smoking inside rooms'
  );

  // Form validation errors
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitError, setSubmitError] = useState<string | null>(null);

  const toggleAmenity = (amenity: string) => {
    setSelectedAmenities((prev) =>
      prev.includes(amenity) ? prev.filter((a) => a !== amenity) : [...prev, amenity]
    );
  };

  const isPending = createMutation.isPending || updateMutation.isPending;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrors({});
    setSubmitError(null);

    const rules = rulesInput
      .split(',')
      .map((r) => r.trim())
      .filter(Boolean);

    const formDataToValidate = {
      name,
      city,
      address,
      gender,
      contactPhone,
      contactEmail,
      deposit: typeof deposit === 'number' ? deposit : 0,
      noticePeriod,
      pricing: {
        ac: {
          sharing1: typeof acSharing1 === 'number' && acSharing1 > 0 ? acSharing1 : null,
          sharing2: typeof acSharing2 === 'number' && acSharing2 > 0 ? acSharing2 : null,
          sharing3: typeof acSharing3 === 'number' && acSharing3 > 0 ? acSharing3 : null,
          sharing4: typeof acSharing4 === 'number' && acSharing4 > 0 ? acSharing4 : null,
        },
        nonAc: {
          sharing1: typeof nonAcSharing1 === 'number' && nonAcSharing1 > 0 ? nonAcSharing1 : null,
          sharing2: typeof nonAcSharing2 === 'number' && nonAcSharing2 > 0 ? nonAcSharing2 : null,
          sharing3: typeof nonAcSharing3 === 'number' && nonAcSharing3 > 0 ? nonAcSharing3 : null,
          sharing4: typeof nonAcSharing4 === 'number' && nonAcSharing4 > 0 ? nonAcSharing4 : null,
        },
      },
      amenities: selectedAmenities,
      rules,
      food: {
        available: foodAvailable,
        type: foodAvailable ? foodType : undefined,
      },
      location: editingPG?.location ?? { lat: 23.0225, lng: 72.5714 },
    };

    const validationResult = ownerPGFormSchema.safeParse(formDataToValidate);

    if (!validationResult.success) {
      const fieldErrors: Record<string, string> = {};
      for (const issue of validationResult.error.issues) {
        const pathKey = issue.path.join('.');
        fieldErrors[pathKey] = issue.message;
      }
      setErrors(fieldErrors);
      return;
    }

    const validatedData = validationResult.data;

    try {
      if (isEditing && editingPG) {
        await updateMutation.mutateAsync({
          pgId: editingPG.id,
          data: validatedData,
        });
      } else {
        await createMutation.mutateAsync(validatedData);
      }
      onClose();
    } catch (err) {
      setSubmitError(
        err instanceof Error ? err.message : 'An error occurred while saving the property.'
      );
    }
  };

  return (
    <div className="relative w-full max-w-3xl max-h-[90vh] overflow-y-auto rounded-2xl bg-[var(--color-paper-raised)] p-6 sm:p-8 shadow-xl border border-[var(--color-rule)]">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-[var(--color-rule)] pb-4">
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--color-seal-tint)] text-[var(--color-seal)]">
            <Building2 className="h-5 w-5" />
          </span>
          <div>
            <h2 id="modal-title" className="text-lg font-bold text-[var(--color-ink)]">
              {isEditing ? 'Edit PG Property' : 'List New PG Property'}
            </h2>
            <p className="text-xs text-[var(--color-ink-muted)]">
              {isEditing
                ? 'Update room sharing prices, amenities, and contact info.'
                : 'Submit property details. It will start with "Pending Verification" status.'}
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={onClose}
          disabled={isPending}
          className="rounded-lg p-1.5 text-[var(--color-ink-muted)] hover:bg-[var(--color-paper-sunken)] hover:text-[var(--color-ink-muted)] transition-colors"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      {submitError && (
        <div className="mt-4 flex items-start gap-2.5 rounded-xl bg-rose-50 p-3.5 text-xs text-rose-800 border border-rose-200">
          <AlertCircle className="h-4 w-4 shrink-0 text-rose-600 mt-0.5" />
          <span>{submitError}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="mt-6 space-y-6">
        {/* Section 1: Basic Information */}
        <div className="space-y-4">
          <h3 className="text-xs font-bold text-[var(--color-ink)] uppercase tracking-wider">
            1. Basic Property Information
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[var(--color-ink)] mb-1">
                Property Name *
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                disabled={isPending}
                placeholder="e.g. Royal Comfort Residency"
                className="w-full rounded-lg border border-[var(--color-rule-strong)] px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-100 focus:border-[var(--color-seal)]"
              />
              {errors.name && <p className="text-xs text-rose-600 mt-1">{errors.name}</p>}
            </div>

            <div>
              <label className="block text-xs font-semibold text-[var(--color-ink)] mb-1">
                Gender Category *
              </label>
              <select
                value={gender}
                onChange={(e) => setGender(e.target.value as PGGender)}
                disabled={isPending}
                className="w-full rounded-lg border border-[var(--color-rule-strong)] px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-100 focus:border-[var(--color-seal)]"
              >
                <option value="unisex">Unisex / Co-ed</option>
                <option value="male">Boys PG</option>
                <option value="female">Girls PG</option>
              </select>
              {errors.gender && <p className="text-xs text-rose-600 mt-1">{errors.gender}</p>}
            </div>

            <div>
              <label className="block text-xs font-semibold text-[var(--color-ink)] mb-1">
                City *
              </label>
              <input
                type="text"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                disabled={isPending}
                placeholder="e.g. Ahmedabad"
                className="w-full rounded-lg border border-[var(--color-rule-strong)] px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-100 focus:border-[var(--color-seal)]"
              />
              {errors.city && <p className="text-xs text-rose-600 mt-1">{errors.city}</p>}
            </div>

            <div>
              <label className="block text-xs font-semibold text-[var(--color-ink)] mb-1">
                Full Street Address *
              </label>
              <input
                type="text"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                disabled={isPending}
                placeholder="e.g. Near University Circle, Navrangpura"
                className="w-full rounded-lg border border-[var(--color-rule-strong)] px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-100 focus:border-[var(--color-seal)]"
              />
              {errors.address && <p className="text-xs text-rose-600 mt-1">{errors.address}</p>}
            </div>

            <div>
              <label className="block text-xs font-semibold text-[var(--color-ink)] mb-1">
                Contact Phone Number *
              </label>
              <input
                type="tel"
                value={contactPhone}
                onChange={(e) => setContactPhone(e.target.value)}
                disabled={isPending}
                placeholder="e.g. 9876543210"
                className="w-full rounded-lg border border-[var(--color-rule-strong)] px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-100 focus:border-[var(--color-seal)]"
              />
              {errors.contactPhone && (
                <p className="text-xs text-rose-600 mt-1">{errors.contactPhone}</p>
              )}
            </div>

            <div>
              <label className="block text-xs font-semibold text-[var(--color-ink)] mb-1">
                Contact Email Address *
              </label>
              <input
                type="email"
                value={contactEmail}
                onChange={(e) => setContactEmail(e.target.value)}
                disabled={isPending}
                placeholder="e.g. owner@pgdomain.com"
                className="w-full rounded-lg border border-[var(--color-rule-strong)] px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-100 focus:border-[var(--color-seal)]"
              />
              {errors.contactEmail && (
                <p className="text-xs text-rose-600 mt-1">{errors.contactEmail}</p>
              )}
            </div>
          </div>
        </div>

        {/* Section 2: Room Pricing & Tenancy Terms */}
        <div className="space-y-4 pt-4 border-t border-[var(--color-rule)]">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-bold text-[var(--color-ink)] uppercase tracking-wider">
              2. Room Pricing & Tenancy Structure
            </h3>
            <span className="text-[11px] text-[var(--color-ink-muted)]">At least one price required</span>
          </div>

          {errors.pricing && (
            <p className="text-xs font-medium text-rose-600 bg-rose-50 p-2 rounded-lg">
              {errors.pricing}
            </p>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[var(--color-ink)] mb-1">
                Security Deposit (₹) *
              </label>
              <input
                type="number"
                min="0"
                value={deposit}
                onChange={(e) =>
                  setDeposit(e.target.value === '' ? '' : Number(e.target.value))
                }
                disabled={isPending}
                className="w-full rounded-lg border border-[var(--color-rule-strong)] px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-100 focus:border-[var(--color-seal)]"
              />
              {errors.deposit && <p className="text-xs text-rose-600 mt-1">{errors.deposit}</p>}
            </div>

            <div>
              <label className="block text-xs font-semibold text-[var(--color-ink)] mb-1">
                Notice Period *
              </label>
              <input
                type="text"
                value={noticePeriod}
                onChange={(e) => setNoticePeriod(e.target.value)}
                disabled={isPending}
                placeholder="e.g. 30 Days / 1 Month"
                className="w-full rounded-lg border border-[var(--color-rule-strong)] px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-100 focus:border-[var(--color-seal)]"
              />
              {errors.noticePeriod && (
                <p className="text-xs text-rose-600 mt-1">{errors.noticePeriod}</p>
              )}
            </div>
          </div>

          {/* AC Rooms Pricing (Sharing 1-4) */}
          <div className="rounded-xl bg-[var(--color-paper-sunken)] p-4 border border-[var(--color-rule)]/80 space-y-3">
            <span className="text-xs font-bold text-[var(--color-ink)] block">
              Air Conditioned (AC) Rooms — Monthly Rent per Bed (₹)
            </span>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div>
                <label className="block text-[11px] font-medium text-[var(--color-ink-muted)] mb-1">
                  Single Sharing
                </label>
                <input
                  type="number"
                  min="0"
                  placeholder="e.g. 12000"
                  value={acSharing1}
                  onChange={(e) =>
                    setAcSharing1(e.target.value === '' ? '' : Number(e.target.value))
                  }
                  disabled={isPending}
                  className="w-full rounded-lg border border-[var(--color-rule-strong)] bg-[var(--color-paper-raised)] px-2.5 py-1.5 text-xs"
                />
              </div>
              <div>
                <label className="block text-[11px] font-medium text-[var(--color-ink-muted)] mb-1">
                  Double Sharing
                </label>
                <input
                  type="number"
                  min="0"
                  placeholder="e.g. 8500"
                  value={acSharing2}
                  onChange={(e) =>
                    setAcSharing2(e.target.value === '' ? '' : Number(e.target.value))
                  }
                  disabled={isPending}
                  className="w-full rounded-lg border border-[var(--color-rule-strong)] bg-[var(--color-paper-raised)] px-2.5 py-1.5 text-xs"
                />
              </div>
              <div>
                <label className="block text-[11px] font-medium text-[var(--color-ink-muted)] mb-1">
                  Triple Sharing
                </label>
                <input
                  type="number"
                  min="0"
                  placeholder="e.g. 6500"
                  value={acSharing3}
                  onChange={(e) =>
                    setAcSharing3(e.target.value === '' ? '' : Number(e.target.value))
                  }
                  disabled={isPending}
                  className="w-full rounded-lg border border-[var(--color-rule-strong)] bg-[var(--color-paper-raised)] px-2.5 py-1.5 text-xs"
                />
              </div>
              <div>
                <label className="block text-[11px] font-medium text-[var(--color-ink-muted)] mb-1">
                  Four Sharing
                </label>
                <input
                  type="number"
                  min="0"
                  placeholder="e.g. 5500"
                  value={acSharing4}
                  onChange={(e) =>
                    setAcSharing4(e.target.value === '' ? '' : Number(e.target.value))
                  }
                  disabled={isPending}
                  className="w-full rounded-lg border border-[var(--color-rule-strong)] bg-[var(--color-paper-raised)] px-2.5 py-1.5 text-xs"
                />
              </div>
            </div>
          </div>

          {/* Non-AC Rooms Pricing (Sharing 1-4) */}
          <div className="rounded-xl bg-[var(--color-paper-sunken)] p-4 border border-[var(--color-rule)]/80 space-y-3">
            <span className="text-xs font-bold text-[var(--color-ink)] block">
              Non-AC Rooms — Monthly Rent per Bed (₹)
            </span>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div>
                <label className="block text-[11px] font-medium text-[var(--color-ink-muted)] mb-1">
                  Single Sharing
                </label>
                <input
                  type="number"
                  min="0"
                  placeholder="e.g. 9000"
                  value={nonAcSharing1}
                  onChange={(e) =>
                    setNonAcSharing1(e.target.value === '' ? '' : Number(e.target.value))
                  }
                  disabled={isPending}
                  className="w-full rounded-lg border border-[var(--color-rule-strong)] bg-[var(--color-paper-raised)] px-2.5 py-1.5 text-xs"
                />
              </div>
              <div>
                <label className="block text-[11px] font-medium text-[var(--color-ink-muted)] mb-1">
                  Double Sharing
                </label>
                <input
                  type="number"
                  min="0"
                  placeholder="e.g. 6500"
                  value={nonAcSharing2}
                  onChange={(e) =>
                    setNonAcSharing2(e.target.value === '' ? '' : Number(e.target.value))
                  }
                  disabled={isPending}
                  className="w-full rounded-lg border border-[var(--color-rule-strong)] bg-[var(--color-paper-raised)] px-2.5 py-1.5 text-xs"
                />
              </div>
              <div>
                <label className="block text-[11px] font-medium text-[var(--color-ink-muted)] mb-1">
                  Triple Sharing
                </label>
                <input
                  type="number"
                  min="0"
                  placeholder="e.g. 5000"
                  value={nonAcSharing3}
                  onChange={(e) =>
                    setNonAcSharing3(e.target.value === '' ? '' : Number(e.target.value))
                  }
                  disabled={isPending}
                  className="w-full rounded-lg border border-[var(--color-rule-strong)] bg-[var(--color-paper-raised)] px-2.5 py-1.5 text-xs"
                />
              </div>
              <div>
                <label className="block text-[11px] font-medium text-[var(--color-ink-muted)] mb-1">
                  Four Sharing
                </label>
                <input
                  type="number"
                  min="0"
                  placeholder="e.g. 4200"
                  value={nonAcSharing4}
                  onChange={(e) =>
                    setNonAcSharing4(e.target.value === '' ? '' : Number(e.target.value))
                  }
                  disabled={isPending}
                  className="w-full rounded-lg border border-[var(--color-rule-strong)] bg-[var(--color-paper-raised)] px-2.5 py-1.5 text-xs"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Section 3: Amenities, Food & Rules */}
        <div className="space-y-4 pt-4 border-t border-[var(--color-rule)]">
          <h3 className="text-xs font-bold text-[var(--color-ink)] uppercase tracking-wider">
            3. Amenities, Meals & House Rules
          </h3>

          <div>
            <label className="block text-xs font-semibold text-[var(--color-ink)] mb-2">
              Available Amenities
            </label>
            <div className="flex flex-wrap gap-2">
              {COMMON_AMENITIES.map((amenity) => {
                const isSelected = selectedAmenities.includes(amenity);
                return (
                  <button
                    key={amenity}
                    type="button"
                    onClick={() => toggleAmenity(amenity)}
                    disabled={isPending}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                      isSelected
                        ? 'bg-[var(--color-seal-tint)] border-indigo-300 text-[var(--color-seal-hover)] font-semibold'
                        : 'bg-[var(--color-paper-raised)] border-[var(--color-rule)] text-[var(--color-ink-muted)] hover:border-[var(--color-rule-strong)]'
                    }`}
                  >
                    {isSelected ? '✓ ' : '+ '}
                    {amenity}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
            <div>
              <label className="block text-xs font-semibold text-[var(--color-ink)] mb-1">
                Food / Meals Service
              </label>
              <div className="flex items-center gap-3">
                <label className="flex items-center gap-1.5 text-xs text-[var(--color-ink)] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={foodAvailable}
                    onChange={(e) => setFoodAvailable(e.target.checked)}
                    disabled={isPending}
                    className="rounded border-[var(--color-rule-strong)] text-[var(--color-seal)] focus:ring-[var(--color-seal)]"
                  />
                  <span>Food Provided</span>
                </label>

                {foodAvailable && (
                  <select
                    value={foodType}
                    onChange={(e) => setFoodType(e.target.value as 'veg' | 'non-veg' | 'both')}
                    disabled={isPending}
                    className="rounded-lg border border-[var(--color-rule-strong)] px-2 py-1 text-xs"
                  >
                    <option value="veg">Vegetarian</option>
                    <option value="non-veg">Non-Veg</option>
                    <option value="both">Both</option>
                  </select>
                )}
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[var(--color-ink)] mb-1">
                House Rules (comma-separated)
              </label>
              <input
                type="text"
                value={rulesInput}
                onChange={(e) => setRulesInput(e.target.value)}
                disabled={isPending}
                placeholder="e.g. Gate closes at 10 PM, No loud music"
                className="w-full rounded-lg border border-[var(--color-rule-strong)] px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-100 focus:border-[var(--color-seal)]"
              />
            </div>
          </div>
        </div>

        {/* Form Actions */}
        <div className="flex items-center justify-end gap-3 pt-6 border-t border-[var(--color-rule)]">
          <Button
            type="button"
            variant="outline"
            size="md"
            onClick={onClose}
            disabled={isPending}
          >
            Cancel
          </Button>
          <Button
            type="submit"
            variant="primary"
            size="md"
            disabled={isPending}
            aria-busy={isPending}
            className="gap-2"
          >
            {isPending ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>Saving Property...</span>
              </>
            ) : (
              <span>{isEditing ? 'Save Changes' : 'Submit Property'}</span>
            )}
          </Button>
        </div>
      </form>
    </div>
  );
};

export const OwnerPGModal: React.FC<OwnerPGModalProps> = ({
  isOpen,
  onClose,
  ownerId,
  defaultEmail = '',
  defaultPhone = '',
  editingPG = null,
}) => {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[var(--color-ink)]/60 backdrop-blur-xs p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-title"
    >
      <OwnerPGFormContent
        key={editingPG?.id || 'new'}
        onClose={onClose}
        ownerId={ownerId}
        defaultEmail={defaultEmail}
        defaultPhone={defaultPhone}
        editingPG={editingPG}
      />
    </div>
  );
};
