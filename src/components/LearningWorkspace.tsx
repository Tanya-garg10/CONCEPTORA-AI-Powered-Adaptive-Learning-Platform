import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  BookmarkCheck,
  BookmarkPlus,
  BookOpen,
  Compass,
  FileText,
  FileUp,
  GitBranch,
  Languages,
  Loader2,
  MessageSquareText,
  PlusCircle,
  Sparkles,
} from 'lucide-react';
import {
  PHOTOSYNTHESIS_DEPENDENCY_MAP,
  PHOTOSYNTHESIS_HINDI_TRANSLATIONS,
} from '../data/innovationSampleData';
import {
  PHOTOSYNTHESIS_REALLIFE,
  PHOTOSYNTHESIS_SIMPLE,
  PHOTOSYNTHESIS_STORY,
  PHOTOSYNTHESIS_VISUAL,
} from '../data/photosynthesisSample';
import { useOnlineStatus } from '../hooks/useOnlineStatus';
import {
  analyzeConceptApi,
  explainConceptApi,
  extractPdfFile,
  fetchDependencyMapApi,
  translateExplanationApi,
} from '../services/apiClient';
import { computeDynamicLearningDna } from '../services/learningDnaService';
import { ConceptDependencyMapper } from './ConceptDependencyMapper';
import {
  HindiBridgeExplanationView,
  RealLifeModeView,
  SimpleModeView,
  StoryModeView,
  VisualModeView,
} from './ExplanationRenderers';
import { UnderstandingLoopPanel } from './UnderstandingLoopPanel';
import type {
  AdaptiveExplanation,
  AssessmentAttempt,
  AuthUser,
  ContentLanguage,
  LearningMode,
  LearningSession,
  PdfExtractionResult,
  RealLifeExplanation,
  SimpleLanguageExplanation,
  StoryExplanation,
  VisualExplanation,
} from '../types/learning';

interface LearningWorkspaceProps {
  user: AuthUser;
  sessions: LearningSession[];
  aiConfigured: boolean;
  activeSession: LearningSession | null;
  pendingTopic?: { topic: string; mode: LearningMode } | null;
  pendingPdfFile?: File | null;
  onClearPending: () => void;
  onSaveSession: (session: LearningSession) => void;
  onToggleOffline: (session: LearningSession) => void;
  onStartFreshSession: () => void;
  onLaunchSampleDemo: (mode?: LearningMode) => void;
  onBackToDashboard: () => void;
}

const MODE_TABS: { id: LearningMode; label: string; icon: React.ReactNode }[] = [
  { id: 'story', label: 'Story Mode', icon: <BookOpen className="h-4 w-4" aria-hidden="true" /> },
  { id: 'visual', label: 'Visual Mode', icon: <GitBranch className="h-4 w-4" aria-hidden="true" /> },
  { id: 'reallife', label: 'Real-Life Mode', icon: <Compass className="h-4 w-4" aria-hidden="true" /> },
  { id: 'simple', label: 'Simple Language', icon: <MessageSquareText className="h-4 w-4" aria-hidden="true" /> },
];

function summarizeExplanationForAssessment(
  mode: LearningMode,
  explanation:
    | StoryExplanation
    | VisualExplanation
    | RealLifeExplanation
    | SimpleLanguageExplanation
    | undefined
): string {
  if (!explanation) return '';
  if (mode === 'story') {
    const e = explanation as StoryExplanation;
    return [e.title, ...e.chapters.map((c) => `${c.heading}: ${c.conceptConnection}`), e.shortTakeaway].join('\n');
  }
  if (mode === 'visual') {
    const e = explanation as VisualExplanation;
    return [e.title, ...e.steps.map((s) => `${s.label}: ${s.explanation}`), e.plainLanguageWalkthrough].join('\n');
  }
  if (mode === 'reallife') {
    const e = explanation as RealLifeExplanation;
    return [e.title, ...e.examples.map((ex) => `${ex.scenarioTitle}: ${ex.theoryLink}`)].join('\n');
  }
  const e = explanation as SimpleLanguageExplanation;
  return [e.title, e.coreIdeaInOneSentence, ...e.shortSentences, e.quickSummary].join('\n');
}

