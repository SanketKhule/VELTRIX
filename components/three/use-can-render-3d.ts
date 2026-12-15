"use client";

import { useSyncExternalStore } from "react";

let webglSupport: boolean | null = null;

function supportsWebgl() {
  if (webglSupport !== null) return webglSupport;
  try {
    const canvas = document.createElement("canvas");
    webglSupport = Boolean(
      canvas.getContext("webgl2") || canvas.getContext("webgl"),
    );
  } catch {
    webglSupport = false;
  }
  return webglSupport;
}

function getSnapshot() {
  const desktop = window.matchMedia("(min-width: 768px)").matches;
  const reduceMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)",
  ).matches;
  return desktop && !reduceMotion && supportsWebgl();
}

function subscribe(onChange: () => void) {
  const queries = [
    window.matchMedia("(min-width: 768px)"),
    window.matchMedia("(prefers-reduced-motion: reduce)"),
  ];
  for (const query of queries) {
    query.addEventListener("change", onChange);
  }
  return () => {
    for (const query of queries) {
      query.removeEventListener("change", onChange);
    }
  };
}

export function useCanRender3d() {
  return useSyncExternalStore(subscribe, getSnapshot, () => false);
}
