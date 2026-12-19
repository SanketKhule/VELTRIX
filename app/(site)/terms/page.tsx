import { PageHero } from "@/components/site/page-hero";
import { LegalContent, type LegalSection } from "@/components/legal/legal-content";
import { JsonLd } from "@/components/site/json-ld";
import { siteConfig } from "@/lib/site";
import { pageMetadata, webPageJsonLd } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Terms of Service",
  description:
    "Terms covering use of this website, the indicative project estimator, quotations, engagements, intellectual property, and liability.",
  path: "/terms",
});

export default function TermsPage() {
  const email = siteConfig.email;

  const sections: LegalSection[] = [
    {
      id: "website",
      title: "This website",
      body: (
        <>
          <p>
            This website is published by {siteConfig.companyName}, trading as{" "}
            {siteConfig.brand}. By using the site, you agree to these
            terms. If you do not agree, please do not use the site.
          </p>
          <p>
            The site presents information about services and self-initiated
            concept work. It is provided for general information and does not
            create a client relationship on its own.
          </p>
        </>
      ),
    },
    {
      id: "estimates",
      title: "Estimates and quotations",
      body: (
        <>
          <p>
            The project estimator produces an indicative range based on the
            options selected. It is not a quotation, offer, or guarantee. Final
            pricing depends on a detailed scope, including page count,
            functionality, integrations, content readiness, and delivery
            requirements.
          </p>
          <p>
            Only a written proposal or agreement issued by Veltrix Technologies constitutes
            an offer. Prices exclude applicable taxes and, unless expressly
            stated, domain registration, hosting, paid fonts or stock assets,
            app store accounts, payment gateway fees, and third-party
            subscriptions. Estimates may change if requirements change.
          </p>
        </>
      ),
    },
    {
      id: "engagements",
      title: "Project engagements",
      body: (
        <>
          <p>
            Paid work is governed by a separate written agreement covering scope,
            deliverables, revisions, payment schedule, timeline, client
            responsibilities, and ownership. Where these terms conflict with a
            signed project agreement, the project agreement prevails for that
            engagement.
          </p>
          <p>
            Typical payment terms are 50% before work begins and the balance at
            delivery, with milestone splits for larger projects. Work may pause
            where required information, content, access, or payment is delayed,
            and timelines adjust accordingly.
          </p>
          <p>
            Clients are responsible for providing accurate content, timely
            feedback, lawful assets, and access to any accounts or services
            required for delivery.
          </p>
        </>
      ),
    },
    {
      id: "intellectual-property",
      title: "Intellectual property",
      body: (
        <>
          <p>
            Unless otherwise agreed in writing, ownership of custom code and
            content produced for a paid project transfers to the client on full
            payment. Third-party libraries, fonts, icons, images, and services
            remain governed by their respective licences, and any associated
            fees are the client&rsquo;s responsibility.
          </p>
          <p>
            Veltrix Technologies retains the right to describe the work in general terms
            and, with permission, to display it as a portfolio example. Concept
            work and all site content, design, and code not produced for a
            specific client remain the property of Veltrix Technologies.
          </p>
        </>
      ),
    },
    {
      id: "portfolio",
      title: "Portfolio and concepts",
      body: (
        <p>
          Projects labelled as concepts are self-initiated demonstration builds,
          not paid client engagements. They do not represent real client
          relationships. The site does not publish invented testimonials,
          client names, or performance claims. Any future client work will be
          labelled and displayed only with appropriate permission.
        </p>
      ),
    },
    {
      id: "acceptable-use",
      title: "Acceptable use",
      body: (
        <>
          <p>You agree not to:</p>
          <ul>
            <li>
              submit false, misleading, or unlawful information through any form;
            </li>
            <li>
              attempt to gain unauthorised access to administrative areas,
              databases, or infrastructure;
            </li>
            <li>
              interfere with the availability, integrity, or security of the
              site;
            </li>
            <li>
              scrape, copy, or republish substantial site content without
              permission;
            </li>
            <li>use the site to distribute spam, malware, or unlawful material.</li>
          </ul>
        </>
      ),
    },
    {
      id: "disclaimer",
      title: "Disclaimer and liability",
      body: (
        <>
          <p>
            The site and its content are provided on an &ldquo;as is&rdquo; and
            &ldquo;as available&rdquo; basis. While care is taken to keep
            information accurate and the site available, no warranty is given
            that it will be uninterrupted, error-free, or current.
          </p>
          <p>
            To the fullest extent permitted by law, Veltrix Technologies is not liable for
            indirect, incidental, or consequential loss arising from use of the
            site, reliance on indicative estimates, or external links. Nothing
            in these terms excludes liability that cannot lawfully be excluded.
          </p>
        </>
      ),
    },
    {
      id: "third-party-links",
      title: "External links",
      body: (
        <p>
          The site may link to third-party websites or services. Those services
          are governed by their own terms and privacy practices. Veltrix Technologies is
          not responsible for their content, availability, or handling of data.
        </p>
      ),
    },
    {
      id: "governing-law",
      title: "Governing law",
      body: (
        <p>
          These terms are governed by the laws of India. Disputes are subject to
          the jurisdiction of the competent courts in India, without prejudice to
          any mandatory consumer protections available in your place of
          residence. Before formal action, both parties agree to attempt to
          resolve the matter in good faith through direct discussion.
        </p>
      ),
    },
    {
      id: "changes",
      title: "Changes and contact",
      body: (
        <>
          <p>
            These terms may be updated as the practice evolves. The current
            version is always published on this page.
          </p>
          <p>
            Questions about these terms can be sent through the{" "}
            <a href="/contact">contact form</a>
            {email ? (
              <>
                {" "}
                or by email at <a href={`mailto:${email}`}>{email}</a>
              </>
            ) : null}
            .
          </p>
        </>
      ),
    },
  ];

  return (
    <>
      <JsonLd
        data={webPageJsonLd({
          name: "Terms of Service",
          description:
            "Terms covering use of this website, the indicative project estimator, quotations, engagements, intellectual property, and liability.",
          path: "/terms",
        })}
      />
      <PageHero
        index="L/02"
        kicker="Legal"
        title="Terms of Service"
        description="The ground rules for using this website, the estimator, and any engagement with Veltrix Technologies."
        meta={
          <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted-foreground">
            Last updated · 8 December 2026
          </p>
        }
      />
      <section className="pb-20 sm:pb-28">
        <div className="container-shell">
          <div className="rounded-[1.6rem] border border-border bg-card/20 p-6 sm:p-10">
            <LegalContent sections={sections} />
          </div>
        </div>
      </section>
    </>
  );
}
