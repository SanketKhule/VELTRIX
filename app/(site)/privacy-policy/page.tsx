import { PageHero } from "@/components/site/page-hero";
import { LegalContent, type LegalSection } from "@/components/legal/legal-content";
import { JsonLd } from "@/components/site/json-ld";
import { siteConfig } from "@/lib/site";
import { pageMetadata, webPageJsonLd } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Privacy Policy",
  description:
    "How Veltrix Technologies collects, uses, stores, and protects the information you share through this website.",
  path: "/privacy-policy",
});

export default function PrivacyPolicyPage() {
  const email = siteConfig.email;

  const sections: LegalSection[] = [
    {
      id: "who-we-are",
      title: "Who is responsible",
      body: (
        <>
          <p>
            This website is operated by {siteConfig.companyName}, trading as{" "}
            {siteConfig.brand}, an independent technology company based in India.
            For the purposes of applicable data protection law, {siteConfig.companyName} is the controller
            of the personal information described in this policy.
          </p>
          <p>
            Questions or requests about your data can be sent through the{" "}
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
    {
      id: "information",
      title: "Information collected",
      body: (
        <>
          <p>
            Information is collected only when you choose to share it — through
            the contact form, the project estimator, or a direct email or
            message.
          </p>
          <ul>
            <li>
              <strong>Enquiry details:</strong> name, email address, optional
              phone or WhatsApp number, company name, selected service, budget
              range, timeline, and the content of your message.
            </li>
            <li>
              <strong>Estimate details:</strong> your calculator configuration
              (project type, pages or screens, design tier, features, delivery
              preference, currency) together with the indicative range generated
              at the time.
            </li>
            <li>
              <strong>Technical data:</strong> limited request information (such
              as an IP address) is processed transiently to prevent spam and
              abuse. It is not used for advertising profiles. Hosting providers
              may keep standard server logs under their own policies.
            </li>
            <li>
              <strong>Theme preference:</strong> light or dark mode is stored in
              your browser&rsquo;s local storage. It stays on your device and is
              not sent to this site.
            </li>
          </ul>
          <p>
            This site does not use advertising cookies, third-party tracking
            pixels, or behavioural profiling.
          </p>
        </>
      ),
    },
    {
      id: "why",
      title: "Why information is used",
      body: (
        <>
          <ul>
            <li>To respond to enquiries and answer questions.</li>
            <li>
              To prepare estimates, scopes, proposals, and project documentation.
            </li>
            <li>
              To deliver services, communicate about active work, and provide
              support.
            </li>
            <li>
              To protect the site from spam, abuse, and fraudulent requests.
            </li>
            <li>To meet legal, tax, and accounting obligations.</li>
          </ul>
          <p>
            The lawful bases relied on are your consent when you submit a form,
            the performance of a contract or steps preceding a contract, and
            legitimate interests in operating and protecting the site. Where
            consent is the basis, it can be withdrawn at any time.
          </p>
        </>
      ),
    },
    {
      id: "sharing",
      title: "Sharing and processors",
      body: (
        <>
          <p>
            Personal information is not sold, rented, or traded. It may be
            shared only with service providers needed to operate the site and
            deliver services — for example website hosting, database
            infrastructure, and transactional email delivery. These providers
            process information on documented instructions and under their own
            security and privacy commitments.
          </p>
          <p>
            Information may also be disclosed where required by law, regulation,
            or a valid legal request, or to protect the rights and safety of the
            company or others.
          </p>
        </>
      ),
    },
    {
      id: "security",
      title: "Storage and security",
      body: (
        <>
          <p>
            Enquiries and estimates are stored in a managed PostgreSQL database.
            Access is restricted to authorized Veltrix administrators via authenticated,
            password-protected accounts. Passwords are hashed, sessions are
            short-lived, and administrative routes require authorisation on
            every action.
          </p>
          <p>
            No system is entirely immune to risk. Reasonable technical and
            organisational measures are used, but absolute security cannot be
            guaranteed. Please avoid sending sensitive personal, financial, or
            health information through the site forms.
          </p>
        </>
      ),
    },
    {
      id: "retention",
      title: "How long information is kept",
      body: (
        <>
          <p>
            Enquiries that do not become projects are retained for up to 24
            months so that a later follow-up has context, then deleted.
            Information tied to an active or completed engagement is retained
            for as long as needed to deliver the work and meet legal, tax, and
            accounting requirements.
          </p>
          <p>
            You can request earlier deletion at any time, subject to any
            records that must legally be kept.
          </p>
        </>
      ),
    },
    {
      id: "rights",
      title: "Your rights",
      body: (
        <>
          <p>
            Depending on where you live, you may have the right to access,
            correct, or delete your personal information, to withdraw consent, to
            object to or restrict certain processing, or to receive a copy of
            the information you provided. Requests can be made through the{" "}
            <a href="/contact">contact form</a>
            {email ? (
              <>
                {" "}
                or at <a href={`mailto:${email}`}>{email}</a>
              </>
            ) : null}
            .
          </p>
          <p>
            You also have the right to raise a concern with your local data
            protection authority. In India, this includes the Data Protection
            Board of India under the Digital Personal Data Protection Act, 2023.
            Visitors in the European Economic Area or the United Kingdom may
            contact their supervisory authority.
          </p>
        </>
      ),
    },
    {
      id: "children",
      title: "Children",
      body: (
        <p>
          The site is intended for businesses and adults. Services are not
          directed at children, and personal information from children is not
          knowingly collected. If you believe a child has submitted
          information, contact Veltrix Technologies and it will be removed.
        </p>
      ),
    },
    {
      id: "changes",
      title: "Changes to this policy",
      body: (
        <p>
          This policy may be updated to reflect changes in practice or law. The
          current version will always be published on this page. Material changes
          affecting existing enquiries will be communicated where appropriate.
        </p>
      ),
    },
  ];

  return (
    <>
      <JsonLd
        data={webPageJsonLd({
          name: "Privacy Policy",
          description:
            "How Veltrix Technologies collects, uses, stores, and protects the information you share through this website.",
          path: "/privacy-policy",
        })}
      />
      <PageHero
        index="L/01"
        kicker="Legal"
        title="Privacy Policy"
        description="A plain-language description of what this site collects, why it exists, who can see it, and how to have it removed."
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
