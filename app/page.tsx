"use client";

import { useEffect, useState } from "react";
import { AmbientBackground } from "./motion";
import { Chooser } from "./chooser";
import { Builder } from "./builder";
import { STORAGE_KEY, blank, type CV, type DocMode, type Template } from "./cv";
import { resumeTemplates } from "./templates";

const STYLE_KEY = "resumecraft-style";

export default function Home() {
  const [mode, setMode] = useState<DocMode | null>(null);
  const [cv, setCv] = useState<CV>(blank);
  const [template, setTemplate] = useState<Template>("classic");
  const [resumeTpl, setResumeTpl] = useState(resumeTemplates[0].id);
  const [paletteId, setPaletteId] = useState<string | null>(null);
  const [styleLoaded, setStyleLoaded] = useState(false);

  useEffect(() => {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) { try { setCv(JSON.parse(stored)); } catch {} }
    const style = localStorage.getItem(STYLE_KEY);
    if (style) {
      try {
        const s = JSON.parse(style);
        if (resumeTemplates.some(x => x.id === s.resumeTpl)) setResumeTpl(s.resumeTpl);
        if (typeof s.paletteId === "string" || s.paletteId === null) setPaletteId(s.paletteId);
      } catch {}
    }
    setStyleLoaded(true);
  }, []);

  // Remember the chosen resume design between visits
  useEffect(() => {
    if (styleLoaded) localStorage.setItem(STYLE_KEY, JSON.stringify({ resumeTpl, paletteId }));
  }, [resumeTpl, paletteId, styleLoaded]);

  const go = (next: DocMode | null) => { window.scrollTo(0, 0); setMode(next); };

  return <main className="relative min-h-screen text-slate-900">
    <AmbientBackground />
    {mode
      ? <Builder key={mode} mode={mode} cv={cv} setCv={setCv} template={template} setTemplate={setTemplate}
          resumeTpl={resumeTpl} setResumeTpl={setResumeTpl} paletteId={paletteId} setPaletteId={setPaletteId}
          onChangeMode={() => go(null)} />
      : <Chooser onSelect={go} />}
  </main>;
}