export const LearningWorkspace: React.FC<LearningWorkspaceProps> = ({
  user,
  sessions,
  aiConfigured,
  activeSession,
  pendingTopic,
  pendingPdfFile,
  onClearPending,
  onSaveSession,
  onToggleOffline,
  onStartFreshSession,
  onLaunchSampleDemo,
  onBackToDashboard,
}) => {
  const isOnline = useOnlineStatus();
  const dna = useMemo(() => computeDynamicLearningDna(sessions), [sessions]);

  const [inputTab, setInputTab] = useState<'topic' | 'text' | 'pdf'>('topic');
  const [topicText, setTopicText] = useState('');
  const [pastedText, setPastedText] = useState('');
  const [pdfResult, setPdfResult] = useState<PdfExtractionResult | null>(null);
  const [selectedPdfSectionId, setSelectedPdfSectionId] = useState<string>('');
  const [preferredMode, setPreferredMode] = useState<LearningMode>('story');

  const [isExtractingPdf, setIsExtractingPdf] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [loadingMode, setLoadingMode] = useState<LearningMode | null>(null);
  const [isLoadingDeps, setIsLoadingDeps] = useState(false);
  const [depsError, setDepsError] = useState<string | null>(null);
  const [isTranslating, setIsTranslating] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [statusMessage, setStatusMessage] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);
  const activeSessionIdRef = useRef<string | null>(activeSession?.id || null);

  useEffect(() => {
    activeSessionIdRef.current = activeSession?.id || null;
    setErrorMsg('');
    setDepsError(null);
  }, [activeSession?.id]);

  // Set starting mode hint from Dynamic Learning DNA if there is real recorded evidence
  useEffect(() => {
    if (!activeSession && dna.recommendation.suggestedMode && dna.totalAssessments > 0) {
      setPreferredMode(dna.recommendation.suggestedMode);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dna.recommendation.suggestedMode]);

  // Handle pending topic or PDF triggered from Dashboard
  useEffect(() => {
    if (pendingTopic) {
      const { topic, mode } = pendingTopic;
      onClearPending();
      setInputTab('topic');
      setTopicText(topic);
      setPreferredMode(mode);
      void runAnalyzeAndCreateSession(topic, 'topic', 'Topic input', mode);
    } else if (pendingPdfFile) {
      const file = pendingPdfFile;
      onClearPending();
      setInputTab('pdf');
      void handlePdfUpload(file);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pendingTopic, pendingPdfFile]);

  async function handlePdfUpload(file: File) {
    setErrorMsg('');
    if (!isOnline) {
      setErrorMsg('Uploading and parsing a PDF requires an internet connection.');
      return;
    }
    setPdfResult(null);
    setIsExtractingPdf(true);
    try {
      const extracted = await extractPdfFile(file);
      setPdfResult(extracted);
      setSelectedPdfSectionId(extracted.sections[0]?.id || '');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to extract text from PDF.');
    } finally {
      setIsExtractingPdf(false);
    }
  }

  async function runAnalyzeAndCreateSession(
    rawInput: string,
    inputType: 'topic' | 'text' | 'pdf',
    sourceLabel: string,
    startMode: LearningMode
  ) {
    setErrorMsg('');
    if (!isOnline) {
      setErrorMsg(
        'You are offline. Analyzing a new concept with AI requires an internet connection. Open a saved lesson from History or launch the Photosynthesis Sample.'
      );
      return;
    }
    setIsAnalyzing(true);
    setStatusMessage('Analyzing concept structure...');
    try {
      const { overview } = await analyzeConceptApi(rawInput, sourceLabel);
      const now = new Date().toISOString();
      const newSession: LearningSession = {
        id: `sess_${Date.now()}`,
        userId: user.id,
        title: overview.mainConcept,
        inputType,
        sourceSnippet: rawInput.slice(0, 6000),
        isSampleDemo: false,
        conceptOverview: overview,
        selectedModes: [startMode],
        activeMode: startMode,
        activeLanguage: 'en',
        explanations: {},
        translations: {},
        assessmentAttempts: [],
        adaptiveExplanations: [],
        syncStatus: 'local-only',
        status: 'in_progress',
        createdAt: now,
        updatedAt: now,
      };

      onSaveSession(newSession);
      setIsAnalyzing(false);
      await fetchExplanationForSession(newSession, startMode);
    } catch (err) {
      setIsAnalyzing(false);
      setStatusMessage('');
      setErrorMsg(err instanceof Error ? err.message : 'Failed to analyze concept.');
    }
  }

  async function fetchExplanationForSession(session: LearningSession, mode: LearningMode) {
    const keepLang: ContentLanguage = session.activeLanguage || 'en';

    if (session.explanations[mode]) {
      const updated: LearningSession = {
        ...session,
        activeMode: mode,
        selectedModes: session.selectedModes.includes(mode)
          ? session.selectedModes
          : [...session.selectedModes, mode],
        updatedAt: new Date().toISOString(),
      };
      onSaveSession(updated);
      if (keepLang === 'hi' && !updated.translations?.[mode]) {
        await handleSwitchLanguage(updated, 'hi');
      }
      return;
    }

    if (session.isSampleDemo) {
      const sampleMap = {
        story: PHOTOSYNTHESIS_STORY,
        visual: PHOTOSYNTHESIS_VISUAL,
        reallife: PHOTOSYNTHESIS_REALLIFE,
        simple: PHOTOSYNTHESIS_SIMPLE,
      };
      const updated: LearningSession = {
        ...session,
        activeMode: mode,
        selectedModes: session.selectedModes.includes(mode)
          ? session.selectedModes
          : [...session.selectedModes, mode],
        explanations: {
          ...session.explanations,
          [mode]: sampleMap[mode],
        },
        translations: {
          ...PHOTOSYNTHESIS_HINDI_TRANSLATIONS,
          ...(session.translations || {}),
        },
        updatedAt: new Date().toISOString(),
      };
      onSaveSession(updated);
      return;
    }

    if (!isOnline) {
      setErrorMsg(
        'You are offline. Generating a new explanation mode requires an internet connection. Modes already generated in this session remain available.'
      );
      return;
    }

    setErrorMsg('');
    setLoadingMode(mode);
    setStatusMessage(`Generating ${MODE_TABS.find((t) => t.id === mode)?.label} explanation...`);
    try {
      const res = await explainConceptApi<
        StoryExplanation | VisualExplanation | RealLifeExplanation | SimpleLanguageExplanation
      >(mode, session.conceptOverview, session.sourceSnippet);

      const updated: LearningSession = {
        ...session,
        activeMode: mode,
        selectedModes: session.selectedModes.includes(mode)
          ? session.selectedModes
          : [...session.selectedModes, mode],
        explanations: {
          ...session.explanations,
          [mode]: res.explanation,
        },
        updatedAt: new Date().toISOString(),
      };
      if (activeSessionIdRef.current === session.id || activeSessionIdRef.current === null) {
        onSaveSession(updated);
      }
      setStatusMessage('');

      if (keepLang === 'hi' && (activeSessionIdRef.current === session.id || activeSessionIdRef.current === null)) {
        await handleSwitchLanguage(updated, 'hi');
      }
    } catch (err) {
      setStatusMessage('');
      setErrorMsg(err instanceof Error ? err.message : 'Unable to generate explanation for this mode.');
    } finally {
      setLoadingMode(null);
    }
  }

  async function handleGenerateDependencies(session: LearningSession) {
    setDepsError(null);
    if (session.isSampleDemo) {
      onSaveSession({
        ...session,
        dependencyMap: PHOTOSYNTHESIS_DEPENDENCY_MAP,
        updatedAt: new Date().toISOString(),
      });
      return;
    }

    if (!isOnline) {
      setDepsError('Mapping prerequisites requires an internet connection.');
      return;
    }

    setIsLoadingDeps(true);
    try {
      const { dependencyMap } = await fetchDependencyMapApi(
        session.conceptOverview,
        session.sourceSnippet
      );
      if (activeSessionIdRef.current === session.id) {
        onSaveSession({
          ...session,
          dependencyMap,
          updatedAt: new Date().toISOString(),
        });
      }
    } catch (err) {
      setDepsError(err instanceof Error ? err.message : 'Could not generate prerequisite dependency map.');
    } finally {
      setIsLoadingDeps(false);
    }
  }

  function handleRecordDiagnostic(questionId: string, selected: string, isCorrect: boolean) {
    if (!activeSession) return;
    onSaveSession({
      ...activeSession,
      prerequisiteDiagnosticResults: {
        ...(activeSession.prerequisiteDiagnosticResults || {}),
        [questionId]: { selected, isCorrect },
      },
      updatedAt: new Date().toISOString(),
    });
  }

  async function handleSwitchLanguage(session: LearningSession, nextLang: ContentLanguage) {
    setErrorMsg('');
    if (nextLang === 'en') {
      onSaveSession({
        ...session,
        activeLanguage: 'en',
        updatedAt: new Date().toISOString(),
      });
      return;
    }

    const mode = session.activeMode;
    if (session.translations?.[mode]) {
      onSaveSession({
        ...session,
        activeLanguage: 'hi',
        updatedAt: new Date().toISOString(),
      });
      return;
    }

    if (session.isSampleDemo) {
      onSaveSession({
        ...session,
        activeLanguage: 'hi',
        translations: {
          ...PHOTOSYNTHESIS_HINDI_TRANSLATIONS,
          ...(session.translations || {}),
        },
        updatedAt: new Date().toISOString(),
      });
      return;
    }

    const currentExp = session.explanations[mode];
    if (!currentExp) {
      setErrorMsg('Generate the English explanation first before switching to Hindi.');
      return;
    }

    if (!isOnline) {
      setErrorMsg('You are offline. Creating a new Hindi Language Bridge translation requires internet.');
      return;
    }

    setIsTranslating(true);
    setStatusMessage('Translating explanation to Hindi while preserving technical terms...');
    try {
      const { translation } = await translateExplanationApi({
        overview: session.conceptOverview,
        mode,
        explanation: currentExp,
      });
      if (activeSessionIdRef.current === session.id) {
        onSaveSession({
          ...session,
          activeLanguage: 'hi',
          translations: {
            ...(session.translations || {}),
            [mode]: translation,
          },
          updatedAt: new Date().toISOString(),
        });
      }
      setStatusMessage('');
    } catch (err) {
      setStatusMessage('');
      setErrorMsg(err instanceof Error ? err.message : 'Unable to translate this explanation to Hindi.');
    } finally {
      setIsTranslating(false);
    }
  }

  function handleRecordAttempt(attempt: AssessmentAttempt, adaptive?: AdaptiveExplanation | null) {
    if (!activeSession) return;
    const updated: LearningSession = {
      ...activeSession,
      assessmentAttempts: [...activeSession.assessmentAttempts, attempt],
      adaptiveExplanations: adaptive
        ? [...activeSession.adaptiveExplanations, adaptive]
        : activeSession.adaptiveExplanations,
      status: attempt.misconceptionAnalysis.hasGaps ? 'in_progress' : 'completed',
      updatedAt: new Date().toISOString(),
    };
    onSaveSession(updated);
  }

  function handleSubmitInput(e: React.FormEvent) {
    e.preventDefault();
    if (inputTab === 'topic') {
      if (!topicText.trim()) {
        setErrorMsg('Please enter a topic or question to learn.');
        return;
      }
      void runAnalyzeAndCreateSession(topicText.trim(), 'topic', 'Topic input', preferredMode);
    } else if (inputTab === 'text') {
      if (pastedText.trim().length < 20) {
        setErrorMsg('Please paste at least a short paragraph of educational text.');
        return;
      }
      void runAnalyzeAndCreateSession(pastedText.trim(), 'text', 'Pasted educational text', preferredMode);
    } else if (inputTab === 'pdf') {
      if (!pdfResult) {
        setErrorMsg('Please upload a PDF document first.');
        return;
      }
      const chosenSection =
        pdfResult.sections.find((s) => s.id === selectedPdfSectionId) || pdfResult.sections[0];
      const textToAnalyze = chosenSection ? chosenSection.content : pdfResult.fullText;
      const label = `PDF: ${pdfResult.fileName} (${chosenSection?.title || 'Full text'})`;
      void runAnalyzeAndCreateSession(textToAnalyze, 'pdf', label, preferredMode);
    }
  }

  // If no active session is loaded yet, render the Input & Analysis Stage
  if (!activeSession) {
    return (
      <div className="mx-auto max-w-[1000px] px-6 py-8 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <button
            type="button"
            onClick={onBackToDashboard}
            className="inline-flex items-center gap-2 text-sm font-medium text-[#525066] hover:text-[#1C1B29]"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Back to Dashboard
          </button>

          <button
            type="button"
            onClick={() => onLaunchSampleDemo('story')}
            className="inline-flex min-h-[40px] items-center gap-2 rounded-xl border border-[#DCD8EA] bg-[#F4F1FC] px-4 py-2 text-xs font-semibold text-[#3C2AB8] hover:bg-[#EAE4FA] whitespace-nowrap"
          >
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            Load Photosynthesis Sample Journey
          </button>
        </div>

        <section className="rounded-2xl border border-[#E5E2EE] bg-white p-6 sm:p-8">
          <p className="text-xs font-semibold text-[#5B45E0]">Learning Workspace · Step 1</p>
          <h1 className="mt-1.5 text-2xl sm:text-3xl font-bold text-[#1C1B29]">
            What would you like to understand today?
          </h1>
          <p className="mt-2 text-sm text-[#525066]">
            Enter a concept, paste study material, or upload a PDF document. CONCEPTORA maps out prerequisites and prepares four distinct learning modes in English and Hindi.
          </p>

          {!aiConfigured && (
            <div className="mt-5 rounded-xl border border-[#E8D9B5] bg-[#FEF9EE] px-4 py-3 text-xs leading-relaxed text-[#6E4E12]">
              Live AI analysis requires <code className="font-mono-data">GEMINI_API_KEY</code> on the server. Without a key, you can still upload PDFs to test text extraction or launch the{' '}
              <button type="button" onClick={() => onLaunchSampleDemo('story')} className="underline font-semibold">
                Photosynthesis Sample Journey
              </button>
              .
            </div>
          )}

          {dna.totalAssessments > 0 && dna.recommendation.suggestedMode && (
            <div className="mt-4 rounded-xl border border-[#DCD7EE] bg-[#F8F6FE] px-4 py-3 text-xs leading-relaxed text-[#2D2266]">
              <strong>Adaptive suggestion from your history:</strong> {dna.recommendation.basis}
            </div>
          )}

          {/* Input Type Tabs */}
          <div className="mt-6 flex items-center gap-1 rounded-xl bg-[#F4F2F8] p-1" role="tablist" aria-label="Input source options">
            {[
              { id: 'topic' as const, label: 'Enter Topic' },
              { id: 'text' as const, label: 'Paste Text' },
              { id: 'pdf' as const, label: 'Upload PDF' },
            ].map((t) => (
              <button
                key={t.id}
                type="button"
                role="tab"
                aria-selected={inputTab === t.id}
                onClick={() => {
                  setInputTab(t.id);
                  setErrorMsg('');
                }}
                className={`flex-1 min-h-[40px] rounded-lg px-4 py-2 text-sm font-semibold transition-colors whitespace-nowrap ${
                  inputTab === t.id ? 'bg-white text-[#1C1B29] shadow-sm' : 'text-[#525066] hover:text-[#1C1B29]'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          <form onSubmit={handleSubmitInput} className="mt-6 space-y-6">
            {inputTab === 'topic' && (
              <div>
                <label htmlFor="workspace-topic-input" className="block text-sm font-medium text-[#1C1B29]">
                  Educational Topic or Concept
                </label>
                <input
                  id="workspace-topic-input"
                  type="text"
                  value={topicText}
                  onChange={(e) => setTopicText(e.target.value)}
                  placeholder="e.g., How Vaccines Train the Immune System, Newton's Third Law, Compound Interest"
                  className="mt-2 w-full rounded-xl border border-[#DCD8EA] bg-[#FCFBF9] px-4 py-3 text-sm text-[#1C1B29] placeholder:text-[#8E8BA3] focus:border-[#5B45E0] focus:bg-white"
                />
              </div>
            )}

            {inputTab === 'text' && (
              <div>
                <label htmlFor="workspace-paste-input" className="block text-sm font-medium text-[#1C1B29]">
                  Paste Textbook Excerpt or Lecture Notes
                </label>
                <textarea
                  id="workspace-paste-input"
                  rows={6}
                  value={pastedText}
                  onChange={(e) => setPastedText(e.target.value)}
                  placeholder="Paste any paragraph, definition, or study passage you find confusing..."
                  className="mt-2 w-full rounded-xl border border-[#DCD8EA] bg-[#FCFBF9] p-4 text-sm text-[#1C1B29] placeholder:text-[#8E8BA3] focus:border-[#5B45E0] focus:bg-white"
                />
              </div>
            )}

            {inputTab === 'pdf' && (
              <div className="space-y-4">
                <div className="rounded-xl border border-dashed border-[#C7C1DE] bg-[#FCFBF9] p-6 text-center">
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="application/pdf,.pdf"
                    className="sr-only"
                    id="workspace-pdf-file"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) void handlePdfUpload(f);
                      e.target.value = '';
                    }}
                  />
                  <FileUp className="mx-auto h-7 w-7 text-[#5B45E0]" aria-hidden="true" />
                  <p className="mt-2 text-sm font-semibold text-[#1C1B29]">
                    {isExtractingPdf ? 'Extracting text from your PDF...' : 'Upload a study PDF (max 10 MB)'}
                  </p>
                  <p className="mt-1 text-xs text-[#525066]">
                    Works with selectable-text PDFs. Scanned image-only PDFs are detected and explained clearly.
                  </p>
                  <button
                    type="button"
                    disabled={isExtractingPdf || !isOnline}
                    onClick={() => fileInputRef.current?.click()}
                    className="mt-4 inline-flex min-h-[40px] items-center gap-2 rounded-xl border border-[#DCD8EA] bg-white px-4 py-2 text-xs font-semibold text-[#1C1B29] hover:border-[#5B45E0] disabled:opacity-60"
                  >
                    {isExtractingPdf ? (
                      <>
                        <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                        Extracting...
                      </>
                    ) : (
                      'Choose PDF File'
                    )}
                  </button>
                </div>

                {pdfResult && (
                  <div className="rounded-xl border border-[#DCEEE4] bg-[#EFF8F3] p-5 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                      <span className="font-bold text-[#1D6B45] flex items-center gap-1.5">
                        <FileText className="h-4 w-4" aria-hidden="true" />
                        {pdfResult.fileName}
                      </span>
                      <span className="text-[#36443D] tabular-nums">
                        {pdfResult.pageCount} pages · {pdfResult.totalWords.toLocaleString()} words extracted
                      </span>
                    </div>

                    <div>
                      <p className="text-xs font-semibold text-[#1C1B29]">Choose a section to study:</p>
                      <div className="mt-2 space-y-2 max-h-60 overflow-y-auto pr-1">
                        {pdfResult.sections.map((sec) => {
                          const selected = selectedPdfSectionId === sec.id;
                          return (
                            <label
                              key={sec.id}
                              className={`block rounded-xl border p-3 cursor-pointer transition-colors ${
                                selected
                                  ? 'border-[#5B45E0] bg-white'
                                  : 'border-[#DCEEE4] bg-white/70 hover:bg-white'
                              }`}
                            >
                              <div className="flex items-center justify-between gap-2">
                                <div className="flex items-center gap-2">
                                  <input
                                    type="radio"
                                    name="pdf_section"
                                    checked={selected}
                                    onChange={() => setSelectedPdfSectionId(sec.id)}
                                    className="accent-[#5B45E0]"
                                  />
                                  <span className="text-xs font-bold text-[#1C1B29]">{sec.title}</span>
                                </div>
                                <span className="text-xs text-[#525066] tabular-nums">{sec.wordCount} words</span>
                              </div>
                              <p className="mt-1 pl-6 text-xs text-[#525066] line-clamp-2">{sec.preview}</p>
                            </label>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Preferred Starting Mode */}
            <div>
              <p className="text-xs font-semibold text-[#525066]">Choose your starting learning mode</p>
              <div className="mt-2 grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                {MODE_TABS.map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setPreferredMode(m.id)}
                    className={`flex min-h-[42px] items-center justify-center gap-2 rounded-xl border px-3 py-2.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                      preferredMode === m.id
                        ? 'border-[#5B45E0] bg-[#F4F1FC] text-[#3C2AB8]'
                        : 'border-[#ECEAF4] bg-[#FCFBF9] text-[#525066] hover:text-[#1C1B29]'
                    }`}
                  >
                    {m.icon}
                    <span>{m.label}</span>
                  </button>
                ))}
              </div>
            </div>

            {errorMsg && (
              <div role="alert" className="rounded-xl border border-[#F3C6C6] bg-[#FDF2F2] px-4 py-3 text-sm text-[#9B2226]">
                {errorMsg}
                {errorMsg.includes('GEMINI_API_KEY') && (
                  <div className="mt-2">
                    <button
                      type="button"
                      onClick={() => onLaunchSampleDemo('story')}
                      className="text-xs font-bold underline text-[#5B45E0]"
                    >
                      Open the Photosynthesis Sample Journey instead →
                    </button>
                  </div>
                )}
              </div>
            )}

            <div className="flex justify-end">
              <button
                type="submit"
                disabled={isAnalyzing || isExtractingPdf || !isOnline}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#5B45E0] px-6 py-3 text-sm font-semibold text-white hover:bg-[#4A35C8] disabled:opacity-60 transition-colors whitespace-nowrap"
              >
                {isAnalyzing ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                    Analyzing Concept...
                  </>
                ) : (
                  'Analyze & Start Learning'
                )}
              </button>
            </div>
          </form>
        </section>
      </div>
    );
  }

  // Active Learning Workspace View
  const activeLang: ContentLanguage = activeSession.activeLanguage || 'en';
  const currentExplanation = activeSession.explanations[activeSession.activeMode];
  const currentHindiTranslation = activeSession.translations?.[activeSession.activeMode];

  return (
    <div className="mx-auto max-w-[1200px] px-6 py-8 space-y-8">
      <div className="sr-only" aria-live="polite">
        {statusMessage}
      </div>

      {/* Top Context Strip */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-4">
          <button
            type="button"
            onClick={onBackToDashboard}
            className="inline-flex min-h-[38px] items-center gap-2 text-sm font-medium text-[#525066] hover:text-[#1C1B29]"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Dashboard
          </button>
          <button
            type="button"
            onClick={onStartFreshSession}
            className="inline-flex min-h-[38px] items-center gap-1.5 text-sm font-medium text-[#5B45E0] hover:underline"
          >
            <PlusCircle className="h-4 w-4" aria-hidden="true" />
            New Concept
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-3 text-xs text-[#525066]">
          {activeSession.isSampleDemo ? (
            <span className="font-semibold text-[#5B45E0]">
              Sample Walkthrough (Pre-authored Content)
            </span>
          ) : (
            <span>Saved locally · Not synced to cloud</span>
          )}
          <span aria-hidden="true">·</span>
          <span>Source: {activeSession.conceptOverview.sourceLabel || activeSession.inputType}</span>
          <button
            type="button"
            onClick={() => {
              onToggleOffline(activeSession);
              setStatusMessage(
                activeSession.savedOffline
                  ? 'Removed lesson from offline shelf.'
                  : 'Pinned lesson locally for offline reading.'
              );
            }}
            className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition whitespace-nowrap shrink-0 ${
              activeSession.savedOffline
                ? 'border-[#B9DEC8] bg-[#EFF8F3] text-[#145334]'
                : 'border-[#DCD7EE] bg-white text-[#1C1B29] hover:border-[#5B45E0]'
            }`}
          >
            {activeSession.savedOffline ? (
              <>
                <BookmarkCheck className="h-3.5 w-3.5" aria-hidden="true" />
                Saved Offline
              </>
            ) : (
              <>
                <BookmarkPlus className="h-3.5 w-3.5" aria-hidden="true" />
                Save for Offline
              </>
            )}
          </button>
        </div>
      </div>

      {/* Concept Overview Card */}
      <section className="rounded-2xl border border-[#E5E2EE] bg-white p-6 sm:p-8 space-y-6">
        <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-6">
          <div className="max-w-3xl">
            <div className="flex flex-wrap items-center gap-2 text-xs text-[#525066]">
              <span className="font-semibold text-[#5B45E0]">Concept Overview</span>
              <span aria-hidden="true">·</span>
              <span>{activeSession.conceptOverview.difficultyLevel}</span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">~{activeSession.conceptOverview.estimatedMinutes} min study</span>
              {activeSession.savedOffline && activeSession.cachedAt && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="text-[#1D6B45] tabular-nums">
                    Cached locally {new Date(activeSession.cachedAt).toLocaleDateString()}
                  </span>
                </>
              )}
            </div>
            <h1 className="mt-2 text-2xl sm:text-3xl font-bold tracking-tight text-[#1C1B29]">
              {activeSession.conceptOverview.mainConcept}
            </h1>
            <p className="mt-2 text-sm sm:text-base leading-relaxed text-[#525066]">
              {activeSession.conceptOverview.summary}
            </p>
          </div>

          {activeSession.conceptOverview.prerequisites.length > 0 && (
            <div className="lg:w-72 shrink-0 rounded-xl bg-[#FCFBF9] border border-[#ECEAF4] p-4">
              <p className="text-xs font-semibold text-[#1C1B29]">Helpful Prerequisites</p>
              <ul className="mt-2 space-y-1 text-xs text-[#525066]">
                {activeSession.conceptOverview.prerequisites.map((p) => (
                  <li key={p}>· {p}</li>
                ))}
              </ul>
            </div>
          )}
        </div>

        {/* Subtopics & Key Terms */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 pt-5 border-t border-[#ECEAF4]">
          <div className="lg:col-span-6">
            <h2 className="text-xs font-bold text-[#1C1B29]">Core Subtopics</h2>
            <div className="mt-3 space-y-2.5">
              {activeSession.conceptOverview.subtopics.map((sub) => (
                <div key={sub.title} className="rounded-xl bg-[#FCFBF9] border border-[#ECEAF4] px-4 py-3">
                  <p className="text-sm font-semibold text-[#1C1B29]">{sub.title}</p>
                  <p className="mt-0.5 text-xs text-[#525066]">{sub.brief}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-6">
            <h2 className="text-xs font-bold text-[#1C1B29]">Key Terminology</h2>
            <dl className="mt-3 divide-y divide-[#ECEAF4] rounded-xl border border-[#ECEAF4] bg-[#FCFBF9] px-4">
              {activeSession.conceptOverview.keyTerminology.map((item) => (
                <div key={item.term} className="py-2.5">
                  <dt className="text-xs font-bold text-[#5B45E0]">{item.term}</dt>
                  <dd className="mt-0.5 text-xs leading-relaxed text-[#525066]">{item.definition}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </section>

      {/* Concept Dependency Mapper (Module 1) */}
      <ConceptDependencyMapper
        key={activeSession.id}
        conceptTitle={activeSession.conceptOverview.mainConcept}
        dependencyMap={activeSession.dependencyMap}
        diagnosticResults={activeSession.prerequisiteDiagnosticResults}
        isLoading={isLoadingDeps}
        error={depsError}
        isOnline={isOnline}
        isSampleDemo={activeSession.isSampleDemo}
        onGenerateMap={() => void handleGenerateDependencies(activeSession)}
        onRecordDiagnostic={handleRecordDiagnostic}
        onExplorePrerequisite={(prereqTitle) =>
          void runAnalyzeAndCreateSession(prereqTitle, 'topic', 'Prerequisite deep-dive', activeSession.activeMode)
        }
      />

      {/* Mode Switcher & Language Bridge Toolbar */}
      <section aria-label="Explanation mode selector" className="space-y-6">
        <div className="flex flex-col gap-4">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 className="text-lg font-bold text-[#1C1B29]">Choose How You Want This Explained</h2>
              <p className="text-xs text-[#525066]">
                Switch explanation modes or toggle between English and Hindi without losing your quiz progress.
              </p>
            </div>

            {/* Language Bridge Toggle (Module 3) */}
            <div
              className="inline-flex items-center gap-1 rounded-full border border-[#DCD7EE] bg-white p-1"
              role="group"
              aria-label="Language Bridge selector"
            >
              <Languages className="ml-2.5 mr-1 h-4 w-4 text-[#5B45E0]" aria-hidden="true" />
              <button
                type="button"
                onClick={() => void handleSwitchLanguage(activeSession, 'en')}
                aria-pressed={activeLang === 'en'}
                className={`min-h-[34px] rounded-full px-3 py-1 text-xs font-semibold transition whitespace-nowrap shrink-0 ${
                  activeLang === 'en' ? 'bg-[#5B45E0] text-white' : 'text-[#525066] hover:text-[#1C1B29]'
                }`}
              >
                English
              </button>
              <button
                type="button"
                disabled={isTranslating}
                onClick={() => void handleSwitchLanguage(activeSession, 'hi')}
                aria-pressed={activeLang === 'hi'}
                className={`min-h-[34px] rounded-full px-3 py-1 text-xs font-semibold transition whitespace-nowrap shrink-0 disabled:opacity-60 ${
                  activeLang === 'hi' ? 'bg-[#5B45E0] text-white' : 'text-[#525066] hover:text-[#1C1B29]'
                }`}
              >
                {isTranslating ? 'Translating...' : 'हिन्दी (Hindi)'}
              </button>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-1.5 rounded-xl bg-[#F0EEF6] p-1" role="tablist">
            {MODE_TABS.map((m) => {
              const isActive = activeSession.activeMode === m.id;
              return (
                <button
                  key={m.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  disabled={loadingMode !== null || isTranslating}
                  onClick={() => void fetchExplanationForSession(activeSession, m.id)}
                  className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                    isActive
                      ? 'bg-white text-[#5B45E0] shadow-sm'
                      : 'text-[#525066] hover:text-[#1C1B29]'
                  }`}
                >
                  {m.icon}
                  <span>{m.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {errorMsg && (
          <div role="alert" className="rounded-xl border border-[#F3C6C6] bg-[#FDF2F2] px-4 py-3 text-sm text-[#9B2226]">
            {errorMsg}
          </div>
        )}

        {loadingMode || isTranslating ? (
          <div
            className="rounded-2xl border border-[#E5E2EE] bg-white py-16 flex flex-col items-center justify-center gap-3 text-center"
            role="status"
            aria-live="polite"
          >
            <Loader2 className="h-6 w-6 animate-spin text-[#5B45E0]" aria-hidden="true" />
            <p className="text-sm font-semibold text-[#1C1B29]">
              {isTranslating
                ? 'Translating to Hindi via Language Bridge...'
                : `Crafting ${MODE_TABS.find((t) => t.id === loadingMode)?.label} explanation...`}
            </p>
            <p className="text-xs text-[#525066]">
              {isTranslating
                ? 'Preserving core technical terms with bilingual meanings.'
                : 'Tailoring structure and examples to your topic.'}
            </p>
          </div>
        ) : activeLang === 'hi' && currentHindiTranslation ? (
          <HindiBridgeExplanationView
            data={currentHindiTranslation}
            onSwitchBackToEnglish={() => void handleSwitchLanguage(activeSession, 'en')}
          />
        ) : currentExplanation ? (
          <div>
            {activeSession.activeMode === 'story' && (
              <StoryModeView data={currentExplanation as StoryExplanation} />
            )}
            {activeSession.activeMode === 'visual' && (
              <VisualModeView data={currentExplanation as VisualExplanation} />
            )}
            {activeSession.activeMode === 'reallife' && (
              <RealLifeModeView data={currentExplanation as RealLifeExplanation} />
            )}
            {activeSession.activeMode === 'simple' && (
              <SimpleModeView data={currentExplanation as SimpleLanguageExplanation} />
            )}
          </div>
        ) : (
          <div className="rounded-2xl border border-[#E5E2EE] bg-white p-8 text-center">
            <p className="text-sm text-[#525066]">Select any learning mode above to generate this explanation.</p>
            <button
              type="button"
              onClick={() => void fetchExplanationForSession(activeSession, activeSession.activeMode)}
              disabled={!isOnline}
              className="mt-4 min-h-[42px] rounded-xl bg-[#5B45E0] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#4A35C8] disabled:opacity-50"
            >
              Generate {MODE_TABS.find((t) => t.id === activeSession.activeMode)?.label}
            </button>
          </div>
        )}
      </section>

      {/* Understanding Loop Engine */}
      <UnderstandingLoopPanel
        key={activeSession.id}
        overview={activeSession.conceptOverview}
        activeMode={activeSession.activeMode}
        activeLanguage={activeLang}
        isSampleDemo={activeSession.isSampleDemo}
        isOnline={isOnline}
        sourceMaterial={activeSession.sourceSnippet}
        explanationContext={summarizeExplanationForAssessment(activeSession.activeMode, currentExplanation)}
        attempts={activeSession.assessmentAttempts}
        adaptiveExplanations={activeSession.adaptiveExplanations}
        onRecordAttempt={handleRecordAttempt}
        onSwitchMode={(mode) => void fetchExplanationForSession(activeSession, mode)}
      />
    </div>
  );
};
