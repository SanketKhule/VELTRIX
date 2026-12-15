import { PricingCard } from "@/components/pricing/pricing-card";
import { SectionHeading } from "@/components/site/section-heading";
import { CalculatorTeaser } from "@/components/pricing/calculator-teaser";
import type { PricingPackageContent } from "@/lib/content/site-content";

export function PricingSection({ packages }: { packages: PricingPackageContent[] }) {
  return (
    <section className="section-pad relative border-y border-border bg-card/20">
      <div className="container-shell">
        <SectionHeading
          index="05"
          kicker="Investment"
          title={
            <>
              Clear starting points.
              <br className="hidden sm:block" /> No{" "}
              <span className="editorial">hidden multipliers.</span>
            </>
          }
          description="Three common ways to begin. Every engagement is scoped from the actual requirements — these numbers exist to make the first conversation more useful, not to lock you into a package."
          action={{ href: "/pricing", label: "Compare plans" }}
        />

        <div className="mt-12 grid gap-4 md:grid-cols-3">
          {packages.slice(0, 3).map((plan) => (
            <PricingCard key={plan.slug} plan={plan} compact />
          ))}
        </div>

        <p className="mt-6 max-w-3xl text-[11px] leading-relaxed text-muted-foreground">
          All prices are starting points in INR and exclude domain, hosting,
          paid assets, app store accounts, and third-party subscriptions. Final
          quotations are provided in writing after scope is agreed.
        </p>

        <div className="mt-20">
          <SectionHeading
            index="06"
            kicker="Instant estimate"
            title={
              <>
                A number in seconds,
                <br className="hidden sm:block" /> a real quote in writing.
              </>
            }
            description="Use the estimator for a directional budget. The full version lets you add features, design depth, delivery speed, and currency."
          />
          <div className="mt-10">
            <CalculatorTeaser />
          </div>
        </div>
      </div>
    </section>
  );
}
