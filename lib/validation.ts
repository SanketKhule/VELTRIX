import { z } from "zod";
import { estimateSelectionSchema } from "@/lib/pricing";
import { passwordPolicySchema } from "@/lib/security/passwords";

export const phoneSchema = z
  .string()
  .trim()
  .min(7, "Enter a valid phone or WhatsApp number")
  .max(24, "Enter a valid phone or WhatsApp number")
  .regex(/^[+()\-\s\d]+$/, "Use digits, spaces, +, - or parentheses only");

export const leadContactSchema = z.object({
  name: z.string().trim().min(2, "Please enter your full name").max(80, "Name is too long"),
  email: z.string().trim().toLowerCase().email("Enter a valid email address").max(160),
  phone: z.string().trim().optional().transform((v) => (v === "" ? undefined : v)).pipe(phoneSchema.optional()),
  company: z.string().trim().max(120, "Company name is too long").optional().transform((v) => (v === "" ? undefined : v)),
  service: z.string().trim().max(140).optional().transform((v) => (v === "" ? undefined : v)),
  budget: z.string().trim().max(80).optional().transform((v) => (v === "" ? undefined : v)),
  deadline: z.string().trim().max(80).optional().transform((v) => (v === "" ? undefined : v)),
  message: z.string().trim().min(10, "Tell me a little more about the project").max(4000, "Message is too long"),
  consent: z.literal(true, { error: "Please accept the privacy policy to continue" }),
  website: z.string().max(0, "Spam detected").optional().default(""),
  startedAt: z.number().int().positive().optional(),
});

export type LeadContactInput = z.input<typeof leadContactSchema>;
export const leadRequestSchema = leadContactSchema.extend({ source: z.string().trim().max(60).optional() });
export const estimateRequestSchema = leadContactSchema.extend({ selection: estimateSelectionSchema });

export const visitorContactSchema = z.object({
  email: z.string().trim().toLowerCase().email("Enter a valid email address").max(160),
  phone: phoneSchema,
  website: z.string().max(0, "Spam detected").optional().default(""),
  startedAt: z.number().int().positive().optional(),
});

export const feedbackRequestSchema = z.object({
  name: z.string().trim().min(2, "Please enter your full name").max(80, "Name is too long"),
  email: z.string().trim().toLowerCase().email("Enter a valid email address").max(160),
  company: z.string().trim().max(120, "Company name is too long").optional().transform((v) => (v === "" ? undefined : v)),
  project: z.string().trim().min(2, "Enter the project or service name").max(140, "Project or service name is too long"),
  rating: z.coerce.number().int().min(1, "Select a rating").max(5, "Select a rating"),
  message: z.string().trim().min(20, "Please share a little more about your experience").max(2000, "Feedback is too long"),
  consent: z.literal(true, { error: "Please consent to review and publication of your feedback" }),
  website: z.string().max(0, "Spam detected").optional().default(""),
  startedAt: z.number().int().positive().optional(),
  requestId: z.string().trim().max(64).optional().transform((v) => (v ? v : undefined)),
  requestToken: z.string().trim().max(256).optional().transform((v) => (v ? v : undefined)),
});

export const meetingRequestSchema = z.object({
  name: z.string().trim().min(2, "Please enter your full name").max(80),
  email: z.string().trim().toLowerCase().email("Enter a valid email address").max(160),
  title: z.string().trim().min(2, "Enter a meeting topic").max(140),
  details: z.string().trim().max(1000).optional().transform((v) => (v ? v : undefined)),
  date: z.string().trim().regex(/^\d{4}-\d{2}-\d{2}$/, "Select a date"),
  time: z.string().trim().regex(/^(0[9]|1[0-7]):(00|30)$/, "Choose a 30-minute slot between 09:00 and 18:00 IST"),
  website: z.string().max(0, "Spam detected").optional().default(""),
  startedAt: z.number().int().positive().optional(),
});

export const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email("Enter a valid email").max(160),
  password: z.string().min(1, "Enter your password").max(200),
  code: z.string().trim().max(64).optional(),
});
export type LoginInput = z.infer<typeof loginSchema>;
export const reauthSchema = z.object({ password: z.string().min(1).max(200) });
export const passwordChangeSchema = z.object({ currentPassword: z.string().min(1).max(200), newPassword: passwordPolicySchema, confirmPassword: z.string().max(200) })
  .refine((d) => d.newPassword === d.confirmPassword, { message: "Passwords do not match.", path: ["confirmPassword"] })
  .refine((d) => d.currentPassword !== d.newPassword, { message: "Choose a password you have not used here before.", path: ["newPassword"] });
export const passwordResetRequestSchema = z.object({ email: z.string().trim().toLowerCase().email("Enter a valid email").max(160) });
export const passwordResetSchema = z.object({ token: z.string().trim().min(20).max(200), password: passwordPolicySchema, confirmPassword: z.string().max(200) })
  .refine((d) => d.password === d.confirmPassword, { message: "Passwords do not match.", path: ["confirmPassword"] });
