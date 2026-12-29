import React from 'react';
import { NavLink } from 'react-router-dom';
import { Badge } from './Badge';

export interface PortalNavItem {
  to: string;
  label: string;
  icon: React.ReactNode;
  end?: boolean;
}

export interface PortalSubNavProps {
  title: string;
  badge: string;
  icon: React.ReactNode;
  items: PortalNavItem[];
  ariaLabel: string;
}

export const PortalSubNav: React.FC<PortalSubNavProps> = ({
  title,
  badge,
  icon,
  items,
  ariaLabel,
}) => {
  return (
    <div className="border-b border-[var(--color-rule)] bg-[var(--color-paper-raised)]">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-3 py-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[var(--color-seal)] text-[var(--color-paper)]">
              {icon}
            </span>
            <div className="flex items-center gap-2">
              <span className="text-sm font-semibold text-[var(--color-ink)]">{title}</span>
              <Badge variant="secondary" size="sm">
                {badge}
              </Badge>
            </div>
          </div>

          <nav
            className="flex items-center gap-1 overflow-x-auto pb-1 sm:gap-2 sm:pb-0"
            aria-label={ariaLabel}
          >
            {items.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  `inline-flex min-h-10 shrink-0 items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors duration-150 sm:text-sm ${
                    isActive
                      ? 'bg-[var(--color-seal-tint)] text-[var(--color-seal)]'
                      : 'text-[var(--color-ink-muted)] hover:bg-[var(--color-paper-sunken)] hover:text-[var(--color-ink)]'
                  }`
                }
              >
                {item.icon}
                <span>{item.label}</span>
              </NavLink>
            ))}
          </nav>
        </div>
      </div>
    </div>
  );
};
