import { sendPaymentReminder } from "@/lib/payment-reminders";
import { verifyQstashRequest } from "@/lib/qstash";
import { qstashPaymentReminderJobSchema } from "@/lib/validation";

const PATH = "/api/qstash/payment-reminder";

export async function POST(request: Request) {
  const verification = await verifyQstashRequest(request, PATH);
  if (!verification.ok) {
    return Response.json(
      { error: verification.error },
      { status: verification.status },
    );
  }

  const parsed = qstashPaymentReminderJobSchema.safeParse(verification.body);
  if (!parsed.success) {
    return Response.json({ error: "Invalid job payload." }, { status: 400 });
  }

  try {
    const result = await sendPaymentReminder(parsed.data.reminderId);
    if (result.outcome === "failed") {
      return Response.json(
        { error: "Delivery attempt failed." },
        { status: 503 },
      );
    }
    return Response.json({ ok: true, outcome: result.outcome });
  } catch (error) {
    console.error("[qstash/payment-reminder] Processing failed.", error);
    return Response.json({ error: "Processing failed." }, { status: 500 });
  }
}
