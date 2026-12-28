import React, { useState, useEffect } from 'react';

// Persist splashShown in module scope (memory) so route changes never re-trigger it
let splashAlreadyShown = false;

export const hasSplashBeenShown = () => splashAlreadyShown;
export const markSplashAsShown = () => {
  splashAlreadyShown = true;
};

interface SplashScreenProps {
  isReady: boolean;
  onFinish?: () => void;
}

export const SplashScreen: React.FC<SplashScreenProps> = ({ isReady, onFinish }) => {
  const [shouldRender, setShouldRender] = useState(!splashAlreadyShown);
  const [isFadingOut, setIsFadingOut] = useState(false);

  useEffect(() => {
    if (splashAlreadyShown) {
      setShouldRender(false);
      onFinish?.();
      return;
    }

    const startTime = Date.now();
    const MIN_TIME_MS = 1200;
    const MAX_TIME_MS = 6000;

    let timeoutId: ReturnType<typeof setTimeout>;
    let fallbackTimeoutId: ReturnType<typeof setTimeout>;

    const completeSplash = () => {
      setIsFadingOut(true);
      setTimeout(() => {
        splashAlreadyShown = true;
        setShouldRender(false);
        onFinish?.();
      }, 400); // 400ms fade transition
    };

    // If app becomes ready, ensure at least MIN_TIME_MS elapsed
    if (isReady) {
      const elapsed = Date.now() - startTime;
      const remaining = Math.max(0, MIN_TIME_MS - elapsed);
      timeoutId = setTimeout(completeSplash, remaining);
    }

    // Safety timeout: dismiss splash after 6 seconds even if backend hangs
    fallbackTimeoutId = setTimeout(() => {
      if (!splashAlreadyShown) {
        completeSplash();
      }
    }, MAX_TIME_MS);

    return () => {
      clearTimeout(timeoutId);
      clearTimeout(fallbackTimeoutId);
    };
  }, [isReady, onFinish]);

  if (!shouldRender) return null;

  return (
    <div
      role="status"
      aria-label="KalaKrit is loading"
      className={`fixed inset-0 z-[99999] flex flex-col items-center justify-center transition-opacity duration-400 ease-out pointer-events-none select-none ${
        isFadingOut ? 'opacity-0' : 'opacity-100'
      }`}
      style={{
        backgroundColor: '#FAF3E3',
        backgroundImage: "url('/brand/kalakrit-logo-bg.png')",
        backgroundPosition: 'center center',
        backgroundRepeat: 'no-repeat',
        backgroundSize: 'contain',
      }}
    >
      {/* Bottom Terracotta Progress Bar matching inline splash */}
      <div className="fixed bottom-0 left-0 right-0 h-[3px] bg-[#B5532B]/15 overflow-hidden">
        <div
          className="h-full w-full bg-[#B5532B]"
          style={{
            animation: 'kkSplashLoading 2.2s cubic-bezier(0.4, 0, 0.2, 1) infinite',
            transformOrigin: 'left center',
          }}
        />
      </div>
    </div>
  );
};
