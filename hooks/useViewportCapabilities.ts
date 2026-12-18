'use client';

import { useSyncExternalStore } from 'react';

interface ViewportMetrics {
  width: number;
  height: number;
  isDesktop: boolean;
  canPinHeight: boolean;
}

const DEFAULT_METRICS: ViewportMetrics = {
  width: 1440,
  height: 900,
  isDesktop: true,
  canPinHeight: true,
};

let cachedMetrics: ViewportMetrics = DEFAULT_METRICS;

function readMetrics(): ViewportMetrics {
  if (typeof window === 'undefined') return DEFAULT_METRICS;
  const w = window.innerWidth;
  const h = window.innerHeight;
  if (cachedMetrics.width === w && cachedMetrics.height === h) {
    return cachedMetrics;
  }
  cachedMetrics = {
    width: w,
    height: h,
    isDesktop: w >= 1024,
    canPinHeight: w >= 1024 && h >= 660,
  };
  return cachedMetrics;
}

function subscribeViewport(cb: () => void): () => void {
  if (typeof window === 'undefined') return () => {};
  window.addEventListener('resize', cb, { passive: true });
  window.addEventListener('orientationchange', cb, { passive: true });
  return () => {
    window.removeEventListener('resize', cb);
    window.removeEventListener('orientationchange', cb);
  };
}

export function useViewportCapabilities(): ViewportMetrics {
  return useSyncExternalStore(
    subscribeViewport,
    readMetrics,
    () => DEFAULT_METRICS
  );
}
