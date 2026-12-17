import { sendFeedbackRequest } from "@/lib/feedback-requests";
import { verifyQstashRequest } from "@/lib/qstash";
import { qstashFeedbackJobSchema } from "@/lib/validation";

const PATH = "/api/qstash/feedback-request";

export async function POST(request: Request) {
  const verification = await verifyQstashRequest(request, PATH);
  if (!verification.ok) {
    return Response.json(
      { error: verification.error },
      { status: verification.status },
    );
  }

  const parsed = qstashFeedbackJobSchema.safeParse(verification.body);
  if (!parsed.success) {
    return Response.json({ error: "Invalid job payload." }, { status: 400 });
  }

  try {
    const result = await sendFeedbackRequest(parsed.data.requestId);
    if (result.outcome === "failed") {
      return Response.json(
        { error: "Delivery attempt failed." },
        { status: 503 },
      );
    }
    return Response.json({ ok: true, outcome: result.outcome });
  } catch (error) {
    console.error("[qstash/feedback-request] Processing failed.", error);
    return Response.json({ error: "Processing failed." }, { status: 500 });
  }
}
