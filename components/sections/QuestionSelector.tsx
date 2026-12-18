'use client';

import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, Search } from 'lucide-react';
import { DEMO_QUESTIONS, type QuestionId } from '@/data/searchDemo';
import { QUESTION_SELECTOR_CONTENT } from '@/data/capabilities';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { cn } from '@/lib/utils';

interface QuestionSelectorProps {
  selectedId: QuestionId;
  activatingId: QuestionId | null;
  onSelectQuestion: (id: QuestionId) => void;
}

const DIRECTIONAL_INITIALS = [
  { x: -32, y: 0, scale: 1 },
  { x: 32, y: 0, scale: 1 },
  { x: 0, y: 28, scale: 1 },
  { x: 0, y: 8, scale: 0.95 },
] as const;

export function QuestionSelector({
  selectedId,
  activatingId,
  onSelectQuestion,
}: QuestionSelectorProps) {
  const reducedMotion = useReducedMotion();
  const [hoveredId, setHoveredId] = useState<QuestionId | null>(null);
  const [typingState, setTypingState] = useState<{ id: QuestionId; chars: number } | null>(null);

  const activePreviewQuestion =
    DEMO_QUESTIONS.find((q) => q.id === (activatingId ?? hoveredId ?? selectedId)) ??
    DEMO_QUESTIONS[0];

  useEffect(() => {
    if (!activatingId || reducedMotion) return;
    const target = DEMO_QUESTIONS.find((q) => q.id === activatingId)?.question ?? '';
    let idx = 0;
    const id = window.setInterval(() => {
      idx += 2;
      setTypingState({ id: activatingId, chars: idx });
      if (idx >= target.length) {
        window.clearInterval(id);
      }
    }, 18);
    return () => window.clearInterval(id);
  }, [activatingId, reducedMotion]);

  const typedText = activatingId
    ? reducedMotion
      ? activePreviewQuestion.question
      : activePreviewQuestion.question.slice(
          0,
          typingState?.id === activatingId ? typingState.chars : 0
        )
    : '';

  return (
    <section
      id="explore"
      aria-label="Interactive question selector"
      className="relative overflow-x-clip bg-[var(--background)] px-[var(--page-gutter)] py-[var(--section-spacing)]"
    >
      {/* Subtle responsive blue atmospheric glow behind central search field */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-1/2 h-[440px] w-[760px] max-w-full -translate-x-1/2 -translate-y-1/2 rounded-full opacity-55 blur-3xl transition-transform duration-700"
        style={{
          background: hoveredId
            ? 'radial-gradient(circle, var(--ambient-glow) 0%, transparent 70%)'
            : 'radial-gradient(circle, var(--accent-soft) 0%, transparent 72%)',
          transform: hoveredId ? 'translate(-50%, -50%) scale(1.08)' : 'translate(-50%, -50%) scale(1)',
        }}
      />

      <div className="relative z-10 mx-auto max-w-[1440px]">
        <div className="mx-auto max-w-3xl text-center">
          <h2 className="font-display text-[length:var(--fs-heading)] font-normal leading-[1.06] tracking-[-0.03em] text-[var(--foreground)]">
            {QUESTION_SELECTOR_CONTENT.heading}
          </h2>
          <p className="mt-5 mx-auto max-w-[60ch] font-body text-[length:var(--fs-body)] leading-[1.6] text-[var(--foreground-secondary)]">
            {QUESTION_SELECTOR_CONTENT.subhead}
          </p>
        </div>

        {/* Central Frosted Search Bar Stage */}
        <motion.div
          animate={
            activatingId && !reducedMotion
              ? { rotateX: 6, scale: 0.985, y: 4 }
              : { rotateX: 0, scale: 1, y: 0 }
          }
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          style={{ transformPerspective: 1000 }}
          className="mx-auto mt-14 max-w-4xl"
        >
          <div
            className={cn(
              'glass-optical relative rounded-2xl p-5 sm:p-6 transition-all duration-300',
              activatingId &&
                'border-[var(--accent)] shadow-[0_0_0_1px_var(--accent),0_26px_70px_-20px_var(--ambient-glow)]'
            )}
          >
            <div className="flex items-center gap-4">
              <div
                className={cn(
                  'flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border transition-colors',
                  activatingId
                    ? 'border-[var(--accent)] bg-[var(--accent)] text-white'
                    : 'border-[var(--glass-border)] bg-[var(--accent-soft)] text-[var(--accent)]'
                )}
              >
                <Search className="h-5 w-5" aria-hidden="true" />
              </div>

              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-1.5 font-body text-[17px] text-[var(--foreground)] sm:text-[20px]">
                  <span className="truncate">
                    {activatingId
                      ? typedText
                      : hoveredId
                        ? activePreviewQuestion.question
                        : QUESTION_SELECTOR_CONTENT.placeholder}
                  </span>
                  {activatingId && (
                    <span
                      aria-hidden="true"
                      className="inline-block h-5 w-[2px] shrink-0 bg-[var(--accent)] animate-cursor-blink"
                    />
                  )}
                </div>
                <p className="mt-1 font-body text-[14px] text-[var(--foreground-muted)] sm:text-[15px]">
                  {activatingId
                    ? QUESTION_SELECTOR_CONTENT.statusActivating
                    : `${activePreviewQuestion.intent} · ${activePreviewQuestion.topic}`}
                </p>
              </div>
            </div>

            {/* Exiting luminous blue signal pulse on selection */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-7 left-1/2 flex -translate-x-1/2 flex-col items-center"
            >
              <span
                className={cn(
                  'h-2.5 w-2.5 rounded-full bg-[var(--accent)] transition-all duration-500',
                  activatingId
                    ? 'scale-125 opacity-100 shadow-[0_0_18px_4px_rgba(59,130,246,0.7)]'
                    : 'scale-75 opacity-0'
                )}
              />
            </div>
          </div>
        </motion.div>

        {/* Staggered Magnetic Glass Suggestions */}
        <div className="mx-auto mt-10 grid max-w-4xl grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5">
          {DEMO_QUESTIONS.map((q, idx) => {
            const isActivating = activatingId === q.id;
            const isSelected = selectedId === q.id;
            const someoneHovered = hoveredId !== null && hoveredId !== q.id;
            const otherActivating = activatingId !== null && activatingId !== q.id;
            const init = DIRECTIONAL_INITIALS[idx];

            return (
              <motion.button
                key={q.id}
                type="button"
                data-question-id={q.id}
                data-autoplay-exempt="true"
                onClick={() => onSelectQuestion(q.id)}
                onMouseEnter={() => setHoveredId(q.id)}
                onMouseLeave={() => setHoveredId(null)}
                initial={
                  reducedMotion
                    ? false
                    : { opacity: 0, x: init.x, y: init.y, scale: init.scale }
                }
                whileInView={{ opacity: 1, x: 0, y: 0, scale: 1 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{
                  duration: 0.65,
                  delay: idx * 0.08,
                  ease: [0.22, 1, 0.36, 1],
                }}
                style={{
                  transform:
                    idx === 1
                      ? 'translateY(12px)'
                      : idx === 2
                        ? 'translateY(-4px)'
                        : undefined,
                }}
                className={cn(
                  'glass-frosted group relative flex cursor-pointer items-center justify-between gap-4 rounded-2xl p-6 text-left transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]',
                  (someoneHovered || otherActivating) && 'opacity-45',
                  isActivating &&
                    'border-[var(--accent)] bg-[var(--accent-soft)] shadow-[0_18px_48px_-16px_var(--ambient-glow)]',
                  !isActivating && isSelected && 'border-[var(--glass-highlight)]',
                  'hover:opacity-100 hover:border-[var(--accent)] hover:-translate-y-1'
                )}
              >
                <div className="flex items-start gap-3.5">
                  <span className="mt-1 font-mono text-[14px] font-medium text-[var(--accent-amber)]">
                    {q.number}.
                  </span>
                  <div className="min-w-0">
                    <span className="block font-body text-[clamp(1.0625rem,1.4vw,1.25rem)] font-medium leading-[1.4] text-[var(--foreground)]">
                      {q.question}
                    </span>
                    <span className="mt-1.5 inline-block font-body text-[14px] text-[var(--foreground-muted)] sm:text-[15px]">
                      {q.topic}
                    </span>
                  </div>
                </div>

                <span
                  aria-hidden="true"
                  className={cn(
                    'flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[var(--glass-border)] transition-all duration-300',
                    'opacity-65 group-hover:translate-x-1 group-hover:border-[var(--accent)] group-hover:bg-[var(--accent)] group-hover:text-white group-hover:opacity-100'
                  )}
                >
                  <ArrowRight className="h-4 w-4" />
                </span>
              </motion.button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
