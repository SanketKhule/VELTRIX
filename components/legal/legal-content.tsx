import type { ReactNode } from "react";

export type LegalSection = {
  id: string;
  title: string;
  body: ReactNode;
};

export function LegalContent({ sections }: { sections: LegalSection[] }) {
  return (
    <div className="grid gap-10 lg:grid-cols-12 lg:gap-16">
      <aside className="lg:col-span-3">
        <div className="lg:sticky lg:top-28">
          <p className="kicker">On this page</p>
          <nav aria-label="Sections" className="mt-4 border-t border-border">
            {sections.map((section, index) => (
              <a
                key={section.id}
                href={`#${section.id}`}
                className="flex items-baseline gap-3 border-b border-border py-2.5 text-[12px] text-muted-foreground transition-colors hover:text-foreground"
              >
                <span className="font-mono text-[9px] text-primary">
                  {String(index + 1).padStart(2, "0")}
                </span>
                {section.title}
              </a>
            ))}
          </nav>
        </div>
      </aside>

      <article className="lg:col-span-9">
        <div className="space-y-10">
          {sections.map((section, index) => (
            <section
              key={section.id}
              id={section.id}
              className="scroll-mt-28 border-t border-border pt-7 first:border-t-0 first:pt-0"
            >
              <div className="flex items-baseline gap-3">
                <span className="font-mono text-[10px] text-primary">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <h2 className="font-heading text-xl font-medium tracking-[-0.02em] sm:text-2xl">
                  {section.title}
                </h2>
              </div>
              <div className="mt-4 space-y-4 text-[14px] leading-relaxed text-muted-foreground [&_a]:text-foreground [&_a]:underline [&_a]:decoration-border [&_a]:underline-offset-4 [&_a:hover]:text-primary [&_li]:ml-5 [&_li]:list-disc [&_strong]:font-medium [&_strong]:text-foreground">
                {section.body}
              </div>
            </section>
          ))}
        </div>
      </article>
    </div>
  );
}
