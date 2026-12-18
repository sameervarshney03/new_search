'use client';

import React, { useRef, useState } from 'react';
import Link from 'next/link';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { ArrowLeft, ArrowRight, Check, CheckCircle2, Copy, Loader2 } from 'lucide-react';
import {
  DEPLOYMENT_INTEREST_OPTIONS,
  WAITLIST_SECTION_CONTENT,
} from '@/data/capabilities';
import StarBorder from '@/components/ui/StarBorder';
import { useTheme } from '@/components/providers/ThemeProvider';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import {
  WAITLIST_ROLES,
  WAITLIST_USE_CASES,
  waitlistRegistrationSchema,
  type EmailPreferences,
} from '@/types/leedscout';
import type { z } from 'zod';
import { cn } from '@/lib/utils';

type FormValues = z.infer<typeof waitlistRegistrationSchema>;

export function WaitlistScene() {
  const { resolvedTheme } = useTheme();
  const isLight = resolvedTheme === 'light';
  const reducedMotion = useReducedMotion();
  const glassCardRef = useRef<HTMLDivElement>(null);

  const [step, setStep] = useState<1 | 2>(1);
  const [step1Error, setStep1Error] = useState<string | null>(null);
  const [deploymentInterest, setDeploymentInterest] =
    useState<(typeof DEPLOYMENT_INTEREST_OPTIONS)[number]>('Cloud');
  const [honeypot, setHoneypot] = useState('');
  const [serverError, setServerError] = useState<string | null>(null);
  const [confirmed, setConfirmed] = useState<{
    applicantId: string;
    referenceId: string;
    email: string;
    fullName: string;
    emailPreferences: EmailPreferences;
  } | null>(null);
  const [copied, setCopied] = useState(false);
  const [savingPrefs, setSavingPrefs] = useState(false);

  const {
    register,
    trigger,
    getValues,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(waitlistRegistrationSchema),
    defaultValues: {
      fullName: '',
      email: '',
      organization: '',
      role: undefined,
      useCase: undefined,
      message: '',
      consent: undefined,
    },
  });

  // Cursor-reactive optical reflection on Waitlist glass container (direct CSS vars, zero React state churn)
  const handleCardPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (reducedMotion || e.pointerType === 'touch') return;
    const card = glassCardRef.current;
    if (!card) return;
    const rect = card.getBoundingClientRect();
    card.style.setProperty('--wx', `${Math.round(e.clientX - rect.left)}px`);
    card.style.setProperty('--wy', `${Math.round(e.clientY - rect.top)}px`);
  };

  const handleContinueStep = async () => {
    setStep1Error(null);
    const valid = await trigger('email');
    if (!valid) {
      setStep1Error('Enter a valid email address, like you@company.com.');
      return;
    }
    setStep(2);
  };

  const onSubmit = async (data: FormValues) => {
    setServerError(null);
    if (honeypot) return;

    const cleanNotes = data.message?.trim() ?? '';
    const messageWithDeploy = cleanNotes
      ? `[Deployment: ${deploymentInterest}] ${cleanNotes}`
      : `[Deployment: ${deploymentInterest}]`;

    try {
      const { registerWaitlistApplicant } = await import('@/lib/services/waitlist.service');
      const result = await registerWaitlistApplicant({
        fullName: data.fullName,
        email: data.email,
        organization: data.organization,
        role: data.role,
        useCase: data.useCase,
        message: messageWithDeploy,
        consent: data.consent,
        registrationSource: 'landing-waitlist',
      });

      fetch('/api/email/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mode: 'waitlist_confirmation',
          subject: 'Welcome to the SearchEngine Waitlist',
          bodyText:
            'Thank you for joining the SearchEngine early access waitlist. Your registration is currently Pending review. Keep your Reference ID safe to check your status anytime.',
          recipients: [
            {
              id: result.applicantId,
              email: data.email,
              fullName: data.fullName,
              referenceId: result.referenceId,
            },
          ],
          includeUnsubscribe: true,
        }),
      }).catch(() => {});

      setConfirmed({
        applicantId: result.applicantId,
        referenceId: result.referenceId,
        email: data.email,
        fullName: data.fullName,
        emailPreferences: result.emailPreferences,
      });
    } catch (err) {
      setServerError(
        err instanceof Error
          ? err.message
          : 'Unable to complete registration. Please check your details and try again.'
      );
    }
  };

  const handleCopyRef = () => {
    if (!confirmed) return;
    if (navigator.clipboard) {
      navigator.clipboard.writeText(confirmed.referenceId).catch(() => {});
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  const handlePreferenceToggle = async (key: 'roadmap' | 'announcements', val: boolean) => {
    if (!confirmed) return;
    const nextPrefs: EmailPreferences = {
      ...confirmed.emailPreferences,
      [key]: val,
    };
    setConfirmed({ ...confirmed, emailPreferences: nextPrefs });
    setSavingPrefs(true);
    try {
      const { updateWaitlistEmailPreferences } = await import('@/lib/services/waitlist.service');
      await updateWaitlistEmailPreferences(confirmed.applicantId, nextPrefs);
    } catch {
      // Keep UI optimistic
    } finally {
      setSavingPrefs(false);
    }
  };

  const capturedEmail = getValues('email');

  return (
    <section
      id="waitlist"
      aria-label="Early Access Waitlist"
      className="relative z-10 scroll-mt-20 overflow-x-clip border-t border-[var(--border)] bg-[var(--background)] px-[var(--page-gutter)] py-[var(--section-spacing)]"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-1/2 h-[440px] w-[760px] max-w-full -translate-x-1/2 -translate-y-1/2 rounded-full opacity-45 blur-3xl"
        style={{
          background:
            'radial-gradient(ellipse at center, var(--ambient-glow) 0%, transparent 72%)',
        }}
      />

      <div className="relative z-10 mx-auto max-w-3xl">
        <div className="mb-12 text-center">
          <h2 className="font-display text-[clamp(36px,4.8vw,68px)] font-normal leading-[1.06] tracking-[-0.03em] text-[var(--foreground)]">
            {WAITLIST_SECTION_CONTENT.heading}
          </h2>
          <p className="mt-5 font-body text-[18px] leading-[1.65] text-[var(--foreground-secondary)] sm:text-[21px]">
            {WAITLIST_SECTION_CONTENT.subhead}
          </p>
        </div>

        {!confirmed ? (
          <div
            ref={glassCardRef}
            onPointerMove={handleCardPointerMove}
            className="glass-optical group relative overflow-hidden rounded-3xl p-7 sm:p-10"
          >
            {/* Cursor-tracking glass specular reflection */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
              style={{
                background:
                  'radial-gradient(360px circle at var(--wx, 50%) var(--wy, 20%), var(--orb-specular), transparent 70%)',
              }}
            />

            <div className="relative z-10">
              <div className="mb-7 flex items-center justify-between border-b border-[var(--border)] pb-4">
                <div className="flex items-center gap-2.5 font-body text-[15px]">
                  <span
                    className={cn(
                      'flex h-6 w-6 items-center justify-center rounded-full font-mono text-[14px]',
                      step === 1
                        ? 'bg-[var(--accent)] text-white'
                        : 'bg-[var(--accent-soft)] text-[var(--accent)]'
                    )}
                  >
                    1
                  </span>
                  <span
                    className={
                      step === 1 ? 'font-medium text-[var(--foreground)]' : 'text-[var(--foreground-muted)]'
                    }
                  >
                    Email
                  </span>
                  <span className="text-[var(--foreground-muted)]">/</span>
                  <span
                    className={cn(
                      'flex h-6 w-6 items-center justify-center rounded-full font-mono text-[14px]',
                      step === 2
                        ? 'bg-[var(--accent)] text-white'
                        : 'border border-[var(--border)] text-[var(--foreground-muted)]'
                    )}
                  >
                    2
                  </span>
                  <span
                    className={
                      step === 2 ? 'font-medium text-[var(--foreground)]' : 'text-[var(--foreground-muted)]'
                    }
                  >
                    Profile &amp; Use Case
                  </span>
                </div>

                <span className="font-mono text-[14px] text-[var(--foreground-muted)]">
                  Step {step} of 2
                </span>
              </div>

              <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-6" noValidate>
                {step === 1 ? (
                  <>
                    <label className="flex flex-col gap-2.5">
                      <span className="font-body text-[15px] font-medium text-[var(--foreground)]">
                        Work or personal email address *
                      </span>
                      <div className="flex flex-col gap-3 sm:flex-row">
                        <input
                          type="email"
                          placeholder="you@company.com"
                          autoComplete="email"
                          {...register('email')}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                              e.preventDefault();
                              void handleContinueStep();
                            }
                          }}
                          className="flex-1 rounded-2xl border border-[var(--glass-border)] bg-[var(--glass-subtle)] px-4 py-3.5 font-body text-[16px] text-[var(--foreground)] placeholder:text-[var(--foreground-muted)] transition-shadow focus:border-[var(--accent)] focus:shadow-[0_0_0_3px_var(--accent-soft)] focus:outline-none"
                        />
                        <button
                          type="button"
                          onClick={handleContinueStep}
                          className="btn-primary-gloss group/btn inline-flex cursor-pointer items-center justify-center gap-2 rounded-2xl bg-[var(--accent)] px-7 py-3.5 font-body text-[16px] font-medium text-white shadow-[0_10px_28px_-8px_rgba(59,130,246,0.5)] transition-all hover:brightness-110 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
                        >
                          <span>Continue</span>
                          <ArrowRight
                            className="h-4 w-4 transition-transform group-hover/btn:translate-x-0.5"
                            aria-hidden="true"
                          />
                        </button>
                      </div>
                      {(step1Error || errors.email) && (
                        <span role="alert" className="text-[14px] text-[var(--error)]">
                          {step1Error || errors.email?.message}
                        </span>
                      )}
                    </label>

                    <p className="font-body text-[15px] leading-[1.6] text-[var(--foreground-muted)]">
                      {WAITLIST_SECTION_CONTENT.privacyNote}
                    </p>
                  </>
                ) : (
                  <>
                    <div className="glass-subtle flex flex-wrap items-center justify-between gap-2 rounded-2xl px-4 py-3">
                      <div className="flex items-center gap-2.5">
                        <span className="font-body text-[14px] text-[var(--foreground-muted)]">
                          Email:
                        </span>
                        <span className="font-body text-[16px] font-medium text-[var(--foreground)]">
                          {capturedEmail}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => setStep(1)}
                        className="inline-flex cursor-pointer items-center gap-1.5 font-body text-[14px] font-medium text-[var(--accent)] hover:underline"
                      >
                        <ArrowLeft className="h-3.5 w-3.5" />
                        <span>Edit</span>
                      </button>
                    </div>

                    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                      <label className="flex flex-col gap-2">
                        <span className="font-body text-[15px] font-medium text-[var(--foreground)]">
                          Full Name *
                        </span>
                        <input
                          type="text"
                          placeholder="Elena Vance"
                          {...register('fullName')}
                          className="rounded-xl border border-[var(--glass-border)] bg-[var(--glass-subtle)] px-4 py-3 font-body text-[16px] text-[var(--foreground)] placeholder:text-[var(--foreground-muted)] transition-shadow focus:border-[var(--accent)] focus:shadow-[0_0_0_3px_var(--accent-soft)] focus:outline-none"
                        />
                        {errors.fullName && (
                          <span className="text-[14px] text-[var(--error)]">
                            {errors.fullName.message}
                          </span>
                        )}
                      </label>

                      <label className="flex flex-col gap-2">
                        <span className="font-body text-[15px] font-medium text-[var(--foreground)]">
                          Company / Organization (Optional)
                        </span>
                        <input
                          type="text"
                          placeholder="Vance AI Labs"
                          {...register('organization')}
                          className="rounded-xl border border-[var(--glass-border)] bg-[var(--glass-subtle)] px-4 py-3 font-body text-[16px] text-[var(--foreground)] placeholder:text-[var(--foreground-muted)] transition-shadow focus:border-[var(--accent)] focus:shadow-[0_0_0_3px_var(--accent-soft)] focus:outline-none"
                        />
                      </label>
                    </div>

                    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                      <label className="flex flex-col gap-2">
                        <span className="font-body text-[15px] font-medium text-[var(--foreground)]">
                          Role *
                        </span>
                        <select
                          {...register('role')}
                          defaultValue=""
                          className="rounded-xl border border-[var(--glass-border)] bg-[var(--surface)] px-4 py-3 font-body text-[16px] text-[var(--foreground)] transition-shadow focus:border-[var(--accent)] focus:shadow-[0_0_0_3px_var(--accent-soft)] focus:outline-none"
                        >
                          <option value="" disabled>
                            Select your role
                          </option>
                          {WAITLIST_ROLES.map((r) => (
                            <option key={r} value={r}>
                              {r}
                            </option>
                          ))}
                        </select>
                        {errors.role && (
                          <span className="text-[14px] text-[var(--error)]">{errors.role.message}</span>
                        )}
                      </label>

                      <label className="flex flex-col gap-2">
                        <span className="font-body text-[15px] font-medium text-[var(--foreground)]">
                          Primary Use Case *
                        </span>
                        <select
                          {...register('useCase')}
                          defaultValue=""
                          className="rounded-xl border border-[var(--glass-border)] bg-[var(--surface)] px-4 py-3 font-body text-[16px] text-[var(--foreground)] transition-shadow focus:border-[var(--accent)] focus:shadow-[0_0_0_3px_var(--accent-soft)] focus:outline-none"
                        >
                          <option value="" disabled>
                            Select primary use case
                          </option>
                          {WAITLIST_USE_CASES.map((uc) => (
                            <option key={uc} value={uc}>
                              {uc}
                            </option>
                          ))}
                        </select>
                        {errors.useCase && (
                          <span className="text-[14px] text-[var(--error)]">
                            {errors.useCase.message}
                          </span>
                        )}
                      </label>
                    </div>

                    <div className="flex flex-col gap-2">
                      <span className="font-body text-[15px] font-medium text-[var(--foreground)]">
                        Deployment Interest
                      </span>
                      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                        {DEPLOYMENT_INTEREST_OPTIONS.map((opt) => (
                          <button
                            key={opt}
                            type="button"
                            onClick={() => setDeploymentInterest(opt)}
                            className={cn(
                              'cursor-pointer rounded-xl border px-3.5 py-2.5 font-body text-[15px] font-medium transition-all',
                              deploymentInterest === opt
                                ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--foreground)]'
                                : 'border-[var(--border)] bg-[var(--glass-subtle)] text-[var(--foreground-secondary)] hover:text-[var(--foreground)]'
                            )}
                          >
                            {opt}
                          </button>
                        ))}
                      </div>
                    </div>

                    <label className="flex flex-col gap-2">
                      <span className="font-body text-[15px] font-medium text-[var(--foreground)]">
                        What do you want to build or solve? (Optional)
                      </span>
                      <textarea
                        rows={3}
                        placeholder="A support assistant that cites live sources, a research workflow…"
                        {...register('message')}
                        className="rounded-xl border border-[var(--glass-border)] bg-[var(--glass-subtle)] px-4 py-3 font-body text-[16px] text-[var(--foreground)] placeholder:text-[var(--foreground-muted)] transition-shadow focus:border-[var(--accent)] focus:shadow-[0_0_0_3px_var(--accent-soft)] focus:outline-none"
                      />
                    </label>

                    <input
                      type="text"
                      value={honeypot}
                      onChange={(e) => setHoneypot(e.target.value)}
                      className="hidden"
                      tabIndex={-1}
                      autoComplete="off"
                      aria-hidden="true"
                    />

                    <label className="flex cursor-pointer items-start gap-3">
                      <input
                        type="checkbox"
                        {...register('consent')}
                        className="mt-1 h-4 w-4 rounded border-[var(--glass-border)] bg-[var(--glass-subtle)] text-[var(--accent)] focus:ring-[var(--accent)]"
                      />
                      <span className="font-body text-[15px] leading-relaxed text-[var(--foreground-secondary)]">
                        I agree to the{' '}
                        <Link
                          href="/privacy"
                          prefetch={false}
                          className="text-[var(--accent)] hover:underline"
                        >
                          Privacy Policy
                        </Link>{' '}
                        and consent to receiving waitlist status updates and early-access announcements.
                      </span>
                    </label>
                    {errors.consent && (
                      <span className="text-[14px] text-[var(--error)]">
                        {errors.consent.message}
                      </span>
                    )}

                    {serverError && (
                      <div
                        role="alert"
                        className="rounded-xl border border-[var(--error)]/40 bg-[var(--error)]/10 px-4 py-3 font-body text-[14px] text-[var(--error)]"
                      >
                        {serverError}
                      </div>
                    )}

                    <div className="flex justify-center pt-1">
                      <StarBorder
                        type="submit"
                        disabled={isSubmitting}
                        color={isLight ? '#93c5fd' : '#ffffff'}
                        trailColor={isLight ? '#ffffff' : '#93c5fd'}
                        backgroundColor={isLight ? 'linear-gradient(165deg, #4278f5 0%, #245ce1 45%, #1745c2 100%)' : undefined}
                        textColor={isLight ? '#ffffff' : undefined}
                        borderColor={isLight ? 'rgba(255, 255, 255, 0.45)' : undefined}
                        duration={4}
                        direction="clockwise"
                        stars={1}
                        trailLength={0.3}
                        thickness={1}
                        radius={14}
                        glow={isLight ? 0.35 : 0.55}
                        hover="lap"
                        sparkle={false}
                        clickPulse
                        theme={isLight ? 'light' : 'dark'}
                        className="btn-primary-gloss w-full"
                      >
                        {isSubmitting ? (
                          <>
                            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                            <span>Registering...</span>
                          </>
                        ) : (
                          <>
                            <span>{WAITLIST_SECTION_CONTENT.ctaLabel}</span>
                            <ArrowRight className="h-4 w-4" aria-hidden="true" />
                          </>
                        )}
                      </StarBorder>
                    </div>
                  </>
                )}

                <p className="text-center font-body text-[15px] text-[var(--foreground-secondary)]">
                  Already registered?{' '}
                  <Link href="/status" prefetch={false} className="editorial-link text-[var(--accent)]">
                    Check your waitlist status
                  </Link>
                </p>
              </form>
            </div>
          </div>
        ) : (
          <div
            role="status"
            aria-live="polite"
            className="glass-optical flex flex-col items-center gap-6 rounded-3xl p-8 text-center sm:p-10"
          >
            <div className="flex h-14 w-14 items-center justify-center rounded-full border border-[var(--success)]/40 bg-[var(--success)]/15 text-[var(--success)]">
              <CheckCircle2 className="h-7 w-7" aria-hidden="true" />
            </div>

            <div className="flex flex-col gap-2">
              <h3 className="font-display text-3xl font-normal text-[var(--foreground)]">
                You&apos;re on the list!
              </h3>
              <p className="max-w-lg font-body text-[16px] text-[var(--foreground-secondary)]">
                Thank you for joining the SearchEngine waitlist. Your registration is saved with
                status <strong className="text-[var(--foreground)]">Pending</strong> for review.
              </p>
            </div>

            <div className="glass-subtle flex w-full flex-col items-center justify-between gap-3 rounded-xl p-4 sm:flex-row">
              <div className="flex flex-col items-start">
                <span className="font-body text-[14px] text-[var(--foreground-muted)]">
                  Waitlist Reference ID
                </span>
                <span className="font-mono text-[16px] text-[var(--accent-amber)] tabular-nums">
                  {confirmed.referenceId}
                </span>
              </div>
              <button
                type="button"
                onClick={handleCopyRef}
                className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-[var(--glass-border)] bg-[var(--surface)] px-4 py-2 font-body text-[14px] text-[var(--foreground)] transition-colors hover:border-[var(--accent)]"
              >
                {copied ? (
                  <Check className="h-4 w-4 text-[var(--success)]" aria-hidden="true" />
                ) : (
                  <Copy className="h-4 w-4" aria-hidden="true" />
                )}
                <span>{copied ? 'Copied' : 'Copy ID'}</span>
              </button>
            </div>

            <div className="glass-subtle flex w-full flex-col gap-3 rounded-xl p-5 text-left">
              <div className="flex items-center justify-between">
                <h4 className="font-title text-[16px] font-medium text-[var(--foreground)]">
                  Email Communication Preferences
                </h4>
                {savingPrefs && (
                  <span className="font-body text-[14px] text-[var(--accent)]">Saving...</span>
                )}
              </div>

              <label className="flex cursor-pointer items-center justify-between">
                <span className="font-body text-[15px] text-[var(--foreground-secondary)]">
                  Early Access Invitations (Essential)
                </span>
                <input
                  type="checkbox"
                  checked
                  disabled
                  className="rounded border-[var(--border)] bg-[var(--surface)] text-[var(--accent)]"
                />
              </label>

              <label className="flex cursor-pointer items-center justify-between">
                <span className="font-body text-[15px] text-[var(--foreground-secondary)]">
                  Development Progress &amp; Roadmap Updates
                </span>
                <input
                  type="checkbox"
                  checked={confirmed.emailPreferences.roadmap}
                  onChange={(e) => handlePreferenceToggle('roadmap', e.target.checked)}
                  className="rounded border-[var(--border)] bg-[var(--surface)] text-[var(--accent)] focus:ring-[var(--accent)]"
                />
              </label>

              <label className="flex cursor-pointer items-center justify-between">
                <span className="font-body text-[15px] text-[var(--foreground-secondary)]">
                  Beta Launch Announcements
                </span>
                <input
                  type="checkbox"
                  checked={confirmed.emailPreferences.announcements}
                  onChange={(e) => handlePreferenceToggle('announcements', e.target.checked)}
                  className="rounded border-[var(--border)] bg-[var(--surface)] text-[var(--accent)] focus:ring-[var(--accent)]"
                />
              </label>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              <Link
                href="/status"
                prefetch={false}
                className="glass-frosted rounded-xl px-5 py-2.5 font-body text-[15px] font-medium text-[var(--foreground)] transition-colors hover:border-[var(--accent)]"
              >
                Track Registration Status
              </Link>
            </div>
          </div>
        )}

        <p className="mt-8 font-body text-[15px] leading-[1.65] text-[var(--foreground-secondary)]">
          <strong className="font-medium text-[var(--foreground)]">What to expect.</strong>{' '}
          {WAITLIST_SECTION_CONTENT.expectationNote}
        </p>
      </div>
    </section>
  );
}
