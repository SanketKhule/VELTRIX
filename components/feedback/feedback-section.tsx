import { Star } from "lucide-react";
import { FeedbackForm } from "@/components/feedback/feedback-form";
import { getApprovedFeedback } from "@/lib/content/loaders";

function initials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");
}

export async function FeedbackSection() {
  const reviews = await getApprovedFeedback();

  return (
    <section className="section-pad border-t border-border" aria-labelledby="feedback-heading">
      <div className="container-shell">
        <div className="grid gap-10 lg:grid-cols-[0.72fr_1.28fr] lg:items-start">
          <div className="lg:sticky lg:top-28">
            <p className="kicker">Client feedback</p>
            <h2 id="feedback-heading" className="mt-4 max-w-xl font-heading text-3xl font-medium tracking-[-0.04em] sm:text-4xl">
              Share your VELTRIX experience.
            </h2>
            <p className="mt-4 max-w-lg text-sm leading-relaxed text-muted-foreground">
              Your feedback helps us improve how we plan, build, and communicate.
              Every review is checked before it appears publicly.
            </p>
            {reviews.length > 0 && (
              <div className="mt-8 space-y-3" aria-label="Approved client reviews">
                {reviews.map((review) => (
                  <article key={review.id} className="rounded-2xl border border-border bg-card/35 p-5">
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex min-w-0 items-center gap-3">
                        <span className="grid size-10 shrink-0 place-items-center rounded-full border border-border bg-background/60 font-mono text-[10px] font-semibold tracking-[0.08em]">{initials(review.name)}</span>
                        <div className="min-w-0">
                          <p className="truncate text-[13px] font-semibold">{review.name}</p>
                          <p className="mt-0.5 truncate text-[10.5px] text-muted-foreground">{review.company ? `${review.company} · ` : ""}{review.project}</p>
                        </div>
                      </div>
                      <div className="flex shrink-0 gap-0.5" aria-label={`${review.rating} out of 5 stars`}>
                        {[1, 2, 3, 4, 5].map((star) => <Star key={star} className="size-3.5 text-primary" fill={star <= review.rating ? "currentColor" : "none"} />)}
                      </div>
                    </div>
                    <p className="mt-4 text-[12.5px] leading-relaxed text-muted-foreground">“{review.message}”</p>
                  </article>
                ))}
              </div>
            )}
          </div>
          <FeedbackForm />
        </div>
      </div>
    </section>
  );
}
