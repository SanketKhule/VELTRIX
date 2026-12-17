import {
  processDueFeedbackRequests,
  scheduleFeedbackRequests,
} from "@/lib/feedback-requests";
import { noStoreJson } from "@/lib/security/api";

export const maxDuration = 60;

export async function GET(request: Request) {
  const secret = process.env.CRON_SECRET?.trim();
  const authorization = request.headers.get("authorization");
  if (!secret || authorization !== `Bearer ${secret}`) {
    return noStoreJson({ error: "Unauthorized." }, { status: 401 });
  }

  try {
    const scheduled = await scheduleFeedbackRequests();
    const processed = await processDueFeedbackRequests();
    return noStoreJson({ ok: true, scheduled, processed });
  } catch (error) {
    console.error("[cron] Feedback requests failed.", error);
    return noStoreJson({ error: "Feedback requests failed." }, { status: 500 });
  }
}
