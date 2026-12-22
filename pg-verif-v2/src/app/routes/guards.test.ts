import { describe, it, expect } from 'vitest';
import { getSafeRedirectPath, hasRequiredRole } from './routingUtils';

describe('routingUtils', () => {
  it('restores internal redirect path with search and hash', () => {
    const state = {
      from: { pathname: '/saved-pgs', search: '?city=Pune', hash: '#top' },
    };
    expect(getSafeRedirectPath(state)).toBe('/saved-pgs?city=Pune#top');
  });

  it('rejects protocol-relative URLs and auth redirect loops', () => {
    expect(getSafeRedirectPath({ from: { pathname: '//evil.com' } })).toBe('/');
    expect(getSafeRedirectPath({ from: { pathname: '/auth/login' } })).toBe('/');
    expect(getSafeRedirectPath(null)).toBe('/');
  });

  it('validates role access requirements', () => {
    expect(hasRequiredRole('user')).toBe(true);
    expect(hasRequiredRole('admin', ['admin'])).toBe(true);
    expect(hasRequiredRole('user', ['owner', 'admin'])).toBe(false);
    expect(hasRequiredRole(null, ['owner'])).toBe(false);
  });
});
