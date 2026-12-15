import { Resend } from "resend";
import { prisma } from "@/lib/db";
import { noStoreJson } from "@/lib/security/api";

type VerifiedEvent = {
  type: string;
  data?: {
    email_id?: string;
    failed?: { reason?: string };
    bounce?: { message?: string };
    suppressed?: { message?: string };
  };
};

export async function POST(request: Request) {
  const webhookSecret = process.env.RESEND_WEBHOOK_SECRET?.trim();
  const id = request.headers.get("svix-id");
  const timestamp = request.headers.get("svix-timestamp");
  const signature = request.headers.get("svix-signature");
  if (!webhookSecret || !id || !timestamp || !signature) {
    return noStoreJson({ error: "Webhook is not configured." }, { status: 400 });
  }

  const payload = await request.text();
  let event: VerifiedEvent;
  try {
    const resend = new Resend(process.env.RESEND_API_KEY);
    event = resend.webhooks.verify({
      payload,
      headers: { id, timestamp, signature },
      webhookSecret,
    }) as VerifiedEvent;
  } catch {
    return noStoreJson({ error: "Invalid webhook signature." }, { status: 400 });
  }

  const providerEmailId = event.data?.email_id;
  if (!providerEmailId || !event.type.startsWith("email.")) {
    return noStoreJson({ ok: true, ignored: true });
  }

  const emailEvent = await prisma.emailEvent.findUnique({
    where: { providerEmailId },
    select: { id: true, leadId: true, status: true },
  });
  if (!emailEvent) return noStoreJson({ ok: true, ignored: true });

  const now = new Date();
  if (event.type === "email.delivered") {
    await prisma.emailEvent.update({
      where: { id: emailEvent.id },
      data: { status: "DELIVERED", deliveredAt: now, lastError: null },
    });
  } else if (event.type === "email.sent" && emailEvent.status !== "DELIVERED") {
    await prisma.emailEvent.update({
      where: { id: emailEvent.id },
      data: { status: "SENT", sentAt: now },
    });
  } else if (event.type === "email.delivery_delayed") {
    await prisma.emailEvent.update({
      where: { id: emailEvent.id },
      data: { lastError: "Resend reported a delivery delay." },
    });
  } else if (
    ["email.failed", "email.bounced", "email.complained", "email.suppressed"].includes(
      event.type,
    )
  ) {
    const reason =
      event.data?.failed?.reason ||
      event.data?.bounce?.message ||
      event.data?.suppressed?.message ||
      `Resend reported ${event.type.replace("email.", "")}.`;
    await prisma.$transaction(async (tx) => {
      await tx.emailEvent.update({
        where: { id: emailEvent.id },
        data: {
          status: "FAILED",
          failedAt: now,
          nextAttemptAt: null,
          lastError: reason.slice(0, 500),
        },
      });
      if (event.type === "email.complained") {
        await tx.lead.update({
          where: { id: emailEvent.leadId },
          data: { remindersOptedOutAt: now, remindersPaused: true },
        });
        await tx.emailEvent.updateMany({
          where: {
            leadId: emailEvent.leadId,
            type: {
              in: [
                "CLIENT_REMINDER_1",
                "CLIENT_REMINDER_2",
                "CLIENT_REMINDER_3",
              ],
            },
            status: { in: ["PENDING", "SCHEDULED", "FAILED"] },
          },
          data: {
            status: "CANCELLED",
            cancelledAt: now,
            nextAttemptAt: null,
            lastError: "Client reported the email as unwanted.",
          },
        });
      }
    });
  }

  return noStoreJson({ ok: true });
}
