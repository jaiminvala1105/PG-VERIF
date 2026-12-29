import React from 'react';
import { ArrowLeftRight } from 'lucide-react';
import { usePGComparison } from '../usePGComparison';

export interface CompareButtonProps {
  pgId: string;
  size?: 'sm' | 'md';
  className?: string;
  showText?: boolean;
}

export const CompareButton: React.FC<CompareButtonProps> = ({
  pgId,
  size = 'md',
  className = '',
  showText = false,
}) => {
  const { isComparing, togglePGCompare } = usePGComparison();
  const active = isComparing(pgId);

  const handleClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    e.stopPropagation();
    togglePGCompare(pgId);
  };

  const iconSizes = {
    sm: 'h-3.5 w-3.5',
    md: 'h-4 w-4',
  };

  const buttonPaddings = {
    sm: showText ? 'px-2 py-1 gap-1 text-[11px]' : 'p-1.5',
    md: showText ? 'px-3 py-1.5 gap-1.5 text-xs' : 'p-2',
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      aria-label={active ? 'Remove from comparison' : 'Add to property comparison'}
      aria-pressed={active}
      className={`group inline-flex items-center justify-center rounded-full font-semibold transition-all duration-150 active:scale-95 motion-reduce:active:scale-100 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-seal)] ${
        active
          ? 'bg-[var(--color-seal)] text-[var(--color-paper)] shadow-xs hover:bg-[var(--color-seal-hover)]'
          : 'bg-[var(--color-paper-raised)]/92 text-[var(--color-ink-muted)] hover:bg-[var(--color-paper-raised)] hover:text-[var(--color-ink)] border border-[var(--color-rule)] backdrop-blur-xs shadow-xs'
      } ${buttonPaddings[size]} ${className}`}
    >
      <ArrowLeftRight
        className={`${iconSizes[size]} transition-transform duration-200 ease-[cubic-bezier(0.25,1,0.5,1)] ${
          active ? 'rotate-180' : 'group-hover:scale-110'
        } motion-reduce:transform-none`}
        aria-hidden="true"
      />
      {showText && <span>{active ? 'Comparing' : 'Compare'}</span>}
    </button>
  );
};
