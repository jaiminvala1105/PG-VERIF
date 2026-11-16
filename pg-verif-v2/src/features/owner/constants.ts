import type { OwnerNavItem } from './types';

export const OWNER_NAV_ITEMS: OwnerNavItem[] = [
  {
    label: 'Dashboard',
    href: '/owner',
    description: 'Overview of account status and portal quick actions.',
  },
  {
    label: 'My PGs',
    href: '/owner/pgs',
    description: 'Manage listed PG properties, room details, and vacancies.',
  },
  {
    label: 'Complaints',
    href: '/owner/complaints',
    description: 'Review and update tenant complaints and SLA resolutions.',
  },
  {
    label: 'Leads',
    href: '/owner/leads',
    description: 'Track prospective tenant visits and inquiry requests.',
  },
];
