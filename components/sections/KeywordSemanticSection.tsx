'use client';

import React, { useEffect, useRef, useState } from 'react';
import { KEYWORD_SEMANTIC_CONTENT } from '@/data/capabilities';
import { InteractiveGlassOrb } from '@/components/ui/InteractiveGlassOrb';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { cn } from '@/lib/utils';

type OrbFocus = 'none' | 'keyword' | 'semantic' | 'intersection';

export function KeywordSemanticSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const reducedMotion = useReducedMotion();
  const [focusMode, setFocusMode] = useState<OrbFocus>('none');

  const { heading, subhead, left, right, center } = KEYWORD_SEMANTIC_CONTENT;

  // Separate outer scroll-linked wrappers so ScrollTrigger transforms never collide with InteractiveGlassOrb pointer quickTo
  useEffect(() => {
    const el = sectionRef.current;
    if (!el || reducedMotion) return;

    let ctx: { revert: () => void } | null = null;
    let mounted = true;

    const setup = async () => {
      const [{ default: gsap }, { ScrollTrigger }] = await Promise.all([
        import('gsap'),
        import('gsap/ScrollTrigger'),
      ]);
      if (!mounted) return;
      gsap.registerPlugin(ScrollTrigger);

      ctx = gsap.context(() => {
        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: el,
            start: 'top 82%',
            end: 'center 46%',
            scrub: 0.7,
          },
        });

        tl.fromTo(
          '.kw-scroll-wrap',
          { x: -64, rotate: -4, opacity: 0.45 },
          { x: 0, rotate: 0, opacity: 1, ease: 'power2.out' },
          0
        )
          .fromTo(
            '.sem-scroll-wrap',
            { x: 64, rotate: 4, opacity: 0.45 },
            { x: 0, rotate: 0, opacity: 1, ease: 'power2.out' },
            0
          )
          .fromTo(
            '.union-scroll-wrap',
            { scale: 0.88, opacity: 0 },
            { scale: 1, opacity: 1, ease: 'power2.out' },
            0.22
          );
      }, el);
    };

    setup();

    return () => {
      mounted = false;
      ctx?.revert();
    };
  }, [reducedMotion]);

  const keywordLit = focusMode === 'keyword' || focusMode === 'intersection';
  const semanticLit = focusMode === 'semantic' || focusMode === 'intersection';
  const unionLit = focusMode === 'intersection';

  return (
    <section
      id="our-approach"
      ref={sectionRef}
      aria-label="Keyword Search and Semantic Search Visualization"
      className="relative overflow-x-clip border-t border-[var(--border)] bg-[var(--background)] px-[var(--page-gutter)] py-[var(--section-spacing)]"
    >
      <div className="mx-auto max-w-[1440px]">
        <div className="max-w-3xl">
          <h2 className="font-display text-[length:var(--fs-heading)] font-normal leading-[1.06] tracking-[-0.03em] text-[var(--foreground)]">
            {heading}
          </h2>
          <p className="mt-5 max-w-[62ch] font-body text-[length:var(--fs-body)] leading-[1.6] text-[var(--foreground-secondary)]">
            {subhead}
          </p>
        </div>

        {/* Overlapping Signature Interactive Glass Orbs (responsive width + height across breakpoints) */}
        <div className="relative mt-[clamp(32px,5vh,72px)] flex flex-col items-center justify-center gap-4 lg:flex-row lg:gap-0">
          {/* LEFT SPHERE — KEYWORD SEARCH (Frosted Clear Glass) */}
          <div
            className="kw-scroll-wrap relative z-10 w-full max-w-[400px] sm:w-[340px] lg:-mr-8 lg:w-[clamp(320px,30vw,430px)] lg:max-w-[430px]"
            onMouseEnter={() => setFocusMode('keyword')}
            onMouseLeave={() => setFocusMode('none')}
          >
            <InteractiveGlassOrb
              variant="frosted"
              maxTranslate={14}
              maxTilt={6}
              hoverScale={1.04}
              onActivate={() =>
                setFocusMode((prev) => (prev === 'keyword' ? 'none' : 'keyword'))
              }
              ariaLabel="Keyword Search: Find information through matching words and phrases"
              className={cn(
                'flex items-center justify-center rounded-[36px] p-6 sm:aspect-square sm:rounded-full sm:p-9 lg:p-10 transition-shadow duration-300',
                keywordLit && 'shadow-[0_0_64px_-12px_var(--ambient-glow)]'
              )}
            >
              <div className="flex h-full flex-col items-center justify-center text-center">
                <h3 className="font-display text-[length:var(--fs-card-title)] font-medium tracking-[-0.025em] text-[var(--foreground)]">
                  {left.title}
                </h3>
                <p className="mt-2.5 max-w-[260px] font-body text-[clamp(0.95rem,1.15vw,1.125rem)] leading-[1.48] text-[var(--foreground-secondary)]">
                  {left.description}
                </p>

                <div className="mt-5 flex flex-wrap justify-center gap-2">
                  {left.keywords.map((kw) => (
                    <span
                      key={kw}
                      className={cn(
                        'rounded-lg border px-2.5 py-1 font-mono text-[14px] transition-all duration-300',
                        keywordLit
                          ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--foreground)]'
                          : 'border-[var(--border)] bg-[var(--glass-subtle)] text-[var(--foreground-secondary)]'
                      )}
                    >
                      &ldquo;{kw}&rdquo;
                    </span>
                  ))}
                </div>

                <p
                  className={cn(
                    'mt-3.5 max-w-[245px] font-body text-[14px] leading-[1.45] transition-opacity duration-300',
                    keywordLit
                      ? 'opacity-100 text-[var(--foreground)]'
                      : 'opacity-75 text-[var(--foreground-muted)]'
                  )}
                >
                  {left.snippet}
                </p>
              </div>
            </InteractiveGlassOrb>
          </div>

          {/* INTERSECTION LENS — SEARCHENGINE */}
          <div
            className="union-scroll-wrap relative z-30 -my-2 flex flex-col items-center lg:my-0 lg:mx-[-28px]"
            onMouseEnter={() => setFocusMode('intersection')}
            onMouseLeave={() => setFocusMode('none')}
          >
            <button
              type="button"
              onClick={() =>
                setFocusMode((prev) => (prev === 'intersection' ? 'none' : 'intersection'))
              }
              aria-label="SearchEngine intersection: combines keyword precision with semantic understanding"
              className={cn(
                'glass-optical flex h-32 w-32 cursor-pointer flex-col items-center justify-center rounded-full border p-3.5 text-center transition-all duration-300 sm:h-36 sm:w-36 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]',
                unionLit
                  ? 'scale-110 border-[var(--accent)] bg-[var(--accent)] text-white shadow-[0_0_54px_rgba(59,130,246,0.5)]'
                  : 'border-[var(--glass-highlight)] text-[var(--foreground)] hover:scale-105 hover:border-[var(--accent)]'
              )}
            >
              <span className="font-display text-[18px] sm:text-[20px] font-medium tracking-[-0.02em]">
                {center.title}
              </span>
              <span
                className={cn(
                  'mt-1 font-body text-[14px] leading-[1.25]',
                  unionLit ? 'text-white/90' : 'text-[var(--foreground-secondary)]'
                )}
              >
                Unified retrieval
              </span>
            </button>
          </div>

          {/* RIGHT SPHERE — SEMANTIC SEARCH (Translucent Periwinkle Glass) */}
          <div
            className="sem-scroll-wrap relative z-20 w-full max-w-[400px] sm:w-[340px] lg:-ml-8 lg:w-[clamp(320px,30vw,430px)] lg:max-w-[430px]"
            onMouseEnter={() => setFocusMode('semantic')}
            onMouseLeave={() => setFocusMode('none')}
          >
            <InteractiveGlassOrb
              variant="periwinkle"
              maxTranslate={14}
              maxTilt={6}
              hoverScale={1.04}
              onActivate={() =>
                setFocusMode((prev) => (prev === 'semantic' ? 'none' : 'semantic'))
              }
              ariaLabel="Semantic Search: Discover information through meaning and context"
              className={cn(
                'flex items-center justify-center rounded-[36px] p-6 sm:aspect-square sm:rounded-full sm:p-9 lg:p-10 transition-shadow duration-300',
                semanticLit && 'shadow-[0_0_64px_-10px_var(--ambient-glow)]'
              )}
            >
              <div className="flex h-full flex-col items-center justify-center text-center">
                <h3 className="font-display text-[length:var(--fs-card-title)] font-medium tracking-[-0.025em] text-[var(--foreground)]">
                  {right.title}
                </h3>
                <p className="mt-2.5 max-w-[260px] font-body text-[clamp(0.95rem,1.15vw,1.125rem)] leading-[1.48] text-[var(--foreground-secondary)]">
                  {right.description}
                </p>

                <div className="mt-5 flex flex-col items-center gap-2">
                  {right.concepts.map((concept, idx) => (
                    <span
                      key={concept}
                      className={cn(
                        'inline-flex items-center gap-2 rounded-full border px-3.5 py-1 font-body text-[14px] transition-all duration-300',
                        semanticLit
                          ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--foreground)]'
                          : 'border-[var(--border)] bg-[var(--glass-subtle)] text-[var(--foreground-secondary)]'
                      )}
                      style={{
                        transform: semanticLit
                          ? `translateX(${idx % 2 === 0 ? -4 : 4}px)`
                          : 'none',
                      }}
                    >
                      <span
                        className={cn(
                          'h-2 w-2 shrink-0 rounded-full',
                          semanticLit ? 'bg-[var(--accent)]' : 'bg-[var(--foreground-muted)]'
                        )}
                      />
                      <span>{concept}</span>
                    </span>
                  ))}
                </div>
              </div>
            </InteractiveGlassOrb>
          </div>
        </div>

        {/* Explanatory footer strip showing how active hovered region blends */}
        <p className="mx-auto mt-12 max-w-2xl text-center font-body text-[17px] leading-[1.6] text-[var(--foreground-secondary)] sm:text-[18px]">
          {focusMode === 'keyword'
            ? `Keyword Search · ${left.snippet}`
            : focusMode === 'semantic'
              ? `Semantic Search · ${right.snippet}`
              : center.subtitle}
        </p>
      </div>
    </section>
  );
}
