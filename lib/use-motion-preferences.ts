"use client";
import { useEffect, useState } from "react";

// Reports whether the visitor asked for reduced motion and whether they have a
// precise pointer that can hover (a mouse or trackpad, not a touch screen).
export function useMotionPreferences() {
  const [prefs, setPrefs] = useState({ reducedMotion: true, finePointer: false, ready: false });
  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    const fine = window.matchMedia("(hover: hover) and (pointer: fine)");
    const update = () => setPrefs({ reducedMotion: reduced.matches, finePointer: fine.matches, ready: true });
    update();
    reduced.addEventListener("change", update);
    fine.addEventListener("change", update);
    return () => { reduced.removeEventListener("change", update); fine.removeEventListener("change", update); };
  }, []);
  return prefs;
}
