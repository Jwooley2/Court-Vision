"use client";

import { useEffect, useRef, type ReactNode } from "react";

/** Progressive enhancement: static content is always accessible without motion or JS. */
export default function HomeMotion({ children }: { children: ReactNode }) {
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const page = root.current;
    if (!page) return;
    const hero = page.querySelector<HTMLElement>("[data-hero]");
    if (!hero) return;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;
    let observer: IntersectionObserver | undefined;

    const update = () => {
      frame = 0;
      if (motion.matches) return;
      const bounds = hero.getBoundingClientRect();
      const displacement = Math.max(0, Math.min(76, -bounds.top * .16));
      page.style.setProperty("--cv-parallax", displacement + "px");
    };
    const scroll = () => {
      if (!frame && !motion.matches) frame = requestAnimationFrame(update);
    };
    const configure = () => {
      window.removeEventListener("scroll", scroll);
      window.removeEventListener("resize", scroll);
      cancelAnimationFrame(frame);
      frame = 0;
      observer?.disconnect();
      page.style.setProperty("--cv-parallax", "0px");
      if (motion.matches) return;
      window.addEventListener("scroll", scroll, { passive: true });
      window.addEventListener("resize", scroll, { passive: true });
      update();
      if ("IntersectionObserver" in window) {
        observer = new IntersectionObserver((entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add("cv-entered");
              observer?.unobserve(entry.target);
            }
          });
        }, { threshold: .12 });
        page.querySelectorAll("[data-reveal]:not(.cv-entered)").forEach((node) => observer?.observe(node));
      }
    };
    configure();
    motion.addEventListener?.("change", configure);
    return () => {
      cancelAnimationFrame(frame);
      observer?.disconnect();
      window.removeEventListener("scroll", scroll);
      window.removeEventListener("resize", scroll);
      motion.removeEventListener?.("change", configure);
    };
  }, []);

  return <div className="cv-home" ref={root}>{children}</div>;
}
