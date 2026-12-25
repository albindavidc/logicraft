# Logicraft — Aptitude Cracker

**Logicraft** is a Neon Noir aptitude preparation platform featuring a structured **77-topic curriculum**, **463 practice problems**, **30 formula cheat sheets** with downloadable packs, **Google Sign-In**, a **global leaderboard**, and **shareable `/:username` profiles** with GitHub-style streak heatmaps.

No AI APIs or chatbots are used in this application.

## Core Sections

- **Quantitative Aptitude**: 37 topics covering Percentages, Ratio & Proportion, Time & Work, SI/CI, Speed & Distance, Number System, Probability, Geometry, Statistics, Progressions, and more.
- **Logical Reasoning**: 22 topics covering Seating Arrangements, Puzzles, Coding-Decoding, Syllogisms, Calendars, Clocks, and Series.
- **Verbal Ability**: 18 topics covering Grammar, Reading Comprehension, Vocabulary, Para Jumbles, and Critical Reasoning.
- **Formula Cheat Sheet (`/formulas`)**: 30 compact reference sheets with KaTeX rendering, 10 high-resolution poster charts, reference tables, worked examples, and per-topic / full-category downloads (`.zip`, printable `.html`, `.md`, `.jpg`/`.png`).
- **Profiles & Streaks (`/:username`)**: Profiles are created exclusively for signed-in users with custom handles, bios, daily contribution heatmaps, active days tracking, and mastery breakdowns.

## Project Structure

```text
├── public/
│   ├── assets/aistudio/         # 10 active formula poster images
│   └── favicon.svg
├── src/
│   ├── components/
│   │   ├── formulas/            # DownloadMenu, FormulaCard, MathFormula, PosterLightbox, ReferenceBlocks
│   │   ├── layout/              # Layout, Sidebar, TopNavbar
│   │   └── profile/             # StreakHeatmap
│   ├── data/
│   │   ├── formulas.ts          # Sheet types, Percentages sheet & combined export
│   │   ├── formulaSheetsQuant.ts
│   │   ├── formulaSheetsExtendedQuant.ts
│   │   ├── formulaSheetsAdvancedQuant.ts
│   │   ├── formulaSheetsPrep.ts
│   │   ├── problems.ts          # 463 categorized practice problems
│   │   └── topics.ts            # 77 curriculum topics
│   ├── lib/
│   │   └── firebase.ts          # Firebase Auth & Firestore sync/profile helpers
│   ├── pages/
│   │   ├── DashboardPage.tsx
│   │   ├── FormulasPage.tsx
│   │   ├── HomePage.tsx
│   │   ├── LeaderboardPage.tsx
│   │   ├── ProblemDetailPage.tsx
│   │   ├── ProblemsPage.tsx
│   │   ├── ProfilePage.tsx
│   │   └── TopicsPage.tsx
│   ├── store/
│   │   ├── useFilterStore.ts
│   │   └── useUserStore.ts
│   ├── types/
│   │   └── index.ts
│   ├── utils/
│   │   ├── cn.ts
│   │   ├── formulaDownload.ts
│   │   └── streak.ts
│   ├── App.tsx
│   ├── index.css                # Tailwind v4 global styles & theme tokens
│   └── main.tsx
├── firebase-applet-config.json
├── firebase-blueprint.json
├── firestore.rules
├── index.html
├── package.json
├── vercel.json                  # SPA rewrite for direct /:username routes
└── vite.config.ts
```

## Setup & Commands

```bash
npm install
npm run dev      # Start dev server on port 3000
npm run lint     # Type-check with tsc --noEmit
npm run build    # Production build to dist/
```

## Tech Stack

- React 19, Vite 6, TypeScript
- React Router DOM 7
- Tailwind CSS 4 (`@tailwindcss/vite`, `@tailwindcss/typography`)
- Zustand (local persistence)
- Firebase Auth (Google Sign-In) & Cloud Firestore
- KaTeX, React Markdown (`remark-math`, `rehype-katex`)
- JSZip (category download packs)
- Framer Motion, Recharts, Lucide React, Canvas Confetti, React Hot Toast
