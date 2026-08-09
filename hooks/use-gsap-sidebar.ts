"use client";

import { useRef } from "react";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";

export function useGSAPSidebar(open: boolean) {
  const sidebarRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      if (!sidebarRef.current) return;
      const prefersReduced = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
      ).matches;
      if (prefersReduced) {
        gsap.set(sidebarRef.current, { opacity: open ? 1 : 0, x: open ? 0 : -10 });
        return;
      }
      gsap.to(sidebarRef.current, {
        opacity: open ? 1 : 0,
        x: open ? 0 : -10,
        duration: 0.25,
        ease: "power2.inOut",
      });
    },
    { dependencies: [open], scope: sidebarRef }
  );

  return { sidebarRef };
}
