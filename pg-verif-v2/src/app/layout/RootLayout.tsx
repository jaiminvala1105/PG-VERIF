import React from 'react';
import { Outlet, Link } from 'react-router-dom';
import { ShieldCheck, Home as HomeIcon, Search, Heart, ArrowLeftRight, User as UserIcon, Users, AlertTriangle } from 'lucide-react';
import { useAuth } from '@/features/auth';
import { CompareFloatingBar } from '@/features/pgs/components/CompareFloatingBar';


export const RootLayout: React.FC = () => {
  const { isAuthenticated, profile, role, logout } = useAuth();

  return (
    <div className="flex min-h-screen flex-col bg-slate-50">
      <header className="sticky top-0 z-50 border-b border-slate-200 bg-white/90 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <Link to="/" className="flex items-center gap-2 font-bold text-slate-900 tracking-tight text-xl">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-sm shadow-indigo-200">
              <ShieldCheck className="h-5 w-5" />
            </span>
            <span>PG-VERIF</span>
          </Link>
          <nav className="flex items-center gap-6 text-sm font-medium text-slate-600">
            <Link to="/" className="flex items-center gap-1.5 transition-colors hover:text-indigo-600">
              <HomeIcon className="h-4 w-4" />
              <span>Home</span>
            </Link>
            <Link to="/explore" className="flex items-center gap-1.5 transition-colors hover:text-indigo-600">
              <Search className="h-4 w-4" />
              <span>Explore</span>
            </Link>
            <Link to="/compare-pgs" className="flex items-center gap-1.5 transition-colors hover:text-indigo-600">
              <ArrowLeftRight className="h-4 w-4" />
              <span>Compare</span>
            </Link>
            <Link to="/find-roommates" className="flex items-center gap-1.5 transition-colors hover:text-indigo-600">
              <Users className="h-4 w-4" />
              <span>Roommates</span>
            </Link>

            {isAuthenticated ? (
              <>
                <Link
                  to="/saved-pgs"
                  className="flex items-center gap-1.5 transition-colors hover:text-indigo-600"
                >
                  <Heart className="h-4 w-4 text-rose-500" />
                  <span>Saved</span>
                  {profile?.savedItems && profile.savedItems.length > 0 && (
                    <span className="rounded-full bg-rose-100 px-1.5 py-0.2 text-[10px] font-bold text-rose-700">
                      {profile.savedItems.length}
                    </span>
                  )}
                </Link>
                <Link
                  to="/my-roommate-profile"
                  className="flex items-center gap-1.5 transition-colors hover:text-indigo-600"
                >
                  <UserIcon className="h-4 w-4 text-slate-500" />
                  <span>Roommate Profile</span>
                </Link>
                <Link
                  to="/my-complaints"
                  className="flex items-center gap-1.5 transition-colors hover:text-rose-600"
                >
                  <AlertTriangle className="h-4 w-4 text-rose-500" />
                  <span>Complaints</span>
                </Link>
                {role === 'owner' && (
                  <Link
                    to="/owner"
                    className="flex items-center gap-1.5 transition-colors text-indigo-600 hover:text-indigo-700 font-semibold"
                  >
                    <span>Owner Portal</span>
                  </Link>
                )}
                {role === 'admin' && (
                  <Link
                    to="/admin"
                    className="flex items-center gap-1.5 transition-colors text-purple-600 hover:text-purple-700 font-semibold"
                  >
                    <span>Admin Portal</span>
                  </Link>
                )}
                <button
                  type="button"
                  onClick={() => logout()}
                  className="text-xs font-semibold text-slate-500 hover:text-slate-900 transition-colors cursor-pointer"
                >
                  Sign Out
                </button>
              </>
            ) : (
              <Link
                to="/auth/login"
                className="rounded-lg bg-indigo-600 px-3.5 py-1.5 text-xs font-semibold text-white shadow-xs hover:bg-indigo-700 transition-colors"
              >
                Sign In
              </Link>
            )}
          </nav>
        </div>
      </header>

      <main className="flex-1">
        <Outlet />
      </main>

      <CompareFloatingBar />


      <footer className="border-t border-slate-200 bg-white py-6">
        <div className="mx-auto max-w-7xl px-4 text-center text-xs text-slate-500 sm:px-6 lg:px-8">
          &copy; {new Date().getFullYear()} PG-VERIF Platform. Clean Architecture Edition.
        </div>
      </footer>
    </div>
  );
};
