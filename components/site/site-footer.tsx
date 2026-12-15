import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { AdminSecretTrigger } from "@/components/site/admin-secret-trigger";
import { Logo } from "@/components/site/logo";
import { SocialIcon } from "@/components/site/social-icon";
import { navLinks, siteConfig, socialLinks } from "@/lib/site";

const serviceLinks = [
  { href: "/services/business-website-development", label: "Business websites" },
  { href: "/services/custom-full-stack-development", label: "Full stack products" },
  { href: "/services/ecommerce-development", label: "E-commerce" },
  { href: "/services/mobile-application-development", label: "Mobile apps" },
  { href: "/services/ui-ux-website-redesign", label: "UI/UX & redesign" },
];

const socialIcons: Record<string, string> = {
  github: "github",
  linkedin: "linkedin",
  x: "x",
  instagram: "instagram",
};

export function SiteFooter() {
  return (
    <footer className="relative overflow-hidden border-t border-border">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(70%_100%_at_50%_120%,color-mix(in_srgb,var(--primary)_10%,transparent),transparent_70%)]" />
      <div className="container-shell relative py-16 md:py-20">
        <div className="grid gap-12 lg:grid-cols-[1.4fr_1fr_1fr_1fr]">
          <div className="max-w-sm">
            <Logo />
            <p className="mt-6 text-sm leading-relaxed text-muted-foreground">
              An international technology company engineering premium digital
              products, platforms, and experiences for ambitious organizations.
            </p>
            <div className="mt-6 inline-flex items-center gap-2 rounded-full border border-border bg-card/50 px-3.5 py-2 font-mono text-[10px] uppercase tracking-[0.16em] text-muted-foreground">
              <span className="size-1.5 rounded-full bg-primary animate-pulse-dot" />
              {siteConfig.availabilityLabel}
            </div>
            <div className="mt-6 flex flex-wrap items-center gap-3">
              {siteConfig.email && (
                <a
                  href={`mailto:${siteConfig.email}`}
                  className="link-quiet text-muted-foreground"
                >
                  {siteConfig.email}
                </a>
              )}
              {siteConfig.whatsapp && (
                <a
                  href={`https://wa.me/${siteConfig.whatsapp}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="link-quiet text-muted-foreground"
                >
                  WhatsApp
                </a>
              )}
            </div>
          </div>

          <div>
            <p className="kicker">Company</p>
            <ul className="mt-5 space-y-3">
              {navLinks.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-sm text-muted-foreground transition-colors hover:text-foreground"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
              <li>
                <Link
                  href="/estimate"
                  className="text-sm text-muted-foreground transition-colors hover:text-foreground"
                >
                  Cost estimator
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <p className="kicker">Capabilities</p>
            <ul className="mt-5 space-y-3">
              {serviceLinks.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-sm text-muted-foreground transition-colors hover:text-foreground"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
              <li>
                <Link
                  href="/services"
                  className="inline-flex items-center gap-1 text-sm text-foreground transition-colors hover:text-primary"
                >
                  All services <ArrowUpRight className="size-3.5" />
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <p className="kicker">Elsewhere</p>
            {socialLinks.length > 0 ? (
              <ul className="mt-5 space-y-3">
                {socialLinks.map((social) => {
                  const icon = socialIcons[social.icon] ?? social.icon;
                  return (
                    <li key={social.label}>
                      <a
                        href={social.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 text-sm text-muted-foreground transition-colors hover:text-foreground"
                      >
                        <SocialIcon name={icon} className="size-4" /> {social.label}
                      </a>
                    </li>
                  );
                })}
              </ul>
            ) : (
              <p className="mt-5 text-sm leading-relaxed text-muted-foreground">
                Social profiles are configured via environment variables and
                appear here once connected.
              </p>
            )}
            <ul className="mt-6 space-y-3">
              <li>
                <Link
                  href="/privacy-policy"
                  className="text-sm text-muted-foreground transition-colors hover:text-foreground"
                >
                  Privacy policy
                </Link>
              </li>
              <li>
                <Link
                  href="/terms"
                  className="text-sm text-muted-foreground transition-colors hover:text-foreground"
                >
                  Terms of service
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-16 flex items-end justify-between gap-6 border-t border-border pt-8">
          <p className="font-serif text-2xl italic text-muted-foreground sm:text-3xl">
            Engineering{" "}
            <span className="text-foreground">the Extraordinary.</span>
          </p>
          <span
            aria-hidden="true"
            className="text-outline hidden font-heading text-[clamp(3rem,8vw,6rem)] font-bold leading-none opacity-30 sm:block"
          >
            V
          </span>
        </div>

        <div className="mt-8 flex flex-col gap-4 border-t border-border pt-6 sm:flex-row sm:items-center sm:justify-between">
          <AdminSecretTrigger className="cursor-default text-left font-mono text-[10px] uppercase tracking-[0.18em] text-muted-foreground">
            © 2026 {siteConfig.brand}. All rights reserved.
          </AdminSecretTrigger>
          <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-muted-foreground">
            {siteConfig.companyName} · India → Worldwide
          </p>
        </div>
        <p className="mt-4 max-w-3xl text-xs leading-relaxed text-muted-foreground/70">
          Portfolio projects on this site are clearly labeled concept work.
          Client names, testimonials, and performance metrics are never
          fabricated. Case studies describe the thinking and implementation of
          demonstration builds.
        </p>
      </div>
    </footer>
  );
}
