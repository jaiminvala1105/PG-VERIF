import React from 'react';
import { Outlet } from 'react-router-dom';
import { LayoutDashboard, Building, ShieldAlert, Users, Building2 } from 'lucide-react';
import { PortalSubNav, type PortalNavItem } from '@/components/ui';

const OWNER_NAV_ITEMS: PortalNavItem[] = [
  { to: '/owner', label: 'Dashboard', icon: <LayoutDashboard className="h-4 w-4" aria-hidden="true" />, end: true },
  { to: '/owner/pgs', label: 'My PGs', icon: <Building className="h-4 w-4" aria-hidden="true" /> },
  { to: '/owner/complaints', label: 'Complaints', icon: <ShieldAlert className="h-4 w-4" aria-hidden="true" /> },
  { to: '/owner/leads', label: 'Leads', icon: <Users className="h-4 w-4" aria-hidden="true" /> },
];

export const OwnerLayout: React.FC = () => {
  return (
    <div className="min-h-full">
      <PortalSubNav
        title="Owner Portal"
        badge="Verified Partner"
        icon={<Building2 className="h-4 w-4" aria-hidden="true" />}
        items={OWNER_NAV_ITEMS}
        ariaLabel="Owner navigation"
      />
      <Outlet />
    </div>
  );
};
