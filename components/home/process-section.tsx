import { ArrowRight } from "lucide-react";
import { Reveal } from "@/components/motion/reveal";
import { SectionHeading } from "@/components/site/section-heading";
import { processSteps } from "@/lib/content/site-content";

export function ProcessSection() {
  return (
    <section className="section-pad relative">
      <div className="container-shell">
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-4">
            <div className="lg:sticky lg:top-32">
              <SectionHeading
                index="04"
                kicker="How it works"
                title={
                  <>
                    From first call
                    <br />
                    to <span className="editorial">launch.</span>
                  </>
                }
                description="A calm, predictable process with visible progress. No black boxes, no mystery status updates."
              />
              <div className="mt-8 rounded-2xl border border-border bg-card/40 p-5">
                <p className="font-mono text-[9px] uppercase tracking-[0.18em] text-muted-foreground">
                  Working rhythm
                </p>
                <ul className="mt-4 space-y-2.5 text-sm text-muted-foreground">
                  <li className="flex items-center gap-2">
                    <ArrowRight className="size-3.5 text-primary" />
                    Async updates with a live preview
                  </li>
                  <li className="flex items-center gap-2">
                    <ArrowRight className="size-3.5 text-primary" />
                    Scheduled calls when decisions matter
                  </li>
                  <li className="flex items-center gap-2">
                    <ArrowRight className="size-3.5 text-primary" />
                    Written scope before work begins
                  </li>
                </ul>
              </div>
            </div>
          </div>

          <div className="lg:col-span-8">
            <ol className="relative">
              <span
                className="absolute bottom-6 left-[19px] top-6 w-px bg-gradient-to-b from-primary/50 via-border to-transparent"
                aria-hidden="true"
              />
              {processSteps.map((step, index) => (
                <Reveal key={step.number} delay={index * 0.05}>
                  <li className="relative grid gap-4 pb-10 pl-16 last:pb-0 sm:gap-2 sm:pb-12">
                    <span className="absolute left-0 top-0 grid size-10 place-items-center rounded-full border border-border bg-background font-mono text-[10px] text-muted-foreground">
                      {step.number}
                    </span>
                    <div className="flex flex-col gap-2">
                      <h3 className="font-heading text-xl font-medium tracking-[-0.025em] sm:text-2xl">
                        {step.title}
                      </h3>
                      <p className="max-w-xl text-sm leading-relaxed text-muted-foreground">
                        {step.description}
                      </p>
                      <p className="mt-1 font-mono text-[9px] uppercase tracking-[0.16em] text-muted-foreground/70">
                        {step.detail}
                      </p>
                    </div>
                  </li>
                </Reveal>
              ))}
            </ol>
          </div>
        </div>
      </div>
    </section>
  );
}
