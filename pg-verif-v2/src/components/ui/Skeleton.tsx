import React from 'react';

export interface SkeletonProps extends React.HTMLAttributes<HTMLDivElement> {
  className?: string;
}

export const Skeleton: React.FC<SkeletonProps> = ({
  className = '',
  ...props
}) => {
  return (
    <div
      role="status"
      className={`animate-pulse rounded-md bg-slate-200/80 ${className}`}
      {...props}
    >
      <span className="sr-only">Loading...</span>
    </div>
  );
};
