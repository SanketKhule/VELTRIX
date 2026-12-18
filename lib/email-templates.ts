import "server-only";
import { formatMinor } from "@/lib/business/format";
import { reminderOptOutUrl } from "@/lib/email-preferences";
import { siteConfig, whatsappLink } from "@/lib/site";

export type InquiryEmailType =
  | "CLIENT_ACKNOWLEDGEMENT"
  | "ADMIN_NOTIFICATION"
  | "CLIENT_REMINDER_1"
  | "CLIENT_REMINDER_2"
  | "CLIENT_REMINDER_3"
  | "ADMIN_PENDING_REMINDER";

export type InquiryForEmail = {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  company: string | null;
  service: string | null;
  budget: string | null;
  deadline: string | null;
  message: string;
  status: string;
  createdAt: Date;
};

export type RenderedEmail = {
  subject: string;
  html: string;
  text: string;
  replyTo?: string;
};

const BRAND = {
  ink: "#101412",
  evergreen: "#1e2924",
  pear: "#d7fa82",
  porcelain: "#f4f3eb",
  card: "#ffffff",
  muted: "#59645d",
  border: "#d5d8ce",
} as const;

export function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function absoluteUrl(path: string): string {
  return new URL(path, `${siteConfig.url}/`).toString();
}

function formatSubmissionDate(value: Date, includeTime = false): string {
  return new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "long",
    year: "numeric",
    ...(includeTime
      ? { hour: "numeric", minute: "2-digit", hour12: true }
      : {}),
    timeZone: "Asia/Kolkata",
  }).format(value);
}

function reference(id: string): string {
  return id.toUpperCase();
}

function firstName(name: string): string {
  return name.trim().split(/\s+/)[0] || name;
}

function button(label: string, href: string, secondary = false): string {
  return `<a href="${escapeHtml(href)}" style="display:inline-block;margin:0 8px 10px 0;padding:13px 20px;border-radius:999px;border:1px solid ${secondary ? BRAND.border : BRAND.evergreen};background:${secondary ? BRAND.card : BRAND.evergreen};color:${secondary ? BRAND.ink : BRAND.porcelain};font-family:Arial,Helvetica,sans-serif;font-size:13px;font-weight:700;line-height:1;text-decoration:none">${escapeHtml(label)}</a>`;
}

const CORPORATE = {
  body: "#374151",
  soft: "#f7f8f6",
  page: "#eef1f2",
  quiet: "#8a938d",
} as const;

function corporateButton(label: string, href: string, secondary = false): string {
  return `<a href="${escapeHtml(href)}" style="display:inline-block;margin:0 10px 10px 0;padding:12px 22px;border-radius:6px;border:1px solid ${secondary ? BRAND.border : BRAND.evergreen};background:${secondary ? BRAND.card : BRAND.evergreen};color:${secondary ? BRAND.ink : BRAND.card};font-family:Arial,Helvetica,sans-serif;font-size:13px;font-weight:700;line-height:1;text-decoration:none">${escapeHtml(label)}</a>`;
}

function signatureHtml(): string {
  return `<div style="margin:26px 0 0;padding:18px 0 0;border-top:1px solid ${BRAND.border}">
    <p style="margin:0;color:${CORPORATE.body};font-family:Arial,Helvetica,sans-serif;font-size:13px;line-height:1.7">Warm regards,</p>
    <p style="margin:6px 0 0;color:${BRAND.ink};font-family:Arial,Helvetica,sans-serif;font-size:14px;font-weight:700;line-height:1.5">Sanket Khule</p>
    <p style="margin:2px 0 0;color:${BRAND.muted};font-family:Arial,Helvetica,sans-serif;font-size:12px;line-height:1.6">Founder &amp; Full Stack Developer<br>Veltrix Technologies</p>
  </div>`;
}

const SIGNATURE_TEXT = [
  "",
  "Warm regards,",
  "Sanket Khule",
  "Founder & Full Stack Developer",
  "Veltrix Technologies",
];

function nextStepsBlock(items: string[]): string {
  return `<div style="margin:22px 0;padding:16px 20px;border:1px solid ${BRAND.border};border-radius:8px;background:${CORPORATE.soft}">
    <div style="margin:0 0 10px;color:${BRAND.ink};font-family:Arial,Helvetica,sans-serif;font-size:11px;font-weight:700;letter-spacing:1.2px;text-transform:uppercase">Next steps</div>
    <ol style="margin:0;padding-left:18px;color:${CORPORATE.body};font-family:Arial,Helvetica,sans-serif;font-size:13px;line-height:1.8">
      ${items.map((item) => `<li style="margin:0 0 4px">${escapeHtml(item)}</li>`).join("")}
    </ol>
  </div>`;
}

