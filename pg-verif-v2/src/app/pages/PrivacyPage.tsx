import React from 'react';
import { Link } from 'react-router-dom';

export const PrivacyPage: React.FC = () => {
  return (
    <article className="mx-auto max-w-3xl px-4 py-12 sm:px-6 lg:px-8">
      <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[var(--color-seal)]">
        Legal
      </p>
      <h1 className="font-display mt-2 text-balance text-3xl font-semibold tracking-tight text-[var(--color-ink)] sm:text-4xl">
        Privacy Policy
      </h1>
      <p className="mt-2 text-xs text-[var(--color-ink-muted)]">
        Effective date: December 2026
      </p>

      <div className="mt-8 space-y-6 border-t border-[var(--color-rule)] pt-8 text-pretty text-sm leading-7 text-[var(--color-ink-muted)]">
        <section>
          <h2 className="text-base font-semibold text-[var(--color-ink)]">1. Information We Collect</h2>
          <p className="mt-2">
            When you create an account on PG-VERIF, we store your name, email address, and account role via Firebase Authentication and Cloud Firestore. If you publish a roommate profile, submit a complaint, schedule a property visit, or list a PG, we store the details and images you submit to provide those features.
          </p>
        </section>

        <section>
          <h2 className="text-base font-semibold text-[var(--color-ink)]">2. Local Browser Storage</h2>
          <p className="mt-2">
            PG-VERIF stores your selected accommodation comparison IDs (<code className="text-xs text-[var(--color-ink)]">pg_compare_ids</code>) in browser <code className="text-xs text-[var(--color-ink)]">localStorage</code> so your comparison shortlist persists across tabs and reloads.
          </p>
        </section>

        <section>
          <h2 className="text-base font-semibold text-[var(--color-ink)]">3. How We Use Information</h2>
          <p className="mt-2">
            Your data is used to display verified PG listings, match roommate preferences, route property visit requests to the respective property owner, and track maintenance or lease complaints through resolution.
          </p>
        </section>

        <section>
          <h2 className="text-base font-semibold text-[var(--color-ink)]">4. Contact &amp; Data Requests</h2>
          <p className="mt-2">
            To request access, correction, or deletion of your account data, email{' '}
            <a
              href="mailto:jaiminvala1111@gmail.com"
              className="font-semibold text-[var(--color-seal)] underline-offset-4 hover:underline"
            >
              jaiminvala1111@gmail.com
            </a>
            .
          </p>
        </section>
      </div>

      <div className="mt-10 border-t border-[var(--color-rule)] pt-6 text-xs">
        <Link to="/terms" className="font-semibold text-[var(--color-seal)] hover:underline">
          Read Terms of Service
        </Link>
      </div>
    </article>
  );
};
