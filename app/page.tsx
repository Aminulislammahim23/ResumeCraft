"use client";

import { useEffect, useMemo, useState } from "react";

type Experience = { role: string; company: string; location: string; start: string; end: string; bullets: string };
type Education = { degree: string; school: string; location: string; start: string; end: string; details: string };
type CV = {
  name: string; title: string; email: string; phone: string; location: string; website: string;
  summary: string; skills: string; experience: Experience[]; education: Education[];
  certifications: string; languages: string;
};
const blank: CV = {
  name: "Alex Morgan", title: "Marketing Specialist", email: "alex.morgan@email.com",
  phone: "+1 555 010 2020", location: "New York, NY", website: "linkedin.com/in/alexmorgan",
  summary: "Results-driven professional with experience delivering measurable outcomes through thoughtful planning, collaboration, and continuous improvement. Skilled at translating business goals into practical solutions and communicating clearly with cross-functional teams.",
  skills: "Project management, Communication, Data analysis, Stakeholder management, Microsoft Excel, Research",
  experience: [{ role: "Marketing Coordinator", company: "Bright Studio", location: "New York, NY", start: "2022", end: "Present", bullets: "Coordinated multi-channel campaigns and tracked performance against monthly objectives.\nAnalyzed campaign data and shared actionable recommendations with the team.\nPartnered with sales and creative teams to deliver projects on schedule." }],
  education: [{ degree: "B.A. in Communications", school: "City University", location: "New York, NY", start: "2018", end: "2022", details: "Relevant coursework: Digital Marketing, Business Communication" }],
  certifications: "Google Analytics Certification\nHubSpot Content Marketing",
  languages: "English (Native), Spanish (Intermediate)"
};

const inputClass = "w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-900 outline-none transition focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100";
const labelClass = "mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-500";
function Field({ label, value, onChange, placeholder, multiline = false }: { label: string; value: string; onChange: (v: string) => void; placeholder?: string; multiline?: boolean }) {
  return <label className="block"><span className={labelClass}>{label}</span>{multiline
    ? <textarea className={`${inputClass} min-h-24 resize-y`} value={value} placeholder={placeholder} onChange={e => onChange(e.target.value)} />
    : <input className={inputClass} value={value} placeholder={placeholder} onChange={e => onChange(e.target.value)} />}</label>;
}
function SectionTitle({ children }: { children: React.ReactNode }) {
  return <h2 className="mb-4 border-b border-slate-200 pb-2 text-sm font-bold uppercase tracking-[0.13em] text-slate-800">{children}</h2>;
}
function lines(value: string) { return value.split("\n").map(x => x.trim()).filter(Boolean); }

