"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { flushSync } from "react-dom";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { Magnetic, SplitWords, dur } from "./motion";
import { STORAGE_KEY, lines, modeMeta, toPhotoDataUrl, type CV, type DocMode, type Education, type Experience, type Template } from "./cv";
import { ResumeDoc, resumeTemplates, templateById } from "./templates";
import { PaletteSwatches, TemplateGallery } from "./template-gallery";

const tabs = [
  { id: "personal", name: "Personal" }, { id: "summary", name: "Summary" }, { id: "experience", name: "Experience" },
  { id: "education", name: "Education" }, { id: "skills", name: "Skills" }, { id: "extras", name: "Extras" },
];

const inputClass = "w-full rounded-xl border border-slate-200/80 bg-slate-50/60 px-3.5 py-2.5 text-sm text-slate-900 outline-none transition duration-200 placeholder:text-slate-400 hover:border-slate-300 focus:border-indigo-500 focus:bg-white focus:ring-4 focus:ring-indigo-500/10";
const labelClass = "mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.08em] text-slate-500 transition-colors group-focus-within:text-indigo-600";

function Field({ label, value, onChange, placeholder, multiline = false }: { label: string; value: string; onChange: (v: string) => void; placeholder?: string; multiline?: boolean }) {
  return <label className="group block"><span className={labelClass}>{label}</span>{multiline
    ? <textarea className={`${inputClass} min-h-28 resize-y leading-relaxed`} value={value} placeholder={placeholder} onChange={e => onChange(e.target.value)} />
    : <input className={inputClass} value={value} placeholder={placeholder} onChange={e => onChange(e.target.value)} />}</label>;
}
function SectionTitle({ children }: { children: React.ReactNode }) {
  return <h2 className="mb-4 border-b border-slate-200 pb-2 text-sm font-bold uppercase tracking-[0.13em] text-slate-800">{children}</h2>;
}
function Tip({ children }: { children: React.ReactNode }) {
  return <p className="flex gap-2.5 rounded-xl border border-indigo-100 bg-gradient-to-br from-indigo-50 to-violet-50/60 p-3.5 text-xs leading-5 text-indigo-900"><span className="mt-0.5 grid h-4 w-4 shrink-0 place-items-center rounded-full bg-indigo-600 text-[9px] font-bold text-white">i</span><span>{children}</span></p>;
}

