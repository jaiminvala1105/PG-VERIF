import { describe, it, expect } from 'vitest';
import { envSchema } from './env';

describe('Environment Schema Validation', () => {
  const validEnv = {
    VITE_FIREBASE_API_KEY: 'test-api-key',
    VITE_FIREBASE_AUTH_DOMAIN: 'pg-verif.firebaseapp.com',
    VITE_FIREBASE_PROJECT_ID: 'pg-verif',
    VITE_FIREBASE_STORAGE_BUCKET: 'pg-verif.firebasestorage.app',
    VITE_FIREBASE_MESSAGING_SENDER_ID: '1234567890',
    VITE_FIREBASE_APP_ID: '1:1234567890:web:abcdef',
    VITE_GTM_ID: 'GTM-TEST123',
  };

  it('validates a complete and correct environment configuration', () => {
    const result = envSchema.safeParse(validEnv);
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.VITE_FIREBASE_PROJECT_ID).toBe('pg-verif');
      expect(result.data.VITE_GTM_ID).toBe('GTM-TEST123');
    }
  });

  it('allows optional VITE_GTM_ID to be omitted', () => {
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { VITE_GTM_ID, ...envWithoutGtm } = validEnv;
    const result = envSchema.safeParse(envWithoutGtm);
    expect(result.success).toBe(true);
  });

  it('fails if any required Firebase configuration variable is missing or empty', () => {
    const requiredKeys = [
      'VITE_FIREBASE_API_KEY',
      'VITE_FIREBASE_AUTH_DOMAIN',
      'VITE_FIREBASE_PROJECT_ID',
      'VITE_FIREBASE_STORAGE_BUCKET',
      'VITE_FIREBASE_MESSAGING_SENDER_ID',
      'VITE_FIREBASE_APP_ID',
    ] as const;

    for (const key of requiredKeys) {
      const missingKeyEnv = { ...validEnv, [key]: '' };
      const result = envSchema.safeParse(missingKeyEnv);
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.issues.some((issue) => issue.path.includes(key))).toBe(true);
      }
    }
  });
});
