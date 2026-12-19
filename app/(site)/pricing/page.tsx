import Link from "next/link";
import { ArrowRight, Check, Minus } from "lucide-react";
import { PageHero } from "@/components/site/page-hero";
import { PricingCard } from "@/components/pricing/pricing-card";
import { MagneticCta } from "@/components/site/magnetic-cta";
import { ButtonLink } from "@/components/site/button-link";
import { FaqList } from "@/components/site/faq-list";
import { ContactCta } from "@/components/site/contact-cta";
import { JsonLd } from "@/components/site/json-ld";
import { getPricingPackages } from "@/lib/content/loaders";
import {
  addOns,
  homeFaqs,
  notIncluded,
} from "@/lib/content/site-content";
import { faqJsonLd, pageMetadata, webPageJsonLd } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Website Design & Development Pricing in Aurangabad",
  description:
    "Transparent starting prices for website design, e-commerce, apps and full stack development in Chhatrapati Sambhajinagar (Aurangabad), India. Compare packages, add-ons and exclusions.",
  path: "/pricing",
});

const pricingFaqs = homeFaqs.filter((faq) =>
  [
    "Are the prices on this site final?",
    "How do payments work?",
    "What is not included in a project quote?",
    "Can you maintain the site after launch?",
  ].includes(faq.question),
);

