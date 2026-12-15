import { buildDailySummary } from "@/lib/business/summary";
import { verifyQstashRequest } from "@/lib/qstash";
import { sendDailySummary } from "@/lib/telegram";
import { qstashSummaryJobSchema } from "@/lib/validation";

const PATH = "/api/qstash/daily-summary";

export async function POST(request: Request) {
  const verification = await verifyQstashRequest(request, PATH);
  if (!verification.ok) {
    return Response.json(
      { error: verification.error },
      { status: verification.status },
    );
  }
  if (!qstashSummaryJobSchema.safeParse(verification.body).success) {
    return Response.json({ error: "Invalid job payload." }, { status: 400 });
  }

  try {
    const summary = await buildDailySummary();
    const sent = await sendDailySummary(summary);
    if (!sent) {
      return Response.json(
        { error: "Telegram is not configured." },
        { status: 503 },
      );
    }
    return Response.json({ ok: true });
  } catch (error) {
    console.error("[qstash/daily-summary] Failed.", error);
    return Response.json({ error: "Summary failed." }, { status: 500 });
  }
}
