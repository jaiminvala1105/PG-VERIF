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

export const PGCard: React.FC<PGCardProps> = ({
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
      className={`group flex flex-col overflow-hidden rounded-2xl border bg-white shadow-xs transition-all cursor-pointer block text-left no-underline ${
        isSelected
          ? 'border-indigo-600 ring-2 ring-indigo-500/20 shadow-md'
          : 'border-slate-200 hover:border-slate-300 hover:shadow-md'
      }`}
    >
      <article className="flex flex-col h-full">
      {/* Image container */}
      <div className="relative aspect-16/10 w-full overflow-hidden bg-slate-100">
        <img
          src={displayImage}
          alt={pg.name}
          width={640}
          height={400}
          loading="lazy"
          decoding="async"
          className="img-framed h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
        />
        <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
          <Badge variant="secondary" size="sm" className="bg-white/90 backdrop-blur-xs font-semibold">
            {genderLabels[pg.gender] || pg.gender}
          </Badge>
          {pg.status === 'verified' && (
            <Badge variant="success" size="sm" className="bg-white/90 backdrop-blur-xs font-semibold">
              <ShieldCheck className="h-3 w-3 text-emerald-600" aria-hidden="true" />
              <span>Verified</span>
            </Badge>
          )}
        </div>
        <div className="absolute top-3 right-3 z-10 flex items-center gap-1.5">
          <CompareButton pgId={pg.id} size="sm" />
          <FavoriteButton pgId={pg.id} size="sm" />
        </div>

        {pg.ratings && pg.ratings.average > 0 && (
          <div className="absolute bottom-3 right-3 flex items-center gap-1 rounded-md bg-slate-900/85 px-2 py-1 text-xs font-bold text-white backdrop-blur-xs">
            <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" aria-hidden="true" />
            <span>{pg.ratings.average.toFixed(1)}</span>
            <span className="text-[10px] font-normal text-slate-300">
              ({pg.ratings.totalReviews})
            </span>
          </div>
        )}
      </div>

      {/* Content */}
      <div className="flex flex-1 flex-col p-4 sm:p-5">
        <div className="flex-1">
          <h3 className="text-base font-bold text-slate-900 group-hover:text-indigo-600 transition-colors line-clamp-1">
            {pg.name}
          </h3>
          <p className="mt-1 flex items-center gap-1 text-xs text-slate-500 line-clamp-1">
            <MapPin className="h-3.5 w-3.5 shrink-0 text-slate-400" aria-hidden="true" />
            <span>
              {pg.address ? `${pg.address}, ` : ''}
              {pg.city}
            </span>
          </p>

          {/* AC / Non-AC Badges */}
          <div className="mt-3 flex flex-wrap gap-1.5">
            {offersAc && (
              <Badge variant="default" size="sm">
                <Wind className="h-3 w-3 text-indigo-500" aria-hidden="true" />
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
                  className="rounded bg-slate-50 px-2 py-0.5 text-[11px] font-medium text-slate-600 border border-slate-100"
                >
                  {amenity}
                </span>
              ))}
              {pg.amenities.length > 3 && (
                <span className="rounded bg-slate-50 px-1.5 py-0.5 text-[11px] font-medium text-slate-400 border border-slate-100">
                  +{pg.amenities.length - 3} more
                </span>
              )}
            </div>
          )}
        </div>

        {/* Footer with Price & Action */}
        <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">
          <div>
            <span className="text-[11px] text-slate-500 font-medium">Starts from</span>
            <div className="flex items-baseline gap-1">
              <span className="text-lg font-bold text-slate-900">
                ₹{minPrice.toLocaleString('en-IN')}
              </span>
              <span className="text-xs text-slate-500 font-normal">/ month</span>
            </div>
          </div>
          <span className="text-xs font-semibold text-indigo-600 group-hover:text-indigo-700">
            View Details &rarr;
          </span>
        </div>
      </div>
    </article>
    </Link>
  );
};


