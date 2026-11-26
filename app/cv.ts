export type Experience = { role: string; company: string; location: string; start: string; end: string; bullets: string };
export type Education = { degree: string; school: string; location: string; start: string; end: string; details: string };
export type CV = {
  name: string; title: string; email: string; phone: string; location: string; website: string;
  summary: string; skills: string; experience: Experience[]; education: Education[];
  certifications: string; languages: string;
  /** Resume & traditional CV */
  photo?: string;
  /** Traditional CV only */
  dob?: string; nationality?: string;
};

export type DocMode = "resume" | "cv-traditional" | "cv-ats";
export type Template = "classic" | "modern";

export const modeMeta: Record<DocMode, { label: string; detail: string; noun: string; eyebrow: string; photo: boolean; personal: boolean; tip: string }> = {
  resume: {
    label: "Resume", detail: "Concise · 1–2 pages", noun: "resume", eyebrow: "Concise. Targeted. Impactful.", photo: true, personal: false,
    tip: "Resume tip: Keep it to one page if you have under 10 years of experience, and lead every bullet with a result. A friendly, professional photo adds a personal touch.",
  },
  "cv-traditional": {
    label: "Traditional CV", detail: "With photo", noun: "CV", eyebrow: "Classic. Personal. Complete.", photo: true, personal: true,
    tip: "Traditional CV tip: Use a recent, professional headshot with a plain background. Skip photos when applying through online job portals.",
  },
  "cv-ats": {
    label: "ATS-optimised CV", detail: "No photo", noun: "CV", eyebrow: "Simple. Professional. ATS-ready.", photo: false, personal: false,
    tip: "ATS tip: Keep formatting simple, use standard section headings, and tailor your skills and achievements to each role.",
  },
};

export const blank: CV = {
  name: "Alex Morgan", title: "Marketing Specialist", email: "alex.morgan@email.com",
  phone: "+1 555 010 2020", location: "New York, NY", website: "linkedin.com/in/alexmorgan",
  summary: "Results-driven professional with experience delivering measurable outcomes through thoughtful planning, collaboration, and continuous improvement. Skilled at translating business goals into practical solutions and communicating clearly with cross-functional teams.",
  skills: "Project management, Communication, Data analysis, Stakeholder management, Microsoft Excel, Research",
  experience: [{ role: "Marketing Coordinator", company: "Bright Studio", location: "New York, NY", start: "2022", end: "Present", bullets: "Coordinated multi-channel campaigns and tracked performance against monthly objectives.\nAnalyzed campaign data and shared actionable recommendations with the team.\nPartnered with sales and creative teams to deliver projects on schedule." }],
  education: [{ degree: "B.A. in Communications", school: "City University", location: "New York, NY", start: "2018", end: "2022", details: "Relevant coursework: Digital Marketing, Business Communication" }],
  certifications: "Google Analytics Certification\nHubSpot Content Marketing",
  languages: "English (Native), Spanish (Intermediate)",
};

export const STORAGE_KEY = "resumecraft-cv";

export function lines(value: string) { return value.split("\n").map(x => x.trim()).filter(Boolean); }

/** Center-crops an uploaded image to a 3:4 portrait and compresses it so it fits comfortably in localStorage. */
export async function toPhotoDataUrl(file: File): Promise<string> {
  const url = URL.createObjectURL(file);
  try {
    const img = new Image();
    img.src = url;
    await img.decode();
    const W = 360, H = 480;
    const scale = Math.max(W / img.naturalWidth, H / img.naturalHeight);
    const sw = W / scale, sh = H / scale;
    const canvas = document.createElement("canvas");
    canvas.width = W; canvas.height = H;
    canvas.getContext("2d")!.drawImage(img, (img.naturalWidth - sw) / 2, (img.naturalHeight - sh) / 2, sw, sh, 0, 0, W, H);
    return canvas.toDataURL("image/jpeg", 0.85);
  } finally {
    URL.revokeObjectURL(url);
  }
}
