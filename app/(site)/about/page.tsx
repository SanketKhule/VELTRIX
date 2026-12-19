import { existsSync } from "node:fs";
import path from "node:path";
import { ArrowUpRight, Compass, Handshake, PenTool } from "lucide-react";
import { PageHero } from "@/components/site/page-hero";
import { HeroPortrait } from "@/components/home/hero-portrait";
import { MagneticCta } from "@/components/site/magnetic-cta";
import { ButtonLink } from "@/components/site/button-link";
import { ContactCta } from "@/components/site/contact-cta";
import { Reveal } from "@/components/motion/reveal";
import { getPublicSettings } from "@/lib/content/loaders";
import {
  aboutValues,
  personalStatement,
  techGroups,
  whyPoints,
} from "@/lib/content/site-content";
import { siteConfig } from "@/lib/site";
import { pageMetadata, webPageJsonLd } from "@/lib/seo";
import { JsonLd } from "@/components/site/json-ld";

export const metadata = pageMetadata({
  title: "About Our Web Development Company in Aurangabad",
  description:
    "Meet Veltrix Technologies, a web design and software development company in Chhatrapati Sambhajinagar (Aurangabad), India, founded by Sanket Khule.",
  path: "/about",
});

const principles = [
  {
    icon: Compass,
    title: "Direction before decoration",
    description:
      "Audience, offer, and conversion path come first. Visual language follows the job the page has to do.",
  },
  {
    icon: PenTool,
    title: "Design and engineering, one system",
    description:
      "Interface and implementation evolve together, so the final product keeps the original intent.",
  },
  {
    icon: Handshake,
    title: "Direct communication",
    description:
      "You work with the decision-makers and builders. Questions are answered by people who can change the outcome.",
  },
];

