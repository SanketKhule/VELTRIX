"use client";

import { Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";

export function ThemeToggle({ className = "" }: { className?: string }) {
  const { resolvedTheme, setTheme } = useTheme();

  return (
    <button
      type="button"
      onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}
      className={`relative grid size-10 place-items-center rounded-full border border-[var(--glass-border)] bg-[var(--surface-glass)] text-foreground/80 backdrop-blur-xl transition-colors hover:text-foreground ${className}`}
      aria-label="Toggle color theme"
      title="Toggle color theme"
    >
      <Moon className="size-[17px] transition-transform duration-300 dark:hidden" />
      <Sun className="hidden size-[17px] transition-transform duration-300 dark:block" />
    </button>
  );
}
