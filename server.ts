import 'dotenv/config';
import express from 'express';
import multer from 'multer';
import path from 'path';
import {
  AiServiceError,
  analyzeConcept,
  analyzeConceptDependencies,
  evaluateAnswers,
  generateAdaptiveExplanation,
  generateAssessment,
  generateRealLifeExamples,
  generateStoryExplanation,
  generateVisualExplanation,
  identifyMisconceptions,
  isAiConfigured,
  simplifyExplanation,
  translateExplanationToHindi,
} from './server/aiService.ts';
import {
  clearSessionCookie,
  getAuthenticatedUserFromRequest,
  loginLocalUser,
  registerLocalUser,
  revokeSessionFromRequest,
  setSessionCookie,
  verifySameOriginForCookieMutation,
} from './server/authService.ts';
import { extractPdfContent, PdfValidationError } from './server/pdfService.ts';
import type { AssessmentQuestion, ConceptOverview, LearningMode, MisconceptionAnalysis, QuestionEvaluation } from './src/types/learning.ts';

const app = express();
const PORT = Number(process.env.PORT) || 3000;

app.set('trust proxy', 1);
app.use(express.json({ limit: '2mb' }));

// Lightweight sliding-window rate limiter for AI endpoints
const aiRateWindow = new Map<string, number[]>();
const AI_RATE_MAX = 45;
const AI_RATE_WINDOW_MS = 10 * 60 * 1000;

function aiRateLimit(req: express.Request, res: express.Response, next: express.NextFunction) {
  const key = req.ip || 'unknown';
  const now = Date.now();
  const timestamps = (aiRateWindow.get(key) || []).filter((t) => now - t < AI_RATE_WINDOW_MS);
  if (timestamps.length >= AI_RATE_MAX) {
    return res.status(429).json({
      error: 'Too many AI learning requests in a short window. Please pause briefly before generating more.',
      code: 'RATE_LIMIT',
    });
  }
  timestamps.push(now);
  aiRateWindow.set(key, timestamps);
  next();
}

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 },
});

// Health & capabilities endpoint
app.get('/api/health', (_req, res) => {
  res.json({
    ok: true,
    aiConfigured: isAiConfigured(),
    storageMode: 'local-demo',
  });
});

// Auth routes
app.get('/api/auth/me', (req, res) => {
  const user = getAuthenticatedUserFromRequest(req);
  if (!user) {
    return res.json({ user: null });
  }
  return res.json({
    user: { id: user.id, name: user.name, email: user.email, isGuest: false },
  });
});

app.post('/api/auth/register', verifySameOriginForCookieMutation, (req, res) => {
  const { name, email, password } = req.body || {};
  const result = registerLocalUser(String(name || ''), String(email || ''), String(password || ''));
  if (!result.ok) {
    return res.status(result.status).json({ error: result.error });
  }
  setSessionCookie(req, res, result.signedToken);
  return res.status(201).json({ user: result.user });
});

app.post('/api/auth/login', verifySameOriginForCookieMutation, (req, res) => {
  const { email, password } = req.body || {};
  const result = loginLocalUser(String(email || ''), String(password || ''));
  if (!result.ok) {
    return res.status(result.status).json({ error: result.error });
  }
  setSessionCookie(req, res, result.signedToken);
  return res.json({ user: result.user });
});

app.post('/api/auth/logout', verifySameOriginForCookieMutation, (req, res) => {
  revokeSessionFromRequest(req);
  clearSessionCookie(req, res);
  return res.json({ ok: true });
});

// PDF processing route
app.post('/api/pdf/extract', (req, res) => {
  upload.single('file')(req, res, async (uploadErr) => {
    if (uploadErr) {
      if (uploadErr instanceof multer.MulterError && uploadErr.code === 'LIMIT_FILE_SIZE') {
        return res.status(413).json({
          error: 'PDF file exceeds the 10 MB limit. Please upload a smaller document.',
          code: 'FILE_TOO_LARGE',
        });
      }
      return res.status(400).json({ error: 'Unable to process the uploaded file.', code: 'UPLOAD_ERROR' });
    }

    if (!req.file) {
      return res.status(400).json({ error: 'Please select a PDF file to upload.', code: 'NO_FILE' });
    }

    try {
      const result = await extractPdfContent(req.file.buffer, req.file.originalname, req.file.mimetype);
      return res.json(result);
    } catch (err) {
      if (err instanceof PdfValidationError) {
        return res.status(err.statusCode).json({ error: err.message, code: err.code });
      }
      return res.status(500).json({ error: 'Unexpected error while extracting PDF text.', code: 'PDF_ERROR' });
    }
  });
});

// AI Learning Endpoints
function handleAiError(err: unknown, res: express.Response) {
  console.error('[ai-error]', err);
  if (err instanceof AiServiceError) {
    return res.status(err.statusCode).json({ error: err.message, code: err.code });
  }
  return res.status(500).json({ error: 'An unexpected error occurred in the AI engine.', code: 'INTERNAL_ERROR' });
}

app.post('/api/ai/analyze', aiRateLimit, async (req, res) => {
  const { inputText, sourceLabel } = req.body || {};
  if (typeof inputText !== 'string' || inputText.trim().length < 2) {
    return res.status(400).json({ error: 'Please enter a topic or educational text to analyze.', code: 'INVALID_INPUT' });
  }
  if (inputText.length > 24000) {
    return res.status(413).json({ error: 'Input text is too long. Please shorten it or upload a focused PDF section.', code: 'INPUT_TOO_LARGE' });
  }
  try {
    const overview = await analyzeConcept(inputText, typeof sourceLabel === 'string' ? sourceLabel.slice(0, 120) : 'Topic input');
    return res.json({ overview });
  } catch (err) {
    return handleAiError(err, res);
  }
});

