"use client";

import Link from "next/link";
import { ArrowUpRight, Check } from "lucide-react";
import { ServiceIcon } from "@/components/site/service-icon";
import { useSpotlight } from "@/components/motion/use-spotlight";
import type { ServiceContent } from "@/lib/content/services";
import { cn } from "@/lib/utils";

const spans = [
  "lg:col-span-7 lg:row-span-2",
  "lg:col-span-5",
  "lg:col-span-5",
  "lg:col-span-4",
  "lg:col-span-4",
  "lg:col-span-4",
  "lg:col-span-6",
  "lg:col-span-6",
];

const featuredSlugs = [
  "business-website-development",
  "custom-full-stack-development",
  "ecommerce-development",
  "mobile-application-development",
  "ui-ux-website-redesign",
  "backend-rest-api-development",
  "website-performance-optimization",
  "website-maintenance-support",
];

function ServiceCard({
  service,
  index,
  className,
}: {
  service: ServiceContent;
  index: number;
  className?: string;
}) {
  const feature = index === 0;
  const { ref, onPointerMove, onPointerLeave } =
    useSpotlight<HTMLAnchorElement>(2.4);

  return (
    <Link
      ref={ref}
      href={`/services/${service.slug}`}
      onPointerMove={onPointerMove}
      onPointerLeave={onPointerLeave}
      className={cn(
        "spotlight-card group relative flex flex-col overflow-hidden rounded-[1.4rem] border border-border bg-card/40 p-6 transition-[transform,border-color,background-color,box-shadow] duration-200 hover:border-foreground/25 hover:bg-card hover:shadow-[var(--shadow-soft)]",
        feature ? "min-h-[380px] p-7 sm:p-9 lg:min-h-[440px]" : "min-h-[210px]",
        className,
      )}
    >
      <div
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-foreground/15 to-transparent"
        aria-hidden="true"
      />
      {feature && (
        <>
          <span
            aria-hidden="true"
            className="text-outline pointer-events-none absolute -right-3 -top-8 font-heading text-[8rem] font-bold leading-none opacity-[0.07] sm:text-[10rem]"
          >
            01
          </span>
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -right-20 top-16 size-64 rounded-full border border-primary/15 bg-[radial-gradient(circle_at_35%_30%,color-mix(in_srgb,var(--pear)_16%,transparent),transparent_68%)] blur-[1px] sm:size-80"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute right-8 top-24 size-2 rounded-full bg-primary shadow-[0_0_24px_8px_rgba(215,250,130,0.25)]"
          />
        </>
      )}
      <div className="relative z-10 flex items-start justify-between">
        <span
          className={cn(
            "grid place-items-center rounded-2xl border border-border bg-background/60 text-foreground/80 shadow-[inset_0_1px_0_var(--glass-highlight)] transition-colors duration-500 group-hover:border-primary/35 group-hover:text-primary",
            feature ? "size-14" : "size-11",
          )}
        >
          <ServiceIcon
            name={service.icon}
            className={feature ? "size-6" : "size-5"}
          />
        </span>
        <span className="font-mono text-[10px] tracking-[0.18em] text-muted-foreground">
          {String(index + 1).padStart(2, "0")}
        </span>
      </div>

      <div
        className={cn(
          "relative z-10 mt-auto",
          feature ? "pt-16" : "pt-8",
        )}
      >
        <h3
          className={cn(
            "font-medium leading-tight tracking-[-0.03em]",
            feature
              ? "text-[clamp(1.5rem,2.6vw,2.35rem)]"
              : "text-lg sm:text-xl",
          )}
        >
          {service.title}
        </h3>
        <p
          className={cn(
            "mt-2 text-muted-foreground",
            feature
              ? "max-w-md text-sm leading-relaxed"
              : "line-clamp-2 text-[13px] leading-relaxed",
          )}
        >
          {feature ? service.description : service.tagline}
        </p>

        {feature && (
          <ul className="mt-6 grid max-w-lg gap-2.5 sm:grid-cols-2">
            {service.deliverables.slice(0, 4).map((item) => (
              <li
                key={item}
                className="flex items-start gap-2 text-[12.5px] leading-snug text-muted-foreground"
              >
                <Check className="mt-0.5 size-3.5 shrink-0 text-primary" />
                {item}
              </li>
            ))}
          </ul>
        )}

        <div className="mt-5 flex items-center justify-between">
          <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted-foreground">
            From ₹{service.startingPrice.toLocaleString("en-IN")}
            {service.slug === "website-maintenance-support" && "/mo"}
          </span>
          <span className="grid size-8 place-items-center rounded-full border border-border text-muted-foreground transition-all duration-300 group-hover:border-primary/40 group-hover:text-primary">
            <ArrowUpRight className="size-3.5 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
          </span>
        </div>
      </div>
    </Link>
  );
}

export function ServiceBento({ services }: { services: ServiceContent[] }) {
  const bySlug = new Map(services.map((service) => [service.slug, service]));
  const ordered = featuredSlugs
    .map((slug) => bySlug.get(slug))
    .filter((service): service is ServiceContent => Boolean(service));
  const items = ordered.length ? ordered : services.slice(0, 8);

  return (
    <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-12">
      {items.map((service, index) => (
        <ServiceCard
          key={service.slug}
          service={service}
          index={index}
          className={spans[index]}
        />
      ))}
    </div>
  );
}
