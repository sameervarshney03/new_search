'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { ArrowRight, Check, CheckCircle2, Copy, Loader2 } from 'lucide-react';
import { SEARCH_ENGINE_CONTENT } from '@/data/marketing-content';
import StarBorder from '@/components/ui/StarBorder';
import {
  WAITLIST_ROLES,
  WAITLIST_USE_CASES,
  waitlistRegistrationSchema,
  type EmailPreferences,
} from '@/types/leedscout';
import type { z } from 'zod';

type FormValues = z.infer<typeof waitlistRegistrationSchema>;

export function WaitlistScene() {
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

  const onSubmit = async (data: FormValues) => {
    setServerError(null);
    if (honeypot) return;

    try {
      const { registerWaitlistApplicant } = await import('@/lib/services/waitlist.service');
      const result = await registerWaitlistApplicant({
        fullName: data.fullName,
        email: data.email,
        organization: data.organization,
        role: data.role,
        useCase: data.useCase,
        message: data.message,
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

  return (
    <section
      id="waitlist"
      aria-label="Early Access Waitlist"
      className="relative z-10 scroll-mt-20 border-t border-[#AFC8FA]/12 bg-[#08090F] py-24 sm:py-32"
    >
      <div className="mx-auto max-w-2xl px-6">
        <div className="mb-12 text-center">
          <h2 className="font-display text-[clamp(32px,4.2vw,52px)] font-normal leading-[1.08] tracking-[-0.03em] text-[#F2F0EA]">
            Get early access to <span className="text-[#AFC8FA]">SearchEngine</span>.
          </h2>

          <p className="mt-4 font-body text-[16px] leading-[1.6] text-[#B3B9C7] sm:text-[17px]">
            {SEARCH_ENGINE_CONTENT.closing.body2}
          </p>
        </div>

        {!confirmed ? (
          <div className="rounded-2xl border border-[#AFC8FA]/15 bg-[#151C2C] p-6 sm:p-9">
            <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-5" noValidate>
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <label className="flex flex-col gap-1.5">
                  <span className="font-body text-xs font-medium text-[#F2F0EA]">
                    Full Name *
                  </span>
                  <input
                    type="text"
                    placeholder="Elena Vance"
                    {...register('fullName')}
                    className="rounded-lg border border-[#AFC8FA]/15 bg-[#0D1220] px-3.5 py-2.5 font-body text-sm text-[#F2F0EA] placeholder:text-[#939BAC] focus:border-[#AFC8FA] focus:outline-none"
                  />
                  {errors.fullName && (
                    <span className="text-xs text-[#F7768E]">{errors.fullName.message}</span>
                  )}
                </label>

                <label className="flex flex-col gap-1.5">
                  <span className="font-body text-xs font-medium text-[#F2F0EA]">
                    Email Address *
                  </span>
                  <input
                    type="email"
                    placeholder="elena@company.com"
                    {...register('email')}
                    className="rounded-lg border border-[#AFC8FA]/15 bg-[#0D1220] px-3.5 py-2.5 font-body text-sm text-[#F2F0EA] placeholder:text-[#939BAC] focus:border-[#AFC8FA] focus:outline-none"
                  />
                  {errors.email && (
                    <span className="text-xs text-[#F7768E]">{errors.email.message}</span>
                  )}
                </label>
              </div>

              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <label className="flex flex-col gap-1.5">
                  <span className="font-body text-xs font-medium text-[#F2F0EA]">
                    Company / Organization (Optional)
                  </span>
                  <input
                    type="text"
                    placeholder="Vance AI Labs"
                    {...register('organization')}
                    className="rounded-lg border border-[#AFC8FA]/15 bg-[#0D1220] px-3.5 py-2.5 font-body text-sm text-[#F2F0EA] placeholder:text-[#939BAC] focus:border-[#AFC8FA] focus:outline-none"
                  />
                </label>

                <label className="flex flex-col gap-1.5">
                  <span className="font-body text-xs font-medium text-[#F2F0EA]">Role *</span>
                  <select
                    {...register('role')}
                    defaultValue=""
                    className="rounded-lg border border-[#AFC8FA]/15 bg-[#0D1220] px-3.5 py-2.5 font-body text-sm text-[#F2F0EA] focus:border-[#AFC8FA] focus:outline-none"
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
                    <span className="text-xs text-[#F7768E]">{errors.role.message}</span>
                  )}
                </label>
              </div>

              <label className="flex flex-col gap-1.5">
                <span className="font-body text-xs font-medium text-[#F2F0EA]">
                  Intended Use Case *
                </span>
                <select
                  {...register('useCase')}
                  defaultValue=""
                  className="rounded-lg border border-[#AFC8FA]/15 bg-[#0D1220] px-3.5 py-2.5 font-body text-sm text-[#F2F0EA] focus:border-[#AFC8FA] focus:outline-none"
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
                  <span className="text-xs text-[#F7768E]">{errors.useCase.message}</span>
                )}
              </label>

              <label className="flex flex-col gap-1.5">
                <span className="font-body text-xs font-medium text-[#F2F0EA]">
                  What are you hoping to explore or build? (Optional)
                </span>
                <textarea
                  rows={3}
                  placeholder="Tell us about your search workflow or use case..."
                  {...register('message')}
                  className="rounded-lg border border-[#AFC8FA]/15 bg-[#0D1220] px-3.5 py-2.5 font-body text-sm text-[#F2F0EA] placeholder:text-[#939BAC] focus:border-[#AFC8FA] focus:outline-none"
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

              <label className="flex cursor-pointer items-start gap-2.5">
                <input
                  type="checkbox"
                  {...register('consent')}
                  className="mt-1 rounded border-[#AFC8FA]/25 bg-[#0D1220] text-[#305592] focus:ring-[#AFC8FA]"
                />
                <span className="font-body text-xs leading-relaxed text-[#B3B9C7]">
                  I agree to the{' '}
                  <Link href="/privacy" prefetch={false} className="text-[#AFC8FA] hover:underline">
                    Privacy Policy
                  </Link>{' '}
                  and consent to receiving waitlist status updates and early-access announcements.
                </span>
              </label>
              {errors.consent && (
                <span className="text-xs text-[#F7768E]">{errors.consent.message}</span>
              )}

              {serverError && (
                <div
                  role="alert"
                  className="rounded-lg border border-[#F7768E]/40 bg-[#38101A] px-4 py-3 font-body text-xs text-[#FFD2DA]"
                >
                  {serverError}
                </div>
              )}

              <div className="flex justify-center pt-1">
                <StarBorder
                  type="submit"
                  disabled={isSubmitting}
                  color="#ffffff"
                  trailColor="#ffffff"
                  duration={4}
                  direction="clockwise"
                  stars={1}
                  trailLength={0.3}
                  thickness={1}
                  radius={12}
                  glow={0.6}
                  hover="lap"
                  sparkle={false}
                  clickPulse
                  theme="dark"
                  className="w-full"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                      <span>Registering...</span>
                    </>
                  ) : (
                    <>
                      <span>{SEARCH_ENGINE_CONTENT.closing.cta}</span>
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </>
                  )}
                </StarBorder>
              </div>

              <p className="text-center font-body text-[13px] text-[#939BAC]">
                {SEARCH_ENGINE_CONTENT.closing.footnote}
              </p>

              <p className="text-center font-body text-xs text-[#B3B9C7]">
                Already registered?{' '}
                <Link href="/status" prefetch={false} className="text-[#AFC8FA] hover:underline">
                  Check your waitlist status
                </Link>
              </p>
            </form>
          </div>
        ) : (
          <div
            role="status"
            aria-live="polite"
            className="flex flex-col items-center gap-6 rounded-2xl border border-[#9ECE6A]/40 bg-[#0E1117]/80 p-8 text-center backdrop-blur-sm sm:p-10"
          >
            <div className="flex h-14 w-14 items-center justify-center rounded-full border border-[#9ECE6A]/40 bg-[#182911] text-[#9ECE6A]">
              <CheckCircle2 className="h-7 w-7" aria-hidden="true" />
            </div>

            <div className="flex flex-col gap-2">
              <h3 className="font-display text-2xl font-normal text-[#F2F2F0]">
                You&apos;re on the list!
              </h3>
              <p className="max-w-lg font-body text-sm text-[#8A8F98]">
                Thank you for joining the SearchEngine waitlist. Your registration is saved with
                status <strong className="text-[#F2F2F0]">Pending</strong> for review.
              </p>
            </div>

            <div className="flex w-full flex-col items-center justify-between gap-3 rounded-lg border border-white/[0.06] bg-[#05070B]/85 p-4 sm:flex-row">
              <div className="flex flex-col items-start">
                <span className="font-mono text-[11px] text-[#8A8F98]">
                  Waitlist Reference ID
                </span>
                <span className="font-mono text-sm text-[#E0AF68] tabular-nums">
                  {confirmed.referenceId}
                </span>
              </div>
              <button
                type="button"
                onClick={handleCopyRef}
                className="inline-flex items-center gap-1.5 rounded-lg border border-white/[0.08] bg-[#0E1117] px-3.5 py-2 font-mono text-xs text-[#F2F2F0] transition-colors hover:border-[#7AA2F7] cursor-pointer"
              >
                {copied ? (
                  <Check className="h-3.5 w-3.5 text-[#9ECE6A]" aria-hidden="true" />
                ) : (
                  <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                )}
                <span>{copied ? 'Copied' : 'Copy ID'}</span>
              </button>
            </div>

            <div className="flex w-full flex-col gap-3 rounded-lg border border-white/[0.06] bg-[#05070B]/85 p-5 text-left">
              <div className="flex items-center justify-between">
                <h4 className="font-title text-sm font-medium text-[#F2F2F0]">
                  Email Communication Preferences
                </h4>
                {savingPrefs && (
                  <span className="font-mono text-[11px] text-[#7AA2F7]">Saving...</span>
                )}
              </div>

              <label className="flex cursor-pointer items-center justify-between">
                <span className="font-body text-xs text-[#8A8F98]">
                  Early Access Invitations (Essential)
                </span>
                <input
                  type="checkbox"
                  checked
                  disabled
                  className="rounded border-white/[0.12] bg-[#0E1117] text-[#7AA2F7]"
                />
              </label>

              <label className="flex cursor-pointer items-center justify-between">
                <span className="font-body text-xs text-[#8A8F98]">
                  Development Progress &amp; Roadmap Updates
                </span>
                <input
                  type="checkbox"
                  checked={confirmed.emailPreferences.roadmap}
                  onChange={(e) => handlePreferenceToggle('roadmap', e.target.checked)}
                  className="rounded border-white/[0.12] bg-[#0E1117] text-[#7AA2F7] focus:ring-[#7AA2F7]"
                />
              </label>

              <label className="flex cursor-pointer items-center justify-between">
                <span className="font-body text-xs text-[#8A8F98]">
                  Beta Launch Announcements
                </span>
                <input
                  type="checkbox"
                  checked={confirmed.emailPreferences.announcements}
                  onChange={(e) => handlePreferenceToggle('announcements', e.target.checked)}
                  className="rounded border-white/[0.12] bg-[#0E1117] text-[#7AA2F7] focus:ring-[#7AA2F7]"
                />
              </label>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              <Link
                href="/status"
                prefetch={false}
                className="rounded-lg border border-white/[0.08] bg-[#080B11] px-5 py-2.5 font-body text-xs font-medium text-[#F2F2F0] transition-colors hover:border-[#7AA2F7]"
              >
                Track Registration Status
              </Link>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
