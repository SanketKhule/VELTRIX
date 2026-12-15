import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export function PageHero({
  index,
  kicker,
  title,
  description,
  actions,
  meta,
  className,
}: {
  index?: string;
  kicker: string;
  title: ReactNode;
  description?: ReactNode;
  actions?: ReactNode;
  meta?: ReactNode;
  className?: string;
}) {
  return (
    <section className={cn("relative overflow-hidden", className)}>
      <div className="mesh" aria-hidden="true" />
      <div
        className="aurora-field pointer-events-none absolute inset-0"
        aria-hidden="true"
      />
      {index && (
        <span
          aria-hidden="true"
          className="text-outline pointer-events-none absolute -top-10 right-2 hidden select-none font-heading text-[16rem] font-bold leading-none opacity-[0.06] lg:block"
        >
          {index}
        </span>
      )}
      <div className="container-shell relative pb-14 pt-28 sm:pb-16 sm:pt-32 lg:pt-36">
        <div className="max-w-4xl">
          <div className="eyebrow animate-reveal-up">
            {index && <span className="text-primary">{index}</span>}
            <span className="h-3 w-px bg-border" />
            {kicker}
          </div>
          <h1 className="mt-6 animate-reveal-up text-[clamp(2.4rem,6vw,4.8rem)] font-semibold leading-[1.01] tracking-[-0.045em] delay-100">
            {title}
          </h1>
          {description && (
            <p className="mt-6 max-w-2xl animate-reveal-up text-[15px] leading-relaxed text-muted-foreground delay-200 sm:text-base">
              {description}
            </p>
          )}
          {actions && (
            <div className="mt-8 flex animate-reveal-up flex-wrap items-center gap-3 delay-300">
              {actions}
            </div>
          )}
        </div>
        {meta && (
          <div className="mt-12 animate-reveal-up border-t border-border pt-6 delay-500">
            {meta}
          </div>
        )}
      </div>
    </section>
  );
}
