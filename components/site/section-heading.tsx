import type { ReactNode } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";

export function SectionHeading({
  index,
  kicker,
  title,
  description,
  action,
  className,
  align = "left",
}: {
  index?: string;
  kicker: string;
  title: ReactNode;
  description?: ReactNode;
  action?: { href: string; label: string };
  className?: string;
  align?: "left" | "center";
}) {
  return (
    <div
      className={cn(
        "flex flex-col gap-6 md:flex-row md:items-end md:justify-between",
        align === "center" && "items-center text-center md:flex-col md:text-center",
        className,
      )}
    >
      <div className={cn("max-w-2xl", align === "center" && "mx-auto")}>
        <div className="flex items-center gap-3">
          <span className="size-1 rounded-full bg-primary" aria-hidden="true" />
          {index && (
            <span className="font-mono text-[10px] tracking-[0.2em] text-primary">
              {index}
            </span>
          )}
          <span className="h-px w-8 bg-border" />
          <p className="kicker">{kicker}</p>
        </div>
        <h2 className="mt-5 text-[clamp(1.85rem,4.2vw,3.25rem)] font-semibold leading-[1.06] tracking-[-0.035em]">
          {title}
        </h2>
        {description && (
          <p className="mt-4 max-w-xl text-[15px] leading-relaxed text-muted-foreground">
            {description}
          </p>
        )}
      </div>
      {action && (
        <Link
          href={action.href}
          className="group inline-flex shrink-0 items-center gap-2 font-mono text-[11px] uppercase tracking-[0.16em] text-muted-foreground transition-colors hover:text-foreground"
        >
          {action.label}
          <span className="grid size-7 place-items-center rounded-full border border-border transition-colors group-hover:border-foreground/40">
            <ArrowRight className="size-3.5 transition-transform duration-300 group-hover:translate-x-0.5" />
          </span>
        </Link>
      )}
    </div>
  );
}