app.post('/api/ai/explain', aiRateLimit, async (req, res) => {
  const { mode, overview, sourceMaterial } = req.body as {
    mode?: LearningMode;
    overview?: ConceptOverview;
    sourceMaterial?: string;
  };
  if (!overview || !overview.mainConcept || !mode) {
    return res.status(400).json({ error: 'Concept overview and learning mode are required.', code: 'INVALID_INPUT' });
  }
  const refText = typeof sourceMaterial === 'string' && sourceMaterial.trim() ? sourceMaterial : overview.summary;

  try {
    if (mode === 'story') {
      return res.json({ mode, explanation: await generateStoryExplanation(overview, refText) });
    }
    if (mode === 'visual') {
      return res.json({ mode, explanation: await generateVisualExplanation(overview, refText) });
    }
    if (mode === 'reallife') {
      return res.json({ mode, explanation: await generateRealLifeExamples(overview, refText) });
    }
    if (mode === 'simple') {
      return res.json({ mode, explanation: await simplifyExplanation(overview, refText) });
    }
    return res.status(400).json({ error: 'Unsupported learning mode.', code: 'INVALID_MODE' });
  } catch (err) {
    return handleAiError(err, res);
  }
});

app.post('/api/ai/assessment', aiRateLimit, async (req, res) => {
  const { overview, modeUsed, focusSubtopics, isReassessment } = req.body as {
    overview?: ConceptOverview;
    modeUsed?: LearningMode;
    focusSubtopics?: string[];
    isReassessment?: boolean;
  };
  if (!overview || !overview.mainConcept || !modeUsed) {
    return res.status(400).json({ error: 'Concept overview and mode are required to build an assessment.', code: 'INVALID_INPUT' });
  }
  try {
    const questions = await generateAssessment({
      overview,
      modeUsed,
      sourceMaterial: typeof req.body?.sourceMaterial === 'string' ? req.body.sourceMaterial : undefined,
      explanationContext: typeof req.body?.explanationContext === 'string' ? req.body.explanationContext : undefined,
      focusSubtopics,
      isReassessment,
    });
    return res.json({ questions });
  } catch (err) {
    return handleAiError(err, res);
  }
});

app.post('/api/ai/dependencies', aiRateLimit, async (req, res) => {
  const { overview, sourceMaterial } = req.body as {
    overview?: ConceptOverview;
    sourceMaterial?: string;
  };
  if (!overview || !overview.mainConcept) {
    return res.status(400).json({ error: 'Concept overview is required to map dependencies.', code: 'INVALID_INPUT' });
  }
  try {
    const dependencyMap = await analyzeConceptDependencies(
      overview,
      typeof sourceMaterial === 'string' && sourceMaterial.trim() ? sourceMaterial : overview.summary
    );
    return res.json({ dependencyMap });
  } catch (err) {
    return handleAiError(err, res);
  }
});

app.post('/api/ai/translate', aiRateLimit, async (req, res) => {
  const { overview, mode, explanation } = req.body as {
    overview?: ConceptOverview;
    mode?: LearningMode;
    explanation?: unknown;
  };
  if (!overview || !overview.mainConcept || !mode || !explanation) {
    return res.status(400).json({ error: 'Concept overview, mode, and explanation are required for translation.', code: 'INVALID_INPUT' });
  }
  try {
    const translation = await translateExplanationToHindi({
      overview,
      mode,
      explanationJson: JSON.stringify(explanation),
    });
    return res.json({ translation });
  } catch (err) {
    return handleAiError(err, res);
  }
});

app.post('/api/ai/evaluate', aiRateLimit, async (req, res) => {
  const { overview, questions, userAnswers, priorRepeatedMistakes } = req.body as {
    overview?: ConceptOverview;
    questions?: AssessmentQuestion[];
    userAnswers?: Record<string, string>;
    priorRepeatedMistakes?: string[];
  };
  if (
    !overview ||
    !Array.isArray(questions) ||
    questions.length === 0 ||
    !userAnswers ||
    typeof userAnswers !== 'object' ||
    Array.isArray(userAnswers)
  ) {
    return res.status(400).json({ error: 'Questions and answers are required for evaluation.', code: 'INVALID_INPUT' });
  }
  try {
    const evaluations = await evaluateAnswers({ overview, questions, userAnswers });
    const misconceptionAnalysis = await identifyMisconceptions({ overview, evaluations, priorRepeatedMistakes });
    return res.json({ evaluations, misconceptionAnalysis });
  } catch (err) {
    return handleAiError(err, res);
  }
});

app.post('/api/ai/adapt', aiRateLimit, async (req, res) => {
  const { overview, previousMode, sourceMaterial, evaluations, misconceptionAnalysis } = req.body as {
    overview?: ConceptOverview;
    previousMode?: LearningMode;
    sourceMaterial?: string;
    evaluations?: QuestionEvaluation[];
    misconceptionAnalysis?: MisconceptionAnalysis;
  };
  if (!overview || !previousMode || !Array.isArray(evaluations) || !misconceptionAnalysis) {
    return res.status(400).json({ error: 'Missing evaluation context for adaptive explanation.', code: 'INVALID_INPUT' });
  }
  try {
    const adaptiveExplanation = await generateAdaptiveExplanation({
      overview,
      previousMode,
      sourceMaterial,
      evaluations,
      misconceptionAnalysis,
    });
    return res.json({ adaptiveExplanation });
  } catch (err) {
    return handleAiError(err, res);
  }
});

async function startServer() {
  app.use('/api/*', (_req, res) => {
    res.status(404).json({ error: 'API endpoint not found.', code: 'NOT_FOUND' });
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`CONCEPTORA server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();
