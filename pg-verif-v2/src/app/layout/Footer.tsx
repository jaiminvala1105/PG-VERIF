import React from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck } from 'lucide-react';

interface FooterLink {
  label: string;
  to?: string;
  href?: string;
}

interface FooterColumn {
  heading: string;
  links: FooterLink[];
}

const FOOTER_COLUMNS: FooterColumn[] = [
  {
    heading: 'Explore',
    links: [
      { label: 'Home', to: '/' },
      { label: 'Browse PGs', to: '/explore' },
      { label: 'PGs by City', to: '/pgs' },
      { label: 'Compare PGs', to: '/compare-pgs' },
      { label: 'Find Roommates', to: '/find-roommates' },
    ],
  },
  {
    heading: 'Popular Cities',
    links: [
      { label: 'PGs in Bangalore', to: '/pgs/bangalore' },
      { label: 'PGs in Pune', to: '/pgs/pune' },
      { label: 'PGs in Hyderabad', to: '/pgs/hyderabad' },
      { label: 'PGs in Delhi', to: '/pgs/delhi' },
    ],
  },
  {
    heading: 'Tenant Tools',
    links: [
      { label: 'Saved PGs', to: '/saved-pgs' },
      { label: 'Roommate Profile', to: '/my-roommate-profile' },
      { label: 'My Complaints', to: '/my-complaints' },
    ],
  },
  {
    heading: 'Owners & Access',
    links: [
      { label: 'Owner Portal', to: '/owner' },
      { label: 'Sign In', to: '/auth/login' },
      { label: 'Create Account', to: '/auth/sign-up' },
    ],
  },
  {
    heading: 'Legal & Support',
    links: [
      { label: 'Privacy Policy', to: '/privacy' },
      { label: 'Terms of Service', to: '/terms' },
      { label: 'jaiminvala1111@gmail.com', href: 'mailto:jaiminvala1111@gmail.com' },
    ],
  },
];

export const Footer: React.FC = () => {
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-[var(--color-rule)] bg-[var(--color-paper-raised)] text-[var(--color-ink-muted)]">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 gap-8 md:grid-cols-5 md:gap-0 md:divide-x md:divide-[var(--color-rule)]">
          {FOOTER_COLUMNS.map((col, idx) => (
            <div
              key={col.heading}
              className={idx === 0 ? 'md:pr-8' : 'md:px-8'}
            >
              <h2 className="text-xs font-semibold uppercase tracking-[0.1em] text-[var(--color-ink)]">
                {col.heading}
              </h2>
              <ul className="mt-4 space-y-1">
                {col.links.map((item) => (
                  <li key={item.label}>
                    {item.to ? (
                      <Link
                        to={item.to}
                        className="inline-flex min-h-11 items-center text-sm font-medium text-[var(--color-ink-muted)] transition-colors duration-150 hover:text-[var(--color-seal)] motion-reduce:transition-none"
                      >
                        {item.label}
                      </Link>
                    ) : (
                      <a
                        href={item.href}
                        className="inline-flex min-h-11 items-center break-all text-sm font-medium text-[var(--color-ink-muted)] transition-colors duration-150 hover:text-[var(--color-seal)] motion-reduce:transition-none"
                      >
                        {item.label}
                      </a>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-10 flex flex-col items-start justify-between gap-4 border-t border-[var(--color-rule)] pt-6 text-xs text-[var(--color-ink-muted)] sm:flex-row sm:items-center">
          <Link
            to="/"
            className="inline-flex items-center gap-2 font-semibold tracking-tight text-[var(--color-ink)]"
          >
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[var(--color-seal)] text-[var(--color-paper)]">
              <ShieldCheck className="h-4 w-4" aria-hidden="true" />
            </span>
            <span className="font-display">PG-VERIF</span>
          </Link>
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
            <Link to="/privacy" className="hover:text-[var(--color-seal)] hover:underline">
              Privacy
            </Link>
            <Link to="/terms" className="hover:text-[var(--color-seal)] hover:underline">
              Terms
            </Link>
            <a href="mailto:jaiminvala1111@gmail.com" className="hover:text-[var(--color-seal)] hover:underline">
              Support
            </a>
            <span>&copy; {year} PG-VERIF. All rights reserved.</span>
          </div>
        </div>
      </div>
    </footer>
  );
};
