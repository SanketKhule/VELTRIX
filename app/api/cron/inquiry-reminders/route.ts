import { processDueEmailEvents } from "@/lib/email-automation";
import { noStoreJson } from "@/lib/security/api";

export const maxDuration = 60;

export async function GET(request: Request) {
  const secret = process.env.CRON_SECRET?.trim();
  const authorization = request.headers.get("authorization");
  if (!secret || authorization !== `Bearer ${secret}`) {
    return noStoreJson({ error: "Unauthorized." }, { status: 401 });
  }

  try {
    const result = await processDueEmailEvents(25);
    return noStoreJson({ ok: true, ...result });
  } catch (error) {
    console.error("[cron] Inquiry reminder processing failed.", error);
    return noStoreJson(
      { error: "Reminder processing failed." },
      { status: 500 },
    );
  }
}
