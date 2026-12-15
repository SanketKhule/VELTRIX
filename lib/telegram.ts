import "server-only";
import {
  formatDailySummary,
  formatDeadlineNotification,
  formatFeedbackNotification,
  formatInquiryNotification,
  formatPendingPaymentNotification,
  type DailySummaryNotification,
  type DeadlineNotification,
  type FeedbackNotification,
  type InquiryNotification,
  type PaymentNotification,
} from "@/lib/telegram-format";

const API_BASE = "https://api.telegram.org";
const TIMEOUT_MS = 5000;

function credentials(): { token: string; chatId: string } | null {
  const token = process.env.TELEGRAM_BOT_TOKEN?.trim();
  const chatId = process.env.CHAT_ID?.trim();
  return token && chatId ? { token, chatId } : null;
}

export function isTelegramEnabled(): boolean {
  return credentials() !== null;
}

function safeError(error: unknown, token: string): string {
  const raw = error instanceof Error ? error.message : String(error);
  return raw.split(token).join("[redacted]").slice(0, 300);
}

export async function sendTelegramMessage(text: string): Promise<boolean> {
  const config = credentials();
  if (!config) return false;

  try {
    const response = await fetch(
      `${API_BASE}/bot${config.token}/sendMessage`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          chat_id: config.chatId,
          text,
          parse_mode: "HTML",
          disable_web_page_preview: true,
        }),
        signal: AbortSignal.timeout(TIMEOUT_MS),
        cache: "no-store",
      },
    );

    if (!response.ok) {
      console.error(
        "[telegram] Send failed:",
        response.status,
        safeError(await response.text(), config.token),
      );
      return false;
    }
    return true;
  } catch (error) {
    console.error("[telegram] Send failed:", safeError(error, config.token));
    return false;
  }
}

export async function notifyNewInquiry(
  inquiry: InquiryNotification,
): Promise<void> {
  if (!isTelegramEnabled()) return;
  await sendTelegramMessage(formatInquiryNotification(inquiry));
}

export async function notifyNewFeedback(
  feedback: FeedbackNotification,
): Promise<void> {
  if (!isTelegramEnabled()) return;
  await sendTelegramMessage(formatFeedbackNotification(feedback));
}

export async function notifyDeadline(
  deadline: DeadlineNotification,
): Promise<void> {
  if (!isTelegramEnabled()) return;
  await sendTelegramMessage(formatDeadlineNotification(deadline));
}

export async function notifyPendingPayment(
  payment: PaymentNotification,
): Promise<void> {
  if (!isTelegramEnabled()) return;
  await sendTelegramMessage(formatPendingPaymentNotification(payment));
}

export async function sendDailySummary(
  summary: DailySummaryNotification,
): Promise<boolean> {
  if (!isTelegramEnabled()) return false;
  return sendTelegramMessage(formatDailySummary(summary));
}
