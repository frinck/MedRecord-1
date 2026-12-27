# MedRecord

[![CI](https://github.com/frinck/MedRecord-1/actions/workflows/ci.yml/badge.svg)](https://github.com/frinck/MedRecord-1/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)

An open-source, local-first personal health and medical record dashboard built with **React 19**, **TypeScript**, **Vite**, **Recharts**, and optional **Gemini AI** document extraction.

## Features

- **Unified Health Dashboard**: Track vitals, lab biomarkers, body metrics, and recent imaging records in one responsive view, with real historical sparklines and attention-priority sorting.
- **Interactive Metric History & Logging**: Inspect multi-point biomarker trends with Recharts area charts and log new readings directly from each metric detail page.
- **AI Document Scanning + Offline Manual Entry**: Extract structured records and biomarkers from PDF/image lab reports using Gemini (`gemini-2.5-flash`), or log records fully offline without an API key.
- **Searchable Clinical Records Archive**: Filter by record category (`Labs`, `Rx`, `Imaging`, `Vaccines`), search across titles/facilities/notes, sort by date, inspect full record details, and delete entries.
- **Local Persistence & Portable JSON Backups**: Records, metrics, and theme preferences persist in browser `localStorage`, with one-click JSON export/restore and live storage footprint estimation.
- **Dark & Light Themes**: Accessible light mode and high-contrast dark vitals view.

## Tech Stack

- **Frontend**: React 19, TypeScript (strict mode), Vite 6
- **Charts**: Recharts
- **Testing**: Vitest
- **Optional AI Parsing**: `@google/genai` (`gemini-2.5-flash`, configurable via `VITE_GEMINI_MODEL`)

## Quick Start

### Prerequisites

- Node.js 20+

### Local Setup

```bash
git clone https://github.com/frinck/MedRecord-1.git
cd MedRecord-1
npm install
```

(Optional) To enable AI document scanning, copy `.env.example` to `.env.local` and set your Gemini API key:

```bash
cp .env.example .env.local
# Edit .env.local and set GEMINI_API_KEY=...
```

> Manual record entry, metric logging, trend visualization, and JSON backup/restore work completely offline without an API key.

Start the development server:

```bash
npm run dev
```

### Verification Commands

```bash
npm run typecheck   # Strict TypeScript check
npm test            # Run Vitest unit test suite
npm run build       # Build production bundle
```

## Privacy & Medical Disclaimer

MedRecord is a personal record-organization utility and **not** a certified medical device. All records remain in your browser's local storage unless you explicitly use the optional Gemini AI document scanner. Do not rely on automated extractions for clinical diagnosis or treatment decisions without consulting a qualified healthcare professional.

## License

Released under the [MIT License](LICENSE).
