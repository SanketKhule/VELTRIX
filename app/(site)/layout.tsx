import { Suspense } from "react";
import { SiteFooter } from "@/components/site/site-footer";
import { SiteHeader } from "@/components/site/site-header";
import { ScrollProgress } from "@/components/site/scroll-progress";
import { CustomCursor } from "@/components/site/custom-cursor";
import { WhatsAppFab } from "@/components/site/whatsapp-fab";
import { VisitorLoginPrompt } from "@/components/site/visitor-login-prompt";
import { FeedbackSection } from "@/components/feedback/feedback-section";
import { siteEntityGraph } from "@/lib/seo";

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <ScrollProgress />
      <CustomCursor />
      <SiteHeader />
      <main id="main-content" className="pt-24 sm:pt-28">
        {children}
      </main>
      <Suspense fallback={null}>
        <FeedbackSection />
      </Suspense>
      <SiteFooter />
      <WhatsAppFab />
      <VisitorLoginPrompt />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(siteEntityGraph()).replace(/</g, "\\u003c"),
        }}
      />
    </>
  );
}
