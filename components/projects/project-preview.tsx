import type { CSSProperties } from "react";
import { cn } from "@/lib/utils";

type AccentConfig = {
  canvas: string;
  panel: string;
  line: string;
  text: string;
  muted: string;
  accent: string;
  accentSoft: string;
  dark: boolean;
};

const accents: Record<string, AccentConfig> = {
  indigo: {
    canvas: "#0b1210",
    panel: "#15231c",
    line: "rgba(244,243,235,0.13)",
    text: "#f4f3eb",
    muted: "#9ba89f",
    accent: "#d7fa82",
    accentSoft: "#23392b",
    dark: true,
  },
  amber: {
    canvas: "#f1e9dd",
    panel: "#faf4ea",
    line: "rgba(42,33,22,0.14)",
    text: "#241c13",
    muted: "#897962",
    accent: "#a4672b",
    accentSoft: "#e3cfae",
    dark: false,
  },
  stone: {
    canvas: "#e9e6df",
    panel: "#f7f5f0",
    line: "rgba(29,27,23,0.14)",
    text: "#1c1a17",
    muted: "#77716a",
    accent: "#57514a",
    accentSoft: "#d6d0c6",
    dark: false,
  },
  emerald: {
    canvas: "#101412",
    panel: "#1e2924",
    line: "rgba(244,243,235,0.13)",
    text: "#f4f3eb",
    muted: "#9ba89f",
    accent: "#d7fa82",
    accentSoft: "#2c3c33",
    dark: true,
  },
  glacier: {
    canvas: "#0a0f0a",
    panel: "#121a12",
    line: "rgba(242,241,235,0.13)",
    text: "#f4f3eb",
    muted: "#9aa88f",
    accent: "#d7fa82",
    accentSoft: "#25331a",
    dark: true,
  },
  rose: {
    canvas: "#f3ece9",
    panel: "#fbf7f4",
    line: "rgba(46,30,28,0.13)",
    text: "#261d1b",
    muted: "#8b7a75",
    accent: "#a45a5f",
    accentSoft: "#e7d2ce",
    dark: false,
  },
};

function Lines({
  count = 3,
  className,
  opacity = "opacity-20",
}: {
  count?: number;
  className?: string;
  opacity?: string;
}) {
  const widths = ["100%", "86%", "72%", "92%", "64%"];
  return (
    <div className={cn("space-y-1.5", className)}>
      {Array.from({ length: count }).map((_, index) => (
        <div
          key={index}
          className={cn("h-[3px] rounded-full bg-current", opacity)}
          style={{ width: widths[index % widths.length] }}
        />
      ))}
    </div>
  );
}

function BrowserChrome({
  url,
  children,
  accent,
}: {
  url: string;
  children: React.ReactNode;
  accent: AccentConfig;
}) {
  return (
    <div
      className="relative flex h-full flex-col overflow-hidden rounded-[14px] border shadow-[0_30px_60px_-30px_rgba(0,0,0,0.6)] sm:rounded-2xl"
      style={{ borderColor: accent.line, background: accent.canvas }}
    >
      <div
        className="flex items-center gap-1.5 border-b px-2.5 py-2 sm:px-3"
        style={{ borderColor: accent.line }}
      >
        <span className="size-1.5 rounded-full bg-[#ff6b5e]/80" />
        <span className="size-1.5 rounded-full bg-[#ffc65c]/80" />
        <span className="size-1.5 rounded-full bg-[#5cd68a]/80" />
        <span
          className="ml-2 truncate rounded-full px-2.5 py-0.5 font-mono text-[6px] tracking-wide sm:text-[7px]"
          style={{ background: accent.panel, color: accent.muted }}
        >
          {url}
        </span>
      </div>
      <div className="relative flex-1 overflow-hidden">{children}</div>
    </div>
  );
}

