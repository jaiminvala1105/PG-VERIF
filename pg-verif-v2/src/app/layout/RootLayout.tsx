import React, { useEffect, useState } from 'react';
import { Outlet } from 'react-router-dom';
import { WifiOff } from 'lucide-react';
import { CompareFloatingBar } from '@/features/pgs/components/CompareFloatingBar';
import { Navbar } from './Navbar';
import { Footer } from './Footer';

export const RootLayout: React.FC = () => {
  const [isOffline, setIsOffline] = useState(
    typeof navigator !== 'undefined' ? !navigator.onLine : false
  );

  useEffect(() => {
    const handleOnline = () => setIsOffline(false);
    const handleOffline = () => setIsOffline(true);
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  return (
    <div className="flex min-h-screen flex-col bg-[var(--color-paper)]">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[100] focus:rounded-lg focus:bg-[var(--color-ink)] focus:px-4 focus:py-2 focus:text-xs focus:font-semibold focus:text-[var(--color-paper)] focus:shadow-lg"
      >
        Skip to main content
      </a>
      {isOffline && (
        <div
          role="status"
          aria-live="polite"
          className="flex items-center justify-center gap-2 bg-[var(--color-ochre-tint)] px-4 py-2 text-xs font-medium text-[var(--color-ochre)] border-b border-[var(--color-ochre)]/25"
        >
          <WifiOff className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>You&apos;re offline. Showing cached data where available.</span>
        </div>
      )}
      <Navbar />
      <main id="main-content" className="flex-1">
        <Outlet />
      </main>
      <CompareFloatingBar />
      <Footer />
    </div>
  );
};
