import { cn } from "@/lib/utils";

export function Marquee({
  items,
  className,
  label,
}: {
  items: readonly string[];
  className?: string;
  label?: string;
}) {
  return (
    <div
      className={cn("edge-fade relative overflow-hidden", className)}
      role="region"
      aria-label={label}
    >
      <div className="marquee-track items-center gap-0">
        {[0, 1].map((copy) => (
          <div
            key={copy}
            className="flex shrink-0 items-center"
            aria-hidden={copy === 1}
          >
            {items.map((item, index) => (
              <div
                key={`${copy}-${item}-${index}`}
                className="flex items-center"
              >
                <span className="whitespace-nowrap px-6 font-heading text-lg tracking-[-0.02em] text-foreground/75 sm:px-8 sm:text-xl">
                  {item}
                </span>
                <span className="size-1 rounded-full bg-primary/60" />
              </div>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
