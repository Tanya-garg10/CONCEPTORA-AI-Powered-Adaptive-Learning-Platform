import type {
  AdaptiveExplanation,
  AssessmentQuestion,
  AuthUser,
  ConceptDependencyMap,
  ConceptOverview,
  LearningMode,
  MisconceptionAnalysis,
  PdfExtractionResult,
  QuestionEvaluation,
  TranslatedExplanation,
} from '../types/learning';

export interface HealthStatus {
  ok: boolean;
  aiConfigured: boolean;
  storageMode: 'local-demo';
}

export class ApiClientError extends Error {
  code: string;
  status: number;
  constructor(message: string, code = 'API_ERROR', status = 500) {
    super(message);
    this.name = 'ApiClientError';
    this.code = code;
    this.status = status;
  }
}

async function requestJson<T>(url: string, options?: RequestInit): Promise<T> {
  const headers = new Headers(options?.headers || {});
  headers.set('X-Requested-With', 'conceptora-spa');
  if (options?.body && !(options.body instanceof FormData) && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }

  const res = await fetch(url, {
    ...options,
    headers,
    credentials: 'include',
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new ApiClientError(
      data.error || `Request failed with status ${res.status}`,
      data.code || 'API_ERROR',
      res.status
    );
  }
  return data as T;
}

export function checkHealth(): Promise<HealthStatus> {
  return requestJson<HealthStatus>('/api/health');
}

export function getCurrentUser(): Promise<{ user: AuthUser | null }> {
  return requestJson<{ user: AuthUser | null }>('/api/auth/me');
}

export function registerAccount(payload: {
  name: string;
  email: string;
  password: string;
}): Promise<{ user: AuthUser }> {
  return requestJson<{ user: AuthUser }>('/api/auth/register', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function loginAccount(payload: {
  email: string;
  password: string;
}): Promise<{ user: AuthUser }> {
  return requestJson<{ user: AuthUser }>('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function logoutAccount(): Promise<{ ok: boolean }> {
  return requestJson<{ ok: boolean }>('/api/auth/logout', {
    method: 'POST',
  });
}

export function extractPdfFile(file: File): Promise<PdfExtractionResult> {
  const form = new FormData();
  form.append('file', file);
  return requestJson<PdfExtractionResult>('/api/pdf/extract', {
    method: 'POST',
    body: form,
  });
}

export function analyzeConceptApi(inputText: string, sourceLabel: string): Promise<{ overview: ConceptOverview }> {
  return requestJson<{ overview: ConceptOverview }>('/api/ai/analyze', {
    method: 'POST',
    body: JSON.stringify({ inputText, sourceLabel }),
  });
}

export function fetchDependencyMapApi(
  overview: ConceptOverview,
  sourceMaterial: string
): Promise<{ dependencyMap: ConceptDependencyMap }> {
  return requestJson<{ dependencyMap: ConceptDependencyMap }>('/api/ai/dependencies', {
    method: 'POST',
    body: JSON.stringify({ overview, sourceMaterial }),
  });
}

export function explainConceptApi<T>(
  mode: LearningMode,
  overview: ConceptOverview,
  sourceMaterial: string
): Promise<{ mode: LearningMode; explanation: T }> {
  return requestJson<{ mode: LearningMode; explanation: T }>('/api/ai/explain', {
    method: 'POST',
    body: JSON.stringify({ mode, overview, sourceMaterial }),
  });
}

export function translateExplanationApi(payload: {
  overview: ConceptOverview;
  mode: LearningMode;
  explanation: unknown;
}): Promise<{ translation: TranslatedExplanation }> {
  return requestJson<{ translation: TranslatedExplanation }>('/api/ai/translate', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function generateAssessmentApi(payload: {
  overview: ConceptOverview;
  modeUsed: LearningMode;
  sourceMaterial?: string;
  explanationContext?: string;
  focusSubtopics?: string[];
  isReassessment?: boolean;
}): Promise<{ questions: AssessmentQuestion[] }> {
  return requestJson<{ questions: AssessmentQuestion[] }>('/api/ai/assessment', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function evaluateAnswersApi(payload: {
  overview: ConceptOverview;
  questions: AssessmentQuestion[];
  userAnswers: Record<string, string>;
  priorRepeatedMistakes?: string[];
}): Promise<{ evaluations: QuestionEvaluation[]; misconceptionAnalysis: MisconceptionAnalysis }> {
  return requestJson<{ evaluations: QuestionEvaluation[]; misconceptionAnalysis: MisconceptionAnalysis }>(
    '/api/ai/evaluate',
    {
      method: 'POST',
      body: JSON.stringify(payload),
    }
  );
}

export function generateAdaptiveApi(payload: {
  overview: ConceptOverview;
  previousMode: LearningMode;
  sourceMaterial?: string;
  evaluations: QuestionEvaluation[];
  misconceptionAnalysis: MisconceptionAnalysis;
}): Promise<{ adaptiveExplanation: AdaptiveExplanation }> {
  return requestJson<{ adaptiveExplanation: AdaptiveExplanation }>('/api/ai/adapt', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}
