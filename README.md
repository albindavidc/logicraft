# Logicraft — Aptitude Cracker

**Logicraft** is a Neon Noir aptitude preparation platform featuring a structured **77-topic curriculum**, **463 practice problems**, **30 formula cheat sheets** with downloadable packs, an **XP & 10-level progression system**, **Google Sign-In**, a **global leaderboard**, and **shareable `/:username` profiles** with GitHub-style streak heatmaps.

No AI APIs or chatbots are used in this application.

## Screenshots

### Home Page
![Logicraft Home Page](public/assets/aistudio/image_8a00e0c4.png)

### Formula Cheat Sheet
![Logicraft Formula Cheat Sheet](public/assets/aistudio/image_b9ac50c6.png)

### Profile & Progress Dashboard
![Logicraft Profile & Progress Dashboard](public/assets/aistudio/image_e65405b6.png)

## Core Sections

- **Quantitative Aptitude**: 37 topics covering Percentages, Ratio & Proportion, Time & Work, SI/CI, Speed & Distance, Number System, Probability, Geometry, Statistics, Progressions, and more.
- **Logical Reasoning**: 22 topics covering Seating Arrangements, Puzzles, Coding-Decoding, Syllogisms, Calendars, Clocks, and Series.
- **Verbal Ability**: 18 topics covering Grammar, Reading Comprehension, Vocabulary, Para Jumbles, and Critical Reasoning.
- **Formula Cheat Sheet (`/formulas`)**: 30 compact reference sheets with **325 KaTeX-rendered formulas**, **22 reference tables**, Cards/Table/Posters views, 10 high-resolution poster charts, worked examples, and per-topic / full-category downloads (`.zip`, printable `.html`, `.md`, `.jpg`/`.png`).
- **Profiles & Streaks (`/:username`)**: Shareable profiles for signed-in users featuring custom handles and bios, radial solved-progress arc gauge (Quant / Logical / Verbal), circular Experience level card, compact Total Streak strip, full-year contribution heatmap, mastery breakdowns, and an inline Edit Profile drawer with a confirmation modal for resetting progress.
- **Top Bar & Live Status**: Quick search, streak & XP counters, Google Sign-In/Sign-Out controls, and a live browser Online/Offline status indicator.
- **Global Leaderboard (`/leaderboard`)**: Live top-100 Cloud Firestore rankings with profile photos, initials fallbacks, and clickable links to each learner's `/:username` profile.

## XP Reward Structure

| Difficulty | Base XP | First Attempt Bonus | Max Per Problem |
| :--- | :---: | :---: | :---: |
| **Easy** | 10 XP | +5 XP | 15 XP |
| **Medium** | 25 XP | +10 XP | 35 XP |
| **Hard** | 50 XP | +20 XP | 70 XP |

## Level Progression System

| Level | Title | Total XP Required |
| :---: | :--- | :---: |
| 1 | Beginner | 0 |
| 2 | Apprentice | 100 |
| 3 | Practitioner | 300 |
| 4 | Specialist | 700 |
| 5 | Advanced | 1,500 |
| 6 | Expert | 3,000 |
| 7 | Master | 6,000 |
| 8 | Grandmaster | 12,000 |
| 9 | Elite | 25,000 |
| 10 | Legend | 50,000 |

## Project Structure

```text
├── public/
│   ├── assets/aistudio/         # Formula poster charts & README screenshots
│   └── favicon.svg
├── src/
│   ├── components/
│   │   ├── formulas/            # DownloadMenu, FormulaCard, MathFormula, PosterLightbox, ReferenceBlocks
│   │   ├── layout/              # Layout, Sidebar, TopNavbar (with live Online/Offline status)
│   │   └── profile/             # ExperienceCard, LevelProgressionCard, SolvedGaugeCard, StreakHeatmap
│   ├── data/
│   │   ├── formulas.ts          # Sheet types, Percentages sheet & combined export
│   │   ├── formulaSheetsQuant.ts
│   │   ├── formulaSheetsExtendedQuant.ts
│   │   ├── formulaSheetsAdvancedQuant.ts
│   │   ├── formulaSheetsPrep.ts
│   │   ├── problems.ts          # 463 categorized practice problems
│   │   └── topics.ts            # 77 curriculum topics
│   ├── lib/
│   │   └── firebase.ts          # Firebase Auth, Cloud Firestore sync, hydration & reset helpers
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
│   │   └── useUserStore.ts      # Project/database-scoped Zustand persistence
│   ├── types/
│   │   └── index.ts
│   ├── utils/
│   │   ├── cn.ts
│   │   ├── formulaDownload.ts
│   │   ├── streak.ts
│   │   └── xp.ts                # XP reward rules & 10-level progression logic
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
- Zustand (project/database-scoped local persistence with cloud-first hydration)
- Firebase Auth (Google Sign-In) & Cloud Firestore
- KaTeX, React Markdown (`remark-math`, `rehype-katex`)
- JSZip (category download packs)
- Framer Motion, Recharts, Lucide React, Canvas Confetti, React Hot Toast
