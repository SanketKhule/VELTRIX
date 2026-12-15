import { ArrowDown, Sparkles } from "lucide-react";
import { HeroHeadline } from "@/components/home/hero-headline";
import { HeroShowcase } from "@/components/home/hero-showcase";
import { MagneticCta } from "@/components/site/magnetic-cta";
import { ButtonLink } from "@/components/site/button-link";
import { Marquee } from "@/components/site/marquee";
import { techStack } from "@/lib/content/site-content";
import type { PublicSettings } from "@/lib/content/loaders";

const facts = [
  { value: "8", label: "core disciplines" },
  { value: "1", label: "integrated team" },
  { value: "0", label: "needless handoffs" },
];

export function Hero({ settings }: { settings: PublicSettings }) {
  const available = settings.availability;
  const availabilityLabel =
    settings.availabilityLabel ?? "Available for new projects";

  return (
    <section className="relative overflow-hidden">
      <div className="mesh" aria-hidden="true" />
      <div className="aurora-field pointer-events-none absolute inset-0" aria-hidden="true" />
      <div
        className="grid-lines absolute inset-0 opacity-30"
        aria-hidden="true"
      />

      <div className="container-shell relative pt-10 sm:pt-16 lg:pt-20">
        <div className="grid items-center gap-16 lg:grid-cols-[1.05fr_0.95fr] lg:gap-12">
          <div className="relative">
            <div className="eyebrow animate-reveal-up">
              <span
                className={`size-1.5 rounded-full ${available ? "bg-primary animate-pulse-dot" : "bg-amber-400"}`}
              />
              <span className="whitespace-nowrap">
                {available ? availabilityLabel : "Currently booked"}
              </span>
              <span className="mx-1 hidden h-3 w-px bg-border sm:block" />
              <span className="hidden whitespace-nowrap sm:inline">
                India → Worldwide
              </span>
            </div>

            <div className="animate-reveal-up delay-100">
              <HeroHeadline />
            </div>

            <p className="mt-5 animate-reveal-up font-mono text-[10px] uppercase tracking-[0.22em] text-primary delay-150 sm:text-[11px]">
              Veltrix Technologies · India → Worldwide
            </p>

            <p className="mt-5 max-w-xl animate-reveal-up text-[15px] leading-relaxed text-muted-foreground delay-200 sm:text-base">
              We transform ambitious ideas into high-performance digital
              products, intelligent platforms, and category-defining
              experiences engineered for global impact.
            </p>

            <div className="mt-8 flex animate-reveal-up flex-wrap items-center gap-3 delay-300">
              <MagneticCta href="/contact">Start Your Project</MagneticCta>
              <ButtonLink href="/projects" variant="glass" size="lg">
                Explore Our Work
                <ArrowDown className="size-4" />
              </ButtonLink>
            </div>

            <dl className="mt-12 grid max-w-md animate-reveal-up grid-cols-3 gap-4 border-t border-border pt-6 delay-500">
              {facts.map((fact) => (
                <div key={fact.label}>
                  <dt className="sr-only">{fact.label}</dt>
                  <dd className="font-heading text-2xl font-medium tracking-[-0.04em] sm:text-3xl">
                    {fact.value}
                  </dd>
                  <dd className="mt-1 font-mono text-[9px] uppercase leading-relaxed tracking-[0.14em] text-muted-foreground">
                    {fact.label}
                  </dd>
                </div>
              ))}
            </dl>
          </div>

          <HeroShowcase
            availability={available}
            availabilityLabel={availabilityLabel}
          />
        </div>

        <div className="mt-20 border-y border-border py-6 sm:mt-24">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
            <p className="kicker flex shrink-0 items-center gap-2 sm:w-40">
              <Sparkles className="size-3 text-primary" aria-hidden="true" />
              The toolkit
            </p>
            <Marquee
              items={techStack}
              label="Technology stack"
              className="flex-1"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
