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
    const gl = canvas.getContext('webgl2');
    if (!gl) return false;
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return true;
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
      { rootMargin: '320px 0px', threshold: 0 }
    );

    io.observe(el);
    return () => io.disconnect();
  }, []);

  const isLight = resolvedTheme === 'light';
  const waveColor = isLight ? '#527FE8' : '#3b82f6';
  const highlightColor = isLight ? '#BBCFFF' : undefined;
  const bgColor = isLight ? 'rgba(228, 236, 252, 0)' : '#000000';

  return (
    <div
      ref={wrapperRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 h-full w-full overflow-hidden"
    >
      {/* Static atmospheric fallback underneath WebGL */}
      <div
        className="absolute inset-0 transition-opacity duration-500"
        style={{
          background: isLight
            ? 'radial-gradient(ellipse 84% 70% at 50% 44%, rgba(187, 207, 255, 0.34) 0%, #E4ECFC 78%)'
            : 'radial-gradient(ellipse 80% 65% at 50% 42%, rgba(59,130,246,0.22) 0%, rgba(5,7,11,0.96) 72%)',
        }}
      />

      {webglReady && !reducedMotion && (
        <div className={isLight ? 'absolute inset-0 h-full w-full opacity-95' : 'absolute inset-0 h-full w-full opacity-90'}>
          <PatternWaves
            preset="silk"
            color={waveColor}
            highlightColor={highlightColor}
            backgroundColor={bgColor}
            luminousInk={isLight}
            shine={isLight ? 1.25 : undefined}
            contrast={isLight ? 1.32 : undefined}
            depth={isLight ? 1.0 : undefined}
            fade="edges"
            interactive
            cursorSize={isLight ? 50 : 50}
            cursorStrength={isLight ? 0.6 : 0.6}
            intro={false}
            paused={!inView}
            opacity={isLight ? 0.94 : 0.88}
          />
        </div>
      )}
    </div>
  );
}
