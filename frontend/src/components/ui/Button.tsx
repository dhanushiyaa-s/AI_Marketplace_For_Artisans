import React from 'react';

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'turmeric' | 'indigo';
  size?: 'sm' | 'md' | 'lg';
  isLoading?: boolean;
}

export const Button: React.FC<ButtonProps> = ({
  children,
  variant = 'primary',
  size = 'md',
  isLoading = false,
  className = '',
  disabled,
  ...props
}) => {
  const baseClasses = 'inline-flex items-center justify-center font-medium rounded-craft transition-all duration-150 focus-ring disabled:opacity-60 disabled:cursor-not-allowed select-none';

  const variantClasses = {
    primary: 'bg-craft-primary text-white hover:bg-craft-primary-hover shadow-craft-sm active:translate-y-px',
    secondary: 'bg-craft-secondary text-white hover:bg-craft-secondary-hover shadow-craft-sm active:translate-y-px',
    turmeric: 'bg-craft-turmeric text-amber-950 font-bold hover:bg-craft-turmeric-hover shadow-craft-sm active:translate-y-px',
    indigo: 'bg-craft-indigo text-white hover:bg-craft-indigo-hover shadow-craft-sm active:translate-y-px',
    outline: 'border border-craft-border bg-white text-craft-text hover:bg-craft-subtle hover:border-craft-gold active:translate-y-px',
    ghost: 'text-craft-text hover:bg-craft-subtle active:translate-y-px',
  };

  const sizeClasses = {
    sm: 'text-xs px-3 py-1.5 gap-1.5 min-h-[36px]',
    md: 'text-sm px-4 py-2.5 gap-2 min-h-[44px]',
    lg: 'text-base px-6 py-3 gap-2.5 min-h-[48px]',
  };

  return (
    <button
      className={`${baseClasses} ${variantClasses[variant]} ${sizeClasses[size]} ${className}`}
      disabled={disabled || isLoading}
      {...props}
    >
      {isLoading ? (
        <span className="flex items-center gap-2">
          <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
          </svg>
          <span>Loading...</span>
        </span>
      ) : (
        children
      )}
    </button>
  );
};
