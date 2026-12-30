"use client";

import { useEffect } from "react";

// Keep native buttons in charge of focus, activation and scrolling. This
// supplies a pressed visual state on touch engines that don't hold :active.
const scope = ".site-main :is(.players-page, [aria-labelledby='rankings-title'], [aria-labelledby='compare-title'], [aria-labelledby='five-title'])[aria-labelledby] button";

export default function MechanicalButtonFeedback() {
  useEffect(() => {
    let pressed: HTMLButtonElement | null = null;
    let pointerId: number | null = null;
    function clear() {
      pressed?.removeAttribute("data-cv-pressing");
      pressed = null;
      pointerId = null;
    }
    function down(event: PointerEvent) {
      if (!event.isPrimary || event.button !== 0 || !(event.target instanceof Element)) return;
      const button = event.target.closest<HTMLButtonElement>(scope);
      if (!button || button.disabled) return;
      clear();
      pressed = button;
      pointerId = event.pointerId;
      button.setAttribute("data-cv-pressing", "true");
    }
    function release(event: PointerEvent) {
      if (event.pointerId === pointerId) clear();
    }
    function leave(event: PointerEvent) {
      if (event.pointerId !== pointerId || event.pointerType !== "mouse" || !pressed) return;
      // Pointer transitions among a button's children are still on its face.
      if (event.relatedTarget instanceof Node && pressed.contains(event.relatedTarget)) return;
      if (event.target instanceof Node && pressed.contains(event.target)) clear();
    }
    document.addEventListener("pointerdown", down, true);
    document.addEventListener("pointerup", release, true);
    document.addEventListener("pointercancel", release, true);
    document.addEventListener("pointerout", leave, true);
    window.addEventListener("blur", clear);
    return () => {
      clear();
      document.removeEventListener("pointerdown", down, true);
      document.removeEventListener("pointerup", release, true);
      document.removeEventListener("pointercancel", release, true);
      document.removeEventListener("pointerout", leave, true);
      window.removeEventListener("blur", clear);
    };
  }, []);
  return null;
}
