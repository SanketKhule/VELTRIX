import type { Metadata } from "next";
import { AdminPageHeader } from "@/components/admin/admin-ui";
import { SettingsForm, type SettingsFormValues } from "@/components/admin/settings-form";
import { prisma } from "@/lib/db";
import { requireAdmin } from "@/lib/admin-auth";
import { currentBrandSettings, siteConfig } from "@/lib/site";

export const metadata: Metadata = { title: "Settings" };

export const instant = false;

export default async function AdminSettingsPage() {
  await requireAdmin();

  let dbFailed = false;
  let settings: SettingsFormValues = {
    siteName: siteConfig.brand,
    tagline: siteConfig.tagline,
    contactEmail: siteConfig.email ?? "",
    whatsapp: siteConfig.whatsapp ?? "",
    bookingUrl: siteConfig.bookingUrl ?? "",
    availability: siteConfig.availability,
    github: siteConfig.github ?? "",
    linkedin: siteConfig.linkedin ?? "",
    x: siteConfig.x ?? "",
    instagram: siteConfig.instagram ?? "",
  };

  try {
    const row = await prisma.websiteSettings.findUnique({
      where: { id: "site" },
    });
    if (row) {
      const identity = currentBrandSettings(row.siteName, row.tagline);
      const socials =
        row.socials && typeof row.socials === "object" && !Array.isArray(row.socials)
          ? (row.socials as Record<string, unknown>)
          : {};
      const value = (key: string) =>
        typeof socials[key] === "string" ? (socials[key] as string) : "";
      settings = {
        siteName: identity.siteName,
        tagline: identity.tagline,
        contactEmail: row.contactEmail ?? settings.contactEmail,
        whatsapp: row.whatsapp ?? settings.whatsapp,
        bookingUrl: row.bookingUrl ?? settings.bookingUrl,
        availability: row.availability,
        github: value("github") || settings.github,
        linkedin: value("linkedin") || settings.linkedin,
        x: value("x") || settings.x,
        instagram: value("instagram") || settings.instagram,
      };
    }
  } catch {
    dbFailed = true;
  }

  return (
    <div className="space-y-6">
      <AdminPageHeader
        kicker="Configuration"
        title="Site settings"
        description="Public identity, availability, and contact channels. Changes refresh the public site immediately."
      />

      {dbFailed && (
        <div className="rounded-2xl border border-amber-500/25 bg-amber-500/[0.06] p-6 text-[13px] leading-relaxed text-muted-foreground">
          The database is not reachable. These values come from environment
          fallbacks and will save once the database is available.
        </div>
      )}

      <SettingsForm settings={settings} />
    </div>
  );
}
