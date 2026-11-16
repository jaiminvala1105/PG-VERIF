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
      className={`inline-flex items-center justify-center rounded-full font-semibold transition-all cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 ${
        active
          ? 'bg-indigo-600 text-white shadow-xs hover:bg-indigo-700'
          : 'bg-white/90 text-slate-600 hover:bg-white hover:text-slate-900 border border-slate-200/80 backdrop-blur-xs shadow-xs'
      } ${buttonPaddings[size]} ${className}`}
    >
      <ArrowLeftRight className={iconSizes[size]} aria-hidden="true" />
      {showText && <span>{active ? 'Comparing' : 'Compare'}</span>}
    </button>
  );
};
