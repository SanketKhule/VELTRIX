import { buildDailySummary } from "@/lib/business/summary";
import { noStoreJson } from "@/lib/security/api";
import { isQstashEnabled, publishQstashJob } from "@/lib/qstash";
import { sendDailySummary } from "@/lib/telegram";

export const maxDuration = 60;

export async function GET(request: Request) {
  const secret = process.env.CRON_SECRET?.trim();
  const authorization = request.headers.get("authorization");
  if (!secret || authorization !== `Bearer ${secret}`) {
    return noStoreJson({ error: "Unauthorized." }, { status: 401 });
  }

  const dayKey = new Date().toISOString().slice(0, 10);
  try {
    if (isQstashEnabled()) {
      const result = await publishQstashJob(
        { kind: "daily-summary" },
        {
          path: "/api/qstash/daily-summary",
          deduplicationId: `veltrix-daily-${dayKey}`,
        },
      );
      return noStoreJson({
        ok: result.enabled,
        scheduled: result.enabled,
        disabled: !result.enabled,
      });
    }

    const summary = await buildDailySummary();
    const sent = await sendDailySummary(summary);
    return noStoreJson({ ok: true, scheduled: false, sent });
  } catch (error) {
    console.error("[cron] Daily summary failed.", error);
    return noStoreJson({ error: "Daily summary failed." }, { status: 500 });
  }
}