export default function Home() {
  const [cv, setCv] = useState<CV>(blank);
  const [template, setTemplate] = useState<"classic" | "modern">("classic");
  const [activeTab, setActiveTab] = useState("personal");
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    const stored = localStorage.getItem("resumecraft-cv");
    if (stored) { try { setCv(JSON.parse(stored)); } catch {} }
  }, []);
  const update = (key: keyof CV, value: string) => setCv(old => ({ ...old, [key]: value }));
  const completeness = useMemo(() => {
    const checks = [cv.name, cv.title, cv.email, cv.phone, cv.summary, cv.skills, cv.experience[0]?.role, cv.education[0]?.degree];
    return Math.round(checks.filter(Boolean).length / checks.length * 100);
  }, [cv]);
  const save = () => { localStorage.setItem("resumecraft-cv", JSON.stringify(cv)); setSaved(true); setTimeout(() => setSaved(false), 2200); };
  const addExperience = () => setCv(old => ({ ...old, experience: [...old.experience, { role: "", company: "", location: "", start: "", end: "", bullets: "" }] }));
  const addEducation = () => setCv(old => ({ ...old, education: [...old.education, { degree: "", school: "", location: "", start: "", end: "", details: "" }] }));
  const updateExp = (i: number, key: keyof Experience, value: string) => setCv(old => ({ ...old, experience: old.experience.map((x, n) => n === i ? { ...x, [key]: value } : x) }));
  const updateEdu = (i: number, key: keyof Education, value: string) => setCv(old => ({ ...old, education: old.education.map((x, n) => n === i ? { ...x, [key]: value } : x) }));
  const tabs = [{ id: "personal", name: "Personal" }, { id: "summary", name: "Summary" }, { id: "experience", name: "Experience" }, { id: "education", name: "Education" }, { id: "skills", name: "Skills" }, { id: "extras", name: "Extras" }];

  return <main className="min-h-screen bg-[#f5f6fb] text-slate-900">
    <header className="sticky top-0 z-20 border-b border-slate-200 bg-white/90 backdrop-blur">
      <div className="mx-auto flex max-w-[1500px] items-center justify-between px-5 py-3">
        <a href="#" className="flex items-center gap-2 font-extrabold tracking-tight"><span className="grid h-9 w-9 place-items-center rounded-xl bg-indigo-600 text-white">R</span><span>Resume<span className="text-indigo-600">Craft</span></span></a>
        <div className="hidden items-center gap-2 text-xs text-slate-500 sm:flex"><span className="h-2 w-2 rounded-full bg-emerald-500" /> Your CV is saved in this browser when you click Save</div>
        <div className="flex gap-2">
          <button onClick={save} className="rounded-xl border border-slate-200 px-3 py-2 text-sm font-semibold hover:bg-slate-50">{saved ? "Saved ✓" : "Save draft"}</button>
          <button onClick={() => window.print()} className="rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-indigo-700">Download PDF ↗</button>
        </div>
      </div>
    </header>

    <div className="mx-auto max-w-[1500px] px-4 py-7 sm:px-6">
      <div className="mb-6 flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <div><p className="mb-2 text-xs font-bold uppercase tracking-[0.2em] text-indigo-600">Simple. Professional. ATS-ready.</p><h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">Build your next opportunity.</h1><p className="mt-2 text-sm text-slate-500">Fill in your details and watch your CV come together in real time.</p></div>
        <div className="w-full rounded-2xl border border-slate-200 bg-white p-3 md:max-w-xs"><div className="mb-2 flex justify-between text-xs font-semibold"><span>CV completeness</span><span className="text-indigo-600">{completeness}%</span></div><div className="h-2 overflow-hidden rounded-full bg-slate-100"><div className="h-full rounded-full bg-indigo-600 transition-all" style={{ width: `${completeness}%` }} /></div></div>
      </div>

      <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,0.95fr)_minmax(520px,1.05fr)]">
        <section className="min-w-0 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="border-b border-slate-200 px-5 pt-5">
            <div className="mb-4 flex items-center justify-between"><div><h2 className="font-bold">Your information</h2><p className="mt-1 text-xs text-slate-500">You can edit every section at any time.</p></div><span className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700">Step-by-step</span></div>
            <div className="flex gap-1 overflow-x-auto pb-0">{tabs.map(t => <button key={t.id} onClick={() => setActiveTab(t.id)} className={`whitespace-nowrap border-b-2 px-3 py-2.5 text-xs font-semibold transition ${activeTab === t.id ? "border-indigo-600 text-indigo-700" : "border-transparent text-slate-500 hover:text-slate-800"}`}>{t.name}</button>)}</div>
          </div>
          <div className="space-y-5 p-5">
            {activeTab === "personal" && <><div className="grid gap-4 sm:grid-cols-2"><Field label="Full name" value={cv.name} onChange={v => update("name",v)} /><Field label="Professional title" value={cv.title} onChange={v => update("title",v)} /><Field label="Email address" value={cv.email} onChange={v => update("email",v)} /><Field label="Phone number" value={cv.phone} onChange={v => update("phone",v)} /><Field label="Location" value={cv.location} onChange={v => update("location",v)} /><Field label="LinkedIn / Portfolio" value={cv.website} onChange={v => update("website",v)} /></div><p className="rounded-xl bg-indigo-50 p-3 text-xs leading-5 text-indigo-800">Tip: Use a professional email address and include your city/country. A full street address is usually unnecessary.</p></>}
            {activeTab === "summary" && <><Field label="Professional summary" value={cv.summary} onChange={v => update("summary",v)} multiline /><p className="text-xs leading-5 text-slate-500">Aim for 2–4 concise sentences. Mention your experience, strongest skills, and the value you bring.</p></>}
            {activeTab === "experience" && <>{cv.experience.map((x,i) => <div key={i} className="space-y-3 rounded-xl border border-slate-200 p-4"><div className="flex items-center justify-between"><h3 className="text-sm font-bold">Position {i+1}</h3><button onClick={() => setCv(old => ({...old, experience: old.experience.filter((_,n)=>n!==i)}))} className="text-xs font-semibold text-rose-600">Remove</button></div><div className="grid gap-3 sm:grid-cols-2"><Field label="Job title" value={x.role} onChange={v=>updateExp(i,"role",v)} /><Field label="Company" value={x.company} onChange={v=>updateExp(i,"company",v)} /><Field label="Location" value={x.location} onChange={v=>updateExp(i,"location",v)} /><div className="grid grid-cols-2 gap-2"><Field label="Start" value={x.start} onChange={v=>updateExp(i,"start",v)} /><Field label="End" value={x.end} onChange={v=>updateExp(i,"end",v)} /></div></div><Field label="Achievements & responsibilities (one per line)" value={x.bullets} onChange={v=>updateExp(i,"bullets",v)} multiline /></div>)}<button onClick={addExperience} className="w-full rounded-xl border border-dashed border-indigo-300 py-3 text-sm font-semibold text-indigo-700 hover:bg-indigo-50">+ Add experience</button></>}
            {activeTab === "education" && <>{cv.education.map((x,i)=><div key={i} className="space-y-3 rounded-xl border border-slate-200 p-4"><div className="flex items-center justify-between"><h3 className="text-sm font-bold">Education {i+1}</h3><button onClick={()=>setCv(old=>({...old,education:old.education.filter((_,n)=>n!==i)}))} className="text-xs font-semibold text-rose-600">Remove</button></div><div className="grid gap-3 sm:grid-cols-2"><Field label="Degree / qualification" value={x.degree} onChange={v=>updateEdu(i,"degree",v)} /><Field label="Institution" value={x.school} onChange={v=>updateEdu(i,"school",v)} /><Field label="Location" value={x.location} onChange={v=>updateEdu(i,"location",v)} /><div className="grid grid-cols-2 gap-2"><Field label="Start" value={x.start} onChange={v=>updateEdu(i,"start",v)} /><Field label="End" value={x.end} onChange={v=>updateEdu(i,"end",v)} /></div></div><Field label="Additional details" value={x.details} onChange={v=>updateEdu(i,"details",v)} /></div>)}<button onClick={addEducation} className="w-full rounded-xl border border-dashed border-indigo-300 py-3 text-sm font-semibold text-indigo-700 hover:bg-indigo-50">+ Add education</button></>}
            {activeTab === "skills" && <><Field label="Skills (separate with commas)" value={cv.skills} onChange={v=>update("skills",v)} multiline /><p className="text-xs leading-5 text-slate-500">Prioritize skills that are relevant to the job you are applying for. Use the exact terminology from the job description when it truthfully describes your abilities.</p></>}
            {activeTab === "extras" && <><Field label="Certifications (one per line)" value={cv.certifications} onChange={v=>update("certifications",v)} multiline /><Field label="Languages" value={cv.languages} onChange={v=>update("languages",v)} multiline /></>}
            <div className="flex items-center justify-between border-t border-slate-100 pt-4"><button disabled={tabs.findIndex(t=>t.id===activeTab)===0} onClick={()=>setActiveTab(tabs[Math.max(0,tabs.findIndex(t=>t.id===activeTab)-1)].id)} className="rounded-xl px-3 py-2 text-sm font-semibold text-slate-500 disabled:opacity-30">← Back</button><button onClick={()=>setActiveTab(tabs[Math.min(tabs.length-1,tabs.findIndex(t=>t.id===activeTab)+1)].id)} className="rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white hover:bg-slate-700">Next section →</button></div>
          </div>
        </section>

        <section className="min-w-0 xl:sticky xl:top-[82px]">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-3"><div><h2 className="font-bold">Live CV preview</h2><p className="mt-1 text-xs text-slate-500">Your changes appear here instantly.</p></div><div className="flex rounded-xl border border-slate-200 bg-white p-1"><button onClick={()=>setTemplate("classic")} className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${template==="classic"?"bg-indigo-600 text-white":"text-slate-500"}`}>Classic</button><button onClick={()=>setTemplate("modern")} className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${template==="modern"?"bg-indigo-600 text-white":"text-slate-500"}`}>Modern</button></div></div>
          <article id="cv-paper" className={`cv-paper mx-auto min-h-[760px] max-w-[850px] bg-white p-8 shadow-xl sm:p-10 ${template==="modern"?"modern-template":""}`}>
            <div className={template==="modern"?"border-l-4 border-indigo-600 pl-5":""}>
              <h1 className="text-[30px] font-extrabold leading-tight tracking-tight text-slate-900">{cv.name || "Your Name"}</h1>
              <p className="mt-1 text-base font-semibold text-indigo-700">{cv.title}</p>
              <p className="mt-3 flex flex-wrap gap-x-3 gap-y-1 text-[10px] text-slate-600">{[cv.email,cv.phone,cv.location,cv.website].filter(Boolean).map((v,i)=><span key={i}>{v}</span>)}</p>
            </div>
            {cv.summary && <section className="mt-7"><SectionTitle>Professional Summary</SectionTitle><p className="whitespace-pre-line text-[11px] leading-[1.65] text-slate-700">{cv.summary}</p></section>}
            {cv.experience.some(x=>x.role||x.company) && <section className="mt-6"><SectionTitle>Professional Experience</SectionTitle><div className="space-y-4">{cv.experience.filter(x=>x.role||x.company).map((x,i)=><div key={i}><div className="flex flex-wrap items-baseline justify-between gap-x-3"><h3 className="text-[12px] font-bold text-slate-900">{x.role}</h3><span className="text-[10px] text-slate-500">{[x.start,x.end].filter(Boolean).join(" – ")}</span></div><p className="mt-0.5 text-[11px] font-semibold text-slate-700">{[x.company,x.location].filter(Boolean).join(" | ")}</p>{lines(x.bullets).length>0&&<ul className="mt-1 list-disc space-y-0.5 pl-4 text-[10.5px] leading-[1.55] text-slate-700">{lines(x.bullets).map((b,j)=><li key={j}>{b}</li>)}</ul>}</div>)}</div></section>}
            {cv.education.some(x=>x.degree||x.school) && <section className="mt-6"><SectionTitle>Education</SectionTitle><div className="space-y-3">{cv.education.filter(x=>x.degree||x.school).map((x,i)=><div key={i}><div className="flex flex-wrap items-baseline justify-between gap-x-3"><h3 className="text-[11px] font-bold">{x.degree}</h3><span className="text-[10px] text-slate-500">{[x.start,x.end].filter(Boolean).join(" – ")}</span></div><p className="text-[11px] text-slate-700">{[x.school,x.location].filter(Boolean).join(" | ")}</p>{x.details&&<p className="mt-0.5 text-[10px] text-slate-600">{x.details}</p>}</div>)}</div></section>}
            {cv.skills && <section className="mt-6"><SectionTitle>Skills</SectionTitle><p className="text-[10.5px] leading-[1.7] text-slate-700">{cv.skills.split(",").map(s=>s.trim()).filter(Boolean).join("  •  ")}</p></section>}
            {cv.certifications && <section className="mt-6"><SectionTitle>Certifications</SectionTitle><ul className="list-disc space-y-0.5 pl-4 text-[10.5px] text-slate-700">{lines(cv.certifications).map((x,i)=><li key={i}>{x}</li>)}</ul></section>}
            {cv.languages && <section className="mt-6"><SectionTitle>Languages</SectionTitle><p className="whitespace-pre-line text-[10.5px] text-slate-700">{cv.languages}</p></section>}
          </article>
          <p className="mx-auto mt-3 max-w-[850px] text-center text-[11px] leading-5 text-slate-500">ATS tip: Keep formatting simple, use standard section headings, and tailor your skills and achievements to each role.</p>
        </section>
      </div>
      <footer className="mt-10 border-t border-slate-200 py-6 text-center text-xs text-slate-400">ResumeCraft · Your information stays in this browser unless you choose to share it.</footer>
    </div>
  </main>;
}
