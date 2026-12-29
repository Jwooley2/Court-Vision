"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { playCourtSound } from "../../lib/court-sounds";
import { ballPose, contactSquash, crossedLanding, dampedStep } from "../../lib/home-ball-motion";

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
    const route = featureArea?.querySelector<HTMLElement>(".cv-ball-route");
    const sections = Array.from(page.querySelectorAll<HTMLElement>(".cv-feature"));
    if (!hero || !featureArea || !route || sections.length < 2) return;

    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let override = false;
    let frame = 0;
    let revealObserver: IntersectionObserver | undefined;
    let layoutObserver: ResizeObserver | undefined;
    let lastActive = -1;
    let anchors: number[] = [];
    let areaTop = 0, heroTop = 0, viewport = 0;
    let mobile = false;
    let current = 0, target = 0, rawTarget = 0;
    let parallax = 0, parallaxTarget = 0;
    let lastFrame = 0;
    let contactAt = -Infinity;
    const allowed = () => !motion.matches || override;
    const ballLayer = route;
    const heroLayer = hero;
    const area = featureArea;

    function targets() {
      const y = window.scrollY;
      rawTarget = viewport * .56 - areaTop + y;
      target = Math.max(anchors[0], Math.min(anchors[anchors.length - 1], rawTarget));
      parallaxTarget = Math.max(0, Math.min(108, (y - heroTop) * .22));
    }

    function paint(now: number) {
      if (anchors.length < 2) return;
      const pose = ballPose(anchors, current, mobile);
      const squash = contactSquash(now - contactAt);
      // Scope changing properties to the composited ball layer, not the entire page subtree.
      ballLayer.style.setProperty("--cv-ball-y", pose.y + "px");
      ballLayer.style.setProperty("--cv-ball-x", pose.x + "px");
      ballLayer.style.setProperty("--cv-ball-roll", pose.roll + "deg");
      ballLayer.style.setProperty("--cv-ball-squash", String(squash));
      ballLayer.style.setProperty("--cv-ball-stretch", String(1 + (1 - squash) * .45));
      ballLayer.style.setProperty("--cv-ball-arc", String(pose.arc));
      heroLayer.style.setProperty("--cv-parallax", parallax + "px");
      if (pose.active !== lastActive) {
        if (lastActive >= 0) sections[lastActive]?.removeAttribute("data-ball-active");
        sections[pose.active]?.setAttribute("data-ball-active", "true");
        lastActive = pose.active;
      }
    }

    function land(anchor: number, now: number) {
      const screen = areaTop + anchor - window.scrollY;
      if (screen >= 0 && screen <= viewport) {
        contactAt = now;
        playCourtSound("bounce");
      }
    }

    function tick(now: number) {
      frame = 0;
      if (!allowed()) return;
      const dt = lastFrame ? now - lastFrame : 16;
      lastFrame = now;
      const previous = current;
      current = dampedStep(current, target, dt);
      parallax = dampedStep(parallax, parallaxTarget, dt, 120);
      const landing = crossedLanding(anchors, previous, current);
      if (landing !== undefined) {
        // A cue belongs to the rendered landing, not the raw scroll event. Fast jumps
        // across off-screen features do not create a pile of delayed sounds.
        land(landing, now);
      }
      paint(now);
      if (Math.abs(current - target) > .01 || Math.abs(parallax - parallaxTarget) > .01 || now - contactAt < 150) {
        frame = requestAnimationFrame(tick);
      } else {
        lastFrame = 0;
      }
    }

    function measure() {
      if (!allowed()) return;
      // Measure only on layout changes. offsetTop is untransformed, so entrance
      // reveals cannot shift the ball's landing point while it moves.
      areaTop = area.getBoundingClientRect().top + window.scrollY;
      heroTop = heroLayer.getBoundingClientRect().top + window.scrollY;
      viewport = window.innerHeight;
      mobile = window.innerWidth <= 720;
      anchors = sections.map(section => section.offsetTop + section.offsetHeight * .5);
      ballLayer.style.setProperty("--cv-track-top", anchors[0] + "px");
      ballLayer.style.setProperty("--cv-track-height", (anchors[anchors.length - 1] - anchors[0]) + "px");
      targets();
      cancelAnimationFrame(frame);
      frame = 0;
      lastFrame = 0;
      current = target;
      parallax = parallaxTarget;
      contactAt = -Infinity;
      paint(performance.now());
    }

    function scroll() {
      if (!allowed()) return;
      const previousRaw = rawTarget;
      targets();
      // At the entrance the ball is already waiting at the first feature. Its
      // first contact cues when that landing actually enters the scroll guide.
      if (previousRaw < anchors[0] && rawTarget >= anchors[0] && current <= anchors[0] + .25) {
        land(anchors[0], performance.now());
      }
      if (!frame) frame = requestAnimationFrame(tick);
    }

    function cleanupMotion() {
      window.removeEventListener("scroll", scroll);
      window.removeEventListener("resize", measure);
      cancelAnimationFrame(frame);
      frame = 0;
      revealObserver?.disconnect();
      layoutObserver?.disconnect();
    }

    const configure = () => {
      cleanupMotion();
      heroLayer.style.setProperty("--cv-parallax", "0px");
      page.dataset.motionOptIn = String(override);
      page.dataset.motionEnabled = String(allowed());
      if (!allowed()) {
        sections.forEach(section => section.removeAttribute("data-ball-active"));
        lastActive = -1;
        return;
      }
      measure();
      window.addEventListener("scroll", scroll, { passive: true });
      window.addEventListener("resize", measure, { passive: true });
      if ("ResizeObserver" in window) {
        layoutObserver = new ResizeObserver(measure);
        layoutObserver.observe(heroLayer);
        layoutObserver.observe(area);
        sections.forEach(section => layoutObserver?.observe(section));
      }
      if ("IntersectionObserver" in window) {
        revealObserver = new IntersectionObserver((entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add("cv-entered");
              revealObserver?.unobserve(entry.target);
            }
          });
        }, { threshold: .12 });
        page.querySelectorAll("[data-reveal]:not(.cv-entered)").forEach(node => revealObserver?.observe(node));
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
      cleanupMotion();
      motion.removeEventListener?.("change", configure);
      window.removeEventListener(MOTION_EVENT, handleOptIn);
    };
  }, []);

  return <div className="cv-home" ref={root}>{children}</div>;
}
