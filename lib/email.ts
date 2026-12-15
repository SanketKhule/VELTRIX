import "server-only";
import { Resend } from "resend";
import {
  renderPasswordResetEmail,
  type RenderedEmail,
} from "@/lib/email-templates";

export type EmailSendResult =
  | { ok: true; id: string }
  | { ok: false; error: string };

function getResend(): Resend | null {
  const apiKey = process.env.RESEND_API_KEY?.trim();
  return apiKey ? new Resend(apiKey) : null;
}

export function veltrixEmailFrom(): string | null {
  const configured = process.env.EMAIL_FROM?.trim();
  if (!configured) return null;
  const match = configured.match(/<\s*([^<>]+)\s*>\s*$/);
  const address = (match?.[1] ?? configured).trim();
  return address ? `VELTRIX <${address}>` : null;
}

function safeError(error: unknown): string {
  if (error instanceof Error) return error.message.slice(0, 500);
  if (typeof error === "string") return error.slice(0, 500);
  if (error && typeof error === "object" && "message" in error) {
    return String((error as { message: unknown }).message).slice(0, 500);
  }
  return "Email provider request failed.";
}

export async function sendTransactionalEmail(options: {
  to: string;
  email: RenderedEmail;
  idempotencyKey?: string;
}): Promise<EmailSendResult> {
  const resend = getResend();
  const from = veltrixEmailFrom();
  if (!resend || !from) {
    return { ok: false, error: "Resend or EMAIL_FROM is not configured." };
  }

  try {
    const result = await resend.emails.send(
      {
        from,
        to: options.to,
        replyTo: options.email.replyTo,
        subject: options.email.subject,
        html: options.email.html,
        text: options.email.text,
        tags: [{ name: "brand", value: "veltrix" }],
      },
      options.idempotencyKey
        ? { idempotencyKey: options.idempotencyKey }
        : undefined,
    );
    if (result.error || !result.data?.id) {
      return { ok: false, error: safeError(result.error) };
    }
    return { ok: true, id: result.data.id };
  } catch (error) {
    return { ok: false, error: safeError(error) };
  }
}

export async function sendPasswordResetEmail(
  email: string,
  resetUrl: string,
  name?: string | null,
): Promise<boolean> {
  const rendered = renderPasswordResetEmail({ email, resetUrl, name });
  const result = await sendTransactionalEmail({ to: email, email: rendered });
  if (!result.ok) {
    console.error("[email] Password reset email failed.", result.error);
  }
  return result.ok;
}
