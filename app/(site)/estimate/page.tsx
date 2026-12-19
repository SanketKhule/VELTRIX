import { Suspense } from "react";
import { PageHero } from "@/components/site/page-hero";
import { EstimateBuilder } from "@/components/pricing/estimate-builder";
import { ContactCta } from "@/components/site/contact-cta";
import { JsonLd } from "@/components/site/json-ld";
import { pageMetadata, webPageJsonLd } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Website Cost Estimator in Aurangabad (INR & USD)",
  description:
    "Estimate website, e-commerce, web app or mobile app costs in INR or USD — indicative budget and timeline from a Chhatrapati Sambhajinagar (Aurangabad) developer.",
  path: "/estimate",
});

function EstimateSkeleton() {
  return (
    <div className="grid gap-6 lg:grid-cols-[1.25fr_0.75fr]">
      <div className="space-y-6">
        {[280, 170, 210, 360, 340].map((height, index) => (
          <div
            key={index}
            className="animate-pulse rounded-[1.4rem] border border-border bg-card/30"
            style={{ height }}
          />
        ))}
      </div>
      <div
        className="animate-pulse rounded-[1.6rem] border border-border bg-card/40"
        style={{ height: 420 }}
      />
    </div>
  );
}

export default function EstimatePage() {
  return (
    <>
      <JsonLd
        data={webPageJsonLd({
          name: "Website Cost Estimator in Chhatrapati Sambhajinagar (Aurangabad)",
          description:
            "Configure your website, e-commerce store, web app or mobile app and see an indicative budget, timeline and feature breakdown in INR or USD.",
          path: "/estimate",
        })}
      />
      <PageHero
        index="05"
        kicker="Project estimator"
        title={
          <>
            Configure it.
            <br className="hidden sm:block" /> See the shape of
            <br className="hidden sm:block" />{" "}
            <span className="editorial">the investment.</span>
          </>
        }
        description="Choose the product type, scale, design depth, and features. The estimate updates live and covers the full budget range, maintenance, and delivery timeline. A written quote follows once scope is confirmed."
        meta={
          <div className="flex flex-wrap items-center gap-x-8 gap-y-3 font-mono text-[10px] uppercase tracking-[0.14em] text-muted-foreground">
            <span>No payment required</span>
            <span className="hidden size-1 rounded-full bg-border sm:block" />
            <span>INR / USD</span>
            <span className="hidden size-1 rounded-full bg-border sm:block" />
            <span>Indicative range only</span>
          </div>
        }
      />

      <section className="pb-16 sm:pb-24">
        <div className="container-shell">
          <Suspense fallback={<EstimateSkeleton />}>
            <EstimateBuilder />
          </Suspense>
          <div className="mt-8 rounded-xl border border-border bg-card/30 px-5 py-4">
            <p className="text-[11px] leading-relaxed text-muted-foreground">
              How the number is formed: a base for the product type, additional
              pages or screens, design depth, selected features, and an optional
              priority fee. The upper range covers typical complexity discovered
              during scoping. Final quotes are always itemised in writing and
              exclude domain, hosting, paid assets, app store accounts, and
              third-party subscriptions.
            </p>
          </div>
        </div>
      </section>

      <ContactCta />
    </>
  );
}
