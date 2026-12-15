import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { ServiceIcon } from "@/components/site/service-icon";
import type { ServiceContent } from "@/lib/content/services";

export function ServiceDirectory({ services }: { services: ServiceContent[] }) {
  return (
    <div className="border-t border-border">
      {services.map((service, index) => (
        <Link
          key={service.slug}
          href={`/services/${service.slug}`}
          className="group grid gap-5 border-b border-border py-7 transition-colors duration-300 hover:bg-card/30 sm:grid-cols-[48px_1fr_auto] sm:items-start sm:gap-6 sm:px-2 lg:py-8"
        >
          <div className="flex items-center gap-4 sm:block">
            <span className="font-mono text-[10px] text-muted-foreground">
              {String(index + 1).padStart(2, "0")}
            </span>
            <span className="grid size-10 place-items-center rounded-xl border border-border bg-background/50 text-muted-foreground transition-colors duration-300 group-hover:border-primary/30 group-hover:text-primary sm:mt-3">
              <ServiceIcon name={service.icon} className="size-[18px]" />
            </span>
          </div>

          <div className="max-w-2xl">
            <h2 className="font-heading text-xl font-medium tracking-[-0.025em] transition-colors group-hover:text-primary sm:text-2xl">
              {service.title}
            </h2>
            <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
              {service.tagline}
            </p>
            <ul className="mt-4 flex flex-wrap gap-1.5">
              {service.technologies.slice(0, 4).map((tech) => (
                <li
                  key={tech}
                  className="rounded-full border border-border px-2.5 py-1 font-mono text-[9px] uppercase tracking-[0.08em] text-muted-foreground"
                >
                  {tech}
                </li>
              ))}
            </ul>
          </div>

          <div className="flex items-center justify-between gap-6 sm:flex-col sm:items-end sm:justify-between sm:self-stretch">
            <div className="sm:text-right">
              <p className="font-mono text-[9px] uppercase tracking-[0.14em] text-muted-foreground">
                from
              </p>
              <p className="mt-0.5 font-heading text-base font-medium tracking-tight">
                ₹{service.startingPrice.toLocaleString("en-IN")}
                {service.priceNote?.toLowerCase().includes("month") && (
                  <span className="text-xs font-normal text-muted-foreground">
                    /mo
                  </span>
                )}
              </p>
            </div>
            <span className="grid size-9 place-items-center rounded-full border border-border text-muted-foreground transition-all duration-300 group-hover:border-primary/40 group-hover:text-primary">
              <ArrowUpRight className="size-3.5 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </span>
          </div>
        </Link>
      ))}
    </div>
  );
}
