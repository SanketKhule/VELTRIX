"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, Clock3, Minus, Plus } from "lucide-react";
import { ButtonLink } from "@/components/site/button-link";
import {
  computeEstimate,
  currencyOptions,
  formatMoney,
  projectTypeOptions,
  type CurrencyId,
  type ProjectTypeId,
} from "@/lib/pricing";
import { cn } from "@/lib/utils";

export function CalculatorTeaser() {
  const [projectTypeId, setProjectTypeId] =
    useState<ProjectTypeId>("business-website");
  const [pages, setPages] = useState(5);
  const [currency, setCurrency] = useState<CurrencyId>("INR");

  const projectType =
    projectTypeOptions.find((option) => option.id === projectTypeId) ??
    projectTypeOptions[0];

  const quote = computeEstimate({
    projectType: projectTypeId,
    pages,
    uiux: "essentials",
    addOns: [],
    maintenance: false,
    delivery: "standard",
    currency,
  });

  function chooseType(next: ProjectTypeId) {
    setProjectTypeId(next);
    const option = projectTypeOptions.find((item) => item.id === next);
    if (option) setPages(option.includedPages);
  }

  const estimateQuery = new URLSearchParams({
    type: projectTypeId,
    pages: String(pages),
    currency,
  }).toString();

  return (
    <div className="overflow-hidden rounded-[1.8rem] border border-border bg-card/40">
      <div className="grid lg:grid-cols-[1.15fr_0.85fr]">
        <div className="border-b border-border p-6 sm:p-8 lg:border-b-0 lg:border-r">
          <div className="flex items-center justify-between">
            <p className="kicker">01 — Project type</p>
            <div className="flex rounded-full border border-border p-0.5">
              {currencyOptions.map((option) => (
                <button
                  key={option.id}
                  type="button"
                  onClick={() => setCurrency(option.id)}
                  className={cn(
                    "rounded-full px-3 py-1 font-mono text-[9px] uppercase tracking-[0.12em] transition-colors",
                    currency === option.id
                      ? "bg-foreground text-background"
                      : "text-muted-foreground hover:text-foreground",
                  )}
                  aria-pressed={currency === option.id}
                >
                  {option.label}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-4 grid gap-2 sm:grid-cols-2">
            {projectTypeOptions.map((option) => {
              const active = option.id === projectTypeId;
              return (
                <button
                  key={option.id}
                  type="button"
                  onClick={() => chooseType(option.id)}
                  className={cn(
                    "group rounded-xl border p-3.5 text-left transition-all duration-300",
                    active
                      ? "border-primary/50 bg-primary/[0.07] shadow-[inset_0_1px_0_rgba(255,255,255,0.05)]"
                      : "border-border bg-background/30 hover:border-foreground/20",
                  )}
                  aria-pressed={active}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[13px] font-medium">
                      {option.label}
                    </span>
                    <span
                      className={cn(
                        "size-3.5 rounded-full border transition-colors",
                        active
                          ? "border-primary bg-primary"
                          : "border-border group-hover:border-foreground/30",
                      )}
                    >
                      {active && (
                        <span className="block size-full scale-50 rounded-full bg-background" />
                      )}
                    </span>
                  </div>
                  <p className="mt-1 font-mono text-[9px] uppercase tracking-[0.1em] text-muted-foreground">
                    from {formatMoney(option.base, currency)}
                  </p>
                </button>
              );
            })}
          </div>

          <div className="mt-8 flex items-center justify-between">
            <div>
              <p className="kicker">02 — Scale</p>
              <p className="mt-2 text-[13px] text-muted-foreground">
                {projectType.pageNoun.charAt(0).toUpperCase() +
                  projectType.pageNoun.slice(1)}{" "}
                needed — includes {projectType.includedPages}{" "}
                {projectType.pageNoun} in the base.
              </p>
            </div>
            <div className="flex items-center gap-1 rounded-full border border-border p-1">
              <button
                type="button"
                onClick={() => setPages((value) => Math.max(1, value - 1))}
                className="grid size-8 place-items-center rounded-full text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground disabled:opacity-40"
                disabled={pages <= 1}
                aria-label="Decrease pages"
              >
                <Minus className="size-3.5" />
              </button>
              <span className="w-8 text-center font-mono text-xs">
                {pages}
              </span>
              <button
                type="button"
                onClick={() => setPages((value) => Math.min(40, value + 1))}
                className="grid size-8 place-items-center rounded-full text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground disabled:opacity-40"
                disabled={pages >= 40}
                aria-label="Increase pages"
              >
                <Plus className="size-3.5" />
              </button>
            </div>
          </div>
        </div>

        <div className="relative flex flex-col justify-between overflow-hidden p-6 sm:p-8">
          <div
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(90%_60%_at_100%_0%,color-mix(in_srgb,var(--primary)_16%,transparent),transparent_60%)]"
            aria-hidden="true"
          />
          <div className="relative">
            <p className="kicker">Indicative investment</p>
            <p className="mt-4 font-heading text-[clamp(2rem,4vw,2.9rem)] font-medium leading-none tracking-[-0.05em]">
              {formatMoney(quote.totalMin, currency)}
            </p>
            <p className="mt-1.5 font-mono text-[10px] uppercase tracking-[0.14em] text-muted-foreground">
              to {formatMoney(quote.totalMax, currency)}
            </p>

            <div className="mt-6 space-y-2.5 border-t border-border pt-5 text-[13px]">
              <div className="flex items-center justify-between gap-4">
                <span className="text-muted-foreground">Base scope</span>
                <span className="tabular-nums">
                  {formatMoney(quote.lines[0]?.amount ?? 0, currency)}
                </span>
              </div>
              <div className="flex items-center justify-between gap-4">
                <span className="text-muted-foreground">
                  {quote.extraPages > 0
                    ? `${quote.extraPages} extra ${quote.pageNoun}`
                    : "Extra pages"}
                </span>
                <span className="tabular-nums text-muted-foreground">
                  {quote.extraPages > 0
                    ? formatMoney(
                        quote.lines[1]?.amount ?? 0,
                        currency,
                      )
                    : "included"}
                </span>
              </div>
              <div className="flex items-center justify-between gap-4">
                <span className="flex items-center gap-1.5 text-muted-foreground">
                  <Clock3 className="size-3.5" />
                  Estimated timeline
                </span>
                <span className="tabular-nums">
                  {quote.timelineWeeksMin}–{quote.timelineWeeksMax} weeks
                </span>
              </div>
            </div>
          </div>

          <div className="relative mt-7">
            <ButtonLink
              href={`/estimate?${estimateQuery}`}
              variant="brand"
              className="w-full"
            >
              Open full estimator
              <ArrowRight className="size-4" />
            </ButtonLink>
            <p className="mt-3 text-center font-mono text-[8.5px] uppercase leading-relaxed tracking-[0.12em] text-muted-foreground">
              Indicative only — every quote is scoped in writing.
            </p>
            <Link
              href="/contact?intent=estimate"
              className="mt-3 block text-center text-[11px] text-muted-foreground underline decoration-border underline-offset-4 transition-colors hover:text-foreground"
            >
              Prefer to talk it through?
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
