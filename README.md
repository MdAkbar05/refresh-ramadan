# Refresh — Ramadan Companion

A Ramadan prayer times app built with **Next.js 15** (App Router) and **Tailwind CSS v4** (CSS-first).

## Stack

| Tool | Version | Notes |
|------|---------|-------|
| Next.js | 15.2+ | App Router, Turbopack dev |
| React | 19 | Server + Client Components |
| Tailwind CSS | 4.x | CSS-first, no `tailwind.config.js` |
| @tailwindcss/postcss | 4.x | Replaces the old postcss plugin |

## Project Structure

```
refresh/
├── src/
│   ├── app/
│   │   ├── globals.css        ← Tailwind v4: @import "tailwindcss" + @theme
│   │   ├── layout.jsx         ← Root layout with <html> + metadata
│   │   └── page.jsx           ← Home page (Client Component)
│   ├── components/
│   │   ├── LocationPicker.jsx ← City selector + GPS modal
│   │   ├── PrayerCard.jsx     ← Sehri / Iftar countdown card
│   │   ├── FastingProgress.jsx← Progress bar with sun marker
│   │   └── PrayerTable.jsx    ← 5 Namaz times list
│   └── lib/
│       └── prayer.js          ← Pure astronomical prayer time calc (no deps)
├── public/
├── next.config.mjs
├── postcss.config.mjs         ← Uses @tailwindcss/postcss (v4 style)
└── package.json
```

## Key Tailwind v4 Differences

- ❌ No `tailwind.config.js` — everything lives in `globals.css`
- ❌ No `@tailwind base/components/utilities` directives
- ✅ Single import: `@import "tailwindcss"`
- ✅ Custom tokens via `@theme { --color-* --font-* ... }`
- ✅ Auto content detection — no `content: []` array needed
- ✅ PostCSS via `@tailwindcss/postcss` in `postcss.config.mjs`

## Setup

```bash
npm install
npm run dev       # Turbopack dev server
npm run build     # Production build
npm start         # Start production server
```

Open [http://localhost:3000](http://localhost:3000)

## Features

- 🌙 **Sehri countdown** — live hours + minutes remaining
- 🌇 **Iftar countdown** — live hours + minutes remaining
- 📊 **Fasting progress bar** — animated sun marker, percentage
- 🕌 **5 Namaz times** — Fajr, Dhuhr, Asr, Maghrib, Isha
- 🔚 **Next prayer highlight** — green banner with countdown
- 📍 **Location picker** — 12 popular cities + GPS detection
- ⭐ Beautiful starfield dark UI, Cinzel + Lato typography

## Prayer Calculation

Built-in astronomical algorithm (MWL method, no external dependencies):
- Fajr angle: **18°** below horizon
- Isha angle: **17°** below horizon
- Uses Julian Date solar position math