export default async function AboutPage() {
  const [settings] = await Promise.all([getPublicSettings()]);
  const hasPortrait = existsSync(
    path.join(process.cwd(), "public", "portrait.jpg"),
  );

  return (
    <>
      <JsonLd
        data={webPageJsonLd({
          name: "About Veltrix Technologies — Web Development Company in Chhatrapati Sambhajinagar (Aurangabad)",
          description:
            "Veltrix Technologies is an independent web design and software development company in Chhatrapati Sambhajinagar (Aurangabad), India, founded by Sanket Khule.",
          path: "/about",
          type: "AboutPage",
        })}
      />
      <PageHero
        index="04"
        kicker="The company"
        title={
          <>
            An independent technology
            <br className="hidden sm:block" /> company with a
            <br className="hidden sm:block" />{" "}
            <span className="editorial">global standard.</span>
          </>
        }
        description="Veltrix Technologies is an independent technology company founded by Sanket Khule. We design and engineer websites, applications, and digital products for organizations that expect performance, precision, and a distinctive point of view."
        actions={
          <>
            <MagneticCta href="/contact">Work with Veltrix</MagneticCta>
            <ButtonLink href="/projects" variant="glass" size="lg">
              See the work
              <ArrowUpRight className="size-4" />
            </ButtonLink>
          </>
        }
        meta={
          <div className="grid grid-cols-2 gap-6 sm:grid-cols-4">
            {[
              ["India", "based"],
              ["Worldwide", "delivery"],
              ["Design × Code", "integrated"],
              ["2026", "founded"],
            ].map(([value, label]) => (
              <div key={label}>
                <p className="font-heading text-xl font-medium tracking-[-0.03em] sm:text-2xl">
                  {value}
                </p>
                <p className="mt-1 font-mono text-[9px] uppercase tracking-[0.14em] text-muted-foreground">
                  {label}
                </p>
              </div>
            ))}
          </div>
        }
      />

      <section className="pb-16 sm:pb-24">
        <div className="container-shell">
          <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">
            <div className="lg:col-span-5">
              <div className="lg:sticky lg:top-28">
                <HeroPortrait
                  hasPortrait={hasPortrait}
                  available={settings.availability}
                  availabilityLabel={settings.availabilityLabel}
                />
              </div>
            </div>
            <div className="lg:col-span-7">
              <p className="kicker">Founder-led by design</p>
              <h2 className="mt-4 text-[clamp(1.7rem,3.2vw,2.5rem)] font-medium leading-[1.1] tracking-[-0.04em]">
                Ambitious by design.
              </h2>
              <div className="mt-5 space-y-4 text-[15px] leading-relaxed text-muted-foreground">
                <p>
                  Veltrix Technologies was founded by Sanket Khule in India to
                  give ambitious companies direct access to senior product
                  thinking and disciplined engineering—from the first strategic
                  decision to production launch.
                </p>
                <p>
                  Our model is deliberately focused: a compact, accountable team
                  with the range to shape the experience, engineer the system,
                  and remain close to the result. Clients speak with the people
                  responsible for the outcome.
                </p>
                <p>
                  Our work spans premium websites, commerce, custom applications,
                  mobile products, APIs, data platforms, and performance systems.
                  The common thread is precision: clear structure, honest scope,
                  and technology designed to create durable business value.
                </p>
              </div>

              <blockquote className="mt-8 rounded-2xl border border-border bg-card/40 p-6">
                <p className="font-heading text-lg leading-relaxed tracking-[-0.015em] text-foreground/85">
                  &ldquo;{personalStatement}&rdquo;
                </p>
                <footer className="mt-4 font-mono text-[9px] uppercase tracking-[0.18em] text-muted-foreground">
                  Sanket Khule
                </footer>
              </blockquote>

              <div className="mt-10 grid gap-3 sm:grid-cols-3">
                {principles.map((principle) => (
                  <div
                    key={principle.title}
                    className="rounded-xl border border-border bg-background/40 p-4"
                  >
                    <principle.icon className="size-4 text-primary" />
                    <p className="mt-3 font-heading text-[13.5px] font-medium">
                      {principle.title}
                    </p>
                    <p className="mt-1.5 text-[12px] leading-relaxed text-muted-foreground">
                      {principle.description}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="section-pad border-y border-border bg-card/20">
        <div className="container-shell">
          <div className="grid gap-10 lg:grid-cols-12 lg:gap-16">
            <div className="lg:col-span-4">
              <p className="kicker">What we believe</p>
              <h2 className="mt-5 text-[clamp(1.8rem,3.6vw,2.8rem)] font-medium leading-[1.08] tracking-[-0.04em]">
                Standards, not
                <br />
                slogans.
              </h2>
              <p className="mt-4 max-w-md text-sm leading-relaxed text-muted-foreground">
                These are the working values Veltrix is built around — they
                shape scope, decisions, and what gets shipped.
              </p>
            </div>
            <div className="lg:col-span-8">
              <div className="grid gap-3 sm:grid-cols-2">
                {aboutValues.map((value, index) => (
                  <Reveal key={value.title} delay={index * 0.05}>
                    <div className="h-full rounded-2xl border border-border bg-background/40 p-6">
                      <span className="font-mono text-[10px] text-primary">
                        {String(index + 1).padStart(2, "0")}
                      </span>
                      <h3 className="mt-3 font-heading text-lg font-medium tracking-[-0.02em]">
                        {value.title}
                      </h3>
                      <p className="mt-2 text-[13px] leading-relaxed text-muted-foreground">
                        {value.description}
                      </p>
                    </div>
                  </Reveal>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="section-pad">
        <div className="container-shell">
          <div className="grid gap-10 lg:grid-cols-12 lg:gap-16">
            <div className="lg:col-span-4">
              <p className="kicker">Toolkit</p>
              <h2 className="mt-5 text-[clamp(1.8rem,3.6vw,2.8rem)] font-medium leading-[1.08] tracking-[-0.04em]">
                Boring choices,
                <br />
                deliberately.
              </h2>
              <p className="mt-4 max-w-md text-sm leading-relaxed text-muted-foreground">
                The stack favours mature tools with strong typing, good
                documentation, and a long support horizon. Technology should
                reduce risk, not become the risk.
              </p>
              <ButtonLink href="/services" variant="outline" className="mt-7">
                See how services are delivered
                <ArrowUpRight className="size-3.5" />
              </ButtonLink>
            </div>
            <div className="lg:col-span-8">
              <dl className="border-t border-border">
                {techGroups.map((group) => (
                  <div
                    key={group.label}
                    className="grid gap-2 border-b border-border py-5 sm:grid-cols-[140px_1fr] sm:gap-6"
                  >
                    <dt className="font-mono text-[10px] uppercase tracking-[0.16em] text-muted-foreground">
                      {group.label}
                    </dt>
                    <dd className="flex flex-wrap gap-1.5">
                      {group.items.map((item) => (
                        <span
                          key={item}
                          className="rounded-full border border-border bg-card/40 px-2.5 py-1 text-[11px] text-muted-foreground"
                        >
                          {item}
                        </span>
                      ))}
                    </dd>
                  </div>
                ))}
              </dl>

              <div className="mt-8 grid gap-3 sm:grid-cols-2">
                {whyPoints.slice(0, 2).map((point) => (
                  <div
                    key={point.title}
                    className="rounded-2xl border border-border bg-card/30 p-5"
                  >
                    <p className="font-heading text-[15px] font-medium">
                      {point.title}
                    </p>
                    <p className="mt-2 text-[13px] leading-relaxed text-muted-foreground">
                      {point.description}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="pb-20">
        <div className="container-shell">
          <div className="rounded-[1.6rem] border border-border bg-card/30 p-6 sm:p-8">
            <div className="grid gap-6 md:grid-cols-[1fr_auto] md:items-center">
              <div>
                <p className="kicker">The honest boundary</p>
                <p className="mt-3 max-w-2xl text-[14px] leading-relaxed text-muted-foreground">
                  This site does not invent client logos, testimonials, or
                  performance metrics. Concept work is labelled as concept work.
                  If a request falls outside our capability, that
                  will be said plainly — and, where possible, pointed somewhere
                  better.
                </p>
              </div>
              <ButtonLink href="/contact" variant="outline">
                Ask a direct question
                <ArrowUpRight className="size-3.5" />
              </ButtonLink>
            </div>
          </div>
          <p className="mt-6 font-mono text-[9px] uppercase tracking-[0.16em] text-muted-foreground">
            {siteConfig.location} · {siteConfig.working}
          </p>
        </div>
      </section>

      <ContactCta />
    </>
  );
}
