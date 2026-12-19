import Link from "next/link";
import { CalendarClock, Video } from "lucide-react";
import { PageHero } from "@/components/site/page-hero";
import { BookingForm } from "@/components/booking/booking-form";
import { JsonLd } from "@/components/site/json-ld";
import { isGoogleMeetingConfigured } from "@/lib/google-calendar";
import { pageMetadata, webPageJsonLd } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Book a 30-Minute Web Consultation in Aurangabad",
  description:
    "Book a 30-minute Google Meet consultation with VELTRIX about your website, e-commerce, mobile app or custom software project in Chhatrapati Sambhajinagar (Aurangabad).",
  path: "/book",
});

export default function BookPage() {
  const configured = isGoogleMeetingConfigured();

  return (
    <>
      <JsonLd
        data={webPageJsonLd({
          name: "Book a Web Development Consultation in Chhatrapati Sambhajinagar (Aurangabad)",
          description:
            "Reserve a 30-minute Google Meet consultation with VELTRIX about your website, e-commerce, mobile app or custom software project.",
          path: "/book",
        })}
      />
      <PageHero
        index="07"
        kicker="Meeting booking"
        title={
          <>
            Let&rsquo;s talk about
            <br className="hidden sm:block" /> your{" "}
            <span className="editorial">next build.</span>
          </>
        }
        description="Choose a 30-minute weekday slot. VELTRIX creates a Google Calendar event and attaches a Google Meet link automatically."
        meta={
          <div className="flex flex-wrap items-center gap-3 font-mono text-[9px] uppercase tracking-[0.14em] text-muted-foreground">
            <span className="inline-flex items-center gap-2"><CalendarClock className="size-3.5" /> 30 minutes</span>
            <span className="h-3 w-px bg-border" />
            <span className="inline-flex items-center gap-2"><Video className="size-3.5" /> Google Meet</span>
            <span className="h-3 w-px bg-border" />
            <span>India Standard Time</span>
          </div>
        }
      />

      <section className="pb-16 sm:pb-24">
        <div className="container-shell grid gap-8 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-7">
            {configured ? (
              <BookingForm />
            ) : (
              <div className="rounded-[1.6rem] border border-amber-500/25 bg-amber-500/[0.05] p-7 sm:p-9">
                <h2 className="font-heading text-xl font-medium">Online booking is not available yet.</h2>
                <p className="mt-3 max-w-xl text-[13px] leading-relaxed text-muted-foreground">
                  Calendar credentials have not been configured. Please use the contact page and we will arrange a meeting manually.
                </p>
                <Link href="/contact" className="mt-6 inline-block rounded-full bg-primary px-5 py-2.5 text-[12px] font-semibold text-primary-foreground">
                  Contact VELTRIX
                </Link>
              </div>
            )}
          </div>
          <aside className="space-y-4 lg:col-span-5">
            <div className="rounded-[1.4rem] border border-border bg-card/40 p-6">
              <p className="kicker">How it works</p>
              <ol className="mt-5 space-y-5 text-[12px] leading-relaxed text-muted-foreground">
                <li><span className="font-medium text-foreground">01 · Pick a slot.</span> Weekdays, 09:00–18:00 IST.</li>
                <li><span className="font-medium text-foreground">02 · Get the invite.</span> A Google Calendar event and Meet link are created immediately.</li>
                <li><span className="font-medium text-foreground">03 · Join the call.</span> The link is also emailed to you for later reference.</li>
              </ol>
            </div>
          </aside>
        </div>
      </section>
    </>
  );
}
