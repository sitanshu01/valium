"use client";

import { useEffect, useRef } from "react";
import { useGSAP } from "@gsap/react";
import { animateTypingDots } from "@/lib/gsap/animations";

export function TypingIndicator() {
  const containerRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      if (!containerRef.current) return;
      const dots = Array.from(
        containerRef.current.querySelectorAll<HTMLElement>("[data-dot]")
      );
      const tl = animateTypingDots(dots);
      return () => {
        tl?.kill();
      };
    },
    { scope: containerRef }
  );

  return (
    <div className="flex items-center gap-1 px-4 py-2">
      <div className="flex items-center gap-1 rounded-2xl bg-muted px-4 py-3">
        {[0, 1, 2].map((i) => (
          <span
            key={i}
            data-dot
            className="h-1.5 w-1.5 rounded-full bg-muted-foreground/50 inline-block"
          />
        ))}
      </div>
    </div>
  );
}
