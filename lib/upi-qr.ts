"use server";

export interface UPIQRData {
  payeeAddress: string; // UPI ID or VPA
  payeeName: string; // Recipient name
  amount?: string; // Amount (optional)
  currency: string; // Currency (INR/USD)
  transactionId?: string; // Reference ID
  note?: string; // Payment note/description
}

export function getDefaultUPIAddress(): string {
  const defaultUPI = process.env.DEFAULT_UPI_ID?.trim();
  return defaultUPI || "";
}

export function generateUPIQRCode(data: UPIQRData): string {
  const payeeAddress = data.payeeAddress || getDefaultUPIAddress();
  const { payeeName, amount, currency = "INR", transactionId, note } = data;

  // UPI QR code URL format
  let upiUrl = `upi://pay?pa=${encodeURIComponent(payeeAddress)}&pn=${encodeURIComponent(payeeName)}&cu=${encodeURIComponent(currency)}`;

  if (amount) {
    upiUrl += `&am=${encodeURIComponent(amount)}`;
  }

  if (transactionId) {
    upiUrl += `&tr=${encodeURIComponent(transactionId)}`;
  }

  if (note) {
    upiUrl += `&tn=${encodeURIComponent(note)}`;
  }

  return upiUrl;
}

export function generateUPIQRImageUrl(data: UPIQRData): string {
  const qrCodeUrl = generateUPIQRCode(data);
  // Google Charts API for generating QR code image
  const size = 300;
  return `https://chart.googleapis.com/chart?chs=${size}x${size}&cht=qr&chl=${encodeURIComponent(qrCodeUrl)}&choe=UTF-8`;
}

export interface PaymentVerification {
  status: "PENDING" | "VERIFIED" | "REJECTED";
  transactionId: string;
  amount: string;
  timestamp: Date;
  UPITransactionID?: string;
}

export function parseUPIQRCode(uri: string): UPIQRData | null {
  try {
    const url = new URL(uri);
    const payeeAddress = url.searchParams.get("pa");
    const payeeName = url.searchParams.get("pn");
    const amount = url.searchParams.get("am");
    const currency = url.searchParams.get("cu");
    const transactionId = url.searchParams.get("tr");
    const note = url.searchParams.get("tn");

    if (!payeeAddress || !payeeName) return null;

    return {
      payeeAddress: payeeAddress,
      payeeName: payeeName,
      amount: amount ? decodeURIComponent(amount) : undefined,
      currency: currency ? decodeURIComponent(currency) : "INR",
      transactionId: transactionId ? decodeURIComponent(transactionId) : undefined,
      note: note ? decodeURIComponent(note) : undefined,
    };
  } catch {
    return null;
  }
}