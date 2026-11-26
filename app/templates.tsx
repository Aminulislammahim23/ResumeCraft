import { lines, type CV } from "./cv";

/* ============================================================
   Palettes
   ============================================================ */
export type Palette = { id: string; name: string; primary: string; accent: string; soft: string; dark: string };

export const palettes: Palette[] = [
  { id: "indigo",  name: "Indigo Dusk",      primary: "#4f46e5", accent: "#8b5cf6", soft: "#eef2ff", dark: "#1e1b4b" },
  { id: "ocean",   name: "Ocean Breeze",     primary: "#0284c7", accent: "#06b6d4", soft: "#f0f9ff", dark: "#0c4a6e" },
  { id: "emerald", name: "Emerald Mint",     primary: "#059669", accent: "#14b8a6", soft: "#ecfdf5", dark: "#064e3b" },
  { id: "forest",  name: "Forest Lime",      primary: "#166534", accent: "#65a30d", soft: "#f0fdf4", dark: "#052e16" },
  { id: "teal",    name: "Teal & Coral",     primary: "#0f766e", accent: "#f97360", soft: "#f0fdfa", dark: "#134e4a" },
  { id: "navy",    name: "Navy & Gold",      primary: "#1e3a8a", accent: "#ca8a04", soft: "#eff6ff", dark: "#172554" },
  { id: "sky",     name: "Sky & Peach",      primary: "#0284c7", accent: "#fb923c", soft: "#f0f9ff", dark: "#082f49" },
  { id: "plum",    name: "Plum Blossom",     primary: "#9333ea", accent: "#db2777", soft: "#faf5ff", dark: "#3b0764" },
  { id: "berry",   name: "Berry Violet",     primary: "#be185d", accent: "#7c3aed", soft: "#fdf2f8", dark: "#500724" },
  { id: "rose",    name: "Rose Sunset",      primary: "#e11d48", accent: "#f97316", soft: "#fff1f2", dark: "#4c0519" },
  { id: "crimson", name: "Crimson Charcoal", primary: "#b91c1c", accent: "#475569", soft: "#fef2f2", dark: "#1f2937" },
  { id: "copper",  name: "Copper Clay",      primary: "#c2410c", accent: "#a16207", soft: "#fff7ed", dark: "#431407" },
  { id: "amber",   name: "Amber Honey",      primary: "#b45309", accent: "#e0a100", soft: "#fffbeb", dark: "#3b1d06" },
  { id: "slate",   name: "Slate Steel",      primary: "#334155", accent: "#0ea5e9", soft: "#f1f5f9", dark: "#0f172a" },
  { id: "mono",    name: "Monochrome",       primary: "#111827", accent: "#6b7280", soft: "#f3f4f6", dark: "#030712" },
];
export const paletteById = (id: string) => palettes.find(p => p.id === id) ?? palettes[0];

/* ============================================================
   Templates
   ============================================================ */
type Layout = "sidebar-dark" | "sidebar-light" | "sidebar-right" | "banner" | "gradient" | "split" | "labels" | "timeline" | "blocks" | "serif" | "monogram" | "underline" | "columns";
type Font = "sans" | "serif" | "grotesk";
export type Category = "Sidebar" | "Header" | "Minimal" | "Elegant" | "Creative";
export type ResumeTemplate = { id: string; name: string; layout: Layout; palette: string; font: Font; category: Category };

const cat: Record<Layout, Category> = {
  "sidebar-dark": "Sidebar", "sidebar-light": "Sidebar", "sidebar-right": "Sidebar",
  banner: "Header", gradient: "Header", split: "Header", monogram: "Header",
  labels: "Minimal", underline: "Minimal", columns: "Minimal",
  serif: "Elegant", timeline: "Creative", blocks: "Creative",
};
const t = (name: string, layout: Layout, palette: string, font: Font = "sans"): ResumeTemplate =>
  ({ id: name.toLowerCase().replace(/\s+/g, "-"), name, layout, palette, font, category: cat[layout] });

