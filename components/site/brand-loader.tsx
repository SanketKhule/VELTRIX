import { BrandMark } from "@/components/site/logo";
import { cn } from "@/lib/utils";

export function BrandLoader({
  label = "Engineering your experience",
  fullScreen = false,
}: {
  label?: string;
  fullScreen?: boolean;
}) {
  return (
    <div
      role="status"
      aria-live="polite"
      className={cn(
        "grid place-items-center bg-background",
        fullScreen ? "min-h-screen" : "min-h-[240px]",
      )}
    >
      <div className="flex flex-col items-center">
        <div className="relative">
          <span className="absolute inset-1 animate-ping rounded-[1.1rem] bg-primary/15 [animation-duration:1.8s]" />
          <BrandMark className="veltrix-loader-mark relative size-14 shadow-[0_20px_55px_-18px_rgba(215,250,130,0.6)]" />
          <span className="veltrix-loader-scan absolute inset-x-2 top-1/2 h-px bg-primary/80 shadow-[0_0_14px_2px_rgba(215,250,130,0.5)]" />
        </div>
        <p className="mt-5 font-heading text-[12px] font-semibold tracking-[0.28em]">
          VELTRIX
        </p>
        <p className="mt-2 font-mono text-[8px] uppercase tracking-[0.18em] text-muted-foreground">
          {label}
        </p>
      </div>
      <span className="sr-only">Loading</span>
    </div>
  );
}
