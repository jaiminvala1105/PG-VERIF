import React, { useEffect, useRef, useState } from 'react';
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
  ChevronDown,
  LogOut,
  Menu,
  X,
} from 'lucide-react';
import { useAuth } from '@/features/auth';

export const Navbar: React.FC = () => {
  const { isAuthenticated, profile, role, logout } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const accountMenuRef = useRef<HTMLDivElement | null>(null);

  const closeMenu = () => setMobileOpen(false);
  const closeAccount = () => setAccountOpen(false);
  const savedCount = profile?.savedItems?.length ?? 0;

  useEffect(() => {
    if (!accountOpen) return;
    const handleClickOutside = (e: MouseEvent) => {
      if (accountMenuRef.current && !accountMenuRef.current.contains(e.target as Node)) {
        setAccountOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setAccountOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [accountOpen]);

  return (
    <header className="sticky top-0 z-50 border-b border-[var(--color-rule)] bg-[var(--color-paper-raised)]/95 backdrop-blur-md">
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
        <nav aria-label="Primary" className="hidden items-center gap-6 text-sm font-medium text-[var(--color-ink-muted)] md:flex">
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
            <div ref={accountMenuRef} className="relative">
              <button
                type="button"
                onClick={() => setAccountOpen((prev) => !prev)}
                aria-expanded={accountOpen}
                aria-haspopup="menu"
                className="inline-flex min-h-10 items-center gap-1.5 rounded-lg border border-[var(--color-rule)] bg-[var(--color-paper)] px-3 py-1.5 text-sm font-medium text-[var(--color-ink)] transition-colors duration-150 hover:bg-[var(--color-paper-sunken)] cursor-pointer"
              >
                <UserIcon className="h-4 w-4 text-[var(--color-ink-muted)]" aria-hidden="true" />
                <span>Account</span>
                {savedCount > 0 && (
                  <span className="rounded-full bg-[var(--color-seal-tint)] px-1.5 py-0.5 text-[10px] font-semibold tabular-nums text-[var(--color-seal)]">
                    {savedCount}
                  </span>
                )}
                <ChevronDown
                  className={`h-3.5 w-3.5 text-[var(--color-ink-muted)] transition-transform duration-150 ease-[cubic-bezier(0.25,1,0.5,1)] motion-reduce:transition-none ${
                    accountOpen ? 'rotate-180' : ''
                  }`}
                  aria-hidden="true"
                />
              </button>

              {accountOpen && (
                <div
                  role="menu"
                  className="animate-menu-reveal absolute right-0 mt-2 w-52 rounded-lg border border-[var(--color-rule)] bg-[var(--color-paper-raised)] py-1.5 shadow-[var(--shadow-elevated)]"
                >
                  <Link
                    to="/saved-pgs"
                    role="menuitem"
                    onClick={closeAccount}
                    className="flex items-center justify-between px-3.5 py-2 text-sm text-[var(--color-ink)] hover:bg-[var(--color-paper-sunken)]"
                  >
                    <span className="flex items-center gap-2">
                      <Heart className="h-4 w-4 text-[var(--color-seal)]" aria-hidden="true" />
                      <span>Saved PGs</span>
                    </span>
                    {savedCount > 0 && (
                      <span className="text-xs font-semibold tabular-nums text-[var(--color-seal)]">
                        {savedCount}
                      </span>
                    )}
                  </Link>
                  <Link
                    to="/my-roommate-profile"
                    role="menuitem"
                    onClick={closeAccount}
                    className="flex items-center gap-2 px-3.5 py-2 text-sm text-[var(--color-ink)] hover:bg-[var(--color-paper-sunken)]"
                  >
                    <UserIcon className="h-4 w-4 text-[var(--color-ink-muted)]" aria-hidden="true" />
                    <span>Roommate Profile</span>
                  </Link>
                  <Link
                    to="/my-complaints"
                    role="menuitem"
                    onClick={closeAccount}
                    className="flex items-center gap-2 px-3.5 py-2 text-sm text-[var(--color-ink)] hover:bg-[var(--color-paper-sunken)]"
                  >
                    <AlertTriangle className="h-4 w-4 text-[var(--color-ink-muted)]" aria-hidden="true" />
                    <span>My Complaints</span>
                  </Link>
                  {role === 'owner' && (
                    <Link
                      to="/owner"
                      role="menuitem"
                      onClick={closeAccount}
                      className="flex items-center gap-2 border-t border-[var(--color-rule)] mt-1 pt-2 px-3.5 py-2 text-sm font-semibold text-[var(--color-seal)] hover:bg-[var(--color-paper-sunken)]"
                    >
                      <span>Owner Portal</span>
                    </Link>
                  )}
                  {role === 'admin' && (
                    <Link
                      to="/admin"
                      role="menuitem"
                      onClick={closeAccount}
                      className="flex items-center gap-2 border-t border-[var(--color-rule)] mt-1 pt-2 px-3.5 py-2 text-sm font-semibold text-[var(--color-seal)] hover:bg-[var(--color-paper-sunken)]"
                    >
                      <span>Admin Portal</span>
                    </Link>
                  )}
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      closeAccount();
                      logout();
                    }}
                    className="mt-1 flex w-full items-center gap-2 border-t border-[var(--color-rule)] px-3.5 py-2 text-left text-sm text-[var(--color-ink-muted)] hover:bg-[var(--color-paper-sunken)] hover:text-[var(--color-ink)] cursor-pointer"
                  >
                    <LogOut className="h-4 w-4" aria-hidden="true" />
                    <span>Sign Out</span>
                  </button>
                </div>
              )}
            </div>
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
          className="inline-flex h-10 w-10 items-center justify-center rounded-lg text-[var(--color-ink)] hover:bg-[var(--color-paper-sunken)] md:hidden cursor-pointer"
        >
          {mobileOpen ? <X className="h-5 w-5" aria-hidden="true" /> : <Menu className="h-5 w-5" aria-hidden="true" />}
        </button>
      </div>

      {/* Mobile navigation drawer */}
      {mobileOpen && (
        <nav
          aria-label="Mobile navigation"
          className="animate-menu-reveal border-t border-[var(--color-rule)] bg-[var(--color-paper-raised)] px-4 py-3 space-y-1 md:hidden"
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
              <Link to="/saved-pgs" onClick={closeMenu} className="flex min-h-11 items-center justify-between text-sm font-medium text-[var(--color-ink)]">
                <span className="flex items-center gap-2">
                  <Heart className="h-4 w-4 text-[var(--color-seal)]" aria-hidden="true" />
                  <span>Saved PGs</span>
                </span>
                {savedCount > 0 && (
                  <span className="rounded-full bg-[var(--color-seal-tint)] px-2 py-0.5 text-xs font-semibold tabular-nums text-[var(--color-seal)]">
                    {savedCount}
                  </span>
                )}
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