export const resumeTemplates: ResumeTemplate[] = [
  t("Aurora", "sidebar-dark", "indigo"),
  t("Meridian", "banner", "ocean"),
  t("Sage", "sidebar-light", "emerald"),
  t("Monarch", "serif", "navy", "serif"),
  t("Coral", "split", "teal"),
  t("Graphite", "labels", "slate"),
  t("Horizon", "gradient", "sky"),
  t("Lagoon", "timeline", "ocean"),
  t("Ember", "blocks", "rose", "grotesk"),
  t("Orchid", "monogram", "berry"),
  t("Velvet", "sidebar-dark", "plum", "grotesk"),
  t("Tidal", "sidebar-right", "ocean"),
  t("Summit", "banner", "navy", "serif"),
  t("Copperline", "underline", "copper"),
  t("Metro", "columns", "slate", "grotesk"),
  t("Citrus", "gradient", "amber", "grotesk"),
  t("Ivy", "serif", "forest", "serif"),
  t("Sapphire", "timeline", "indigo", "grotesk"),
  t("Blush", "sidebar-light", "rose", "serif"),
  t("Nordic", "labels", "mono", "grotesk"),
  t("Atlas", "split", "navy", "grotesk"),
  t("Pulse", "blocks", "plum"),
  t("Onyx", "sidebar-dark", "mono"),
  t("Bloom", "monogram", "crimson", "grotesk"),
  t("Royal", "banner", "plum", "grotesk"),
  t("Fresh", "sidebar-right", "forest", "grotesk"),
  t("Prestige", "serif", "crimson", "serif"),
  t("Spark", "gradient", "berry"),
  t("Harbor", "timeline", "teal"),
  t("Zen", "labels", "emerald", "serif"),
];
export const templateById = (id: string) => resumeTemplates.find(x => x.id === id) ?? resumeTemplates[0];
export const categories: ("All" | Category)[] = ["All", "Sidebar", "Header", "Minimal", "Elegant", "Creative"];

/* ============================================================
   Rendering helpers
   ============================================================ */
const fontVar: Record<Font, string> = { sans: "var(--font-inter)", serif: "var(--font-playfair)", grotesk: "var(--font-grotesk)" };
/** Hex colour + alpha (0–1) → 8-digit hex */
const a = (hex: string, alpha: number) => hex + Math.round(alpha * 255).toString(16).padStart(2, "0");

type Data = ReturnType<typeof prep>;
function prep(cv: CV) {
  const span = (s: string, e: string) => [s, e].filter(Boolean).join(" – ");
  return {
    name: cv.name || "Your Name",
    initials: (cv.name || "Your Name").split(/\s+/).filter(Boolean).slice(0, 2).map(w => w[0]?.toUpperCase()).join(""),
    title: cv.title,
    photo: cv.photo,
    contact: [cv.email, cv.phone, cv.location, cv.website].filter(Boolean),
    summary: cv.summary.trim(),
    exp: cv.experience.filter(x => x.role || x.company).map(x => ({ ...x, dates: span(x.start, x.end), items: lines(x.bullets) })),
    edu: cv.education.filter(x => x.degree || x.school).map(x => ({ ...x, dates: span(x.start, x.end) })),
    skills: cv.skills.split(",").map(s => s.trim()).filter(Boolean),
    certs: lines(cv.certifications),
    langs: cv.languages.split(/[,\n]/).map(s => s.trim()).filter(Boolean),
  };
}

/** Layout roots grow to fill the page so sidebars and backgrounds reach the bottom. */
const fill: React.CSSProperties = { flex: "1 1 auto" };

type Theme = { p: Palette; fh: string; font: Font };
type HeadingVariant = "rule" | "bar" | "pill" | "label" | "serif" | "underline" | "side-dark" | "side-light";

function Heading({ v, t, children }: { v: HeadingVariant; t: Theme; children: React.ReactNode }) {
  const { p, fh } = t;
  const serifish = t.font === "serif";
  switch (v) {
    case "rule":
      return <h2 className={`mb-3 border-b pb-1.5 ${serifish ? "text-[13px] font-bold tracking-[0.04em]" : "text-[11px] font-bold uppercase tracking-[0.16em]"}`} style={{ color: p.primary, borderColor: a(p.primary, 0.25), fontFamily: fh }}>{children}</h2>;
    case "bar":
      return <h2 className="mb-3 flex items-center gap-2.5 text-[11px] font-bold uppercase tracking-[0.16em]" style={{ color: p.dark, fontFamily: fh }}><span className="h-[3px] w-5 rounded-full" style={{ background: p.accent }} />{children}</h2>;
    case "pill":
      return <h2 className="mb-3 inline-block rounded-md px-2.5 py-1 text-[10.5px] font-bold uppercase tracking-[0.14em] text-white" style={{ background: `linear-gradient(90deg, ${p.primary}, ${a(p.primary, 0.82)})`, fontFamily: fh }}>{children}</h2>;
    case "label":
      return <h2 className={`pt-0.5 ${serifish ? "text-[13px] font-bold italic" : "text-[10.5px] font-bold uppercase tracking-[0.16em]"}`} style={{ color: p.primary, fontFamily: fh }}>{children}</h2>;
    case "serif":
      return <h2 className="mb-3 flex items-center gap-3 text-[14px] font-medium italic" style={{ color: p.dark, fontFamily: fh }}><span className="h-px flex-1" style={{ background: a(p.primary, 0.35) }} />{children}<span className="h-px flex-1" style={{ background: a(p.primary, 0.35) }} /></h2>;
    case "underline":
      return <h2 className="mb-3 text-[12px] font-extrabold uppercase tracking-[0.1em]" style={{ color: p.dark, fontFamily: fh }}>{children}<span className="mt-1 block h-[3px] w-8 rounded-full" style={{ background: `linear-gradient(90deg, ${p.primary}, ${p.accent})` }} /></h2>;
    case "side-dark":
      return <h2 className="mb-3 border-b border-white/20 pb-1.5 text-[10.5px] font-bold uppercase tracking-[0.18em] text-white" style={{ fontFamily: fh }}>{children}</h2>;
    case "side-light":
      return <h2 className="mb-3 flex items-center gap-2 text-[10.5px] font-bold uppercase tracking-[0.18em]" style={{ color: p.primary, fontFamily: fh }}><span className="h-1.5 w-1.5 rotate-45" style={{ background: p.accent }} />{children}</h2>;
  }
}

