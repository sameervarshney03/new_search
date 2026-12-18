'use client';

import React, { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import PatternWaves from '@/components/backgrounds/PatternWaves';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { useTheme } from '@/components/providers/ThemeProvider';

function subscribeEmpty() {
  return () => {};
}

function getWebGL2Support(): boolean {
  if (typeof document === 'undefined') return false;
  try {
    const canvas = document.createElement('canvas');
    return Boolean(canvas.getContext('webgl2'));
  } catch {
    return false;
  }
}

export function HeroPatternWaves() {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const reducedMotion = useReducedMotion();
  const { resolvedTheme } = useTheme();
  const [inView, setInView] = useState(true);
  const webglReady = useSyncExternalStore(subscribeEmpty, getWebGL2Support, () => false);

  useEffect(() => {
    const el = wrapperRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;

    const io = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry) {
          setInView(entry.isIntersecting);
        }
      },
      { threshold: 0.02 }
    );

    io.observe(el);
    return () => io.disconnect();
  }, []);

  const isLight = resolvedTheme === 'light';
  const waveColor = isLight ? '#647FD4' : '#3b82f6';
  const bgColor = isLight ? '#F3F5FC' : '#000000';

  return (
    <div
      ref={wrapperRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 h-full w-full overflow-hidden"
    >
      {/* Static atmospheric fallback always behind WebGL (or when reduced motion / unsupported) */}
      <div
        className="absolute inset-0 transition-opacity duration-500"
        style={{
          background: isLight
            ? 'radial-gradient(ellipse 80% 65% at 50% 42%, rgba(100,127,212,0.22) 0%, rgba(243,245,252,0.96) 72%)'
            : 'radial-gradient(ellipse 80% 65% at 50% 42%, rgba(59,130,246,0.22) 0%, rgba(5,7,11,0.96) 72%)',
        }}
      />

      {webglReady && !reducedMotion && (
        <div className="absolute inset-0 h-full w-full opacity-90">
          <PatternWaves
            preset="silk"
            color={waveColor}
            backgroundColor={bgColor}
            fade="edges"
            interactive
            cursorSize={50}
            cursorStrength={0.6}
            intro={false}
            paused={!inView}
            opacity={isLight ? 0.72 : 0.88}
          />
        </div>
      )}
    </div>
  );
}
