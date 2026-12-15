"use client";

import Image from "next/image";
import { motion, useScroll, useTransform } from "motion/react";
import { useRef } from "react";
import { Globe2, Sparkles } from "lucide-react";
import { BrandMark } from "@/components/site/logo";
import { useHydrated } from "@/components/motion/use-hydrated";

export function HeroPortrait({
  hasPortrait,
  available,
  availabilityLabel,
}: {
  hasPortrait: boolean;
  available: boolean;
  availabilityLabel: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const hydrated = useHydrated();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });
  const y = useTransform(scrollYProgress, [0, 1], [0, -34]);
  const ringRotate = useTransform(scrollYProgress, [0, 1], [0, 18]);


  return (
    <motion.div
      ref={ref}
      style={hydrated ? { y } : undefined}
      className="relative mx-auto w-full max-w-[460px] lg:max-w-none"
    >
      <div className="absolute -inset-4 rounded-[2.4rem] bg-[radial-gradient(70%_70%_at_60%_30%,color-mix(in_srgb,var(--primary)_18%,transparent),transparent_70%)] blur-2xl" />

      <div className="relative overflow-hidden rounded-[2rem] border border-[var(--glass-border)] bg-[#080b09] shadow-[var(--shadow-soft)]">
        <div className="relative aspect-[4/5] overflow-hidden">
          <div className="absolute inset-0 bg-[radial-gradient(120%_100%_at_70%_0%,#16281f_0%,#0c120f_48%,#080b09_100%)]" />
          <div className="aurora-field absolute inset-0 opacity-80" aria-hidden="true" />
          <div className="grid-lines absolute inset-0 opacity-50" aria-hidden="true" />

          <motion.div
            style={hydrated ? { rotate: ringRotate } : undefined}
            className="pointer-events-none absolute left-1/2 top-[38%] aspect-square w-[78%] -translate-x-1/2 -translate-y-1/2"
            aria-hidden="true"
          >
            <div className="absolute inset-0 rounded-full border border-white/10" />
            <div className="absolute inset-[12%] rounded-full border border-white/[0.07]" />
            <div className="absolute inset-[26%] rounded-full border border-white/[0.05]" />
            <div className="absolute left-1/2 top-0 size-1.5 -translate-x-1/2 rounded-full bg-[#d7fa82] shadow-[0_0_16px_4px_rgba(215,250,130,0.35)]" />
            <div className="absolute bottom-[16%] right-[6%] size-1 rounded-full bg-[#9ba89f] shadow-[0_0_14px_4px_rgba(155,168,159,0.35)]" />
          </motion.div>

          <div
            className="pointer-events-none absolute left-1/2 top-[40%] size-[58%] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle_at_35%_30%,rgba(215,250,130,0.22),rgba(47,106,79,0.24)_45%,transparent_70%)] blur-2xl"
            aria-hidden="true"
          />

          {hasPortrait ? (
            <Image
              src="/portrait.jpg"
              alt="Portrait of Sanket Khule, full stack developer"
              fill
              priority
              sizes="(max-width: 1024px) 90vw, 40vw"
              className="object-cover object-center"
            />
          ) : (
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <BrandMark className="size-28 drop-shadow-[0_20px_45px_rgba(215,250,130,0.28)]" />
              <div className="mt-6 flex items-center gap-3">
                <span className="h-px w-8 bg-white/25" />
                <span className="font-mono text-[9px] uppercase tracking-[0.3em] text-white/55">
                  Full Stack · Design × Code
                </span>
                <span className="h-px w-8 bg-white/25" />
              </div>
            </div>
          )}

          <div className="absolute inset-x-4 top-4 flex items-center justify-between">
            <span className="rounded-full border border-white/15 bg-black/25 px-3 py-1.5 font-mono text-[9px] uppercase tracking-[0.2em] text-white/65 backdrop-blur-md">
              Founder / 01
            </span>
            <span className="rounded-full border border-white/15 bg-black/25 px-3 py-1.5 font-mono text-[9px] uppercase tracking-[0.2em] text-white/65 backdrop-blur-md">
              2026
            </span>
          </div>

          <div className="absolute inset-x-4 bottom-4">
            <div className="glass-strong flex items-center justify-between gap-4 rounded-2xl px-4 py-3.5">
              <div>
                <p className="font-heading text-sm font-semibold tracking-tight text-white">
                  Sanket Khule
                </p>
                <p className="mt-1 font-mono text-[8.5px] uppercase tracking-[0.18em] text-white/55">
                  Full Stack Developer
                </p>
              </div>
              <div className="text-right">
                <p className="font-mono text-[8.5px] uppercase tracking-[0.16em] text-white/45">
                  India
                </p>
                <p className="mt-1 font-mono text-[8.5px] uppercase tracking-[0.16em] text-white/45">
                  Worldwide
                </p>
              </div>
            </div>
          </div>

          <div className="noise-chip pointer-events-none absolute inset-0 mix-blend-overlay opacity-[0.06]" aria-hidden="true" />
        </div>
      </div>

      <div className="absolute -left-3 top-10 hidden items-center gap-2.5 rounded-2xl border border-[var(--glass-border)] bg-[var(--surface-glass-strong)] px-3.5 py-2.5 backdrop-blur-xl sm:flex">
        <span
          className={`size-2 rounded-full ${available ? "bg-primary animate-pulse-dot" : "bg-amber-400"}`}
        />
        <span className="text-[11px] font-medium">
          {available ? availabilityLabel : "Currently booked"}
        </span>
      </div>

      <div className="absolute -right-2 bottom-16 hidden items-center gap-2 rounded-2xl border border-[var(--glass-border)] bg-[var(--surface-glass-strong)] px-3.5 py-2.5 backdrop-blur-xl md:flex">
        <Globe2 className="size-3.5 text-primary" />
        <span className="font-mono text-[9px] uppercase tracking-[0.16em] text-muted-foreground">
          Remote worldwide
        </span>
      </div>

      <div className="animate-float absolute -bottom-5 left-6 hidden items-center gap-2 rounded-full border border-[var(--glass-border)] bg-[var(--surface-glass-strong)] px-3 py-2 backdrop-blur-xl sm:flex">
        <Sparkles className="size-3.5 text-primary" />
        <span className="font-mono text-[9px] uppercase tracking-[0.18em] text-muted-foreground">
          Design-led engineering
        </span>
      </div>
    </motion.div>
  );
}

