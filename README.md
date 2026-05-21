# Revizor

A modern syllabus revision tracker for competitive government exam preparation. Built with React, Tailwind CSS, shadcn/ui, and localStorage.

## Features

- **Dashboard** — subjects, topics, completions, due revisions, streak, readiness score, exam countdown
- **Subjects** — CRUD subjects/topics with difficulty, study time, confidence, spaced repetition
- **Smart revision** — 1, 3, 7, 14, 30 day intervals (5 stages)
- **Planner** — daily plan from exam date, hours, weak subjects, pending work
- **Analytics** — progress charts, heatmap, weekly hours, revision accuracy
- **Weaknesses** — overdue revisions, weak subjects, skipped & low-scoring topics
- **Mock tests** — scores, accuracy, mistakes, time with trend graphs
- **AI assistant** — offline study coach (explain, MCQs, quiz, summarize, priorities)
- **Dark/light/system theme**, browser notifications for due revisions

## Quick start

```bash
npm install
npm run dev
```

Open http://localhost:5173

## Build

```bash
npm run build
npm run preview
```

Data persists in `localStorage` under key `revizor-app-state`.
