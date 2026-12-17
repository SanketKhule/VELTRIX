import {
  processDuePaymentReminders,
  schedulePaymentReminders,
} from "@/lib/payment-reminders";
import { noStoreJson } from "@/lib/security/api";

export const maxDuration = 60;

export async function GET(request: Request) {
  const secret = process.env.CRON_SECRET?.trim();
  const authorization = request.headers.get("authorization");
  if (!secret || authorization !== `Bearer ${secret}`) {
    return noStoreJson({ error: "Unauthorized." }, { status: 401 });
  }

  try {
    const scheduled = await schedulePaymentReminders();
    const processed = await processDuePaymentReminders();
    return noStoreJson({ ok: true, scheduled, processed });
  } catch (error) {
    console.error("[cron] Payment reminders failed.", error);
    return noStoreJson({ error: "Payment reminders failed." }, { status: 500 });
  }
}
