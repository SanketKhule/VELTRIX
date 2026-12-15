import { ArrowUpRight } from "lucide-react";
import { SectionHeading } from "@/components/site/section-heading";
import { ServiceBento } from "@/components/services/service-bento";
import { ButtonLink } from "@/components/site/button-link";
import type { ServiceContent } from "@/lib/content/services";

export function ServicesSection({ services }: { services: ServiceContent[] }) {
  return (
    <section className="section-pad relative">
      <div className="container-shell">
        <SectionHeading
          index="01"
          kicker="Capabilities"
          title={
            <>
              Websites, products, and
              <br className="hidden sm:block" /> the systems{" "}
              <span className="editorial">behind them.</span>
            </>
          }
          description="From high-intent digital launches to full-stack products with authentication, payments, and operational systems. One integrated team across strategy, design, engineering, and launch."
          action={{ href: "/services", label: "All services" }}
        />

        <div className="mt-12">
          <ServiceBento services={services} />
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-4 rounded-xl border border-dashed border-border px-5 py-4">
          <p className="text-[13px] text-muted-foreground">
            Also available: conversion landing pages, database architecture, and
            tailored scopes for larger product builds.
          </p>
          <ButtonLink href="/services" variant="ghost" size="sm">
            Browse the full list
            <ArrowUpRight className="size-3.5" />
          </ButtonLink>
        </div>
      </div>
    </section>
  );
}
