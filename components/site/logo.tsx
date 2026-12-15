import Link from "next/link";
import type { MouseEventHandler } from "react";
import { cn } from "@/lib/utils";

export function BrandMark({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 64 64"
      role="img"
      aria-hidden="true"
      className={cn("size-10 shrink-0", className)}
    >
      <defs>
        <linearGradient id="veltrix-tile" x1="8" y1="4" x2="56" y2="60">
          <stop offset="0" stopColor="#1d2421" />
          <stop offset="0.52" stopColor="#101412" />
          <stop offset="1" stopColor="#080b0a" />
        </linearGradient>
        <linearGradient id="veltrix-pear" x1="9" y1="8" x2="33" y2="54">
          <stop offset="0" stopColor="#efffc5" />
          <stop offset="0.42" stopColor="#d7fa82" />
          <stop offset="1" stopColor="#8faf42" />
        </linearGradient>
        <linearGradient id="veltrix-metal" x1="31" y1="8" x2="51" y2="55">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="0.22" stopColor="#89958f" />
          <stop offset="0.48" stopColor="#eef2ef" />
          <stop offset="0.76" stopColor="#66716c" />
          <stop offset="1" stopColor="#cbd3cf" />
        </linearGradient>
        <linearGradient id="veltrix-spine" x1="26" y1="8" x2="39" y2="31">
          <stop offset="0" stopColor="#d7fa82" />
          <stop offset="1" stopColor="#314132" />
        </linearGradient>
      </defs>
      <rect width="64" height="64" rx="17" fill="url(#veltrix-tile)" />
      <rect
        x="0.75"
        y="0.75"
        width="62.5"
        height="62.5"
        rx="16.25"
        fill="none"
        stroke="rgba(244,243,235,0.2)"
        strokeWidth="1.5"
      />
      <path d="M7 9h14l11.2 28.2L25.2 55Z" fill="url(#veltrix-pear)" />
      <path d="M43 9h14L37.2 55h-12l7-17.8Z" fill="url(#veltrix-metal)" />
      <path d="M27 9h14l-7.7 20-5.5-12Z" fill="url(#veltrix-spine)" />
      <path
        d="M43 9h14L37.2 55h-12"
        fill="none"
        stroke="rgba(255,255,255,0.38)"
        strokeWidth="0.8"
      />
    </svg>
  );
}

export function Logo({
  className,
  compact = false,
  onClick,
}: {
  className?: string;
  compact?: boolean;
  onClick?: MouseEventHandler<HTMLAnchorElement>;
}) {
  return (
    <Link
      href="/"
      onClick={onClick}
      aria-label="VELTRIX — Veltrix Technologies home"
      className={cn("group flex items-center gap-3", className)}
    >
      <BrandMark className="transition-transform duration-500 group-hover:-rotate-3 group-hover:scale-[1.03]" />
      {!compact && (
        <span className="flex flex-col leading-none">
          <span className="font-heading text-[15px] font-semibold tracking-[0.16em]">
            VELTRIX
          </span>
          <span className="mt-[5px] font-mono text-[7.5px] uppercase tracking-[0.19em] text-muted-foreground">
            Veltrix Technologies
          </span>
        </span>
      )}
    </Link>
  );
}
