"use client";

import { useRef, useState } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { SplitWords, dur, prefersReducedMotion } from "./motion";
import type { DocMode } from "./cv";

type Step = "type" | "cv-style";

/* ---------- Mini document illustrations ---------- */
const Line = ({ w, strong = false }: { w: string; strong?: boolean }) =>
  <span className={`block h-[5px] rounded-full ${strong ? "bg-slate-300" : "bg-slate-200"}`} style={{ width: w }} />;

function MiniPaper({ photo = false, dense = false, ats = false, stacked = false }: { photo?: boolean; dense?: boolean; ats?: boolean; stacked?: boolean }) {
  return (
    <div className="relative mx-auto h-[150px] w-[118px]">
      {stacked && <div className="absolute inset-0 translate-x-3 -translate-y-2 rotate-[4deg] rounded-md bg-white/70 shadow-sm ring-1 ring-slate-900/5" />}
      <div className="absolute inset-0 overflow-hidden rounded-md bg-white p-3 shadow-[0_12px_30px_-12px_rgba(30,27,75,0.35)] ring-1 ring-slate-900/5">
        <div className="flex items-start justify-between gap-2">
          <div className="flex-1 space-y-1.5 pt-0.5">
            <span className="block h-[7px] w-[70%] rounded-full bg-slate-800" />
            <span className="block h-[5px] w-[50%] rounded-full bg-indigo-400" />
          </div>
          {photo && <span className="grid h-[30px] w-[24px] place-items-end overflow-hidden rounded-[3px] bg-gradient-to-b from-indigo-100 to-violet-200"><span className="mb-[-6px] h-[18px] w-[18px] rounded-full bg-violet-300" /></span>}
        </div>
        <div className="mt-3 space-y-1.5">
          <Line w="38%" strong /><Line w="100%" /><Line w="92%" />
          <span className="block h-1" />
          <Line w="44%" strong /><Line w="96%" /><Line w="88%" />{dense && <><Line w="94%" /><Line w="80%" /></>}
          <span className="block h-1" />
          <Line w="30%" strong /><Line w="90%" />{dense && <Line w="70%" />}
        </div>
      </div>
      {ats && <span className="absolute -right-3 -top-2 rounded-full bg-emerald-500 px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider text-white shadow-md shadow-emerald-500/30">ATS ✓</span>}
    </div>
  );
}

/* ---------- Choice card with 3D tilt ---------- */
function ChoiceCard({ title, tag, description, points, art, onClick, featured = false }: {
  title: string; tag: string; description: string; points: string[]; art: React.ReactNode; onClick: (e: React.MouseEvent<HTMLButtonElement>) => void; featured?: boolean;
}) {
  const card = useRef<HTMLButtonElement>(null);
  const glow = useRef<HTMLSpanElement>(null);
  useGSAP(() => {
    const el = card.current;
    if (!el || prefersReducedMotion() || !window.matchMedia("(hover: hover)").matches) return;
    gsap.set(el, { transformPerspective: 1000 });
    const rx = gsap.quickTo(el, "rotationX", { duration: 0.6, ease: "power3.out" });
    const ry = gsap.quickTo(el, "rotationY", { duration: 0.6, ease: "power3.out" });
    const gx = gsap.quickTo(glow.current, "x", { duration: 0.4, ease: "power3.out" });
    const gy = gsap.quickTo(glow.current, "y", { duration: 0.4, ease: "power3.out" });
    const move = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
      ry((px - 0.5) * 10); rx((0.5 - py) * 8);
      gx(e.clientX - r.left); gy(e.clientY - r.top);
    };
    const enter = () => gsap.to(glow.current, { autoAlpha: 1, duration: 0.3 });
    const leave = () => { rx(0); ry(0); gsap.to(glow.current, { autoAlpha: 0, duration: 0.4 }); };
    el.addEventListener("pointermove", move); el.addEventListener("pointerenter", enter); el.addEventListener("pointerleave", leave);
    return () => { el.removeEventListener("pointermove", move); el.removeEventListener("pointerenter", enter); el.removeEventListener("pointerleave", leave); };
  }, { scope: card });

  return (
    <div data-choice data-intro="card" className="h-full">
      <button ref={card} onClick={onClick} className={`group relative flex h-full w-full flex-col overflow-hidden rounded-3xl border bg-white/80 p-6 text-left shadow-[0_20px_60px_-24px_rgba(15,23,42,0.25)] backdrop-blur-xl transition-[border-color,box-shadow] duration-300 will-change-transform hover:shadow-[0_30px_80px_-24px_rgba(79,70,229,0.35)] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-indigo-500/20 sm:p-7 ${featured ? "border-indigo-200" : "border-white/80 hover:border-indigo-200"}`}>
        <span ref={glow} aria-hidden className="pointer-events-none absolute left-0 top-0 h-64 w-64 -translate-x-1/2 -translate-y-1/2 rounded-full bg-indigo-400/15 opacity-0 blur-3xl" />
        <div className="relative mb-6 grid h-[190px] place-items-center rounded-2xl bg-gradient-to-br from-slate-50 to-indigo-50/70 ring-1 ring-slate-900/[0.03] transition-transform duration-500 group-hover:scale-[1.02]">{art}</div>
        <span className="relative mb-2 inline-flex w-fit items-center gap-1.5 rounded-full bg-indigo-50 px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.14em] text-indigo-600">{tag}</span>
        <h3 className="relative text-2xl font-extrabold tracking-tight">{title}</h3>
        <p className="relative mt-2 text-sm leading-relaxed text-slate-500">{description}</p>
        <ul className="relative mt-4 space-y-2 text-[13px] text-slate-600">
          {points.map(p => <li key={p} className="flex gap-2"><span className="mt-[3px] grid h-3.5 w-3.5 shrink-0 place-items-center rounded-full bg-emerald-100 text-[8px] font-black text-emerald-600">✓</span>{p}</li>)}
        </ul>
        <span className="relative mt-auto flex items-center justify-between pt-6 text-sm font-semibold text-slate-900">
          <span>Continue</span>
          <span className="grid h-9 w-9 place-items-center rounded-full bg-slate-900 text-white transition-all duration-300 group-hover:translate-x-1 group-hover:bg-indigo-600">→</span>
        </span>
      </button>
    </div>
  );
}

