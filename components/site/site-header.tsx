"use client";

import { AnimatePresence, motion } from "motion/react";
import { ArrowUpRight, Menu, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { ButtonLink } from "@/components/site/button-link";
import { Logo } from "@/components/site/logo";
import { ThemeToggle } from "@/components/site/theme-toggle";
import { navLinks, siteConfig, socialLinks } from "@/lib/site";

const extraLinks = [
  { href: "/estimate", label: "Cost estimator" },
  { href: "/pricing", label: "Pricing" },
  { href: "/contact", label: "Contact" },
];

export function SiteHeader() {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 16);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open]);

  function handleLogoClick(event: React.MouseEvent<HTMLAnchorElement>) {
    setOpen(false);
    if (pathname === "/") {
      event.preventDefault();
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }

  return (
    <header className="fixed inset-x-0 top-0 z-50">
      <div className="container-shell">
        <div
          className={`relative mt-3 flex h-16 items-center justify-between gap-4 overflow-hidden rounded-full border px-3 transition-all duration-500 before:pointer-events-none before:absolute before:inset-x-6 before:top-0 before:h-px before:bg-gradient-to-r before:from-transparent before:via-foreground/20 before:to-transparent before:content-[''] sm:mt-4 sm:px-4 ${
            scrolled
              ? "glass-strong border-[var(--glass-border)] shadow-[var(--shadow-soft)]"
              : "border-transparent bg-transparent"
          }`}
        >
          <Logo onClick={handleLogoClick} />

          <nav
            className="hidden items-center gap-1 lg:flex"
            aria-label="Primary"
          >
            {navLinks.map((link) => {
              const active =
                pathname === link.href ||
                pathname.startsWith(`${link.href}/`);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`relative rounded-full px-4 py-2.5 text-[13px] font-medium transition-colors duration-300 ${
                    active
                      ? "bg-foreground/[0.06] text-foreground"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {link.label}
                  {active && (
                    <span className="absolute inset-x-4 -bottom-0.5 h-px bg-gradient-to-r from-transparent via-primary to-transparent" />
                  )}
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center gap-2">
            <ThemeToggle className="hidden sm:grid" />
            <ButtonLink
              href="/contact"
              size="sm"
              className="hidden sm:inline-flex"
            >
              Start a project
              <ArrowUpRight className="size-3.5" />
            </ButtonLink>
            <button
              type="button"
              onClick={() => setOpen((value) => !value)}
              className="relative z-50 grid size-10 place-items-center rounded-full border border-[var(--glass-border)] bg-[var(--surface-glass)] text-foreground lg:hidden"
              aria-expanded={open}
              aria-controls="mobile-navigation"
              aria-label={open ? "Close menu" : "Open menu"}
            >
              {open ? <X className="size-5" /> : <Menu className="size-5" />}
            </button>
          </div>
        </div>
      </div>

      <AnimatePresence>
        {open && (
          <motion.div
            id="mobile-navigation"
            role="dialog"
            aria-modal="true"
            aria-label="Mobile navigation"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="fixed inset-0 top-0 z-40 flex flex-col bg-background/80 px-5 pb-8 pt-24 backdrop-blur-2xl lg:hidden"
          >
            <motion.nav
              aria-label="Mobile"
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
              className="flex flex-col"
            >
              {navLinks.map((link, index) => (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setOpen(false)}
                  className="group flex items-baseline justify-between border-b border-border/70 py-4"
                >
                  <span className="font-heading text-3xl font-medium tracking-[-0.03em] transition-colors duration-300 group-hover:text-primary">
                    {link.label}
                  </span>
                  <span className="font-mono text-[10px] text-muted-foreground">
                    0{index + 1}
                  </span>
                </Link>
              ))}
            </motion.nav>

            <div className="mt-8 flex flex-wrap gap-2">
              {extraLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setOpen(false)}
                  className="rounded-full border border-border px-4 py-2 font-mono text-[10px] uppercase tracking-[0.16em] text-muted-foreground"
                >
                  {link.label}
                </Link>
              ))}
            </div>

            <div className="mt-auto space-y-4">
              <div className="flex items-center justify-between rounded-2xl border border-border bg-card/60 px-4 py-3">
                <span className="text-sm text-muted-foreground">
                  {siteConfig.availabilityLabel}
                </span>
                <span className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.16em] text-primary">
                  <span className="size-1.5 rounded-full bg-primary animate-pulse-dot" />
                  Open
                </span>
              </div>
              <div className="flex items-center justify-between gap-3">
                <ThemeToggle />
                {socialLinks.length > 0 && (
                  <div className="flex gap-2">
                    {socialLinks.map((social) => (
                      <a
                        key={social.label}
                        href={social.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="rounded-full border border-border px-3 py-2 font-mono text-[10px] uppercase tracking-[0.12em] text-muted-foreground"
                      >
                        {social.label}
                      </a>
                    ))}
                  </div>
                )}
              </div>
              <ButtonLink
                href="/contact"
                size="lg"
                className="w-full"
                onClick={() => setOpen(false)}
              >
                Start your project
                <ArrowUpRight className="size-4" />
              </ButtonLink>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
