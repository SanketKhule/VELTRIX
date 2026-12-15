import { FaqList } from "@/components/site/faq-list";
import { SectionHeading } from "@/components/site/section-heading";
import { ButtonLink } from "@/components/site/button-link";
import { homeFaqSubset } from "@/lib/content/site-content";

export function FaqSection() {
  return (
    <section className="section-pad relative border-t border-border">
      <div className="container-shell">
        <div className="grid gap-10 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-4">
            <div className="lg:sticky lg:top-32">
              <SectionHeading
                index="07"
                kicker="Common questions"
                title={
                  <>
                    Everything you
                    <br />
                    might ask first.
                  </>
                }
                description="If your question is not here, ask it directly. You will get a real answer, not a sales script."
              />
              <ButtonLink href="/contact" variant="outline" className="mt-7">
                Ask a question
              </ButtonLink>
            </div>
          </div>
          <div className="lg:col-span-8">
            <FaqList items={homeFaqSubset} />
          </div>
        </div>
      </div>
    </section>
  );
}