function Name({ d, t, color, size = 32, className = "" }: { d: Data; t: Theme; color?: string; size?: number; className?: string }) {
  return <h1 className={`leading-[1.05] ${t.font === "serif" ? "font-bold" : "font-extrabold tracking-tight"} ${className}`} style={{ fontFamily: t.fh, fontSize: size, color: color ?? t.p.dark }}>{d.name}</h1>;
}

function Bullets({ items, t, dark = false }: { items: string[]; t: Theme; dark?: boolean }) {
  if (!items.length) return null;
  return <ul className="mt-1.5 space-y-1">{items.map((b, j) =>
    <li key={j} className={`flex gap-2 text-[10.5px] leading-[1.55] ${dark ? "text-white/80" : "text-slate-700"}`}><span className="mt-[6px] h-1 w-1 shrink-0 rounded-full" style={{ background: t.p.accent }} />{b}</li>)}
  </ul>;
}

function Job({ x, t }: { x: Data["exp"][number]; t: Theme }) {
  return <div className="avoid-break">
    <div className="flex flex-wrap items-baseline justify-between gap-x-3">
      <h3 className="text-[12px] font-bold" style={{ color: t.p.dark }}>{x.role}</h3>
      <span className="text-[10px] font-medium text-slate-500">{x.dates}</span>
    </div>
    <p className="mt-0.5 text-[11px] font-semibold" style={{ color: t.p.primary }}>{[x.company, x.location].filter(Boolean).join(" · ")}</p>
    <Bullets items={x.items} t={t} />
  </div>;
}

function School({ x, t }: { x: Data["edu"][number]; t: Theme }) {
  return <div className="avoid-break">
    <div className="flex flex-wrap items-baseline justify-between gap-x-3">
      <h3 className="text-[11.5px] font-bold" style={{ color: t.p.dark }}>{x.degree}</h3>
      <span className="text-[10px] font-medium text-slate-500">{x.dates}</span>
    </div>
    <p className="text-[11px] text-slate-700">{[x.school, x.location].filter(Boolean).join(" · ")}</p>
    {x.details && <p className="mt-0.5 text-[10px] text-slate-500">{x.details}</p>}
  </div>;
}

/** Vertical timeline wrapper for a list of entries */
function Timeline({ t, children }: { t: Theme; children: React.ReactNode[] }) {
  return <div className="relative space-y-4 pl-6">
    <span className="absolute bottom-1 left-[5px] top-1.5 w-px" style={{ background: a(t.p.primary, 0.3) }} />
    {children.map((c, i) => <div key={i} className="relative">
      <span className="absolute -left-6 top-[3px] h-[11px] w-[11px] rounded-full border-2 bg-white" style={{ borderColor: i === 0 ? t.p.accent : t.p.primary }} />
      {c}
    </div>)}
  </div>;
}

/** Profile photo styled per template. Renders nothing when no photo was uploaded. */
function Photo({ d, size, shape = "circle", ring, className = "" }: { d: Data; size: number; shape?: "circle" | "portrait" | "rounded"; ring?: string; className?: string }) {
  if (!d.photo) return null;
  const radius = shape === "circle" ? "rounded-full" : shape === "portrait" ? "rounded-xl" : "rounded-2xl";
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={d.photo} alt={d.name} className={`shrink-0 object-cover ${radius} ${className}`} style={{ width: size, height: shape === "portrait" ? Math.round(size * 1.25) : size, boxShadow: ring }} />;
}
/** Double ring: a gap in `inner` colour, then an `outer` coloured ring. */
const ringOf = (inner: string, outer: string) => `0 0 0 3px ${inner}, 0 0 0 5px ${outer}`;

