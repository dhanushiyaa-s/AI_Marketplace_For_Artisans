import React, { useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import type { User } from '../../services/api';
import type { TranslationDictionary } from '../../translations/i18n';

export interface RoleTransitionProps {
  user: User | null;
  mode: 'login' | 'logout';
  t: TranslationDictionary;
  onComplete: () => void;
}

export const RoleTransition: React.FC<RoleTransitionProps> = ({
  user,
  mode,
  t,
  onComplete,
}) => {
  // Check user prefers-reduced-motion
  const prefersReducedMotion =
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const duration = mode === 'logout' ? 1.2 : 2.2;

  const handleSkip = useCallback(() => {
    onComplete();
  }, [onComplete]);

  // Handle keyboard escape or enter to skip
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' || e.key === 'Enter') {
        handleSkip();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleSkip]);

  // Automatic navigation timeout
  useEffect(() => {
    const timer = setTimeout(() => {
      onComplete();
    }, duration * 1000);
    return () => clearTimeout(timer);
  }, [duration, onComplete]);

  // Build role greeting string safely from i18n
  const getGreeting = () => {
    if (mode === 'logout') {
      return t.auth.logoutMessage;
    }
    const name = user?.fullName || 'Artisan';
    if (user?.role === 'ADMIN') {
      return t.auth.welcomeAdmin;
    }
    if (user?.role === 'ARTISAN') {
      return t.auth.welcomeArtisan.replace('{{name}}', name);
    }
    return t.auth.welcomeCustomer.replace('{{name}}', name);
  };

  const getRoleBadge = () => {
    if (mode === 'logout') return null;
    if (user?.role === 'ADMIN') return t.nav.admin;
    if (user?.role === 'ARTISAN') return t.auth.artisanRole;
    return t.auth.customerRole;
  };

  return (
    <AnimatePresence>
      <motion.div
        role="dialog"
        aria-modal="true"
        aria-label="Welcome to KalaKrit"
        onClick={handleSkip}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: prefersReducedMotion ? 0.3 : 0.4 }}
        className="fixed inset-0 z-[100000] flex flex-col items-center justify-center cursor-pointer select-none"
        style={{
          backgroundColor: '#FAF3E3',
          backgroundImage: "url('/brand/kalakrit-logo-bg.png')",
          backgroundPosition: 'center center',
          backgroundRepeat: 'no-repeat',
          backgroundSize: 'cover',
        }}
      >
        {/* Soft radial overlay to ensure central focus & high readability */}
        <div className="absolute inset-0 bg-[#FAF3E3]/85 backdrop-blur-[2px] pointer-events-none" />

        <div className="relative z-10 flex flex-col items-center text-center px-6 max-w-lg mx-auto">
          {/* Logo Emblem */}
          <motion.div
            initial={prefersReducedMotion ? { opacity: 0 } : { scale: 0.82, opacity: 0 }}
            animate={prefersReducedMotion ? { opacity: 1 } : { scale: 1, opacity: 1 }}
            transition={{
              duration: prefersReducedMotion ? 0.5 : 0.8,
              delay: prefersReducedMotion ? 0 : 0.2,
              ease: [0.16, 1, 0.3, 1],
            }}
            className="relative"
          >
            <div className="absolute inset-0 bg-[#B5532B]/20 rounded-full blur-2xl transform scale-110" />
            <img
              src="/brand/kalakrit-logo.png"
              alt="KalaKrit"
              className="relative w-48 sm:w-56 h-auto drop-shadow-md mx-auto"
            />
          </motion.div>

          {/* Role-aware greeting & status */}
          <motion.div
            initial={{ opacity: 0, y: prefersReducedMotion ? 0 : 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              duration: prefersReducedMotion ? 0.4 : 0.7,
              delay: prefersReducedMotion ? 0.2 : 0.8,
              ease: 'easeOut',
            }}
            className="mt-6 space-y-3"
          >
            {getRoleBadge() && (
              <span className="inline-block px-3.5 py-1 text-xs font-semibold tracking-wider uppercase rounded-full bg-[#B5532B]/10 text-[#B5532B] border border-[#B5532B]/20">
                {getRoleBadge()}
              </span>
            )}
            <h2 className="font-serif text-xl sm:text-2xl font-bold text-craft-text tracking-tight leading-snug">
              {getGreeting()}
            </h2>
            <p className="text-xs text-craft-text-muted">
              {mode === 'logout'
                ? t.brand.tagline
                : t.brand.subtagline}
            </p>
          </motion.div>

          {/* Skip cue */}
          <motion.span
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.6 }}
            transition={{ delay: 1.2, duration: 0.5 }}
            className="mt-10 text-[11px] tracking-wide text-craft-text-muted"
          >
            Click anywhere or press Esc to continue
          </motion.span>
        </div>

        {/* Terracotta loading bar at bottom */}
        <div className="absolute bottom-0 left-0 right-0 h-1 bg-[#B5532B]/15 overflow-hidden">
          <motion.div
            className="h-full bg-[#B5532B]"
            initial={{ width: '0%' }}
            animate={{ width: '100%' }}
            transition={{ duration, ease: 'easeInOut' }}
          />
        </div>
      </motion.div>
    </AnimatePresence>
  );
};

