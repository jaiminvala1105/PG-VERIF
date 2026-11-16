import { describe, it, expect } from 'vitest';
import { getAuthErrorMessage } from './errors';
import { FirebaseError } from 'firebase/app';

describe('Auth Error Message Formatting', () => {
  it('translates common Firebase Auth errors into clear user-friendly guidance', () => {
    const invalidEmailError = new FirebaseError('auth/invalid-email', 'Firebase internal error text');
    expect(getAuthErrorMessage(invalidEmailError)).toBe('The email address is invalid.');

    const wrongPasswordError = new FirebaseError('auth/wrong-password', 'Firebase internal error text');
    expect(getAuthErrorMessage(wrongPasswordError)).toBe('Invalid email or password.');

    const invalidCredsError = new FirebaseError('auth/invalid-credential', 'Firebase internal error text');
    expect(getAuthErrorMessage(invalidCredsError)).toBe('Invalid email or password.');

    const emailInUseError = new FirebaseError('auth/email-already-in-use', 'Firebase internal error text');
    expect(getAuthErrorMessage(emailInUseError)).toBe('An account with this email address already exists.');

    const networkError = new FirebaseError('auth/network-request-failed', 'Firebase internal error text');
    expect(getAuthErrorMessage(networkError)).toBe('Network error occurred. Please check your internet connection.');
  });

  it('translates Firestore permission denied and unavailable errors safely', () => {
    const permDenied = new FirebaseError('permission-denied', 'Missing or insufficient permissions');
    expect(getAuthErrorMessage(permDenied)).toBe('Permission denied. You do not have access to perform this action.');

    const unavailable = new FirebaseError('unavailable', 'Service is temporarily unavailable');
    expect(getAuthErrorMessage(unavailable)).toBe('The service is temporarily unavailable. Please check your internet connection and retry.');
  });

  it('falls back gracefully on standard Error objects or unknown values', () => {
    expect(getAuthErrorMessage(new Error('Custom validation failed'))).toBe('Custom validation failed');
    expect(getAuthErrorMessage('Unknown string exception')).toBe('An unexpected error occurred. Please try again.');
    expect(getAuthErrorMessage(null)).toBe('An unexpected error occurred. Please try again.');
  });
});
