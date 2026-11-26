"use client";

import { useEffect, useState } from "react";
import { AmbientBackground } from "./motion";
import { Chooser } from "./chooser";
import { Builder } from "./builder";
import { STORAGE_KEY, blank, type CV, type DocMode, type Template } from "./cv";

export default function Home() {
  const [mode, setMode] = useState<DocMode | null>(null);
  const [cv, setCv] = useState<CV>(blank);
  const [template, setTemplate] = useState<Template>("classic");

  useEffect(() => {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) { try { setCv(JSON.parse(stored)); } catch {} }
  }, []);

  const go = (next: DocMode | null) => { window.scrollTo(0, 0); setMode(next); };

  return <main className="relative min-h-screen text-slate-900">
    <AmbientBackground />
    {mode
      ? <Builder key={mode} mode={mode} cv={cv} setCv={setCv} template={template} setTemplate={setTemplate} onChangeMode={() => go(null)} />
      : <Chooser onSelect={go} />}
  </main>;
}
