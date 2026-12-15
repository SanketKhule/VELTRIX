"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef } from "react";
import type { ReactNode } from "react";

const TAPS_REQUIRED = 5;
const TAP_WINDOW_MS = 2000;

export function AdminSecretTrigger({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  const router = useRouter();
  const taps = useRef<number[]>([]);

  const openAdmin = useCallback(() => {
    router.push("/admin");
  }, [router]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.ctrlKey && event.shiftKey && event.key.toLowerCase() === "a") {
        event.preventDefault();
        openAdmin();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [openAdmin]);

  const handleClick = () => {
    const now = Date.now();
    taps.current = [
      ...taps.current.filter((time) => now - time < TAP_WINDOW_MS),
      now,
    ];
    if (taps.current.length >= TAPS_REQUIRED) {
      taps.current = [];
      openAdmin();
    }
  };

  return (
    <button type="button" onClick={handleClick} className={className}>
      {children}
    </button>
  );
}
