# CONCEPTORA

**One Concept. Multiple Ways to Understand.**

CONCEPTORA is an AI-powered adaptive learning platform. Its central philosophy:

> *"If a learner cannot understand an explanation, change the explanation, not the learner."*

## Key Features

- **Four Distinct Learning Engines**:
  - **Story Mode**: Narrative storytelling with characters, settings, explicit concept connections, and reflection questions.
  - **Visual Mode**: Live-rendered Mermaid flowcharts, step-by-step visual cues, and plain-language walkthroughs.
  - **Real-Life Mode**: At least two relatable everyday scenarios explicitly tied to underlying theory, plus an application prompt.
  - **Simple Language Mode**: Short sentences, everyday term glossaries, simple examples, and quick summaries.
- **The Understanding Loop**:
  1. **Explain**: Explore a concept in any mode and switch formats anytime without losing progress.
  2. **Assess**: Answer 3–5 mixed-format diagnostic questions (multiple choice, true/false, short answer).
  3. **Evaluate**: Separate concepts understood from concepts needing practice and diagnose likely misconceptions.
  4. **Adapt**: Switch teaching strategy automatically, explain why the misunderstanding happened, and present a fresh analogy.
  5. **Reinforce**: Attempt targeted reassessment questions and review honest understanding status.
- **Server-Side PDF Extraction**: Upload selectable-text PDFs (up to 10 MB), extract text with `unpdf`, select specific document sections, and gracefully detect image-only/scanned PDFs (OCR is not supported in this version).
- **Authentication & Guest Mode**: Sign up, log in, log out (using `scrypt` password hashing + HMAC-signed `HttpOnly` cookies), or start immediately in Guest Mode.
- **Interactive Photosynthesis Sample Journey**: Pre-authored end-to-end demo (clearly labeled as sample content) demonstrating all four modes, prerequisite dependency mapping, Hindi Language Bridge, incorrect-answer misconception detection, adaptive re-teaching, and reassessment—even when `GEMINI_API_KEY` is not configured.

## Innovation Modules

1. **Concept Dependency Mapper**: Identifies prerequisite concepts before difficult topics, renders an interactive Mermaid dependency graph, lets learners inspect primers and jump to prerequisite deep-dives, and runs a 3-question readiness check.
2. **Misconception Detector**: Analyzes incorrect answers with explicit uncertainty hedging (`Possible Interpretation`, `Likely Pattern`, `Needs More Evidence`), links confusion to core concepts, cites answer evidence, surfaces repeated patterns across attempts, and provides targeted corrective explanations.
3. **Language Bridge (English & Hindi)**: Switches active explanations between English and Hindi while preserving important technical terms with bilingual meanings and consistency notes.
4. **Listen & Learn (Text-to-Speech)**: Browser `speechSynthesis` audio playback with play/pause/resume/replay/stop, speed options (`0.85x`, `1x`, `1.2x`), sentence-level read-along highlighting, and graceful fallback when TTS or Hindi voices are unavailable.
5. **Dynamic Learning DNA**: Evidence-based adaptive profile derived solely from genuine recorded sessions and assessment attempts—tracks modes used, accuracy, recurring confusion patterns, revision targets, and approaches linked to score gains without permanent learning-style labels or fabricated analytics.
6. **Low-Bandwidth & Offline Support**: Pin generated lessons to a local offline reading shelf with clear local-vs-server sync status, PWA manifest/service worker for app shell caching, and honest messaging that generating new AI content requires internet access.
7. **Accessibility Controls**: Adjustable font size (`100%`, `112%`, `125%`), high-contrast mode, reduced-motion option, skip-to-content link, keyboard-friendly navigation, screen-reader landmarks, and clear visual focus outlines.

## Technologies Used

- **Frontend**: React 19, TypeScript, Tailwind CSS v4, Framer Motion, Lucide Icons, Mermaid
- **Backend**: Node.js, Express, Multer, `unpdf` (PDF text extraction)
- **AI Integration**: Google `@google/genai` SDK (`gemini-4-hydrogen` via `ai.interactions.create` with structured JSON schemas)
- **Persistence**: Local session authentication (`scrypt` + signed cookies) and local browser `localStorage` session history (clearly distinguished from cloud database storage)

## Project Structure

```text
├── server.ts                        # Express server, rate limiting, API routes, Vite middleware
├── server/
│   ├── aiService.ts                 # Centralized Gemini AI functions (9 structured endpoints)
│   ├── authService.ts               # Local scrypt hashing & HMAC-signed HttpOnly cookie sessions
│   └── pdfService.ts                # PDF validation, unpdf extraction, scanned PDF detection, sectioning
├── src/
│   ├── App.tsx                      # Main SPA router (Landing, Auth, Dashboard, Workspace, History)
│   ├── index.css                    # Tailwind v4 design system, typography, focus & reduced-motion rules
│   ├── types/learning.ts            # Shared TypeScript interfaces
│   ├── data/photosynthesisSample.ts # Pre-authored Photosynthesis adaptive sample journey
│   ├── services/
│   │   ├── apiClient.ts             # Frontend API client
│   │   └── sessionStorage.ts        # Local browser session persistence
│   └── components/
│       ├── LandingPage.tsx          # Marketing homepage & workflow overview
│       ├── AuthView.tsx             # Sign up, log in, and Guest Mode
│       ├── DashboardView.tsx        # Personalized dashboard, topic/PDF launch, activity stats
│       ├── LearningWorkspace.tsx    # Topic/text/PDF input, concept overview, 4-mode switcher
│       ├── ExplanationRenderers.tsx # Distinct renderers for Story, Visual, Real-Life, Simple modes
│       ├── UnderstandingLoopPanel.tsx # Assessment, evaluation, misconception adaptation, reassessment
│       ├── MermaidDiagram.tsx       # Safe Mermaid SVG renderer with structured fallback
│       └── LearningHistoryView.tsx  # Saved session history & reopen controls
```

## Environment Variables

See `.env.example`:

- `GEMINI_API_KEY`: Google Gemini API key (server-side only; never exposed to browser code)
- `APP_URL`: Hosted application URL

## Local Setup

```bash
npm install
npm run dev
```

For production builds:

```bash
npm run build
npm start
```

## Known Limitations

- **Scanned PDFs (OCR)**: Image-only or scanned PDFs without selectable text are detected and declined cleanly; OCR is not included in this initial version.
- **Persistence**: User accounts are stored in server memory for the running session and learning history is persisted locally in browser `localStorage` (`Local Demo Storage`), rather than an external cloud database.
