import type {
  AdaptiveExplanation,
  AssessmentQuestion,
  ConceptDependencyMap,
  ConceptOverview,
  LearningMode,
  MisconceptionAnalysis,
  QuestionEvaluation,
  RealLifeExplanation,
  SimpleLanguageExplanation,
  StoryExplanation,
  TranslatedExplanation,
  VisualExplanation,
} from '../src/types/learning.ts';

const OPENROUTER_URL = 'https://openrouter.ai/api/v1/chat/completions';
const MODEL_NAME = process.env.OPENROUTER_MODEL?.trim() || 'openai/gpt-4o-mini';

export class AiServiceError extends Error {
  code: string;
  statusCode: number;
  constructor(message: string, code: string, statusCode = 500) {
    super(message);
    this.name = 'AiServiceError';
    this.code = code;
    this.statusCode = statusCode;
  }
}

export function isAiConfigured(): boolean {
  return Boolean(process.env.OPENROUTER_API_KEY && process.env.OPENROUTER_API_KEY.trim().length > 0);
}

function getApiKey(): string {
  const apiKey = process.env.OPENROUTER_API_KEY?.trim();
  if (!apiKey) {
    throw new AiServiceError(
      'Live AI generation is unavailable because OPENROUTER_API_KEY is not configured on the server. Use the labeled Photosynthesis Sample Journey to test every adaptive step.',
      'MISSING_API_KEY',
      503
    );
  }
  return apiKey;
}

function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function classifyUpstreamError(err: unknown): AiServiceError {
  if (err instanceof AiServiceError) return err;
  const raw = err instanceof Error ? err.message : String(err);
  const status = (err as { status?: number })?.status;

  if (status === 400 && /API_KEY_INVALID|invalid.*key|No auth credentials/i.test(raw)) {
    return new AiServiceError(
      'The configured OPENROUTER_API_KEY appears invalid. Please check your environment variable.',
      'API_KEY_INVALID',
      400
    );
  }
  if (status === 401 || status === 403) {
    return new AiServiceError(
      'AI provider access was denied. Verify your OPENROUTER_API_KEY.',
      'PERMISSION_DENIED',
      403
    );
  }
  if (status === 429 || /RESOURCE_EXHAUSTED/i.test(raw)) {
    return new AiServiceError(
      'AI request quota was temporarily reached. Please wait a moment and try again.',
      'RATE_LIMIT',
      429
    );
  }
  if (/UPSTREAM_TIMEOUT/i.test(raw)) {
    return new AiServiceError(
      'The AI learning engine took too long to respond. Please retry, or open the pre-authored Photosynthesis Sample Journey.',
      'UPSTREAM_TIMEOUT',
      504
    );
  }
  return new AiServiceError(
    'Unable to reach the AI learning engine right now. Please try again in a moment.',
    'UPSTREAM_ERROR',
    502
  );
}

function cleanMermaidCode(raw: string): string {
  return raw
    .replace(/^```mermaid\s*/i, '')
    .replace(/^```\s*/i, '')
    .replace(/```$/i, '')
    .replace(/\r\n/g, '\n')
    .trim()
    .replace(/\["([^"]*)"\]/g, (_m, inner: string) => `["${inner.replace(/[<>]/g, '').replace(/"/g, "'")}"]`);
}

