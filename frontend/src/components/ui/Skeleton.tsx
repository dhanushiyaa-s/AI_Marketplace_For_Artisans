import React from 'react';

export interface SkeletonProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: 'rectangular' | 'circular' | 'text';
  width?: string | number;
  height?: string | number;
}

export const Skeleton: React.FC<SkeletonProps> = ({
  variant = 'rectangular',
  width,
  height,
  className = '',
  style,
  ...props
}) => {
  const variantClasses = {
    rectangular: 'rounded-craft',
    circular: 'rounded-full',
    text: 'rounded h-4 my-1',
  };

  return (
    <div
      className={`animate-pulse bg-craft-border/60 ${variantClasses[variant]} ${className}`}
      style={{
        width,
        height,
        ...style,
      }}
      aria-hidden="true"
      {...props}
    />
  );
};

export const ProductCardSkeleton: React.FC = () => {
  return (
    <div className="bg-white rounded-craft border border-craft-border shadow-craft-sm p-3.5 space-y-3">
      <Skeleton className="aspect-[4/3] w-full rounded-craft" />
      <div className="space-y-1.5 pt-1">
        <Skeleton variant="text" className="w-1/3 h-3" />
        <Skeleton variant="text" className="w-4/5 h-4" />
      </div>
      <div className="flex items-center justify-between pt-2 border-t border-craft-border/60">
        <Skeleton variant="text" className="w-1/4 h-5" />
        <Skeleton className="w-20 h-8 rounded-craft" />
      </div>
    </div>
  );
};
