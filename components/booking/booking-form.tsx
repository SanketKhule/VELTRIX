"use client";

import { useRef, useState } from "react";
import { ArrowUpRight, CalendarCheck, Loader2, Video } from "lucide-react";
import { Button } from "@/components/ui/button";

type State = "idle" | "submitting" | "success";

const SLOTS = Array.from({ length: 18 }, (_, index) => {
  const totalMinutes = 9 * 60 + index * 30;
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  return `${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}`;
});

export function BookingForm() {
  const [form, setForm] = useState({
    name: "",
    email: "",
    title: "",
    details: "",
    date: "",
    time: "09:00",
  });
  const [state, setState] = useState<State>("idle");
  const [error, setError] = useState<string | null>(null);
  const [meetLink, setMeetLink] = useState("");
  const [calendarLink, setCalendarLink] = useState<string | null>(null);
  const websiteRef = useRef<HTMLInputElement>(null);

  function update<K extends keyof typeof form>(key: K, value: (typeof form)[K]) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setState("submitting");
    try {
      const response = await fetch("/api/meetings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          website: websiteRef.current?.value ?? "",
        }),
      });
      const result = (await response.json().catch(() => ({}))) as {
        error?: string;
        meetLink?: string;
        calendarLink?: string | null;
      };
      if (!response.ok || !result.meetLink) {
        throw new Error(result.error || "The meeting could not be booked.");
      }
      setMeetLink(result.meetLink);
      setCalendarLink(result.calendarLink ?? null);
      setState("success");
    } catch (submitError) {
      setState("idle");
      setError(
        submitError instanceof Error
          ? submitError.message
          : "The meeting could not be booked.",
      );
    }
  }

  if (state === "success") {
    return (
      <div className="rounded-[1.6rem] border border-emerald-500/25 bg-emerald-500/[0.06] p-7 text-center sm:p-9">
        <span className="mx-auto grid size-12 place-items-center rounded-full border border-emerald-500/30 bg-emerald-500/10 text-emerald-600 dark:text-emerald-300">
          <CalendarCheck className="size-5" />
        </span>
        <h2 className="mt-5 font-heading text-xl font-medium">Meeting confirmed.</h2>
        <p className="mx-auto mt-3 max-w-xl text-[13px] leading-relaxed text-muted-foreground">
          A calendar invitation and confirmation email have been sent with the Google Meet link.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <a
            href={meetLink}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-full bg-primary px-5 py-2.5 text-[12px] font-semibold text-primary-foreground"
          >
            <Video className="size-4" /> Join Google Meet
          </a>
          {calendarLink && (
            <a
              href={calendarLink}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-full border border-border px-5 py-2.5 text-[12px] font-medium"
            >
              Calendar event <ArrowUpRight className="size-3.5" />
            </a>
          )}
        </div>
      </div>
    );
  }

  const submitting = state === "submitting";
  return (
    <form
      onSubmit={submit}
      noValidate
      className="rounded-[1.6rem] border border-border bg-card/30 p-5 sm:p-7"
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="booking-name" className="field-label">Full name</label>
          <input id="booking-name" className="field-input" autoComplete="name" required maxLength={80} value={form.name} onChange={(event) => update("name", event.target.value)} />
        </div>
        <div>
          <label htmlFor="booking-email" className="field-label">Email</label>
          <input id="booking-email" type="email" className="field-input" autoComplete="email" required maxLength={160} value={form.email} onChange={(event) => update("email", event.target.value)} />
        </div>
        <div className="sm:col-span-2">
          <label htmlFor="booking-title" className="field-label">Meeting topic</label>
          <input id="booking-title" className="field-input" required maxLength={140} value={form.title} onChange={(event) => update("title", event.target.value)} placeholder="Website project consultation" />
        </div>
        <div>
          <label htmlFor="booking-date" className="field-label">Date <span className="font-normal text-muted-foreground">(IST)</span></label>
          <input id="booking-date" type="date" className="field-input" required value={form.date} onChange={(event) => update("date", event.target.value)} />
        </div>
        <div>
          <label htmlFor="booking-time" className="field-label">Time slot</label>
          <select id="booking-time" className="field-input" value={form.time} onChange={(event) => update("time", event.target.value)}>
            {SLOTS.map((slot) => <option key={slot} value={slot}>{slot} IST</option>)}
          </select>
        </div>
        <div className="sm:col-span-2">
          <label htmlFor="booking-details" className="field-label">Anything to prepare? <span className="font-normal text-muted-foreground">(optional)</span></label>
          <textarea id="booking-details" className="field-input min-h-[110px] resize-y" maxLength={1000} value={form.details} onChange={(event) => update("details", event.target.value)} placeholder="A sentence about what you would like to discuss." />
        </div>
      </div>

      <input ref={websiteRef} type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" />
      {error && <p role="alert" className="mt-4 rounded-lg border border-red-500/25 bg-red-500/10 px-3.5 py-2.5 text-[12px] leading-relaxed text-red-600 dark:text-red-300">{error}</p>}
      <Button type="submit" variant="brand" size="lg" className="mt-6 w-full" disabled={submitting}>
        {submitting ? <><Loader2 className="size-4 animate-spin" />Booking</> : <><CalendarCheck className="size-4" />Book 30-minute meeting</>}
      </Button>
    </form>
  );
}
