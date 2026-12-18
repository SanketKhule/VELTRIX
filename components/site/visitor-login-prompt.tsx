"use client";

import { useCallback, useEffect, useRef, useState, type FormEvent, type KeyboardEvent, type MouseEvent } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { ArrowRight, Check, Loader2, Mail, Pencil, Phone, X } from "lucide-react";
import { Button } from "@/components/ui/button";

const SHOW_DELAY_MS = 15_000;
const RETRY_DELAY_MS = 5_000;
const SESSION_KEY = "veltrix_visitor_prompt_seen";
const STORAGE_KEY = "veltrix_visitor_contact";
const SKIP_PREFIXES = ["/contact", "/estimate", "/book", "/feedback"];
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_PATTERN = /^[+()\-\s\d]+$/;

type Step = "form" | "confirm" | "success";
type SavedContact = { email: string; phone: string };
type FieldErrors = { email?: string; phone?: string };

function isSkippedPath(pathname: string): boolean {
  return SKIP_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`),
  );
}

function readSavedContact(): SavedContact | null {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object") return null;
    const record = parsed as Record<string, unknown>;
    if (typeof record.email !== "string" || typeof record.phone !== "string") {
      return null;
    }
    return { email: record.email, phone: record.phone };
  } catch {
    return null;
  }
}

function validateContact(
  email: string,
  phone: string,
): { errors: FieldErrors; email: string; phone: string } {
  const errors: FieldErrors = {};
  const normalizedEmail = email.trim().toLowerCase();
  const normalizedPhone = phone.trim();

  if (!normalizedEmail) {
    errors.email = "Enter your email address.";
  } else if (
    normalizedEmail.length > 160 ||
    !EMAIL_PATTERN.test(normalizedEmail)
  ) {
    errors.email = "Enter a valid email address.";
  }

  const digitCount = normalizedPhone.replace(/\D/g, "").length;
  if (!normalizedPhone) {
    errors.phone = "Enter your phone number.";
  } else if (
    normalizedPhone.length > 24 ||
    digitCount < 7 ||
    !PHONE_PATTERN.test(normalizedPhone)
  ) {
    errors.phone = "Enter a valid phone number.";
  }

  return { errors, email: normalizedEmail, phone: normalizedPhone };
}

export function VisitorLoginPrompt() {
  const pathname = usePathname();
  const skip = isSkippedPath(pathname);
  const [open, setOpen] = useState(false);
  const [step, setStep] = useState<Step>("form");
  const [returning, setReturning] = useState(false);
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const panelRef = useRef<HTMLDivElement | null>(null);
  const websiteRef = useRef<HTMLInputElement | null>(null);
  const triggerRef = useRef<HTMLElement | null>(null);
  const startedAtRef = useRef(0);

  const markSessionSeen = useCallback(() => {
    try {
      window.sessionStorage.setItem(SESSION_KEY, "1");
    } catch {
      // Storage can be unavailable in private or restricted contexts.
    }
  }, []);

  const close = useCallback(() => {
    markSessionSeen();
    setOpen(false);
  }, [markSessionSeen]);

  useEffect(() => {
    if (skip || typeof window === "undefined") return;
    try {
      if (window.sessionStorage.getItem(SESSION_KEY)) return;
    } catch {
      // Continue without session storage.
    }

    let timer = 0;
    const schedule = (delay: number) => {
      timer = window.setTimeout(() => {
        try {
          if (window.sessionStorage.getItem(SESSION_KEY)) return;
          if (document.querySelector('[role="dialog"][aria-modal="true"]')) {
            schedule(RETRY_DELAY_MS);
            return;
          }
          const saved = readSavedContact();
          if (saved) {
            setEmail(saved.email);
            setPhone(saved.phone);
            setReturning(true);
            setStep("confirm");
          } else {
            setReturning(false);
            setStep("form");
          }
          setFieldErrors({});
          setSubmitError(null);
          startedAtRef.current = Date.now() - SHOW_DELAY_MS;
          triggerRef.current =
            document.activeElement instanceof HTMLElement
              ? document.activeElement
              : null;
          setOpen(true);
        } catch {
          // Ignore storage or DOM failures.
        }
      }, delay);
    };

    schedule(SHOW_DELAY_MS);
    return () => window.clearTimeout(timer);
  }, [skip, pathname]);

  useEffect(() => {
    if (!open) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previousOverflow;
      triggerRef.current?.focus();
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const focusTimer = window.setTimeout(() => {
      const targetId =
        step === "form"
          ? "visitor-email"
          : step === "confirm"
            ? "visitor-confirm"
            : "visitor-continue";
      panelRef.current
        ?.querySelector<HTMLElement>(`#${targetId}`)
        ?.focus();
    }, 60);
    return () => window.clearTimeout(focusTimer);
  }, [open, step]);

  function handleFormSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const result = validateContact(email, phone);
    setFieldErrors(result.errors);
    if (result.errors.email || result.errors.phone) return;
    setEmail(result.email);
    setPhone(result.phone);
    setSubmitError(null);
    setStep("confirm");
  }

  async function handleConfirm() {
    const result = validateContact(email, phone);
    if (result.errors.email || result.errors.phone) {
      setFieldErrors(result.errors);
      setStep("form");
      return;
    }
    setEmail(result.email);
    setPhone(result.phone);
    setSubmitting(true);
    setSubmitError(null);

    try {
      const response = await fetch("/api/visitor", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: result.email,
          phone: result.phone,
          website: websiteRef.current?.value ?? "",
          startedAt: startedAtRef.current || Date.now() - SHOW_DELAY_MS,
        }),
      });
      const data = (await response.json().catch(() => ({}))) as {
        error?: string;
      };
      if (!response.ok) {
        throw new Error(data.error || "Something went wrong. Please try again.");
      }
      try {
        window.localStorage.setItem(
          STORAGE_KEY,
          JSON.stringify({ email: result.email, phone: result.phone }),
        );
      } catch {
        // Saving locally is optional; the server already stored the details.
      }
      markSessionSeen();
      setStep("success");
    } catch (error) {
      setSubmitError(
        error instanceof Error
          ? error.message
          : "Something went wrong. Please try again.",
      );
    } finally {
      setSubmitting(false);
    }
  }

  function handleBackdropClick(event: MouseEvent<HTMLDivElement>) {
    if (event.target === event.currentTarget) close();
  }

  function handleDialogKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key === "Escape") {
      event.preventDefault();
      close();
      return;
    }
    if (event.key !== "Tab") return;
    const panel = panelRef.current;
    if (!panel) return;
    const focusable = Array.from(
      panel.querySelectorAll<HTMLElement>(
        'a[href], button:not([disabled]), input:not([disabled]), [tabindex]:not([tabindex="-1"])',
      ),
    ).filter((element) => element.offsetParent !== null);
    if (focusable.length === 0) return;
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (event.shiftKey) {
      if (document.activeElement === first || !panel.contains(document.activeElement)) {
        event.preventDefault();
        last.focus();
      }
    } else if (document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  }

  if (skip) return null;

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-[70] flex items-end justify-center bg-background/70 p-4 backdrop-blur-md sm:items-center"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          onClick={handleBackdropClick}
          onKeyDown={handleDialogKeyDown}
        >
          <motion.div
            ref={panelRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="visitor-prompt-title"
            initial={{ opacity: 0, y: 18, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.98 }}
            transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
            className="relative max-h-[calc(100dvh-2rem)] w-full max-w-md overflow-y-auto rounded-[1.75rem] border border-border bg-card p-6 shadow-[0_30px_80px_-30px_rgba(0,0,0,0.65)] sm:p-8"
          >
            <button
              type="button"
              onClick={close}
              aria-label="Close visitor check-in"
              className="absolute right-4 top-4 grid size-9 place-items-center rounded-full border border-border/70 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            >
              <X className="size-4" />
            </button>

            <input
              ref={websiteRef}
              type="text"
              name="website"
              tabIndex={-1}
              autoComplete="off"
              aria-hidden="true"
              className="hidden"
            />

            {step === "form" && (
              <motion.div
                key="form"
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.2 }}
              >
                <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-primary">
                  Visitor check-in
                </span>
                <h2
                  id="visitor-prompt-title"
                  className="mt-3 pr-10 font-heading text-2xl font-medium tracking-[-0.03em] text-foreground sm:text-3xl"
                >
                  Let&apos;s stay connected
                </h2>
                <p
                  id="visitor-prompt-description"
                  className="mt-2 text-sm leading-relaxed text-muted-foreground"
                >
                  Share your email and phone number so we can keep you updated
                  and reply faster.
                </p>

                <form onSubmit={handleFormSubmit} noValidate className="mt-6 space-y-4">
                  <div>
                    <label htmlFor="visitor-email" className="field-label">
                      Email address
                    </label>
                    <input
                      id="visitor-email"
                      type="email"
                      inputMode="email"
                      autoComplete="email"
                      className="field-input"
                      placeholder="you@example.com"
                      value={email}
                      onChange={(event) => {
                        setEmail(event.target.value);
                        if (fieldErrors.email) {
                          setFieldErrors((current) => ({ ...current, email: undefined }));
                        }
                      }}
                      maxLength={160}
                      aria-invalid={fieldErrors.email ? true : undefined}
                      aria-describedby={fieldErrors.email ? "visitor-email-error" : undefined}
                      required
                    />
                    {fieldErrors.email && (
                      <p
                        id="visitor-email-error"
                        role="alert"
                        className="mt-1.5 text-xs text-red-500 dark:text-red-400"
                      >
                        {fieldErrors.email}
                      </p>
                    )}
                  </div>

                  <div>
                    <label htmlFor="visitor-phone" className="field-label">
                      Phone number
                    </label>
                    <input
                      id="visitor-phone"
                      type="tel"
                      inputMode="tel"
                      autoComplete="tel"
                      className="field-input"
                      placeholder="+91 98765 43210"
                      value={phone}
                      onChange={(event) => {
                        setPhone(event.target.value);
                        if (fieldErrors.phone) {
                          setFieldErrors((current) => ({ ...current, phone: undefined }));
                        }
                      }}
                      maxLength={24}
                      aria-invalid={fieldErrors.phone ? true : undefined}
                      aria-describedby={fieldErrors.phone ? "visitor-phone-error" : undefined}
                      required
                    />
                    {fieldErrors.phone && (
                      <p
                        id="visitor-phone-error"
                        role="alert"
                        className="mt-1.5 text-xs text-red-500 dark:text-red-400"
                      >
                        {fieldErrors.phone}
                      </p>
                    )}
                  </div>

                  <Button type="submit" size="lg" className="w-full">
                    Continue
                    <ArrowRight className="size-4" />
                  </Button>

                  <p className="text-center text-[11px] leading-relaxed text-muted-foreground">
                    By continuing, you agree to be contacted by Veltrix
                    Technologies. See our{" "}
                    <Link
                      href="/privacy-policy"
                      className="text-foreground underline decoration-border underline-offset-4 transition-colors hover:text-primary"
                    >
                      Privacy Policy
                    </Link>
                    .
                  </p>
                </form>
              </motion.div>
            )}

            {step === "confirm" && (
              <motion.div
                key="confirm"
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.2 }}
              >
                <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-primary">
                  {returning ? "Welcome back" : "One last step"}
                </span>
                <h2
                  id="visitor-prompt-title"
                  className="mt-3 pr-10 font-heading text-2xl font-medium tracking-[-0.03em] text-foreground sm:text-3xl"
                >
                  Confirm your details
                </h2>
                <p
                  id="visitor-prompt-description"
                  className="mt-2 text-sm leading-relaxed text-muted-foreground"
                >
                  {returning
                    ? "We saved these details from your last visit. Confirm to continue."
                    : "Please check that your contact details are correct before saving."}
                </p>

                <div className="mt-6 space-y-3 rounded-2xl border border-border bg-background/50 p-4">
                  <div className="flex items-start gap-3">
                    <span className="mt-0.5 grid size-8 shrink-0 place-items-center rounded-full border border-border text-primary">
                      <Mail className="size-3.5" />
                    </span>
                    <div className="min-w-0">
                      <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-muted-foreground">
                        Email
                      </p>
                      <p className="mt-0.5 break-all text-sm font-medium text-foreground">
                        {email}
                      </p>
                    </div>
                  </div>
                  <div className="h-px bg-border" />
                  <div className="flex items-start gap-3">
                    <span className="mt-0.5 grid size-8 shrink-0 place-items-center rounded-full border border-border text-primary">
                      <Phone className="size-3.5" />
                    </span>
                    <div className="min-w-0">
                      <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-muted-foreground">
                        Phone
                      </p>
                      <p className="mt-0.5 text-sm font-medium text-foreground">
                        {phone}
                      </p>
                    </div>
                  </div>
                </div>

                {submitError && (
                  <p
                    role="alert"
                    className="mt-4 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-xs leading-relaxed text-red-600 dark:text-red-300"
                  >
                    {submitError}
                  </p>
                )}

                <div className="mt-6 space-y-3">
                  <Button
                    id="visitor-confirm"
                    type="button"
                    size="lg"
                    className="w-full"
                    onClick={handleConfirm}
                    disabled={submitting}
                  >
                    {submitting ? (
                      <Loader2 className="size-4 animate-spin" />
                    ) : (
                      <Check className="size-4" />
                    )}
                    {submitting ? "Saving..." : "Confirm & continue"}
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    size="lg"
                    className="w-full"
                    onClick={() => {
                      setSubmitError(null);
                      setStep("form");
                    }}
                    disabled={submitting}
                  >
                    <Pencil className="size-4" />
                    Edit details
                  </Button>
                </div>
              </motion.div>
            )}

            {step === "success" && (
              <motion.div
                key="success"
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.2 }}
                className="py-2 text-center"
              >
                <span className="mx-auto grid size-14 place-items-center rounded-full border border-emerald-500/30 bg-emerald-500/10 text-emerald-600 dark:text-emerald-300">
                  <Check className="size-6" />
                </span>
                <h2
                  id="visitor-prompt-title"
                  className="mt-5 font-heading text-2xl font-medium tracking-[-0.03em] text-foreground"
                >
                  You&apos;re all set
                </h2>
                <p
                  id="visitor-prompt-description"
                  className="mx-auto mt-2 max-w-xs text-sm leading-relaxed text-muted-foreground"
                >
                  Thank you. Your contact details have been saved and
                  you&apos;re checked in.
                </p>
                <Button
                  id="visitor-continue"
                  type="button"
                  size="lg"
                  className="mt-6 w-full"
                  onClick={close}
                >
                  Continue browsing
                </Button>
              </motion.div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
