import { ArrowUpRight, CalendarClock, Mail } from "lucide-react";
import { ButtonLink } from "@/components/site/button-link";
import { MagneticCta } from "@/components/site/magnetic-cta";
import { siteConfig } from "@/lib/site";

export function ContactCta() {
  return (
    <section className="section-pad relative">
      <div className="container-shell">
        <div className="relative overflow-hidden rounded-[2rem] border border-border bg-card/40 px-6 py-14 sm:px-10 md:px-16 md:py-20">
          <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-primary/50 to-transparent" />
          <div className="mesh opacity-80" aria-hidden="true" />
          <div
            className="aurora-field absolute inset-0 opacity-80"
            aria-hidden="true"
          />
          <div className="grid-lines absolute inset-0 opacity-40" aria-hidden="true" />
          <div className="relative max-w-3xl">
            <p className="kicker">Next step</p>
            <h2 className="mt-6 text-[clamp(2.25rem,6vw,4.5rem)] font-semibold leading-[0.99] tracking-[-0.045em]">
              Let&rsquo;s build something{" "}
              <span className="editorial aurora-text text-[1.02em]">
                worth remembering.
              </span>
            </h2>
            <p className="mt-6 max-w-xl text-[15px] leading-relaxed text-muted-foreground sm:text-base">
              Share the ambition, the constraint, or the first draft. Veltrix
              brings strategy, design, and engineering into one accountable
              delivery team from first decision to launch.
            </p>
            <div className="mt-9 flex flex-wrap items-center gap-3">
              <MagneticCta href="/contact">Start your project</MagneticCta>
              {siteConfig.bookingUrl ? (
                <ButtonLink
                  href={siteConfig.bookingUrl}
                  variant="glass"
                  size="lg"
                  external
                >
                  <CalendarClock className="size-4" />
                  Book a consultation
                </ButtonLink>
              ) : (
                <ButtonLink href="/estimate" variant="glass" size="lg">
                  Estimate your project
                </ButtonLink>
              )}
            </div>
            {siteConfig.email && (
              <a
                href={`mailto:${siteConfig.email}`}
                className="mt-8 inline-flex items-center gap-2 text-sm text-muted-foreground transition-colors hover:text-foreground"
              >
                <Mail className="size-4" />
                {siteConfig.email}
                <ArrowUpRight className="size-3.5" />
              </a>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
