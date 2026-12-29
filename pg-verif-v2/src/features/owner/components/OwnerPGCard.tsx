import React from 'react';
import { Link } from 'react-router-dom';
import {
  MapPin,
  Phone,
  Mail,
  Edit,
  ExternalLink,
  Utensils,
  CheckCircle2,
} from 'lucide-react';
import { Badge, Button } from '@/components/ui';
import type { PG, PGStatus } from '@/features/pgs/types';

interface OwnerPGCardProps {
  pg: PG;
  onEdit: (pg: PG) => void;
}

export const OwnerPGCard: React.FC<OwnerPGCardProps> = ({ pg, onEdit }) => {
  const renderStatusBadge = (status: PGStatus) => {
    switch (status) {
      case 'verified':
        return (
          <Badge variant="success" size="sm" dot>
            Verified
          </Badge>
        );
      case 'rejected':
        return (
          <Badge variant="danger" size="sm" dot>
            Rejected
          </Badge>
        );
      case 'pending':
      default:
        return (
          <Badge variant="warning" size="sm" dot>
            Pending Verification
          </Badge>
        );
    }
  };

  const genderLabel =
    pg.gender === 'male' ? 'Boys PG' : pg.gender === 'female' ? 'Girls PG' : 'Unisex / Co-ed';

  return (
    <div className="flex flex-col justify-between overflow-hidden rounded-lg border border-slate-200 bg-[var(--color-paper-raised)] transition-colors duration-150 hover:border-slate-300">
      <div>
        {/* Card Header Image / Cover */}
        <div className="relative h-44 w-full bg-slate-100 overflow-hidden">
          <img
            src={pg.images?.[0] || 'https://images.unsplash.com/photo-1555854877-bab0e564b8d5?auto=format&fit=crop&w=1200&q=80'}
            alt={pg.name}
            width={640}
            height={176}
            loading="lazy"
            decoding="async"
            className="img-framed h-full w-full object-cover"
          />
          <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
            {renderStatusBadge(pg.status)}
            <span className="rounded-full bg-slate-900/80 backdrop-blur-xs px-2.5 py-0.5 text-[11px] font-semibold text-white">
              {genderLabel}
            </span>
          </div>

          <div className="absolute bottom-3 right-3 rounded-lg bg-white/95 backdrop-blur-xs px-3 py-1 shadow-xs">
            <span className="text-xs text-slate-500">Starts at</span>{' '}
            <span className="text-sm font-extrabold text-indigo-600">
              ₹{pg.minPrice.toLocaleString('en-IN')}
            </span>
            <span className="text-[11px] text-slate-400">/mo</span>
          </div>
        </div>

        {/* Card Body */}
        <div className="p-5 space-y-4">
          <div>
            <div className="flex items-start justify-between gap-2">
              <h3 className="text-base font-bold text-slate-900 line-clamp-1">
                {pg.name}
              </h3>
            </div>
            <p className="mt-1 flex items-center gap-1.5 text-xs text-slate-500">
              <MapPin className="h-3.5 w-3.5 shrink-0 text-slate-400" />
              <span className="line-clamp-1">{pg.address}, {pg.city}</span>
            </p>
          </div>

          {/* Pricing & Terms Summary */}
          <div className="grid grid-cols-2 gap-2 rounded-xl bg-slate-50 p-3 text-xs border border-slate-100">
            <div>
              <span className="text-[11px] text-slate-400 block">Security Deposit</span>
              <span className="font-semibold text-slate-800">
                ₹{pg.deposit.toLocaleString('en-IN')}
              </span>
            </div>
            <div>
              <span className="text-[11px] text-slate-400 block">Notice Period</span>
              <span className="font-semibold text-slate-800">
                {pg.noticePeriod || '30 Days'}
              </span>
            </div>
          </div>

          {/* Key Amenities & Food info */}
          <div className="space-y-1.5 text-xs text-slate-600">
            <div className="flex items-center gap-2">
              <Utensils className="h-3.5 w-3.5 text-slate-400 shrink-0" />
              <span>
                Food:{' '}
                {pg.food?.available ? (
                  <span className="font-semibold text-emerald-700 capitalize">
                    {pg.food.type || 'Available'}
                  </span>
                ) : (
                  <span className="text-slate-400">Self cooking / not provided</span>
                )}
              </span>
            </div>

            <div className="flex items-center gap-2">
              <CheckCircle2 className="h-3.5 w-3.5 text-slate-400 shrink-0" />
              <span>
                Amenities:{' '}
                <span className="font-medium text-slate-700">
                  {pg.amenities?.length || 0} features included
                </span>
              </span>
            </div>
          </div>

          {/* Contact Details */}
          <div className="pt-2 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500">
            <span className="flex items-center gap-1">
              <Phone className="h-3 w-3 text-slate-400" />
              <span>{pg.contactPhone}</span>
            </span>
            <span className="flex items-center gap-1">
              <Mail className="h-3 w-3 text-slate-400" />
              <span className="truncate max-w-[130px]">{pg.contactEmail}</span>
            </span>
          </div>
        </div>
      </div>

      {/* Card Actions */}
      <div className="p-5 pt-0 border-t border-slate-100 mt-4 flex items-center justify-between gap-2">
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => onEdit(pg)}
          className="flex-1 gap-1.5 text-xs"
        >
          <Edit className="h-3.5 w-3.5" />
          <span>Edit Property</span>
        </Button>

        {pg.status === 'verified' && (
          <Link to={`/explore/${pg.id}`} target="_blank" rel="noopener noreferrer">
            <Button variant="ghost" size="sm" className="gap-1 text-xs text-indigo-600">
              <ExternalLink className="h-3.5 w-3.5" />
              <span>Public Page</span>
            </Button>
          </Link>
        )}
      </div>
    </div>
  );
};
