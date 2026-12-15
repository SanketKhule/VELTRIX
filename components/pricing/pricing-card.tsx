import { Check, Sparkles } from "lucide-react";
import { ButtonLink } from "@/components/site/button-link";
import { formatMoney } from "@/lib/pricing";
import type { PricingPackageContent } from "@/lib/content/site-content";
import { cn } from "@/lib/utils";

export function PricingCard({
  plan,
  compact = false,
}: {
  plan: PricingPackageContent;
  compact?: boolean;
}) {
  return (
    <div
      className={cn(
        "group relative flex h-full flex-col overflow-hidden rounded-[1.6rem] border p-6 transition-all duration-500 hover:-translate-y-1 sm:p-7",
        plan.highlighted
          ? "border-primary/40 bg-card shadow-[0_30px_90px_-50px_color-mix(in_srgb,var(--primary)_55%,transparent)]"
          : "border-border bg-card/40 hover:border-foreground/25",
      )}
    >
      <div
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-foreground/15 to-transparent"
        aria-hidden="true"
      />
      {plan.highlighted && (
        <>
          <div
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(100%_70%_at_50%_0%,color-mix(in_srgb,var(--primary)_14%,transparent),transparent_65%)]"
            aria-hidden="true"
          />
          <div className="absolute right-5 top-5 inline-flex items-center gap-1.5 rounded-full border border-primary/30 bg-primary/10 px-2.5 py-1 font-mono text-[8.5px] uppercase tracking-[0.14em] text-primary">
            <Sparkles className="size-3" />
            Recommended
          </div>
        </>
      )}
      <div className="relative">
        <p className="font-heading text-lg font-medium tracking-tight">
          {plan.name}
        </p>
        <p className="mt-2 min-h-[40px] text-[13px] leading-relaxed text-muted-foreground">
          {plan.description}
        </p>
        <div className="mt-6 flex items-baseline gap-1.5">
          <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-muted-foreground">
            from
          </span>
          <span className="font-heading text-[2.2rem] font-medium tracking-[-0.05em]">
            {formatMoney(plan.price, plan.currency === "USD" ? "USD" : "INR")}
          </span>
          <span className="text-xs text-muted-foreground">+</span>
        </div>
        <p className="mt-1 font-mono text-[9px] uppercase tracking-[0.16em] text-muted-foreground">
          Estimated timeline · {plan.timeline}
        </p>
      </div>

      <ul className="relative mt-6 flex-1 space-y-2.5 border-t border-border pt-6">
        {plan.features.slice(0, compact ? 6 : plan.features.length).map((feature) => (
          <li
            key={feature}
            className="flex items-start gap-2.5 text-[13px] leading-snug text-muted-foreground"
          >
            <Check className="mt-0.5 size-3.5 shrink-0 text-primary" />
            {feature}
          </li>
        ))}
      </ul>

      <ButtonLink
        href={`/contact?plan=${plan.slug}`}
        variant={plan.highlighted ? "brand" : "outline"}
        className="relative mt-7 w-full"
      >
        Start with {plan.name}
      </ButtonLink>
    </div>
  );
}
