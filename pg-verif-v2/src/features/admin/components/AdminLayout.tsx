import React from 'react';
import { Outlet } from 'react-router-dom';
import { LayoutDashboard, Users, ShieldAlert, ShieldCheck, Building } from 'lucide-react';
import { PortalSubNav, type PortalNavItem } from '@/components/ui';

const ADMIN_NAV_ITEMS: PortalNavItem[] = [
  { to: '/admin', label: 'Dashboard', icon: <LayoutDashboard className="h-4 w-4" aria-hidden="true" />, end: true },
  { to: '/admin/pgs', label: 'PG Moderation', icon: <Building className="h-4 w-4" aria-hidden="true" /> },
  { to: '/admin/users', label: 'Users', icon: <Users className="h-4 w-4" aria-hidden="true" /> },
  { to: '/admin/complaints', label: 'Complaints', icon: <ShieldAlert className="h-4 w-4" aria-hidden="true" /> },
];

export const AdminLayout: React.FC = () => {
  return (
    <div className="min-h-full">
      <PortalSubNav
        title="Admin Portal"
        badge="Platform Control"
        icon={<ShieldCheck className="h-4 w-4" aria-hidden="true" />}
        items={ADMIN_NAV_ITEMS}
        ariaLabel="Admin navigation"
      />
      <Outlet />
    </div>
  );
};