async function runStructuredInteraction<T>(opts: {
  systemInstruction: string;
  input: string;
  schema: Record<string, unknown>;
  thinkingLevel?: 'low' | 'medium' | 'high';
}): Promise<T> {
  const apiKey = getApiKey();
  let lastErr: unknown;
  let useJsonSchema = true;

  for (let attempt = 0; attempt < 3; attempt++) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 45000);
    try {
      const schemaInstruction = useJsonSchema
        ? ''
        : `\n\nRespond ONLY with a single valid JSON object that matches this JSON Schema exactly:\n${JSON.stringify(opts.schema)}`;
      const response = await fetch(OPENROUTER_URL, {
        method: 'POST',
        signal: controller.signal,
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${apiKey}`,
          'HTTP-Referer': process.env.APP_URL || 'https://conceptora.app',
          'X-Title': 'CONCEPTORA',
        },
        body: JSON.stringify({
          model: MODEL_NAME,
          messages: [
            { role: 'system', content: opts.systemInstruction },
            { role: 'user', content: opts.input + schemaInstruction },
          ],
          response_format: useJsonSchema
            ? {
                type: 'json_schema',
                json_schema: { name: 'conceptora_response', schema: opts.schema },
              }
            : { type: 'json_object' },
          reasoning: opts.thinkingLevel ? { effort: opts.thinkingLevel } : undefined,
          temperature: 0.7,
        }),
      });

      if (!response.ok) {
        const errBody = await response.json().catch(() => ({}));
        const message =
          (errBody as { error?: { message?: string } })?.error?.message ||
          `OpenRouter request failed with status ${response.status}`;
        const err = new Error(message) as Error & { status?: number };
        err.status = response.status;
        if (useJsonSchema && response.status === 400 && /response_format|json_schema|structured/i.test(message)) {
          useJsonSchema = false;
          continue;
        }
        throw err;
      }

      const payload = (await response.json()) as {
        choices?: { message?: { content?: string } }[];
      };
      const rawText = payload.choices?.[0]?.message?.content?.trim();
      if (!rawText) {
        throw new AiServiceError('Empty structured response received from AI.', 'EMPTY_RESPONSE', 502);
      }
      const cleanJson = rawText.replace(/^```json\s*/i, '').replace(/```$/i, '').trim();
      const parsed = JSON.parse(cleanJson) as T;

      const requiredKeys = (opts.schema as { required?: string[] }).required;
      if (useJsonSchema && Array.isArray(requiredKeys) && requiredKeys.length > 0) {
        const missing = requiredKeys.filter((k) => !(k in (parsed as Record<string, unknown>)));
        if (missing.length > 0) {
          console.error('[openrouter-schema-miss]', { missing, model: MODEL_NAME });
          useJsonSchema = false;
          lastErr = new Error(`Missing required keys: ${missing.join(', ')}`);
          continue;
        }
      }
      return parsed;
    } catch (err) {
      lastErr = err;
      if ((err as Error)?.name === 'AbortError') {
        lastErr = new Error('UPSTREAM_TIMEOUT');
      }
      const status = (err as { status?: number })?.status;
      const isRetryable = status === 429 || (status !== undefined && status >= 500);
      if (isRetryable && attempt < 1) {
        await sleep(600 * Math.pow(2, attempt));
        continue;
      }
      break;
    } finally {
      clearTimeout(timer);
    }
  }

  console.error('[openrouter-upstream]', lastErr);
  throw classifyUpstreamError(lastErr);
}

export async function analyzeConcept(inputText: string, sourceLabel = 'Topic input'): Promise<ConceptOverview> {
  const trimmed = inputText.trim().slice(0, 12000);
  const result = await runStructuredInteraction<ConceptOverview>({
    systemInstruction:
      'You are CONCEPTORA, an expert educational curriculum designer focused on clarity and accessibility. Analyze the learner input and extract a structured, accurate concept overview.',
    input: `Analyze the following educational topic or study material (Source: ${sourceLabel}) and return a structured overview:\n\n${trimmed}`,
    thinkingLevel: 'low',
    schema: {
      type: 'object',
      properties: {
        mainConcept: { type: 'string', description: 'Clear, concise title of the main concept.' },
        summary: { type: 'string', description: 'A 2-3 sentence friendly overview of what this concept is about.' },
        difficultyLevel: { type: 'string', enum: ['Foundational', 'Intermediate', 'Advanced'] },
        estimatedMinutes: { type: 'integer', description: 'Estimated study time in minutes (between 5 and 25).' },
        subtopics: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              title: { type: 'string' },
              brief: { type: 'string' },
            },
            required: ['title', 'brief'],
          },
          description: '3 to 5 core subtopics.',
        },
        keyTerminology: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              term: { type: 'string' },
              definition: { type: 'string' },
            },
            required: ['term', 'definition'],
          },
          description: '4 to 6 key terms with accessible definitions.',
        },
        prerequisites: {
          type: 'array',
          items: { type: 'string' },
          description: '2 to 4 helpful prerequisite ideas.',
        },
      },
      required: ['mainConcept', 'summary', 'difficultyLevel', 'estimatedMinutes', 'subtopics', 'keyTerminology', 'prerequisites'],
    },
  });

  return {
    ...result,
    sourceLabel,
  };
}

export async function analyzeConceptDependencies(
  overview: ConceptOverview,
  sourceMaterial: string
): Promise<ConceptDependencyMap> {
  const result = await runStructuredInteraction<ConceptDependencyMap>({
    systemInstruction:
      'You are CONCEPTORA Concept Dependency Mapper. Identify the essential and helpful prerequisite concepts a learner needs BEFORE mastering the target topic. Output a clean Mermaid flowchart LR diagram using simple alphanumeric IDs (P1, P2, P3, P4, T) and double-quoted labels without HTML tags or backticks. Include 3 short diagnostic multiple-choice questions to spot possible prerequisite knowledge gaps.',
    input: `Target Concept: ${overview.mainConcept}\nSummary: ${overview.summary}\nListed Prerequisites: ${overview.prerequisites.join(', ')}\nReference snippet: ${sourceMaterial.slice(0, 3500)}\nReturn 3 to 4 prerequisite nodes connected into the target concept, plus 3 diagnostic questions (one per key prerequisite).`,
    thinkingLevel: 'low',
    schema: {
      type: 'object',
      properties: {
        targetConcept: { type: 'string' },
        mermaidCode: {
          type: 'string',
          description: 'Valid Mermaid flowchart LR syntax connecting prerequisites into the target concept.',
        },
        summary: { type: 'string' },
        prerequisites: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              id: { type: 'string' },
              title: { type: 'string' },
              importance: { type: 'string', enum: ['Essential', 'Helpful'] },
              dependsOnIds: { type: 'array', items: { type: 'string' } },
              primerSummary: { type: 'string' },
              whyItMatters: { type: 'string' },
              quickExample: { type: 'string' },
            },
            required: ['id', 'title', 'importance', 'dependsOnIds', 'primerSummary', 'whyItMatters', 'quickExample'],
          },
        },
        diagnosticQuestions: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              id: { type: 'string' },
              prerequisiteId: { type: 'string' },
              prerequisiteTitle: { type: 'string' },
              prompt: { type: 'string' },
              options: { type: 'array', items: { type: 'string' } },
              correctAnswer: { type: 'string' },
              quickRefresher: { type: 'string' },
            },
            required: ['id', 'prerequisiteId', 'prerequisiteTitle', 'prompt', 'options', 'correctAnswer', 'quickRefresher'],
          },
        },
      },
      required: ['targetConcept', 'mermaidCode', 'summary', 'prerequisites', 'diagnosticQuestions'],
    },
  });

  return {
    ...result,
    mermaidCode: cleanMermaidCode(result.mermaidCode),
  };
}

export async function generateStoryExplanation(
  overview: ConceptOverview,
  sourceMaterial: string
): Promise<StoryExplanation> {
  return runStructuredInteraction<StoryExplanation>({
    systemInstruction:
      'You are CONCEPTORA Story Mode. Transform educational concepts into warm, memorable, scientifically accurate stories with relatable characters, clear concept parallels, and a check-in question.',
    input: `Create a Story Mode explanation for:\nConcept: ${overview.mainConcept}\nSubtopics: ${overview.subtopics.map((s) => s.title).join(', ')}\nReference material: ${sourceMaterial.slice(0, 4500)}`,
    thinkingLevel: 'low',
    schema: {
      type: 'object',
      properties: {
        title: { type: 'string' },
        setting: { type: 'string' },
        characters: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              name: { type: 'string' },
              roleInStory: { type: 'string' },
              conceptParallel: { type: 'string' },
            },
            required: ['name', 'roleInStory', 'conceptParallel'],
          },
        },
        chapters: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              heading: { type: 'string' },
              narrative: { type: 'string' },
              conceptConnection: { type: 'string' },
            },
            required: ['heading', 'narrative', 'conceptConnection'],
          },
        },
        shortTakeaway: { type: 'string' },
        comprehensionQuestion: {
          type: 'object',
          properties: {
            question: { type: 'string' },
            hint: { type: 'string' },
            answerExplanation: { type: 'string' },
          },
          required: ['question', 'hint', 'answerExplanation'],
        },
      },
      required: ['title', 'setting', 'characters', 'chapters', 'shortTakeaway', 'comprehensionQuestion'],
    },
  });
}

export async function generateVisualExplanation(
  overview: ConceptOverview,
  sourceMaterial: string
): Promise<VisualExplanation> {
  const result = await runStructuredInteraction<VisualExplanation>({
    systemInstruction:
      'You are CONCEPTORA Visual Mode. Create a clear Mermaid flowchart diagram plus a step-by-step visual breakdown and plain-language explanation. For mermaidCode, always output valid Mermaid v11 syntax starting with "flowchart TD" using simple alphanumeric node IDs (A, B, C, D, E, F) and double-quoted labels like A["Step 1: Sunlight Enters"], with NO markdown backticks, NO HTML tags, and NO parentheses inside unquoted labels.',
    input: `Create a Visual Mode explanation for:\nConcept: ${overview.mainConcept}\nSubtopics: ${overview.subtopics.map((s) => s.title).join(', ')}\nReference material: ${sourceMaterial.slice(0, 4500)}`,
    thinkingLevel: 'low',
    schema: {
      type: 'object',
      properties: {
        title: { type: 'string' },
        diagramCaption: { type: 'string' },
        mermaidCode: { type: 'string' },
        steps: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              stepNumber: { type: 'integer' },
              label: { type: 'string' },
              visualCue: { type: 'string' },
              explanation: { type: 'string' },
            },
            required: ['stepNumber', 'label', 'visualCue', 'explanation'],
          },
        },
        visualSummary: { type: 'string' },
        plainLanguageWalkthrough: { type: 'string' },
      },
      required: ['title', 'diagramCaption', 'mermaidCode', 'steps', 'visualSummary', 'plainLanguageWalkthrough'],
    },
  });

  return {
    ...result,
    mermaidCode: cleanMermaidCode(result.mermaidCode),
  };
}

export async function generateRealLifeExamples(
  overview: ConceptOverview,
  sourceMaterial: string
): Promise<RealLifeExplanation> {
  return runStructuredInteraction<RealLifeExplanation>({
    systemInstruction:
      'You are CONCEPTORA Real-Life Mode. Connect abstract educational concepts to at least two relatable everyday situations, showing clearly how each situation maps to the underlying theory, plus an application question.',
    input: `Create a Real-Life Mode explanation for:\nConcept: ${overview.mainConcept}\nSubtopics: ${overview.subtopics.map((s) => s.title).join(', ')}\nReference material: ${sourceMaterial.slice(0, 4500)}`,
    thinkingLevel: 'low',
    schema: {
      type: 'object',
      properties: {
        title: { type: 'string' },
        introHook: { type: 'string' },
        examples: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              scenarioTitle: { type: 'string' },
              everydayContext: { type: 'string' },
              howConceptWorks: { type: 'string' },
              theoryLink: { type: 'string' },
            },
            required: ['scenarioTitle', 'everydayContext', 'howConceptWorks', 'theoryLink'],
          },
        },
        applicationQuestion: {
          type: 'object',
          properties: {
            prompt: { type: 'string' },
            guidingClue: { type: 'string' },
            sampleAnswer: { type: 'string' },
          },
          required: ['prompt', 'guidingClue', 'sampleAnswer'],
        },
      },
      required: ['title', 'introHook', 'examples', 'applicationQuestion'],
    },
  });
}

export async function simplifyExplanation(
  overview: ConceptOverview,
  sourceMaterial: string
): Promise<SimpleLanguageExplanation> {
  return runStructuredInteraction<SimpleLanguageExplanation>({
    systemInstruction:
      'You are CONCEPTORA Simple Language Mode. Explain complex material using short sentences, plain everyday words, and clear definitions while preserving full scientific or technical accuracy.',
    input: `Create a Simple Language Mode explanation for:\nConcept: ${overview.mainConcept}\nSubtopics: ${overview.subtopics.map((s) => s.title).join(', ')}\nReference material: ${sourceMaterial.slice(0, 4500)}`,
    thinkingLevel: 'low',
    schema: {
      type: 'object',
      properties: {
        title: { type: 'string' },
        coreIdeaInOneSentence: { type: 'string' },
        shortSentences: { type: 'array', items: { type: 'string' } },
        termGlossary: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              word: { type: 'string' },
              everydayMeaning: { type: 'string' },
            },
            required: ['word', 'everydayMeaning'],
          },
        },
        simpleExample: { type: 'string' },
        quickSummary: { type: 'string' },
      },
      required: ['title', 'coreIdeaInOneSentence', 'shortSentences', 'termGlossary', 'simpleExample', 'quickSummary'],
    },
  });
}

export async function translateExplanationToHindi(opts: {
  overview: ConceptOverview;
  mode: LearningMode;
  explanationJson: string;
}): Promise<TranslatedExplanation> {
  const result = await runStructuredInteraction<Omit<TranslatedExplanation, 'mode' | 'language'>>({
    systemInstruction:
      'You are CONCEPTORA Language Bridge (English to Hindi). Translate the provided educational explanation into natural, clear, learner-friendly Hindi (Devanagari script). CRITICAL: Preserve essential scientific/technical terms in English inside parentheses or in preservedTerms, provide accurate Hindi equivalents and plain meanings, and keep exact factual consistency with the original explanation.',
    input: `Concept: ${opts.overview.mainConcept}\nMode: ${opts.mode}\nOriginal English explanation (JSON):\n${opts.explanationJson.slice(0, 6500)}\nReturn a structured Hindi Language Bridge version with 3-5 sections mirroring the original, plus 4-6 preservedTerms.`,
    thinkingLevel: 'low',
    schema: {
      type: 'object',
      properties: {
        translatedTitle: { type: 'string' },
        coreSummary: { type: 'string' },
        sections: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              heading: { type: 'string' },
              body: { type: 'string' },
              keyNote: { type: 'string' },
            },
            required: ['heading', 'body'],
          },
        },
        preservedTerms: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              englishTerm: { type: 'string' },
              hindiEquivalent: { type: 'string' },
              meaningInContext: { type: 'string' },
            },
            required: ['englishTerm', 'hindiEquivalent', 'meaningInContext'],
          },
        },
        takeaway: { type: 'string' },
        consistencyNote: { type: 'string' },
      },
      required: ['translatedTitle', 'coreSummary', 'sections', 'preservedTerms', 'takeaway', 'consistencyNote'],
    },
  });

  return {
    ...result,
    mode: opts.mode,
    language: 'hi',
  };
}

export async function generateAssessment(opts: {
  overview: ConceptOverview;
  modeUsed: LearningMode;
  sourceMaterial?: string;
  explanationContext?: string;
  focusSubtopics?: string[];
  isReassessment?: boolean;
}): Promise<AssessmentQuestion[]> {
  const focusNote =
    opts.focusSubtopics && opts.focusSubtopics.length > 0
      ? `Focus especially on these areas that need reinforcement: ${opts.focusSubtopics.join(', ')}. Use fresh question wording so the learner isn't repeating the exact same question.`
      : 'Cover the core subtopics evenly.';

  const materialSnippet = opts.sourceMaterial?.trim()
    ? `\nActual study source material:\n${opts.sourceMaterial.slice(0, 4000)}`
    : '';
  const explanationSnippet = opts.explanationContext?.trim()
    ? `\nExplanation content the learner just studied (${opts.modeUsed} mode):\n${opts.explanationContext.slice(0, 2500)}`
    : '';

  const result = await runStructuredInteraction<{ questions: AssessmentQuestion[] }>({
    systemInstruction:
      'You are CONCEPTORA Assessment Engine. Generate 4 clear, fair diagnostic questions (a mix of multiple_choice, true_false, and short_answer) directly grounded in the actual learning content and source material provided, testing real conceptual understanding rather than rote memorization.',
    input: `Concept: ${opts.overview.mainConcept}\nSubtopics: ${opts.overview.subtopics.map((s) => s.title).join(', ')}\nCurrent explanation mode: ${opts.modeUsed}\n${focusNote}${materialSnippet}${explanationSnippet}\nReturn exactly 4 questions: 2 multiple_choice (4 options each), 1 true_false (options: ["True", "False"]), and 1 short_answer.`,
    thinkingLevel: 'low',
    schema: {
      type: 'object',
      properties: {
        questions: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              id: { type: 'string' },
              type: { type: 'string', enum: ['multiple_choice', 'true_false', 'short_answer'] },
              subtopic: { type: 'string' },
              prompt: { type: 'string' },
              options: { type: 'array', items: { type: 'string' } },
              correctAnswer: { type: 'string' },
              rubricNotes: { type: 'string' },
            },
            required: ['id', 'type', 'subtopic', 'prompt', 'options', 'correctAnswer', 'rubricNotes'],
          },
        },
      },
      required: ['questions'],
    },
  });

  return result.questions.map((q, idx) => ({
    ...q,
    id: q.id || `q_${Date.now()}_${idx + 1}`,
    options: q.type === 'short_answer' ? undefined : q.options,
  }));
}

