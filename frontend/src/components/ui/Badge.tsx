import React from 'react';

export interface BadgeProps {
  children: React.ReactNode;
  variant?: 'terracotta' | 'forest' | 'gold' | 'neutral' | 'turmeric' | 'indigo';
  size?: 'sm' | 'md';
  className?: string;
}

export const Badge: React.FC<BadgeProps> = ({
  children,
  variant = 'neutral',
  size = 'sm',
  className = '',
}) => {
  const variantStyles = {
    terracotta: 'bg-craft-primary-light text-craft-primary border-craft-primary/20',
    forest: 'bg-craft-secondary-light text-craft-secondary border-craft-secondary/20',
    gold: 'bg-craft-gold-light text-yellow-800 border-craft-gold/40',
    turmeric: 'bg-craft-turmeric-light text-amber-900 border-craft-turmeric/40',
    indigo: 'bg-craft-indigo-light text-craft-indigo border-craft-indigo/30',
    neutral: 'bg-craft-subtle text-craft-text-muted border-craft-border',
  };

  const sizeStyles = {
    sm: 'text-[11px] px-2 py-0.5',
    md: 'text-xs px-2.5 py-1',
  };

  return (
    <span
      className={`inline-flex items-center font-medium rounded-full border tracking-wide uppercase ${variantStyles[variant]} ${sizeStyles[size]} ${className}`}
    >
      {children}
    </span>
  );
};