function Phone({
  accent,
  title,
}: {
  accent: AccentConfig;
  title: string;
}) {
  return (
    <div
      className="absolute -bottom-4 right-2 hidden w-[21%] max-w-[104px] overflow-hidden rounded-[16px] border-[3px] border-[#0b0d12] shadow-[0_20px_40px_-15px_rgba(0,0,0,0.55)] min-[360px]:block sm:right-3"
      style={{ background: accent.canvas }}
      aria-hidden="true"
    >
      <div className="flex items-center justify-center pt-1.5">
        <span className="h-1 w-6 rounded-full bg-white/20" />
      </div>
      <div className="px-2 pb-3 pt-2">
        <p
          className="truncate font-heading text-[7px] font-semibold"
          style={{ color: accent.text }}
        >
          {title}
        </p>
        <div
          className="mt-1.5 h-9 rounded-md"
          style={{
            background: `linear-gradient(140deg, ${accent.accent}, ${accent.accentSoft})`,
          }}
        />
        <div className="mt-1.5 space-y-1">
          <div className="h-[3px] w-full rounded-full bg-current opacity-20" style={{ color: accent.text }} />
          <div className="h-[3px] w-2/3 rounded-full bg-current opacity-20" style={{ color: accent.text }} />
        </div>
        <div className="mt-2 grid grid-cols-2 gap-1">
          <div className="h-6 rounded" style={{ background: accent.panel }} />
          <div className="h-6 rounded" style={{ background: accent.panel }} />
        </div>
        <div
          className="mt-2 h-4 rounded-full"
          style={{ background: accent.accent }}
        />
      </div>
    </div>
  );
}

function EcommerceMock({ accent }: { accent: AccentConfig }) {
  return (
    <div className="flex h-full flex-col p-2.5 sm:p-4" style={{ color: accent.text }}>
      <div className="flex items-center justify-between">
        <span className="font-heading text-[8px] font-semibold tracking-[0.14em] sm:text-[10px]">
          ASTER &amp; VALE
        </span>
        <div className="flex gap-2 opacity-60">
          <span className="text-[6px] sm:text-[7px]">Shop</span>
          <span className="text-[6px] sm:text-[7px]">Collections</span>
          <span className="text-[6px] sm:text-[7px]">Journal</span>
        </div>
      </div>
      <div className="mt-3 grid flex-1 grid-cols-2 gap-2 sm:mt-4 sm:gap-3">
        <div className="flex flex-col justify-between">
          <div>
            <p className="font-heading text-[13px] leading-[1.05] tracking-[-0.03em] sm:text-[22px]">
              Objects for
              <br />
              slower living.
            </p>
            <p className="mt-1.5 max-w-[90%] text-[6px] leading-relaxed opacity-60 sm:text-[8px]">
              Considered furniture in solid oak, linen and stone. Built to
              outlast trends.
            </p>
            <span
              className="mt-2 inline-block rounded-full px-2 py-1 text-[6px] font-semibold sm:mt-3 sm:text-[7px]"
              style={{ background: accent.accent, color: "#fff7ec" }}
            >
              Explore the collection
            </span>
          </div>
          <div className="grid grid-cols-2 gap-1.5">
            {[0, 1].map((index) => (
              <div
                key={index}
                className="rounded-md p-1"
                style={{ background: accent.panel }}
              >
                <div
                  className="h-6 rounded sm:h-8"
                  style={{
                    background:
                      index === 0
                        ? `linear-gradient(150deg, ${accent.accentSoft}, ${accent.accent})`
                        : accent.accentSoft,
                  }}
                />
                <div className="mt-1 h-[2px] w-3/4 rounded-full bg-current opacity-40" />
              </div>
            ))}
          </div>
        </div>
        <div
          className="relative overflow-hidden rounded-lg"
          style={{
            background: `radial-gradient(120% 100% at 30% 20%, ${accent.accentSoft}, ${accent.canvas})`,
          }}
        >
          <div
            className="absolute inset-x-3 bottom-3 top-6 rounded-t-[50%] border"
            style={{ borderColor: accent.line }}
          />
          <div
            className="absolute bottom-8 left-1/2 h-16 w-12 -translate-x-1/2 rounded-md sm:h-24 sm:w-16"
            style={{ background: accent.text, opacity: 0.16 }}
          />
          <span
            className="absolute bottom-2 left-2 font-mono text-[6px] tracking-wide"
            style={{ color: accent.muted }}
          >
            No. 04 / Oak lounge
          </span>
        </div>
      </div>
    </div>
  );
}

