"use client";

import { useActionState } from "react";
import Link from "next/link";
import { Loader2, Save } from "lucide-react";
import { saveServiceAction } from "@/app/admin/actions";
import { FormNotice } from "@/components/admin/admin-ui";
import { Button } from "@/components/ui/button";

export type ServiceFormValues = {
  id: string;
  title: string;
  slug: string;
  tagline: string;
  description: string;
  icon: string;
  benefits: string[];
  deliverables: string[];
  technologies: string[];
  process: { title: string; description: string }[];
  startingPrice: number;
  priceNote: string | null;
  published: boolean;
  sortOrder: number;
};

const icons = [
  { value: "globe", label: "Globe — websites" },
  { value: "layers", label: "Layers — full stack" },
  { value: "shopping-bag", label: "Shopping bag — commerce" },
  { value: "smartphone", label: "Smartphone — mobile" },
  { value: "rocket", label: "Rocket — landing pages" },
  { value: "pen-tool", label: "Pen tool — design" },
  { value: "server", label: "Server — backend" },
  { value: "database", label: "Database — data" },
  { value: "gauge", label: "Gauge — performance" },
  { value: "life-buoy", label: "Life buoy — support" },
  { value: "code", label: "Code — generic" },
];

function lines(values: string[]): string {
  return values.join("\n");
}

function processText(values: { title: string; description: string }[]): string {
  return values.map((step) => `${step.title} | ${step.description}`).join("\n");
}

export function ServiceForm({ service }: { service?: ServiceFormValues }) {
  const [state, action, pending] = useActionState(saveServiceAction, null);

  return (
    <form action={action} className="space-y-5">
      {service?.id && <input type="hidden" name="id" value={service.id} />}

      <div className="rounded-2xl border border-border bg-card/40 p-5 sm:p-6">
        <p className="font-mono text-[9px] uppercase tracking-[0.16em] text-primary">
          01 — Basics
        </p>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="service-title" className="field-label">
              Title
            </label>
            <input
              id="service-title"
              name="title"
              className="field-input"
              defaultValue={service?.title ?? ""}
              required
              maxLength={120}
            />
          </div>
          <div>
            <label htmlFor="service-slug" className="field-label">
              Slug{" "}
              <span className="font-normal text-muted-foreground">
                (auto if blank)
              </span>
            </label>
            <input
              id="service-slug"
              name="slug"
              className="field-input"
              defaultValue={service?.slug ?? ""}
              maxLength={90}
            />
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="service-tagline" className="field-label">
              Tagline
            </label>
            <input
              id="service-tagline"
              name="tagline"
              className="field-input"
              defaultValue={service?.tagline ?? ""}
              required
              maxLength={200}
            />
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="service-description" className="field-label">
              Description
            </label>
            <textarea
              id="service-description"
              name="description"
              className="field-input min-h-[100px] resize-y"
              defaultValue={service?.description ?? ""}
              required
              minLength={20}
            />
          </div>
          <div>
            <label htmlFor="service-icon" className="field-label">
              Icon
            </label>
            <select
              id="service-icon"
              name="icon"
              className="field-input"
              defaultValue={service?.icon ?? "code"}
            >
              {icons.map((icon) => (
                <option key={icon.value} value={icon.value}>
                  {icon.label}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="service-sort" className="field-label">
              Sort order
            </label>
            <input
              id="service-sort"
              name="sortOrder"
              type="number"
              min={0}
              max={999}
              className="field-input"
              defaultValue={service?.sortOrder ?? 0}
            />
          </div>
        </div>
      </div>

      <div className="rounded-2xl border border-border bg-card/40 p-5 sm:p-6">
        <p className="font-mono text-[9px] uppercase tracking-[0.16em] text-primary">
          02 — Content
        </p>
        <div className="mt-4 space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="service-benefits" className="field-label">
                Benefits{" "}
                <span className="font-normal text-muted-foreground">
                  (one per line)
                </span>
              </label>
              <textarea
                id="service-benefits"
                name="benefits"
                className="field-input min-h-[150px] resize-y font-mono text-[12px]"
                defaultValue={service ? lines(service.benefits) : ""}
              />
            </div>
            <div>
              <label htmlFor="service-deliverables" className="field-label">
                Deliverables{" "}
                <span className="font-normal text-muted-foreground">
                  (one per line)
                </span>
              </label>
              <textarea
                id="service-deliverables"
                name="deliverables"
                className="field-input min-h-[150px] resize-y font-mono text-[12px]"
                defaultValue={service ? lines(service.deliverables) : ""}
              />
            </div>
          </div>
          <div>
            <label htmlFor="service-technologies" className="field-label">
              Technologies{" "}
              <span className="font-normal text-muted-foreground">
                (one per line)
              </span>
            </label>
            <textarea
              id="service-technologies"
              name="technologies"
              className="field-input min-h-[90px] resize-y font-mono text-[12px]"
              defaultValue={service ? lines(service.technologies) : ""}
            />
          </div>
          <div>
            <label htmlFor="service-process" className="field-label">
              Process{" "}
              <span className="font-normal text-muted-foreground">
                (one per line: Title | Description)
              </span>
            </label>
            <textarea
              id="service-process"
              name="process"
              className="field-input min-h-[110px] resize-y font-mono text-[12px]"
              defaultValue={service ? processText(service.process) : ""}
            />
          </div>
        </div>
      </div>

      <div className="rounded-2xl border border-border bg-card/40 p-5 sm:p-6">
        <p className="font-mono text-[9px] uppercase tracking-[0.16em] text-primary">
          03 — Pricing & visibility
        </p>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="service-price" className="field-label">
              Starting price (INR)
            </label>
            <input
              id="service-price"
              name="startingPrice"
              type="number"
              min={0}
              className="field-input"
              defaultValue={service?.startingPrice ?? 0}
              required
            />
          </div>
          <div>
            <label htmlFor="service-price-note" className="field-label">
              Price note{" "}
              <span className="font-normal text-muted-foreground">
                (optional)
              </span>
            </label>
            <input
              id="service-price-note"
              name="priceNote"
              className="field-input"
              defaultValue={service?.priceNote ?? ""}
              maxLength={300}
            />
          </div>
          <label className="flex cursor-pointer items-center gap-2.5 rounded-xl border border-border bg-background/40 px-4 py-3 text-[12.5px]">
            <input
              type="checkbox"
              name="published"
              defaultChecked={service?.published ?? true}
              className="size-4 accent-[var(--primary)]"
            />
            Published on the website
          </label>
        </div>
      </div>

      <FormNotice error={state?.error} />

      <div className="flex items-center justify-end gap-3">
        <Link
          href="/admin/services"
          className="rounded-full border border-border px-4 py-2.5 text-[12px] text-muted-foreground transition-colors hover:border-foreground/25 hover:text-foreground"
        >
          Cancel
        </Link>
        <Button type="submit" disabled={pending}>
          {pending ? (
            <>
              <Loader2 className="size-4 animate-spin" />
              Saving
            </>
          ) : (
            <>
              <Save className="size-4" />
              Save service
            </>
          )}
        </Button>
      </div>
    </form>
  );
}