type SecProps = { d: Data; t: Theme; h: HeadingVariant };

const Summary = ({ d, t, h, title = "Profile" }: SecProps & { title?: string }) => d.summary ? <section data-cv-block><Heading v={h} t={t}>{title}</Heading><p className="whitespace-pre-line text-[11px] leading-[1.7] text-slate-700">{d.summary}</p></section> : null;

const ExperienceSec = ({ d, t, h, timeline = false }: SecProps & { timeline?: boolean }) => d.exp.length ? <section data-cv-block>
  <Heading v={h} t={t}>Experience</Heading>
  {timeline ? <Timeline t={t}>{d.exp.map((x, i) => <Job key={i} x={x} t={t} />)}</Timeline> : <div className="space-y-4">{d.exp.map((x, i) => <Job key={i} x={x} t={t} />)}</div>}
</section> : null;

const EducationSec = ({ d, t, h, timeline = false }: SecProps & { timeline?: boolean }) => d.edu.length ? <section data-cv-block>
  <Heading v={h} t={t}>Education</Heading>
  {timeline ? <Timeline t={t}>{d.edu.map((x, i) => <School key={i} x={x} t={t} />)}</Timeline> : <div className="space-y-3">{d.edu.map((x, i) => <School key={i} x={x} t={t} />)}</div>}
</section> : null;

type SkillStyle = "chips" | "chips-dark" | "outline" | "inline" | "list";
function SkillItems({ items, t, s }: { items: string[]; t: Theme; s: SkillStyle }) {
  const { p } = t;
  if (s === "inline") return <p className="text-[10.5px] leading-[1.8] text-slate-700">{items.join("  ·  ")}</p>;
  if (s === "list") return <ul className="space-y-1">{items.map((x, i) => <li key={i} className="flex items-center gap-2 text-[10.5px] text-slate-700"><span className="h-1 w-1 rounded-full" style={{ background: p.accent }} />{x}</li>)}</ul>;
  return <div className="flex flex-wrap gap-1.5">{items.map((x, i) =>
    <span key={i} className={`rounded-md px-2 py-[3px] text-[10px] font-medium ${s === "chips-dark" ? "bg-white/12 text-white" : ""}`}
      style={s === "chips" ? { background: p.soft, color: p.primary } : s === "outline" ? { border: `1px solid ${a(p.primary, 0.35)}`, color: p.dark } : { background: "rgba(255,255,255,0.12)" }}>{x}</span>)}
  </div>;
}

const SkillsSec = ({ d, t, h, s }: SecProps & { s: SkillStyle }) => d.skills.length ? <section data-cv-block><Heading v={h} t={t}>Skills</Heading><SkillItems items={d.skills} t={t} s={s} /></section> : null;
const LangSec = ({ d, t, h, dark = false }: SecProps & { dark?: boolean }) => d.langs.length ? <section data-cv-block><Heading v={h} t={t}>Languages</Heading><ul className="space-y-1">{d.langs.map((x, i) => <li key={i} className={`text-[10.5px] ${dark ? "text-white/80" : "text-slate-700"}`}>{x}</li>)}</ul></section> : null;
const CertSec = ({ d, t, h, dark = false }: SecProps & { dark?: boolean }) => d.certs.length ? <section data-cv-block><Heading v={h} t={t}>Certifications</Heading><Bullets items={d.certs} t={t} dark={dark} /></section> : null;
const ContactSec = ({ d, t, h, dark = false }: SecProps & { dark?: boolean }) => d.contact.length ? <section data-cv-block><Heading v={h} t={t}>Contact</Heading><ul className="space-y-1.5">{d.contact.map((x, i) => <li key={i} className={`break-words text-[10.5px] ${dark ? "text-white/80" : "text-slate-700"}`}>{x}</li>)}</ul></section> : null;

const ContactRow = ({ d, className = "", sep = "·", style }: { d: Data; className?: string; sep?: string; style?: React.CSSProperties }) =>
  <p className={`flex flex-wrap gap-x-2 gap-y-1 text-[10.5px] ${className}`} style={style}>{d.contact.map((x, i) => <span key={i} className="flex gap-2">{i > 0 && <span className="opacity-50">{sep}</span>}{x}</span>)}</p>;

/* ============================================================
   Layouts
   ============================================================ */
