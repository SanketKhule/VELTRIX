"use client";

import type { ReactNode } from "react";
import { useSpotlight } from "@/components/motion/use-spotlight";
import { cn } from "@/lib/utils";

export function TiltCard({
  children,
  className,
  strength = 2.4,
}: {
  children: ReactNode;
  className?: string;
  strength?: number;
}) {
  const { ref, onPointerMove, onPointerLeave } =
    useSpotlight<HTMLDivElement>(strength);

  return (
    <div
      ref={ref}
      onPointerMove={onPointerMove}
      onPointerLeave={onPointerLeave}
      className={cn(
        "spotlight-card transition-transform duration-200 ease-out will-change-transform",
        className,
      )}
    >
      {children}
    </div>
  );
}
