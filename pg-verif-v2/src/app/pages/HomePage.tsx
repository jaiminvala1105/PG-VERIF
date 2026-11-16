import React from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/Button';
import { Sparkles, ArrowRight } from 'lucide-react';

export const HomePage: React.FC = () => {
  return (
    <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-3xl text-center">
        <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-indigo-100 bg-indigo-50/80 px-3 py-1 text-xs font-semibold text-indigo-700">
          <Sparkles className="h-3.5 w-3.5" />
          <span>TypeScript & React 19 Foundation</span>
        </div>
        <h1 className="text-4xl font-extrabold tracking-tight text-slate-950 sm:text-6xl">
          Verified PG Accommodations & Flatmates
        </h1>
        <p className="mt-6 text-lg leading-8 text-slate-600">
          Re-architected with clean architecture, strict TypeScript safety, modern Tailwind CSS v4, and decoupled domain services.
        </p>
        <div className="mt-8 flex items-center justify-center gap-4">
          <Link to="/explore">
            <Button size="lg" className="gap-2">
              Explore Platform
              <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
};