function SidebarLayout({ d, t, variant }: { d: Data; t: Theme; variant: "dark" | "light" | "right" }) {
  const { p } = t;
  const dark = variant === "dark";
  const sideH: HeadingVariant = dark ? "side-dark" : "side-light";
  const mainH: HeadingVariant = variant === "dark" ? "rule" : variant === "light" ? "bar" : "underline";
  const aside = (
    <aside key="aside" className={`w-[33%] shrink-0 space-y-6 px-7 py-9 ${dark ? "text-white" : ""}`}
      style={dark ? { background: `linear-gradient(180deg, ${p.dark}, ${a(p.dark, 0.94)})` } : variant === "right" ? { background: p.soft, borderLeft: `4px solid ${p.primary}` } : { background: p.soft }}>
      {dark && d.photo && <div data-cv-block><Photo d={d} size={108} ring={ringOf(p.dark, a("#ffffff", 0.35))} /></div>}
      {dark && !d.photo && <div data-cv-block className="grid h-16 w-16 place-items-center rounded-full text-[22px] font-bold text-white ring-2 ring-white/25" style={{ background: `linear-gradient(135deg, ${p.primary}, ${p.accent})`, fontFamily: t.fh }}>{d.initials}</div>}
      {variant === "light" && <div data-cv-block><Photo d={d} size={100} ring={ringOf(p.soft, p.primary)} className="mb-5" /><Name d={d} t={t} size={28} /><p className="mt-2 text-[12.5px] font-semibold" style={{ color: p.primary }}>{d.title}</p><span className="mt-4 block h-[3px] w-10 rounded-full" style={{ background: p.accent }} /></div>}
      {variant === "right" && d.photo && <div data-cv-block><Photo d={d} size={128} shape="portrait" ring={`0 12px 24px -12px ${a(p.dark, 0.5)}`} /></div>}
      <ContactSec d={d} t={t} h={sideH} dark={dark} />
      <SkillsSec d={d} t={t} h={sideH} s={dark ? "chips-dark" : variant === "right" ? "list" : "outline"} />
      <LangSec d={d} t={t} h={sideH} dark={dark} />
      <CertSec d={d} t={t} h={sideH} dark={dark} />
    </aside>
  );
  const main = (
    <div key="main" className="min-w-0 flex-1 space-y-6 px-9 py-9">
      {variant !== "light" && <header data-cv-block>
        <Name d={d} t={t} size={34} />
        <p className="mt-1.5 text-[14px] font-semibold" style={{ color: p.primary }}>{d.title}</p>
        {variant === "right" && <span className="mt-3 block h-1 w-14 rounded-full" style={{ background: `linear-gradient(90deg, ${p.primary}, ${p.accent})` }} />}
      </header>}
      <Summary d={d} t={t} h={mainH} />
      <ExperienceSec d={d} t={t} h={mainH} />
      <EducationSec d={d} t={t} h={mainH} />
    </div>
  );
  return <div className="flex" style={fill}>{variant === "right" ? [main, aside] : [aside, main]}</div>;
}

function BannerLayout({ d, t }: { d: Data; t: Theme }) {
  const { p } = t;
  return <div style={fill}>
    <header data-cv-block className="relative overflow-hidden px-10 pb-9 pt-10 text-white" style={{ background: p.dark }}>
      <span className="absolute -right-16 -top-20 h-56 w-56 rounded-full opacity-25" style={{ background: p.accent }} />
      <span className="absolute -right-4 top-16 h-28 w-28 rounded-full opacity-20" style={{ background: p.primary }} />
      <div className="relative flex items-center gap-7">
        <Photo d={d} size={108} ring={ringOf(p.dark, a("#ffffff", 0.45))} />
        <div className="min-w-0">
          <Name d={d} t={t} size={36} color="#fff" />
          <p className="mt-2 text-[14px] font-semibold" style={{ color: a("#ffffff", 0.75) }}>{d.title}</p>
          <ContactRow d={d} className="mt-4 text-white/75" />
        </div>
      </div>
    </header>
    <span className="block h-1.5" style={{ background: `linear-gradient(90deg, ${p.primary}, ${p.accent})` }} />
    <div className="grid grid-cols-[1fr_31%] gap-9 px-10 py-8">
      <div className="space-y-6"><Summary d={d} t={t} h="rule" /><ExperienceSec d={d} t={t} h="rule" /><EducationSec d={d} t={t} h="rule" /></div>
      <div className="space-y-6"><SkillsSec d={d} t={t} h="rule" s="chips" /><LangSec d={d} t={t} h="rule" /><CertSec d={d} t={t} h="rule" /></div>
    </div>
  </div>;
}

