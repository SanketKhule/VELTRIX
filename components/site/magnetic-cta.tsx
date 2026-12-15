"use client";

import { Magnetic } from "@/components/motion/magnetic";
import { ButtonLink } from "@/components/site/button-link";
import { ArrowUpRight } from "lucide-react";
import type { ReactNode } from "react";

export function MagneticCta({
  href,
  children,
  variant = "brand",
  size = "lg",
  external,
  className,
}: {
  href: string;
  children: ReactNode;
  variant?: "brand" | "glass" | "outline";
  size?: "default" | "sm" | "lg" | "xl";
  external?: boolean;
  className?: string;
}) {
  return (
    <Magnetic strength={0.18} className="inline-block">
      <ButtonLink
        href={href}
        variant={variant}
        size={size}
        external={external}
        className={className}
      >
        {children}
        <ArrowUpRight className="size-4 transition-transform duration-300 group-hover/button:translate-x-0.5 group-hover/button:-translate-y-0.5" />
      </ButtonLink>
    </Magnetic>
  );
}
