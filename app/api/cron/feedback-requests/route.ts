import { prisma } from "@/lib/db";
import { noStoreJson } from "@/lib/security/api";

export const maxDuration = 60;

export async function GET(request: Request) {
  const secret = process.env.CRON_SECRET?.trim();
  const authorization = request.headers.get("authorization");
  if (!secret || authorization !== `Bearer ${secret}`) {
    return noStoreJson({ error: "Unauthorized." }, { status: 401 });
  }

  try {
    const completedEngagements = await prisma.engagement.findMany({
      where: { status: "COMPLETED" },
      include: { client: true },
    });

    for (const engagement of completedEngagements) {
      const existing = await prisma.feedbackRequest.findFirst({
        where: { engagementId: engagement.id },
      });
      if (existing) continue;

      const completedAt = engagement.completedAt || engagement.updatedAt;
      if (!completedAt) continue;

      const sevenDaysLater = new Date(completedAt.getTime() + 7 * 24 * 60 * 60 * 1000);
      const now = new Date();
      const delaySeconds = Math.max(0, Math.ceil((sevenDaysLater.getTime() - now.getTime()) / 1000));

      await prisma.feedbackRequest.create({
        data: {
          engagementId: engagement.id,
          clientId: engagement.clientId as string,
          email: engagement.client.email,
          tokenHash: "temp-" + engagement.id,
          status: "SCHEDULED",
          scheduledFor: sevenDaysLater,
        },
      });
    }

    return noStoreJson({ ok: true });
  } catch (error) {
    return noStoreJson({ error: "Failed." }, { status: 500 });
  }
}