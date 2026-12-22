import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ShieldCheck,
  Home as HomeIcon,
  Search,
  Heart,
  ArrowLeftRight,
  User as UserIcon,
  Users,
  AlertTriangle,
  Menu,
  X,
} from 'lucide-react';
import { useAuth } from '@/features/auth';

export const Navbar: React.FC = () => {
  const { isAuthenticated, profile, role, logout } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);

  const closeMenu = () => setMobileOpen(false);

  return (
    <header className="sticky top-0 z-50 border-b border-slate-200 bg-[var(--color-paper-raised)]/95 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link
          to="/"
          onClick={closeMenu}
          className="flex items-center gap-2 text-lg font-semibold tracking-tight text-[var(--color-ink)]"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[var(--color-seal)] text-[var(--color-paper)]">
            <ShieldCheck className="h-4 w-4" aria-hidden="true" />
          </span>
          <span className="font-display">PG-VERIF</span>
        </Link>

        {/* Desktop navigation */}
        <nav className="hidden items-center gap-5 text-sm font-medium text-[var(--color-ink-muted)] md:flex">
          <Link to="/" className="flex items-center gap-1.5 transition-colors duration-150 hover:text-[var(--color-ink)]">
            <HomeIcon className="h-4 w-4" aria-hidden="true" />
            <span>Home</span>
          </Link>
          <Link to="/explore" className="flex items-center gap-1.5 transition-colors duration-150 hover:text-[var(--color-ink)]">
            <Search className="h-4 w-4" aria-hidden="true" />
            <span>Explore</span>
          </Link>
          <Link to="/compare-pgs" className="flex items-center gap-1.5 transition-colors duration-150 hover:text-[var(--color-ink)]">
            <ArrowLeftRight className="h-4 w-4" aria-hidden="true" />
            <span>Compare</span>
          </Link>
          <Link to="/find-roommates" className="flex items-center gap-1.5 transition-colors duration-150 hover:text-[var(--color-ink)]">
            <Users className="h-4 w-4" aria-hidden="true" />
            <span>Roommates</span>
          </Link>

          {isAuthenticated ? (
            <>
              <Link to="/saved-pgs" className="flex items-center gap-1.5 transition-colors duration-150 hover:text-[var(--color-ink)]">
                <Heart className="h-4 w-4 text-[var(--color-seal)]" aria-hidden="true" />
                <span>Saved</span>
                {profile?.savedItems && profile.savedItems.length > 0 && (
                  <span className="rounded-full bg-amber-100 px-1.5 py-0.5 text-[10px] font-semibold tabular-nums text-[var(--color-seal)]">
                    {profile.savedItems.length}
                  </span>
                )}
              </Link>
              <Link
                to="/my-roommate-profile"
                className="flex items-center gap-1.5 transition-colors duration-150 hover:text-[var(--color-ink)]"
              >
                <UserIcon className="h-4 w-4" aria-hidden="true" />
                <span>Profile</span>
              </Link>
              <Link to="/my-complaints" className="flex items-center gap-1.5 transition-colors duration-150 hover:text-[var(--color-ink)]">
                <AlertTriangle className="h-4 w-4" aria-hidden="true" />
                <span>Complaints</span>
              </Link>
              {role === 'owner' && (
                <Link
                  to="/owner"
                  className="font-semibold text-[var(--color-seal)] transition-colors duration-150 hover:text-[var(--color-seal-hover)]"
                >
                  Owner Portal
                </Link>
              )}
              {role === 'admin' && (
                <Link
                  to="/admin"
                  className="font-semibold text-[var(--color-seal)] transition-colors duration-150 hover:text-[var(--color-seal-hover)]"
                >
                  Admin Portal
                </Link>
              )}
              <button
                type="button"
                onClick={() => logout()}
                className="cursor-pointer text-xs font-semibold text-[var(--color-ink-muted)] transition-colors duration-150 hover:text-[var(--color-ink)]"
              >
                Sign Out
              </button>
            </>
          ) : (
            <Link
              to="/auth/login"
              className="rounded-lg bg-[var(--color-seal)] px-3.5 py-2 text-xs font-semibold text-[var(--color-paper)] transition-colors duration-150 hover:bg-[var(--color-seal-hover)]"
            >
              Sign In
            </Link>
          )}
        </nav>

        {/* Mobile menu button */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-expanded={mobileOpen}
          aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
          className="inline-flex h-10 w-10 items-center justify-center rounded-lg text-[var(--color-ink)] hover:bg-slate-100 md:hidden cursor-pointer"
        >
          {mobileOpen ? <X className="h-5 w-5" aria-hidden="true" /> : <Menu className="h-5 w-5" aria-hidden="true" />}
        </button>
      </div>

      {/* Mobile navigation drawer */}
      {mobileOpen && (
        <nav
          aria-label="Mobile navigation"
          className="border-t border-slate-200 bg-[var(--color-paper-raised)] px-4 py-3 space-y-1 md:hidden"
        >
          <Link to="/" onClick={closeMenu} className="flex min-h-11 items-center gap-2 text-sm font-medium text-[var(--color-ink)]">
            <HomeIcon className="h-4 w-4" aria-hidden="true" />
            <span>Home</span>
          </Link>
          <Link to="/explore" onClick={closeMenu} className="flex min-h-11 items-center gap-2 text-sm font-medium text-[var(--color-ink)]">
            <Search className="h-4 w-4" aria-hidden="true" />
            <span>Explore</span>
          </Link>
          <Link to="/compare-pgs" onClick={closeMenu} className="flex min-h-11 items-center gap-2 text-sm font-medium text-[var(--color-ink)]">
            <ArrowLeftRight className="h-4 w-4" aria-hidden="true" />
            <span>Compare</span>
          </Link>
          <Link to="/find-roommates" onClick={closeMenu} className="flex min-h-11 items-center gap-2 text-sm font-medium text-[var(--color-ink)]">
            <Users className="h-4 w-4" aria-hidden="true" />
            <span>Roommates</span>
          </Link>
          {isAuthenticated ? (
            <>
              <Link to="/saved-pgs" onClick={closeMenu} className="flex min-h-11 items-center gap-2 text-sm font-medium text-[var(--color-ink)]">
                <Heart className="h-4 w-4 text-[var(--color-seal)]" aria-hidden="true" />
                <span>Saved</span>
              </Link>
              <Link to="/my-roommate-profile" onClick={closeMenu} className="flex min-h-11 items-center gap-2 text-sm font-medium text-[var(--color-ink)]">
                <UserIcon className="h-4 w-4" aria-hidden="true" />
                <span>Roommate Profile</span>
              </Link>
              <Link to="/my-complaints" onClick={closeMenu} className="flex min-h-11 items-center gap-2 text-sm font-medium text-[var(--color-ink)]">
                <AlertTriangle className="h-4 w-4" aria-hidden="true" />
                <span>Complaints</span>
              </Link>
              {role === 'owner' && (
                <Link to="/owner" onClick={closeMenu} className="flex min-h-11 items-center text-sm font-semibold text-[var(--color-seal)]">
                  Owner Portal
                </Link>
              )}
              {role === 'admin' && (
                <Link to="/admin" onClick={closeMenu} className="flex min-h-11 items-center text-sm font-semibold text-[var(--color-seal)]">
                  Admin Portal
                </Link>
              )}
              <button
                type="button"
                onClick={() => {
                  closeMenu();
                  logout();
                }}
                className="flex min-h-11 w-full items-center text-left text-sm font-semibold text-[var(--color-ink-muted)] cursor-pointer"
              >
                Sign Out
              </button>
            </>
          ) : (
            <Link
              to="/auth/login"
              onClick={closeMenu}
              className="mt-2 flex min-h-11 items-center justify-center rounded-lg bg-[var(--color-seal)] text-sm font-semibold text-[var(--color-paper)]"
            >
              Sign In
            </Link>
          )}
        </nav>
      )}
    </header>
  );
};
