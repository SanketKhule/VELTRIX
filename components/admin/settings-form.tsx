"use client";

import { useActionState } from "react";
import { Loader2, Save } from "lucide-react";
import { saveSettingsAction } from "@/app/admin/actions";
import { FormNotice } from "@/components/admin/admin-ui";
import { Button } from "@/components/ui/button";

export type SettingsFormValues = {
  siteName: string;
  tagline: string;
  contactEmail: string;
  whatsapp: string;
  bookingUrl: string;
  availability: boolean;
  github: string;
  linkedin: string;
  x: string;
  instagram: string;
};

export function SettingsForm({ settings }: { settings: SettingsFormValues }) {
  const [state, action, pending] = useActionState(saveSettingsAction, null);

  return (
    <form action={action} className="space-y-5">
      <div className="rounded-2xl border border-border bg-card/40 p-5 sm:p-6">
        <p className="font-mono text-[9px] uppercase tracking-[0.16em] text-primary">
          01 — Identity
        </p>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="settings-site-name" className="field-label">
              Site name
            </label>
            <input
              id="settings-site-name"
              name="siteName"
              className="field-input"
              defaultValue={settings.siteName}
              required
              maxLength={100}
            />
          </div>
          <div>
            <label htmlFor="settings-tagline" className="field-label">
              Tagline
            </label>
            <input
              id="settings-tagline"
              name="tagline"
              className="field-input"
              defaultValue={settings.tagline}
              required
              maxLength={200}
            />
          </div>
          <label className="flex cursor-pointer items-center gap-2.5 rounded-xl border border-border bg-background/40 px-4 py-3 text-[12.5px] sm:col-span-2">
            <input
              type="checkbox"
              name="availability"
              defaultChecked={settings.availability}
              className="size-4 accent-[var(--primary)]"
            />
            Show &ldquo;available for new projects&rdquo; across the site
          </label>
        </div>
      </div>

      <div className="rounded-2xl border border-border bg-card/40 p-5 sm:p-6">
        <p className="font-mono text-[9px] uppercase tracking-[0.16em] text-primary">
          02 — Contact channels
        </p>
        <p className="mt-2 text-[11.5px] leading-relaxed text-muted-foreground">
          Leave a field empty to hide that channel from the public site. Public
          environment variables are used as fallbacks when the database has no
          value.
        </p>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="settings-email" className="field-label">
              Contact email
            </label>
            <input
              id="settings-email"
              name="contactEmail"
              type="email"
              className="field-input"
              defaultValue={settings.contactEmail}
              maxLength={160}
            />
          </div>
          <div>
            <label htmlFor="settings-whatsapp" className="field-label">
              WhatsApp number{" "}
              <span className="font-normal text-muted-foreground">
                (digits with country code)
              </span>
            </label>
            <input
              id="settings-whatsapp"
              name="whatsapp"
              className="field-input"
              defaultValue={settings.whatsapp}
              maxLength={30}
              placeholder="919876543210"
            />
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="settings-booking" className="field-label">
              Booking / calendar URL
            </label>
            <input
              id="settings-booking"
              name="bookingUrl"
              type="url"
              className="field-input"
              defaultValue={settings.bookingUrl}
              maxLength={300}
              placeholder="https://cal.com/…"
            />
          </div>
        </div>
      </div>

      <div className="rounded-2xl border border-border bg-card/40 p-5 sm:p-6">
        <p className="font-mono text-[9px] uppercase tracking-[0.16em] text-primary">
          03 — Social profiles
        </p>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          {[
            { name: "github", label: "GitHub", value: settings.github },
            { name: "linkedin", label: "LinkedIn", value: settings.linkedin },
            { name: "x", label: "X (Twitter)", value: settings.x },
            { name: "instagram", label: "Instagram", value: settings.instagram },
          ].map((field) => (
            <div key={field.name}>
              <label htmlFor={`settings-${field.name}`} className="field-label">
                {field.label}
              </label>
              <input
                id={`settings-${field.name}`}
                name={field.name}
                type="url"
                className="field-input"
                defaultValue={field.value}
                maxLength={300}
                placeholder="https://…"
              />
            </div>
          ))}
        </div>
      </div>

      <FormNotice error={state?.error} success={state?.success} />

      <div className="flex justify-end">
        <Button type="submit" disabled={pending}>
          {pending ? (
            <>
              <Loader2 className="size-4 animate-spin" />
              Saving
            </>
          ) : (
            <>
              <Save className="size-4" />
              Save settings
            </>
          )}
        </Button>
      </div>
    </form>
  );
}
