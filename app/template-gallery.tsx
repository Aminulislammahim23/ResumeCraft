"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import gsap from "gsap";
import { Flip } from "gsap/Flip";
import { useGSAP } from "@gsap/react";
import { dur } from "./motion";
import type { CV } from "./cv";
import { ResumeDoc, categories, paletteById, palettes, resumeTemplates, type Category } from "./templates";

gsap.registerPlugin(Flip, useGSAP);

const PAGE_W = 850, PAGE_H = 1100;

/* ---------- Colour swatches ---------- */
export function PaletteSwatches({ value, onChange, defaultId }: { value: string | null; onChange: (id: string | null) => void; defaultId: string }) {
  const pop = (el: HTMLElement) => gsap.fromTo(el, { scale: 0.75 }, { scale: 1, duration: dur(0.6), ease: "back.out(3)" });
  const def = paletteById(defaultId);
  return (
    <div className="flex flex-wrap items-center gap-1.5">
      <button title={`Template default (${def.name})`} onClick={e => { onChange(null); pop(e.currentTarget); }}
        className={`flex h-7 items-center gap-1.5 rounded-full pl-1 pr-2.5 text-[11px] font-semibold ring-1 transition ${value === null ? "bg-slate-900 text-white ring-slate-900" : "bg-white text-slate-600 ring-slate-200 hover:ring-slate-300"}`}>
        <span className="h-5 w-5 rounded-full ring-2 ring-white/70" style={{ background: `linear-gradient(135deg, ${def.primary} 50%, ${def.accent} 50%)` }} />Auto
      </button>
      {palettes.map(p => (
        <button key={p.id} title={p.name} aria-label={`${p.name} colours`} onClick={e => { onChange(p.id); pop(e.currentTarget); }}
          className={`h-7 w-7 rounded-full ring-offset-2 ring-offset-white transition-[box-shadow,transform] duration-200 ${value === p.id ? "ring-2 ring-slate-900" : "hover:scale-110"}`}
          style={{ background: `linear-gradient(135deg, ${p.primary} 50%, ${p.accent} 50%)` }} />
      ))}
    </div>
  );
}

