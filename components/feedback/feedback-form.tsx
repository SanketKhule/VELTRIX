"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Check, Loader2, Send, Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type State = "idle" | "submitting" | "success";

type FeedbackFormProps = {
  initial?: {
    name?: string;
    email?: string;
    company?: string;
    project?: string;
  };
  requestId?: string;
  requestToken?: string;
};

export function FeedbackForm({
  initial,
  requestId,
  requestToken,
}: FeedbackFormProps = {}) {
  const [form, setForm] = useState({
    name: initial?.name ?? "",
    email: initial?.email ?? "",
    company: initial?.company ?? "",
    project: initial?.project ?? "",
    rating: 0,
    message: "",
  });
  const [consent, setConsent] = useState(false);
  const [state, setState] = useState<State>("idle");
  const [error, setError] = useState<string | null>(null);
  const startedAt = useRef(0);
  const websiteRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    startedAt.current = Date.now();
  }, []);

  function update<K extends keyof typeof form>(key: K, value: (typeof form)[K]) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    if (!form.rating) {
      setError("Please select a star rating.");
      return;
    }
    if (!consent) {
      setError("Please consent to review and publication of your feedback.");
      return;
    }
    setState("submitting");
    try {
      const response = await fetch("/api/feedback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          consent,
          website: websiteRef.current?.value ?? "",
          startedAt: startedAt.current,
          ...(requestId && requestToken ? { requestId, requestToken } : {}),
        }),
      });
      const result = (await response.json().catch(() => ({}))) as {
        error?: string;
      };
      if (!response.ok) {
        throw new Error(result.error || "Feedback could not be submitted.");
      }
      setState("success");
    } catch (submitError) {
      setState("idle");
      setError(
        submitError instanceof Error
          ? submitError.message
          : "Feedback could not be submitted.",
      );
    }
  }

  if (state === "success") {
    return (
      <div className="rounded-[1.6rem] border border-emerald-500/25 bg-emerald-500/[0.06] p-7 text-center sm:p-9">
        <span className="mx-auto grid size-12 place-items-center rounded-full border border-emerald-500/30 bg-emerald-500/10 text-emerald-600 dark:text-emerald-300">
          <Check className="size-5" />
        </span>
        <h3 className="mt-5 font-heading text-xl font-medium">Thank you.</h3>
        <p className="mx-auto mt-3 max-w-xl text-[13px] leading-relaxed text-muted-foreground">
          Thank you for sharing your experience with VELTRIX. Your feedback has
          been submitted successfully and will appear after approval.
        </p>
      </div>
    );
  }

  const submitting = state === "submitting";
  return (
    <form
      onSubmit={submit}
      noValidate
      className="rounded-[1.6rem] border border-border bg-card/30 p-5 sm:p-7"
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="feedback-name" className="field-label">Full name</label>
          <input id="feedback-name" className="field-input" autoComplete="name" required maxLength={80} value={form.name} onChange={(event) => update("name", event.target.value)} />
        </div>
        <div>
          <label htmlFor="feedback-email" className="field-label">Email <span className="font-normal text-muted-foreground">(private)</span></label>
          <input id="feedback-email" type="email" className="field-input" autoComplete="email" required maxLength={160} value={form.email} onChange={(event) => update("email", event.target.value)} />
        </div>
        <div>
          <label htmlFor="feedback-company" className="field-label">Company <span className="font-normal text-muted-foreground">(optional)</span></label>
          <input id="feedback-company" className="field-input" autoComplete="organization" maxLength={120} value={form.company} onChange={(event) => update("company", event.target.value)} />
        </div>
        <div>
          <label htmlFor="feedback-project" className="field-label">Project or service</label>
          <input id="feedback-project" className="field-input" required maxLength={140} value={form.project} onChange={(event) => update("project", event.target.value)} />
        </div>
        <fieldset className="sm:col-span-2">
          <legend className="field-label">Your rating</legend>
          <div className="flex gap-1" role="radiogroup" aria-label="Rating out of five stars">
            {[1, 2, 3, 4, 5].map((rating) => (
              <button key={rating} type="button" role="radio" aria-checked={form.rating === rating} aria-label={`${rating} star${rating === 1 ? "" : "s"}`} onClick={() => update("rating", rating)} className={cn("grid size-10 place-items-center rounded-lg border transition-colors", rating <= form.rating ? "border-primary/35 bg-primary/10 text-primary" : "border-border text-muted-foreground hover:border-foreground/25 hover:text-foreground")}>
                <Star className="size-5" fill={rating <= form.rating ? "currentColor" : "none"} />
              </button>
            ))}
          </div>
        </fieldset>
        <div className="sm:col-span-2">
          <label htmlFor="feedback-message" className="field-label">Your feedback</label>
          <textarea id="feedback-message" className="field-input min-h-[140px] resize-y" required minLength={20} maxLength={2000} value={form.message} onChange={(event) => update("message", event.target.value)} placeholder="Tell us about your experience working with VELTRIX." />
        </div>
      </div>

      <input ref={websiteRef} type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" />
      <label className="mt-5 flex cursor-pointer items-start gap-3 text-[12px] leading-relaxed text-muted-foreground">
        <input type="checkbox" checked={consent} onChange={(event) => setConsent(event.target.checked)} className="mt-0.5 size-4 shrink-0 accent-[var(--primary)]" required />
        <span>I agree to the <Link href="/privacy-policy" className="text-foreground underline decoration-border underline-offset-4 hover:text-primary">privacy policy</Link> and consent to VELTRIX reviewing and, after approval, publicly displaying my name, company, project, rating, and feedback. My email stays private.</span>
      </label>
      {error && <p role="alert" className="mt-4 rounded-lg border border-red-500/25 bg-red-500/10 px-3.5 py-2.5 text-[12px] leading-relaxed text-red-600 dark:text-red-300">{error}</p>}
      <Button type="submit" variant="brand" size="lg" className="mt-6 w-full" disabled={submitting}>
        {submitting ? <><Loader2 className="size-4 animate-spin" />Submitting</> : <><Send className="size-4" />Submit Feedback</>}
      </Button>
    </form>
  );
}
