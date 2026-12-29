import React, { useEffect, useMemo } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowRight, Building2, ChevronRight, MapPin } from 'lucide-react';
import {
  Badge,
  Button,
  EmptyState,
  ErrorState,
  PageHeader,
  Skeleton,
  StatCard,
} from '@/components/ui';
import { useVerifiedPGs } from '../usePGs';
import { PGCard } from './PGCard';
import {
  SEO_CATEGORIES,
  SEO_CITIES,
  buildCitySEOMetadata,
  computeCityMarketStats,
  filterPGsForCityCategory,
  resolveCategoryBySlug,
  resolveCityBySlug,
  slugifyCity,
} from '../citySeo';

const formatRent = (value: number | null): string =>
  value !== null ? `₹${value.toLocaleString('en-IN')}` : '—';

export const CityPGsPage: React.FC = () => {
  const { citySlug, categorySlug } = useParams<{
    citySlug?: string;
    categorySlug?: string;
  }>();

  const { data: allPGs = [], isLoading, isError, error, refetch } = useVerifiedPGs();

  const city = useMemo(() => resolveCityBySlug(citySlug), [citySlug]);
  const category = useMemo(() => resolveCategoryBySlug(categorySlug), [categorySlug]);

  const cityPGs = useMemo(() => {
    if (!city) return allPGs;
    return filterPGsForCityCategory(allPGs, city.slug, category);
  }, [allPGs, city, category]);

  const stats = useMemo(() => computeCityMarketStats(cityPGs), [cityPGs]);

  const seoMeta = useMemo(() => {
    if (!city) {
      return {
        title: 'Verified PGs by City | PG-VERIF',
        description:
          'Browse verified PG accommodations across Bangalore, Pune, Hyderabad, Delhi, Mumbai, and Chennai with live rent and complaint data.',
        canonicalPath: '/pgs',
        shouldIndex: true,
      };
    }
    return buildCitySEOMetadata(city, stats, category);
  }, [city, stats, category]);

  useEffect(() => {
    const prevTitle = document.title;
    document.title = seoMeta.title;

    let descTag = document.querySelector<HTMLMetaElement>('meta[name="description"]');
    const createdDesc = !descTag;
    if (!descTag) {
      descTag = document.createElement('meta');
      descTag.name = 'description';
      document.head.appendChild(descTag);
    }
    const prevDesc = descTag.content;
    descTag.content = seoMeta.description;

    let robotsTag = document.querySelector<HTMLMetaElement>('meta[name="robots"]');
    const createdRobots = !robotsTag;
    if (!robotsTag) {
      robotsTag = document.createElement('meta');
      robotsTag.name = 'robots';
      document.head.appendChild(robotsTag);
    }
    const prevRobots = robotsTag.content;
    robotsTag.content = seoMeta.shouldIndex ? 'index, follow' : 'noindex, follow';

    return () => {
      document.title = prevTitle;
      if (createdDesc) {
        descTag?.remove();
      } else if (descTag) {
        descTag.content = prevDesc;
      }
      if (createdRobots) {
        robotsTag?.remove();
      } else if (robotsTag) {
        robotsTag.content = prevRobots;
      }
    };
  }, [seoMeta]);

  const cityCounts = useMemo(() => {
    const counts = new Map<string, number>();
    for (const pg of allPGs) {
      const slug = slugifyCity(pg.city || '');
      if (slug) counts.set(slug, (counts.get(slug) ?? 0) + 1);
    }
    return counts;
  }, [allPGs]);

  if (isLoading) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 space-y-6">
        <Skeleton className="h-10 w-64 rounded-lg" />
        <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
          {[1, 2, 3, 4].map((i) => (
            <Skeleton key={i} className="h-24 rounded-lg" />
          ))}
        </div>
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-72 rounded-2xl" />
          ))}
        </div>
      </div>
    );
  }

  if (isError) {
    return (
      <ErrorState
        title="Couldn't load city listings"
        message={error instanceof Error ? error.message : 'Check your internet connection and try again.'}
        onRetry={() => refetch()}
      />
    );
  }

  // Hub Directory View (/pgs)
  if (!city) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 space-y-10">
        <PageHeader
          eyebrow="City directory"
          title="Verified PGs by city"
          subtitle="Explore verified PG accommodations, rent ranges, and live tenant complaint counts across Indian cities."
          actions={
            <Link to="/explore">
              <Button variant="outline" size="sm" className="gap-1.5">
                <span>All PGs &amp; Map</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Button>
            </Link>
          }
        />

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {SEO_CITIES.map((c) => {
            const count = cityCounts.get(c.slug) ?? 0;
            return (
              <div
                key={c.slug}
                className="flex flex-col justify-between rounded-xl border border-[var(--color-rule)] bg-[var(--color-paper-raised)] p-6"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-medium text-[var(--color-ink-muted)]">
                      {c.state}
                    </span>
                    <Badge variant={count > 0 ? 'success' : 'secondary'} size="sm">
                      {count} {count === 1 ? 'verified PG' : 'verified PGs'}
                    </Badge>
                  </div>
                  <h2 className="font-display mt-3 text-xl font-semibold text-[var(--color-ink)]">
                    <Link to={`/pgs/${c.slug}`} className="hover:text-[var(--color-seal)]">
                      PGs in {c.name}
                    </Link>
                  </h2>
                  <p className="mt-2 text-xs leading-relaxed text-[var(--color-ink-muted)]">
                    {c.summary}
                  </p>
                  <div className="mt-4 flex flex-wrap gap-1.5">
                    {SEO_CATEGORIES.map((cat) => (
                      <Link
                        key={cat.slug}
                        to={`/pgs/${c.slug}/${cat.slug}`}
                        className="rounded-full border border-[var(--color-rule)] bg-[var(--color-paper)] px-2.5 py-1 text-[11px] font-medium text-[var(--color-ink-muted)] hover:border-[var(--color-seal)] hover:text-[var(--color-seal)]"
                      >
                        {cat.label}
                      </Link>
                    ))}
                  </div>
                </div>
                <Link
                  to={`/pgs/${c.slug}`}
                  className="mt-5 inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--color-seal)] hover:underline"
                >
                  <span>View {c.name} PGs</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  // Invalid category slug fallback inside valid city
  const unknownCategory = Boolean(categorySlug && !category);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-8">
      {/* Breadcrumbs for internal linking & crawlability */}
      <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1.5 text-xs text-[var(--color-ink-muted)]">
        <Link to="/" className="hover:text-[var(--color-seal)]">
          Home
        </Link>
        <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
        <Link to="/pgs" className="hover:text-[var(--color-seal)]">
          Cities
        </Link>
        <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
        {category ? (
          <>
            <Link to={`/pgs/${city.slug}`} className="hover:text-[var(--color-seal)]">
              {city.name}
            </Link>
            <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
            <span className="font-medium text-[var(--color-ink)]">{category.label}</span>
          </>
        ) : (
          <span className="font-medium text-[var(--color-ink)]">{city.name}</span>
        )}
      </nav>

      <PageHeader
        eyebrow={`${city.state} · Verified listings`}
        title={category ? `${category.titlePrefix} in ${city.name}` : `Verified PGs in ${city.name}`}
        subtitle={category ? category.description : city.summary}
        actions={
          <Link to="/explore">
            <Button variant="outline" size="sm" className="gap-1.5">
              <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Open Map View</span>
            </Button>
          </Link>
        }
      />

      {/* Category spoke switcher */}
      <div className="flex flex-wrap items-center gap-2" aria-label="Category filters">
        <Link
          to={`/pgs/${city.slug}`}
          className={`inline-flex min-h-9 items-center rounded-full border px-3.5 text-xs font-medium transition-colors ${
            !category
              ? 'border-[var(--color-seal)] bg-[var(--color-seal-tint)] text-[var(--color-seal)]'
              : 'border-[var(--color-rule)] bg-[var(--color-paper-raised)] text-[var(--color-ink-muted)] hover:text-[var(--color-ink)]'
          }`}
        >
          All PGs
        </Link>
        {SEO_CATEGORIES.map((cat) => {
          const active = category?.slug === cat.slug;
          return (
            <Link
              key={cat.slug}
              to={`/pgs/${city.slug}/${cat.slug}`}
              className={`inline-flex min-h-9 items-center rounded-full border px-3.5 text-xs font-medium transition-colors ${
                active
                  ? 'border-[var(--color-seal)] bg-[var(--color-seal-tint)] text-[var(--color-seal)]'
                  : 'border-[var(--color-rule)] bg-[var(--color-paper-raised)] text-[var(--color-ink-muted)] hover:text-[var(--color-ink)]'
              }`}
            >
              {cat.label}
            </Link>
          );
        })}
      </div>

      {/* Proprietary Market Snapshot */}
      <section aria-label={`${city.name} PG market snapshot`} className="grid grid-cols-2 gap-4 md:grid-cols-4">
        <StatCard
          label="Verified PGs"
          value={stats.listingCount}
          footer={`${stats.acCount} with AC rooms`}
        />
        <StatCard
          label="Starting rent"
          value={formatRent(stats.minRent)}
          footer="Lowest monthly sharing tier"
        />
        <StatCard
          label="Median rent"
          value={formatRent(stats.medianRent)}
          footer={stats.maxRent ? `Up to ${formatRent(stats.maxRent)}/mo` : 'Based on live listings'}
        />
        <StatCard
          label="Zero-complaint PGs"
          value={stats.zeroComplaintCount}
          tone={stats.totalOpenComplaints > 0 ? 'warning' : 'default'}
          footer={`${stats.totalOpenComplaints} open complaints total`}
        />
      </section>

      {/* City-specific amenities & localities */}
      {(stats.topAmenities.length > 0 || city.popularAreas.length > 0) && (
        <section className="grid grid-cols-1 gap-6 rounded-xl border border-[var(--color-rule)] bg-[var(--color-paper-raised)] p-5 md:grid-cols-2">
          {stats.topAmenities.length > 0 && (
            <div>
              <h2 className="text-xs font-semibold text-[var(--color-ink)]">
                Common amenities in {city.name}
              </h2>
              <div className="mt-3 flex flex-wrap gap-2">
                {stats.topAmenities.map((item) => (
                  <Badge key={item.name} variant="secondary" size="sm">
                    {item.name} ({item.count})
                  </Badge>
                ))}
              </div>
            </div>
          )}
          {city.popularAreas.length > 0 && (
            <div>
              <h2 className="text-xs font-semibold text-[var(--color-ink)]">
                Popular localities
              </h2>
              <div className="mt-3 flex flex-wrap gap-2">
                {city.popularAreas.map((area) => (
                  <Badge key={area} variant="outline" size="sm">
                    {area}
                  </Badge>
                ))}
              </div>
            </div>
          )}
        </section>
      )}

      {/* Listings Grid or Empty State */}
      {unknownCategory ? (
        <EmptyState
          icon={<Building2 className="h-6 w-6 text-[var(--color-ink-muted)]" aria-hidden="true" />}
          title="Unknown PG category"
          description={`View all verified PGs in ${city.name} or choose a category above.`}
          action={
            <Link to={`/pgs/${city.slug}`}>
              <Button variant="primary" size="sm">
                View all in {city.name}
              </Button>
            </Link>
          }
        />
      ) : cityPGs.length === 0 ? (
        <EmptyState
          icon={<Building2 className="h-6 w-6 text-[var(--color-ink-muted)]" aria-hidden="true" />}
          title={`No verified ${category ? `${category.label.toLowerCase()}s` : 'PGs'} in ${city.name} yet`}
          description="Explore verified PGs in other cities or check back as new properties complete verification."
          action={
            <Link to="/explore">
              <Button variant="primary" size="sm">
                Browse all PGs
              </Button>
            </Link>
          }
        />
      ) : (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {cityPGs.map((pg) => (
            <PGCard key={pg.id} pg={pg} />
          ))}
        </div>
      )}

      {/* Lateral Hub-and-Spoke Cross-Links */}
      <section aria-label="Explore other cities" className="border-t border-[var(--color-rule)] pt-8">
        <h2 className="text-xs font-semibold text-[var(--color-ink-muted)]">
          Explore PGs in other cities
        </h2>
        <div className="mt-3 flex flex-wrap gap-2">
          {SEO_CITIES.filter((c) => c.slug !== city.slug).map((other) => (
            <Link
              key={other.slug}
              to={category ? `/pgs/${other.slug}/${category.slug}` : `/pgs/${other.slug}`}
              className="inline-flex min-h-9 items-center rounded-lg border border-[var(--color-rule)] bg-[var(--color-paper-raised)] px-3 py-1.5 text-xs font-medium text-[var(--color-ink)] hover:border-[var(--color-seal)] hover:text-[var(--color-seal)]"
            >
              {category ? `${category.titlePrefix} in ${other.name}` : `PGs in ${other.name}`}
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
};
