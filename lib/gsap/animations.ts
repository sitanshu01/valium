import gsap from "gsap";

const prefersReducedMotion =
  typeof window !== "undefined"
    ? window.matchMedia("(prefers-reduced-motion: reduce)").matches
    : false;

/**
 * Animate a new message element entrance: fade-in + slide up.
 */
export function animateMessageEntrance(
  el: HTMLElement | null,
  delay = 0
): void {
  if (!el || prefersReducedMotion) return;
  gsap.fromTo(
    el,
    { opacity: 0, y: 12 },
    { opacity: 1, y: 0, duration: 0.35, delay, ease: "power2.out" }
  );
}

/**
 * Staggered entrance for a list of message elements.
 */
export function animateMessagesStagger(els: HTMLElement[]): void {
  if (!els.length || prefersReducedMotion) return;
  gsap.fromTo(
    els,
    { opacity: 0, y: 12 },
    { opacity: 1, y: 0, duration: 0.35, stagger: 0.06, ease: "power2.out" }
  );
}

/**
 * Animate sidebar open/close — uses clip-path + opacity so layout isn't affected.
 * @param el The sidebar wrapper element
 * @param open Whether to animate to open or closed state
 */
export function animateSidebarToggle(
  el: HTMLElement | null,
  open: boolean
): void {
  if (!el) return;
  if (prefersReducedMotion) {
    gsap.set(el, { opacity: open ? 1 : 0 });
    return;
  }
  gsap.to(el, {
    opacity: open ? 1 : 0,
    x: open ? 0 : -20,
    duration: 0.25,
    ease: "power2.inOut",
  });
}

/**
 * Looping typing dots animation. Returns the timeline so the caller can kill it.
 */
export function animateTypingDots(
  dots: HTMLElement[]
): gsap.core.Timeline | null {
  if (!dots.length) return null;
  const tl = gsap.timeline({ repeat: -1 });
  dots.forEach((dot, i) => {
    tl.to(dot, { y: -4, duration: 0.25, ease: "power1.inOut" }, i * 0.12);
    tl.to(dot, { y: 0, duration: 0.25, ease: "power1.inOut" }, i * 0.12 + 0.25);
  });
  return tl;
}

/**
 * Empty-state entrance animation — runs once on mount.
 */
export function animateEmptyStateEntrance(el: HTMLElement | null): void {
  if (!el || prefersReducedMotion) return;
  const children = Array.from(el.children) as HTMLElement[];
  gsap.fromTo(
    children,
    { opacity: 0, y: 20 },
    { opacity: 1, y: 0, duration: 0.5, stagger: 0.1, ease: "power3.out", delay: 0.1 }
  );
}
