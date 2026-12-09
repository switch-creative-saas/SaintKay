"use client";
import { Fragment, useEffect, useRef } from "react";
import { useMotionPreferences } from "@/lib/use-motion-preferences";

const MAX_TILT = 28;      // degrees each letter can turn
const REACH = 520;        // px over which the tilt reaches its maximum

// Headline whose 3D letters each turn to face the cursor. On touch screens the
// letters sway gently instead; with reduced motion they stay still.
export function FollowText({ text, className = "" }: { text: string; className?: string }) {
  const root = useRef<HTMLSpanElement>(null);
  const { reducedMotion, finePointer, ready } = useMotionPreferences();

  useEffect(() => {
    const element = root.current;
    if (!element || !ready || reducedMotion) return;
    const letters = Array.from(element.querySelectorAll<HTMLSpanElement>("[data-letter]"));
    let frame = 0;
    let visible = true;
    const pointer = { x: -1, y: -1 };
    const current = letters.map(() => ({ x: 0, y: 0 }));

    const render = (time: number) => {
      frame = 0;
      if (!visible) return;
      let moving = false;
      letters.forEach((letter, index) => {
        let targetX = 0, targetY = 0;
        if (finePointer && pointer.x >= 0) {
          const box = letter.getBoundingClientRect();
          const dx = pointer.x - (box.left + box.width / 2);
          const dy = pointer.y - (box.top + box.height / 2);
          targetY = Math.max(-1, Math.min(1, dx / REACH)) * MAX_TILT;
          targetX = Math.max(-1, Math.min(1, -dy / REACH)) * MAX_TILT;
        } else if (!finePointer) {
          // Gentle wave for touch screens.
          targetY = Math.sin(time / 900 + index * 0.45) * 12;
          targetX = Math.cos(time / 1100 + index * 0.35) * 6;
        }
        const state = current[index];
        state.x += (targetX - state.x) * 0.12;
        state.y += (targetY - state.y) * 0.12;
        if (Math.abs(targetX - state.x) > 0.05 || Math.abs(targetY - state.y) > 0.05) moving = true;
        letter.style.transform = `rotateX(${state.x.toFixed(2)}deg) rotateY(${state.y.toFixed(2)}deg)`;
        // Shift the extrusion so the letter's "side" faces away from the cursor.
        letter.style.setProperty("--sx", (-state.y / MAX_TILT).toFixed(3));
        letter.style.setProperty("--sy", (state.x / MAX_TILT).toFixed(3));
      });
      if (moving || !finePointer) frame = requestAnimationFrame(render);
    };
    const schedule = () => { if (!frame) frame = requestAnimationFrame(render); };
    const onMove = (event: PointerEvent) => { if (event.pointerType !== "mouse") return; pointer.x = event.clientX; pointer.y = event.clientY; schedule(); };
    const onLeave = () => { pointer.x = -1; pointer.y = -1; schedule(); };
    const observer = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; if (visible) schedule(); });
    observer.observe(element);
    if (finePointer) {
      window.addEventListener("pointermove", onMove, { passive: true });
      document.documentElement.addEventListener("mouseleave", onLeave);
      window.addEventListener("scroll", schedule, { passive: true });
    }
    schedule();
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      window.removeEventListener("pointermove", onMove);
      document.documentElement.removeEventListener("mouseleave", onLeave);
      window.removeEventListener("scroll", schedule);
      letters.forEach((letter) => { letter.style.transform = ""; });
    };
  }, [ready, reducedMotion, finePointer]);

  const words = text.split(" ");
  return <span ref={root} className={"follow-text " + className}>
    <span className="sr-only">{text}</span>
    <span aria-hidden="true">{words.map((word, wordIndex) => <Fragment key={wordIndex}>
      <span className="inline-block whitespace-nowrap">{Array.from(word).map((character, index) => <span key={index} data-letter className="follow-letter">{character}</span>)}</span>
      {wordIndex < words.length - 1 && " "}
    </Fragment>)}</span>
  </span>;
}
