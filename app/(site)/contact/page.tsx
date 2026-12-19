import { Suspense } from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  CalendarClock,
  Mail,
  MessageCircle,
  ShieldCheck,
} from "lucide-react";
import { PageHero } from "@/components/site/page-hero";
import { ContactForm } from "@/components/contact/contact-form";
import { ButtonLink } from "@/components/site/button-link";
import { FaqList } from "@/components/site/faq-list";
import { JsonLd } from "@/components/site/json-ld";
import { SocialIcon } from "@/components/site/social-icon";
import { getPublicSettings, getServices } from "@/lib/content/loaders";
import { homeFaqSubset } from "@/lib/content/site-content";
import { faqJsonLd, pageMetadata, webPageJsonLd } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Contact a Website Developer in Aurangabad",
  description:
    "Start a project with Veltrix Technologies in Chhatrapati Sambhajinagar (Aurangabad): share your brief, timeline and goals for a website, software or mobile app.",
  path: "/contact",
});

const steps = [
  {
    title: "You send the brief",
    description:
      "A few sentences about the business, the audience, and what needs to exist. Rough ideas are welcome.",
  },
  {
    title: "We reply with questions",
    description:
      "Often a short email with the two or three things that decide the shape of the project.",
  },
  {
    title: "You receive a scope",
    description:
      "Deliverables, timeline, investment, and exclusions in writing — something you can actually compare.",
  },
];

const directFaqs = homeFaqSubset.filter((faq) =>
  [
    "How does a project usually start?",
    "Do you work with international clients?",
    "What is not included in a project quote?",
  ].includes(faq.question),
);

