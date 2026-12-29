import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Heart } from 'lucide-react';
import { useAuth } from '@/features/auth';
import { addFavoritePG, removeFavoritePG } from '../favoritesService';

export interface FavoriteButtonProps {
  pgId: string;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
  showText?: boolean;
}

export const FavoriteButton: React.FC<FavoriteButtonProps> = ({
  pgId,
  size = 'md',
  className = '',
  showText = false,
}) => {
  const { user, profile, isAuthenticated, setProfile } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [isMutating, setIsMutating] = useState(false);

  const isFavorite = Boolean(profile?.savedItems?.includes(pgId));

  const handleToggle = async (e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    e.stopPropagation();

    if (!isAuthenticated || !user) {
      navigate('/auth/login', { state: { from: location } });
      return;
    }

    if (isMutating) return;

    // Snapshot current state for rollback
    const previousSavedItems = profile?.savedItems || [];
    const willBeFavorite = !isFavorite;

    // Optimistic local state update
    setProfile((prev) => {
      if (!prev) return null;
      const nextSaved = willBeFavorite
        ? [...(prev.savedItems || []), pgId]
        : (prev.savedItems || []).filter((id) => id !== pgId);
      return {
        ...prev,
        savedItems: nextSaved,
      };
    });

    setIsMutating(true);
    try {
      if (willBeFavorite) {
        await addFavoritePG(user.uid, pgId);
      } else {
        await removeFavoritePG(user.uid, pgId);
      }
    } catch (error) {
      console.error('Failed to update favorite status:', error);
      // Revert on error
      setProfile((prev) => {
        if (!prev) return null;
        return {
          ...prev,
          savedItems: previousSavedItems,
        };
      });
    } finally {
      setIsMutating(false);
    }
  };

  const iconSizes = {
    sm: 'h-3.5 w-3.5',
    md: 'h-4 w-4',
    lg: 'h-5 w-5',
  };

  const buttonPaddings = {
    sm: showText ? 'px-2 py-1 gap-1 text-[11px]' : 'p-1.5',
    md: showText ? 'px-3 py-1.5 gap-1.5 text-xs' : 'p-2',
    lg: showText ? 'px-4 py-2 gap-2 text-sm' : 'p-2.5',
  };

  return (
    <button
      type="button"
      onClick={handleToggle}
      disabled={isMutating}
      aria-busy={isMutating}
      aria-label={isFavorite ? 'Remove from saved accommodations' : 'Save accommodation to favorites'}
      aria-pressed={isFavorite}
      className={`group inline-flex items-center justify-center rounded-full font-semibold transition-all duration-150 active:scale-95 motion-reduce:active:scale-100 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-seal)] ${
        isFavorite
          ? 'bg-[var(--color-crimson-tint)] text-[var(--color-crimson)] hover:bg-rose-100 border border-[var(--color-crimson)]/25 shadow-xs'
          : 'bg-[var(--color-paper-raised)]/92 text-[var(--color-ink-muted)] hover:bg-[var(--color-paper-raised)] hover:text-[var(--color-ink)] border border-[var(--color-rule)] backdrop-blur-xs shadow-xs'
      } ${buttonPaddings[size]} ${className}`}
    >
      <Heart
        className={`${iconSizes[size]} transition-transform duration-200 ease-[cubic-bezier(0.25,1,0.5,1)] ${
          isFavorite
            ? 'animate-heart-pop fill-[var(--color-crimson)] text-[var(--color-crimson)]'
            : 'text-[var(--color-ink-muted)] group-hover:scale-110 group-hover:text-[var(--color-crimson)]'
        }`}
        aria-hidden="true"
      />
      {showText && <span>{isFavorite ? 'Saved' : 'Save'}</span>}
    </button>
  );
};