export default async function PricingPage() {
  const packages = await getPricingPackages();

  return (
    <>
      <JsonLd data={faqJsonLd(pricingFaqs)} />
      <JsonLd
        data={webPageJsonLd({
          name: "Website Design & Development Pricing in Chhatrapati Sambhajinagar (Aurangabad)",
          description:
            "Transparent starting prices for website design, e-commerce, apps and full stack development, with packages, add-ons and exclusions.",
          path: "/pricing",
        })}
      />
      <PageHero
        index="03"
        kicker="Investment"
        title={
          <>
            Honest starting
            <br className="hidden sm:block" /> points, scoped in
            <br className="hidden sm:block" />{" "}
            <span className="editorial">writing.</span>
          </>
        }
        description="Prices on this page are real starting points, not bait. Every project receives a written scope with deliverables, timeline, investment, and exclusions before work begins. Larger or unusual projects are quoted individually."
        actions={
          <>
            <MagneticCta href="/contact">Request a quote</MagneticCta>
            <ButtonLink href="/estimate" variant="glass" size="lg">
              Use the estimator
              <ArrowRight className="size-4" />
            </ButtonLink>
          </>
        }
        meta={
          <div className="grid gap-6 sm:grid-cols-3">
            {[
              ["₹4,999+", "smallest engagement"],
              ["INR / USD", "quoted currency"],
              ["50 / 50", "typical payment split"],
            ].map(([value, label]) => (
              <div key={label}>
                <p className="font-heading text-2xl font-medium tracking-[-0.03em]">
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

      <section className="pb-16 sm:pb-20">
        <div className="container-shell">
          <div className="grid gap-4 md:grid-cols-3">
            {packages.map((plan) => (
              <PricingCard key={plan.slug} plan={plan} />
            ))}
          </div>
          <p className="mt-6 max-w-3xl text-[11px] leading-relaxed text-muted-foreground">
            Prices shown are starting points in INR. Final quotations depend on
            page count, functionality, integrations, content readiness, and
            delivery expectations. All prices exclude applicable taxes.
          </p>
        </div>
      </section>

      <section className="section-pad border-y border-border bg-card/20">
        <div className="container-shell">
          <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">
            <div className="lg:col-span-4">
              <div className="lg:sticky lg:top-28">
                <p className="kicker">Add-ons</p>
                <h2 className="mt-5 text-[clamp(1.8rem,3.6vw,2.8rem)] font-medium leading-[1.08] tracking-[-0.04em]">
                  Extend the scope
                  <br />
                  without guesswork.
                </h2>
                <p className="mt-4 max-w-md text-sm leading-relaxed text-muted-foreground">
                  Common additions with honest starting prices. Every add-on is
                  quoted in the context of the project rather than added
                  blindly.
                </p>
                <ButtonLink href="/estimate" variant="outline" className="mt-7">
                  Configure a project
                  <ArrowRight className="size-4" />
                </ButtonLink>
              </div>
            </div>
            <div className="lg:col-span-8">
              <div className="border-t border-border">
                {addOns.map((addOn) => (
                  <div
                    key={addOn.name}
                    className="grid gap-2 border-b border-border py-5 sm:grid-cols-[1fr_auto] sm:items-baseline sm:gap-8"
                  >
                    <div>
                      <p className="font-heading text-[15px] font-medium tracking-[-0.01em]">
                        {addOn.name}
                      </p>
                      <p className="mt-1 text-[13px] leading-relaxed text-muted-foreground">
                        {addOn.note}
                      </p>
                    </div>
                    <p className="font-mono text-[11px] uppercase tracking-[0.1em] text-primary">
                      {addOn.price}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="section-pad">
        <div className="container-shell">
          <div className="grid gap-10 lg:grid-cols-12 lg:gap-16">
            <div className="lg:col-span-5">
              <p className="kicker">Not included</p>
              <h2 className="mt-5 text-[clamp(1.8rem,3.6vw,2.8rem)] font-medium leading-[1.08] tracking-[-0.04em]">
                Clear exclusions,
                <br />
                no surprise invoices.
              </h2>
              <p className="mt-4 max-w-md text-sm leading-relaxed text-muted-foreground">
                These are billed separately at actual cost unless a written
                proposal says otherwise. Keeping them visible is part of an
                honest quote.
              </p>
              <div className="mt-7 rounded-2xl border border-border bg-card/40 p-5">
                <p className="text-[13px] leading-relaxed text-muted-foreground">
                  Not sure what applies to your project? Ask before approving the
                  scope — it is a normal question and a useful one.
                </p>
                <Link
                  href="/contact"
                  className="mt-4 inline-flex items-center gap-1.5 text-[13px] font-medium text-primary"
                >
                  Ask about your scope
                  <ArrowRight className="size-3.5" />
                </Link>
              </div>
            </div>
            <div className="lg:col-span-7">
              <div className="grid gap-2 sm:grid-cols-2">
                {notIncluded.map((item) => (
                  <div
                    key={item}
                    className="flex items-start gap-2.5 rounded-xl border border-border bg-background/40 p-4"
                  >
                    <Minus className="mt-0.5 size-3.5 shrink-0 text-muted-foreground" />
                    <span className="text-[13px] leading-relaxed text-muted-foreground">
                      {item}
                    </span>
                  </div>
                ))}
              </div>
              <div className="mt-6 rounded-xl border border-emerald-500/20 bg-emerald-500/[0.04] p-5">
                <p className="flex items-center gap-2 font-mono text-[9px] uppercase tracking-[0.14em] text-emerald-700 dark:text-emerald-300">
                  <Check className="size-3.5" />
                  Always included
                </p>
                <p className="mt-2 text-[13px] leading-relaxed text-muted-foreground">
                  Written scope, responsive implementation, form validation,
                  basic SEO structure, deployment support, and a post-launch
                  support window.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="section-pad border-t border-border">
        <div className="container-shell">
          <div className="grid gap-10 lg:grid-cols-12 lg:gap-16">
            <div className="lg:col-span-4">
              <p className="kicker">Payment & process</p>
              <h2 className="mt-5 text-[clamp(1.8rem,3.6vw,2.8rem)] font-medium leading-[1.08] tracking-[-0.04em]">
                What happens
                <br />
                after you ask.
              </h2>
              <p className="mt-4 max-w-md text-sm leading-relaxed text-muted-foreground">
                A short reply, a few clarifying questions, then a written scope.
                No pressure to agree on the first call and no payment before the
                scope is mutual.
              </p>
            </div>
            <div className="lg:col-span-8">
              <FaqList items={pricingFaqs} />
            </div>
          </div>
        </div>
      </section>

      <ContactCta />
    </>
  );
}
