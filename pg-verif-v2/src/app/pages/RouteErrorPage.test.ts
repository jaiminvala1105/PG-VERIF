import { describe, it, expect } from 'vitest';

describe('Route Error Classification & Recovery Logic', () => {
  const classifyRouteError = (errorMessage: string) => {
    const isChunkError =
      errorMessage.includes('Failed to fetch dynamically imported module') ||
      errorMessage.includes('Importing a module script failed');

    return {
      isChunkError,
      title: isChunkError ? 'Application Update Available' : 'Error 500',
      actionText: isChunkError ? 'Reload Page' : 'Return Home',
    };
  };

  it('classifies dynamic import module failures as application update available', () => {
    const result = classifyRouteError(
      'TypeError: Failed to fetch dynamically imported module: https://pg-verif.web.app/assets/ExplorePage-old.js'
    );
    expect(result.isChunkError).toBe(true);
    expect(result.title).toBe('Application Update Available');
  });

  it('classifies general runtime exceptions as standard 500 errors', () => {
    const result = classifyRouteError('Unhandled runtime exception in render cycle');
    expect(result.isChunkError).toBe(false);
    expect(result.title).toBe('Error 500');
  });
});
