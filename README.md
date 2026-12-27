# MedRecord

[![CI](https://github.com/frinck/MedRecord-1/actions/workflows/ci.yml/badge.svg)](https://github.com/frinck/MedRecord-1/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)

A local-first, privacy-focused personal health and medical record dashboard built with **React**, **TypeScript**, **Vite**, **Recharts**, and **Google Gemini AI**. MedRecord helps organize medical documents, track lab biomarkers and vitals over time, and extract structured metrics from uploaded reports.

## Features

- **Health Dashboard (`Dashboard`)**: Displays vitals, lab results, and body metrics with Recharts sparklines, status indicators (`optimal`, `normal`, `warning`, `critical`), category tabs, and light/dark (*Vitals View*) themes.
- **AI Document Import (`ImportQueue`)**: Accepts lab reports, prescriptions, imaging, and vaccination records and uses `@google/genai` (`gemini-2.5-flash-latest`) with structured JSON output to extract record metadata and numeric metrics.
- **Records Vault (`RecordsList`)**: Filterable list of medical records categorized by **Labs**, **Rx**, **Imaging**, and **Vaccines**.
- **Metric Details (`MetricDetails`)**: Detailed historical trend charts and measurement history for individual vitals and lab biomarkers.
- **Profile & Settings (`Profile`, `Settings`)**: Local-first privacy preferences, on-device storage overview, HealthKit sync toggle UI, and theme controls.

## Tech Stack

- **Frontend**: React 19, TypeScript, Vite 6
- **Visualization**: Recharts
- **Styling**: Tailwind CSS
- **AI Extraction**: `@google/genai` (Gemini API)

## Quick Start

### Prerequisites

- Node.js 20+
- A Google Gemini API key (optional, required for AI document extraction in `ImportQueue`)

### Installation & Local Development

```bash
npm install
```

Create a `.env.local` file (gitignored, never commit API keys) with your Gemini API key:

```bash
GEMINI_API_KEY=your_gemini_api_key_here
```

Start the development server:

```bash
npm run dev
```

Build for production:

```bash
npm run build
```

## Medical Disclaimer

MedRecord is an open-source personal health dashboard prototype intended for informational and organizational purposes only. Sample records and metrics shown by default are mock placeholder data. It is not a medical device and does not provide medical advice, diagnosis, or treatment.

## License

Released under the [MIT License](LICENSE).
