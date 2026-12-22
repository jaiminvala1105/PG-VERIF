import React from 'react';
import { Outlet } from 'react-router-dom';
import { CompareFloatingBar } from '@/features/pgs/components/CompareFloatingBar';
import { Navbar } from './Navbar';
import { Footer } from './Footer';

export const RootLayout: React.FC = () => {
  return (
    <div className="flex min-h-screen flex-col bg-slate-50">
      <Navbar />
      <main className="flex-1">
        <Outlet />
      </main>
      <CompareFloatingBar />
      <Footer />
    </div>
  );
};
