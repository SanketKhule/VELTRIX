"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import {
  animate,
  motion,
  useMotionValue,
  useReducedMotion,
  useTransform,
} from "motion/react";
import {
  ArrowRight,
  Check,
  Loader2,
  Minus,
  Plus,
  ShieldCheck,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { ButtonLink } from "@/components/site/button-link";
import {
  addOnOptions,
  computeEstimate,
  currencyOptions,
  deliveryOptions,
  formatMoney,
  maintenanceOption,
  projectTypeOptions,
  uiuxOptions,
  type AddOnId,
  type CurrencyId,
  type DeliveryId,
  type ProjectTypeId,
  type UiuxId,
} from "@/lib/pricing";
import { cn } from "@/lib/utils";

type Status = "idle" | "submitting" | "success";

function AnimatedMoney({
  value,
  currency,
}: {
  value: number;
  currency: CurrencyId;
}) {
  const reduceMotion = useReducedMotion();
  const animated = useMotionValue(value);
  const display = useTransform(animated, (latest) =>
    formatMoney(Math.round(latest), currency),
  );

  useEffect(() => {
    if (reduceMotion) {
      animated.set(value);
      return;
    }
    const controls = animate(animated, value, {
      duration: 0.55,
      ease: [0.16, 1, 0.3, 1],
    });
    return () => controls.stop();
  }, [animated, reduceMotion, value]);

  return <motion.span>{display}</motion.span>;
}

export function EstimateBuilder() {
  const searchParams = useSearchParams();

  const initialType: ProjectTypeId =
    projectTypeOptions.find((option) => option.id === searchParams.get("type"))
      ?.id ?? "business-website";
  const initialPages = (() => {
    const value = Number(searchParams.get("pages"));
    return Number.isFinite(value) ? Math.min(40, Math.max(1, Math.round(value))) : 5;
  })();
  const initialCurrency: CurrencyId =
    searchParams.get("currency") === "USD" ? "USD" : "INR";

  const [projectTypeId, setProjectTypeId] =
    useState<ProjectTypeId>(initialType);
  const [pages, setPages] = useState(initialPages);
  const [uiux, setUiux] = useState<UiuxId>("essentials");
  const [selectedAddOns, setSelectedAddOns] = useState<AddOnId[]>([]);
  const [maintenance, setMaintenance] = useState(false);
  const [delivery, setDelivery] = useState<DeliveryId>("standard");
  const [currency, setCurrency] = useState<CurrencyId>(initialCurrency);

  const [contact, setContact] = useState({
    name: "",
    email: "",
    phone: "",
    company: "",
    message: "",
  });
  const [consent, setConsent] = useState(false);
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState<string | null>(null);
  const [reference, setReference] = useState<string | null>(null);
  const websiteRef = useRef<HTMLInputElement>(null);
  const startedAt = useRef(0);

  useEffect(() => {
    startedAt.current = Date.now();
  }, []);

  const projectType =
    projectTypeOptions.find((option) => option.id === projectTypeId) ??
    projectTypeOptions[0];

  const uiuxOption = uiuxOptions.find((option) => option.id === uiux);

  const quote = useMemo(
    () =>
      computeEstimate({
        projectType: projectTypeId,
        pages,
        uiux,
        addOns: selectedAddOns,
        maintenance,
        delivery,
        currency,
      }),
    [projectTypeId, pages, uiux, selectedAddOns, maintenance, delivery, currency],
  );

  function chooseType(next: ProjectTypeId) {
    setProjectTypeId(next);
    const option = projectTypeOptions.find((item) => item.id === next);
    if (option) setPages(option.includedPages);
  }

  function toggleAddOn(id: AddOnId) {
    setSelectedAddOns((current) =>
      current.includes(id)
        ? current.filter((item) => item !== id)
        : [...current, id],
    );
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
      const response = await fetch("/api/estimate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...contact,
          consent,
          website: websiteRef.current?.value ?? "",
          startedAt: startedAt.current,
          selection: {
            projectType: projectTypeId,
            pages,
            uiux,
            addOns: selectedAddOns,
            maintenance,
            delivery,
            currency,
          },
        }),
      });
      const data = (await response.json().catch(() => ({}))) as {
        error?: string;
        estimateId?: string;
      };
      if (!response.ok) {
        throw new Error(data.error || "Something went wrong. Please try again.");
      }
      setReference(data.estimateId ?? null);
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
      <div className="mx-auto max-w-2xl rounded-[1.8rem] border border-border bg-card/50 p-8 text-center sm:p-12">
        <span className="mx-auto grid size-14 place-items-center rounded-full border border-emerald-500/30 bg-emerald-500/10 text-emerald-600 dark:text-emerald-300">
          <Check className="size-6" />
        </span>
        <h2 className="mt-6 font-heading text-2xl font-medium tracking-[-0.03em] sm:text-3xl">
          Estimate received.
        </h2>
        <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-muted-foreground">
          Thank you — your configuration has been saved and a confirmation has
          been sent to your email. Our team will follow up with a scoped, written quote.
        </p>
        {reference && (
          <p className="mt-5 inline-flex rounded-full border border-border bg-background/50 px-4 py-2 font-mono text-[10px] uppercase tracking-[0.16em] text-muted-foreground">
            Reference · {reference.slice(0, 8)}
          </p>
        )}
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <ButtonLink href="/contact" variant="brand">
            Add project details
            <ArrowRight className="size-4" />
          </ButtonLink>
          <ButtonLink href="/projects" variant="outline">
            Browse the work
          </ButtonLink>
        </div>
      </div>
    );
  }

  const submitting = status === "submitting";

  return (
    <form onSubmit={handleSubmit} noValidate>
      <div className="grid gap-6 lg:grid-cols-[1.25fr_0.75fr] lg:items-start">
        <div className="space-y-8">
          <fieldset className="rounded-[1.4rem] border border-border bg-card/30 p-5 sm:p-6">
            <legend className="px-1 font-mono text-[9px] uppercase tracking-[0.16em] text-primary">
              01 — Project type
            </legend>
            <div className="mt-4 grid gap-2 sm:grid-cols-2">
              {projectTypeOptions.map((option) => {
                const active = option.id === projectTypeId;
                return (
                  <button
                    key={option.id}
                    type="button"
                    onClick={() => chooseType(option.id)}
                    aria-pressed={active}
                    className={cn(
                      "rounded-xl border p-4 text-left transition-all duration-300",
                      active
                        ? "border-primary/50 bg-primary/[0.07]"
                        : "border-border bg-background/30 hover:border-foreground/20",
                    )}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[13.5px] font-medium">
                        {option.label}
                      </span>
                      <span
                        className={cn(
                          "grid size-3.5 shrink-0 place-items-center rounded-full border",
                          active ? "border-primary bg-primary" : "border-border",
                        )}
                      >
                        {active && (
                          <span className="size-1.5 rounded-full bg-background" />
                        )}
                      </span>
                    </div>
                    <p className="mt-1.5 text-[11.5px] leading-relaxed text-muted-foreground">
                      {option.description}
                    </p>
                  </button>
                );
              })}
            </div>
          </fieldset>

          <fieldset className="rounded-[1.4rem] border border-border bg-card/30 p-5 sm:p-6">
            <legend className="px-1 font-mono text-[9px] uppercase tracking-[0.16em] text-primary">
              02 — Scale
            </legend>
            <div className="mt-4 flex flex-wrap items-center justify-between gap-4">
              <div>
                <p className="text-[13.5px] font-medium">
                  {projectType.pageNoun.charAt(0).toUpperCase() +
                    projectType.pageNoun.slice(1)}
                </p>
                <p className="mt-1 text-[11.5px] text-muted-foreground">
                  {projectType.includedPages} included · extra at ₹
                  {projectType.perPage.toLocaleString("en-IN")} each
                </p>
              </div>
              <div className="flex items-center gap-1 rounded-full border border-border p-1">
                <button
                  type="button"
                  onClick={() => setPages((value) => Math.max(1, value - 1))}
                  disabled={pages <= 1}
                  aria-label="Decrease pages"
                  className="grid size-8 place-items-center rounded-full text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground disabled:opacity-40"
                >
                  <Minus className="size-3.5" />
                </button>
                <span className="w-9 text-center font-mono text-sm">
                  {pages}
                </span>
                <button
                  type="button"
                  onClick={() => setPages((value) => Math.min(40, value + 1))}
                  disabled={pages >= 40}
                  aria-label="Increase pages"
                  className="grid size-8 place-items-center rounded-full text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground disabled:opacity-40"
                >
                  <Plus className="size-3.5" />
                </button>
              </div>
            </div>
            <input
              type="range"
              min={1}
              max={40}
              value={pages}
              onChange={(event) => setPages(Number(event.target.value))}
              className="mt-5 w-full accent-[var(--primary)]"
              aria-label="Number of pages or screens"
            />
          </fieldset>

          <fieldset className="rounded-[1.4rem] border border-border bg-card/30 p-5 sm:p-6">
            <legend className="px-1 font-mono text-[9px] uppercase tracking-[0.16em] text-primary">
              03 — Design depth
            </legend>
            <div className="mt-4 grid gap-2 sm:grid-cols-3">
              {uiuxOptions.map((option) => {
                const active = option.id === uiux;
                return (
                  <button
                    key={option.id}
                    type="button"
                    onClick={() => setUiux(option.id)}
                    aria-pressed={active}
                    className={cn(
                      "rounded-xl border p-4 text-left transition-all duration-300",
                      active
                        ? "border-primary/50 bg-primary/[0.07]"
                        : "border-border bg-background/30 hover:border-foreground/20",
                    )}
                  >
                    <span className="text-[13px] font-medium">{option.label}</span>
                    <span className="mt-1 block font-mono text-[9px] uppercase tracking-[0.1em] text-muted-foreground">
                      {option.price === 0
                        ? "included"
                        : `+ ${formatMoney(option.price, currency)}`}
                    </span>
                    <span className="mt-2 block text-[11.5px] leading-relaxed text-muted-foreground">
                      {option.description}
                    </span>
                  </button>
                );
              })}
            </div>
          </fieldset>

          <fieldset className="rounded-[1.4rem] border border-border bg-card/30 p-5 sm:p-6">
            <legend className="px-1 font-mono text-[9px] uppercase tracking-[0.16em] text-primary">
              04 — Features
            </legend>
            <div className="mt-4 grid gap-2 sm:grid-cols-2">
              {addOnOptions.map((option) => {
                const active = selectedAddOns.includes(option.id);
                return (
                  <label
                    key={option.id}
                    className={cn(
                      "flex cursor-pointer items-start gap-3 rounded-xl border p-3.5 transition-all duration-300",
                      active
                        ? "border-primary/50 bg-primary/[0.07]"
                        : "border-border bg-background/30 hover:border-foreground/20",
                    )}
                  >
                    <input
                      type="checkbox"
                      checked={active}
                      onChange={() => toggleAddOn(option.id)}
                      className="sr-only"
                    />
                    <span
                      className={cn(
                        "mt-0.5 grid size-4 shrink-0 place-items-center rounded border transition-colors",
                        active
                          ? "border-primary bg-primary text-primary-foreground"
                          : "border-border",
                      )}
                    >
                      {active && <Check className="size-3" />}
                    </span>
                    <span className="min-w-0">
                      <span className="flex items-baseline justify-between gap-2">
                        <span className="text-[13px] font-medium">
                          {option.label}
                        </span>
                        <span className="shrink-0 font-mono text-[9px] text-muted-foreground">
                          +{formatMoney(option.price, currency)}
                        </span>
                      </span>
                      <span className="mt-1 block text-[11.5px] leading-relaxed text-muted-foreground">
                        {option.description}
                      </span>
                    </span>
                  </label>
                );
              })}
            </div>

            <div className="mt-4 grid gap-2 sm:grid-cols-2">
              <label
                className={cn(
                  "flex cursor-pointer items-start gap-3 rounded-xl border p-3.5 transition-all duration-300",
                  maintenance
                    ? "border-primary/50 bg-primary/[0.07]"
                    : "border-border bg-background/30 hover:border-foreground/20",
                )}
              >
                <input
                  type="checkbox"
                  checked={maintenance}
                  onChange={(event) => setMaintenance(event.target.checked)}
                  className="sr-only"
                />
                <span
                  className={cn(
                    "mt-0.5 grid size-4 shrink-0 place-items-center rounded border transition-colors",
                    maintenance
                      ? "border-primary bg-primary text-primary-foreground"
                      : "border-border",
                  )}
                >
                  {maintenance && <Check className="size-3" />}
                </span>
                <span>
                  <span className="flex items-baseline justify-between gap-2">
                    <span className="text-[13px] font-medium">
                      {maintenanceOption.label}
                    </span>
                    <span className="font-mono text-[9px] text-muted-foreground">
                      ₹{maintenanceOption.price.toLocaleString("en-IN")}/mo
                    </span>
                  </span>
                  <span className="mt-1 block text-[11.5px] leading-relaxed text-muted-foreground">
                    {maintenanceOption.description}
                  </span>
                </span>
              </label>

              <div className="rounded-xl border border-border bg-background/30 p-3.5">
                <p className="text-[13px] font-medium">Delivery pace</p>
                <div className="mt-2.5 grid grid-cols-2 gap-1.5">
                  {deliveryOptions.map((option) => (
                    <button
                      key={option.id}
                      type="button"
                      onClick={() => setDelivery(option.id)}
                      aria-pressed={delivery === option.id}
                      className={cn(
                        "rounded-lg border px-2.5 py-2 text-left text-[11px] font-medium transition-colors",
                        delivery === option.id
                          ? "border-primary/50 bg-primary/10 text-foreground"
                          : "border-border text-muted-foreground hover:text-foreground",
                      )}
                    >
                      {option.label}
                      <span className="mt-0.5 block font-mono text-[8.5px] uppercase tracking-[0.08em] opacity-70">
                        {option.id === "standard" ? "normal" : "+20%"}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </fieldset>

          <fieldset className="rounded-[1.4rem] border border-border bg-card/30 p-5 sm:p-6">
            <legend className="px-1 font-mono text-[9px] uppercase tracking-[0.16em] text-primary">
              05 — Your details
            </legend>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="estimate-name" className="field-label">
                  Full name
                </label>
                <input
                  id="estimate-name"
                  className="field-input"
                  value={contact.name}
                  onChange={(event) =>
                    setContact({ ...contact, name: event.target.value })
                  }
                  autoComplete="name"
                  required
                  maxLength={80}
                />
              </div>
              <div>
                <label htmlFor="estimate-email" className="field-label">
                  Email
                </label>
                <input
                  id="estimate-email"
                  type="email"
                  className="field-input"
                  value={contact.email}
                  onChange={(event) =>
                    setContact({ ...contact, email: event.target.value })
                  }
                  autoComplete="email"
                  required
                  maxLength={160}
                />
              </div>
              <div>
                <label htmlFor="estimate-phone" className="field-label">
                  Phone / WhatsApp{" "}
                  <span className="font-normal text-muted-foreground">
                    (optional)
                  </span>
                </label>
                <input
                  id="estimate-phone"
                  className="field-input"
                  value={contact.phone}
                  onChange={(event) =>
                    setContact({ ...contact, phone: event.target.value })
                  }
                  autoComplete="tel"
                  maxLength={24}
                />
              </div>
              <div>
                <label htmlFor="estimate-company" className="field-label">
                  Company{" "}
                  <span className="font-normal text-muted-foreground">
                    (optional)
                  </span>
                </label>
                <input
                  id="estimate-company"
                  className="field-input"
                  value={contact.company}
                  onChange={(event) =>
                    setContact({ ...contact, company: event.target.value })
                  }
                  autoComplete="organization"
                  maxLength={120}
                />
              </div>
              <div className="sm:col-span-2">
                <label htmlFor="estimate-message" className="field-label">
                  What are you building?
                </label>
                <textarea
                  id="estimate-message"
                  className="field-input min-h-[120px] resize-y"
                  value={contact.message}
                  onChange={(event) =>
                    setContact({ ...contact, message: event.target.value })
                  }
                  required
                  minLength={10}
                  maxLength={4000}
                  placeholder="A short description, the audience, and anything already decided."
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
          </fieldset>
        </div>

        <aside className="lg:sticky lg:top-28">
          <div className="overflow-hidden rounded-[1.6rem] border border-border bg-card/50">
            <div className="relative border-b border-border p-5 sm:p-6">
              <div
                className="pointer-events-none absolute inset-0 bg-[radial-gradient(100%_80%_at_100%_0%,color-mix(in_srgb,var(--primary)_14%,transparent),transparent_65%)]"
                aria-hidden="true"
              />
              <div className="relative flex items-center justify-between">
                <p className="kicker">Your estimate</p>
                <div className="flex rounded-full border border-border p-0.5">
                  {currencyOptions.map((option) => (
                    <button
                      key={option.id}
                      type="button"
                      onClick={() => setCurrency(option.id)}
                      className={cn(
                        "rounded-full px-2.5 py-1 font-mono text-[9px] uppercase tracking-[0.1em] transition-colors",
                        currency === option.id
                          ? "bg-foreground text-background"
                          : "text-muted-foreground hover:text-foreground",
                      )}
                      aria-pressed={currency === option.id}
                    >
                      {option.id}
                    </button>
                  ))}
                </div>
              </div>

              <p className="relative mt-4 font-heading text-[clamp(2rem,4vw,2.6rem)] font-medium leading-none tracking-[-0.05em]">
                <AnimatedMoney value={quote.totalMin} currency={currency} />
              </p>
              <p className="relative mt-1.5 font-mono text-[10px] uppercase tracking-[0.14em] text-muted-foreground">
                to <AnimatedMoney value={quote.totalMax} currency={currency} />
              </p>

              <div className="relative mt-5 space-y-2 border-t border-border pt-4 text-[12px]">
                <div className="flex items-center justify-between gap-4">
                  <span className="text-muted-foreground">
                    {projectType.label}
                  </span>
                  <span className="tabular-nums">
                    {formatMoney(projectType.base, currency)}
                  </span>
                </div>
                {quote.extraPages > 0 && (
                  <div className="flex items-center justify-between gap-4">
                    <span className="text-muted-foreground">
                      + {quote.extraPages} extra {quote.pageNoun}
                    </span>
                    <span className="tabular-nums">
                      {formatMoney(quote.lines[1]?.amount ?? 0, currency)}
                    </span>
                  </div>
                )}
                {uiuxOption && uiuxOption.price > 0 && (
                  <div className="flex items-center justify-between gap-4">
                    <span className="text-muted-foreground">
                      UI/UX — {uiuxOption.label}
                    </span>
                    <span className="tabular-nums">
                      {formatMoney(uiuxOption.price, currency)}
                    </span>
                  </div>
                )}
                {selectedAddOns.length > 0 && (
                  <div className="flex items-center justify-between gap-4">
                    <span className="text-muted-foreground">
                      {selectedAddOns.length} feature
                      {selectedAddOns.length === 1 ? "" : "s"}
                    </span>
                    <span className="tabular-nums">
                      {formatMoney(
                        quote.subtotal -
                          projectType.base -
                          (quote.extraPages > 0
                            ? quote.lines[1]?.amount ?? 0
                            : 0) -
                          (uiuxOption?.price ?? 0),
                        currency,
                      )}
                    </span>
                  </div>
                )}
                {quote.rushApplied && (
                  <div className="flex items-center justify-between gap-4">
                    <span className="text-muted-foreground">
                      Priority delivery
                    </span>
                    <span className="tabular-nums">+20%</span>
                  </div>
                )}
                {quote.monthlyMaintenance > 0 && (
                  <div className="flex items-center justify-between gap-4">
                    <span className="text-muted-foreground">Maintenance</span>
                    <span className="tabular-nums">
                      ₹{quote.monthlyMaintenance.toLocaleString("en-IN")}/mo
                    </span>
                  </div>
                )}
              </div>

              <div className="relative mt-4 flex items-center justify-between border-t border-border pt-4 text-[12px]">
                <span className="text-muted-foreground">Timeline</span>
                <span className="tabular-nums">
                  {quote.timelineWeeksMin}–{quote.timelineWeeksMax} weeks
                </span>
              </div>
            </div>

            <div className="p-5 sm:p-6">
              {error && (
                <p
                  role="alert"
                  className="mb-4 rounded-lg border border-red-500/25 bg-red-500/10 px-3.5 py-2.5 text-[12px] leading-relaxed text-red-600 dark:text-red-300"
                >
                  {error}
                </p>
              )}
              <Button
                type="submit"
                variant="brand"
                className="w-full"
                disabled={submitting}
              >
                {submitting ? (
                  <>
                    <Loader2 className="size-4 animate-spin" />
                    Sending estimate
                  </>
                ) : (
                  <>
                    Send my estimate
                    <ArrowRight className="size-4" />
                  </>
                )}
              </Button>
              <p className="mt-3 flex items-start gap-1.5 text-[10px] leading-relaxed text-muted-foreground">
                <ShieldCheck className="mt-0.5 size-3 shrink-0" />
                Indicative only. No payment is taken. Your details are used only
                to respond to this enquiry.
              </p>
            </div>
          </div>
        </aside>
      </div>
    </form>
  );
}
