import { FirebaseError } from 'firebase/app';
import { ZodError } from 'zod';

/**
 * Normalized application error with an optional machine-readable code and original cause.
 */
export class AppError extends Error {
  readonly code: string;
  override readonly cause?: unknown;

  constructor(message: string, code = 'APP_ERROR', cause?: unknown) {
    super(message);
    this.name = 'AppError';
    this.code = code;
    this.cause = cause;
  }
}

const FIREBASE_ERROR_MESSAGES: Record<string, string> = {
  'permission-denied': 'Permission denied. You do not have access to perform this action.',
  unavailable: 'The service is temporarily unavailable. Please check your connection and retry.',
  'not-found': 'The requested record could not be found.',
  'already-exists': 'This record already exists.',
  'deadline-exceeded': 'The request timed out. Please try again.',
  'resource-exhausted': 'Service quota exceeded. Please try again later.',
  unauthenticated: 'Please sign in to continue.',
};

/**
 * Extracts a user-safe error message from any thrown value.
 */
export const getErrorMessage = (
  error: unknown,
  fallback = 'An unexpected error occurred. Please try again.'
): string => {
  if (error instanceof AppError) {
    return error.message;
  }

  if (error instanceof ZodError) {
    return error.issues[0]?.message ?? 'Invalid input provided.';
  }

  if (error instanceof FirebaseError) {
    return FIREBASE_ERROR_MESSAGES[error.code] ?? (error.message || fallback);
  }

  if (error instanceof Error) {
    return error.message || fallback;
  }

  return fallback;
};
