"use client";

import { useCallback, useRef } from "react";
import { useReducedMotion } from "motion/react";

export function useSpotlight<T extends HTMLElement>(strength = 4) {
  const ref = useRef<T>(null);
  const reduceMotion = useReducedMotion();

  const onPointerMove = useCallback(
    (event: React.PointerEvent<T>) => {
      const element = ref.current;
      if (!element || event.pointerType !== "mouse") return;

      const rect = element.getBoundingClientRect();
      const x = event.clientX - rect.left;
      const y = event.clientY - rect.top;

      element.style.setProperty("--mouse-x", `${x}px`);
      element.style.setProperty("--mouse-y", `${y}px`);

      if (!reduceMotion) {
        const rotateX = (y / rect.height - 0.5) * -strength;
        const rotateY = (x / rect.width - 0.5) * strength;
        element.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg)`;
      }
    },
    [reduceMotion, strength],
  );

  const onPointerLeave = useCallback(() => {
    const element = ref.current;
    if (element) element.style.transform = "";
  }, []);

  return { ref, onPointerMove, onPointerLeave };
}