export async function evaluateAnswers(opts: {
  overview: ConceptOverview;
  questions: AssessmentQuestion[];
  userAnswers: Record<string, string>;
}): Promise<QuestionEvaluation[]> {
  const formattedQA = opts.questions.map((q) => ({
    questionId: q.id,
    type: q.type,
    subtopic: q.subtopic,
    prompt: q.prompt,
    expectedAnswer: q.correctAnswer,
    rubricNotes: q.rubricNotes,
    learnerAnswer: (opts.userAnswers[q.id] || '').trim() || '(No answer provided)',
  }));

  const result = await runStructuredInteraction<{ evaluations: QuestionEvaluation[] }>({
    systemInstruction:
      'You are CONCEPTORA Evaluation Engine. Grade learner answers fairly and compassionately. For short_answer questions, accept conceptually accurate wording even if phrased differently from the sample answer. Never shame the learner.',
    input: `Concept: ${opts.overview.mainConcept}\nEvaluate each learner answer:\n${JSON.stringify(formattedQA, null, 2)}`,
    thinkingLevel: 'low',
    schema: {
      type: 'object',
      properties: {
        evaluations: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              questionId: { type: 'string' },
              subtopic: { type: 'string' },
              userAnswer: { type: 'string' },
              isCorrect: { type: 'boolean' },
              feedback: { type: 'string' },
              correctAnswerSummary: { type: 'string' },
            },
            required: ['questionId', 'subtopic', 'userAnswer', 'isCorrect', 'feedback', 'correctAnswerSummary'],
          },
        },
      },
      required: ['evaluations'],
    },
  });

  return result.evaluations;
}