export const mfaCodeSchema = z.object({ code: z.string().trim().min(6).max(64) });
export const totpCodeSchema = z.object({ code: z.string().trim().regex(/^\d{6}$/, "Enter the 6-digit authenticator code") });

export const leadStatusValues = ["NEW","CONTACTED","QUALIFIED","PROPOSAL_SENT","NEGOTIATING","ACCEPTED","REJECTED","COMPLETED","CLOSED"] as const;
export const leadStatusEnum = z.enum(leadStatusValues);
export const leadStatusSchema = z.object({ id: z.string().min(1).max(64), status: leadStatusEnum });
export const leadNotesSchema = z.object({ id: z.string().min(1).max(64), notes: z.string().trim().max(5000).optional() });
export const feedbackModerationSchema = z.object({ id: z.string().min(1).max(64), action: z.enum(["APPROVE","REJECT","FEATURE","UNFEATURE"]) });
export const emailControlSchema = z.object({ leadId: z.string().min(1).max(64), action: z.enum(["PAUSE","RESUME","SEND_REMINDER","RETRY"]), eventId: z.string().min(1).max(64).optional() });

function parseList(value: unknown): string[] {
  if (typeof value !== "string") return [];
  return value.split(/\r?\n|,/).map((i) => i.trim()).filter(Boolean).slice(0, 40);
}
function parseProcess(value: unknown): { title: string; description: string }[] {
  if (typeof value !== "string") return [];
  return value.split(/\r?\n/).map((l) => l.trim()).filter(Boolean).map((line) => {
    const [title, ...rest] = line.split("|");
    return { title: (title ?? "").trim().slice(0, 120), description: rest.join("|").trim().slice(0, 500) };
  }).filter((s) => s.title && s.description).slice(0, 10);
}

const slugSchema = z.string().trim().min(2, "Slug is required").max(90, "Slug is too long").regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Use lowercase letters, numbers and dashes");
const priceSchema = z.coerce.number().int("Use a whole number").min(0, "Price cannot be negative").max(100000000);

export const projectFormSchema = z.object({
  id: z.string().max(64).optional(), title: z.string().trim().min(2).max(120), slug: z.string().trim().optional(),
  category: z.string().trim().min(2).max(60), summary: z.string().trim().min(10).max(300),
  overview: z.string().trim().min(20).max(6000), problem: z.string().trim().min(20).max(6000), solution: z.string().trim().min(20).max(6000),
  features: z.string().trim().max(6000), technologies: z.string().trim().max(2000), process: z.string().trim().max(6000),
  liveUrl: z.union([z.string().trim().url(), z.literal("")]).optional(), githubUrl: z.union([z.string().trim().url(), z.literal("")]).optional(),
  year: z.coerce.number().int().min(2000).max(2100), featured: z.coerce.boolean().default(false), isConcept: z.coerce.boolean().default(true),
  status: z.enum(["DRAFT", "PUBLISHED"]).default("PUBLISHED"), accent: z.string().trim().min(2).max(30).default("indigo"), sortOrder: z.coerce.number().int().min(0).max(999).default(0),
});
export type ProjectFormInput = z.infer<typeof projectFormSchema>;
export const serviceFormSchema = z.object({
  id: z.string().max(64).optional(), title: z.string().trim().min(2).max(120), slug: z.string().trim().optional(), tagline: z.string().trim().min(4).max(200),
  description: z.string().trim().min(20).max(4000), icon: z.string().trim().min(2).max(40).default("code"), benefits: z.string().trim().max(4000),
  deliverables: z.string().trim().max(4000), technologies: z.string().trim().max(2000), process: z.string().trim().max(4000),
  startingPrice: priceSchema, priceNote: z.string().trim().max(300).optional(), published: z.coerce.boolean().default(true), sortOrder: z.coerce.number().int().min(0).max(999).default(0),
});
export const pricingFormSchema = z.object({
  id: z.string().max(64).optional(), name: z.string().trim().min(2).max(80), slug: z.string().trim().optional(), description: z.string().trim().min(10).max(1000),
  price: priceSchema, currency: z.enum(["INR", "USD"]).default("INR"), timeline: z.string().trim().min(2).max(80), features: z.string().trim().max(3000),
  highlighted: z.coerce.boolean().default(false), published: z.coerce.boolean().default(true), sortOrder: z.coerce.number().int().min(0).max(999).default(0),
});
export const settingsFormSchema = z.object({
  siteName: z.string().trim().min(2).max(100), tagline: z.string().trim().min(4).max(200),
  contactEmail: z.union([z.string().trim().email(), z.literal("")]).optional(), whatsapp: z.string().trim().max(30).optional().transform((v) => (v === "" ? undefined : v)),
  bookingUrl: z.union([z.string().trim().url(), z.literal("")]).optional(),
  availability: z.preprocess((v) => v === true || v === "true" || v === "on" || v === "1", z.boolean()),
  github: z.string().trim().max(300).optional(), linkedin: z.string().trim().max(300).optional(), x: z.string().trim().max(300).optional(), instagram: z.string().trim().max(300).optional(),
});

