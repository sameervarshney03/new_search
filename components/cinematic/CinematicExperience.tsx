'use client';

import React, { useEffect, useRef, useState } from 'react';
import Lenis from 'lenis';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { useCinematicTimeline } from '@/hooks/useCinematicTimeline';
import { SceneProgress } from './SceneProgress';
import { HeroScene } from './scenes/HeroScene';
import { SearchUnderstandingScene } from './scenes/SearchUnderstandingScene';
import { FeaturesScene } from './scenes/FeaturesScene';
import { HowItWorksScene } from './scenes/HowItWorksScene';
import { AudienceScene } from './scenes/AudienceScene';
import { ClosingScene } from './scenes/ClosingScene';

export function CinematicExperience() {
  const containerRef = useRef<HTMLDivElement>(null);
  const progressBarRef = useRef<HTMLDivElement>(null);
  const lenisRef = useRef<Lenis | null>(null);
  const featureTriggerRef = useRef<{ start: number; end: number } | null>(null);
  const reducedMotion = useReducedMotion();

  const [activeFeature, setActiveFeature] = useState(0);
  const [activeStep, setActiveStep] = useState(0);

  const lastScrollFeatureRef = useRef(0);
  const lastScrollStepRef = useRef(0);

  // Single coordinated Lenis + GSAP ticker loop
  useEffect(() => {
    if (reducedMotion || typeof window === 'undefined') return;

    let rafTick: ((time: number) => void) | null = null;
    let tickerGsap: typeof import('gsap').default | null = null;

    const lenis = new Lenis({
      duration: 1.0,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      touchMultiplier: 1.4,
    });
    lenisRef.current = lenis;

    const onAnchorScroll = (ev: Event) => {
      const detail = (ev as CustomEvent<string>).detail;
      if (!detail) return;
      lenis.scrollTo(detail, { duration: 1.05 });
    };

    window.addEventListener('searchengine:scrollto', onAnchorScroll);

    import('gsap').then(async ({ default: gsapMod }) => {
      const { ScrollTrigger } = await import('gsap/ScrollTrigger');
      gsapMod.registerPlugin(ScrollTrigger);
      tickerGsap = gsapMod;

      lenis.on('scroll', ScrollTrigger.update);
      rafTick = (time: number) => lenis.raf(time * 1000);
      gsapMod.ticker.add(rafTick);
      gsapMod.ticker.lagSmoothing(0);
      ScrollTrigger.refresh();
    });

    return () => {
      window.removeEventListener('searchengine:scrollto', onAnchorScroll);
      lenisRef.current = null;
      if (tickerGsap && rafTick) {
        tickerGsap.ticker.remove(rafTick);
      }
      lenis.destroy();
    };
  }, [reducedMotion]);

  useCinematicTimeline(containerRef, ({ gsap, ScrollTrigger, isDesktop }) => {
    // 1. Hairline top progress bar (DOM transform only — zero React state updates)
    ScrollTrigger.create({
      start: 0,
      end: 'max',
      onUpdate: (self) => {
        if (progressBarRef.current) {
          progressBarRef.current.style.transform = `scaleX(${self.progress.toFixed(4)})`;
        }
      },
    });

    // 2. Hero Entrance + Scrubbed FluxLines Exit Dissolve
    gsap.fromTo(
      '.hero-line-1, .hero-line-2',
      { y: 18, filter: 'blur(6px)' },
      { y: 0, filter: 'blur(0px)', duration: 0.9, stagger: 0.12, ease: 'power3.out' }
    );
    gsap.fromTo(
      '.hero-support, .hero-cta-wrap',
      { y: 14 },
      { y: 0, duration: 0.85, stagger: 0.08, delay: 0.1, ease: 'power3.out' }
    );

    gsap
      .timeline({
        scrollTrigger: {
          trigger: '[data-scene="hero"]',
          start: 'top top',
          end: 'bottom top',
          scrub: 0.55,
        },
      })
      .to('.hero-editorial', { y: -70, opacity: 0.1, ease: 'none' }, 0)
      .to('.hero-scroll-hint', { opacity: 0, y: -14, ease: 'none' }, 0)
      .to('.hero-exit-veil', { opacity: 1, ease: 'none' }, 0.18);

    // 3. Search Understanding — Opposing Left/Right Entrances + Masked Closer
    const understandingTl = gsap.timeline({
      scrollTrigger: {
        trigger: '[data-scene="understanding"]',
        start: 'top 82%',
        end: 'center 42%',
        scrub: 0.6,
      },
    });

    understandingTl
      .fromTo(
        '.understanding-left',
        { x: isDesktop ? -80 : -24, opacity: 0 },
        { x: 0, opacity: 1, duration: 0.85, ease: 'power3.out' },
        0
      )
      .fromTo(
        '.understanding-right',
        { x: isDesktop ? 80 : 24, rotateY: isDesktop ? -5 : 0, scale: 0.96, opacity: 0 },
        { x: 0, rotateY: 0, scale: 1, opacity: 1, duration: 0.9, ease: 'power3.out' },
        0.05
      )
      .fromTo(
        '.understanding-branch-meaning',
        { strokeDashoffset: 240 },
        { strokeDashoffset: 0, duration: 0.65, ease: 'none' },
        0.35
      )
      .fromTo(
        '.understanding-semantic-result',
        { opacity: 0.25, y: 16 },
        { opacity: 1, y: 0, stagger: 0.08, duration: 0.45, ease: 'power2.out' },
        0.45
      );

    gsap.fromTo(
      '.understanding-closer-text',
      { y: 48, opacity: 0 },
      {
        y: 0,
        opacity: 1,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: '.understanding-closer-text',
          start: 'top 88%',
          end: 'top 52%',
          scrub: 0.55,
        },
      }
    );

    // 4. Continuous Overlapping Feature Timeline on Desktop
    gsap.fromTo(
      '[data-scene="features"] .blur-word',
      { opacity: 0, filter: 'blur(8px)', y: 14 },
      {
        opacity: 1,
        filter: 'blur(0px)',
        y: 0,
        stagger: 0.06,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: '#features',
          start: 'top 82%',
          end: 'top 46%',
          scrub: 0.55,
        },
      }
    );

    if (isDesktop) {
      const featTl = gsap.timeline({
        defaults: { ease: 'power2.inOut', duration: 0.45 },
      });

      // Stage 01 paths & chips animate while 01 is in center
      featTl
        .fromTo('.f1-path', { strokeDashoffset: 120 }, { strokeDashoffset: 0, duration: 0.4, ease: 'none' }, 0.08)
        .fromTo('.f1-chip', { y: 10, opacity: 0.4 }, { y: 0, opacity: 1, stagger: 0.06, duration: 0.35 }, 0.2)

        // Transition 01 -> 02 (Reversed Layout)
        .to('.feature-stage-0', { x: -75, opacity: 0, pointerEvents: 'none' }, 0.85)
        .fromTo(
          '.feature-stage-1',
          { x: 75, opacity: 0, pointerEvents: 'none' },
          { x: 0, opacity: 1, pointerEvents: 'auto' },
          0.92
        )
        .fromTo('.feature-signal-bar', { scaleX: 0 }, { scaleX: 1, stagger: 0.08, duration: 0.45 }, 1.15)
        .fromTo('.f2-row', { y: 18, opacity: 0 }, { y: 0, opacity: 1, stagger: 0.08, duration: 0.4 }, 1.25)

        // Transition 02 -> 03 (Radial Topic Network Zoom)
        .to('.feature-stage-1', { y: -36, opacity: 0, pointerEvents: 'none' }, 1.85)
        .fromTo(
          '.feature-stage-2',
          { scale: 1.06, opacity: 0, pointerEvents: 'none' },
          { scale: 1, opacity: 1, pointerEvents: 'auto' },
          1.92
        )
        .fromTo('.f3-line', { strokeDashoffset: 140 }, { strokeDashoffset: 0, stagger: 0.06, duration: 0.45, ease: 'none' }, 2.05)
        .fromTo('.f3-topic-card', { scale: 0.92, opacity: 0 }, { scale: 1, opacity: 1, stagger: 0.06, duration: 0.4 }, 2.15)

        // Transition 03 -> 04 (Interactive Mode Switcher Slide)
        .to('.feature-stage-2', { scale: 0.94, opacity: 0, pointerEvents: 'none' }, 2.85)
        .fromTo(
          '.feature-stage-3',
          { x: 80, opacity: 0, pointerEvents: 'none' },
          { x: 0, opacity: 1, pointerEvents: 'auto' },
          2.92
        )

        // Transition 04 -> 05 (Multi-directional Realistic Devices)
        .to('.feature-stage-3', { x: -80, opacity: 0, pointerEvents: 'none' }, 3.85)
        .fromTo(
          '.feature-stage-4',
          { opacity: 0, pointerEvents: 'none' },
          { opacity: 1, pointerEvents: 'auto' },
          3.92
        )
        .fromTo('.f5-desktop', { x: -55, rotateY: 5, opacity: 0 }, { x: 0, rotateY: 0, opacity: 1, duration: 0.55 }, 4.0)
        .fromTo('.f5-tablet', { y: 45, rotateX: 5, opacity: 0 }, { y: 0, rotateX: 0, opacity: 1, duration: 0.55 }, 4.08)
        .fromTo('.f5-mobile', { x: 55, rotateY: -5, opacity: 0 }, { x: 0, rotateY: 0, opacity: 1, duration: 0.55 }, 4.14)
        .to({}, { duration: 0.45 }, 4.55);

      const st = ScrollTrigger.create({
        trigger: '[data-scene="features"]',
        start: 'top top',
        end: '+=310%',
        pin: true,
        scrub: 0.6,
        anticipatePin: 1,
        animation: featTl,
        onRefresh: (self) => {
          featureTriggerRef.current = { start: self.start, end: self.end };
        },
        onUpdate: (self) => {
          featureTriggerRef.current = { start: self.start, end: self.end };
          const idx = Math.min(4, Math.floor(Math.min(0.999, self.progress) * 5));
          if (idx !== lastScrollFeatureRef.current) {
            lastScrollFeatureRef.current = idx;
            setActiveFeature(idx);
          }
        },
      });
      featureTriggerRef.current = { start: st.start, end: st.end };
    }

    // 5. How Does It Work — Travelling Cobalt Beam & Vertical Progression
    gsap.fromTo(
      '[data-scene="how-it-works"] .blur-word',
      { opacity: 0, filter: 'blur(8px)', y: 14 },
      {
        opacity: 1,
        filter: 'blur(0px)',
        y: 0,
        stagger: 0.06,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: '[data-scene="how-it-works"]',
          start: 'top 82%',
          end: 'top 46%',
          scrub: 0.55,
        },
      }
    );

    const howTl = gsap.timeline({
      scrollTrigger: {
        trigger: '[data-scene="how-it-works"]',
        start: 'top 64%',
        end: 'bottom 46%',
        scrub: 0.55,
        onUpdate: (self) => {
          const sIdx = Math.min(3, Math.floor(Math.min(0.999, self.progress) * 4));
          if (sIdx !== lastScrollStepRef.current) {
            lastScrollStepRef.current = sIdx;
            setActiveStep(sIdx);
          }
        },
      },
    });

    howTl
      .fromTo('.how-vertical-line', { strokeDashoffset: 340 }, { strokeDashoffset: 0, ease: 'none' }, 0)
      .fromTo('.how-vertical-head', { attr: { cy: 14 } }, { attr: { cy: 346 }, ease: 'none' }, 0);

    // 6. Audience Scene — Alternating Rows & Network Path Draw
    gsap.fromTo(
      '.audience-heading',
      { y: 40, opacity: 0 },
      {
        y: 0,
        opacity: 1,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: '[data-scene="audience"]',
          start: 'top 82%',
          end: 'top 48%',
          scrub: 0.55,
        },
      }
    );

    gsap.fromTo(
      '.audience-row-odd',
      { x: isDesktop ? -36 : -16, opacity: 0 },
      {
        x: 0,
        opacity: 1,
        stagger: 0.1,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: '[data-scene="audience"]',
          start: 'top 74%',
          end: 'center 46%',
          scrub: 0.55,
        },
      }
    );

    gsap.fromTo(
      '.audience-row-even',
      { x: isDesktop ? 36 : 16, opacity: 0 },
      {
        x: 0,
        opacity: 1,
        stagger: 0.1,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: '[data-scene="audience"]',
          start: 'top 74%',
          end: 'center 46%',
          scrub: 0.55,
        },
      }
    );

    gsap.fromTo(
      '.audience-branch-line',
      { strokeDashoffset: 160 },
      {
        strokeDashoffset: 0,
        stagger: 0.08,
        ease: 'power2.out',
        scrollTrigger: {
          trigger: '.audience-graph-container',
          start: 'top 80%',
          end: 'center 48%',
          scrub: 0.6,
        },
      }
    );

    // 7. Closing Scene — Calm Slow Scale & Blur-to-Focus
    gsap.fromTo(
      '[data-scene="closing"] .blur-word',
      { opacity: 0, filter: 'blur(8px)', y: 14, scale: 0.98 },
      {
        opacity: 1,
        filter: 'blur(0px)',
        y: 0,
        scale: 1,
        stagger: 0.06,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: '[data-scene="closing"]',
          start: 'top 82%',
          end: 'center 52%',
          scrub: 0.6,
        },
      }
    );

    gsap.fromTo(
      '.closing-copy, .closing-cta',
      { y: 24, opacity: 0 },
      {
        y: 0,
        opacity: 1,
        stagger: 0.08,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: '[data-scene="closing"]',
          start: 'top 70%',
          end: 'center 44%',
          scrub: 0.6,
        },
      }
    );
  });

  const handleJumpToFeature = (idx: number) => {
    const range = featureTriggerRef.current;
    if (!range) return;
    const progress = (idx + 0.45) / 5;
    const targetY = Math.round(range.start + (range.end - range.start) * progress);
    if (lenisRef.current) {
      lenisRef.current.scrollTo(targetY, { duration: 0.8 });
    } else {
      window.scrollTo({ top: targetY, behavior: 'auto' });
    }
  };

  return (
    <div ref={containerRef} className="relative w-full">
      <SceneProgress progressBarRef={progressBarRef} />
      <HeroScene />
      <SearchUnderstandingScene />
      <FeaturesScene activeFeature={activeFeature} onJumpToFeature={handleJumpToFeature} />
      <HowItWorksScene activeStep={activeStep} onSelectStep={(idx) => setActiveStep(idx)} />
      <AudienceScene />
      <ClosingScene />
    </div>
  );
}