function GradientLayout({ d, t }: { d: Data; t: Theme }) {
  const { p } = t;
  return <div style={fill}>
    <header data-cv-block className="relative overflow-hidden rounded-b-[28px] px-10 pb-10 pt-11 text-white" style={{ background: `linear-gradient(120deg, ${p.primary}, ${p.accent})` }}>
      <span className="absolute -bottom-24 -right-10 h-64 w-64 rounded-full border-[28px] border-white/10" />
      <span className="absolute right-40 top-6 h-10 w-10 rounded-full bg-white/10" />
      <div className="relative flex items-center justify-between gap-6">
        <div className="min-w-0">
          <Name d={d} t={t} size={36} color="#fff" />
          <p className="mt-2 text-[14px] font-medium text-white/85">{d.title}</p>
          <ContactRow d={d} className="mt-4 text-white/85" sep="/" />
        </div>
        <Photo d={d} size={112} ring="0 0 0 5px rgba(255,255,255,0.45), 0 16px 30px -12px rgba(0,0,0,0.35)" />
      </div>
    </header>
    <div className="space-y-6 px-10 py-8">
      <Summary d={d} t={t} h="bar" />
      <ExperienceSec d={d} t={t} h="bar" />
      <EducationSec d={d} t={t} h="bar" />
      <div className="grid grid-cols-[1.4fr_1fr] gap-8"><SkillsSec d={d} t={t} h="bar" s="chips" /><div className="space-y-6"><LangSec d={d} t={t} h="bar" /><CertSec d={d} t={t} h="bar" /></div></div>
    </div>
  </div>;
}

function SplitLayout({ d, t }: { d: Data; t: Theme }) {
  const { p } = t;
  return <div className="px-10 py-10" style={fill}>
    <header data-cv-block className="flex items-end justify-between gap-6">
      <div className="flex items-center gap-5"><Photo d={d} size={88} ring={ringOf("#ffffff", p.accent)} /><div><Name d={d} t={t} size={34} /><p className="mt-1.5 text-[14px] font-semibold" style={{ color: p.accent }}>{d.title}</p></div></div>
      <ul className="space-y-0.5 text-right text-[10.5px] text-slate-600">{d.contact.map((x, i) => <li key={i}>{x}</li>)}</ul>
    </header>
    <span className="mb-7 mt-5 block h-[3px] rounded-full" style={{ background: `linear-gradient(90deg, ${p.primary} 0%, ${p.primary} 35%, ${p.accent} 35%, ${p.accent} 50%, ${a(p.primary, 0.15)} 50%)` }} />
    <div className="grid grid-cols-[1fr_30%] gap-8">
      <div className="space-y-6"><Summary d={d} t={t} h="rule" /><ExperienceSec d={d} t={t} h="rule" /></div>
      <div className="space-y-6 border-l pl-6" style={{ borderColor: a(p.primary, 0.15) }}><EducationSec d={d} t={t} h="rule" /><SkillsSec d={d} t={t} h="rule" s="list" /><LangSec d={d} t={t} h="rule" /><CertSec d={d} t={t} h="rule" /></div>
    </div>
  </div>;
}

function LabelsLayout({ d, t }: { d: Data; t: Theme }) {
  const { p } = t;
  const Row = ({ label, children }: { label: string; children: React.ReactNode }) =>
    <section data-cv-block className="grid grid-cols-[120px_1fr] gap-6 border-t pt-4" style={{ borderColor: a(p.dark, 0.1) }}><Heading v="label" t={t}>{label}</Heading><div>{children}</div></section>;
  return <div className="space-y-5 px-12 py-12" style={fill}>
    <header data-cv-block className="flex items-center justify-between gap-6 pb-3">
      <div className="min-w-0">
        <Name d={d} t={t} size={34} />
        <p className="mt-1.5 text-[13.5px] font-medium" style={{ color: p.primary }}>{d.title}</p>
        <ContactRow d={d} className="mt-3 text-slate-500" />
      </div>
      <Photo d={d} size={84} shape="portrait" className="grayscale-[15%]" />
    </header>
    {d.summary && <Row label="Profile"><p className="text-[11px] leading-[1.7] text-slate-700">{d.summary}</p></Row>}
    {d.exp.length > 0 && <Row label="Experience"><div className="space-y-4">{d.exp.map((x, i) => <Job key={i} x={x} t={t} />)}</div></Row>}
    {d.edu.length > 0 && <Row label="Education"><div className="space-y-3">{d.edu.map((x, i) => <School key={i} x={x} t={t} />)}</div></Row>}
    {d.skills.length > 0 && <Row label="Skills"><SkillItems items={d.skills} t={t} s="inline" /></Row>}
    {d.certs.length > 0 && <Row label="Certifications"><Bullets items={d.certs} t={t} /></Row>}
    {d.langs.length > 0 && <Row label="Languages"><p className="text-[10.5px] text-slate-700">{d.langs.join("  ·  ")}</p></Row>}
  </div>;
}

