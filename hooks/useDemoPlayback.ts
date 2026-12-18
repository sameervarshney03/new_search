'use client';

import { useCallback, useEffect, useRef, useState, type RefObject } from 'react';
import type gsap from 'gsap';
import type { ScrollTrigger } from 'gsap/ScrollTrigger';

export type PlaybackMode = 'idle' | 'autoplay' | 'manual' | 'completed';

interface UseDemoPlaybackOptions {
  trackRef: RefObject<HTMLElement | null>;
  reducedMotion: boolean;
  totalDurationSeconds?: number;
  onSyncLenis?: (y: number) => void;
}

const CANCEL_KEY_CODES = new Set([
  'ArrowUp',
  'ArrowDown',
  'ArrowLeft',
  'ArrowRight',
  'Space',
  ' ',
  'PageUp',
  'PageDown',
  'Home',
  'End',
  'Escape',
]);

function isEditableElement(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  const tag = target.tagName;
  return (
    tag === 'INPUT' ||
    tag === 'TEXTAREA' ||
    tag === 'SELECT' ||
    target.isContentEditable
  );
}

function isAutoplayExemptTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  return Boolean(target.closest('[data-autoplay-exempt="true"]'));
}

export function useDemoPlayback({
  trackRef,
  reducedMotion,
  totalDurationSeconds = 38,
  onSyncLenis,
}: UseDemoPlaybackOptions) {
  const [mode, setMode] = useState<PlaybackMode>('idle');
  const modeRef = useRef<PlaybackMode>('idle');

  const tweenRef = useRef<gsap.core.Tween | null>(null);
  const activateTimerRef = useRef<number | null>(null);
  const programmaticTargetYRef = useRef<number>(0);
  const programmaticWriteAtRef = useRef<number>(0);
  const scrollBoundsRef = useRef<{ start: number; end: number } | null>(null);

  const setPlaybackMode = useCallback((next: PlaybackMode) => {
    modeRef.current = next;
    setMode(next);
  }, []);

  const setScrollBounds = useCallback((bounds: { start: number; end: number } | null) => {
    scrollBoundsRef.current = bounds;
  }, []);

  const computeBounds = useCallback((): { start: number; end: number } | null => {
    if (scrollBoundsRef.current) {
      return scrollBoundsRef.current;
    }
    const el = trackRef.current;
    if (!el || typeof window === 'undefined') return null;
    const rect = el.getBoundingClientRect();
    const start = Math.max(0, window.scrollY + rect.top);
    const span = Math.max(1, el.offsetHeight - window.innerHeight);
    return { start, end: start + span };
  }, [trackRef]);

  const killAutoplayOnly = useCallback(() => {
    if (activateTimerRef.current !== null) {
      window.clearTimeout(activateTimerRef.current);
      activateTimerRef.current = null;
    }
    if (tweenRef.current) {
      tweenRef.current.kill();
      tweenRef.current = null;
    }
  }, []);

  const cancelAutoplayToManual = useCallback(() => {
    if (modeRef.current !== 'autoplay') return;
    killAutoplayOnly();
    setPlaybackMode('manual');
  }, [killAutoplayOnly, setPlaybackMode]);

  const runScrollTween = useCallback(
    async (fromY: number, toY: number, duration: number) => {
      const [{ default: gsapMod }, { ScrollTrigger: stMod }] = await Promise.all([
        import('gsap'),
        import('gsap/ScrollTrigger'),
      ]);
      gsapMod.registerPlugin(stMod);

      killAutoplayOnly();

      if (modeRef.current !== 'autoplay') return;

      const proxy = { y: fromY };
      programmaticTargetYRef.current = fromY;
      programmaticWriteAtRef.current = performance.now();

      tweenRef.current = gsapMod.to(proxy, {
        y: toY,
        duration: Math.max(0.4, duration),
        ease: 'none',
        onUpdate: () => {
          if (modeRef.current !== 'autoplay') return;
          programmaticTargetYRef.current = proxy.y;
          programmaticWriteAtRef.current = performance.now();
          if (onSyncLenis) {
            onSyncLenis(proxy.y);
          } else {
            window.scrollTo({ top: proxy.y, behavior: 'auto' });
          }
          stMod.update();
        },
        onComplete: () => {
          tweenRef.current = null;
          if (modeRef.current === 'autoplay') {
            setPlaybackMode('completed');
          }
        },
      });
    },
    [killAutoplayOnly, onSyncLenis, setPlaybackMode]
  );

  const startFromSelection = useCallback(
    (delayMs = 580) => {
      const bounds = computeBounds();
      if (!bounds || typeof window === 'undefined') return;

      killAutoplayOnly();

      if (reducedMotion) {
        programmaticTargetYRef.current = bounds.end;
        programmaticWriteAtRef.current = performance.now();
        window.scrollTo({ top: bounds.end, behavior: 'auto' });
        setPlaybackMode('completed');
        return;
      }

      programmaticTargetYRef.current = window.scrollY;
      programmaticWriteAtRef.current = performance.now();
      setPlaybackMode('autoplay');

      activateTimerRef.current = window.setTimeout(async () => {
        activateTimerRef.current = null;
        if (modeRef.current !== 'autoplay') return;

        const freshBounds = computeBounds() ?? bounds;
        const startY = freshBounds.start;
        const currentY = window.scrollY;

        if (currentY < startY - 40) {
          // Smooth entry scroll from QuestionSelector into Scene 01, then steady playback
          const [{ default: gsapMod }, { ScrollTrigger: stMod }] = await Promise.all([
            import('gsap'),
            import('gsap/ScrollTrigger'),
          ]);
          gsapMod.registerPlugin(stMod);
          const entryProxy = { y: currentY };
          programmaticTargetYRef.current = currentY;
          programmaticWriteAtRef.current = performance.now();

          tweenRef.current = gsapMod.to(entryProxy, {
            y: startY,
            duration: 1.05,
            ease: 'power2.inOut',
            onUpdate: () => {
              if (modeRef.current !== 'autoplay') return;
              programmaticTargetYRef.current = entryProxy.y;
              programmaticWriteAtRef.current = performance.now();
              if (onSyncLenis) {
                onSyncLenis(entryProxy.y);
              } else {
                window.scrollTo({ top: entryProxy.y, behavior: 'auto' });
              }
              stMod.update();
            },
            onComplete: () => {
              if (modeRef.current === 'autoplay') {
                void runScrollTween(startY, freshBounds.end, totalDurationSeconds);
              }
            },
          });
        } else {
          void runScrollTween(Math.max(startY, currentY), freshBounds.end, totalDurationSeconds);
        }
      }, delayMs);
    },
    [computeBounds, killAutoplayOnly, onSyncLenis, reducedMotion, runScrollTween, setPlaybackMode, totalDurationSeconds]
  );

  const pauseDemo = useCallback(() => {
    cancelAutoplayToManual();
  }, [cancelAutoplayToManual]);

  const resumeDemo = useCallback(() => {
    const bounds = computeBounds();
    if (!bounds || typeof window === 'undefined') return;
    if (reducedMotion) return;

    const currentY = window.scrollY;
    const clampedY = Math.min(Math.max(currentY, bounds.start), bounds.end);
    const totalSpan = Math.max(1, bounds.end - bounds.start);
    const remainingRatio = Math.max(0.04, (bounds.end - clampedY) / totalSpan);

    setPlaybackMode('autoplay');
    void runScrollTween(clampedY, bounds.end, totalDurationSeconds * remainingRatio);
  }, [computeBounds, reducedMotion, runScrollTween, setPlaybackMode, totalDurationSeconds]);

  const replayDemo = useCallback(() => {
    const bounds = computeBounds();
    if (!bounds || typeof window === 'undefined') return;

    killAutoplayOnly();

    if (reducedMotion) {
      window.scrollTo({ top: bounds.start, behavior: 'auto' });
      setPlaybackMode('completed');
      return;
    }

    programmaticTargetYRef.current = bounds.start;
    programmaticWriteAtRef.current = performance.now();
    window.scrollTo({ top: bounds.start, behavior: 'auto' });
    setPlaybackMode('autoplay');
    void runScrollTween(bounds.start, bounds.end, totalDurationSeconds);
  }, [computeBounds, killAutoplayOnly, reducedMotion, runScrollTween, setPlaybackMode, totalDurationSeconds]);

  const smoothJumpToY = useCallback(
    async (targetY: number) => {
      if (typeof window === 'undefined') return;
      const [{ default: gsapMod }, { ScrollTrigger: stMod }] = await Promise.all([
        import('gsap'),
        import('gsap/ScrollTrigger'),
      ]);
      gsapMod.registerPlugin(stMod);

      if (reducedMotion) {
        if (onSyncLenis) {
          onSyncLenis(targetY);
        } else {
          window.scrollTo({ top: targetY, behavior: 'auto' });
        }
        stMod.update();
        return;
      }

      const proxy = { y: window.scrollY };
      tweenRef.current = gsapMod.to(proxy, {
        y: targetY,
        duration: 0.55,
        ease: 'power2.out',
        onUpdate: () => {
          if (onSyncLenis) {
            onSyncLenis(proxy.y);
          } else {
            window.scrollTo({ top: proxy.y, behavior: 'auto' });
          }
          stMod.update();
        },
        onComplete: () => {
          tweenRef.current = null;
          stMod.update();
        },
      });
    },
    [onSyncLenis, reducedMotion]
  );

  const skipDemo = useCallback(() => {
    const bounds = computeBounds();
    killAutoplayOnly();
    setPlaybackMode('completed');
    if (bounds) {
      void smoothJumpToY(bounds.end);
    }
  }, [computeBounds, killAutoplayOnly, setPlaybackMode, smoothJumpToY]);

  const jumpToStageProgress = useCallback(
    (normalizedProgress: number) => {
      const bounds = computeBounds();
      if (!bounds) return;
      killAutoplayOnly();
      setPlaybackMode('manual');
      const targetY =
        bounds.start + (bounds.end - bounds.start) * Math.min(Math.max(normalizedProgress, 0), 1);
      void smoothJumpToY(targetY);
    },
    [computeBounds, killAutoplayOnly, setPlaybackMode, smoothJumpToY]
  );

  // Global intentional user-input interruption listeners during autoplay
  useEffect(() => {
    if (typeof window === 'undefined') return;

    const onWheel = () => {
      if (modeRef.current === 'autoplay') {
        cancelAutoplayToManual();
      } else if (tweenRef.current) {
        killAutoplayOnly();
      }
    };

    const onTouchStart = (e: TouchEvent) => {
      if (modeRef.current === 'autoplay' && !isAutoplayExemptTarget(e.target)) {
        cancelAutoplayToManual();
      } else if (tweenRef.current && !isAutoplayExemptTarget(e.target)) {
        killAutoplayOnly();
      }
    };

    const onPointerDown = (e: PointerEvent) => {
      if (modeRef.current !== 'autoplay') return;
      // Clicking scrollbar track or any non-exempt element interrupts autoplay immediately
      const isScrollbarClick = e.clientX >= document.documentElement.clientWidth;
      if (isScrollbarClick || !isAutoplayExemptTarget(e.target)) {
        cancelAutoplayToManual();
      }
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (modeRef.current !== 'autoplay') return;
      if (isEditableElement(e.target)) return;
      if (CANCEL_KEY_CODES.has(e.key)) {
        cancelAutoplayToManual();
      }
    };

    const onScroll = () => {
      if (modeRef.current !== 'autoplay' || !tweenRef.current) return;
      const elapsed = performance.now() - programmaticWriteAtRef.current;
      const delta = Math.abs(window.scrollY - programmaticTargetYRef.current);
      // Detect manual scrollbar drag or trackpad jump that diverges from the active tween
      if (elapsed > 75 && delta > 24) {
        cancelAutoplayToManual();
      }
    };

    window.addEventListener('wheel', onWheel, { passive: true });
    window.addEventListener('touchstart', onTouchStart, { passive: true });
    window.addEventListener('pointerdown', onPointerDown, { passive: true });
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('scroll', onScroll, { passive: true });

    return () => {
      window.removeEventListener('wheel', onWheel);
      window.removeEventListener('touchstart', onTouchStart);
      window.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('scroll', onScroll);
    };
  }, [cancelAutoplayToManual, killAutoplayOnly]);

  useEffect(() => {
    return () => {
      killAutoplayOnly();
    };
  }, [killAutoplayOnly]);

  return {
    mode,
    setPlaybackMode,
    setScrollBounds,
    startFromSelection,
    pauseDemo,
    resumeDemo,
    replayDemo,
    skipDemo,
    jumpToStageProgress,
    computeBounds,
  };
}
