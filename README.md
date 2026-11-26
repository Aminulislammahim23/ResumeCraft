# ResumeCraft — ATS CV Maker

A working Next.js + Tailwind CSS starter for an ATS-conscious CV builder.

## Features
- Guided sections for personal details, summary, experience, education, skills and extras
- Live CV preview
- Classic and Modern visual themes
- Add/remove experience and education entries
- Browser-local draft saving (no account or server required)
- Print dialog / Save as PDF
- CV completeness indicator
- Print stylesheet isolates the CV for a clean PDF export

## Run locally
Requires Node.js 20.9+.

```bash
npm install
npm run dev
```
Open http://localhost:3000.

## Build
```bash
npm run build
npm start
```

## Notes and next steps
- The sample content is demo data; replace it with your own details.
- Drafts are stored in the current browser using localStorage. Clearing browser data removes them.
- PDF export uses the browser print dialog. Choose “Save as PDF” and A4 paper.
- This starter uses ATS-conscious structure, but no layout can guarantee compatibility with every ATS.
- AI writing, job-description matching, authentication, cloud sync, multilingual support and a server-side PDF pipeline are not connected yet. Add these with an API route and a secured server-side API key before production.
