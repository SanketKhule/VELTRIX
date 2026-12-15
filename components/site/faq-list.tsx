import { Plus } from "lucide-react";
import type { ReactNode } from "react";

export type FaqItem = { question: string; answer: ReactNode };

export function FaqList({ items }: { items: FaqItem[] }) {
  return (
    <div className="border-t border-border">
      {items.map((item, index) => (
        <details key={item.question} className="group border-b border-border">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-6 py-5 transition-colors hover:text-primary [&::-webkit-details-marker]:hidden">
            <span className="flex items-baseline gap-4">
              <span className="hidden font-mono text-[10px] text-muted-foreground sm:inline">
                {String(index + 1).padStart(2, "0")}
              </span>
              <span className="font-heading text-[17px] font-medium tracking-[-0.015em] sm:text-lg">
                {item.question}
              </span>
            </span>
            <span className="grid size-8 shrink-0 place-items-center rounded-full border border-border text-muted-foreground transition-all duration-300 group-open:rotate-45 group-open:border-primary/40 group-open:text-primary">
              <Plus className="size-4" />
            </span>
          </summary>
          <div className="pb-6 text-sm leading-relaxed text-muted-foreground sm:pl-10 sm:pr-14">
            {item.answer}
          </div>
        </details>
      ))}
    </div>
  );
}
