'use client';

import React from 'react';
import { PROBLEM_APPROACH_CONTENT } from '@/data/capabilities';

export function ProblemSection() {
  const { heading, lead, quote, approachTitle, approachPoints } = PROBLEM_APPROACH_CONTENT;

  return (
    <section
      id="problem"
      aria-label="The Problem and Our Approach"
      className="relative overflow-x-clip border-t border-[var(--border)] bg-[var(--background-secondary)] px-[var(--page-gutter)] py-[var(--section-spacing)]"
    >
      <div className="mx-auto max-w-[1440px]">
        <div className="max-w-3xl">
          <h2 className="font-display text-[length:var(--fs-heading)] font-normal leading-[1.06] tracking-[-0.03em] text-[var(--foreground)]">
            {heading}
          </h2>
          <p className="mt-5 max-w-[62ch] font-body text-[length:var(--fs-body)] leading-[1.65] text-[var(--foreground-secondary)]">
            {lead}
          </p>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-10 border-t border-[var(--border)] pt-10 lg:mt-16 lg:grid-cols-12 lg:gap-16 lg:pt-12">
          <div className="min-w-0 lg:col-span-6">
            <blockquote className="font-display text-[length:var(--fs-subheading)] font-normal leading-[1.18] tracking-[-0.025em] text-[var(--foreground)]">
              &ldquo;{quote}&rdquo;
            </blockquote>
          </div>

          <div className="min-w-0 lg:col-span-6">
            <h3 className="font-display text-[length:var(--fs-card-title)] font-medium leading-[1.2] tracking-[-0.02em] text-[var(--foreground)]">
              {approachTitle}
            </h3>

            <ul className="mt-6 divide-y divide-[var(--border)]">
              {approachPoints.map((pt, idx) => (
                <li
                  key={pt}
                  className="flex items-baseline gap-4 py-4 font-body text-[17px] leading-[1.55] text-[var(--foreground-secondary)] sm:text-[18px]"
                >
                  <span className="font-mono text-[14px] text-[var(--accent)]">
                    0{idx + 1}
                  </span>
                  <span className="text-[var(--foreground)]">{pt}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