export function Chooser({ onSelect }: { onSelect: (mode: DocMode) => void }) {
  const [step, setStep] = useState<Step>("type");
  const root = useRef<HTMLDivElement>(null);
  const busy = useRef(false);

  /* Enter animation — runs on mount and every time the step changes */
  useGSAP(() => {
    busy.current = false;
    const d = dur(1);
    const tl = gsap.timeline({ defaults: { ease: "power3.out" } });
    tl.set("[data-intro]", { autoAlpha: 1 })
      .fromTo("[data-intro='logo']", { y: -16, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.6 * d })
      .fromTo("[data-intro='eyebrow']", { y: 12, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.5 * d }, "<0.1")
      .fromTo("[data-word]", { yPercent: 115, rotate: 4 }, { yPercent: 0, rotate: 0, duration: 1 * d, stagger: 0.06 * d, ease: "expo.out" }, "<0.05")
      .fromTo("[data-intro='sub']", { y: 12, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.6 * d }, "-=0.75")
      .fromTo("[data-choice]", { y: 60, autoAlpha: 0, rotateX: 12, transformPerspective: 1200, transformOrigin: "50% 0%" }, { y: 0, autoAlpha: 1, rotateX: 0, duration: 1.1 * d, stagger: 0.12 * d, ease: "expo.out", clearProps: "transform" }, "-=0.6")
      .fromTo("[data-intro='foot']", { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.6 * d }, "-=0.6");
  }, { scope: root, dependencies: [step] });

  /** Animate current content out, then run `next`. */
  const leave = (next: () => void, chosen?: EventTarget) => {
    if (busy.current) return;
    busy.current = true;
    const d = dur(1);
    const chosenCard = (chosen as HTMLElement | undefined)?.closest("[data-choice]");
    const others = gsap.utils.toArray<HTMLElement>("[data-choice]", root.current).filter(c => c !== chosenCard);
    const tl = gsap.timeline({ onComplete: next, defaults: { ease: "power3.in" } });
    tl.to("[data-word]", { yPercent: -110, duration: 0.45 * d, stagger: 0.02 * d }, 0)
      .to(["[data-intro='eyebrow']", "[data-intro='sub']", "[data-intro='foot']"], { y: -10, autoAlpha: 0, duration: 0.35 * d }, 0)
      .to(others, { y: 30, autoAlpha: 0, scale: 0.96, duration: 0.4 * d, stagger: 0.05 * d }, 0);
    if (chosenCard) tl.to(chosenCard, { scale: 1.03, duration: 0.25 * d, ease: "power2.out" }, 0).to(chosenCard, { y: -24, autoAlpha: 0, duration: 0.35 * d }, 0.22 * d);
  };

  const isType = step === "type";

  return (
    <div ref={root} className="mx-auto flex min-h-screen max-w-5xl flex-col px-5 pb-10 pt-6 sm:px-6">
      <header data-intro="logo" className="flex items-center justify-between">
        <span className="flex items-center gap-2.5 font-extrabold tracking-tight">
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 font-display text-xl italic text-white shadow-lg shadow-indigo-500/30">R</span>
          <span className="text-[17px]">Resume<span className="text-indigo-600">Craft</span></span>
        </span>
        <span className="rounded-full border border-white/80 bg-white/70 px-3 py-1 text-[11px] font-semibold tabular-nums text-slate-500 backdrop-blur">Step {isType ? 1 : 2} of 2</span>
      </header>

      <div className="mt-14 text-center sm:mt-20">
        {!isType && <button data-intro="eyebrow" onClick={() => leave(() => setStep("type"))} className="group mb-4 inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-slate-900"><span className="transition-transform duration-300 group-hover:-translate-x-1">←</span> Back</button>}
        {isType && <p data-intro="eyebrow" className="mb-4 inline-flex items-center gap-2 rounded-full border border-indigo-100 bg-white/70 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.2em] text-indigo-600 backdrop-blur"><span className="h-1.5 w-1.5 rounded-full bg-indigo-500" />Let&apos;s get started</p>}
        <h1 key={step} data-intro="title" className="text-4xl font-extrabold tracking-[-0.03em] sm:text-5xl lg:text-6xl">
          {isType
            ? <><SplitWords text="What would you like" /><br className="hidden sm:block" /><SplitWords text="to" /><SplitWords text="create?" className="bg-gradient-to-r from-indigo-600 via-violet-600 to-fuchsia-500 bg-clip-text pr-1 font-display font-normal italic tracking-normal text-transparent" /></>
            : <><SplitWords text="Choose your" /><SplitWords text="CV style." className="bg-gradient-to-r from-indigo-600 via-violet-600 to-fuchsia-500 bg-clip-text pr-1 font-display font-normal italic tracking-normal text-transparent" /></>}
        </h1>
        <p data-intro="sub" className="mx-auto mt-4 max-w-lg text-[15px] leading-relaxed text-slate-500">
          {isType
            ? "Pick the document that fits your application. You can switch formats anytime — your details carry over."
            : "Some employers expect a photo; online application systems usually don't. Pick what suits where you're applying."}
        </p>
      </div>

      <div key={`cards-${step}`} className="mx-auto mt-12 grid w-full max-w-4xl gap-6 md:grid-cols-2">
        {isType ? <>
          <ChoiceCard
            tag="1–2 pages" title="Make a Resume"
            description="A concise, targeted summary of your strongest experience — ideal for most private-sector jobs."
            points={["Short, focused, achievement-led", "Common in the US, Canada & startups", "Clean layout that parses well"]}
            art={<MiniPaper />}
            onClick={e => leave(() => onSelect("resume"), e.currentTarget)}
          />
          <ChoiceCard
            featured tag="ATS-optimised" title="Make a CV"
            description="A complete record of your career, education and achievements — choose a traditional or ATS-optimised style next."
            points={["Full career & education history", "Common in UK, EU, Asia & academia", "Traditional (photo) or ATS format"]}
            art={<MiniPaper dense stacked ats />}
            onClick={e => leave(() => setStep("cv-style"), e.currentTarget)}
          />
        </> : <>
          <ChoiceCard
            tag="With photo" title="Traditional CV"
            description="A classic CV with a professional headshot and personal details, as expected by many employers in Europe, the Middle East and Asia."
            points={["Professional photo in the header", "Date of birth & nationality (optional)", "Best for emailed or printed applications"]}
            art={<MiniPaper photo dense />}
            onClick={e => leave(() => onSelect("cv-traditional"), e.currentTarget)}
          />
          <ChoiceCard
            featured tag="No photo · ATS-ready" title="ATS-optimised CV"
            description="A plain, single-column CV built so applicant-tracking systems read every line correctly."
            points={["No photo or graphics to confuse parsers", "Standard headings & simple formatting", "Best for online job portals"]}
            art={<MiniPaper dense ats />}
            onClick={e => leave(() => onSelect("cv-ats"), e.currentTarget)}
          />
        </>}
      </div>

      <p data-intro="foot" className="mt-auto pt-12 text-center text-xs text-slate-400">Your information stays in this browser unless you choose to share it.</p>
    </div>
  );
}
