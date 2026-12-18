'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  ArrowUp,
  CheckCircle2,
  ExternalLink,
  FileText,
  Globe,
  Layers,
  Search,
  Sparkles,
} from 'lucide-react';
import {
  DEMO_DISCLAIMER,
  STAGE_LABELS,
  type SearchDemoQuestion,
} from '@/data/searchDemo';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { useViewportCapabilities } from '@/hooks/useViewportCapabilities';
import type { PlaybackMode } from '@/hooks/useDemoPlayback';
import { ExperienceProgress } from './ExperienceProgress';
import { PlaybackControls } from './PlaybackControls';
import { cn } from '@/lib/utils';

interface SearchExperienceProps {
  question: SearchDemoQuestion;
  mode: PlaybackMode;
  trackRef: React.RefObject<HTMLDivElement | null>;
  onScrollBoundsChange: (bounds: { start: number; end: number } | null) => void;
  onProgressEndReached: () => void;
  onPause: () => void;
  onResume: () => void;
  onReplay: () => void;
  onSkip: () => void;
  onJumpToStageProgress: (normalized: number) => void;
  onExploreAnother: () => void;
  onJoinWaitlist: () => void;
}

const STAGE_BOUNDS = [
  { start: 0.0, end: 0.14, jump: 0.06 },
  { start: 0.14, end: 0.30, jump: 0.22 },
  { start: 0.30, end: 0.47, jump: 0.38 },
  { start: 0.47, end: 0.65, jump: 0.56 },
  { start: 0.65, end: 0.82, jump: 0.73 },
  { start: 0.82, end: 1.0, jump: 0.96 },
] as const;

function getStageIndex(progress: number): number {
  for (let i = STAGE_BOUNDS.length - 1; i >= 0; i--) {
    if (progress >= STAGE_BOUNDS[i].start) return i;
  }
  return 0;
}