/* ---------- Gallery drawer ---------- */
export function TemplateGallery({ cv, currentId, paletteId, onPick, onPalette, onClose }: {
  cv: CV; currentId: string; paletteId: string | null;
  onPick: (id: string) => void; onPalette: (id: string | null) => void; onClose: () => void;
}) {
  const root = useRef<HTMLDivElement>(null);
  const grid = useRef<HTMLDivElement>(null);
  const filterPill = useRef<HTMLSpanElement>(null);
  const filterBar = useRef<HTMLDivElement>(null);
  const flipState = useRef<Flip.FlipState | null>(null);
  const closing = useRef(false);
  const [filter, setFilter] = useState<"All" | Category>("All");
  const [layout, setLayout] = useState({ cols: 3, scale: 0.25 });

  /* Fit thumbnails to the available width */
  useLayoutEffect(() => {
    const el = grid.current!;
    const measure = () => {
      const w = el.clientWidth, gap = 20;
      const cols = w >= 640 ? 3 : 2;
      setLayout({ cols, scale: ((w - gap * (cols - 1)) / cols) / PAGE_W });
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  /* Enter animation */
  const { contextSafe } = useGSAP(() => {
    const d = dur(1);
    gsap.timeline({ defaults: { ease: "expo.out" } })
      .fromTo("[data-g='backdrop']", { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.4 * d, ease: "power2.out" })
      .fromTo("[data-g='panel']", { xPercent: 100 }, { xPercent: 0, duration: 0.8 * d }, 0)
      .fromTo("[data-g='head'] > *", { y: 16, autoAlpha: 0 }, { y: 0, autoAlpha: 1, stagger: 0.06 * d, duration: 0.6 * d }, 0.2 * d)
      .fromTo("[data-thumb]", { y: 40, autoAlpha: 0, scale: 0.94 }, { y: 0, autoAlpha: 1, scale: 1, stagger: { each: 0.025 * d, grid: "auto", from: "start" }, duration: 0.7 * d, clearProps: "transform" }, 0.3 * d);
  }, { scope: root });

  const close = contextSafe(() => {
    if (closing.current) return;
    closing.current = true;
    const d = dur(1);
    gsap.timeline({ onComplete: onClose, defaults: { ease: "power3.in" } })
      .to("[data-g='panel']", { xPercent: 100, duration: 0.45 * d })
      .to("[data-g='backdrop']", { autoAlpha: 0, duration: 0.35 * d }, 0.1 * d);
  });

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") close(); };
    window.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { window.removeEventListener("keydown", onKey); document.body.style.overflow = prev; };
  }, [close]);

  /* Sliding category pill */
  useGSAP(() => {
    const btn = filterBar.current?.querySelector<HTMLElement>(`[data-filter="${filter}"]`);
    if (!btn) return;
    gsap.to(filterPill.current, { x: btn.offsetLeft, width: btn.offsetWidth, duration: dur(0.5), ease: "expo.out" });
  }, { dependencies: [filter] });

  /* Flip re-layout when filtering */
  const changeFilter = (c: "All" | Category) => {
    if (c === filter) return;
    flipState.current = Flip.getState(grid.current!.querySelectorAll("[data-thumb]"));
    setFilter(c);
  };
  useLayoutEffect(() => {
    const state = flipState.current;
    if (!state) return;
    flipState.current = null;
    Flip.from(state, {
      duration: dur(0.6), ease: "power3.inOut", absolute: true, scale: true, nested: true,
      onEnter: els => gsap.fromTo(els, { autoAlpha: 0, scale: 0.85 }, { autoAlpha: 1, scale: 1, duration: dur(0.5), delay: dur(0.15), stagger: 0.03 }),
      onLeave: els => gsap.to(els, { autoAlpha: 0, scale: 0.85, duration: dur(0.3) }),
    });
  }, [filter]);

  const pick = (id: string, el: HTMLElement) => {
    onPick(id);
    gsap.fromTo(el, { scale: 0.96 }, { scale: 1, duration: dur(0.5), ease: "back.out(2.5)" });
    setTimeout(close, dur(1) ? 380 : 0);
  };

  const count = filter === "All" ? resumeTemplates.length : resumeTemplates.filter(x => x.category === filter).length;

  return (
    <div ref={root} className="fixed inset-0 z-50" role="dialog" aria-modal="true" aria-label="Resume templates">
      <div data-g="backdrop" onClick={close} className="absolute inset-0 bg-slate-950/40 backdrop-blur-sm" />
      <div data-g="panel" className="absolute inset-y-0 right-0 flex w-full max-w-[880px] flex-col bg-white/95 shadow-[-30px_0_80px_-20px_rgba(15,23,42,0.35)] backdrop-blur-xl">
        <div data-g="head" className="space-y-4 border-b border-slate-100 px-6 pb-4 pt-6 sm:px-8">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-indigo-600">Template gallery</p>
              <h2 className="mt-1 text-2xl font-extrabold tracking-tight">Pick a <span className="font-display text-[1.15em] font-normal italic text-indigo-600">resume</span> design</h2>
              <p className="mt-1 text-xs text-slate-500">30 modern templates, previewed with your own details. Change colours anytime.</p>
            </div>
            <button onClick={close} aria-label="Close" className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-slate-100 text-lg text-slate-600 transition hover:rotate-90 hover:bg-slate-900 hover:text-white">×</button>
          </div>
          <div ref={filterBar} className="no-scrollbar relative flex w-fit max-w-full gap-1 overflow-x-auto rounded-full bg-slate-100 p-1">
            <span ref={filterPill} className="absolute left-0 top-1 h-[calc(100%-8px)] w-0 rounded-full bg-white shadow-sm" />
            {categories.map(c => <button key={c} data-filter={c} onClick={() => changeFilter(c)} className={`relative whitespace-nowrap rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${filter === c ? "text-slate-900" : "text-slate-500 hover:text-slate-800"}`}>{c}</button>)}
          </div>
          <div className="flex flex-wrap items-center gap-3"><span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-slate-400">Colour</span><PaletteSwatches value={paletteId} onChange={onPalette} defaultId={resumeTemplates.find(x => x.id === currentId)?.palette ?? "indigo"} /></div>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-6 sm:px-8">
          <p className="mb-4 text-xs text-slate-400"><span className="font-semibold text-slate-700">{count}</span> templates</p>
          <div ref={grid} className="relative grid gap-5" style={{ gridTemplateColumns: `repeat(${layout.cols}, minmax(0, 1fr))` }}>
            {resumeTemplates.map(tpl => {
              const visible = filter === "All" || tpl.category === filter;
              const selected = tpl.id === currentId;
              const pal = paletteById(paletteId ?? tpl.palette);
              return (
                <button key={tpl.id} data-thumb data-flip-id={tpl.id} onClick={e => pick(tpl.id, e.currentTarget)} className={`group text-left ${visible ? "" : "hidden"}`}>
                  <div className={`relative overflow-hidden rounded-xl bg-white transition duration-300 group-hover:-translate-y-1 group-hover:shadow-[0_20px_40px_-16px_rgba(30,27,75,0.35)] ${selected ? "ring-2 ring-indigo-500 ring-offset-2" : "ring-1 ring-slate-200 group-hover:ring-indigo-200"}`} style={{ aspectRatio: `${PAGE_W} / ${PAGE_H}` }}>
                    <div className="pointer-events-none absolute left-0 top-0 flex origin-top-left flex-col" style={{ width: PAGE_W, height: PAGE_H, transform: `scale(${layout.scale})` }} aria-hidden>
                      <ResumeDoc cv={cv} template={tpl} paletteId={paletteId} />
                    </div>
                    <span className="absolute inset-x-0 bottom-0 flex translate-y-full justify-center bg-gradient-to-t from-slate-950/60 to-transparent pb-3 pt-10 transition-transform duration-300 group-hover:translate-y-0">
                      <span className="rounded-full bg-white px-3 py-1 text-[11px] font-bold text-slate-900 shadow">{selected ? "Current template" : "Use template"}</span>
                    </span>
                    {selected && <span className="absolute right-2 top-2 grid h-6 w-6 place-items-center rounded-full bg-indigo-600 text-[11px] font-bold text-white shadow-md">✓</span>}
                  </div>
                  <div className="mt-2.5 flex items-center justify-between gap-2">
                    <span className="truncate text-[13px] font-bold">{tpl.name}</span>
                    <span className="flex shrink-0 -space-x-1"><span className="h-3.5 w-3.5 rounded-full ring-2 ring-white" style={{ background: pal.primary }} /><span className="h-3.5 w-3.5 rounded-full ring-2 ring-white" style={{ background: pal.accent }} /><span className="h-3.5 w-3.5 rounded-full ring-2 ring-white" style={{ background: pal.dark }} /></span>
                  </div>
                  <span className="text-[11px] text-slate-400">{tpl.category} · {pal.name}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