function TimelineLayout({ d, t }: { d: Data; t: Theme }) {
  const { p } = t;
  return <div className="space-y-7 px-10 py-10" style={fill}>
    <header data-cv-block className="flex items-center justify-between gap-6 border-l-[5px] pl-5" style={{ borderColor: p.primary }}>
      <div className="min-w-0">
        <Name d={d} t={t} size={34} />
        <p className="mt-1 text-[14px] font-semibold" style={{ color: p.accent }}>{d.title}</p>
        <ContactRow d={d} className="mt-3 text-slate-500" />
      </div>
      <Photo d={d} size={96} ring={ringOf("#ffffff", p.accent)} />
    </header>
    <Summary d={d} t={t} h="bar" />
    <ExperienceSec d={d} t={t} h="bar" timeline />
    <EducationSec d={d} t={t} h="bar" timeline />
    <div className="grid grid-cols-[1.5fr_1fr_1fr] gap-7 rounded-xl p-5" style={{ background: p.soft }}>
      <SkillsSec d={d} t={t} h="bar" s="outline" /><LangSec d={d} t={t} h="bar" /><CertSec d={d} t={t} h="bar" />
    </div>
  </div>;
}

function BlocksLayout({ d, t }: { d: Data; t: Theme }) {
  const { p } = t;
  return <div className="space-y-6 px-10 py-10" style={fill}>
    <header data-cv-block className="flex items-start justify-between gap-6">
      <div className="min-w-0">
        <Name d={d} t={t} size={44} className="!leading-[0.95]" />
        <p className="mt-2 text-[17px] font-bold" style={{ color: p.primary, fontFamily: t.fh }}>{d.title}</p>
        <div className="mt-4 flex flex-wrap gap-1.5">{d.contact.map((x, i) => <span key={i} className="rounded-full px-2.5 py-1 text-[10px] font-medium" style={{ background: p.soft, color: p.dark }}>{x}</span>)}</div>
      </div>
      <Photo d={d} size={104} shape="portrait" className="mr-2 mt-1 rotate-[3deg]" ring={`8px 8px 0 0 ${p.primary}`} />
    </header>
    <Summary d={d} t={t} h="pill" title="About me" />
    <ExperienceSec d={d} t={t} h="pill" />
    <div className="grid grid-cols-2 gap-8"><EducationSec d={d} t={t} h="pill" /><SkillsSec d={d} t={t} h="pill" s="chips" /></div>
    <div className="grid grid-cols-2 gap-8"><CertSec d={d} t={t} h="pill" /><LangSec d={d} t={t} h="pill" /></div>
  </div>;
}

function SerifLayout({ d, t }: { d: Data; t: Theme }) {
  const { p } = t;
  return <div className="space-y-6 px-12 py-12" style={fill}>
    <header data-cv-block className="text-center">
      <Photo d={d} size={100} ring={ringOf("#ffffff", p.accent)} className="mx-auto mb-5 block" />
      <Name d={d} t={t} size={38} />
      <p className="mt-2 text-[14px] italic" style={{ color: p.primary, fontFamily: t.fh }}>{d.title}</p>
      <div className="mx-auto mt-3 flex w-fit items-center gap-2"><span className="h-px w-10" style={{ background: p.accent }} /><span className="h-1.5 w-1.5 rotate-45" style={{ background: p.accent }} /><span className="h-px w-10" style={{ background: p.accent }} /></div>
      <ContactRow d={d} className="mt-3 justify-center text-slate-500" sep="•" />
    </header>
    <Summary d={d} t={t} h="serif" />
    <ExperienceSec d={d} t={t} h="serif" />
    <EducationSec d={d} t={t} h="serif" />
    <SkillsSec d={d} t={t} h="serif" s="inline" />
    <div className="grid grid-cols-2 gap-8"><CertSec d={d} t={t} h="serif" /><LangSec d={d} t={t} h="serif" /></div>
  </div>;
}

function MonogramLayout({ d, t }: { d: Data; t: Theme }) {
  const { p } = t;
  return <div className="px-10 py-10" style={fill}>
    <header data-cv-block className="flex items-center gap-5">
      {d.photo ? <Photo d={d} size={80} shape="rounded" ring={`0 10px 24px -10px ${a(p.primary, 0.6)}, 0 0 0 3px ${p.soft}`} /> : <div className="grid h-[72px] w-[72px] shrink-0 place-items-center rounded-2xl text-[26px] font-bold text-white shadow-lg" style={{ background: `linear-gradient(135deg, ${p.primary}, ${p.accent})`, fontFamily: t.fh, boxShadow: `0 10px 24px -10px ${a(p.primary, 0.6)}` }}>{d.initials}</div>}
      <div><Name d={d} t={t} size={32} /><p className="mt-1 text-[13.5px] font-semibold" style={{ color: p.primary }}>{d.title}</p></div>
    </header>
    <ContactRow d={d} className="mt-5 rounded-lg px-4 py-2.5" style={{ background: p.soft, color: p.dark }} sep="|" />
    <div className="mt-7 grid grid-cols-[1fr_30%] gap-8">
      <div className="space-y-6"><Summary d={d} t={t} h="underline" /><ExperienceSec d={d} t={t} h="underline" /><EducationSec d={d} t={t} h="underline" /></div>
      <div className="space-y-6"><SkillsSec d={d} t={t} h="underline" s="chips" /><LangSec d={d} t={t} h="underline" /><CertSec d={d} t={t} h="underline" /></div>
    </div>
  </div>;
}