export default async function ContactPage() {
  const [settings, services] = await Promise.all([
    getPublicSettings(),
    getServices(),
  ]);

  const serviceOptions = services.map((service) => ({
    value: service.slug,
    label: service.title,
  }));

  const socials = [
    { label: "GitHub", href: settings.socials.github, icon: "github" },
    { label: "LinkedIn", href: settings.socials.linkedin, icon: "linkedin" },
    { label: "X", href: settings.socials.x, icon: "x" },
    { label: "Instagram", href: settings.socials.instagram, icon: "instagram" },
  ].filter(
    (social): social is { label: string; href: string; icon: string } =>
      Boolean(social.href),
  );

  const hasDirectContact = Boolean(
    settings.contactEmail || settings.whatsapp || settings.bookingUrl,
  );

  return (
    <>
      <JsonLd data={faqJsonLd(directFaqs)} />
      <JsonLd
        data={webPageJsonLd({
          name: "Contact Veltrix Technologies in Chhatrapati Sambhajinagar (Aurangabad)",
          description:
            "Start a project with Veltrix Technologies in Chhatrapati Sambhajinagar (Aurangabad) for websites, software and mobile applications.",
          path: "/contact",
          type: "ContactPage",
        })}
      />
      <PageHero
        index="06"
        kicker="Contact"
        title={
          <>
            Tell us what
            <br className="hidden sm:block" /> you&rsquo;re{" "}
            <span className="editorial">building.</span>
          </>
        }
        description="A useful first message includes what you are building, who it is for, and any fixed constraints. If you are still shaping the idea, send it anyway — clarity tends to emerge in conversation."
        meta={
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="inline-flex items-center gap-2.5 rounded-full border border-border bg-card/40 px-3.5 py-2">
              <span
                className={`size-2 rounded-full ${settings.availability ? "bg-primary animate-pulse-dot" : "bg-amber-400"}`}
              />
              <span className="font-mono text-[9px] uppercase tracking-[0.14em] text-muted-foreground">
                {settings.availability
                  ? settings.availabilityLabel
                  : "Currently booked"}
              </span>
            </div>
            <p className="font-mono text-[9px] uppercase tracking-[0.14em] text-muted-foreground">
              India · Working worldwide · INR / USD
            </p>
          </div>
        }
      />

      <section className="pb-16 sm:pb-24">
        <div className="container-shell">
          <div className="grid gap-8 lg:grid-cols-12 lg:gap-12">
            <div className="lg:col-span-7">
              <Suspense
                fallback={
                  <div className="h-[760px] animate-pulse rounded-[1.6rem] border border-border bg-card/30" />
                }
              >
                <ContactForm serviceOptions={serviceOptions} />
              </Suspense>
            </div>

            <aside className="space-y-4 lg:col-span-5">
              <div className="rounded-[1.4rem] border border-border bg-card/40 p-6">
                <p className="kicker">What happens next</p>
                <ol className="mt-5 space-y-5">
                  {steps.map((step, index) => (
                    <li key={step.title} className="flex gap-4">
                      <span className="grid size-7 shrink-0 place-items-center rounded-full border border-border font-mono text-[9px] text-muted-foreground">
                        0{index + 1}
                      </span>
                      <div>
                        <p className="font-heading text-[14px] font-medium">
                          {step.title}
                        </p>
                        <p className="mt-1 text-[12px] leading-relaxed text-muted-foreground">
                          {step.description}
                        </p>
                      </div>
                    </li>
                  ))}
                </ol>
              </div>

              {hasDirectContact && (
                <div className="rounded-[1.4rem] border border-border bg-card/40 p-6">
                  <p className="kicker">Prefer a direct channel?</p>
                  <div className="mt-4 space-y-2">
                    {settings.contactEmail && (
                      <a
                        href={`mailto:${settings.contactEmail}`}
                        className="flex items-center justify-between gap-4 rounded-xl border border-border bg-background/40 px-4 py-3 text-[13px] transition-colors hover:border-foreground/25"
                      >
                        <span className="flex items-center gap-2.5">
                          <Mail className="size-4 text-primary" />
                          {settings.contactEmail}
                        </span>
                        <ArrowUpRight className="size-3.5 text-muted-foreground" />
                      </a>
                    )}
                    {settings.whatsapp && (
                      <a
                        href={`https://wa.me/${settings.whatsapp}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center justify-between gap-4 rounded-xl border border-border bg-background/40 px-4 py-3 text-[13px] transition-colors hover:border-foreground/25"
                      >
                        <span className="flex items-center gap-2.5">
                          <MessageCircle className="size-4 text-primary" />
                          WhatsApp
                        </span>
                        <ArrowUpRight className="size-3.5 text-muted-foreground" />
                      </a>
                    )}
                    {settings.bookingUrl && (
                      <ButtonLink
                        href={settings.bookingUrl}
                        variant="outline"
                        external
                        className="w-full justify-between"
                      >
                        <span className="flex items-center gap-2.5">
                          <CalendarClock className="size-4 text-primary" />
                          Book a consultation
                        </span>
                        <ArrowUpRight className="size-3.5" />
                      </ButtonLink>
                    )}
                  </div>
                </div>
              )}

              {socials.length > 0 && (
                <div className="rounded-[1.4rem] border border-border bg-card/40 p-6">
                  <p className="kicker">Elsewhere</p>
                  <div className="mt-4 flex flex-wrap gap-2">
                    {socials.map((social) => (
                      <a
                        key={social.label}
                        href={social.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 rounded-full border border-border px-3 py-1.5 text-[12px] text-muted-foreground transition-colors hover:border-foreground/25 hover:text-foreground"
                      >
                        <SocialIcon name={social.icon} className="size-3.5" />
                        {social.label}
                      </a>
                    ))}
                  </div>
                </div>
              )}

              <div className="rounded-[1.4rem] border border-emerald-500/20 bg-emerald-500/[0.04] p-6">
                <p className="flex items-center gap-2 font-mono text-[9px] uppercase tracking-[0.14em] text-emerald-700 dark:text-emerald-300">
                  <ShieldCheck className="size-3.5" />
                  Privacy
                </p>
                <p className="mt-2 text-[12px] leading-relaxed text-muted-foreground">
                  Your details are stored only to respond to your enquiry and are
                  never sold or added to a marketing list. Read the{" "}
                  <Link
                    href="/privacy-policy"
                    className="text-foreground underline decoration-border underline-offset-4 hover:text-primary"
                  >
                    privacy policy
                  </Link>
                  .
                </p>
              </div>
            </aside>
          </div>

          <div className="mt-14 grid gap-8 border-t border-border pt-12 lg:grid-cols-12 lg:gap-12">
            <div className="lg:col-span-4">
              <p className="kicker">Before you ask</p>
              <h2 className="mt-4 font-heading text-2xl font-medium tracking-[-0.03em]">
                A few useful answers.
              </h2>
            </div>
            <div className="lg:col-span-8">
              <FaqList items={directFaqs} />
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
