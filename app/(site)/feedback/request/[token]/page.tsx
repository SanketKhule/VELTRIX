import { Suspense } from "react";
import { connection } from "next/server";
import type { Metadata } from "next";
import Link from "next/link";
import { prisma } from "@/lib/db";
import { FeedbackForm } from "@/components/feedback/feedback-form";
import { PageHero } from "@/components/site/page-hero";
import { verifyFeedbackRequestToken } from "@/lib/feedback-requests";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = {
  ...pageMetadata({
    title: "Share Your Feedback",
    description: "Share your experience working with VELTRIX Technologies.",
    path: "/feedback/request",
  }),
  robots: { index: false, follow: false },
};

export const instant = false;

type PageProps = {
  params: Promise<{ token: string }>;
  searchParams: Promise<{ token?: string }>;
};

function InvalidInvitation() {
  return (
    <div className="rounded-[1.6rem] border border-amber-500/25 bg-amber-500/[0.05] p-7 sm:p-9">
      <h2 className="font-heading text-xl font-medium">This feedback link is not valid.</h2>
      <p className="mt-3 max-w-xl text-[13px] leading-relaxed text-muted-foreground">
        It may have expired or already been used. You can still share feedback from the contact page.
      </p>
      <Link href="/contact" className="mt-6 inline-block rounded-full bg-primary px-5 py-2.5 text-[12px] font-semibold text-primary-foreground">
        Contact VELTRIX
      </Link>
    </div>
  );
}

async function InvitedFeedbackForm({
  requestId,
  token,
}: {
  requestId: string;
  token: string;
}) {
  await connection();

  let invitation: {
    requestId: string;
    requestToken: string;
    initial: {
      name: string;
      email: string;
      company?: string;
      project: string;
    };
  } | null = null;

  try {
    const valid = await verifyFeedbackRequestToken(requestId, token);
    if (valid) {
      const request = await prisma.feedbackRequest.findUnique({
        where: { id: requestId },
        select: {
          status: true,
          email: true,
          client: { select: { name: true, company: true } },
          engagement: { select: { title: true } },
        },
      });
      if (request && request.status !== "COMPLETED") {
        invitation = {
          requestId,
          requestToken: token,
          initial: {
            name: request.client.name,
            email: request.email,
            company: request.client.company ?? undefined,
            project: request.engagement.title,
          },
        };
      }
    }
  } catch {
    invitation = null;
  }

  if (!invitation) return <InvalidInvitation />;
  return <FeedbackForm {...invitation} />;
}

export default async function FeedbackRequestPage({ params, searchParams }: PageProps) {
  const [{ token: requestId }, query] = await Promise.all([params, searchParams]);
  const token = query.token ?? "";

  return (
    <>
      <PageHero
        kicker="Client feedback"
        title={<>How was your <span className="editorial">experience?</span></>}
        description="A short, honest review helps us improve and helps future clients understand how we work. Your email address remains private."
      />
      <section className="pb-16 sm:pb-24">
        <div className="container-shell max-w-4xl">
          <Suspense
            fallback={
              <div className="h-[680px] animate-pulse rounded-[1.6rem] border border-border bg-card/30" />
            }
          >
            {requestId && token ? (
              <InvitedFeedbackForm requestId={requestId} token={token} />
            ) : (
              <InvalidInvitation />
            )}
          </Suspense>
        </div>
      </section>
    </>
  );
}
