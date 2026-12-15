import {
  FileCheck2,
  Gauge,
  Layers,
  Target,
  UserRound,
  type LucideIcon,
} from "lucide-react";
import { Reveal } from "@/components/motion/reveal";
import { SectionHeading } from "@/components/site/section-heading";
import { whyPoints, personalStatement } from "@/lib/content/site-content";

const icons: Record<string, LucideIcon> = {
  "user-round": UserRound,
  layers: Layers,
  target: Target,
  gauge: Gauge,
  "file-check": FileCheck2,
};

export function WhySection() {
  return (
    <section className="section-pad relative border-y border-border bg-card/20">
      <div className="container-shell">
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-4">
            <div className="lg:sticky lg:top-32">
              <SectionHeading
                index="03"
                kicker="Why work together"
                title={
                  <>
                    Senior thinking,
                    <br />
                    built into{" "}
                    <span className="editorial">
                      every
                      <br />
                      layer.
                    </span>
                  </>
                }
                description="Veltrix stays deliberately close to the work. Strategy, design, and engineering remain connected from first conversation through launch and support."
              />
              <blockquote className="mt-8 border-l border-primary/40 pl-5">
                <p className="font-heading text-[15px] leading-relaxed tracking-[-0.01em] text-foreground/80">
                  &ldquo;{personalStatement}&rdquo;
                </p>
                <footer className="mt-3 font-mono text-[9px] uppercase tracking-[0.18em] text-muted-foreground">
                  Sanket Khule — Founder
                </footer>
              </blockquote>
            </div>
          </div>

          <div className="lg:col-span-8">
            <div className="border-t border-border">
              {whyPoints.map((point, index) => {
                const Icon = icons[point.icon] ?? Layers;
                return (
                  <Reveal key={point.title} delay={index * 0.04}>
                    <div className="group grid gap-4 border-b border-border py-7 sm:grid-cols-[auto_1fr] sm:gap-6">
                      <div className="flex items-center gap-4 sm:block">
                        <span className="grid size-11 place-items-center rounded-xl border border-border bg-background/50 text-muted-foreground transition-colors duration-300 group-hover:border-primary/30 group-hover:text-primary">
                          <Icon className="size-5" />
                        </span>
                        <span className="font-mono text-[10px] text-muted-foreground sm:mt-3 sm:block sm:pl-1">
                          0{index + 1}
                        </span>
                      </div>
                      <div>
                        <h3 className="font-heading text-xl font-medium tracking-[-0.025em] sm:text-2xl">
                          {point.title}
                        </h3>
                        <p className="mt-2 max-w-xl text-sm leading-relaxed text-muted-foreground">
                          {point.description}
                        </p>
                      </div>
                    </div>
                  </Reveal>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
