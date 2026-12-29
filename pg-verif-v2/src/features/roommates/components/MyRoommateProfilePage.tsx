import React, { useState } from 'react';
import {
  User,
  MapPin,
  Heart,
  Save,
  Loader2,
  AlertCircle,
  CheckCircle2,
  Briefcase,
  IndianRupee,
  Sparkles,
  Upload,
  Trash2,
  Camera,
} from 'lucide-react';
import { Button, Input } from '@/components/ui';
import { useAuth } from '@/features/auth';
import { useMyRoommateProfile, useUpsertRoommateProfile } from '../useRoommateProfile';
import { roommateProfileSchema, type RoommateProfileFormData } from '../roommateSchema';
import {
  uploadRoommateProfileImage,
  validateProfileImageFile,
  deleteRoommateProfileImage,
} from '../roommateImageService';
import type { RoommateGender, RoommateProfile } from '../types';

interface RoommateProfileFormProps {
  initialProfile: RoommateProfile | null | undefined;
  fallbackName?: string;
  fallbackPhoto?: string | null;
  userId: string;
}

const RoommateProfileForm: React.FC<RoommateProfileFormProps> = ({
  initialProfile,
  fallbackName,
  fallbackPhoto,
  userId,
}) => {
  const upsertMutation = useUpsertRoommateProfile(userId);

  const [formData, setFormData] = useState<RoommateProfileFormData>(() => ({
    name: initialProfile?.name || fallbackName || '',
    age: initialProfile?.age || 22,
    gender: initialProfile?.gender || 'male',
    occupation: initialProfile?.occupation || '',
    bio: initialProfile?.bio || '',
    budgetMin: initialProfile?.budget?.min ?? 6000,
    budgetMax: initialProfile?.budget?.max ?? 14000,
    preferredLocationsInput: initialProfile?.preferredLocations?.join(', ') || '',
    interestsInput: initialProfile?.interests?.join(', ') || '',
    lifestyle: {
      smoker: Boolean(initialProfile?.lifestyle?.smoker),
      vegetarian: Boolean(initialProfile?.lifestyle?.vegetarian),
      petOwner: Boolean(initialProfile?.lifestyle?.petOwner),
      nightOwl: Boolean(initialProfile?.lifestyle?.nightOwl),
    },
    profileImage: initialProfile?.profileImage || fallbackPhoto || '',
  }));

  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [globalError, setGlobalError] = useState<string | null>(null);

  // Profile image upload state
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState<number | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const fileInputRef = React.useRef<HTMLInputElement>(null);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadError(null);
    const validation = validateProfileImageFile(file);
    if (!validation.valid) {
      setUploadError(validation.error || 'Invalid image file.');
      return;
    }

    // Revoke previous object URL if any
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
    }

    // Generate local preview immediately
    const localUrl = URL.createObjectURL(file);
    setPreviewUrl(localUrl);

    // Auto-upload to Firebase Storage
    setIsUploading(true);
    setUploadProgress(0);

    try {
      const oldImage = formData.profileImage;
      const downloadUrl = await uploadRoommateProfileImage({
        userId,
        file,
        onProgress: (p) => setUploadProgress(p),
      });

      setFormData((prev) => ({ ...prev, profileImage: downloadUrl }));
      setUploadProgress(100);
      setSaveSuccess(false);

      // Clean up previously stored image in Firebase Storage
      if (oldImage && oldImage !== downloadUrl) {
        deleteRoommateProfileImage(userId, oldImage);
      }
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : 'Image upload failed.');
      // Revert preview on failure
      URL.revokeObjectURL(localUrl);
      setPreviewUrl(null);
    } finally {
      setIsUploading(false);
    }
  };

  const handleRemoveImage = () => {
    const oldImage = formData.profileImage;
    if (oldImage) {
      deleteRoommateProfileImage(userId, oldImage);
    }
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
    }
    setFormData((prev) => ({ ...prev, profileImage: '' }));
    setPreviewUrl(null);
    setUploadError(null);
    setUploadProgress(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleChange = <K extends keyof RoommateProfileFormData>(
    field: K,
    value: RoommateProfileFormData[K]
  ) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    setSaveSuccess(false);
    if (formErrors[field]) {
      setFormErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
  };

  const handleLifestyleChange = (key: keyof RoommateProfileFormData['lifestyle']) => {
    setFormData((prev) => ({
      ...prev,
      lifestyle: {
        ...prev.lifestyle,
        [key]: !prev.lifestyle[key],
      },
    }));
    setSaveSuccess(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setGlobalError(null);
    setSaveSuccess(false);
    setFormErrors({});

    const result = roommateProfileSchema.safeParse(formData);

    if (!result.success) {
      const fieldErrors: Record<string, string> = {};
      result.error.issues.forEach((err) => {
        const path = err.path.join('.');
        fieldErrors[path] = err.message;
      });
      setFormErrors(fieldErrors);
      return;
    }

    const valid = result.data;

    try {
      await upsertMutation.mutateAsync({
        name: valid.name,
        age: valid.age,
        gender: valid.gender as RoommateGender,
        occupation: valid.occupation,
        bio: valid.bio,
        budget: {
          min: valid.budgetMin,
          max: valid.budgetMax,
        },
        preferredLocations: valid.preferredLocationsInput
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
        lifestyle: valid.lifestyle,
        interests: valid.interestsInput
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
        profileImage: valid.profileImage || undefined,
      });

      setSaveSuccess(true);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      setGlobalError(err instanceof Error ? err.message : 'Failed to save roommate profile.');
    }
  };

  return (
    <>
      {/* Global Alerts */}
      {saveSuccess && (
        <div
          role="status"
          className="mb-6 flex items-center gap-3 rounded-xl bg-emerald-50 p-4 border border-emerald-200 text-sm text-emerald-800"
        >
          <CheckCircle2 className="h-5 w-5 text-emerald-600 shrink-0" />
          <div>
            <p className="font-semibold">Profile saved successfully!</p>
            <p className="text-xs text-emerald-700">Your roommate preferences are up-to-date.</p>
          </div>
        </div>
      )}

      {globalError && (
        <div
          role="alert"
          className="mb-6 flex items-center gap-3 rounded-xl bg-rose-50 p-4 border border-rose-200 text-sm text-rose-800"
        >
          <AlertCircle className="h-5 w-5 text-rose-600 shrink-0" />
          <p>{globalError}</p>
        </div>
      )}

      {/* Profile Form */}
      <form onSubmit={handleSubmit} className="space-y-8" noValidate>
        {/* Section 1: Basic Information */}
        <div className="rounded-2xl border border-[var(--color-rule)] bg-[var(--color-paper-raised)] p-6 shadow-xs space-y-6">
          <div className="flex items-center gap-2 border-b border-[var(--color-rule)] pb-3">
            <User className="h-5 w-5 text-[var(--color-seal)]" />
            <h2 className="text-base font-bold text-[var(--color-ink)]">Personal Details</h2>
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <Input
              id="name"
              label="Full Name *"
              value={formData.name}
              onChange={(e) => handleChange('name', e.target.value)}
              error={formErrors.name}
              placeholder="e.g. Rahul Sharma"
              disabled={upsertMutation.isPending}
            />

            <div>
              <label htmlFor="age" className="block text-xs font-semibold tracking-wide text-[var(--color-ink)] mb-1.5">
                Age *
              </label>
              <input
                id="age"
                type="number"
                min={18}
                max={99}
                value={formData.age}
                onChange={(e) => handleChange('age', parseInt(e.target.value, 10) || 0)}
                disabled={upsertMutation.isPending}
                aria-invalid={formErrors.age ? 'true' : 'false'}
                className={`block w-full rounded-lg border bg-[var(--color-paper-raised)] px-3 py-2 text-sm text-[var(--color-ink)] focus:outline-none focus:ring-2 focus:ring-offset-0 disabled:bg-[var(--color-paper-sunken)] ${
                  formErrors.age
                    ? 'border-rose-400 focus:border-rose-500 focus:ring-rose-200'
                    : 'border-[var(--color-rule-strong)] focus:border-[var(--color-seal)] focus:ring-indigo-100'
                }`}
              />
              {formErrors.age && (
                <p className="mt-1 text-xs font-medium text-rose-600" role="alert">
                  {formErrors.age}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="gender" className="block text-xs font-semibold tracking-wide text-[var(--color-ink)] mb-1.5">
                Gender *
              </label>
              <select
                id="gender"
                value={formData.gender}
                onChange={(e) => handleChange('gender', e.target.value as RoommateGender)}
                disabled={upsertMutation.isPending}
                className="block w-full rounded-lg border border-[var(--color-rule-strong)] bg-[var(--color-paper-raised)] px-3 py-2 text-sm text-[var(--color-ink)] focus:border-[var(--color-seal)] focus:outline-none focus:ring-2 focus:ring-indigo-100 focus:ring-offset-0 disabled:bg-[var(--color-paper-sunken)]"
              >
                <option value="male">Male</option>
                <option value="female">Female</option>
                <option value="other">Other / Non-Binary</option>
              </select>
              {formErrors.gender && (
                <p className="mt-1 text-xs font-medium text-rose-600" role="alert">
                  {formErrors.gender}
                </p>
              )}
            </div>

            <Input
              id="occupation"
              label="Occupation / College *"
              value={formData.occupation}
              onChange={(e) => handleChange('occupation', e.target.value)}
              error={formErrors.occupation}
              placeholder="e.g. Software Engineer at Infosys / Student"
              startIcon={<Briefcase className="h-4 w-4" />}
              disabled={upsertMutation.isPending}
            />

            <div className="sm:col-span-2 space-y-3">
              <label className="block text-xs font-semibold tracking-wide text-[var(--color-ink)]">
                Profile Photo
              </label>

              <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                {/* Image Preview / Avatar */}
                <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-full border-2 border-[var(--color-rule)] bg-[var(--color-paper-sunken)] shadow-xs">
                  {previewUrl || formData.profileImage ? (
                    <img
                      src={previewUrl || formData.profileImage}
                      alt="Profile preview"
                      width={80}
                      height={80}
                      decoding="async"
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center text-[var(--color-ink-muted)]">
                      <Camera className="h-8 w-8" aria-hidden="true" />
                    </div>
                  )}

                  {isUploading && (
                    <div className="absolute inset-0 flex items-center justify-center bg-black/50 text-white">
                      <Loader2 className="h-6 w-6 animate-spin" />
                    </div>
                  )}
                </div>

                {/* Upload Actions & Info */}
                <div className="flex-1 space-y-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <input
                      ref={fileInputRef}
                      type="file"
                      id="profileImageUpload"
                      accept="image/jpeg,image/png,image/webp,image/gif"
                      onChange={handleFileChange}
                      disabled={isUploading || upsertMutation.isPending}
                      className="sr-only"
                    />

                    <label
                      htmlFor="profileImageUpload"
                      className={`inline-flex items-center gap-1.5 rounded-lg border border-[var(--color-rule-strong)] bg-[var(--color-paper-raised)] px-3 py-1.5 text-xs font-semibold text-[var(--color-ink)] shadow-xs hover:bg-[var(--color-paper-sunken)] cursor-pointer transition-colors ${
                        isUploading || upsertMutation.isPending ? 'opacity-50 pointer-events-none' : ''
                      }`}
                    >
                      <Upload className="h-3.5 w-3.5 text-[var(--color-ink-muted)]" />
                      <span>{formData.profileImage ? 'Change Photo' : 'Upload Photo'}</span>
                    </label>

                    {(previewUrl || formData.profileImage) && (
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={handleRemoveImage}
                        disabled={isUploading || upsertMutation.isPending}
                        className="text-rose-600 hover:text-rose-700 hover:bg-rose-50 inline-flex items-center gap-1 text-xs"
                        aria-label="Remove profile photo"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        <span>Remove</span>
                      </Button>
                    )}
                  </div>

                  <p className="text-[11px] text-[var(--color-ink-muted)]">
                    JPG, PNG, WebP, or GIF up to 5MB. Stored securely on Firebase Storage.
                  </p>

                  {/* Progress indicator */}
                  {isUploading && uploadProgress !== null && (
                    <div className="w-full max-w-xs space-y-1">
                      <div className="flex justify-between text-[10px] text-[var(--color-seal-hover)] font-medium">
                        <span>Uploading image...</span>
                        <span>{uploadProgress}%</span>
                      </div>
                      <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-200">
                        <div
                          className="h-full bg-[var(--color-seal)] transition-all duration-300"
                          style={{ width: `${uploadProgress}%` }}
                        />
                      </div>
                    </div>
                  )}

                  {uploadError && (
                    <p className="text-xs font-medium text-rose-600" role="alert">
                      {uploadError}
                    </p>
                  )}
                </div>
              </div>
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="bio" className="block text-xs font-semibold tracking-wide text-[var(--color-ink)] mb-1.5">
                About Yourself (Bio) *
              </label>
              <textarea
                id="bio"
                rows={4}
                value={formData.bio}
                onChange={(e) => handleChange('bio', e.target.value)}
                disabled={upsertMutation.isPending}
                aria-invalid={formErrors.bio ? 'true' : 'false'}
                placeholder="Share a short introduction about your daily habits, study/work schedules, and what you look for in a flatmate..."
                className={`block w-full rounded-lg border bg-[var(--color-paper-raised)] px-3 py-2 text-sm text-[var(--color-ink)] placeholder:text-[var(--color-ink-muted)] focus:outline-none focus:ring-2 focus:ring-offset-0 disabled:bg-[var(--color-paper-sunken)] ${
                  formErrors.bio
                    ? 'border-rose-400 focus:border-rose-500 focus:ring-rose-200'
                    : 'border-[var(--color-rule-strong)] focus:border-[var(--color-seal)] focus:ring-indigo-100'
                }`}
              />
              {formErrors.bio ? (
                <p className="mt-1 text-xs font-medium text-rose-600" role="alert">
                  {formErrors.bio}
                </p>
              ) : (
                <p className="mt-1 text-xs text-[var(--color-ink-muted)]">Minimum 10 characters.</p>
              )}
            </div>
          </div>
        </div>

        {/* Section 2: Budget & Location */}
        <div className="rounded-2xl border border-[var(--color-rule)] bg-[var(--color-paper-raised)] p-6 shadow-xs space-y-6">
          <div className="flex items-center gap-2 border-b border-[var(--color-rule)] pb-3">
            <IndianRupee className="h-5 w-5 text-[var(--color-seal)]" />
            <h2 className="text-base font-bold text-[var(--color-ink)]">Budget & Location Preferences</h2>
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <div>
              <label htmlFor="budgetMin" className="block text-xs font-semibold tracking-wide text-[var(--color-ink)] mb-1.5">
                Min Monthly Budget (₹) *
              </label>
              <input
                id="budgetMin"
                type="number"
                step="500"
                min="1000"
                value={formData.budgetMin}
                onChange={(e) => handleChange('budgetMin', parseInt(e.target.value, 10) || 0)}
                disabled={upsertMutation.isPending}
                aria-invalid={formErrors.budgetMin ? 'true' : 'false'}
                className="block w-full rounded-lg border border-[var(--color-rule-strong)] bg-[var(--color-paper-raised)] px-3 py-2 text-sm text-[var(--color-ink)] focus:border-[var(--color-seal)] focus:outline-none focus:ring-2 focus:ring-indigo-100 focus:ring-offset-0 disabled:bg-[var(--color-paper-sunken)]"
              />
              {formErrors.budgetMin && (
                <p className="mt-1 text-xs font-medium text-rose-600" role="alert">
                  {formErrors.budgetMin}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="budgetMax" className="block text-xs font-semibold tracking-wide text-[var(--color-ink)] mb-1.5">
                Max Monthly Budget (₹) *
              </label>
              <input
                id="budgetMax"
                type="number"
                step="500"
                min="1000"
                value={formData.budgetMax}
                onChange={(e) => handleChange('budgetMax', parseInt(e.target.value, 10) || 0)}
                disabled={upsertMutation.isPending}
                aria-invalid={formErrors.budgetMax ? 'true' : 'false'}
                className="block w-full rounded-lg border border-[var(--color-rule-strong)] bg-[var(--color-paper-raised)] px-3 py-2 text-sm text-[var(--color-ink)] focus:border-[var(--color-seal)] focus:outline-none focus:ring-2 focus:ring-indigo-100 focus:ring-offset-0 disabled:bg-[var(--color-paper-sunken)]"
              />
              {formErrors.budgetMax && (
                <p className="mt-1 text-xs font-medium text-rose-600" role="alert">
                  {formErrors.budgetMax}
                </p>
              )}
            </div>

            <div className="sm:col-span-2">
              <Input
                id="preferredLocations"
                label="Preferred Locations / Areas *"
                value={formData.preferredLocationsInput}
                onChange={(e) => handleChange('preferredLocationsInput', e.target.value)}
                error={formErrors.preferredLocationsInput}
                placeholder="e.g. Koramangala, HSR Layout, Indiranagar"
                helperText="Separate multiple target neighborhoods with commas."
                startIcon={<MapPin className="h-4 w-4" />}
                disabled={upsertMutation.isPending}
              />
            </div>
          </div>
        </div>

        {/* Section 3: Lifestyle & Interests */}
        <div className="rounded-2xl border border-[var(--color-rule)] bg-[var(--color-paper-raised)] p-6 shadow-xs space-y-6">
          <div className="flex items-center gap-2 border-b border-[var(--color-rule)] pb-3">
            <Heart className="h-5 w-5 text-[var(--color-seal)]" />
            <h2 className="text-base font-bold text-[var(--color-ink)]">Lifestyle & Interests</h2>
          </div>

          <div>
            <label className="block text-xs font-semibold tracking-wide text-[var(--color-ink)] mb-3">
              Lifestyle Habits
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {[
                { key: 'vegetarian' as const, label: 'Vegetarian Only' },
                { key: 'smoker' as const, label: 'Smoking Friendly' },
                { key: 'petOwner' as const, label: 'Pet Friendly / Pet Owner' },
                { key: 'nightOwl' as const, label: 'Night Owl / Late Sleeper' },
              ].map(({ key, label }) => (
                <label
                  key={key}
                  className={`flex items-center gap-3 p-3 rounded-xl border text-xs font-medium cursor-pointer transition-colors ${
                    formData.lifestyle[key]
                      ? 'border-[var(--color-seal)] bg-[var(--color-seal-tint)]/60 text-indigo-950 font-semibold'
                      : 'border-[var(--color-rule)] bg-[var(--color-paper-raised)] text-[var(--color-ink)] hover:bg-[var(--color-paper-sunken)]'
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={formData.lifestyle[key]}
                    onChange={() => handleLifestyleChange(key)}
                    disabled={upsertMutation.isPending}
                    className="h-4 w-4 rounded border-[var(--color-rule-strong)] text-[var(--color-seal)] focus:ring-[var(--color-seal)] cursor-pointer"
                  />
                  <span>{label}</span>
                </label>
              ))}
            </div>
          </div>

          <div>
            <Input
              id="interests"
              label="Interests & Hobbies *"
              value={formData.interestsInput}
              onChange={(e) => handleChange('interestsInput', e.target.value)}
              error={formErrors.interestsInput}
              placeholder="e.g. Coding, Football, Gaming, Reading, Cooking"
              helperText="Comma separated list of things you enjoy."
              disabled={upsertMutation.isPending}
            />
          </div>
        </div>

        {/* Submit Action */}
        <div className="flex justify-end gap-3 pt-4">
          <Button
            type="submit"
            variant="primary"
            disabled={upsertMutation.isPending}
            aria-busy={upsertMutation.isPending}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6"
          >
            {upsertMutation.isPending ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                <span>Saving Profile...</span>
              </>
            ) : (
              <>
                <Save className="h-4 w-4" aria-hidden="true" />
                <span>Save Roommate Profile</span>
              </>
            )}
          </Button>
        </div>
      </form>
    </>
  );
};

export const MyRoommateProfilePage: React.FC = () => {
  const { user, profile: authProfile } = useAuth();
  const userId = user?.uid;

  const { data: profile, isLoading, isError, error: fetchError } = useMyRoommateProfile(userId);

  if (isLoading) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-16 text-center">
        <Loader2 className="mx-auto h-8 w-8 animate-spin text-[var(--color-seal)]" />
        <p className="mt-3 text-sm text-[var(--color-ink-muted)]">Loading your roommate profile...</p>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 text-center">
        <AlertCircle className="mx-auto h-10 w-10 text-rose-500" />
        <h2 className="mt-4 text-xl font-bold text-[var(--color-ink)]">Failed to load profile</h2>
        <p className="mt-2 text-sm text-[var(--color-ink-muted)]">
          {fetchError instanceof Error ? fetchError.message : 'Please check your connection and refresh.'}
        </p>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="border-b border-[var(--color-rule)] pb-5 mb-8">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 text-xs font-semibold text-[var(--color-seal)] bg-[var(--color-seal-tint)] px-2.5 py-1 rounded-full mb-2">
              <Sparkles className="h-3.5 w-3.5" />
              <span>Roommate Community</span>
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-[var(--color-ink)] sm:text-3xl">
              My Roommate Profile
            </h1>
            <p className="mt-1 text-sm text-[var(--color-ink-muted)]">
              Create and maintain your profile to find compatible roommates with shared lifestyles.
            </p>
          </div>

          {profile && (
            <div className="flex items-center gap-2 self-start rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700 border border-emerald-200">
              <CheckCircle2 className="h-3.5 w-3.5" />
              <span>Profile Active</span>
            </div>
          )}
        </div>
      </div>

      <RoommateProfileForm
        key={profile?.id || 'new'}
        initialProfile={profile}
        fallbackName={authProfile?.fullName}
        fallbackPhoto={authProfile?.photoURL}
        userId={userId || ''}
      />
    </div>
  );
};

