import { describe, it, expect } from 'vitest';
import { FirebaseError } from 'firebase/app';
import { z } from 'zod';
import { AppError, getErrorMessage } from './errors';

describe('errors utility', () => {
  it('extracts message from AppError', () => {
    const err = new AppError('Custom failure', 'CUSTOM_CODE');
    expect(err.code).toBe('CUSTOM_CODE');
    expect(getErrorMessage(err)).toBe('Custom failure');
  });

  it('extracts first issue message from ZodError', () => {
    const result = z.object({ email: z.string().email('Invalid email') }).safeParse({ email: 'bad' });
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(getErrorMessage(result.error)).toBe('Invalid email');
    }
  });

  it('maps known FirebaseError codes and falls back cleanly', () => {
    const permErr = new FirebaseError('permission-denied', 'raw');
    expect(getErrorMessage(permErr)).toContain('Permission denied');
    expect(getErrorMessage(null, 'Fallback')).toBe('Fallback');
  });
});
