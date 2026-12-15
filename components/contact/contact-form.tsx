"use client";

import { useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { ArrowRight, Check, Loader2, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ButtonLink } from "@/components/site/button-link";

type Status = "idle" | "submitting" | "success";

const budgets = [
  "Under ₹10,000",
  "₹10,000 – ₹25,000",
  "₹25,000 – ₹50,000",
  "₹50,000 – ₹1,00,000",
  "₹1,00,000+",
  "Not decided yet",
];

export function ContactForm({
  serviceOptions,
}: {
  serviceOptions: { value: string; label: string }[];
}) {
  const searchParams = useSearchParams();
  const serviceParam = searchParams.get("service") ?? "";
  const planParam = searchParams.get("plan") ?? "";

  const matchedService = serviceOptions.find(
    (option) => option.value === serviceParam,
  );

  const initialService = matchedService
    ? matchedService.value
    : planParam
      ? `${planParam
          .split("-")
          .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
          .join(" ")} package`
      : "";

  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    company: "",
    service: initialService,
    budget: "",
    deadline: "",
    message: "",
  });
  const [consent, setConsent] = useState(false);
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState<string | null>(null);
  const websiteRef = useRef<HTMLInputElement>(null);
  const startedAt = useRef(0);

  useEffect(() => {
    startedAt.current = Date.now();
  }, []);

  function update<K extends keyof typeof form>(key: K, value: string) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    if (!consent) {
      setError("Please accept the privacy policy to continue.");
      return;
    }
    setStatus("submitting");
    try {
      const response = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          consent,
          website: websiteRef.current?.value ?? "",
          startedAt: startedAt.current,
          source: "contact-page",
        }),
      });
      const data = (await response.json().catch(() => ({}))) as {
        error?: string;
      };
      if (!response.ok) {
        throw new Error(
          data.error || "Something went wrong. Please try again.",
        );
      }
      setStatus("success");
    } catch (submitError) {
      setStatus("idle");
      setError(
        submitError instanceof Error
          ? submitError.message
          : "Something went wrong. Please try again.",
      );
    }
  }

  if (status === "success") {
    return (
      <div className="rounded-[1.6rem] border border-border bg-card/50 p-8 text-center sm:p-12">
        <span className="mx-auto grid size-14 place-items-center rounded-full border border-emerald-500/30 bg-emerald-500/10 text-emerald-600 dark:text-emerald-300">
          <Check className="size-6" />
        </span>
        <h2 className="mt-6 font-heading text-2xl font-medium tracking-[-0.03em] sm:text-3xl">
          Message received.
        </h2>
        <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-muted-foreground">
          Thank you for the detail. You will receive a confirmation email
          shortly, and a reply with any clarifying questions or a suggested next
          step.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <ButtonLink href="/projects" variant="outline">
            Browse the work
          </ButtonLink>
          <ButtonLink href="/services" variant="ghost">
            Explore services
          </ButtonLink>
        </div>
      </div>
    );
  }

  const submitting = status === "submitting";

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="rounded-[1.6rem] border border-border bg-card/30 p-5 sm:p-7"
    >
      <div className="flex items-center justify-between gap-4">
        <div>
          <p className="kicker">Project brief</p>
          <h2 className="mt-2 font-heading text-xl font-medium tracking-[-0.025em]">
            Start with the essentials.
          </h2>
        </div>
        <Send className="size-5 text-muted-foreground" />
      </div>

      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="contact-name" className="field-label">
            Full name
          </label>
          <input
            id="contact-name"
            className="field-input"
            autoComplete="name"
            value={form.name}
            onChange={(event) => update("name", event.target.value)}
            required
            maxLength={80}
          />
        </div>
        <div>
          <label htmlFor="contact-email" className="field-label">
            Email
          </label>
          <input
            id="contact-email"
            type="email"
            className="field-input"
            autoComplete="email"
            value={form.email}
            onChange={(event) => update("email", event.target.value)}
            required
            maxLength={160}
          />
        </div>
        <div>
          <label htmlFor="contact-phone" className="field-label">
            Phone / WhatsApp{" "}
            <span className="font-normal text-muted-foreground">(optional)</span>
          </label>
          <input
            id="contact-phone"
            className="field-input"
            autoComplete="tel"
            value={form.phone}
            onChange={(event) => update("phone", event.target.value)}
            maxLength={24}
          />
        </div>
        <div>
          <label htmlFor="contact-company" className="field-label">
            Company{" "}
            <span className="font-normal text-muted-foreground">(optional)</span>
          </label>
          <input
            id="contact-company"
            className="field-input"
            autoComplete="organization"
            value={form.company}
            onChange={(event) => update("company", event.target.value)}
            maxLength={120}
          />
        </div>
        <div>
          <label htmlFor="contact-service" className="field-label">
            What do you need?
          </label>
          <select
            id="contact-service"
            className="field-input"
            value={form.service}
            onChange={(event) => update("service", event.target.value)}
          >
            <option value="">Select a service</option>
            {serviceOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
            <option value="Custom / not sure yet">Custom / not sure yet</option>
          </select>
        </div>
        <div>
          <label htmlFor="contact-budget" className="field-label">
            Budget range
          </label>
          <select
            id="contact-budget"
            className="field-input"
            value={form.budget}
            onChange={(event) => update("budget", event.target.value)}
          >
            <option value="">Select a range</option>
            {budgets.map((budget) => (
              <option key={budget} value={budget}>
                {budget}
              </option>
            ))}
          </select>
        </div>
        <div className="sm:col-span-2">
          <label htmlFor="contact-deadline" className="field-label">
            Ideal timeline{" "}
            <span className="font-normal text-muted-foreground">(optional)</span>
          </label>
          <input
            id="contact-deadline"
            className="field-input"
            placeholder="e.g. launch in 6 weeks, or flexible"
            value={form.deadline}
            onChange={(event) => update("deadline", event.target.value)}
            maxLength={80}
          />
        </div>
        <div className="sm:col-span-2">
          <label htmlFor="contact-message" className="field-label">
            Project details
          </label>
          <textarea
            id="contact-message"
            className="field-input min-h-[150px] resize-y"
            value={form.message}
            onChange={(event) => update("message", event.target.value)}
            required
            minLength={10}
            maxLength={4000}
            placeholder="What are you building, who is it for, and what would a good outcome look like?"
          />
        </div>
      </div>

      <input
        ref={websiteRef}
        type="text"
        name="website"
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
        className="hidden"
      />

      <label className="mt-5 flex cursor-pointer items-start gap-3 text-[12px] leading-relaxed text-muted-foreground">
        <input
          type="checkbox"
          checked={consent}
          onChange={(event) => setConsent(event.target.checked)}
          className="mt-0.5 size-4 shrink-0 accent-[var(--primary)]"
          required
        />
        <span>
          I agree to the{" "}
          <Link
            href="/privacy-policy"
            className="text-foreground underline decoration-border underline-offset-4 hover:text-primary"
          >
            privacy policy
          </Link>{" "}
          and consent to being contacted about this project.
        </span>
      </label>

      {error && (
        <p
          role="alert"
          className="mt-4 rounded-lg border border-red-500/25 bg-red-500/10 px-3.5 py-2.5 text-[12px] leading-relaxed text-red-600 dark:text-red-300"
        >
          {error}
        </p>
      )}

      <Button
        type="submit"
        variant="brand"
        size="lg"
        className="mt-6 w-full"
        disabled={submitting}
      >
        {submitting ? (
          <>
            <Loader2 className="size-4 animate-spin" />
            Sending
          </>
        ) : (
          <>
            Send project brief
            <ArrowRight className="size-4" />
          </>
        )}
      </Button>
      <p className="mt-3 text-center text-[10px] leading-relaxed text-muted-foreground">
        Your brief is used only to respond to this enquiry. No newsletters, no
        resale.
      </p>
    </form>
  );
}