function UnderlineLayout({ d, t }: { d: Data; t: Theme }) {
  const { p } = t;
  return <div className="space-y-6 px-11 py-11" style={fill}>
    <header data-cv-block className="flex items-center justify-between gap-6">
      <div className="min-w-0">
        <Name d={d} t={t} size={38} />
        <span className="mt-3 block h-[5px] w-20 rounded-full" style={{ background: `linear-gradient(90deg, ${p.primary}, ${p.accent})` }} />
        <p className="mt-3 text-[14px] font-semibold" style={{ color: p.primary }}>{d.title}</p>
        <ContactRow d={d} className="mt-2 text-slate-500" />
      </div>
      <Photo d={d} size={104} ring={ringOf("#ffffff", p.primary)} />
    </header>
    <Summary d={d} t={t} h="underline" />
    <ExperienceSec d={d} t={t} h="underline" />
    <EducationSec d={d} t={t} h="underline" />
    <div className="grid grid-cols-[1.4fr_1fr_1fr] gap-7"><SkillsSec d={d} t={t} h="underline" s="outline" /><LangSec d={d} t={t} h="underline" /><CertSec d={d} t={t} h="underline" /></div>
  </div>;
}

function ColumnsLayout({ d, t }: { d: Data; t: Theme }) {
  const { p } = t;
  return <div className="border-t-[10px] px-10 pb-10 pt-9" style={{ ...fill, borderColor: p.primary }}>
    <header data-cv-block className="text-center">
      <Photo d={d} size={92} ring={ringOf("#ffffff", p.primary)} className="mx-auto mb-4 block" />
      <Name d={d} t={t} size={34} />
      <p className="mt-1.5 text-[13px] font-semibold uppercase tracking-[0.25em]" style={{ color: p.accent }}>{d.title}</p>
      <ContactRow d={d} className="mt-3 justify-center text-slate-500" sep="◆" />
    </header>
    <div className="mt-8 grid grid-cols-2 gap-0">
      <div className="space-y-6 pr-7"><Summary d={d} t={t} h="rule" /><ExperienceSec d={d} t={t} h="rule" /></div>
      <div className="space-y-6 border-l pl-7" style={{ borderColor: a(p.primary, 0.15) }}><EducationSec d={d} t={t} h="rule" /><SkillsSec d={d} t={t} h="rule" s="chips" /><CertSec d={d} t={t} h="rule" /><LangSec d={d} t={t} h="rule" /></div>
    </div>
  </div>;
}

/** Renders a resume with the given template and (optional) palette override. */
export function ResumeDoc({ cv, template, paletteId }: { cv: CV; template: ResumeTemplate; paletteId?: string | null }) {
  const d = prep(cv);
  const th: Theme = { p: paletteById(paletteId ?? template.palette), fh: fontVar[template.font], font: template.font };
  const body = { fontFamily: "var(--font-inter)", flex: "1 1 auto", display: "flex", flexDirection: "column" } as const;
  let inner: React.ReactNode;
  switch (template.layout) {
    case "sidebar-dark": inner = <SidebarLayout d={d} t={th} variant="dark" />; break;
    case "sidebar-light": inner = <SidebarLayout d={d} t={th} variant="light" />; break;
    case "sidebar-right": inner = <SidebarLayout d={d} t={th} variant="right" />; break;
    case "banner": inner = <BannerLayout d={d} t={th} />; break;
    case "gradient": inner = <GradientLayout d={d} t={th} />; break;
    case "split": inner = <SplitLayout d={d} t={th} />; break;
    case "labels": inner = <LabelsLayout d={d} t={th} />; break;
    case "timeline": inner = <TimelineLayout d={d} t={th} />; break;
    case "blocks": inner = <BlocksLayout d={d} t={th} />; break;
    case "serif": inner = <SerifLayout d={d} t={th} />; break;
    case "monogram": inner = <MonogramLayout d={d} t={th} />; break;
    case "underline": inner = <UnderlineLayout d={d} t={th} />; break;
    case "columns": inner = <ColumnsLayout d={d} t={th} />; break;
  }
  return <div className="text-slate-800" style={body}>{inner}</div>;
}
