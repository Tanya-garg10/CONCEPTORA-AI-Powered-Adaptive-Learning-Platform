# CONCEPTORA

**One Concept. Multiple Ways to Understand.**

CONCEPTORA is an AI-powered adaptive learning platform. Its core idea:

> *"If a learner cannot understand an explanation, change the explanation, not the learner."*

Enter a topic, paste text, or upload a PDF. Conceptora explains it in four different styles, checks your understanding, finds likely misconceptions, and re-teaches the concept with a new approach.

## Table of Contents

- [Features](#features)
- [Innovation Modules](#innovation-modules)
- [Tech Stack](#tech-stack)
- [Getting Started](#getting-started)
- [Environment Variables](#environment-variables)
- [Scripts](#scripts)
- [API Reference](#api-reference)
- [Project Structure](#project-structure)
- [Known Limitations](#known-limitations)

## Features

### Four learning modes

| Mode | What you get |
| --- | --- |
| **Story** | A narrative with characters and settings, explicit concept connections, and reflection questions. |
| **Visual** | Mermaid flowcharts, step-by-step visual cues, and a plain-language walkthrough. |
| **Real-Life** | At least two everyday scenarios tied to the theory, plus an application prompt. |
| **Simple Language** | Short sentences, a glossary of everyday terms, simple examples, and a quick summary. |

You can switch modes at any time without losing progress.

### The Understanding Loop

1. **Explain**: explore a concept in any mode.
2. **Assess**: answer 3-5 mixed-format questions (multiple choice, true/false, short answer).
3. **Evaluate**: separate what you understood from what needs practice, and diagnose likely misconceptions.
4. **Adapt**: switch teaching strategy, explain why the misunderstanding probably happened, and give a fresh analogy.
5. **Reinforce**: attempt targeted reassessment questions and review your honest understanding status.

### Other features

- **PDF input**: upload selectable-text PDFs (up to 10 MB), extract text with `unpdf`, and pick specific sections. Scanned or image-only PDFs are detected and declined (no OCR yet).
- **Authentication and Guest Mode**: sign up, log in, and log out (`scrypt` password hashing and HMAC-signed `HttpOnly` cookies), or start right away as a guest.
- **Photosynthesis sample journey**: a pre-authored demo, labeled as sample content, that walks through all four modes, prerequisite mapping, the Hindi Language Bridge, misconception detection, adaptive re-teaching, and reassessment. It works without an `OPENROUTER_API_KEY`.

## Innovation Modules

1. **Concept Dependency Mapper**: finds prerequisite concepts, renders an interactive Mermaid dependency graph, shows primers, and runs a 3-question readiness check.
2. **Misconception Detector**: analyzes wrong answers with explicit uncertainty labels (`Possible Interpretation`, `Likely Pattern`, `Needs More Evidence`), cites the answer evidence, surfaces repeated patterns across attempts, and gives targeted corrections.
3. **Language Bridge (English and Hindi)**: switches explanations between English and Hindi while keeping key technical terms with bilingual meanings.
4. **Listen & Learn (Text-to-Speech)**: browser `speechSynthesis` playback with play, pause, resume, replay, and stop, speeds of `0.85x`, `1x`, and `1.2x`, sentence-level highlighting, and a fallback when TTS or Hindi voices are missing.
5. **Dynamic Learning DNA**: an adaptive profile built only from real recorded sessions and attempts. It tracks modes used, accuracy, recurring confusion, revision targets, and approaches linked to score gains, without fixed learning-style labels.
6. **Low-Bandwidth and Offline Support**: pin lessons to a local offline shelf, with a clear local-vs-server status. A PWA manifest and service worker cache the app shell. Generating new AI content still needs internet.
7. **Accessibility Controls**: font sizes of `100%`, `112%`, and `125%`, high-contrast mode, reduced motion, a skip-to-content link, keyboard navigation, screen-reader landmarks, and visible focus outlines.

## Tech Stack

- **Frontend**: React 19, TypeScript, Tailwind CSS v4, Framer Motion, Lucide Icons, Mermaid, Vite
- **Backend**: Node.js, Express, Multer, `unpdf`
- **AI**: Google `@google/genai` SDK with structured JSON schemas
- **Persistence**: in-memory server accounts (`scrypt` and signed cookies) and browser `localStorage` for session history

## Getting Started

### Prerequisites

- Node.js 20 or newer
- A [Google Gemini API key](https://aistudio.google.com/apikey) (optional; the Photosynthesis sample works without it)

### Install and run

```bash
git clone https://github.com/Tanya-garg10/CONCEPTORA-AI-Powered-Adaptive-Learning-Platform.git
cd CONCEPTORA-AI-Powered-Adaptive-Learning-Platform
npm install
cp .env.example .env     # on Windows PowerShell: Copy-Item .env.example .env
# edit .env and set OPENROUTER_API_KEY
npm run dev
```

The app runs at <http://localhost:3000> (override with the `PORT` variable).

### Production build

```bash
npm run build
npm start
```

## Environment Variables

Defined in `.env.example`:

| Variable | Description |
| --- | --- |
| `OPENROUTER_API_KEY` | OpenRouter API key. Used server-side only and never sent to the browser. |
| `OPENROUTER_MODEL` | Optional OpenRouter model slug. Defaults to `google/gemini-2.5-flash`. |
| `APP_URL` | URL where the app is hosted. |
| `PORT` | Optional. Server port, default `3000`. |

Never commit your real `.env` file. It is already listed in `.gitignore`.

## Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the Express server with Vite middleware. |
| `npm run build` | Build the frontend and bundle the server into `server.js`. |
| `npm start` | Run the production build. |
| `npm run preview` | Preview the Vite build. |
| `npm run lint` | Type-check with `tsc --noEmit`. |
| `npm run clean` | Remove `dist` and `server.js`. |

## API Reference

| Method | Route | Purpose |
| --- | --- | --- |
| GET | `/api/health` | Health check and AI configuration status. |
| GET | `/api/auth/me` | Current signed-in user. |
| POST | `/api/auth/register` | Create an account. |
| POST | `/api/auth/login` | Log in. |
| POST | `/api/auth/logout` | Log out. |
| POST | `/api/pdf/extract` | Extract text and sections from a PDF. |
| POST | `/api/ai/analyze` | Build a concept overview from input text. |
| POST | `/api/ai/explain` | Generate an explanation in a chosen mode. |
| POST | `/api/ai/assessment` | Generate assessment questions. |
| POST | `/api/ai/dependencies` | Map prerequisite concepts. |
| POST | `/api/ai/translate` | Translate an explanation to Hindi. |
| POST | `/api/ai/evaluate` | Evaluate answers and detect misconceptions. |
| POST | `/api/ai/adapt` | Re-teach with an adapted strategy. |

AI routes are rate limited to 45 requests per 10 minutes per IP.

## Project Structure

```text
├── server.ts                          # Express server, rate limiting, API routes, Vite middleware
├── server/
│   ├── aiService.ts                   # Gemini AI functions with structured output
│   ├── authService.ts                 # scrypt hashing and signed HttpOnly cookie sessions
│   └── pdfService.ts                  # PDF validation, extraction, scanned-PDF detection, sectioning
├── public/                            # PWA manifest, service worker, icons
└── src/
    ├── App.tsx                        # SPA routing (Landing, Auth, Dashboard, Workspace, History)
    ├── index.css                      # Tailwind v4 styles, focus and reduced-motion rules
    ├── types/learning.ts              # Shared TypeScript types
    ├── data/                          # Pre-authored sample content (Photosynthesis, innovation demo)
    ├── hooks/                         # useOnlineStatus, usePWAInstall
    ├── services/                      # apiClient, sessionStorage, accessibilityContext, learningDnaService
    └── components/
        ├── LandingPage.tsx            # Homepage and workflow overview
        ├── AuthView.tsx               # Sign up, log in, Guest Mode
        ├── DashboardView.tsx          # Dashboard, topic/PDF launch, activity stats
        ├── LearningWorkspace.tsx      # Input, concept overview, 4-mode switcher
        ├── ExplanationRenderers.tsx   # Renderers for Story, Visual, Real-Life, Simple modes
        ├── UnderstandingLoopPanel.tsx # Assessment, evaluation, adaptation, reassessment
        ├── ConceptDependencyMapper.tsx
        ├── DynamicLearningDnaView.tsx
        ├── ListenAndLearnPlayer.tsx
        ├── AccessibilityControls.tsx
        ├── OfflineBanner.tsx
        ├── MermaidDiagram.tsx         # Safe Mermaid renderer with fallback
        └── LearningHistoryView.tsx    # Saved session history
```

## Known Limitations

- **No OCR**: scanned or image-only PDFs are detected and declined.
- **Storage**: user accounts live in server memory and are lost on restart. Learning history is stored in browser `localStorage`, not in a cloud database.
