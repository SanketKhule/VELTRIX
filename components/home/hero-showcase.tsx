"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import { useHydrated } from "@/components/motion/use-hydrated";
import { useCanRender3d } from "@/components/three/use-can-render-3d";
import {
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from "motion/react";
import { BrandMark } from "@/components/site/logo";
import { SceneBoundary } from "@/components/three/scene-boundary";

const HeroScene = dynamic(() => import("@/components/three/hero-scene"), {
  ssr: false,
  loading: () => null,
});

function StaticSculpture() {
  return (
    <div className="absolute inset-0 grid place-items-center">
      <div className="relative size-[76%] max-w-[400px]">
        <div className="absolute inset-[8%] animate-drift rounded-full bg-[radial-gradient(circle,#d7fa82_0%,#66706b_24%,transparent_68%)] opacity-20 blur-3xl" />
        <div className="absolute inset-[4%] rotate-[-8deg] rounded-[28%] border border-white/10 bg-[linear-gradient(145deg,rgba(255,255,255,0.12),rgba(255,255,255,0.01)_44%,rgba(215,250,130,0.09))] shadow-[inset_0_1px_0_rgba(255,255,255,0.25),0_50px_100px_-50px_rgba(215,250,130,0.5)] backdrop-blur-sm" />
        <div className="absolute inset-[14%] rotate-[7deg] rounded-[26%] border border-white/10 bg-[#0b0f0d]/65 shadow-[inset_0_1px_0_rgba(255,255,255,0.14)] backdrop-blur" />
        <BrandMark className="absolute left-1/2 top-1/2 size-[58%] -translate-x-1/2 -translate-y-1/2 rounded-[26%] shadow-[0_30px_80px_-24px_rgba(215,250,130,0.45)]" />
        <span className="absolute left-[8%] top-[28%] h-px w-[23%] bg-gradient-to-r from-transparent to-[#d7fa82]/70" />
        <span className="absolute right-[7%] top-[64%] h-px w-[26%] bg-gradient-to-r from-white/50 to-transparent" />
        <span className="absolute bottom-[8%] left-1/2 h-[16%] w-px bg-gradient-to-b from-[#d7fa82]/60 to-transparent" />
      </div>
    </div>
  );
}

export function HeroShowcase({
  availability,
  availabilityLabel,
}: {
  availability: boolean;
  availabilityLabel: string;
}) {
  const reduceMotion = useReducedMotion();
  const hydrated = useHydrated();
  const canRender3d = useCanRender3d();
  const stageRef = useRef<HTMLDivElement>(null);
  const [inView, setInView] = useState(true);

  const { scrollYProgress } = useScroll({
    target: stageRef,
    offset: ["start end", "end start"],
  });
  const y = useTransform(scrollYProgress, [0, 1], [20, -36]);
  const rotate = useTransform(scrollYProgress, [0, 1], [-1.2, 1.2]);

  useEffect(() => {
    const element = stageRef.current;
    if (!element) return;
    const observer = new IntersectionObserver(
      ([entry]) => setInView(entry.isIntersecting),
      { rootMargin: "160px" },
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  return (
    <motion.div
      ref={stageRef}
      style={hydrated && !reduceMotion ? { y, rotate } : undefined}
      className="relative"
    >
      <div
        aria-hidden="true"
        className="absolute -inset-8 -z-10 rounded-[3rem] bg-[radial-gradient(60%_60%_at_50%_40%,color-mix(in_srgb,var(--pear)_18%,transparent),transparent_72%)] blur-2xl"
      />

      <div className="relative animate-reveal-up overflow-hidden rounded-[2rem] border border-[var(--glass-border)] bg-[var(--surface-glass)] p-2 shadow-[var(--shadow-soft)] delay-300 backdrop-blur-2xl">
        <div
          className="relative aspect-[5/5.35] overflow-hidden rounded-[1.55rem] bg-[radial-gradient(120%_120%_at_50%_0%,#16201b_0%,#0d1210_58%,#080b09_100%)]"
        >
          <div className="aurora-field absolute inset-0 opacity-90" aria-hidden="true" />
          <div className="grid-lines absolute inset-0 opacity-25" aria-hidden="true" />

          <div className="art-corners pointer-events-none absolute inset-5 opacity-60" aria-hidden="true">
            <span className="absolute left-0 top-0 size-3 border-l border-t border-white/25" />
            <span className="absolute right-0 top-0 size-3 border-r border-t border-white/25" />
            <span className="absolute bottom-0 left-0 size-3 border-b border-l border-white/25" />
            <span className="absolute bottom-0 right-0 size-3 border-b border-r border-white/25" />
          </div>

          {canRender3d ? (
            <div className="absolute inset-0">
              <SceneBoundary fallback={<StaticSculpture />}>
                <HeroScene paused={!inView} scrollProgress={scrollYProgress} />
              </SceneBoundary>
            </div>
          ) : (
            <StaticSculpture />
          )}

          <div className="pointer-events-none absolute inset-x-5 top-4 flex items-center justify-between font-mono text-[8.5px] uppercase tracking-[0.22em] text-white/45">
            <span className="inline-flex items-center gap-2">
              <span className="size-1 rounded-full bg-[#d7fa82]" />
              V monogram — 01
            </span>
            <span>{canRender3d ? "Realtime render" : "Static edition"}</span>
          </div>

          <div className="pointer-events-none absolute inset-x-0 bottom-0 flex flex-col gap-4 bg-gradient-to-t from-[#080b09] via-[#080b09]/70 to-transparent px-5 pb-5 pt-16">
            <div className="flex items-end justify-between gap-4">
              <div>
                <p className="font-serif text-xl italic text-[#f4f3eb]">
                  Precision in Motion
                </p>
                <p className="mt-1 font-mono text-[8.5px] uppercase tracking-[0.2em] text-white/45">
                  Obsidian, chrome &amp; pear · 2026
                </p>
              </div>
              <span className="rounded-full border border-white/15 bg-white/[0.04] px-2.5 py-1 font-mono text-[8px] uppercase tracking-[0.16em] text-white/55 backdrop-blur">
                Three.js
              </span>
            </div>
          </div>

          <span className="pointer-events-none absolute -right-1 top-1/2 hidden -translate-y-1/2 rotate-90 font-mono text-[8px] uppercase tracking-[0.35em] text-white/30 sm:block">
            VELTRIX / FORM 001
          </span>
        </div>
      </div>

      <div className="absolute -left-3 top-6 hidden rotate-[-3deg] items-center gap-2.5 rounded-2xl border border-[var(--glass-border)] bg-[var(--surface-glass-strong)] px-3.5 py-2.5 shadow-[var(--shadow-soft)] backdrop-blur-xl sm:flex">
        <BrandMark className="size-8 rounded-xl" />
        <span className="flex flex-col leading-none">
          <span className="font-heading text-[12px] font-semibold">
            Future × Function
          </span>
          <span className="mt-1 font-mono text-[8px] uppercase tracking-[0.18em] text-muted-foreground">
            Veltrix Technologies
          </span>
        </span>
      </div>

      <div className="absolute -bottom-4 left-4 flex items-center gap-2 rounded-full border border-[var(--glass-border)] bg-[var(--surface-glass-strong)] px-3.5 py-2 font-mono text-[9px] uppercase tracking-[0.14em] text-muted-foreground shadow-[var(--shadow-soft)] backdrop-blur-xl">
        <span
          className={`size-1.5 rounded-full ${availability ? "bg-primary animate-pulse-dot" : "bg-amber-400"}`}
        />
        {availability ? availabilityLabel : "Currently booked"}
      </div>
    </motion.div>
  );
}
