# NEET Pace

A lightweight, offline-first mobile web app built for NEET 2027 self-study and partial-drop students who want a realistic pace without rigid timetable guilt.

**Live Demo:** https://neet-pace.agilesh304.workers.dev

## Why it's structured this way

Most NEET study planners dump unrealistic hourly workloads, ignore recent NMC syllabus deletions, or break whenever you miss a day. NEET Pace takes the updated 72-chapter NMC syllabus and splits it into 227 bite-sized chunks (~2–4 NCERT pages each), keeps Biology in the daily schedule, flags deleted topics so you don't waste time on them, and stores everything locally in your browser with zero backend or account setup.

## Features

- **Two consistent modes:** Switch freely between `My Pace` (next uncompleted chunks) and `Suggested Dates` (mapped weekly roadmap) over one shared `localStorage` state.
- **72 NMC-verified chapters (227 chunks):** Ordered high-to-low by weightage and low-math ROI, with a collapsible Deleted Syllabus reference drawer.
- **2-layer `1-3-7-21` Active Recall:** Auto-queues completed chunks for Day 1, 3, 7, and 21 refresh alongside tap-to-reveal flashcards.
- **Exam Week Mode:** Pause new chapters and switch to a 25-minute survival revision card during college internals or semester exams.
- **Progress overview & mock auditor:** Normalized 720-mark readiness tracker, Tier-1 subject mastery bars, memory health breakdown, 14-day consistency dots, and a `+4 / -1` mock score tracker with an SVG trend chart.
- **Offline PWA & exports:** Installable on Android/iOS, plus `.ics` calendar reminder export and JSON backup/restore.

## Stack & running locally

Built with plain HTML, CSS, vanilla ES modules, `localStorage`, and a cache-first Service Worker — zero build step, ready for static hosting on Cloudflare Pages.

To run locally:

```bash
python -m http.server 8080
```

Then open `http://localhost:8080` in your browser (or use mobile device emulation at `390x844`).