function WebMock({ accent }: { accent: AccentConfig }) {
  return (
    <div className="flex h-full flex-col p-2.5 sm:p-4" style={{ color: accent.text }}>
      <div className="flex items-center justify-between">
        <span className="font-heading text-[8px] font-semibold tracking-[0.2em] sm:text-[9px]">
          FORMA
        </span>
        <span className="font-mono text-[6px] opacity-50">INDEX / PRACTICE / CONTACT</span>
      </div>
      <div className="mt-2 flex items-baseline justify-between border-t pt-2" style={{ borderColor: accent.line }}>
        <p className="font-heading text-[26px] font-medium leading-none tracking-[-0.06em] sm:text-[40px]">
          Atelier
        </p>
        <p className="max-w-[35%] text-[6px] leading-relaxed opacity-60 sm:text-[7px]">
          Architecture of restraint. A fictional practice study.
        </p>
      </div>
      <div className="mt-2 grid flex-1 grid-cols-3 gap-1.5 sm:gap-2">
        <div
          className="col-span-2 rounded-md"
          style={{
            background: `linear-gradient(140deg, ${accent.accentSoft}, ${accent.panel})`,
          }}
        >
          <div className="flex h-full items-end p-2">
            <span className="font-mono text-[6px] opacity-60">01 — Stone House</span>
          </div>
        </div>
        <div className="flex flex-col gap-1.5 sm:gap-2">
          <div className="flex-1 rounded-md" style={{ background: accent.panel }} />
          <div
            className="flex-1 rounded-md"
            style={{ background: accent.accentSoft }}
          />
        </div>
      </div>
      <div className="mt-2 flex justify-between font-mono text-[5.5px] uppercase tracking-widest opacity-50">
        <span>Residential</span>
        <span>Cultural</span>
        <span>Interiors</span>
        <span>2021 — 2026</span>
      </div>
    </div>
  );
}

