import React from 'react';
import bgImage from './KalaKrit-background.png';

interface BrandBackgroundProps {
  opacity?: number;
  className?: string;
  size?: 'cover' | 'contain' | string;
}

export const BrandBackground: React.FC<BrandBackgroundProps> = ({
  opacity,
  className = '',
  size = 'cover',
}) => {
  const effectiveOpacity = opacity !== undefined ? opacity : 'var(--brand-watermark-opacity, 0.10)';

  return (
    <div
      aria-hidden="true"
      className={`fixed inset-0 pointer-events-none select-none z-[-1] transition-opacity duration-300 ${className}`}
      style={{
        opacity: effectiveOpacity,
        backgroundImage: `url(${bgImage})`,
        backgroundPosition: 'center center',
        backgroundRepeat: 'no-repeat',
        backgroundSize: size,
      }}
    />
  );
};

