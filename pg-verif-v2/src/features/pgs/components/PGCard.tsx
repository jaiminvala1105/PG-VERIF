import React from 'react';
import { Link } from 'react-router-dom';
import { MapPin, Star, ShieldCheck, Wind } from 'lucide-react';
import { Badge } from '@/components/ui';
import type { PG, PGGender } from '../types';
import { getEffectiveMinPrice, hasAcOption, hasNonAcOption } from '../pgFilters';
import { FavoriteButton } from './FavoriteButton';
import { CompareButton } from './CompareButton';



export interface PGCardProps {
  pg: PG;
  isSelected?: boolean;
  onMouseEnter?: () => void;
  onMouseLeave?: () => void;
  onClick?: () => void;
}

export const PGCard: React.FC<PGCardProps> = React.memo(({
  pg,
  isSelected = false,
  onMouseEnter,
  onMouseLeave,
  onClick,
}) => {
  const minPrice = getEffectiveMinPrice(pg);
  const offersAc = hasAcOption(pg.pricing);
  const offersNonAc = hasNonAcOption(pg.pricing);
  const defaultImage =
    'https://images.unsplash.com/photo-1555854877-bab0e564b8d5?auto=format&fit=crop&w=600&q=80';
  const displayImage = pg.images && pg.images.length > 0 ? pg.images[0] : defaultImage;

  const genderLabels: Record<PGGender, string> = {
    male: 'Boys PG',
    female: 'Girls PG',
    unisex: 'Unisex PG',
  };

  return (
    <Link
      to={`/explore/${pg.id}`}
      id={`pg-card-${pg.id}`}
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
      onFocus={onMouseEnter}
      onBlur={onMouseLeave}
      onClick={onClick}
      className={`card-vis group flex flex-col overflow-hidden rounded-2xl border bg-[var(--color-paper-raised)] shadow-[var(--shadow-subtle)] transition-[border-color,box-shadow,transform] duration-200 ease-[cubic-bezier(0.25,1,0.5,1)] active:scale-[0.99] motion-reduce:transition-none motion-reduce:active:scale-100 cursor-pointer block text-left no-underline ${
        isSelected
          ? 'border-[var(--color-seal)] ring-2 ring-[var(--color-seal)]/15 shadow-[var(--shadow-card)]'
          : 'border-[var(--color-rule)] hover:border-[var(--color-rule-strong)] hover:shadow-[var(--shadow-card)]'
      }`}
    >
      <article className="flex flex-col h-full">
      {/* Image container */}
      <div className="relative aspect-16/10 w-full overflow-hidden bg-[var(--color-paper-sunken)]">
        <img
          src={displayImage}
          alt={pg.name}
          width={640}
          height={400}
          loading="lazy"
          decoding="async"
          onError={(e) => {
            const target = e.currentTarget;
            if (target.src !== defaultImage) {
              target.src = defaultImage;
            }
          }}
          className="img-framed h-full w-full object-cover transition-transform duration-300 ease-[cubic-bezier(0.25,1,0.5,1)] group-hover:scale-105 motion-reduce:transition-none motion-reduce:group-hover:scale-100"
        />
        <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
          <Badge variant="secondary" size="sm" className="bg-[var(--color-paper-raised)]/92 backdrop-blur-xs font-semibold">
            {genderLabels[pg.gender] || pg.gender}
          </Badge>
          {pg.status === 'verified' && (
            <Badge variant="success" size="sm" className="bg-[var(--color-paper-raised)]/92 backdrop-blur-xs font-semibold">
              <ShieldCheck className="h-3 w-3 text-[var(--color-moss)]" aria-hidden="true" />
              <span>Verified</span>
            </Badge>
          )}
        </div>
        <div className="absolute top-3 right-3 z-10 flex items-center gap-1.5">
          <CompareButton pgId={pg.id} size="sm" />
          <FavoriteButton pgId={pg.id} size="sm" />
        </div>

        {pg.ratings && pg.ratings.average > 0 && (
          <div className="absolute bottom-3 right-3 flex items-center gap-1 rounded-md bg-[var(--color-ink)]/90 px-2 py-1 text-xs font-bold text-[var(--color-paper)] backdrop-blur-xs">
            <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" aria-hidden="true" />
            <span>{pg.ratings.average.toFixed(1)}</span>
            <span className="text-[10px] font-normal text-stone-300">
              ({pg.ratings.totalReviews})
            </span>
          </div>
        )}
      </div>

      {/* Content */}
      <div className="flex flex-1 flex-col p-4 sm:p-5">
        <div className="flex-1">
          <h3 className="text-base font-semibold text-[var(--color-ink)] group-hover:text-[var(--color-seal)] transition-colors break-words line-clamp-1">
            {pg.name}
          </h3>
          <p className="mt-1 flex items-center gap-1 text-xs text-[var(--color-ink-muted)] line-clamp-1">
            <MapPin className="h-3.5 w-3.5 shrink-0 text-[var(--color-ink-muted)]" aria-hidden="true" />
            <span>
              {pg.address ? `${pg.address}, ` : ''}
              {pg.city}
            </span>
          </p>

          {/* AC / Non-AC Badges */}
          <div className="mt-3 flex flex-wrap gap-1.5">
            {offersAc && (
              <Badge variant="default" size="sm">
                <Wind className="h-3 w-3 text-[var(--color-seal)]" aria-hidden="true" />
                AC Available
              </Badge>
            )}
            {offersNonAc && (
              <Badge variant="secondary" size="sm">
                Non-AC
              </Badge>
            )}
          </div>

          {/* Amenities snippet */}
          {pg.amenities && pg.amenities.length > 0 && (
            <div className="mt-3 flex flex-wrap gap-1">
              {pg.amenities.slice(0, 3).map((amenity: string) => (
                <span
                  key={amenity}
                  className="rounded bg-[var(--color-paper-sunken)] px-2 py-0.5 text-[11px] font-medium text-[var(--color-ink-muted)] border border-[var(--color-rule)]"
                >
                  {amenity}
                </span>
              ))}
              {pg.amenities.length > 3 && (
                <span className="rounded bg-[var(--color-paper-sunken)] px-1.5 py-0.5 text-[11px] font-medium text-[var(--color-ink-muted)] border border-[var(--color-rule)]">
                  +{pg.amenities.length - 3} more
                </span>
              )}
            </div>
          )}
        </div>

        {/* Footer with Price & Action */}
        <div className="mt-4 flex items-center justify-between border-t border-[var(--color-rule)] pt-3">
          <div>
            <span className="text-[11px] text-[var(--color-ink-muted)] font-medium">Starts from</span>
            <div className="flex items-baseline gap-1">
              <span className="text-lg font-semibold tabular-nums text-[var(--color-ink)]">
                ₹{minPrice.toLocaleString('en-IN')}
              </span>
              <span className="text-xs text-[var(--color-ink-muted)] font-normal">/ month</span>
            </div>
          </div>
          <span className="text-xs font-semibold text-[var(--color-seal)] group-hover:text-[var(--color-seal-hover)]">
            View Details &rarr;
          </span>
        </div>
      </div>
    </article>
    </Link>
  );
});

PGCard.displayName = 'PGCard';