export async function identifyMisconceptions(opts: {
  overview: ConceptOverview;
  evaluations: QuestionEvaluation[];
  priorRepeatedMistakes?: string[];
}): Promise<MisconceptionAnalysis> {
  return runStructuredInteraction<MisconceptionAnalysis>({
    systemInstruction:
      'You are CONCEPTORA Misconception Detector. Examine assessment results carefully to infer possible misunderstandings behind incorrect answers, link each to its exact subtopic/concept, and provide a targeted corrective explanation. IMPORTANT: Never present an inferred misunderstanding as a confirmed psychological fact—use hedged language ("may suggest", "could indicate") and assign an honest confidenceLevel ("Possible Interpretation", "Likely Pattern", or "Needs More Evidence"). Use progress labels ("Needs Review", "Developing Understanding", or "Strong Progress")—never claim complete mastery from a single quiz.',
    input: `Concept: ${opts.overview.mainConcept}\nEvaluations:\n${JSON.stringify(opts.evaluations, null, 2)}\nPrior struggles: ${JSON.stringify(opts.priorRepeatedMistakes || [])}`,
    thinkingLevel: 'low',
    schema: {
      type: 'object',
      properties: {
        hasGaps: { type: 'boolean' },
        overallStatus: { type: 'string', enum: ['Needs Review', 'Developing Understanding', 'Strong Progress'] },
        conceptsUnderstood: { type: 'array', items: { type: 'string' } },
        conceptsNeedingPractice: { type: 'array', items: { type: 'string' } },
        repeatedMistakes: { type: 'array', items: { type: 'string' } },
        uncertaintyDisclaimer: { type: 'string' },
        misconceptions: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              subtopic: { type: 'string' },
              linkedConcept: { type: 'string' },
              likelyMisconception: { type: 'string' },
              whyConfusionHappens: { type: 'string' },
              evidenceFromAnswer: { type: 'string' },
              confidenceLevel: {
                type: 'string',
                enum: ['Possible Interpretation', 'Likely Pattern', 'Needs More Evidence'],
              },
              targetedCorrectiveExplanation: { type: 'string' },
              recommendedMode: { type: 'string', enum: ['story', 'visual', 'reallife', 'simple'] },
            },
            required: [
              'subtopic',
              'linkedConcept',
              'likelyMisconception',
              'whyConfusionHappens',
              'confidenceLevel',
              'targetedCorrectiveExplanation',
              'recommendedMode',
            ],
          },
        },
        recommendedNextActivity: { type: 'string' },
      },
      required: [
        'hasGaps',
        'overallStatus',
        'conceptsUnderstood',
        'conceptsNeedingPractice',
        'repeatedMistakes',
        'uncertaintyDisclaimer',
        'misconceptions',
        'recommendedNextActivity',
      ],
    },
  });
}

