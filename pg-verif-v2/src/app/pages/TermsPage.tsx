import React from 'react';
import { Link } from 'react-router-dom';

export const TermsPage: React.FC = () => {
  return (
    <article className="mx-auto max-w-3xl px-4 py-12 sm:px-6 lg:px-8">
      <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[var(--color-seal)]">
        Legal
      </p>
      <h1 className="font-display mt-2 text-balance text-3xl font-semibold tracking-tight text-[var(--color-ink)] sm:text-4xl">
        Terms of Service
      </h1>
      <p className="mt-2 text-xs text-[var(--color-ink-muted)]">
        Effective date: December 2026
      </p>

      <div className="mt-8 space-y-6 border-t border-[var(--color-rule)] pt-8 text-pretty text-sm leading-7 text-[var(--color-ink-muted)]">
        <section>
          <h2 className="text-base font-semibold text-[var(--color-ink)]">1. Platform Purpose</h2>
          <p className="mt-2">
            PG-VERIF provides a directory for discovering inspected PG accommodations, comparing room pricing, matching with potential flatmates, and logging property complaints.
          </p>
        </section>

        <section>
          <h2 className="text-base font-semibold text-[var(--color-ink)]">2. Accounts &amp; Listings</h2>
          <p className="mt-2">
            You are responsible for keeping your account credentials secure and providing accurate information. Property listings submitted by owners enter a pending review state and must pass administrative moderation before appearing as verified.
          </p>
        </section>

        <section>
          <h2 className="text-base font-semibold text-[var(--color-ink)]">3. Acceptable Use</h2>
          <p className="mt-2">
            Do not submit false reviews, fabricated complaints, misleading property details, or unauthorized files. Accounts violating these terms may be restricted or removed.
          </p>
        </section>

        <section>
          <h2 className="text-base font-semibold text-[var(--color-ink)]">4. Support</h2>
          <p className="mt-2">
            For questions about these terms or platform listings, contact{' '}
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
        <Link to="/privacy" className="font-semibold text-[var(--color-seal)] hover:underline">
          Read Privacy Policy
        </Link>
      </div>
    </article>
  );
};
