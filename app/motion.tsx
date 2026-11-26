"use client";

import { useRef } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(useGSAP);

export const prefersReducedMotion = () =>
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Returns `d`, or 0 when the user prefers reduced motion. */
export const dur = (d: number) => (prefersReducedMotion() ? 0 : d);

/** Button that drifts gently toward the cursor (fine pointers only). */
export function Magnetic({ children, strength = 0.3, className = "" }: { children: React.ReactNode; strength?: number; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  useGSAP(() => {
    const el = ref.current;
    if (!el || prefersReducedMotion() || !window.matchMedia("(hover: hover)").matches) return;
    const xTo = gsap.quickTo(el, "x", { duration: 0.5, ease: "power3.out" });
    const yTo = gsap.quickTo(el, "y", { duration: 0.5, ease: "power3.out" });
    const move = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      xTo((e.clientX - (r.left + r.width / 2)) * strength);
      yTo((e.clientY - (r.top + r.height / 2)) * strength);
    };
    const leave = () => { xTo(0); yTo(0); };
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerleave", leave);
    return () => { el.removeEventListener("pointermove", move); el.removeEventListener("pointerleave", leave); };
  }, { scope: ref });
  return <span ref={ref} className={`inline-block will-change-transform ${className}`}>{children}</span>;
}

/** Soft drifting gradient orbs behind the app. */
export function AmbientBackground() {
  const ref = useRef<HTMLDivElement>(null);
  useGSAP(() => {
    if (prefersReducedMotion()) return;
    gsap.utils.toArray<HTMLElement>("[data-orb]").forEach(orb => {
      gsap.to(orb, {
        x: "random(-140, 140)", y: "random(-90, 90)", scale: "random(0.85, 1.2)",
        duration: "random(9, 15)", ease: "sine.inOut", repeat: -1, yoyo: true, repeatRefresh: true,
      });
    });
  }, { scope: ref });
  return (
    <div ref={ref} aria-hidden className="grain pointer-events-none fixed inset-0 -z-10 overflow-hidden">
      <div data-orb className="absolute -left-40 -top-40 h-[520px] w-[520px] rounded-full bg-indigo-300/40 blur-[110px]" />
      <div data-orb className="absolute right-[-10%] top-[10%] h-[460px] w-[460px] rounded-full bg-violet-300/35 blur-[120px]" />
      <div data-orb className="absolute bottom-[-20%] left-[30%] h-[520px] w-[520px] rounded-full bg-sky-200/40 blur-[120px]" />
    </div>
  );
}

/** Splits text into words that can rise out of a mask. */
export function SplitWords({ text, className = "" }: { text: string; className?: string }) {
  return <>{text.split(" ").map((w, i) => (
    <span key={i} className="inline-block overflow-hidden pb-[0.12em] align-bottom">
      <span data-word className={`inline-block ${className}`}>{w}&nbsp;</span>
    </span>
  ))}</>;
}
