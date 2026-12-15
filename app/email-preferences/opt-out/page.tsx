import type { Metadata } from "next";
import Link from "next/link";
import { Check, MailX } from "lucide-react";
import { optOutRemindersAction } from "@/app/email-preferences/opt-out/actions";
import { verifyReminderOptOutToken } from "@/lib/email-preferences";

export const metadata: Metadata = {
  title: "Email preferences",
  robots: { index: false, follow: false },
};

export default async function OptOutPage({
  searchParams,
}: {
  searchParams: Promise<{ lead?: string; token?: string; status?: string }>;
}) {
  const params = await searchParams;
  const valid = Boolean(
    params.lead &&
      params.token &&
      params.lead.length <= 64 &&
      params.token.length <= 200 &&
      verifyReminderOptOutToken(params.lead, params.token),
  );
  const success = params.status === "success";

  return (
    <main id="main-content" className="grid min-h-dvh place-items-center px-5 py-16">
      <div className="w-full max-w-lg rounded-[1.6rem] border border-border bg-card/50 p-7 text-center sm:p-10">
        <span className="mx-auto grid size-12 place-items-center rounded-full border border-border bg-background/50 text-muted-foreground">
          {success ? <Check className="size-5" /> : <MailX className="size-5" />}
        </span>
        <p className="kicker mt-6">VELTRIX email preferences</p>
        <h1 className="mt-3 font-heading text-2xl font-medium tracking-[-0.03em]">
          {success ? "Automatic reminders paused" : "Pause inquiry reminders"}
        </h1>
        <p className="mt-3 text-[13px] leading-relaxed text-muted-foreground">
          {success
            ? "You will not receive any more automatic client reminder emails for this inquiry. Direct replies from VELTRIX are not affected."
            : valid
              ? "Confirm below to stop all remaining automatic follow-up emails for this inquiry."
              : "This preference link is invalid or incomplete. You can reply to the original email and ask VELTRIX to pause reminders."}
        </p>
        {valid && !success && (
          <form action={optOutRemindersAction} className="mt-7">
            <input type="hidden" name="lead" value={params.lead} />
            <input type="hidden" name="token" value={params.token} />
            <button type="submit" className="inline-flex w-full items-center justify-center rounded-full bg-primary px-5 py-3 text-[13px] font-semibold text-primary-foreground transition-all hover:brightness-110">Pause automatic reminders</button>
          </form>
        )}
        <Link href="/" className="mt-6 inline-flex text-[12px] text-muted-foreground underline decoration-border underline-offset-4 hover:text-foreground">Return to VELTRIX</Link>
      </div>
    </main>
  );
}