export async function generateAdaptiveExplanation(opts: {
  overview: ConceptOverview;
  previousMode: LearningMode;
  sourceMaterial?: string;
  evaluations: QuestionEvaluation[];
  misconceptionAnalysis: MisconceptionAnalysis;
}): Promise<AdaptiveExplanation> {
  const incorrectItems = opts.evaluations.filter((e) => !e.isCorrect);
  const modeChoices: LearningMode[] = ['story', 'visual', 'reallife', 'simple'].filter(
    (m) => m !== opts.previousMode
  ) as LearningMode[];
  const materialSnippet = opts.sourceMaterial?.trim()
    ? `\nSource material reference:\n${opts.sourceMaterial.slice(0, 3000)}`
    : '';

  return runStructuredInteraction<AdaptiveExplanation>({
    systemInstruction:
      'You are CONCEPTORA Adaptive Teaching Engine. Philosophy: "If a learner cannot understand an explanation, change the explanation, not the learner." NEVER repeat the previous style of explanation. Diagnose why the misunderstanding happened, switch to a fresh teaching strategy from the allowed alternatives, and provide a brand-new analogy or concrete example faithful to the study content.',
    input: `Concept: ${opts.overview.mainConcept}\nPrevious Mode: ${opts.previousMode}\nAllowed alternative modes to switch to: ${modeChoices.join(', ')}${materialSnippet}\nIncorrect answers:\n${JSON.stringify(incorrectItems, null, 2)}\nMisconception analysis:\n${JSON.stringify(opts.misconceptionAnalysis, null, 2)}`,
    thinkingLevel: 'low',
    schema: {
      type: 'object',
      properties: {
        targetSubtopic: { type: 'string' },
        previousApproachNote: { type: 'string' },
        switchedStrategy: { type: 'string', enum: ['story', 'visual', 'reallife', 'simple'] },
        whyMisunderstandingHappened: { type: 'string' },
        newExplanationTitle: { type: 'string' },
        newAnalogyOrExample: { type: 'string' },
        adaptedExplanationSteps: { type: 'array', items: { type: 'string' } },
        keyClarification: { type: 'string' },
      },
      required: [
        'targetSubtopic',
        'previousApproachNote',
        'switchedStrategy',
        'whyMisunderstandingHappened',
        'newExplanationTitle',
        'newAnalogyOrExample',
        'adaptedExplanationSteps',
        'keyClarification',
      ],
    },
  });
}