export function SearchExperience({
  question,
  mode,
  trackRef,
  onScrollBoundsChange,
  onProgressEndReached,
  onPause,
  onResume,
  onReplay,
  onSkip,
  onJumpToStageProgress,
  onExploreAnother,
  onJoinWaitlist,
}: SearchExperienceProps) {
  const reducedMotion = useReducedMotion();
  const { canPinHeight } = useViewportCapabilities();
  const usePinnedDesktop = canPinHeight && !reducedMotion;

  const stageRef = useRef<HTMLDivElement>(null);
  const queryRef = useRef<HTMLSpanElement>(null);
  const sourceCardRef = useRef<HTMLDivElement>(null);

  const [progress, setProgress] = useState(0);
  const [stageIndex, setStageIndex] = useState(0);
  const [stageVisible, setStageVisible] = useState(false);
  const [citationChoice, setCitationChoice] = useState<{
    questionId: SearchDemoQuestion['id'];
    citationId: number;
  }>({ questionId: question.id, citationId: 1 });

  const selectedCitation =
    citationChoice.questionId === question.id ? citationChoice.citationId : 1;
  const lastStageRef = useRef(-1);
  const modeRef = useRef<PlaybackMode>(mode);
  const questionRef = useRef(question.question);

  useEffect(() => {
    modeRef.current = mode;
  }, [mode]);

  useEffect(() => {
    questionRef.current = question.question;
    if (queryRef.current) {
      queryRef.current.textContent = question.question;
    }
  }, [question.question]);

  const answerSlices = useMemo(() => {
    return question.answerSegments.reduce<
      Array<SearchDemoQuestion['answerSegments'][number] & { start: number; end: number }>
    >((acc, seg) => {
      const prevEnd = acc.length > 0 ? acc[acc.length - 1].end : 0;
      acc.push({ ...seg, start: prevEnd, end: prevEnd + seg.text.length });
      return acc;
    }, []);
  }, [question.answerSegments]);

  const answerTotalLength = useMemo(
    () => question.answerSegments.reduce((sum, seg) => sum + seg.text.length, 0),
    [question.answerSegments]
  );

  // Observe when #how-it-works track enters viewport to show PlaybackControls
  useEffect(() => {
    const track = trackRef.current;
    if (!track || typeof IntersectionObserver === 'undefined') return;
    const io = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry) {
          setStageVisible(entry.isIntersecting);
        }
      },
      { threshold: 0.04 }
    );
    io.observe(track);
    return () => io.disconnect();
  }, [trackRef]);

  // Master GSAP ScrollTrigger scrub timeline for desktop pinned 6-scene product film
  useEffect(() => {
    const track = trackRef.current;
    const stage = stageRef.current;
    if (!track || !stage || !usePinnedDesktop) {
      onScrollBoundsChange(null);
      return;
    }

    let ctx: { revert: () => void } | null = null;
    let activeTrigger: import('gsap/ScrollTrigger').ScrollTrigger | null = null;
    let mounted = true;

    const setup = async () => {
      const [{ default: gsap }, { ScrollTrigger }] = await Promise.all([
        import('gsap'),
        import('gsap/ScrollTrigger'),
      ]);
      if (!mounted) return;

      gsap.registerPlugin(ScrollTrigger);

      const gCtx = gsap.context(() => {
        const tl = gsap.timeline({ defaults: { ease: 'none' } });

        tl.fromTo(
          '.camera-rig',
          { rotateX: 3, scale: 0.985 },
          { rotateX: 0, scale: 1, duration: 0.14 },
          0
        )
          .to('.camera-rig', { rotateX: 4, scale: 0.99, duration: 0.16 }, 0.14)
          .to('.camera-rig', { rotateX: 0, scale: 1.01, duration: 0.18 }, 0.30)
          .to('.camera-rig', { rotateX: -2, scale: 1, duration: 0.18 }, 0.48)
          .to('.camera-rig', { rotateX: 0, scale: 1, duration: 0.34 }, 0.66);

        const trails = gsap.utils.toArray<SVGGeometryElement>('.film-trail-path');
        trails.forEach((path, i) => {
          const len = typeof path.getTotalLength === 'function' ? path.getTotalLength() : 280;
          gsap.set(path, { strokeDasharray: len, strokeDashoffset: len });
          tl.to(path, { strokeDashoffset: 0, duration: 0.16 }, 0.08 + i * 0.08);
        });

        tl.fromTo('.stage-layer-0', { opacity: 1, y: 0 }, { opacity: 1, y: 0, duration: 0.1 }, 0)
          .to('.stage-layer-0', { opacity: 0, y: -18, scale: 0.97, duration: 0.07 }, 0.11);

        tl.fromTo(
          '.stage-layer-1',
          { opacity: 0, y: 24, scale: 0.97 },
          { opacity: 1, y: 0, scale: 1, duration: 0.06 },
          0.13
        ).to('.stage-layer-1', { opacity: 0, y: -18, duration: 0.06 }, 0.27);

        tl.fromTo(
          '.stage-layer-2',
          { opacity: 0, y: 24, scale: 0.97 },
          { opacity: 1, y: 0, scale: 1, duration: 0.06 },
          0.29
        ).to('.stage-layer-2', { opacity: 0, y: -18, duration: 0.06 }, 0.44);

        tl.fromTo(
          '.stage-layer-3',
          { opacity: 0, y: 24, scale: 0.97 },
          { opacity: 1, y: 0, scale: 1, duration: 0.06 },
          0.46
        ).to('.stage-layer-3', { opacity: 0, y: -18, duration: 0.06 }, 0.62);

        tl.fromTo(
          '.stage-layer-4',
          { opacity: 0, y: 24, scale: 0.97 },
          { opacity: 1, y: 0, scale: 1, duration: 0.06 },
          0.64
        ).to('.stage-layer-4', { opacity: 0, y: -18, duration: 0.06 }, 0.79);

        tl.fromTo(
          '.stage-layer-5',
          { opacity: 0, y: 26, scale: 0.98 },
          { opacity: 1, y: 0, scale: 1, duration: 0.07 },
          0.81
        );

        activeTrigger = ScrollTrigger.create({
          trigger: track,
          start: 'top top',
          end: 'bottom bottom',
          scrub: true,
          animation: tl,
          onRefresh: (self) => {
            onScrollBoundsChange({ start: self.start, end: self.end });
          },
          onUpdate: (self) => {
            const p = self.progress;
            setProgress(p);

            if (queryRef.current) {
              const qText = questionRef.current;
              const typeRatio = Math.min(Math.max(p / 0.1, 0), 1);
              const chars = Math.max(1, Math.round(qText.length * typeRatio));
              queryRef.current.textContent = qText.slice(0, chars);
            }

            const nextIdx = getStageIndex(p);
            if (nextIdx !== lastStageRef.current) {
              lastStageRef.current = nextIdx;
              setStageIndex(nextIdx);
            }

            if (p >= 0.992 && modeRef.current === 'autoplay') {
              onProgressEndReached();
            }
          },
        });

        onScrollBoundsChange({ start: activeTrigger.start, end: activeTrigger.end });
      }, track);

      ctx = gCtx;
    };

    setup();

    return () => {
      mounted = false;
      ctx?.revert();
      onScrollBoundsChange(null);
    };
  }, [
    onProgressEndReached,
    onScrollBoundsChange,
    trackRef,
    usePinnedDesktop,
  ]);

  // Subtle 3D perspective tilt on Stage 06 source inspect card
  const handleSourceCardMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (reducedMotion || e.pointerType === 'touch') return;
    const card = sourceCardRef.current;
    if (!card) return;
    const rect = card.getBoundingClientRect();
    const rx = ((e.clientY - rect.top) / rect.height - 0.5) * -5;
    const ry = ((e.clientX - rect.left) / rect.width - 0.5) * 6;
    card.style.transform = `perspective(900px) rotateX(${rx.toFixed(1)}deg) rotateY(${ry.toFixed(1)}deg)`;
  };

  const handleSourceCardLeave = () => {
    if (sourceCardRef.current) {
      sourceCardRef.current.style.transform = 'perspective(900px) rotateX(0deg) rotateY(0deg)';
    }
  };

  const answerRevealRatio = usePinnedDesktop
    ? Math.min(Math.max((progress - 0.83) / 0.09, 0), 1)
    : 1;
  const rankBarRatio = usePinnedDesktop
    ? Math.min(Math.max((progress - 0.68) / 0.1, 0), 1)
    : 1;
  const retrieveDropRatio = usePinnedDesktop
    ? Math.min(Math.max((progress - 0.52) / 0.09, 0), 1)
    : 1;

  const visibleCharBudget = Math.round(answerTotalLength * answerRevealRatio);
  const currentStageMeta = STAGE_LABELS[stageIndex] ?? STAGE_LABELS[0];
  const highlightedPassage =
    question.rankedPassages.find((r) => r.citationId === selectedCitation) ??
    question.rankedPassages[0];

  // Unpinned natural-scroll stacked presentation for Mobile, Short Landscape, High Browser Zoom (< 660px tall), or Reduced Motion
  if (!usePinnedDesktop) {
    return (
      <section
        id="how-it-works"
        ref={trackRef}
        aria-label="How SearchEngine works"
        className="relative bg-[var(--background)] px-[var(--page-gutter)] py-[var(--section-spacing)]"
      >
        <div className="mx-auto max-w-5xl space-y-6">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h2 className="font-display text-[length:var(--fs-heading)] font-normal leading-[1.06] tracking-[-0.03em] text-[var(--foreground)]">
                How it works.
              </h2>
              <p className="mt-2 font-body text-[length:var(--fs-body)] text-[var(--foreground-secondary)]">
                {question.question}
              </p>
            </div>
            <span className="font-body text-[length:var(--fs-small)] text-[var(--foreground-muted)]">
              {DEMO_DISCLAIMER}
            </span>
          </div>

          <div className="sticky top-[74px] z-30 rounded-2xl bg-[var(--background)]/85 py-2 backdrop-blur-md">
            <ExperienceProgress
              variant="mobile"
              activeStageIndex={stageIndex}
              progress={progress}
              onJumpToStage={(idx) => {
                setStageIndex(idx);
                const el = document.getElementById(`mobile-stage-${idx}`);
                el?.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth', block: 'center' });
              }}
            />
          </div>

          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            <div id="mobile-stage-0" className="glass-frosted rounded-3xl p-[var(--card-padding)]">
              <p className="font-body text-[length:var(--fs-small)] font-medium text-[var(--accent-amber)]">
                Step 01 · Ask
              </p>
              <p className="mt-2 font-display text-[length:var(--fs-card-title)] text-[var(--foreground)]">
                {question.question}
              </p>
              <p className="mt-2 font-body text-[length:var(--fs-small)] text-[var(--foreground-muted)]">
                Query submitted into SearchEngine for intent and entity resolution.
              </p>
            </div>

            <div id="mobile-stage-1" className="glass-frosted rounded-3xl p-[var(--card-padding)]">
              <p className="font-body text-[length:var(--fs-small)] font-medium text-[var(--accent-amber)]">
                Step 02 · Understand
              </p>
              <p className="mt-2 font-body text-[length:var(--fs-body)] font-medium text-[var(--foreground)]">
                Intent: {question.intent}
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                {question.concepts.map((c) => (
                  <span
                    key={c}
                    className="rounded-full border border-[var(--border)] px-3 py-1 font-body text-[14px] text-[var(--foreground-secondary)]"
                  >
                    {c}
                  </span>
                ))}
              </div>
            </div>

            <div id="mobile-stage-2" className="glass-frosted rounded-3xl p-[var(--card-padding)]">
              <p className="font-body text-[length:var(--fs-small)] font-medium text-[var(--accent-amber)]">
                Step 03 · Discover
              </p>
              <ul className="mt-3 space-y-2.5">
                {question.candidatePages.slice(0, 3).map((page) => (
                  <li key={page.id} className="border-b border-[var(--border)] pb-2 last:border-b-0 last:pb-0">
                    <span className="block font-body text-[16px] font-medium text-[var(--foreground)]">
                      {page.title}
                    </span>
                    <span className="font-mono text-[14px] text-[var(--accent-ice)]">
                      {page.domain}
                    </span>
                  </li>
                ))}
              </ul>
            </div>

            <div id="mobile-stage-3" className="glass-frosted rounded-3xl p-[var(--card-padding)]">
              <p className="font-body text-[length:var(--fs-small)] font-medium text-[var(--accent-amber)]">
                Steps 04–05 · Retrieve &amp; Rank
              </p>
              <ul className="mt-3 space-y-3">
                {question.rankedPassages.map((p) => (
                  <li key={p.citationId} className="border-b border-[var(--border)] pb-2.5 last:border-b-0 last:pb-0">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-body text-[16px] font-medium text-[var(--foreground)]">
                        [{p.citationId}] {p.sourceTitle}
                      </span>
                      <span className="font-mono text-[14px] text-[var(--accent)]">
                        Rank 0{p.rank}
                      </span>
                    </div>
                    <p className="mt-1 font-body text-[15px] leading-[1.5] text-[var(--foreground-secondary)]">
                      {p.excerpt}
                    </p>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div id="mobile-stage-5" className="glass-optical rounded-3xl p-[var(--card-padding)]">
            <p className="font-body text-[length:var(--fs-small)] font-medium text-[var(--accent)]">
              Step 06 · Respond with sources
            </p>
            <p className="mt-3 font-body text-[length:var(--fs-body)] leading-[1.68] text-[var(--foreground)]">
              {question.answerSegments.map((seg, i) => (
                <React.Fragment key={i}>
                  {seg.text}
                  {seg.citationId && (
                    <button
                      type="button"
                      onClick={() =>
                        setCitationChoice({ questionId: question.id, citationId: seg.citationId! })
                      }
                      className={cn(
                        'mx-1 inline-flex cursor-pointer rounded px-2 py-0.5 font-mono text-[14px]',
                        selectedCitation === seg.citationId
                          ? 'bg-[var(--accent)] text-white'
                          : 'bg-[var(--accent-soft)] text-[var(--accent)]'
                      )}
                    >
                      [{seg.citationId}]
                    </button>
                  )}
                </React.Fragment>
              ))}
            </p>

            <blockquote className="mt-4 rounded-2xl border border-[var(--glass-border)] bg-[var(--glass-subtle)] p-4 font-body text-[15px] text-[var(--foreground-secondary)]">
              <strong className="block font-medium text-[var(--foreground)]">
                Source [{highlightedPassage.citationId}]: {highlightedPassage.sourceTitle}
              </strong>
              &ldquo;{highlightedPassage.excerpt}&rdquo;
            </blockquote>

            <div className="mt-6 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={onExploreAnother}
                className="btn-secondary-glass glass-frosted inline-flex cursor-pointer items-center gap-2 rounded-full px-5 py-2.5 font-body text-[16px] text-[var(--foreground)]"
              >
                <ArrowUp className="h-4 w-4" />
                <span>Explore another question</span>
              </button>
              <button
                type="button"
                onClick={onJoinWaitlist}
                className="btn-primary-gloss inline-flex cursor-pointer items-center gap-2 rounded-full bg-[var(--accent)] px-6 py-2.5 font-body text-[16px] font-medium text-white"
              >
                <span>Join the Waitlist</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      </section>
    );
  }

  // Desktop Pinned 6-Stage Interactive Product Film (viewport >= 1024w x 660h)
  return (
    <section
      id="how-it-works"
      ref={trackRef}
      aria-label="SearchEngine interactive six-stage product demonstration"
      className="relative h-[460svh] bg-[var(--background)]"
    >
      {/* Ambient backdrop glow inside pinned track */}
      <div
        aria-hidden="true"
        className="pointer-events-none sticky top-0 h-0 w-full overflow-visible"
      >
        <div
          className="absolute left-1/2 top-[28vh] h-[440px] w-[760px] max-w-full -translate-x-1/2 rounded-full opacity-50 blur-3xl"
          style={{
            background:
              'radial-gradient(ellipse at center, var(--ambient-glow) 0%, transparent 72%)',
          }}
        />
      </div>

      {/* Pinned Viewport Stage */}
      <div
        ref={stageRef}
        className="sticky top-0 flex min-h-[100svh] flex-col justify-between px-[var(--page-gutter)] pt-[76px] pb-[78px]"
      >
        {/* Top stage summary bar */}
        <div className="mx-auto flex w-full max-w-[1440px] flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-3 min-w-0">
            <span className="font-mono text-[14px] font-medium text-[var(--accent-amber)] shrink-0">
              {currentStageMeta.step} · {currentStageMeta.label}
            </span>
            <span className="truncate font-body text-[15px] xl:text-[16px] text-[var(--foreground-secondary)] max-w-xl">
              {question.question}
            </span>
          </div>

          <span className="font-body text-[14px] text-[var(--foreground-muted)] shrink-0">
            {DEMO_DISCLAIMER}
          </span>
        </div>

        {/* Desktop Asymmetric Stage + 264px Interactive Pipeline Navigator */}
        <div className="mx-auto my-auto flex w-full max-w-[1440px] flex-1 items-center gap-8 xl:gap-10 py-2">
          <div
            className="camera-rig relative flex h-full min-h-[380px] max-h-[calc(100svh-186px)] flex-1 items-center justify-center"
            style={{ perspective: '1200px', transformStyle: 'preserve-3d' }}
          >
            {/* ======================== SCENE 01 — ASK ======================== */}
            <div
              className={cn(
                'stage-layer-0 absolute inset-0 flex flex-col items-center justify-center',
                stageIndex !== 0 && 'pointer-events-none'
              )}
            >
              <div className="w-full max-w-2xl">
                <div className="mb-4 text-center xl:mb-6">
                  <p className="font-body text-[15px] font-medium text-[var(--accent-amber)]">
                    Step 01 · Ask
                  </p>
                  <h3 className="mt-1.5 font-display text-[length:var(--fs-subheading)] font-normal leading-[1.1] tracking-[-0.03em] text-[var(--foreground)]">
                    A query enters SearchEngine.
                  </h3>
                </div>

                <div className="glass-optical relative rounded-3xl p-5 xl:p-7">
                  <div className="flex items-center gap-4">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[var(--accent)] text-white shadow-[0_0_24px_rgba(59,130,246,0.45)]">
                      <Search className="h-5 w-5" aria-hidden="true" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1 font-body text-[18px] xl:text-[21px] text-[var(--foreground)]">
                        <span ref={queryRef}>{question.question}</span>
                        <span
                          aria-hidden="true"
                          className="inline-block h-5 w-[2px] bg-[var(--accent)] animate-cursor-blink"
                        />
                      </div>
                      <p className="mt-1 font-body text-[14px] text-[var(--foreground-muted)] xl:text-[15px]">
                        Submitting query · Reading intent and structure…
                      </p>
                    </div>
                  </div>
                </div>

                <svg
                  viewBox="0 0 200 60"
                  className="mx-auto mt-2 h-12 w-36 overflow-visible"
                  aria-hidden="true"
                >
                  <path
                    d="M 100 0 L 100 60"
                    fill="none"
                    stroke="var(--connection-line)"
                    strokeWidth="1.5"
                    strokeDasharray="4 4"
                  />
                  <path
                    className="film-trail-path"
                    d="M 100 0 L 100 60"
                    fill="none"
                    stroke="var(--accent)"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                  />
                </svg>
              </div>
            </div>

            {/* ======================== SCENE 02 — UNDERSTAND ======================== */}
            <div
              className={cn(
                'stage-layer-1 absolute inset-0 flex flex-col items-center justify-center opacity-0',
                stageIndex !== 1 && 'pointer-events-none'
              )}
            >
              <div className="w-full max-w-4xl">
                <div className="mb-3 text-center xl:mb-5">
                  <p className="font-body text-[15px] font-medium text-[var(--accent-amber)]">
                    Step 02 · Understand
                  </p>
                  <h3 className="mt-1 font-display text-[length:var(--fs-subheading)] font-normal leading-[1.1] tracking-[-0.03em] text-[var(--foreground)]">
                    Reading meaning beyond literal keywords.
                  </h3>
                </div>

                <div className="glass-frosted mx-auto max-w-xl rounded-2xl px-5 py-3 text-center">
                  <span className="font-body text-[17px] xl:text-[19px] font-medium text-[var(--foreground)]">
                    &ldquo;{question.question}&rdquo;
                  </span>
                </div>

                <svg
                  viewBox="0 0 600 40"
                  className="mx-auto h-8 w-full max-w-2xl"
                  aria-hidden="true"
                >
                  <path
                    className="film-trail-path"
                    d="M 300 0 C 300 20, 110 18, 110 40"
                    fill="none"
                    stroke="var(--accent)"
                    strokeWidth="1.5"
                  />
                  <path
                    className="film-trail-path"
                    d="M 300 0 L 300 40"
                    fill="none"
                    stroke="var(--connection-line)"
                    strokeWidth="1.5"
                  />
                  <path
                    className="film-trail-path"
                    d="M 300 0 C 300 20, 490 18, 490 40"
                    fill="none"
                    stroke="var(--accent)"
                    strokeWidth="1.5"
                  />
                </svg>

                <div className="grid grid-cols-3 gap-4">
                  <div className="glass-frosted rounded-2xl p-4 xl:p-5">
                    <span className="font-body text-[14px] font-medium text-[var(--accent-amber)]">
                      Detected intent
                    </span>
                    <p className="mt-1.5 font-body text-[16px] xl:text-[17px] font-medium leading-[1.35] text-[var(--foreground)]">
                      {question.intent}
                    </p>
                    <p className="mt-1.5 font-mono text-[14px] text-[var(--foreground-secondary)]">
                      {question.topic}
                    </p>
                  </div>

                  <div className="glass-frosted rounded-2xl p-4 xl:p-5">
                    <span className="font-body text-[14px] font-medium text-[var(--accent-ice)]">
                      Core keywords
                    </span>
                    <div className="mt-2.5 flex flex-wrap gap-2">
                      {question.keywords.map((kw) => (
                        <span
                          key={kw}
                          className="rounded-lg border border-[var(--glass-border)] bg-[var(--accent-soft)] px-2.5 py-1 font-mono text-[14px] text-[var(--foreground)]"
                        >
                          {kw}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="glass-frosted rounded-2xl p-4 xl:p-5">
                    <span className="font-body text-[14px] font-medium text-[var(--accent)]">
                      Related concepts
                    </span>
                    <ul className="mt-2 space-y-1.5">
                      {question.concepts.slice(0, 3).map((concept) => (
                        <li
                          key={concept}
                          className="flex items-start gap-2 font-body text-[14.5px] leading-[1.35] text-[var(--foreground-secondary)]"
                        >
                          <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--accent)]" />
                          <span>{concept}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            </div>

            {/* ======================== SCENE 03 — DISCOVER ======================== */}
            <div
              className={cn(
                'stage-layer-2 absolute inset-0 flex flex-col items-center justify-center opacity-0',
                stageIndex !== 2 && 'pointer-events-none'
              )}
            >
              <div className="w-full max-w-4xl">
                <div className="mb-3 text-center xl:mb-5">
                  <p className="font-body text-[15px] font-medium text-[var(--accent-amber)]">
                    Step 03 · Discover
                  </p>
                  <h3 className="mt-1 font-display text-[length:var(--fs-subheading)] font-normal leading-[1.1] tracking-[-0.03em] text-[var(--foreground)]">
                    Scanning the index for candidate webpages.
                  </h3>
                </div>

                <div className="grid grid-cols-2 gap-3.5 xl:gap-4">
                  {question.candidatePages.map((page, i) => (
                    <div
                      key={page.id}
                      className={cn(
                        'flex flex-col justify-between rounded-2xl border p-4 xl:p-5 transition-colors',
                        i < 3
                          ? 'glass-frosted border-[var(--glass-highlight)]'
                          : 'border-[var(--border)] bg-[var(--surface)]/60'
                      )}
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <span className="inline-flex min-w-0 items-center gap-1.5 font-mono text-[14px] text-[var(--accent-ice)]">
                            <Globe className="h-4 w-4 shrink-0" aria-hidden="true" />
                            <span className="truncate">{page.domain}</span>
                          </span>
                          <span className="shrink-0 font-body text-[14px] text-[var(--foreground-secondary)]">
                            {page.sourceType}
                          </span>
                        </div>
                        <h4 className="mt-2 font-display text-[18px] xl:text-[21px] font-medium leading-[1.28] text-[var(--foreground)]">
                          {page.title}
                        </h4>
                      </div>

                      <div className="mt-3 flex items-center justify-between border-t border-[var(--border)] pt-2.5 font-body text-[14px] text-[var(--foreground-muted)]">
                        <span>Topic: {page.topicTag}</span>
                        <span className="font-mono text-[var(--accent)]">
                          Candidate #{page.citationId}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* ======================== SCENE 04 — RETRIEVE ======================== */}
            <div
              className={cn(
                'stage-layer-3 absolute inset-0 flex flex-col items-center justify-center opacity-0',
                stageIndex !== 3 && 'pointer-events-none'
              )}
            >
              <div className="w-full max-w-4xl">
                <div className="mb-3 text-center xl:mb-5">
                  <p className="font-body text-[15px] font-medium text-[var(--accent-amber)]">
                    Step 04 · Retrieve
                  </p>
                  <h3 className="mt-1 font-display text-[length:var(--fs-subheading)] font-normal leading-[1.1] tracking-[-0.03em] text-[var(--foreground)]">
                    Isolating structured slices, dropping noise.
                  </h3>
                </div>

                <div className="space-y-2.5 xl:space-y-3.5">
                  {question.candidatePages.slice(0, 3).map((page) => (
                    <div
                      key={page.id}
                      className="rounded-2xl border border-[var(--border)] bg-[var(--surface)]/75 p-3.5 xl:p-4"
                    >
                      <div className="mb-2 flex items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-2 font-mono text-[14px] text-[var(--foreground-secondary)]">
                          <Layers className="h-4 w-4 text-[var(--accent)]" aria-hidden="true" />
                          <span>{page.domain}</span>
                        </span>
                        <span className="font-body text-[14px] text-[var(--foreground-muted)]">
                          Structured slices
                        </span>
                      </div>

                      <div className="grid grid-cols-3 gap-2.5 xl:gap-3">
                        {page.slices.map((slice, idx) => {
                          const dimmed = !slice.relevant && retrieveDropRatio > 0.35;
                          return (
                            <div
                              key={idx}
                              style={{
                                opacity: dimmed ? 0.34 : 1,
                                transform: dimmed ? 'scale(0.97)' : 'scale(1)',
                              }}
                              className={cn(
                                'rounded-xl border px-3 py-2 xl:px-3.5 xl:py-2.5 transition-all duration-300',
                                slice.relevant
                                  ? 'border-[var(--accent)] bg-[var(--accent-soft)]'
                                  : 'border-[var(--border)] bg-transparent'
                              )}
                            >
                              <div className="flex items-center justify-between gap-1.5">
                                <span
                                  className={cn(
                                    'font-mono text-[14px]',
                                    slice.relevant
                                      ? 'text-[var(--accent-amber)]'
                                      : 'text-[var(--foreground-muted)]'
                                  )}
                                >
                                  {slice.kind}
                                </span>
                                <span
                                  className={cn(
                                    'font-body text-[14px]',
                                    slice.relevant
                                      ? 'font-medium text-[var(--accent-ice)]'
                                      : 'text-[var(--foreground-muted)]'
                                  )}
                                >
                                  {slice.relevant ? 'Kept' : 'Filtered'}
                                </span>
                              </div>
                              <p className="mt-1 line-clamp-2 font-body text-[14px] xl:text-[15px] leading-[1.35] text-[var(--foreground)]">
                                {slice.label}
                              </p>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* ======================== SCENE 05 — RANK ======================== */}
            <div
              className={cn(
                'stage-layer-4 absolute inset-0 flex flex-col items-center justify-center opacity-0',
                stageIndex !== 4 && 'pointer-events-none'
              )}
            >
              <div className="w-full max-w-4xl">
                <div className="mb-3 text-center xl:mb-5">
                  <p className="font-body text-[15px] font-medium text-[var(--accent-amber)]">
                    Step 05 · Rank
                  </p>
                  <h3 className="mt-1 font-display text-[length:var(--fs-subheading)] font-normal leading-[1.1] tracking-[-0.03em] text-[var(--foreground)]">
                    Ordering retrieved context by relevance.
                  </h3>
                </div>

                <div className="space-y-2.5 xl:space-y-3.5">
                  {question.rankedPassages.map((item) => (
                    <div
                      key={item.citationId}
                      className="glass-frosted rounded-2xl p-4 xl:p-5"
                    >
                      <div className="flex items-center justify-between gap-4">
                        <div className="flex items-start gap-3.5 min-w-0">
                          <span className="flex h-8 w-8 xl:h-9 xl:w-9 shrink-0 items-center justify-center rounded-full bg-[var(--accent)] font-mono text-[14px] font-medium text-white">
                            0{item.rank}
                          </span>
                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-2.5">
                              <span className="font-display text-[17px] xl:text-[20px] font-medium text-[var(--foreground)]">
                                {item.sourceTitle}
                              </span>
                              <span className="font-body text-[14px] font-medium text-[var(--accent-amber)]">
                                {item.relevanceLabel}
                              </span>
                            </div>
                            <p className="mt-1 line-clamp-2 font-body text-[14.5px] xl:text-[15.5px] leading-[1.45] text-[var(--foreground-secondary)]">
                              {item.excerpt}
                            </p>
                          </div>
                        </div>

                        <div className="w-40 xl:w-48 shrink-0 space-y-1.5">
                          {[
                            { label: 'Semantic', val: item.signals.semanticAlignment },
                            { label: 'Coverage', val: item.signals.conceptCoverage },
                            { label: 'Clarity', val: item.signals.sourceClarity },
                          ].map((sig) => (
                            <div key={sig.label} className="flex items-center gap-2">
                              <span className="w-20 font-body text-[14px] text-[var(--foreground-muted)]">
                                {sig.label}
                              </span>
                              <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-[var(--glass-subtle)]">
                                <div
                                  className="h-full rounded-full bg-[var(--accent)]"
                                  style={{
                                    width: `${Math.round(sig.val * Math.max(0.25, rankBarRatio))}%`,
                                  }}
                                />
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* ======================== SCENE 06 — RESPOND ======================== */}
            <div
              className={cn(
                'stage-layer-5 absolute inset-0 flex flex-col items-center justify-center opacity-0',
                stageIndex !== 5 && 'pointer-events-none'
              )}
            >
              <div className="w-full max-w-4xl">
                <div className="mb-3 text-center xl:mb-4">
                  <p className="font-body text-[15px] font-medium text-[var(--accent-amber)]">
                    Step 06 · Respond
                  </p>
                  <h3 className="mt-1 font-display text-[length:var(--fs-subheading)] font-normal leading-[1.1] tracking-[-0.03em] text-[var(--foreground)]">
                    Source-grounded answer ready to inspect.
                  </h3>
                </div>

                <div className="grid grid-cols-12 gap-4 xl:gap-5">
                  <div className="glass-optical col-span-7 rounded-3xl p-5 xl:p-6">
                    <div className="mb-3 flex items-center justify-between gap-2 border-b border-[var(--border)] pb-3">
                      <span className="inline-flex items-center gap-2 font-body text-[15px] font-medium text-[var(--foreground)]">
                        <Sparkles className="h-4 w-4 text-[var(--accent)]" aria-hidden="true" />
                        <span>Grounded synthesis</span>
                      </span>
                      <span className="inline-flex items-center gap-1.5 font-body text-[14px] text-[var(--success)]">
                        <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                        <span>{question.rankedPassages.length} cited sources</span>
                      </span>
                    </div>

                    <div className="min-h-[96px] xl:min-h-[120px] font-body text-[15.5px] xl:text-[17px] leading-[1.6] text-[var(--foreground)]">
                      {answerSlices.map((seg, i) => {
                        const sliceLen = Math.max(0, visibleCharBudget - seg.start);
                        const shown = seg.text.slice(0, sliceLen);
                        const showCite = seg.citationId && sliceLen >= seg.text.length;
                        const isActive = seg.citationId === selectedCitation;
                        return (
                          <React.Fragment key={i}>
                            <span>{shown}</span>
                            {showCite && seg.citationId && (
                              <button
                                type="button"
                                data-autoplay-exempt="true"
                                onClick={() =>
                                  setCitationChoice({
                                    questionId: question.id,
                                    citationId: seg.citationId!,
                                  })
                                }
                                className={cn(
                                  'mx-1 inline-flex cursor-pointer items-center rounded-md px-2 py-0.5 align-baseline font-mono text-[14px] transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]',
                                  isActive
                                    ? 'bg-[var(--accent)] text-white shadow-[0_0_12px_var(--ambient-glow)]'
                                    : 'bg-[var(--accent-soft)] text-[var(--accent-ice)] hover:bg-[var(--accent)] hover:text-white'
                                )}
                                aria-label={`Inspect source ${seg.citationId}`}
                              >
                                [{seg.citationId}]
                              </button>
                            )}
                          </React.Fragment>
                        );
                      })}
                    </div>

                    <div className="mt-4 flex flex-wrap items-center justify-between gap-2.5 border-t border-[var(--border)] pt-3.5">
                      <div className="flex flex-wrap items-center gap-1.5">
                        {question.rankedPassages.map((p) => (
                          <button
                            key={p.citationId}
                            type="button"
                            data-autoplay-exempt="true"
                            onClick={() =>
                              setCitationChoice({
                                questionId: question.id,
                                citationId: p.citationId,
                              })
                            }
                            className={cn(
                              'cursor-pointer rounded-full border px-2.5 py-1 font-mono text-[14px] transition-all',
                              selectedCitation === p.citationId
                                ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--foreground)]'
                                : 'border-[var(--border)] text-[var(--foreground-secondary)] hover:text-[var(--foreground)]'
                            )}
                          >
                            [{p.citationId}] {p.domain.split('/')[0]}
                          </button>
                        ))}
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          data-autoplay-exempt="true"
                          onClick={onExploreAnother}
                          className="btn-secondary-glass inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[var(--border)] px-3.5 py-1.5 font-body text-[14px] text-[var(--foreground)] transition-colors hover:border-[var(--accent)]"
                        >
                          <ArrowUp className="h-3.5 w-3.5" />
                          <span>Explore another</span>
                        </button>
                        <button
                          type="button"
                          data-autoplay-exempt="true"
                          onClick={onJoinWaitlist}
                          className="btn-primary-gloss inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-[var(--accent)] px-4 py-1.5 font-body text-[14px] font-medium text-white hover:brightness-110"
                        >
                          <span>Join Waitlist</span>
                          <ArrowRight className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Interactive Source Card with 3D Cursor Tilt */}
                  <div
                    ref={sourceCardRef}
                    onPointerMove={handleSourceCardMove}
                    onPointerLeave={handleSourceCardLeave}
                    className="glass-frosted col-span-5 flex flex-col justify-between rounded-3xl p-5 xl:p-6 transition-transform duration-200 will-change-transform"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-2 font-body text-[14px] font-medium text-[var(--accent-amber)]">
                          <FileText className="h-4 w-4" aria-hidden="true" />
                          <span>Source [{highlightedPassage.citationId}]</span>
                        </span>
                        <span className="font-mono text-[14px] text-[var(--foreground-muted)]">
                          Rank 0{highlightedPassage.rank}
                        </span>
                      </div>

                      <h4 className="mt-2.5 font-display text-[18px] xl:text-[20px] font-medium leading-[1.28] text-[var(--foreground)]">
                        {highlightedPassage.sourceTitle}
                      </h4>

                      <p className="mt-1 inline-flex items-center gap-1.5 font-mono text-[14px] text-[var(--accent-ice)]">
                        <span className="truncate">{highlightedPassage.domain}</span>
                        <ExternalLink className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      </p>

                      <blockquote className="mt-3 rounded-2xl border border-[var(--glass-border)] bg-[var(--glass-subtle)] p-3.5 font-body text-[14.5px] xl:text-[15.5px] leading-[1.5] text-[var(--foreground-secondary)]">
                        &ldquo;{highlightedPassage.excerpt}&rdquo;
                      </blockquote>
                    </div>

                    <p className="mt-3 font-body text-[14px] text-[var(--foreground-muted)]">
                      Every snippet traces to its page slice.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Desktop 264px Side-by-Side Pipeline Navigator */}
          <ExperienceProgress
            variant="desktop"
            activeStageIndex={stageIndex}
            progress={progress}
            onJumpToStage={(idx) => {
              const target = STAGE_BOUNDS[idx]?.jump ?? 0;
              onJumpToStageProgress(target);
            }}
          />
        </div>
      </div>

      {/* Floating Playback Controls visible when stage is in view or autoplay running */}
      <PlaybackControls
        mode={mode}
        visible={stageVisible || mode === 'autoplay'}
        onPause={onPause}
        onResume={onResume}
        onReplay={onReplay}
        onSkip={onSkip}
      />
    </section>
  );
}