export const clientFormSchema = z.object({
  id: z.string().max(64).optional(),
  name: z.string().trim().min(2).max(120),
  email: z.string().trim().toLowerCase().email().max(160),
  phone: z.string().trim().max(30).optional().transform((v) => (v === "" ? undefined : v)),
  company: z.string().trim().max(120).optional().transform((v) => (v === "" ? undefined : v)),
  currency: z.enum(["INR", "USD"]).default("INR"),
  notes: z.string().trim().max(4000).optional().transform((v) => (v === "" ? undefined : v)),
});

export const engagementFormSchema = z.object({
  id: z.string().max(64).optional(),
  clientId: z.string().min(1).max(64),
  title: z.string().trim().min(2).max(160),
  description: z.string().trim().max(4000).optional().transform((v) => (v === "" ? undefined : v)),
  status: z.enum(["DISCOVERY","IN_PROGRESS","REVIEW","DELIVERED","COMPLETED","ON_HOLD","CANCELLED"]).default("DISCOVERY"),
  budget: z.string().trim().max(20).optional(),
  currency: z.enum(["INR", "USD"]).default("INR"),
  startDate: z.string().trim().optional(),
  dueDate: z.string().trim().optional(),
});

export const taskFormSchema = z.object({
  id: z.string().max(64).optional(),
  engagementId: z.string().min(1).max(64),
  title: z.string().trim().min(2).max(160),
  description: z.string().trim().max(2000).optional().transform((v) => (v === "" ? undefined : v)),
  status: z.enum(["TODO","IN_PROGRESS","DONE","BLOCKED"]).default("TODO"),
  priority: z.coerce.number().int().min(0).max(5).default(0),
  dueDate: z.string().trim().optional(),
});

export const timeEntryFormSchema = z.object({
  id: z.string().max(64).optional(),
  engagementId: z.string().min(1).max(64),
  taskId: z.string().trim().max(64).optional().transform((v) => (v === "" ? undefined : v)),
  description: z.string().trim().max(500).optional().transform((v) => (v === "" ? undefined : v)),
  startedAt: z.string().trim().min(1),
  endedAt: z.string().trim().min(1),
});

export const paymentFormSchema = z.object({
  id: z.string().max(64).optional(),
  clientId: z.string().min(1).max(64),
  engagementId: z.string().trim().max(64).optional().transform((v) => (v === "" ? undefined : v)),
  direction: z.enum(["INCOME","EXPENSE"]).default("INCOME"),
  title: z.string().trim().min(2).max(160),
  category: z.string().trim().max(80).optional().transform((v) => (v === "" ? undefined : v)),
  amount: z.string().trim().min(1).max(20),
  currency: z.enum(["INR", "USD"]).default("INR"),
  status: z.enum(["PENDING","VERIFIED","REJECTED"]).default("PENDING"),
  method: z.string().trim().min(2).max(40).default("UPI"),
  reference: z.string().trim().max(120).optional().transform((v) => (v === "" ? undefined : v)),
  upiId: z.string().trim().max(120).optional().transform((v) => (v === "" ? undefined : v)),
  dueDate: z.string().trim().optional(),
  paidAt: z.string().trim().optional(),
});

export const documentFormSchema = z.object({
  clientId: z.string().min(1).max(64),
  engagementId: z.string().trim().max(64).optional().transform((v) => (v === "" ? undefined : v)),
  kind: z.enum(["QUOTATION","INVOICE","CONTRACT"]),
  title: z.string().trim().min(2).max(160),
  notes: z.string().trim().max(4000).optional().transform((v) => (v === "" ? undefined : v)),
  amount: z.string().trim().max(20).optional(),
  currency: z.enum(["INR","USD"]).default("INR"),
  dueDate: z.string().trim().optional(),
});

export const qstashEmailJobSchema = z.object({ kind: z.literal("email"), eventId: z.string().trim().min(1).max(64) });
export const qstashFeedbackJobSchema = z.object({ kind: z.literal("feedback-request"), requestId: z.string().trim().min(1).max(64) });
export const qstashPaymentReminderJobSchema = z.object({ kind: z.literal("payment-reminder"), reminderId: z.string().trim().min(1).max(64) });
export const qstashSummaryJobSchema = z.object({ kind: z.literal("daily-summary") });

export function slugify(input: string): string {
  return input.toLowerCase().trim().replace(/['"]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 90);
}
export function toList(value: string): string[] { return parseList(value); }
export function toProcess(value: string): { title: string; description: string }[] { return parseProcess(value); }
export { slugSchema };
