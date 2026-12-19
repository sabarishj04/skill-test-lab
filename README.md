# Skill Test Lab — React Task Tracker

A beginner-friendly, responsive React task tracker built with Vite and verified with Playwright end-to-end tests.

## Overview

Skill Test Lab is a client-side task management application designed with clean React composition, accessible HTML controls, `localStorage` persistence, and automated browser testing.

## Key Features

- **Task Management:** Add tasks with validation (empty and whitespace-only submissions are prevented), mark tasks complete/incomplete, edit titles and priorities inline (`Enter` to save, `Escape` to cancel), and delete tasks with inline confirmation.
- **Priority System:** Assign `High`, `Medium` (default), or `Low` priority to tasks with color-and-text badges.
- **Filtering & Sorting:** Filter by `All`, `Active`, or `Completed` (with live counts) and sort by `Newest first`, `Oldest first`, `Priority: High → Low`, or `Priority: Low → High`.
- **Dashboard Summary:** Compact statistics bar showing `Total`, `Active`, `Completed`, and `Progress %`, plus live status feedback announcements.
- **Persistence:** Automatically saves tasks in browser `localStorage` and includes error handling for corrupted or unavailable storage.
- **Accessibility & Responsive Design:** Uses semantic HTML, labeled form controls, ARIA attributes where appropriate, visible keyboard focus indicators, and a responsive mobile-friendly layout.

## Screenshots

### Desktop View
![Desktop View](docs/screenshot-desktop.png)

### Mobile View
![Mobile View](docs/screenshot-mobile.png)

## Technology Stack

- **UI Library:** React 19 (`react`, `react-dom`)
- **Build Tool:** Vite 6 (`vite`, `@vitejs/plugin-react`)
- **End-to-End Testing:** Playwright (`@playwright/test`)

## Project Structure

```text
skill-test-lab/
├── index.html
├── package.json
├── playwright.config.js
├── scripts/
│   └── run-e2e.mjs            # Builds app, runs Vite preview on :4173, runs Playwright, cleans up
├── src/
│   ├── App.jsx                # Main state, localStorage persistence, filtering, sorting, stats
│   ├── App.css                # Responsive layout, priority badges, focus indicators
│   ├── main.jsx               # React entry point
│   └── components/
│       ├── TaskTracker.jsx    # Card layout wrapper using children composition
│       ├── TaskForm.jsx       # Controlled form for task title and priority
│       ├── TaskList.jsx       # Renders task items or filter-specific empty states
│       └── TaskItem.jsx       # Task row with inline editing and delete confirmation
└── tests/
    └── task-tracker.spec.js   # Playwright end-to-end test suite
```

## Getting Started

### Installation

```bash
npm install
```

### Run the Development Server

```bash
npm run dev
```

### Create a Production Build

```bash
npm run build
```

### Run Playwright End-to-End Tests

First-time setup (installs Chromium for Playwright):

```bash
npx playwright install chromium
```

Run the full E2E suite (builds the app, starts Vite preview on port `4173`, runs Playwright, and exits cleanly):

```bash
npm run test:e2e
```

## Testing Results

- **Playwright E2E:** 31 passed, 0 failed (Chromium).
- **Production Build:** Passed (`npm run build`).
- **Mobile Testing:** Verified at 375px and 393px viewport widths.
- **Git Status:** Clean working tree; local `main` synchronized with `origin/main`.

## Current Limitations

- Browser `localStorage` is used for persistence.
- No backend or cloud synchronisation.
- Filter and sorting preferences reset after reload.
