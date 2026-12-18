'use client';

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { CAPABILITIES_CONTENT, type CapabilityStatus } from '@/data/capabilities';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { cn } from '@/lib/utils';

function statusBadgeStyle(status: CapabilityStatus): string {
  if (status === 'In development') {
    return 'border-[var(--accent)]/40 bg-[var(--accent-soft)] text-[var(--accent)]';
  }
  if (status === 'Planned') {
    return 'border-[var(--accent-amber)]/40 bg-[var(--accent-amber)]/10 text-[var(--accent-amber)]';
  }
  return 'border-[var(--border)] text-[var(--foreground-secondary)]';
}

function CapabilityVisual({ index, active }: { index: number; active: boolean }) {
  // Subtle, purposeful open technical visualizations rather than boxed cards
  if (index === 0) {
    return (
      <div className="flex flex-col gap-2.5 border-l-2 border-[var(--accent)]/35 pl-5 py-1">
        {['Growing web index', 'Topic & sector clustering', 'Canonical source URLs'].map((row, i) => (
          <div
            key={row}
            className={cn(
              'flex items-center justify-between gap-4 border-b border-[var(--border)] pb-2.5 font-body text-[15px] transition-colors last:border-b-0 last:pb-0',
              active ? 'text-[var(--foreground)]' : 'text-[var(--foreground-secondary)]'
            )}
          >
            <span>{row}</span>
            <span className="font-mono text-[14px] text-[var(--accent)]">0{i + 1}</span>
          </div>
        ))}
      </div>
    );
  }

  if (index === 1) {
    return (
      <div className="flex flex-wrap gap-2.5">
        {['Intent detection', 'Related entities', 'Hybrid relevance', 'Contextual ranking'].map(
          (chip, i) => (
            <span
              key={chip}
              className={cn(
                'rounded-full border px-4 py-2 font-body text-[15px] transition-all duration-300',
                active && i < 2
                  ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--foreground)]'
                  : 'border-[var(--border)] text-[var(--foreground-secondary)]'
              )}
            >
              {chip}
            </span>
          )
        )}
      </div>
    );
  }

  if (index === 2) {
    return (
      <div className="space-y-2 font-mono text-[14px]">
        <div className="flex items-center justify-between rounded-xl border border-[var(--accent)]/40 bg-[var(--accent-soft)] px-4 py-2.5 text-[var(--foreground)]">
          <span>title + headings</span>
          <span className="text-[var(--accent)]">structured</span>
        </div>
        <div className="flex items-center justify-between rounded-xl border border-[var(--border)] px-4 py-2.5 text-[var(--foreground-muted)]">
          <span>navigation + cookie chrome</span>
          <span>dropped</span>
        </div>
      </div>
    );
  }

  if (index === 3) {
    return (
      <div className="border-l-2 border-[var(--accent-amber)]/45 pl-5 font-body text-[16px] leading-[1.6] text-[var(--foreground-secondary)]">
        &ldquo;Retrieved passages pass directly into response synthesis so every claim remains tied
        to its originating webpage.&rdquo;
      </div>
    );
  }

  if (index === 4) {
    return (
      <div className="flex flex-wrap items-center gap-3 font-mono text-[15px] text-[var(--foreground-secondary)]">
        <span className="rounded-xl border border-[var(--border)] px-4 py-2 text-[var(--foreground)]">
          REST Search API
        </span>
        <span className="text-[var(--accent)]">+</span>
        <span className="rounded-xl border border-[var(--border)] px-4 py-2 text-[var(--foreground)]">
          MCP Tooling
        </span>
      </div>
    );
  }

  return (
    <div className="flex flex-wrap gap-3 font-body text-[15px]">
      {['Cloud-hosted', 'Self-hosted', 'Local setups'].map((env) => (
        <span
          key={env}
          className="rounded-full border border-[var(--border)] px-4 py-1.5 text-[var(--foreground-secondary)]"
        >
          {env}
        </span>
      ))}
    </div>
  );
}

export function CapabilitiesSection() {
  const reducedMotion = useReducedMotion();
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const { heading, subhead, items } = CAPABILITIES_CONTENT;

  return (
    <section
      id="capabilities"
      aria-label="Core Capabilities"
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

        {/* Open Alternating Left-Right Editorial Rows (minimal glass usage) */}
        <div className="mt-16 divide-y divide-[var(--border)] border-t border-b border-[var(--border)]">
          {items.map((item, idx) => {
            const flip = idx % 2 === 1;
            const active = hoveredIdx === idx;

            return (
              <motion.article
                key={item.number}
                onMouseEnter={() => setHoveredIdx(idx)}
                onMouseLeave={() => setHoveredIdx(null)}
                initial={
                  reducedMotion
                    ? false
                    : { opacity: 0, x: flip ? 28 : -28 }
                }
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true, amount: 0.25 }}
                transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
                className="grid grid-cols-1 items-center gap-8 py-10 sm:py-12 lg:grid-cols-12 lg:gap-14"
              >
                {/* Copy column (alternates left/right on lg+) */}
                <div className={cn('lg:col-span-7', flip && 'lg:order-2')}>
                  <div className="flex flex-wrap items-center gap-3.5">
                    <span className="font-mono text-[15px] text-[var(--accent-amber)]">
                      {item.number}
                    </span>
                    <span
                      className={cn(
                        'rounded-full border px-3.5 py-1 font-body text-[14px] font-medium',
                        statusBadgeStyle(item.status)
                      )}
                    >
                      {item.status}
                    </span>
                  </div>

                  <h3 className="mt-4 font-display text-[clamp(26px,2.8vw,38px)] font-medium leading-[1.12] tracking-[-0.025em] text-[var(--foreground)]">
                    {item.title}
                  </h3>

                  <p className="mt-3 max-w-xl font-body text-[18px] leading-[1.6] text-[var(--foreground-secondary)]">
                    {item.summary}
                  </p>

                  <ul className="mt-5 grid grid-cols-1 gap-x-6 gap-y-2 sm:grid-cols-2">
                    {item.points.map((pt) => (
                      <li
                        key={pt}
                        className="flex items-start gap-2.5 font-body text-[16px] leading-[1.5] text-[var(--foreground-secondary)]"
                      >
                        <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--accent)]" />
                        <span>{pt}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Open Technical Visual column */}
                <div className={cn('lg:col-span-5', flip && 'lg:order-1')}>
                  <CapabilityVisual index={idx} active={active} />
                </div>
              </motion.article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
