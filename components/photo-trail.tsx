"use client";
import { ReactNode, useEffect, useMemo, useRef } from "react";
import { getPeople, Person } from "@/lib/data";
import { useLiveData } from "@/lib/use-live-data";
import { useMotionPreferences } from "@/lib/use-motion-preferences";

// Shown until the roster has enough real photos.
const fallbackPhotos = ["basketball", "football", "boxing", "tennis", "sprint", "cricket", "swimming", "karate", "cycling"].map((name) => `/images/trail/${name}.webp`);
const MIN_ROSTER_PHOTOS = 6;
const DROP_DISTANCE = 95;   // px the cursor travels between photos
const MAX_ON_SCREEN = 9;

// Moving the cursor across this section drops a trail of athlete photos that
// fade away behind it. Touch screens get one short automatic wave when the
// section first appears, then a photo per tap; with reduced motion nothing animates.
export function PhotoTrail({ children, className = "" }: { children: ReactNode; className?: string }) {
  const section = useRef<HTMLDivElement>(null);
  const layer = useRef<HTMLDivElement>(null);
  const { reducedMotion, finePointer, ready } = useMotionPreferences();
  const { value: people } = useLiveData(() => getPeople(), [] as Person[], ["people"]);
  const photos = useMemo(() => {
    const roster = people.flatMap((person) => [person.photoUrl, ...(person.galleryPhotos || [])]).filter((url): url is string => !!url);
    return roster.length >= MIN_ROSTER_PHOTOS ? roster : fallbackPhotos;
  }, [people]);

  useEffect(() => {
    const host = section.current, stage = layer.current;
    if (!host || !stage || !ready || reducedMotion) return;
    photos.forEach((src) => { const image = new Image(); image.src = src; });
    let next = 0;
    let last: { x: number; y: number } | null = null;

    const drop = (x: number, y: number) => {
      const wrapper = document.createElement("div");
      const size = host.clientWidth < 640 ? 120 : 170;
      const tilt = (Math.random() * 16 - 8).toFixed(1);
      wrapper.className = "photo-trail-item";
      wrapper.style.cssText = `left:${x - size / 2}px;top:${y - size * 0.65}px;width:${size}px;--tilt:${tilt}deg`;
      const image = document.createElement("img");
      image.src = photos[next++ % photos.length];
      image.alt = "";
      image.decoding = "async";
      wrapper.appendChild(image);
      stage.appendChild(wrapper);
      while (stage.childElementCount > MAX_ON_SCREEN) stage.firstElementChild?.remove();
      const animation = wrapper.animate([
        { opacity: 0, transform: `rotate(${tilt}deg) scale(0.55)` },
        { opacity: 1, transform: `rotate(${tilt}deg) scale(1)`, offset: 0.18 },
        { opacity: 1, transform: `rotate(${tilt}deg) scale(1)`, offset: 0.62 },
        { opacity: 0, transform: `rotate(${tilt}deg) translateY(36px) scale(0.86)` },
      ], { duration: 1500, easing: "cubic-bezier(0.22, 1, 0.36, 1)", fill: "forwards" });
      animation.onfinish = () => wrapper.remove();
    };

    if (finePointer) {
      const onMove = (event: PointerEvent) => {
        if (event.pointerType !== "mouse") return;
        const box = host.getBoundingClientRect();
        const point = { x: event.clientX - box.left, y: event.clientY - box.top };
        if (!last || Math.hypot(point.x - last.x, point.y - last.y) >= DROP_DISTANCE) { drop(point.x, point.y); last = point; }
      };
      const onLeave = () => { last = null; };
      host.addEventListener("pointermove", onMove);
      host.addEventListener("pointerleave", onLeave);
      return () => { host.removeEventListener("pointermove", onMove); host.removeEventListener("pointerleave", onLeave); stage.replaceChildren(); };
    }

    // Touch screens: one short wave of photos the first time the section comes
    // into view (so it never keeps covering text), then a photo wherever it's tapped.
    const PASS = 7;
    let timer: ReturnType<typeof setInterval> | undefined;
    let step = 0;
    const play = () => {
      if (timer || step >= PASS) return;
      timer = setInterval(() => {
        const width = host.clientWidth, height = host.clientHeight;
        const progress = step / (PASS - 1);
        drop(width * (0.12 + progress * 0.76), height * (0.5 + Math.sin(progress * Math.PI * 2) * 0.25));
        if (++step >= PASS) stop();
      }, 380);
    };
    const stop = () => { clearInterval(timer); timer = undefined; };
    const observer = new IntersectionObserver(([entry]) => (entry.isIntersecting ? play() : stop()), { threshold: 0.5 });
    observer.observe(host);
    const onTap = (event: PointerEvent) => {
      if (event.pointerType === "mouse") return;
      const box = host.getBoundingClientRect();
      drop(event.clientX - box.left, event.clientY - box.top);
    };
    host.addEventListener("pointerup", onTap);
    return () => { stop(); observer.disconnect(); host.removeEventListener("pointerup", onTap); stage.replaceChildren(); };
  }, [ready, reducedMotion, finePointer, photos]);

  return <div ref={section} className={"relative isolate overflow-hidden " + className}>
    <div ref={layer} aria-hidden="true" className="pointer-events-none absolute inset-0 z-20" />
    {children}
  </div>;
}
