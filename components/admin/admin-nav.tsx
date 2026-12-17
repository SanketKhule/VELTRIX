"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BriefcaseBusiness,
  CalendarDays,
  Calculator,
  Clock3,
  FileText,
  FolderKanban,
  HandCoins,
  HelpCircle,
  LayoutDashboard,
  MessageSquareText,
  ReceiptIndianRupee,
  ScrollText,
  Settings,
  ShieldCheck,
  Users,
  Wallet,
  ListChecks,
  UserRound,
  FileSpreadsheet,
} from "lucide-react";
import { cn } from "@/lib/utils";

const items = [
  { href: "/admin", label: "Overview", icon: LayoutDashboard, exact: true },
  { href: "/admin/leads", label: "Leads", icon: Users },
  { href: "/admin/meetings", label: "Meetings", icon: CalendarDays },
  { href: "/admin/clients", label: "Clients", icon: UserRound },
  { href: "/admin/engagements", label: "Projects", icon: FolderKanban },
  { href: "/admin/tasks", label: "Tasks", icon: ListChecks },
  { href: "/admin/time", label: "Time Tracker", icon: Clock3 },
  { href: "/admin/documents", label: "Documents", icon: FileText },
  { href: "/admin/payments", label: "Payments", icon: HandCoins },
  { href: "/admin/reports", label: "Reports", icon: FileSpreadsheet },
  { href: "/admin/feedback", label: "Feedback", icon: MessageSquareText },
  { href: "/admin/estimates", label: "Estimates", icon: Calculator },
  { href: "/admin/projects", label: "Portfolio", icon: BriefcaseBusiness },
  { href: "/admin/services", label: "Services", icon: ScrollText },
  { href: "/admin/pricing", label: "Pricing", icon: Wallet },
  { href: "/admin/help", label: "Help Center", icon: HelpCircle },
  { href: "/admin/settings", label: "Settings", icon: Settings },
  { href: "/admin/security", label: "Security", icon: ShieldCheck },
];

export function AdminNav() {
  const pathname = usePathname();

  return (
    <nav aria-label="Admin" className="flex gap-1 overflow-x-auto lg:flex-col lg:overflow-visible">
      {items.map((item) => {
        const active = item.exact
          ? pathname === item.href
          : pathname === item.href || pathname.startsWith(`${item.href}/`);
        return (
          <Link
            key={item.href}
            href={item.href}
            className={cn(
              "group relative flex shrink-0 items-center gap-2.5 rounded-xl px-3 py-2.5 text-[13px] font-medium transition-colors",
              active
                ? "bg-primary/10 text-foreground ring-1 ring-inset ring-primary/25"
                : "text-muted-foreground hover:bg-card hover:text-foreground",
            )}
          >
            <item.icon
              className={cn(
                "size-4 transition-colors",
                active ? "text-primary" : "group-hover:text-foreground",
              )}
            />
            {item.label}
            {active && (
              <span className="absolute left-0 top-1/2 h-4 w-0.5 -translate-y-1/2 rounded-full bg-primary" />
            )}
          </Link>
        );
      })}
    </nav>
  );
}

