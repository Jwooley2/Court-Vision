"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { playCourtSound } from "../../lib/court-sounds";

const MOTION_EVENT = "court-vision:home-motion";

export function HomeMotionToggle() {
  const [enabled, setEnabled] = useState(false);
  return (
    <button className="cv-motion-toggle" type="button" aria-pressed={enabled}
      onClick={() => {
        const next = !enabled;
        setEnabled(next);
        window.dispatchEvent(new CustomEvent(MOTION_EVENT, { detail: next }));
      }}>
      <span aria-hidden="true">◉</span> {enabled ? "Disable page motion" : "Enable page motion"}
    </button>
  );
}

/** Scroll-linked enhancement; no content is hidden by default or made inaccessible. */
export default function HomeMotion({ children }: { children: ReactNode }) {
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const page = root.current;
    if (!page) return;
    const hero = page.querySelector<HTMLElement>("[data-hero]");
    const featureArea = page.querySelector<HTMLElement>(".cv-features");
    const sections = Array.from(page.querySelectorAll<HTMLElement>(".cv-feature"));
    if (!hero || !featureArea || sections.length < 2) return;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let override = false;
    let frame = 0;
    let observer: IntersectionObserver | undefined;
    let lastActive = -1;
    let priorGuide: number | null = null;
    let scrolled = false;
    const allowed = () => !motion.matches || override;

    const update = () => {
      frame = 0;
      if (!allowed()) return;
      const heroBounds = hero.getBoundingClientRect();
      const displacement = Math.max(0, Math.min(108, -heroBounds.top * .22));
      page.style.setProperty("--cv-parallax", displacement + "px");

      // Each feature has a landing point at its vertical center. Scrolling
      // interpolates between these points while the ball arcs, spins and lands.
      const areaBounds = featureArea.getBoundingClientRect();
      const anchors = sections.map((section) => {
        const r = section.getBoundingClientRect();
        return r.top - areaBounds.top + r.height * .50;
      });
      const first = anchors[0], last = anchors[anchors.length - 1];
      const rawGuide = window.innerHeight * .56 - areaBounds.top;
      const guide = Math.max(first, Math.min(last, rawGuide));
      // A landing is a crossing of an actual feature anchor, not each scroll event.
      if (scrolled && priorGuide !== null && anchors.some(anchor =>
        (priorGuide! < anchor && rawGuide >= anchor) || (priorGuide! > anchor && rawGuide <= anchor)
      )) playCourtSound("bounce");
      priorGuide = rawGuide;
      scrolled = false;
      let interval = 0;
      while (interval < anchors.length - 2 && guide > anchors[interval + 1]) interval++;
      const a = anchors[interval], b = anchors[interval + 1];
      const t = Math.max(0, Math.min(1, (guide - a) / Math.max(1, b - a)));
      // Arc upward against gravity in each leg, with a small lateral hop and rotation.
      const hop = Math.sin(Math.PI * t);
      const mobile = window.innerWidth <= 720;
      const y = a + (b - a) * t - hop * (mobile ? 27 : 68);
      const x = hop * (mobile ? -7 : interval % 2 === 0 ? -25 : 25);
      const squash = 1 - .16 * Math.pow(Math.abs(Math.cos(Math.PI * t)), 14);
      const active = t < .5 ? interval : interval + 1;
      featureArea.style.setProperty("--cv-ball-y", y + "px");
      featureArea.style.setProperty("--cv-ball-x", x + "px");
      featureArea.style.setProperty("--cv-ball-roll", ((guide - first) * .83) + "deg");
      featureArea.style.setProperty("--cv-ball-squash", String(squash));
      featureArea.style.setProperty("--cv-track-top", first + "px");
      featureArea.style.setProperty("--cv-track-height", Math.max(0, last - first) + "px");
      if (active !== lastActive) {
        if (lastActive >= 0) sections[lastActive]?.removeAttribute("data-ball-active");
        sections[active]?.setAttribute("data-ball-active", "true");
        lastActive = active;
      }
    };
    const resize = () => { if (!frame && allowed()) frame = requestAnimationFrame(update); };
    const scroll = () => { scrolled = true; resize(); };
    const configure = () => {
      window.removeEventListener("scroll", scroll);
      window.removeEventListener("resize", resize);
      cancelAnimationFrame(frame);
      frame = 0;
      priorGuide = null;
      scrolled = false;
      observer?.disconnect();
      page.style.setProperty("--cv-parallax", "0px");
      page.dataset.motionOptIn = String(override);
      page.dataset.motionEnabled = String(allowed());
      if (!allowed()) {
        sections.forEach(section => section.removeAttribute("data-ball-active"));
        lastActive = -1;
        return;
      }
      window.addEventListener("scroll", scroll, { passive: true });
      window.addEventListener("resize", resize, { passive: true });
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
    const handleOptIn = (event: Event) => {
      override = (event as CustomEvent<boolean>).detail === true;
      configure();
    };
    configure();
    motion.addEventListener?.("change", configure);
    window.addEventListener(MOTION_EVENT, handleOptIn);
    return () => {
      cancelAnimationFrame(frame);
      observer?.disconnect();
      window.removeEventListener("scroll", scroll);
      window.removeEventListener("resize", resize);
      motion.removeEventListener?.("change", configure);
      window.removeEventListener(MOTION_EVENT, handleOptIn);
    };
  }, []);

  return <div className="cv-home" ref={root}>{children}</div>;
}
