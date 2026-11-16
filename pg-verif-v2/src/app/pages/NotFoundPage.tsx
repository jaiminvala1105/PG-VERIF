import React from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/Button';

export const NotFoundPage: React.FC = () => {
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center px-4 text-center">
      <h2 className="text-5xl font-black text-slate-900">404</h2>
      <p className="mt-2 text-slate-600">The requested page could not be found.</p>
      <Link to="/" className="mt-6">
        <Button variant="outline">Return Home</Button>
      </Link>
    </div>
  );
};