/** Photo upload for the traditional CV. */
function PhotoField({ photo, onChange, optional = false }: { photo?: string; onChange: (v: string | undefined) => void; optional?: boolean }) {
  const input = useRef<HTMLInputElement>(null);
  const thumb = useRef<HTMLDivElement>(null);
  const [error, setError] = useState("");
  const pick = async (file?: File) => {
    if (!file) return;
    if (!file.type.startsWith("image/")) { setError("Please choose an image file (JPG or PNG)."); return; }
    setError("");
    try {
      onChange(await toPhotoDataUrl(file));
      requestAnimationFrame(() => gsap.fromTo(thumb.current, { scale: 0.85, autoAlpha: 0.4 }, { scale: 1, autoAlpha: 1, duration: dur(0.7), ease: "back.out(1.8)" }));
    } catch { setError("That image couldn't be read. Try another file."); }
  };
  return (
    <div className="flex items-center gap-4 rounded-2xl border border-slate-200/80 bg-white p-4">
      <div ref={thumb} onClick={() => input.current?.click()} className="grid h-[88px] w-[68px] shrink-0 cursor-pointer place-items-center overflow-hidden rounded-xl border border-dashed border-indigo-300 bg-gradient-to-b from-indigo-50 to-violet-50 text-indigo-400 transition hover:border-indigo-500">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        {photo ? <img src={photo} alt="Your photo" className="h-full w-full object-cover" /> : <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6"><circle cx="12" cy="8" r="4" /><path d="M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7" /></svg>}
      </div>
      <div className="min-w-0">
        <p className="flex items-center gap-2 text-sm font-bold">Profile photo{optional && <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-500">Optional</span>}</p>
        <p className="mt-0.5 text-xs leading-5 text-slate-500">A recent, professional headshot. It&apos;s cropped automatically and styled to match your template.</p>
        <div className="mt-2.5 flex gap-2">
          <button type="button" onClick={() => input.current?.click()} className="rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-indigo-600">{photo ? "Change photo" : "Upload photo"}</button>
          {photo && <button type="button" onClick={() => onChange(undefined)} className="rounded-lg px-2.5 py-1.5 text-xs font-semibold text-rose-500 transition hover:bg-rose-50">Remove</button>}
        </div>
        {error && <p className="mt-2 text-xs text-rose-600">{error}</p>}
      </div>
      <input ref={input} type="file" accept="image/*" className="hidden" onChange={e => { pick(e.target.files?.[0]); e.target.value = ""; }} />
    </div>
  );
}

export function Builder({ mode, cv, setCv, template, setTemplate, resumeTpl, setResumeTpl, paletteId, setPaletteId, onChangeMode }: {
  mode: DocMode; cv: CV; setCv: React.Dispatch<React.SetStateAction<CV>>;
  template: Template; setTemplate: (t: Template) => void;
  resumeTpl: string; setResumeTpl: (id: string) => void;
  paletteId: string | null; setPaletteId: (id: string | null) => void;
  onChangeMode: () => void;
}) {
  const meta = modeMeta[mode];
  const isResume = mode === "resume";
  const rTpl = templateById(resumeTpl);
  const rIndex = resumeTemplates.findIndex(x => x.id === rTpl.id);
  const stepTemplate = (delta: number) => setResumeTpl(resumeTemplates[(rIndex + delta + resumeTemplates.length) % resumeTemplates.length].id);
  const [activeTab, setActiveTab] = useState("personal");
  const [saved, setSaved] = useState(false);
  const [galleryOpen, setGalleryOpen] = useState(false);

  const root = useRef<HTMLDivElement>(null);
  const tabBar = useRef<HTMLDivElement>(null);
  const tabIndicator = useRef<HTMLDivElement>(null);
  const formBody = useRef<HTMLDivElement>(null);
  const paper = useRef<HTMLElement>(null);
  const templatePill = useRef<HTMLDivElement>(null);
  const meterBar = useRef<HTMLDivElement>(null);
  const meterText = useRef<HTMLSpanElement>(null);
  const meterValue = useRef({ v: 0 });
  const liveRing = useRef<HTMLSpanElement>(null);
  const saveBtn = useRef<HTMLButtonElement>(null);
  const prevTabIndex = useRef(0);
  const pendingEnter = useRef<"exp" | "edu" | null>(null);
  const introDone = useRef(false);

  const update = (key: keyof CV, value: string | undefined) => setCv(old => ({ ...old, [key]: value }));
  const completeness = useMemo(() => {
    const checks = [cv.name, cv.title, cv.email, cv.phone, cv.summary, cv.skills, cv.experience[0]?.role, cv.education[0]?.degree];
    if (meta.personal) checks.push(cv.photo ?? "");
    return Math.round(checks.filter(Boolean).length / checks.length * 100);
  }, [cv, meta.personal]);
  const tabIndex = tabs.findIndex(t => t.id === activeTab);

  const save = () => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(cv));
      setSaved(true);
      setTimeout(() => setSaved(false), 2200);
      gsap.fromTo(saveBtn.current, { scale: 0.9 }, { scale: 1, duration: dur(0.9), ease: "elastic.out(1, 0.4)" });
    } catch {
      alert("Couldn't save — your browser storage may be full.");
    }
  };
  const addExperience = () => { pendingEnter.current = "exp"; setCv(old => ({ ...old, experience: [...old.experience, { role: "", company: "", location: "", start: "", end: "", bullets: "" }] })); };
  const addEducation = () => { pendingEnter.current = "edu"; setCv(old => ({ ...old, education: [...old.education, { degree: "", school: "", location: "", start: "", end: "", details: "" }] })); };
  const updateExp = (i: number, key: keyof Experience, value: string) => setCv(old => ({ ...old, experience: old.experience.map((x, n) => n === i ? { ...x, [key]: value } : x) }));
  const updateEdu = (i: number, key: keyof Education, value: string) => setCv(old => ({ ...old, education: old.education.map((x, n) => n === i ? { ...x, [key]: value } : x) }));

  /** Collapse a card, then remove it from state. */
  const removeCard = (e: React.MouseEvent<HTMLButtonElement>, commit: () => void) => {
    const card = e.currentTarget.closest<HTMLElement>("[data-card]");
    if (!card || !dur(1)) { commit(); return; }
    gsap.timeline()
      .to(card, { autoAlpha: 0, scale: 0.97, duration: 0.2, ease: "power2.in" })
      .to(card, { height: 0, paddingTop: 0, paddingBottom: 0, marginBottom: 0, borderWidth: 0, overflow: "hidden", duration: 0.3, ease: "power3.inOut" })
      .call(() => { flushSync(commit); gsap.set(card, { clearProps: "all" }); });
  };

  /** Animate the builder away, then return to the chooser. */
  const leave = () => {
    if (!dur(1)) { onChangeMode(); return; }
    gsap.timeline({ onComplete: onChangeMode, defaults: { ease: "power3.in" } })
      .to("[data-intro='preview']", { y: 40, autoAlpha: 0, duration: 0.4 }, 0)
      .to("[data-intro='form']", { y: 40, autoAlpha: 0, duration: 0.4 }, 0.05)
      .to(["[data-intro='eyebrow']", "[data-intro='sub']", "[data-intro='meter']"], { y: -12, autoAlpha: 0, duration: 0.3 }, 0)
      .to("[data-word]", { yPercent: -110, duration: 0.4, stagger: 0.03 }, 0);
  };

  /* ---------- Intro sequence ----------
     Every tween uses fromTo with an explicit end state, so the intro is
     idempotent: React Strict Mode (dev) runs this effect twice, and a plain
     .from() would read the half-reverted hidden state as its end value. */
  useGSAP(() => {
    const show = { autoAlpha: 1, y: 0, x: 0, scale: 1, yPercent: 0, rotate: 0, rotateX: 0 };
    if (!dur(1)) { gsap.set("[data-intro]", { autoAlpha: 1 }); introDone.current = true; return; }
    gsap.timeline({ defaults: { ease: "power3.out" }, onComplete: () => { introDone.current = true; } })
      .set("[data-intro]", { autoAlpha: 1 })
      .fromTo("[data-intro='header']", { yPercent: -100 }, { yPercent: 0, duration: 0.8, clearProps: "transform" })
      .fromTo("[data-intro='eyebrow']", { y: 14, autoAlpha: 0 }, { ...show, duration: 0.6 }, "-=0.45")
      .fromTo("[data-word]", { yPercent: 115, rotate: 4 }, { yPercent: 0, rotate: 0, duration: 1, stagger: 0.07, ease: "expo.out" }, "<0.05")
      .fromTo("[data-intro='sub']", { y: 12, autoAlpha: 0 }, { ...show, duration: 0.6 }, "-=0.7")
      .fromTo("[data-intro='meter']", { y: 20, autoAlpha: 0, scale: 0.96 }, { ...show, duration: 0.7 }, "-=0.55")
      .fromTo("[data-intro='form']", { y: 48, autoAlpha: 0 }, { ...show, duration: 1, ease: "expo.out", clearProps: "transform" }, "-=0.5")
      .fromTo("[data-intro='form'] [data-tab]", { y: 10, autoAlpha: 0 }, { ...show, stagger: 0.04, duration: 0.5, clearProps: "transform" }, "-=0.75")
      .fromTo("[data-intro='preview']", { y: 60, rotateX: 10, transformPerspective: 1400, transformOrigin: "50% 0%", autoAlpha: 0 }, { ...show, duration: 1.2, ease: "expo.out", clearProps: "transform" }, "-=0.95")
      .fromTo("[data-intro='preview'] [data-cv-block]", { y: 14, autoAlpha: 0 }, { ...show, stagger: 0.07, duration: 0.6, clearProps: "transform,opacity,visibility" }, "-=0.8");
  }, { scope: root });

  /* ---------- Sliding tab indicator ---------- */
  useGSAP(() => {
    const move = (instant = false) => {
      const btn = tabBar.current?.querySelector<HTMLElement>(`[data-tab="${activeTab}"]`);
      if (!btn || !tabIndicator.current) return;
      gsap.to(tabIndicator.current, { x: btn.offsetLeft, width: btn.offsetWidth, duration: instant ? 0 : dur(0.55), ease: "expo.out" });
      const bar = tabBar.current!;
      bar.scrollTo({ left: btn.offsetLeft - bar.clientWidth / 2 + btn.offsetWidth / 2, behavior: instant ? "auto" : "smooth" });
    };
    move(!introDone.current);
    const onResize = () => move(true);
    window.addEventListener("resize", onResize);
    document.fonts?.ready.then(() => move(true));
    return () => window.removeEventListener("resize", onResize);
  }, { dependencies: [activeTab] });

  /* ---------- Form content transition on tab change ---------- */
  useGSAP(() => {
    const dir = tabIndex >= prevTabIndex.current ? 1 : -1;
    const changed = tabIndex !== prevTabIndex.current;
    prevTabIndex.current = tabIndex;
    if (!changed || !formBody.current) return;
    gsap.fromTo(formBody.current.children,
      { x: 28 * dir, autoAlpha: 0 },
      { x: 0, autoAlpha: 1, duration: dur(0.55), stagger: 0.05, ease: "power3.out", clearProps: "transform" });
  }, { dependencies: [activeTab] });

  /* ---------- Newly added cards ---------- */
  useGSAP(() => {
    const kind = pendingEnter.current;
    if (!kind) return;
    pendingEnter.current = null;
    const cards = formBody.current?.querySelectorAll<HTMLElement>(`[data-card="${kind}"]`);
    const card = cards?.[cards.length - 1];
    if (!card) return;
    gsap.fromTo(card, { autoAlpha: 0, y: -12, scale: 0.98 }, { autoAlpha: 1, y: 0, scale: 1, duration: dur(0.6), ease: "back.out(1.6)", clearProps: "transform" });
    card.querySelector("input")?.focus({ preventScroll: true });
    card.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }, { dependencies: [cv.experience.length, cv.education.length] });

  /* ---------- Completeness meter ---------- */
  useGSAP(() => {
    const delay = introDone.current ? 0 : 0.9;
    gsap.to(meterBar.current, { scaleX: completeness / 100, duration: dur(1.2), delay, ease: "expo.out" });
    gsap.to(meterValue.current, {
      v: completeness, duration: dur(1.2), delay, ease: "expo.out",
      onUpdate: () => { if (meterText.current) meterText.current.textContent = `${Math.round(meterValue.current.v)}%`; },
    });
  }, { dependencies: [completeness] });

  /* ---------- Template switch ---------- */
  const firstTemplate = useRef(true);
  useGSAP(() => {
    if (templatePill.current) gsap.to(templatePill.current, { xPercent: template === "modern" ? 100 : 0, duration: firstTemplate.current ? 0 : dur(0.5), ease: "expo.out" });
    if (firstTemplate.current) { firstTemplate.current = false; return; }
    if (!dur(1)) return;
    gsap.timeline()
      .fromTo(paper.current, { scale: 0.985, y: 6 }, { scale: 1, y: 0, duration: 0.7, ease: "expo.out", clearProps: "transform" })
      .fromTo(paper.current!.querySelectorAll("[data-cv-block]"), { y: 10, autoAlpha: 0 }, { y: 0, autoAlpha: 1, stagger: 0.05, duration: 0.5, ease: "power3.out", clearProps: "transform,opacity,visibility" }, 0.05);
  }, { dependencies: [template, resumeTpl, paletteId] });

  /* ---------- "Live" pulse on edit ---------- */
  const firstEdit = useRef(true);
  useEffect(() => {
    if (firstEdit.current) { firstEdit.current = false; return; }
    if (!dur(1)) return;
    gsap.fromTo(liveRing.current, { scale: 1, autoAlpha: 0.7 }, { scale: 3, autoAlpha: 0, duration: 0.8, ease: "power2.out", overwrite: true });
  }, [cv]);

  const contact = [cv.email, cv.phone, cv.location, cv.website];
  if (meta.personal) contact.push(cv.dob ? `Born ${cv.dob}` : "", cv.nationality ? `Nationality: ${cv.nationality}` : "");
  const showPhoto = meta.photo && cv.photo;

  return <div ref={root}>
    <header data-intro="header" className="sticky top-0 z-20 border-b border-white/60 bg-white/70 shadow-[0_1px_0_rgba(15,23,42,0.04)] backdrop-blur-xl">
      <div className="mx-auto flex max-w-[1500px] items-center justify-between gap-3 px-5 py-3">
        <div className="flex min-w-0 items-center gap-3">
          <button onClick={leave} className="group flex items-center gap-2.5 font-extrabold tracking-tight" title="Back to format selection">
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 font-display text-xl italic text-white shadow-lg shadow-indigo-500/30 transition-transform duration-500 group-hover:rotate-[-8deg] group-hover:scale-105">R</span>
            <span className="hidden text-[17px] sm:inline">Resume<span className="text-indigo-600">Craft</span></span>
          </button>
          <button onClick={leave} className="group flex items-center gap-2 rounded-full border border-slate-200 bg-white/80 py-1 pl-3 pr-1 text-xs font-semibold transition hover:border-indigo-200">
            <span className="truncate">{meta.label}<span className="hidden font-normal text-slate-400 md:inline"> · {meta.detail}</span></span>
            <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] text-slate-600 transition group-hover:bg-indigo-600 group-hover:text-white">Change</span>
          </button>
        </div>
        <div className="hidden items-center gap-2 text-xs text-slate-500 lg:flex">
          <span className="relative flex h-2 w-2"><span ref={liveRing} className="absolute inset-0 rounded-full bg-emerald-400 opacity-0" /><span className="relative h-2 w-2 rounded-full bg-emerald-500" /></span>
          Saved in this browser when you click Save
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <button ref={saveBtn} onClick={save} className={`rounded-xl border px-3.5 py-2 text-sm font-semibold transition-colors duration-300 ${saved ? "border-emerald-200 bg-emerald-50 text-emerald-700" : "border-slate-200 bg-white/80 hover:border-slate-300 hover:bg-white"}`}>{saved ? "Saved ✓" : "Save draft"}</button>
          <Magnetic>
            <button onClick={() => window.print()} className="group relative overflow-hidden rounded-xl bg-slate-900 px-4 py-2 text-sm font-semibold text-white shadow-lg shadow-slate-900/20">
              <span className="absolute inset-0 -translate-x-full bg-gradient-to-r from-indigo-600 to-violet-600 transition-transform duration-500 ease-out group-hover:translate-x-0" />
              <span className="relative">Download PDF <span className="inline-block transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5">↗</span></span>
            </button>
          </Magnetic>
        </div>
      </div>
    </header>

    <div className="mx-auto max-w-[1500px] px-4 py-10 sm:px-6">
      <div className="mb-8 flex flex-col justify-between gap-6 md:flex-row md:items-end">
        <div>
          <p data-intro="eyebrow" className="mb-3 inline-flex items-center gap-2 rounded-full border border-indigo-100 bg-white/70 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.2em] text-indigo-600 backdrop-blur"><span className="h-1.5 w-1.5 rounded-full bg-indigo-500" />{meta.eyebrow}</p>
          <h1 data-intro="headline" className="text-4xl font-extrabold tracking-[-0.03em] sm:text-5xl lg:text-6xl">
            <SplitWords text="Build your next" />
            <SplitWords text="opportunity." className="bg-gradient-to-r from-indigo-600 via-violet-600 to-fuchsia-500 bg-clip-text pr-1 font-display font-normal italic tracking-normal text-transparent" />
          </h1>
          <p data-intro="sub" className="mt-3 max-w-md text-[15px] leading-relaxed text-slate-500">Fill in your details and watch your {meta.noun} come together in real time.</p>
        </div>
        <div data-intro="meter" className="w-full rounded-2xl border border-white/70 bg-white/70 p-4 shadow-[0_8px_30px_rgba(15,23,42,0.06)] backdrop-blur md:max-w-xs">
          <div className="mb-2.5 flex items-baseline justify-between text-xs font-semibold"><span className="text-slate-600">{meta.noun === "CV" ? "CV" : "Resume"} completeness</span><span ref={meterText} className="font-display text-2xl italic leading-none text-indigo-600 tabular-nums">0%</span></div>
          <div className="h-2 overflow-hidden rounded-full bg-slate-100"><div ref={meterBar} className="h-full origin-left rounded-full bg-gradient-to-r from-indigo-500 via-violet-500 to-fuchsia-500" style={{ transform: "scaleX(0)" }} /></div>
        </div>
      </div>

      <div className="grid items-start gap-7 xl:grid-cols-[minmax(0,0.95fr)_minmax(520px,1.05fr)]">
        <section data-intro="form" className="min-w-0 overflow-hidden rounded-3xl border border-white/80 bg-white/80 shadow-[0_20px_60px_-20px_rgba(15,23,42,0.18)] backdrop-blur-xl">
          <div className="border-b border-slate-100 px-6 pt-6">
            <div className="mb-5 flex items-center justify-between">
              <div><h2 className="text-lg font-bold tracking-tight">Your information</h2><p className="mt-0.5 text-xs text-slate-500">You can edit every section at any time.</p></div>
              <span className="rounded-full bg-slate-900 px-3 py-1 text-[11px] font-semibold tabular-nums text-white">Step {tabIndex + 1} / {tabs.length}</span>
            </div>
            <div ref={tabBar} className="no-scrollbar relative flex gap-1 overflow-x-auto">
              {tabs.map((t, i) => <button key={t.id} data-tab={t.id} onClick={() => setActiveTab(t.id)} className={`relative whitespace-nowrap px-3 py-3 text-xs font-semibold transition-colors duration-300 ${activeTab === t.id ? "text-indigo-700" : "text-slate-400 hover:text-slate-800"}`}>
                <span className={`mr-1.5 tabular-nums ${activeTab === t.id ? "text-indigo-400" : "text-slate-300"}`}>{String(i + 1).padStart(2, "0")}</span>{t.name}
              </button>)}
              <div ref={tabIndicator} className="pointer-events-none absolute bottom-0 left-0 h-[2px] w-0 rounded-full bg-gradient-to-r from-indigo-500 to-violet-500" />
            </div>
          </div>
          <div className="p-6">
            <div ref={formBody} className="space-y-5">
              {activeTab === "personal" && <>
                {meta.photo && <PhotoField photo={cv.photo} optional={!meta.personal} onChange={v => update("photo", v)} />}
                <div className="grid gap-4 sm:grid-cols-2">
                  <Field label="Full name" value={cv.name} onChange={v => update("name", v)} />
                  <Field label="Professional title" value={cv.title} onChange={v => update("title", v)} />
                  <Field label="Email address" value={cv.email} onChange={v => update("email", v)} />
                  <Field label="Phone number" value={cv.phone} onChange={v => update("phone", v)} />
                  <Field label="Location" value={cv.location} onChange={v => update("location", v)} />
                  <Field label="LinkedIn / Portfolio" value={cv.website} onChange={v => update("website", v)} />
                  {meta.personal && <>
                    <Field label="Date of birth (optional)" value={cv.dob ?? ""} placeholder="e.g. 14 March 1998" onChange={v => update("dob", v)} />
                    <Field label="Nationality (optional)" value={cv.nationality ?? ""} placeholder="e.g. British" onChange={v => update("nationality", v)} />
                  </>}
                </div>
                <Tip>{mode === "cv-ats"
                  ? "Leave out photos, date of birth and other personal details — applicant-tracking systems ignore them and they can introduce bias."
                  : mode === "resume"
                    ? "Use a professional email address and include your city/country. If you add a photo, choose a well-lit headshot with a plain background."
                    : "Personal details like date of birth and nationality are expected in some countries but optional elsewhere — only include what's customary where you're applying."}</Tip>
              </>}
              {activeTab === "summary" && <><Field label={mode === "resume" ? "Profile" : "Professional summary"} value={cv.summary} onChange={v => update("summary", v)} multiline /><Tip>{mode === "resume" ? "Keep it to 2–3 punchy sentences focused on the role you want." : "Aim for 2–4 concise sentences. Mention your experience, strongest skills, and the value you bring."}</Tip></>}
              {activeTab === "experience" && <>{cv.experience.map((x, i) => <div key={i} data-card="exp" className="space-y-3 rounded-2xl border border-slate-200/80 bg-white p-4 transition-shadow duration-300 hover:shadow-[0_8px_30px_rgba(15,23,42,0.06)]"><div className="flex items-center justify-between"><h3 className="flex items-center gap-2 text-sm font-bold"><span className="grid h-6 w-6 place-items-center rounded-lg bg-indigo-50 text-[11px] text-indigo-600">{i + 1}</span>Position {i + 1}</h3><button onClick={e => removeCard(e, () => setCv(old => ({ ...old, experience: old.experience.filter((_, n) => n !== i) })))} className="rounded-lg px-2 py-1 text-xs font-semibold text-rose-500 transition hover:bg-rose-50 hover:text-rose-600">Remove</button></div><div className="grid gap-3 sm:grid-cols-2"><Field label="Job title" value={x.role} onChange={v => updateExp(i, "role", v)} /><Field label="Company" value={x.company} onChange={v => updateExp(i, "company", v)} /><Field label="Location" value={x.location} onChange={v => updateExp(i, "location", v)} /><div className="grid grid-cols-2 gap-2"><Field label="Start" value={x.start} onChange={v => updateExp(i, "start", v)} /><Field label="End" value={x.end} onChange={v => updateExp(i, "end", v)} /></div></div><Field label="Achievements & responsibilities (one per line)" value={x.bullets} onChange={v => updateExp(i, "bullets", v)} multiline /></div>)}<button onClick={addExperience} className="w-full rounded-2xl border border-dashed border-indigo-300 py-3.5 text-sm font-semibold text-indigo-700 transition hover:border-indigo-400 hover:bg-indigo-50/70">+ Add experience</button></>}
              {activeTab === "education" && <>{cv.education.map((x, i) => <div key={i} data-card="edu" className="space-y-3 rounded-2xl border border-slate-200/80 bg-white p-4 transition-shadow duration-300 hover:shadow-[0_8px_30px_rgba(15,23,42,0.06)]"><div className="flex items-center justify-between"><h3 className="flex items-center gap-2 text-sm font-bold"><span className="grid h-6 w-6 place-items-center rounded-lg bg-indigo-50 text-[11px] text-indigo-600">{i + 1}</span>Education {i + 1}</h3><button onClick={e => removeCard(e, () => setCv(old => ({ ...old, education: old.education.filter((_, n) => n !== i) })))} className="rounded-lg px-2 py-1 text-xs font-semibold text-rose-500 transition hover:bg-rose-50 hover:text-rose-600">Remove</button></div><div className="grid gap-3 sm:grid-cols-2"><Field label="Degree / qualification" value={x.degree} onChange={v => updateEdu(i, "degree", v)} /><Field label="Institution" value={x.school} onChange={v => updateEdu(i, "school", v)} /><Field label="Location" value={x.location} onChange={v => updateEdu(i, "location", v)} /><div className="grid grid-cols-2 gap-2"><Field label="Start" value={x.start} onChange={v => updateEdu(i, "start", v)} /><Field label="End" value={x.end} onChange={v => updateEdu(i, "end", v)} /></div></div><Field label="Additional details" value={x.details} onChange={v => updateEdu(i, "details", v)} /></div>)}<button onClick={addEducation} className="w-full rounded-2xl border border-dashed border-indigo-300 py-3.5 text-sm font-semibold text-indigo-700 transition hover:border-indigo-400 hover:bg-indigo-50/70">+ Add education</button></>}
              {activeTab === "skills" && <><Field label="Skills (separate with commas)" value={cv.skills} onChange={v => update("skills", v)} multiline /><Tip>Prioritize skills that are relevant to the job you are applying for. Use the exact terminology from the job description when it truthfully describes your abilities.</Tip></>}
              {activeTab === "extras" && <><Field label="Certifications (one per line)" value={cv.certifications} onChange={v => update("certifications", v)} multiline /><Field label="Languages" value={cv.languages} onChange={v => update("languages", v)} multiline /></>}
            </div>
            <div className="mt-6 flex items-center justify-between border-t border-slate-100 pt-5">
              <button disabled={tabIndex === 0} onClick={() => setActiveTab(tabs[Math.max(0, tabIndex - 1)].id)} className="group rounded-xl px-3 py-2 text-sm font-semibold text-slate-500 transition hover:text-slate-900 disabled:opacity-30"><span className="inline-block transition-transform duration-300 group-hover:-translate-x-1">←</span> Back</button>
              <Magnetic strength={0.25}>
                <button disabled={tabIndex === tabs.length - 1} onClick={() => setActiveTab(tabs[Math.min(tabs.length - 1, tabIndex + 1)].id)} className="group rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-slate-900/20 transition hover:bg-indigo-600 hover:shadow-indigo-600/30 disabled:opacity-40 disabled:hover:bg-slate-900">Next section <span className="inline-block transition-transform duration-300 group-hover:translate-x-1">→</span></button>
              </Magnetic>
            </div>
          </div>
        </section>

        <section data-intro="preview" className="min-w-0 xl:sticky xl:top-[82px]">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="flex items-center gap-2 text-lg font-bold tracking-tight">Live {meta.noun} preview{mode === "cv-ats" && <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-emerald-600 ring-1 ring-emerald-200">ATS-safe</span>}</h2>
              <p className="mt-0.5 text-xs text-slate-500">Your changes appear here instantly.</p>
            </div>
            {isResume ? (
              <div className="flex items-center gap-1 rounded-xl border border-white/80 bg-white/80 p-1 shadow-sm backdrop-blur">
                <button onClick={() => stepTemplate(-1)} aria-label="Previous template" className="grid h-8 w-8 place-items-center rounded-lg text-slate-500 transition hover:bg-slate-100 hover:text-slate-900">‹</button>
                <button onClick={() => setGalleryOpen(true)} className="group flex items-center gap-2 rounded-lg bg-gradient-to-br from-indigo-500 to-violet-600 px-3 py-1.5 text-xs font-semibold text-white shadow-md shadow-indigo-500/30 transition hover:shadow-indigo-500/50">
                  <svg width="13" height="13" viewBox="0 0 16 16" fill="currentColor" className="transition-transform duration-300 group-hover:rotate-90"><rect x="1" y="1" width="6" height="6" rx="1.5" /><rect x="9" y="1" width="6" height="6" rx="1.5" /><rect x="1" y="9" width="6" height="6" rx="1.5" /><rect x="9" y="9" width="6" height="6" rx="1.5" /></svg>
                  {rTpl.name}<span className="rounded-md bg-white/20 px-1.5 py-0.5 text-[10px] tabular-nums">{rIndex + 1}/{resumeTemplates.length}</span>
                </button>
                <button onClick={() => stepTemplate(1)} aria-label="Next template" className="grid h-8 w-8 place-items-center rounded-lg text-slate-500 transition hover:bg-slate-100 hover:text-slate-900">›</button>
              </div>
            ) : <div className="relative grid grid-cols-2 rounded-xl border border-white/80 bg-white/80 p-1 shadow-sm backdrop-blur">
              <div ref={templatePill} className="absolute inset-y-1 left-1 w-[calc(50%-4px)] rounded-lg bg-gradient-to-br from-indigo-500 to-violet-600 shadow-md shadow-indigo-500/30" />
              {(["classic", "modern"] as const).map(t => <button key={t} onClick={() => setTemplate(t)} className={`relative z-10 rounded-lg px-4 py-1.5 text-xs font-semibold capitalize transition-colors duration-300 ${template === t ? "text-white" : "text-slate-500 hover:text-slate-800"}`}>{t}</button>)}
            </div>}
          </div>
          {isResume && <div className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/80 bg-white/70 px-4 py-3 shadow-sm backdrop-blur">
            <div className="flex flex-wrap items-center gap-3"><span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-slate-400">Colour</span><PaletteSwatches value={paletteId} onChange={setPaletteId} defaultId={rTpl.palette} /></div>
            <button onClick={() => setGalleryOpen(true)} className="text-xs font-semibold text-indigo-600 hover:text-indigo-800">Browse all {resumeTemplates.length} templates →</button>
          </div>}
          <article ref={paper} id="cv-paper" className={isResume
            ? "resume-paper mx-auto flex aspect-[850/1100] max-w-[850px] flex-col rounded-sm bg-white shadow-[0_30px_80px_-30px_rgba(30,27,75,0.35),0_0_0_1px_rgba(15,23,42,0.04)]"
            : `cv-paper mx-auto min-h-[760px] max-w-[850px] rounded-sm bg-white p-8 shadow-[0_30px_80px_-30px_rgba(30,27,75,0.35),0_0_0_1px_rgba(15,23,42,0.04)] sm:p-10 ${template === "modern" ? "modern-template" : ""}`}>
            {isResume ? <ResumeDoc cv={cv} template={rTpl} paletteId={paletteId} /> : <>
            <div data-cv-block className={`flex items-start justify-between gap-6 ${template === "modern" ? "border-l-4 border-indigo-600 pl-5" : ""}`}>
              <div className="min-w-0">
                <h1 className="text-[30px] font-extrabold leading-tight tracking-tight text-slate-900">{cv.name || "Your Name"}</h1>
                <p className="mt-1 text-base font-semibold text-indigo-700">{cv.title}</p>
                <p className="mt-3 flex flex-wrap gap-x-3 gap-y-1 text-[10px] text-slate-600">{contact.filter(Boolean).map((v, i) => <span key={i}>{v}</span>)}</p>
              </div>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              {showPhoto && <img src={cv.photo} alt={`${cv.name} photo`} className="cv-photo h-[110px] w-[86px] shrink-0 rounded-md object-cover ring-1 ring-slate-200" />}
              {meta.photo && !cv.photo && <div className="grid h-[110px] w-[86px] shrink-0 place-items-center rounded-md border border-dashed border-slate-300 text-center text-[9px] font-semibold uppercase tracking-wider text-slate-400 print:hidden">Your<br />photo</div>}
            </div>
            {cv.summary && <section data-cv-block className="mt-7"><SectionTitle>Professional Summary</SectionTitle><p className="whitespace-pre-line text-[11px] leading-[1.65] text-slate-700">{cv.summary}</p></section>}
            {cv.experience.some(x => x.role || x.company) && <section data-cv-block className="mt-6"><SectionTitle>Professional Experience</SectionTitle><div className="space-y-4">{cv.experience.filter(x => x.role || x.company).map((x, i) => <div key={i}><div className="flex flex-wrap items-baseline justify-between gap-x-3"><h3 className="text-[12px] font-bold text-slate-900">{x.role}</h3><span className="text-[10px] text-slate-500">{[x.start, x.end].filter(Boolean).join(" – ")}</span></div><p className="mt-0.5 text-[11px] font-semibold text-slate-700">{[x.company, x.location].filter(Boolean).join(" | ")}</p>{lines(x.bullets).length > 0 && <ul className="mt-1 list-disc space-y-0.5 pl-4 text-[10.5px] leading-[1.55] text-slate-700">{lines(x.bullets).map((b, j) => <li key={j}>{b}</li>)}</ul>}</div>)}</div></section>}
            {cv.education.some(x => x.degree || x.school) && <section data-cv-block className="mt-6"><SectionTitle>Education</SectionTitle><div className="space-y-3">{cv.education.filter(x => x.degree || x.school).map((x, i) => <div key={i}><div className="flex flex-wrap items-baseline justify-between gap-x-3"><h3 className="text-[11px] font-bold">{x.degree}</h3><span className="text-[10px] text-slate-500">{[x.start, x.end].filter(Boolean).join(" – ")}</span></div><p className="text-[11px] text-slate-700">{[x.school, x.location].filter(Boolean).join(" | ")}</p>{x.details && <p className="mt-0.5 text-[10px] text-slate-600">{x.details}</p>}</div>)}</div></section>}
            {cv.skills && <section data-cv-block className="mt-6"><SectionTitle>Skills</SectionTitle><p className="text-[10.5px] leading-[1.7] text-slate-700">{cv.skills.split(",").map(s => s.trim()).filter(Boolean).join("  •  ")}</p></section>}
            {cv.certifications && <section data-cv-block className="mt-6"><SectionTitle>Certifications</SectionTitle><ul className="list-disc space-y-0.5 pl-4 text-[10.5px] text-slate-700">{lines(cv.certifications).map((x, i) => <li key={i}>{x}</li>)}</ul></section>}
            {cv.languages && <section data-cv-block className="mt-6"><SectionTitle>Languages</SectionTitle><p className="whitespace-pre-line text-[10.5px] text-slate-700">{cv.languages}</p></section>}
            </>}
          </article>
          <p className="mx-auto mt-4 max-w-[850px] text-center text-[11px] leading-5 text-slate-500">{meta.tip}</p>
        </section>
      </div>
      {galleryOpen && <TemplateGallery cv={cv} currentId={rTpl.id} paletteId={paletteId} onPick={setResumeTpl} onPalette={setPaletteId} onClose={() => setGalleryOpen(false)} />}
      <footer className="mt-14 border-t border-slate-200/70 py-6 text-center text-xs text-slate-400">ResumeCraft · Your information stays in this browser unless you choose to share it.</footer>
    </div>
  </div>;
}
