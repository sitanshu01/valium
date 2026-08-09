"use client";

import { useRef, useCallback } from "react";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { animateMessageEntrance } from "@/lib/gsap/animations";

export function useGSAPMessage() {
  const containerRef = useRef<HTMLDivElement>(null);

  const animateNewMessage = useCallback((el: HTMLElement | null) => {
    animateMessageEntrance(el);
  }, []);

  useGSAP(
    () => {
      if (!containerRef.current) return;
      const messages = containerRef.current.querySelectorAll<HTMLElement>(
        "[data-message]"
      );
      if (messages.length === 0) return;
    },
    { scope: containerRef }
  );

  return { containerRef, animateNewMessage };
}