function SaasMock({ accent }: { accent: AccentConfig }) {
  const bars = [38, 60, 44, 78, 56, 88, 70, 94];
  return (
    <div className="flex h-full" style={{ color: accent.text }}>
      <div
        className="flex w-[22%] flex-col gap-2 border-r p-2"
        style={{ borderColor: accent.line }}
      >
        <span className="font-heading text-[7px] font-semibold">PulseBoard</span>
        <div className="mt-1 space-y-1">
          {[0, 1, 2, 3].map((index) => (
            <div
              key={index}
              className="rounded px-1.5 py-1 font-mono text-[5px] sm:text-[6px]"
              style={{
                background: index === 0 ? accent.accentSoft : "transparent",
                color: index === 0 ? accent.accent : accent.muted,
              }}
            >
              {["Overview", "Questions", "Cohorts", "Events"][index]}
            </div>
          ))}
        </div>
        <div className="mt-auto flex items-center gap-1">
          <span
            className="grid size-3 place-items-center rounded-full text-[5px] font-bold"
            style={{ background: accent.accent, color: "#0c0f1c" }}
          >
            S
          </span>
          <span className="font-mono text-[5px] opacity-60">Workspace</span>
        </div>
      </div>
      <div className="flex-1 p-2">
        <div className="flex items-center justify-between">
          <div>
            <p className="font-heading text-[10px] font-medium tracking-tight sm:text-[12px]">
              Product pulse
            </p>
            <p className="font-mono text-[5px] uppercase tracking-widest opacity-50">
              Last 7 days
            </p>
          </div>
          <span
            className="rounded-full px-1.5 py-0.5 font-mono text-[5px]"
            style={{ background: accent.accentSoft, color: accent.accent }}
          >
            Live
          </span>
        </div>
        <div className="mt-2 grid grid-cols-3 gap-1">
          {[
            ["Visitors", "12.4k", "+8%"],
            ["Activation", "38%", "+2.1"],
            ["Retention", "71%", "−0.4"],
          ].map(([label, value, delta]) => (
            <div
              key={label}
              className="rounded-md p-1.5"
              style={{ background: accent.panel }}
            >
              <p className="font-mono text-[4.5px] uppercase tracking-wide opacity-45">
                {label}
              </p>
              <p className="font-heading text-[10px] font-semibold">{value}</p>
              <p
                className="font-mono text-[4.5px]"
                style={{ color: accent.accent }}
              >
                {delta}
              </p>
            </div>
          ))}
        </div>
        <div
          className="mt-1.5 rounded-md p-1.5"
          style={{ background: accent.panel }}
        >
          <div className="flex h-10 items-end gap-1 sm:h-12">
            {bars.map((height, index) => (
              <div
                key={index}
                className="flex-1 rounded-sm"
                style={{
                  height: `${height}%`,
                  background:
                    index === bars.length - 1 ? accent.accent : accent.accentSoft,
                }}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function MobileMock({ accent }: { accent: AccentConfig }) {
  return (
    <div
      className="relative flex h-full items-center justify-center overflow-hidden"
      style={{
        background: `radial-gradient(90% 80% at 50% 0%, ${accent.accentSoft}, ${accent.canvas})`,
      }}
    >
      <div
        className="relative flex h-[86%] w-[46%] flex-col overflow-hidden rounded-[18px] border-[3px] border-[#0b0d12] p-2 shadow-2xl"
        style={{ background: accent.panel, color: accent.text }}
      >
        <div className="flex items-center justify-between">
          <span className="font-mono text-[5px] uppercase tracking-widest opacity-50">
            07:24
          </span>
          <span className="h-1 w-5 rounded-full bg-current opacity-20" />
        </div>
        <p className="mt-3 font-heading text-[11px] leading-tight tracking-tight">
          Good morning,
          <br />
          Alex.
        </p>
        <div className="relative mx-auto mt-2 grid size-12 place-items-center rounded-full">
          <svg viewBox="0 0 48 48" className="absolute inset-0 size-full">
            <circle cx="24" cy="24" r="20" fill="none" stroke={accent.accentSoft} strokeWidth="4" />
            <circle
              cx="24"
              cy="24"
              r="20"
              fill="none"
              stroke={accent.accent}
              strokeWidth="4"
              strokeLinecap="round"
              strokeDasharray="126"
              strokeDashoffset="34"
              transform="rotate(-90 24 24)"
            />
          </svg>
          <span className="font-heading text-[9px] font-semibold">73%</span>
        </div>
        <div className="mt-2 space-y-1">
          {["Morning walk", "Read 20 pages", "Water"].map((label, index) => (
            <div
              key={label}
              className="flex items-center justify-between rounded-md px-1.5 py-1"
              style={{ background: accent.canvas }}
            >
              <span className="text-[5.5px]">{label}</span>
              <span
                className="size-1.5 rounded-full"
                style={{
                  background: index === 0 ? accent.accent : "transparent",
                  border: `1px solid ${accent.accent}`,
                }}
              />
            </div>
          ))}
        </div>
        <div
          className="mt-auto rounded-full py-1 text-center text-[5px] font-semibold"
          style={{ background: accent.accent, color: accent.canvas }}
        >
          Reflect on today
        </div>
      </div>
      <span
        className="absolute bottom-2 left-3 font-mono text-[6px] uppercase tracking-[0.2em]"
        style={{ color: accent.muted }}
      >
        Kindred / iOS
      </span>
    </div>
  );
}

function LandingMock({ accent }: { accent: AccentConfig }) {
  return (
    <div className="relative flex h-full flex-col items-center justify-center overflow-hidden p-3 text-center" style={{ color: accent.text }}>
      <div
        className="absolute inset-x-0 top-0 h-1/2 opacity-60"
        style={{
          background: `radial-gradient(60% 90% at 50% 0%, ${accent.accentSoft}, transparent 70%)`,
        }}
      />
      <span className="relative rounded-full border px-2 py-0.5 font-mono text-[5px] uppercase tracking-widest" style={{ borderColor: accent.line, color: accent.muted }}>
        Harbor · Operations OS
      </span>
      <p className="relative mt-2 max-w-[80%] font-heading text-[15px] font-medium leading-[1.05] tracking-[-0.04em] sm:text-[22px]">
        One calm place for
        <br />
        every moving part.
      </p>
      <p className="relative mt-1.5 max-w-[65%] text-[6px] leading-relaxed opacity-60 sm:text-[7px]">
        Plan work, track handoffs and see risk before it becomes a fire.
      </p>
      <div className="relative mt-2 flex gap-1.5">
        <span
          className="rounded-full px-2 py-1 text-[5.5px] font-semibold"
          style={{ background: accent.accent, color: accent.canvas }}
        >
          Request a demo
        </span>
        <span
          className="rounded-full border px-2 py-1 text-[5.5px]"
          style={{ borderColor: accent.line, color: accent.muted }}
        >
          See the tour
        </span>
      </div>
      <div className="relative mt-3 grid w-full max-w-[85%] grid-cols-3 gap-1">
        {["34%", "2.4×", "18h"].map((value, index) => (
          <div key={value} className="rounded-md p-1" style={{ background: accent.panel }}>
            <p className="font-heading text-[8px] font-semibold">{value}</p>
            <p className="text-[4.5px] opacity-50">{["less status", "faster handoff", "saved weekly"][index]}</p>
          </div>
        ))}
      </div>
      <div className="relative mt-2 flex gap-3 font-mono text-[4.5px] uppercase tracking-widest opacity-40">
        <span>Atlas</span>
        <span>Northline</span>
        <span>Fieldwork</span>
      </div>
    </div>
  );
}

function EditorialMock({ accent }: { accent: AccentConfig }) {
  return (
    <div className="flex h-full flex-col p-2.5 sm:p-4" style={{ color: accent.text }}>
      <div className="flex items-center justify-between border-b pb-1" style={{ borderColor: accent.line }}>
        <span className="font-mono text-[5px] uppercase tracking-[0.2em] opacity-50">Vol. 12</span>
        <span className="font-heading text-[10px] font-medium tracking-[-0.02em] sm:text-[14px]">
          MERIDIAN
        </span>
        <span className="font-mono text-[5px] uppercase tracking-[0.2em] opacity-50">Journal</span>
      </div>
      <p className="mt-2 font-heading text-[12px] leading-[1.06] tracking-[-0.03em] sm:text-[18px]">
        The quiet return of
        <br />
        public space.
      </p>
      <div className="mt-1.5 flex gap-3 font-mono text-[5px] uppercase tracking-widest opacity-45">
        <span>Issue 04</span>
        <span>Long read</span>
        <span>12 min</span>
      </div>
      <div className="mt-2 grid flex-1 grid-cols-3 gap-1.5 border-t pt-2 sm:gap-2" style={{ borderColor: accent.line }}>
        <div className="col-span-2 flex flex-col">
          <div
            className="flex-1 rounded-sm"
            style={{
              background: `linear-gradient(160deg, ${accent.accentSoft}, ${accent.panel})`,
            }}
          />
          <div className="mt-1.5" style={{ color: accent.text }}>
            <Lines count={3} opacity="opacity-25" />
          </div>
        </div>
        <div className="flex flex-col gap-2 border-l pl-1.5" style={{ borderColor: accent.line }}>
          <div>
            <p className="font-heading text-[7px] leading-tight sm:text-[8px]">
              Notes on the civic
            </p>
            <Lines count={2} className="mt-1" opacity="opacity-20" />
          </div>
          <div>
            <p className="font-heading text-[7px] leading-tight sm:text-[8px]">
              A slower city
            </p>
            <Lines count={2} className="mt-1" opacity="opacity-20" />
          </div>
          <div className="mt-auto rounded-sm p-1" style={{ background: accent.accentSoft }}>
            <Lines count={2} opacity="opacity-40" />
          </div>
        </div>
      </div>
    </div>
  );
}

const mockByCategory: Record<string, (props: { accent: AccentConfig }) => React.ReactNode> = {
  "e-commerce": EcommerceMock,
  web: WebMock,
  saas: SaasMock,
  mobile: MobileMock,
  landing: LandingMock,
  redesign: EditorialMock,
};

export function ProjectPreview({
  project,
  className,
  priority = false,
}: {
  project: { slug: string; title: string; category: string; accent: string };
  className?: string;
  priority?: boolean;
}) {
  const accent = accents[project.accent] ?? accents.indigo;
  const Mock = mockByCategory[project.category] ?? WebMock;
  const style = {
    "--pv-canvas": accent.canvas,
    "--pv-panel": accent.panel,
    "--pv-line": accent.line,
    "--pv-text": accent.text,
    "--pv-muted": accent.muted,
    "--pv-accent": accent.accent,
    "--pv-soft": accent.accentSoft,
  } as CSSProperties;

  return (
    <div
      className={cn("relative p-3 sm:p-5", className)}
      style={{ ...style, background: accent.canvas }}
    >
      <div
        className="pointer-events-none absolute inset-0 opacity-70"
        style={{
          background: `radial-gradient(90% 120% at 85% 10%, ${accent.accentSoft}55, transparent 65%)`,
        }}
        aria-hidden="true"
      />
      <div className="relative aspect-[16/10] w-full">
        <BrowserChrome url={`veltrix.tech/work/${project.slug}`} accent={accent}>
          <Mock accent={accent} />
        </BrowserChrome>
        <Phone accent={accent} title={project.title} />
      </div>
      {priority && (
        <span className="sr-only">
          Desktop and mobile interface preview for {project.title} concept project.
        </span>
      )}
    </div>
  );
}
