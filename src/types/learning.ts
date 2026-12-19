export type LearningMode = 'story' | 'visual' | 'reallife' | 'simple';
export type ContentLanguage = 'en' | 'hi';

export interface ConceptSubtopic {
  title: string;
  brief: string;
}

export interface ConceptTerm {
  term: string;
  definition: string;
}

export interface ConceptOverview {
  mainConcept: string;
  summary: string;
  difficultyLevel: 'Foundational' | 'Intermediate' | 'Advanced';
  estimatedMinutes: number;
  subtopics: ConceptSubtopic[];
  keyTerminology: ConceptTerm[];
  prerequisites: string[];
  sourceLabel?: string;
}

export interface PrerequisiteNode {
  id: string;
  title: string;
  importance: 'Essential' | 'Helpful';
  dependsOnIds: string[];
  primerSummary: string;
  whyItMatters: string;
  quickExample: string;
}

export interface PrerequisiteDiagnosticQuestion {
  id: string;
  prerequisiteId: string;
  prerequisiteTitle: string;
  prompt: string;
  options: string[];
  correctAnswer: string;
  quickRefresher: string;
}

export interface ConceptDependencyMap {
  targetConcept: string;
  mermaidCode: string;
  summary: string;
  prerequisites: PrerequisiteNode[];
  diagnosticQuestions: PrerequisiteDiagnosticQuestion[];
}

export interface StoryExplanation {
  title: string;
  setting: string;
  characters: {
    name: string;
    roleInStory: string;
    conceptParallel: string;
  }[];
  chapters: {
    heading: string;
    narrative: string;
    conceptConnection: string;
  }[];
  shortTakeaway: string;
  comprehensionQuestion: {
    question: string;
    hint: string;
    answerExplanation: string;
  };
}

export interface VisualExplanation {
  title: string;
  diagramCaption: string;
  mermaidCode: string;
  steps: {
    stepNumber: number;
    label: string;
    visualCue: string;
    explanation: string;
  }[];
  visualSummary: string;
  plainLanguageWalkthrough: string;
}

export interface RealLifeExplanation {
  title: string;
  introHook: string;
  examples: {
    scenarioTitle: string;
    everydayContext: string;
    howConceptWorks: string;
    theoryLink: string;
  }[];
  applicationQuestion: {
    prompt: string;
    guidingClue: string;
    sampleAnswer: string;
  };
}

export interface SimpleLanguageExplanation {
  title: string;
  coreIdeaInOneSentence: string;
  shortSentences: string[];
  termGlossary: {
    word: string;
    everydayMeaning: string;
  }[];
  simpleExample: string;
  quickSummary: string;
}

export interface PreservedTerm {
  englishTerm: string;
  hindiEquivalent: string;
  meaningInContext: string;
}

export interface TranslatedExplanation {
  mode: LearningMode;
  language: 'hi';
  translatedTitle: string;
  coreSummary: string;
  sections: {
    heading: string;
    body: string;
    keyNote?: string;
  }[];
  preservedTerms: PreservedTerm[];
  takeaway: string;
  consistencyNote: string;
}

export type AssessmentQuestionType = 'multiple_choice' | 'true_false' | 'short_answer';

export interface AssessmentQuestion {
  id: string;
  type: AssessmentQuestionType;
  subtopic: string;
  prompt: string;
  options?: string[];
  correctAnswer: string;
  rubricNotes: string;
}

export interface QuestionEvaluation {
  questionId: string;
  subtopic: string;
  userAnswer: string;
  isCorrect: boolean;
  feedback: string;
  correctAnswerSummary: string;
}

export type MisconceptionConfidence = 'Possible Interpretation' | 'Likely Pattern' | 'Needs More Evidence';

export interface MisconceptionItem {
  subtopic: string;
  linkedConcept: string;
  likelyMisconception: string;
  whyConfusionHappens: string;
  evidenceFromAnswer?: string;
  confidenceLevel: MisconceptionConfidence;
  targetedCorrectiveExplanation: string;
  recommendedMode: LearningMode;
}

export interface MisconceptionAnalysis {
  hasGaps: boolean;
  overallStatus: 'Needs Review' | 'Developing Understanding' | 'Strong Progress';
  conceptsUnderstood: string[];
  conceptsNeedingPractice: string[];
  repeatedMistakes: string[];
  misconceptions: MisconceptionItem[];
  recommendedNextActivity: string;
  uncertaintyDisclaimer?: string;
}

export interface AdaptiveExplanation {
  targetSubtopic: string;
  previousApproachNote: string;
  switchedStrategy: LearningMode;
  whyMisunderstandingHappened: string;
  newExplanationTitle: string;
  newAnalogyOrExample: string;
  adaptedExplanationSteps: string[];
  keyClarification: string;
}

export interface AssessmentAttempt {
  attemptNumber: number;
  timestamp: string;
  isReassessment: boolean;
  modeUsed?: LearningMode;
  questions: AssessmentQuestion[];
  evaluations: QuestionEvaluation[];
  misconceptionAnalysis: MisconceptionAnalysis;
  scoreCount: number;
  totalCount: number;
}

export interface LearningSession {
  id: string;
  userId: string;
  title: string;
  inputType: 'topic' | 'text' | 'pdf';
  sourceSnippet: string;
  isSampleDemo: boolean;
  conceptOverview: ConceptOverview;
  dependencyMap?: ConceptDependencyMap;
  prerequisiteDiagnosticResults?: Record<string, { selected: string; isCorrect: boolean }>;
  selectedModes: LearningMode[];
  activeMode: LearningMode;
  activeLanguage?: ContentLanguage;
  explanations: {
    story?: StoryExplanation;
    visual?: VisualExplanation;
    reallife?: RealLifeExplanation;
    simple?: SimpleLanguageExplanation;
  };
  translations?: Partial<Record<LearningMode, TranslatedExplanation>>;
  assessmentAttempts: AssessmentAttempt[];
  adaptiveExplanations: AdaptiveExplanation[];
  savedOffline?: boolean;
  cachedAt?: string;
  syncStatus?: 'local-only' | 'synced';
  status: 'in_progress' | 'completed';
  createdAt: string;
  updatedAt: string;
}

export interface PdfExtractedSection {
  id: string;
  title: string;
  preview: string;
  content: string;
  wordCount: number;
}

export interface PdfExtractionResult {
  fileName: string;
  pageCount: number;
  totalWords: number;
  fullText: string;
  sections: PdfExtractedSection[];
}

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  isGuest: boolean;
}

export interface AccessibilitySettings {
  fontSize: 'standard' | 'large' | 'xlarge';
  highContrast: boolean;
  reducedMotion: boolean;
}

export interface ModeEffectivenessRecord {
  mode: LearningMode;
  sessionsUsed: number;
  assessmentAttempts: number;
  averageAccuracy: number | null;
  improvedTransitions: number;
}

export interface DynamicLearningDna {
  totalSessions: number;
  totalAssessments: number;
  modesExplored: ModeEffectivenessRecord[];
  overallAccuracy: number | null;
  repeatedMisconceptions: { label: string; count: number }[];
  conceptsRequiringRevision: string[];
  helpedImproveApproaches: {
    mode: LearningMode;
    evidenceNote: string;
    scoreDeltaPercent: number;
    sessionTitle: string;
  }[];
  recommendation: {
    suggestedMode: LearningMode | null;
    basis: string;
  };
}
