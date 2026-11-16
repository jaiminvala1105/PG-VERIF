import { describe, it, expect } from 'vitest';
import { OWNER_NAV_ITEMS } from './constants';

describe('Owner Portal Foundation', () => {
  it('defines all required owner portal navigation links', () => {
    const labels = OWNER_NAV_ITEMS.map((item) => item.label);
    expect(labels).toContain('Dashboard');
    expect(labels).toContain('My PGs');
    expect(labels).toContain('Complaints');
    expect(labels).toContain('Leads');
  });

  it('links Complaints to the existing /owner/complaints route', () => {
    const complaintsNav = OWNER_NAV_ITEMS.find((item) => item.label === 'Complaints');
    expect(complaintsNav).toBeDefined();
    expect(complaintsNav?.href).toBe('/owner/complaints');
  });

  it('links Dashboard to /owner route', () => {
    const dashboardNav = OWNER_NAV_ITEMS.find((item) => item.label === 'Dashboard');
    expect(dashboardNav).toBeDefined();
    expect(dashboardNav?.href).toBe('/owner');
  });

  it('marks all owner portal modules as active in Phase 7.3', () => {
    const pgsNav = OWNER_NAV_ITEMS.find((item) => item.label === 'My PGs');
    const leadsNav = OWNER_NAV_ITEMS.find((item) => item.label === 'Leads');
    const complaintsNav = OWNER_NAV_ITEMS.find((item) => item.label === 'Complaints');
    const dashboardNav = OWNER_NAV_ITEMS.find((item) => item.label === 'Dashboard');

    // All active across Phases 7.1, 7.2, and 7.3
    expect(dashboardNav?.isPlaceholder).toBeFalsy();
    expect(pgsNav?.isPlaceholder).toBeFalsy();
    expect(complaintsNav?.isPlaceholder).toBeFalsy();
    expect(leadsNav?.isPlaceholder).toBeFalsy();
  });
});
