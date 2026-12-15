"use client";

import { useActionState } from "react";
import Link from "next/link";
import { Loader2, Save } from "lucide-react";
import { savePricingAction } from "@/app/admin/actions";
import { FormNotice } from "@/components/admin/admin-ui";
import { Button } from "@/components/ui/button";

export type PricingFormValues = {
  id: string;
  name: string;
  slug: string;
  description: string;
  price: number;
  currency: string;
  timeline: string;
  features: string[];
  highlighted: boolean;
  published: boolean;
  sortOrder: number;
};

export function PricingForm({ plan }: { plan?: PricingFormValues }) {
  const [state, action, pending] = useActionState(savePricingAction, null);

  return (
    <form action={action} className="space-y-5">
      {plan?.id && <input type="hidden" name="id" value={plan.id} />}

      <div className="rounded-2xl border border-border bg-card/40 p-5 sm:p-6">
        <p className="font-mono text-[9px] uppercase tracking-[0.16em] text-primary">
          01 — Package
        </p>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="plan-name" className="field-label">
              Name
            </label>
            <input
              id="plan-name"
              name="name"
              className="field-input"
              defaultValue={plan?.name ?? ""}
              required
              maxLength={80}
            />
          </div>
          <div>
            <label htmlFor="plan-slug" className="field-label">
              Slug{" "}
              <span className="font-normal text-muted-foreground">
                (auto if blank)
              </span>
            </label>
            <input
              id="plan-slug"
              name="slug"
              className="field-input"
              defaultValue={plan?.slug ?? ""}
              maxLength={90}
            />
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="plan-description" className="field-label">
              Description
            </label>
            <textarea
              id="plan-description"
              name="description"
              className="field-input min-h-[90px] resize-y"
              defaultValue={plan?.description ?? ""}
              required
              minLength={10}
            />
          </div>
          <div>
            <label htmlFor="plan-price" className="field-label">
              Price
            </label>
            <input
              id="plan-price"
              name="price"
              type="number"
              min={0}
              className="field-input"
              defaultValue={plan?.price ?? 0}
              required
            />
          </div>
          <div>
            <label htmlFor="plan-currency" className="field-label">
              Currency
            </label>
            <select
              id="plan-currency"
              name="currency"
              className="field-input"
              defaultValue={plan?.currency ?? "INR"}
            >
              <option value="INR">INR</option>
              <option value="USD">USD</option>
            </select>
          </div>
          <div>
            <label htmlFor="plan-timeline" className="field-label">
              Timeline
            </label>
            <input
              id="plan-timeline"
              name="timeline"
              className="field-input"
              defaultValue={plan?.timeline ?? ""}
              placeholder="2–3 weeks"
              required
              maxLength={80}
            />
          </div>
          <div>
            <label htmlFor="plan-sort" className="field-label">
              Sort order
            </label>
            <input
              id="plan-sort"
              name="sortOrder"
              type="number"
              min={0}
              max={999}
              className="field-input"
              defaultValue={plan?.sortOrder ?? 0}
            />
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="plan-features" className="field-label">
              Features{" "}
              <span className="font-normal text-muted-foreground">
                (one per line)
              </span>
            </label>
            <textarea
              id="plan-features"
              name="features"
              className="field-input min-h-[150px] resize-y font-mono text-[12px]"
              defaultValue={plan ? plan.features.join("\n") : ""}
            />
          </div>
          <div className="flex flex-col gap-2.5 rounded-xl border border-border bg-background/40 px-4 py-3">
            <label className="flex cursor-pointer items-center gap-2.5 text-[12.5px]">
              <input
                type="checkbox"
                name="highlighted"
                defaultChecked={plan?.highlighted ?? false}
                className="size-4 accent-[var(--primary)]"
              />
              Highlighted / recommended
            </label>
            <label className="flex cursor-pointer items-center gap-2.5 text-[12.5px]">
              <input
                type="checkbox"
                name="published"
                defaultChecked={plan?.published ?? true}
                className="size-4 accent-[var(--primary)]"
              />
              Published on the website
            </label>
          </div>
        </div>
      </div>

      <FormNotice error={state?.error} />

      <div className="flex items-center justify-end gap-3">
        <Link
          href="/admin/pricing"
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
              Save package
            </>
          )}
        </Button>
      </div>
    </form>
  );
}