function infoCard(title: string, rows: Array<[string, string | null | undefined]>): string {
  return `<div style="margin:22px 0;padding:16px 20px;border:1px solid ${BRAND.border};border-radius:8px;background:#fbfcfa"><div style="margin-bottom:8px;color:${BRAND.ink};font-family:Arial,Helvetica,sans-serif;font-size:11px;font-weight:700;letter-spacing:1.2px;text-transform:uppercase">${escapeHtml(title)}</div><table role="presentation" width="100%" cellpadding="0" cellspacing="0">${detailRows(rows)}</table></div>`;
}

function emailContactLine(separator: string): string {
  const websiteLabel = siteConfig.url.replace(/^https?:\/\//, "").replace(/\/+$/, "");
  const parts = [
    siteConfig.email
      ? `<a href="mailto:${escapeHtml(siteConfig.email)}" style="color:${BRAND.muted};text-decoration:none">${escapeHtml(siteConfig.email)}</a>`
      : "",
    siteConfig.phone ? `<span style="color:${BRAND.muted}">${escapeHtml(siteConfig.phone)}</span>` : "",
    `<a href="${escapeHtml(siteConfig.url)}" style="color:${BRAND.muted};text-decoration:none">${escapeHtml(websiteLabel)}</a>`,
  ].filter(Boolean);
  return parts.join(separator);
}

function inquiryEmailShell(options: {
  preheader: string;
  eyebrow: string;
  title: string;
  reference: string;
  date: Date;
  body: string;
  footerNote?: string;
}): string {
  const logoUrl = absoluteUrl("/icon-192.png");
  const separator = `<span style="color:${BRAND.border}">&nbsp;|&nbsp;</span>`;
  const contactLine = emailContactLine(separator);

  return `<!doctype html>
<html lang="en">
  <head>
    <meta name="viewport" content="width=device-width,initial-scale=1">
    <meta name="color-scheme" content="light">
    <title>${escapeHtml(options.title)}</title>
  </head>
  <body style="margin:0;padding:0;background:${CORPORATE.page};">
    <div style="display:none;max-height:0;overflow:hidden;opacity:0;color:transparent">${escapeHtml(options.preheader)}</div>
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="width:100%;background:${CORPORATE.page}">
      <tr><td align="center" style="padding:28px 12px">
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="width:100%;max-width:640px;border:1px solid ${BRAND.border};border-radius:10px;background:${BRAND.card};overflow:hidden">
          <tr><td style="background:${BRAND.evergreen};padding:0">
            <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="width:100%">
              <tr><td style="height:4px;background:${BRAND.pear};font-size:0;line-height:0">&nbsp;</td></tr>
              <tr><td style="padding:22px 30px">
                <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="width:100%"><tr>
                  <td style="width:52px;vertical-align:middle"><img src="${escapeHtml(logoUrl)}" width="42" height="42" alt="Veltrix Technologies logo" style="display:block;width:42px;height:42px;border:0;border-radius:8px"></td>
                  <td style="vertical-align:middle">
                    <div style="color:#ffffff;font-family:Arial,Helvetica,sans-serif;font-size:16px;font-weight:800;letter-spacing:3px;line-height:1.2">VELTRIX</div>
                    <div style="margin-top:3px;color:#c3cec8;font-family:Arial,Helvetica,sans-serif;font-size:10px;letter-spacing:1.4px;line-height:1.4;text-transform:uppercase">Veltrix Technologies</div>
                  </td>
                </tr></table>
              </td></tr>
            </table>
          </td></tr>
          <tr><td style="background:${CORPORATE.soft};border-bottom:1px solid ${BRAND.border};padding:11px 30px">
            <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="width:100%"><tr>
              <td style="color:${BRAND.muted};font-family:Arial,Helvetica,sans-serif;font-size:11px;line-height:1.6">Date: <span style="color:${BRAND.ink};font-weight:700">${escapeHtml(formatSubmissionDate(options.date))}</span></td>
              <td align="right" style="color:${BRAND.muted};font-family:Arial,Helvetica,sans-serif;font-size:11px;line-height:1.6">Reference No.: <span style="color:${BRAND.ink};font-weight:700">${escapeHtml(options.reference)}</span></td>
            </tr></table>
          </td></tr>
          <tr><td style="padding:32px 30px 6px">
            <div style="color:${BRAND.muted};font-family:Arial,Helvetica,sans-serif;font-size:10px;font-weight:700;letter-spacing:1.8px;line-height:1.4;text-transform:uppercase">${escapeHtml(options.eyebrow)}</div>
            <h1 style="margin:9px 0 0;color:${BRAND.ink};font-family:Arial,Helvetica,sans-serif;font-size:24px;font-weight:700;letter-spacing:-0.2px;line-height:1.3">${escapeHtml(options.title)}</h1>
          </td></tr>
          <tr><td style="padding:16px 30px 34px">${options.body}</td></tr>
          <tr><td style="padding:20px 30px;border-top:1px solid ${BRAND.border};background:${CORPORATE.soft}">
            <p style="margin:0;color:${BRAND.ink};font-family:Arial,Helvetica,sans-serif;font-size:11px;font-weight:700;line-height:1.6">Veltrix Technologies &middot; ${escapeHtml(siteConfig.tagline)}</p>
            <p style="margin:4px 0 0;color:${BRAND.muted};font-family:Arial,Helvetica,sans-serif;font-size:11px;line-height:1.7">${contactLine}</p>
            <p style="margin:10px 0 0;color:${CORPORATE.quiet};font-family:Arial,Helvetica,sans-serif;font-size:10px;line-height:1.6">${escapeHtml(options.footerNote || "This is an official transactional communication regarding your project inquiry with Veltrix Technologies. If you received this message in error, please notify the sender and disregard its contents.")}</p>
          </td></tr>
        </table>
        <p style="margin:14px auto 0;max-width:600px;color:${CORPORATE.quiet};font-family:Arial,Helvetica,sans-serif;font-size:10px;line-height:1.6;text-align:center">${escapeHtml(siteConfig.name)} &middot; ${escapeHtml(siteConfig.location)}</p>
      </td></tr>
    </table>
  </body>
</html>`;
}

function detailRows(rows: Array<[string, string | null | undefined]>): string {
  return rows
    .map(
      ([label, value]) => `<tr>
        <td style="width:38%;padding:9px 12px 9px 0;border-bottom:1px solid ${BRAND.border};color:${BRAND.muted};font-family:Arial,Helvetica,sans-serif;font-size:12px;line-height:1.5;vertical-align:top">${escapeHtml(label)}</td>
        <td style="padding:9px 0;border-bottom:1px solid ${BRAND.border};color:${BRAND.ink};font-family:Arial,Helvetica,sans-serif;font-size:13px;font-weight:600;line-height:1.5;vertical-align:top">${escapeHtml(value || "Not provided")}</td>
      </tr>`,
    )
    .join("");
}

function emailShell(options: {
  preheader: string;
  eyebrow: string;
  title: string;
  body: string;
  footerNote?: string;
}): string {
  const logoUrl = absoluteUrl("/icon-192.png");
  const contactLine = siteConfig.email
    ? `<a href="mailto:${escapeHtml(siteConfig.email)}" style="color:${BRAND.muted};text-decoration:underline">${escapeHtml(siteConfig.email)}</a>`
    : `<a href="${escapeHtml(siteConfig.url)}" style="color:${BRAND.muted};text-decoration:underline">${escapeHtml(siteConfig.url)}</a>`;

  return `<!doctype html>
<html lang="en">
  <head>
    <meta name="viewport" content="width=device-width,initial-scale=1">
    <meta name="color-scheme" content="light">
    <title>${escapeHtml(options.title)}</title>
  </head>
  <body style="margin:0;padding:0;background:${BRAND.porcelain};">
    <div style="display:none;max-height:0;overflow:hidden;opacity:0;color:transparent">${escapeHtml(options.preheader)}</div>
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="width:100%;background:${BRAND.porcelain}">
      <tr><td align="center" style="padding:30px 14px">
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="width:100%;max-width:640px;border:1px solid ${BRAND.border};border-radius:22px;background:${BRAND.card};overflow:hidden">
          <tr><td style="padding:26px 30px;background:${BRAND.ink}">
            <table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr>
              <td style="width:58px;vertical-align:middle"><img src="${escapeHtml(logoUrl)}" width="48" height="48" alt="VELTRIX logo" style="display:block;width:48px;height:48px;border:0;border-radius:12px"></td>
              <td style="vertical-align:middle">
                <div style="color:${BRAND.pear};font-family:Arial,Helvetica,sans-serif;font-size:14px;font-weight:800;letter-spacing:3px;line-height:1.2">VELTRIX</div>
                <div style="margin-top:4px;color:#bfc9c3;font-family:Arial,Helvetica,sans-serif;font-size:10px;letter-spacing:1.2px;line-height:1.4">ENGINEERING THE EXTRAORDINARY.</div>
              </td>
            </tr></table>
          </td></tr>
          <tr><td style="padding:34px 30px 14px">
            <div style="color:${BRAND.muted};font-family:Arial,Helvetica,sans-serif;font-size:10px;font-weight:700;letter-spacing:2px;line-height:1.4;text-transform:uppercase">${escapeHtml(options.eyebrow)}</div>
            <h1 style="margin:10px 0 0;color:${BRAND.ink};font-family:Arial,Helvetica,sans-serif;font-size:27px;font-weight:700;letter-spacing:-0.5px;line-height:1.2">${escapeHtml(options.title)}</h1>
          </td></tr>
          <tr><td style="padding:12px 30px 36px">${options.body}</td></tr>
          <tr><td style="padding:24px 30px;border-top:1px solid ${BRAND.border};background:#fafaf7">
            <p style="margin:0;color:${BRAND.ink};font-family:Arial,Helvetica,sans-serif;font-size:12px;font-weight:700;line-height:1.6">Sanket Khule &middot; Founder &amp; Full Stack Developer</p>
            <p style="margin:4px 0 0;color:${BRAND.muted};font-family:Arial,Helvetica,sans-serif;font-size:11px;line-height:1.7">VELTRIX &middot; ${escapeHtml(siteConfig.tagline)}<br>${contactLine}</p>
          </td></tr>
        </table>
        <p style="margin:16px auto 0;max-width:600px;color:${BRAND.muted};font-family:Arial,Helvetica,sans-serif;font-size:10px;line-height:1.6;text-align:center">${escapeHtml(options.footerNote || "This transactional message relates to a project inquiry submitted to VELTRIX.")}</p>
      </td></tr>
    </table>
  </body>
</html>`;
}

function paragraph(value: string, strong = false): string {
  return `<p style="margin:0 0 16px;color:${strong ? BRAND.ink : "#374151"};font-family:Arial,Helvetica,sans-serif;font-size:14px;font-weight:${strong ? 600 : 400};line-height:1.75">${value}</p>`;
}

function reminderFooter(lead: InquiryForEmail): { html: string; text: string } {
  const url = reminderOptOutUrl(lead.id);
  if (!url) {
    return {
      html: paragraph("Reply to this email if you no longer want follow-up messages about this inquiry."),
      text: "Reply to this email if you no longer want follow-up messages about this inquiry.",
    };
  }
  return {
    html: `<p style="margin:20px 0 0;color:${BRAND.muted};font-family:Arial,Helvetica,sans-serif;font-size:11px;line-height:1.6">These are limited service follow-ups about your inquiry. <a href="${escapeHtml(url)}" style="color:${BRAND.muted};text-decoration:underline">Pause all automatic reminders</a>.</p>`,
    text: `Pause automatic reminders: ${url}`,
  };
}

export function inquiryEmailSubject(
  type: InquiryEmailType,
  leadName: string,
): string {
  switch (type) {
    case "CLIENT_ACKNOWLEDGEMENT":
      return `Thank You for Your Inquiry, ${leadName} | VELTRIX`;
    case "ADMIN_NOTIFICATION":
      return `New Project Inquiry | ${leadName} — VELTRIX`;
    case "CLIENT_REMINDER_1":
      return "Follow-Up on Your Project Inquiry | VELTRIX";
    case "CLIENT_REMINDER_2":
      return "Reminder: Let's Discuss Your Project | VELTRIX";
    case "CLIENT_REMINDER_3":
      return "Final Follow-Up on Your Project Inquiry | VELTRIX";
    case "ADMIN_PENDING_REMINDER":
      return "Action Required: Pending Client Inquiry | VELTRIX";
  }
}

function clientAcknowledgement(lead: InquiryForEmail): RenderedEmail {
  const site = siteConfig.url;
  const whatsapp = whatsappLink(
    "Hello VELTRIX! I'm interested in your digital development services. I would like to discuss my project requirements.",
  );
  const ref = reference(lead.id);
  const rows: Array<[string, string]> = [
    ["Reference No.", ref],
    ["Requested Service", lead.service || "Not specified"],
    ["Estimated Budget", lead.budget || "Not specified"],
    ["Date of Submission", formatSubmissionDate(lead.createdAt)],
    ["Current Status", "Inquiry Received"],
  ];
  const steps = [
    "Review of your requirements by our team.",
    "A response with clarifying questions or a proposed next step.",
    "A consultation call, if you would like to discuss the scope and timeline in more detail.",
  ];
  const body = [
    paragraph(`Dear ${escapeHtml(firstName(lead.name))},`, true),
    paragraph("Thank you for contacting Veltrix Technologies. We have received your project inquiry and appreciate your interest in working with us."),
    paragraph(`Your inquiry has been recorded under Reference No. <strong>${escapeHtml(ref)}</strong>. Please quote this reference in any future correspondence related to this inquiry.`),
    infoCard("Inquiry details", rows),
    nextStepsBlock(steps),
    paragraph("Our team will review your requirements and respond as soon as possible. If you have any additional information to share in the meantime, simply reply to this email."),
    paragraph("We look forward to discussing your project."),
    `<div style="margin-top:22px">${corporateButton("Visit Our Website", site)}${whatsapp ? corporateButton("Contact on WhatsApp", whatsapp, true) : ""}</div>`,
    signatureHtml(),
  ].join("");
  return {
    subject: inquiryEmailSubject("CLIENT_ACKNOWLEDGEMENT", lead.name),
    html: inquiryEmailShell({
      preheader: `Acknowledgement of your project inquiry — Reference No. ${ref}.`,
      eyebrow: "Inquiry acknowledgement",
      title: "Thank you for your inquiry",
      reference: ref,
      date: lead.createdAt,
      body,
    }),
    text: [
      "VELTRIX TECHNOLOGIES", "Inquiry Acknowledgement", "",
      `Date: ${formatSubmissionDate(lead.createdAt)}`,
      `Reference No.: ${ref}`, "",
      `Dear ${firstName(lead.name)},`, "",
      "Thank you for contacting Veltrix Technologies. We have received your project inquiry and appreciate your interest in working with us.", "",
      `Your inquiry has been recorded under Reference No. ${ref}. Please quote this reference in any future correspondence related to this inquiry.`, "",
      "INQUIRY DETAILS",
      ...rows.map(([label, value]) => `${label}: ${value}`), "",
      "NEXT STEPS",
      ...steps.map((step, index) => `${index + 1}. ${step}`), "",
      "Our team will review your requirements and respond as soon as possible. If you have any additional information to share in the meantime, simply reply to this email.", "",
      "We look forward to discussing your project.", "",
      `Visit Our Website: ${site}`,
      ...(whatsapp ? [`Contact on WhatsApp: ${whatsapp}`] : []),
      ...SIGNATURE_TEXT,
    ].join("\n"),
    replyTo: siteConfig.email || undefined,
  };
}

function adminNotification(lead: InquiryForEmail): RenderedEmail {
  const inquiryUrl = absoluteUrl(`/admin/leads/${encodeURIComponent(lead.id)}`);
  const dashboardUrl = absoluteUrl("/admin");
  const ref = reference(lead.id);
  const rows: Array<[string, string]> = [
    ["Reference No.", ref], ["Client Name", lead.name], ["Client Email", lead.email],
    ["Phone Number", lead.phone || "Not provided"], ["Company Name", lead.company || "Not provided"],
    ["Requested Service", lead.service || "Not specified"], ["Estimated Budget", lead.budget || "Not specified"],
    ["Expected Deadline", lead.deadline || "Not specified"], ["Date of Submission", `${formatSubmissionDate(lead.createdAt, true)} IST`],
    ["Current Status", lead.status.replaceAll("_", " ")],
  ];
  const body = [
    paragraph("A new project inquiry has been recorded and is ready for review."),
    infoCard("Inquiry details", rows),
    `<div style="margin:20px 0;padding:16px 20px;border-left:3px solid ${BRAND.evergreen};background:${CORPORATE.soft}"><div style="margin-bottom:8px;color:${BRAND.muted};font-family:Arial,Helvetica,sans-serif;font-size:10px;font-weight:700;letter-spacing:1.2px;text-transform:uppercase">Project description</div><div style="color:${BRAND.ink};font-family:Arial,Helvetica,sans-serif;font-size:13px;line-height:1.75;white-space:pre-wrap">${escapeHtml(lead.message)}</div></div>`,
    `<div style="margin-top:22px">${corporateButton("View Inquiry", inquiryUrl)}${corporateButton("Open Admin Dashboard", dashboardUrl, true)}</div>`,
  ].join("");
  return {
    subject: inquiryEmailSubject("ADMIN_NOTIFICATION", lead.name),
    html: inquiryEmailShell({
      preheader: `New project inquiry from ${lead.name} — Reference No. ${ref}.`,
      eyebrow: "New project inquiry",
      title: `${lead.name} has submitted an inquiry`,
      reference: ref,
      date: lead.createdAt,
      body,
      footerNote: "Internal administrative notification generated for Veltrix Technologies.",
    }),
    text: [
      "VELTRIX TECHNOLOGIES", "New Project Inquiry — Internal Notification", "",
      `Date: ${formatSubmissionDate(lead.createdAt, true)} IST`,
      `Reference No.: ${ref}`, "",
      ...rows.map(([label, value]) => `${label}: ${value}`), "",
      "PROJECT DESCRIPTION", lead.message, "",
      `View Inquiry: ${inquiryUrl}`,
      `Open Admin Dashboard: ${dashboardUrl}`,
    ].join("\n"),
    replyTo: lead.email,
  };
}

function clientReminder(lead: InquiryForEmail, type: "CLIENT_REMINDER_1" | "CLIENT_REMINDER_2" | "CLIENT_REMINDER_3"): RenderedEmail {
  const booking = siteConfig.bookingUrl;
  const whatsapp = whatsappLink("Hello VELTRIX! I'm following up on my project inquiry and would like to discuss the next steps.");
  const optOut = reminderFooter(lead);
  const ref = reference(lead.id);
  const copy = type === "CLIENT_REMINDER_1"
    ? {
        eyebrow: "Follow-up communication",
        title: "Follow-up on your project inquiry",
        preheader: `A follow-up regarding your project inquiry — Reference No. ${ref}.`,
        paragraphs: [
          "Thank you again for sharing your project requirements with Veltrix Technologies. We are writing to follow up on the inquiry you submitted to us.",
          "If you would like to proceed, or if you have any questions regarding scope, timelines, or budget, please reply to this email quoting the reference number above. We would be glad to assist.",
        ],
      }
    : type === "CLIENT_REMINDER_2"
      ? {
          eyebrow: "Reminder",
          title: "Let's discuss your project requirements",
          preheader: `A reminder regarding your project inquiry — Reference No. ${ref}.`,
          paragraphs: [
            "We are following up once more regarding your project inquiry with Veltrix Technologies. A brief discussion can help us understand your priorities and recommend the most practical way forward.",
            "You may reply with a convenient time for a call, or use the consultation option below to schedule one directly.",
          ],
        }
      : {
          eyebrow: "Final reminder",
          title: "Final follow-up on your project inquiry",
          preheader: `A final follow-up regarding your project inquiry — Reference No. ${ref}.`,
          paragraphs: [
            "This is the final automated follow-up regarding your project inquiry. We understand that priorities and timelines can change, and there is no obligation to respond.",
            "If you are still considering the project, simply reply to this email or schedule a consultation at your convenience. We will continue from your original requirements whenever you are ready.",
          ],
        };
  const rows: Array<[string, string]> = [
    ["Reference No.", ref],
    ["Requested Service", lead.service || "Not specified"],
    ["Date of Submission", formatSubmissionDate(lead.createdAt)],
    ["Current Status", "Awaiting Your Response"],
  ];
  const body = [
    paragraph(`Dear ${escapeHtml(firstName(lead.name))},`, true),
    ...copy.paragraphs.map((item) => paragraph(item)),
    infoCard("Inquiry summary", rows),
    `<div style="margin-top:22px">${booking ? corporateButton("Book a Consultation", booking) : corporateButton("Visit Our Website", siteConfig.url)}${whatsapp ? corporateButton("Contact on WhatsApp", whatsapp, true) : ""}</div>`,
    optOut.html,
    signatureHtml(),
  ].join("");
  return {
    subject: inquiryEmailSubject(type, lead.name),
    html: inquiryEmailShell({
      preheader: copy.preheader,
      eyebrow: copy.eyebrow,
      title: copy.title,
      reference: ref,
      date: new Date(),
      body,
      footerNote: "This follow-up is a transactional service message regarding your project inquiry with Veltrix Technologies.",
    }),
    text: [
      "VELTRIX TECHNOLOGIES", copy.title, "",
      `Date: ${formatSubmissionDate(new Date())}`,
      `Reference No.: ${ref}`, "",
      `Dear ${firstName(lead.name)},`, "",
      ...copy.paragraphs.flatMap((item) => [item, ""]),
      "INQUIRY SUMMARY",
      ...rows.map(([label, value]) => `${label}: ${value}`), "",
      ...(booking ? [`Book a Consultation: ${booking}`] : [`Visit Our Website: ${siteConfig.url}`]),
      ...(whatsapp ? [`Contact on WhatsApp: ${whatsapp}`] : []),
      "",
      optOut.text,
      ...SIGNATURE_TEXT,
    ].join("\n"),
    replyTo: siteConfig.email || undefined,
  };
}

function adminPendingReminder(lead: InquiryForEmail): RenderedEmail {
  const inquiryUrl = absoluteUrl(`/admin/leads/${encodeURIComponent(lead.id)}`);
  const dashboardUrl = absoluteUrl("/admin");
  const ref = reference(lead.id);
  const elapsedHours = Math.max(24, Math.floor((Date.now() - lead.createdAt.getTime()) / 3_600_000));
  const rows: Array<[string, string]> = [
    ["Reference No.", ref],
    ["Client Name", lead.name],
    ["Requested Service", lead.service || "Not specified"],
    ["Time Since Submission", `${elapsedHours} hours`],
    ["Current Status", lead.status.replaceAll("_", " ")],
  ];
  const body = [
    paragraph("This inquiry has remained in the New state beyond the configured response window and may require your attention."),
    infoCard("Pending inquiry", rows),
    `<div style="margin-top:22px">${corporateButton("View Inquiry", inquiryUrl)}${corporateButton("Open Admin Dashboard", dashboardUrl, true)}</div>`,
  ].join("");
  return {
    subject: inquiryEmailSubject("ADMIN_PENDING_REMINDER", lead.name),
    html: inquiryEmailShell({
      preheader: `Pending inquiry — Reference No. ${ref} — requires attention.`,
      eyebrow: "Action required",
      title: "A client inquiry is still pending",
      reference: ref,
      date: new Date(),
      body,
      footerNote: "Internal administrative reminder generated for Veltrix Technologies.",
    }),
    text: [
      "VELTRIX TECHNOLOGIES", "Action Required: Pending Client Inquiry", "",
      `Date: ${formatSubmissionDate(new Date())}`,
      `Reference No.: ${ref}`, "",
      ...rows.map(([label, value]) => `${label}: ${value}`), "",
      `View Inquiry: ${inquiryUrl}`,
      `Open Admin Dashboard: ${dashboardUrl}`,
    ].join("\n"),
    replyTo: lead.email,
  };
}

export function renderInquiryEmail(type: InquiryEmailType, lead: InquiryForEmail): RenderedEmail {
  switch (type) {
    case "CLIENT_ACKNOWLEDGEMENT": return clientAcknowledgement(lead);
    case "ADMIN_NOTIFICATION": return adminNotification(lead);
    case "CLIENT_REMINDER_1":
    case "CLIENT_REMINDER_2":
    case "CLIENT_REMINDER_3": return clientReminder(lead, type);
    case "ADMIN_PENDING_REMINDER": return adminPendingReminder(lead);
  }
}

export type PaymentReminderInput = {
  clientName: string;
  title: string;
  amountMinor: number;
  currency: string;
  dueDate: Date | null;
  daysUntilDue: number;
  overdue: boolean;
};

export type FeedbackRequestInput = {
  clientName: string;
  projectTitle: string;
  feedbackUrl: string;
};

export type MeetingConfirmationInput = {
  name: string;
  title: string;
  startsAt: Date;
  timeZone: string;
  meetLink: string;
  calendarLink: string | null;
};

export function paymentReminderSubject(overdue: boolean): string {
  return overdue
    ? "Payment Follow-up | VELTRIX"
    : "Payment Reminder | VELTRIX";
}

export function feedbackRequestSubject(): string {
  return "How was your experience with VELTRIX?";
}

export function renderPaymentReminderEmail(
  input: PaymentReminderInput,
): RenderedEmail {
  const overdue = input.overdue;
  const rows: Array<[string, string]> = [
    ["Payment", input.title],
    ["Amount", formatMinor(input.amountMinor, input.currency)],
    [
      "Due date",
      input.dueDate ? formatSubmissionDate(input.dueDate) : "Not specified",
    ],
    [
      "Status",
      overdue
        ? `${Math.abs(input.daysUntilDue)} day${Math.abs(input.daysUntilDue) === 1 ? "" : "s"} past due`
        : input.daysUntilDue === 0
          ? "Due today"
          : `Due in ${input.daysUntilDue} day${input.daysUntilDue === 1 ? "" : "s"}`,
    ],
  ];
  const whatsapp = whatsappLink(
    `Hello VELTRIX! I have a question about the payment for "${input.title}".`,
  );
  const body = [
    paragraph(`Dear ${escapeHtml(firstName(input.clientName))},`, true),
    paragraph(
      overdue
        ? "This is a friendly follow-up about a payment that appears to be overdue. If it has already been made, please ignore this message or reply with the reference so we can reconcile it."
        : "A quick reminder about an upcoming payment for your VELTRIX project. If you have already arranged it, no action is needed.",
    ),
    `<div style="margin:24px 0;padding:18px 20px;border:1px solid ${BRAND.border};border-radius:16px;background:#fafaf7"><div style="margin-bottom:8px;color:${BRAND.ink};font-family:Arial,Helvetica,sans-serif;font-size:12px;font-weight:700;letter-spacing:1px;text-transform:uppercase">Payment details</div><table role="presentation" width="100%" cellpadding="0" cellspacing="0">${detailRows(rows)}</table></div>`,
    paragraph(
      "If anything looks incorrect, or you need payment details again, simply reply to this email. We are happy to help.",
    ),
    `<div style="margin-top:24px">${button("Visit Our Website", siteConfig.url)}${whatsapp ? button("Contact on WhatsApp", whatsapp, true) : ""}</div>`,
  ].join("");
  return {
    subject: paymentReminderSubject(overdue),
    html: emailShell({
      preheader: overdue
        ? "A VELTRIX payment appears to be overdue."
        : "An upcoming VELTRIX payment reminder.",
      eyebrow: overdue ? "Payment follow-up" : "Payment reminder",
      title: overdue ? "A payment appears overdue" : "Upcoming payment reminder",
      body,
      footerNote: "This transactional message relates to a VELTRIX payment record.",
    }),
    text: [
      `Dear ${firstName(input.clientName)},`,
      "",
      overdue
        ? "This is a friendly follow-up about a payment that appears to be overdue. If it has already been made, please reply with the reference."
        : "A quick reminder about an upcoming payment for your VELTRIX project.",
      "",
      "Payment details:",
      ...rows.map(([label, value]) => `${label}: ${value}`),
      "",
      "Reply to this email if anything looks incorrect.",
      `Visit Our Website: ${siteConfig.url}`,
      ...(whatsapp ? [`Contact on WhatsApp: ${whatsapp}`] : []),
    ].join("\n"),
    replyTo: siteConfig.email || undefined,
  };
}

export function renderFeedbackRequestEmail(
  input: FeedbackRequestInput,
): RenderedEmail {
  const body = [
    paragraph(`Dear ${escapeHtml(firstName(input.clientName))},`, true),
    paragraph(
      `Thank you for working with VELTRIX on ${escapeHtml(input.projectTitle)}. We would value a short, honest account of your experience.`,
    ),
    paragraph(
      "Your feedback helps us improve how we plan, build, and communicate. It also helps other companies decide whether we are the right fit. You can choose whether approved feedback is displayed publicly; your email address stays private.",
    ),
    `<div style="margin:24px 0">${button("Share Your Feedback", input.feedbackUrl)}</div>`,
    paragraph(
      "The link opens a short form and takes about a minute. If the button does not work, copy this address into your browser:",
    ),
    `<p style="margin:0 0 16px;color:${BRAND.muted};font-family:Arial,Helvetica,sans-serif;font-size:11px;line-height:1.7;word-break:break-all">${escapeHtml(input.feedbackUrl)}</p>`,
    paragraph("Thank you for your time and trust."),
  ].join("");
  return {
    subject: feedbackRequestSubject(),
    html: emailShell({
      preheader: "Share your experience working with VELTRIX.",
      eyebrow: "Feedback request",
      title: "How was your experience?",
      body,
      footerNote: "This transactional message is a private feedback invitation from VELTRIX.",
    }),
    text: [
      `Dear ${firstName(input.clientName)},`,
      "",
      `Thank you for working with VELTRIX on ${input.projectTitle}. We would value a short, honest account of your experience.`,
      "",
      "Your feedback helps us improve how we plan, build, and communicate. You can choose whether approved feedback is displayed publicly; your email address stays private.",
      "",
      `Share Your Feedback: ${input.feedbackUrl}`,
      "",
      "Thank you for your time and trust.",
    ].join("\n"),
    replyTo: siteConfig.email || undefined,
  };
}

export function renderMeetingConfirmationEmail(
  input: MeetingConfirmationInput,
): RenderedEmail {
  const when = new Intl.DateTimeFormat("en-IN", {
    dateStyle: "full",
    timeStyle: "short",
    timeZone: input.timeZone,
  }).format(input.startsAt);
  const rows: Array<[string, string]> = [
    ["Topic", input.title],
    ["When", `${when} (${input.timeZone})`],
    ["Duration", "30 minutes"],
  ];
  const body = [
    paragraph(`Dear ${escapeHtml(firstName(input.name))},`, true),
    paragraph("Your consultation with VELTRIX is confirmed. A calendar invitation has been sent with the same details."),
    `<div style="margin:24px 0;padding:18px 20px;border:1px solid ${BRAND.border};border-radius:16px;background:#fafaf7"><table role="presentation" width="100%" cellpadding="0" cellspacing="0">${detailRows(rows)}</table></div>`,
    `<div style="margin-top:24px">${button("Join Google Meet", input.meetLink)}${input.calendarLink ? button("Open Calendar Event", input.calendarLink, true) : ""}</div>`,
    paragraph("If you need to reschedule, reply to this email as soon as possible."),
  ].join("");
  return {
    subject: "Your VELTRIX consultation is confirmed",
    html: emailShell({
      preheader: "Your VELTRIX consultation details and Google Meet link.",
      eyebrow: "Meeting confirmed",
      title: "Your consultation is confirmed",
      body,
      footerNote: "This transactional message relates to a VELTRIX meeting booking.",
    }),
    text: [
      `Dear ${firstName(input.name)},`,
      "",
      "Your consultation with VELTRIX is confirmed.",
      ...rows.map(([label, value]) => `${label}: ${value}`),
      "",
      `Join Google Meet: ${input.meetLink}`,
      ...(input.calendarLink ? [`Open Calendar Event: ${input.calendarLink}`] : []),
      "",
      "If you need to reschedule, reply to this email.",
    ].join("\n"),
    replyTo: siteConfig.email || undefined,
  };
}

export function renderPasswordResetEmail(options: { email: string; resetUrl: string; name?: string | null }): RenderedEmail {
  const greeting = options.name?.trim() ? `Dear ${escapeHtml(firstName(options.name))},` : "Hello,";
  const body = [paragraph(greeting, true), paragraph("A password reset was requested for your VELTRIX Command account. This secure link expires in 30 minutes and can be used only once."), `<div style="margin:24px 0">${button("Reset Password", options.resetUrl)}</div>`, `<p style="margin:0 0 16px;color:${BRAND.muted};font-family:Arial,Helvetica,sans-serif;font-size:11px;line-height:1.7">If the button does not work, copy this address into your browser:<br><span style="word-break:break-all">${escapeHtml(options.resetUrl)}</span></p>`, paragraph("If you did not request this, you can ignore this email. Your password remains unchanged.")].join("");
  return {
    subject: "Reset your VELTRIX Command password",
    html: emailShell({ preheader: "Your secure VELTRIX password reset link.", eyebrow: "Account security", title: "Password reset requested", body }),
    text: [options.name?.trim() ? `Dear ${firstName(options.name)},` : "Hello,", "", "A password reset was requested for your VELTRIX Command account. This secure link expires in 30 minutes and can be used only once.", "", options.resetUrl, "", "If you did not request this, ignore this email. Your password remains unchanged."].join("\n"),
  };
}
