import React from 'react';

export interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: 'elevated' | 'outlined' | 'subtle';
}

export const Card: React.FC<CardProps> = ({
  children,
  variant = 'elevated',
  className = '',
  ...props
}) => {
  const variantStyles = {
    elevated: 'bg-white/90 backdrop-blur-xs border border-craft-border shadow-craft-sm hover:shadow-craft-md transition-shadow duration-200',
    outlined: 'bg-white/85 backdrop-blur-xs border border-craft-border',
    subtle: 'bg-craft-subtle/85 backdrop-blur-xs border border-craft-border/60',
  };

  return (
    <div className={`rounded-craft p-5 ${variantStyles[variant]} ${className}`} {...props}>
      {children}
    </div>
  );
};
