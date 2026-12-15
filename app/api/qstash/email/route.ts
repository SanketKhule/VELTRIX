import { processEmailEvent } from "@/lib/email-automation";
import { verifyQstashRequest } from "@/lib/qstash";
import { qstashEmailJobSchema } from "@/lib/validation";

const PATH = "/api/qstash/email";

export async function POST(request: Request) {
  const verification = await verifyQstashRequest(request, PATH);
  if (!verification.ok) {
    return Response.json(
      { error: verification.error },
      { status: verification.status },
    );
  }

  const parsed = qstashEmailJobSchema.safeParse(verification.body);
  if (!parsed.success) {
    return Response.json({ error: "Invalid job payload." }, { status: 400 });
  }

  try {
    const result = await processEmailEvent(parsed.data.eventId);
    if (result.outcome === "failed") {
      return Response.json(
        { error: "Delivery attempt failed." },
        { status: 503 },
      );
    }
    return Response.json({ ok: true, outcome: result.outcome });
  } catch (error) {
    console.error("[qstash/email] Processing failed.", error);
    return Response.json({ error: "Processing failed." }, { status: 500 });
  }
}
