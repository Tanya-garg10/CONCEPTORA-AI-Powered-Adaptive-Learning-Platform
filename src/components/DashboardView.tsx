import React, { useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  BookmarkCheck,
  BookOpen,
  Compass,
  FileUp,
  GitBranch,
  History,
  MessageSquareText,
  PlusCircle,
  Sparkles,
} from 'lucide-react';
import { computeDynamicLearningDna } from '../services/learningDnaService';
import type { AuthUser, LearningMode, LearningSession } from '../types/learning';

interface DashboardViewProps {
  user: AuthUser;
  sessions: LearningSession[];
  aiConfigured: boolean;
  onStartTopicSession: (topic: string, preferredMode: LearningMode) => void;
  onOpenPdfWorkspace: (file: File) => void;
  onOpenSampleDemo: (preferredMode?: LearningMode) => void;
  onReopenSession: (session: LearningSession) => void;
  onGoToHistory: () => void;
  onGoToDna: () => void;
  onGoToWorkspace: () => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  user,
  sessions,
  aiConfigured,
  onStartTopicSession,
  onOpenPdfWorkspace,
  onOpenSampleDemo,
  onReopenSession,
  onGoToHistory,
  onGoToDna,
  onGoToWorkspace,
}) => {
  const [topicInput, setTopicInput] = useState('');
  const [selectedMode, setSelectedMode] = useState<LearningMode>('story');
  const [pdfError, setPdfError] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const totalAttempts = sessions.reduce((acc, s) => acc + s.assessmentAttempts.length, 0);
  const completedAssessments = sessions.flatMap((s) => s.assessmentAttempts);
  const averageAccuracy =
    completedAssessments.length > 0
      ? Math.round(
          (completedAssessments.reduce((acc, a) => acc + a.scoreCount / Math.max(1, a.totalCount), 0) /
            completedAssessments.length) *
            100
        )
      : null;
  const offlineCount = useMemo(() => sessions.filter((s) => s.savedOffline).length, [sessions]);
  const dna = useMemo(() => computeDynamicLearningDna(sessions), [sessions]);

  function handleTopicSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!topicInput.trim()) return;
    onStartTopicSession(topicInput.trim(), selectedMode);
  }

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    setPdfError('');
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.name.toLowerCase().endsWith('.pdf') && file.type !== 'application/pdf') {
      setPdfError('Please choose a valid .pdf file.');
      return;
    }
    onOpenPdfWorkspace(file);
    e.target.value = '';
  }

  const modeCards: { id: LearningMode; label: string; desc: string; icon: React.ReactNode; bg: string }[] = [
    {
      id: 'story',
      label: 'Story Mode',
      desc: 'Characters & narrative parallels',
      icon: <BookOpen className="h-4 w-4 text-[#5B45E0]" aria-hidden="true" />,
      bg: 'bg-[#F4F1FC]',
    },
    {
      id: 'visual',
      label: 'Visual Mode',
      desc: 'Rendered Mermaid diagrams & steps',
      icon: <GitBranch className="h-4 w-4 text-[#1E4F9C]" aria-hidden="true" />,
      bg: 'bg-[#EEF5FF]',
    },
    {
      id: 'reallife',
      label: 'Real-Life Mode',
      desc: 'Everyday scenarios & applications',
      icon: <Compass className="h-4 w-4 text-[#9C4A1A]" aria-hidden="true" />,
      bg: 'bg-[#FDF4EE]',
    },
    {
      id: 'simple',
      label: 'Simple Language',
      desc: 'Short sentences & clear vocabulary',
      icon: <MessageSquareText className="h-4 w-4 text-[#1D6B45]" aria-hidden="true" />,
      bg: 'bg-[#EFF8F3]',
    },
  ];

  return (
    <div className="mx-auto max-w-[1200px] px-6 py-8 space-y-8">
      {/* Welcome & Honest Status Banner */}
      <section className="rounded-2xl border border-[#E5E2EE] bg-white p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div>
          <p className="text-xs font-semibold text-[#5B45E0]">
            {user.isGuest ? 'Guest Learning Mode · Local Browser Persistence' : `Signed in as ${user.email} · Local Demo Persistence`}
          </p>
          <h1 className="mt-1.5 text-2xl sm:text-3xl font-bold tracking-tight text-[#1C1B29]">
            Welcome back, {user.name}
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-[#525066]">
            Choose a concept to explore, upload study notes as a PDF, or open the interactive Photosynthesis sample to test the Understanding Loop.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => onOpenSampleDemo('story')}
            className="inline-flex items-center gap-2 rounded-xl border border-[#DCD8EA] bg-[#F4F1FC] px-4 py-2.5 text-sm font-semibold text-[#3C2AB8] hover:bg-[#EAE4FA] transition-colors whitespace-nowrap"
          >
            <Sparkles className="h-4 w-4" aria-hidden="true" />
            Photosynthesis Sample
          </button>
          <button
            type="button"
            onClick={onGoToWorkspace}
            className="inline-flex items-center gap-2 rounded-xl bg-[#5B45E0] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#4A35C8] transition-colors whitespace-nowrap"
          >
            <PlusCircle className="h-4 w-4" aria-hidden="true" />
            Open Workspace
          </button>
        </div>
      </section>

      {!aiConfigured && (
        <div
          role="status"
          className="rounded-2xl border border-[#E8D9B5] bg-[#FEF9EE] px-5 py-4 text-sm text-[#6E4E12]"
        >
          <strong>Live Gemini API is not configured on the server.</strong> You can immediately test the full interactive{' '}
          <button type="button" onClick={() => onOpenSampleDemo('story')} className="underline font-semibold">
            Photosynthesis Sample Journey
          </button>{' '}
          (clearly labeled as pre-authored sample content). Add <code className="font-mono-data">GEMINI_API_KEY</code> in Settings &gt; Secrets for live AI generation on any topic or PDF.
        </div>
      )}

      {/* Main Action Grid: Start Session + Genuine Activity Summary */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Start New Learning Session */}
        <section className="lg:col-span-7 rounded-2xl border border-[#E5E2EE] bg-white p-6 sm:p-7">
          <h2 className="text-lg font-bold text-[#1C1B29]">Start a New Learning Session</h2>
          <p className="mt-1 text-sm text-[#525066]">
            Enter any educational topic or upload a text-based PDF to extract concepts and pick your starting mode.
          </p>

          <form onSubmit={handleTopicSubmit} className="mt-5 space-y-5">
            <div>
              <label htmlFor="dashboard-topic" className="block text-sm font-medium text-[#1C1B29]">
                What concept would you like to understand?
              </label>
              <div className="mt-2 flex flex-col sm:flex-row gap-3">
                <input
                  id="dashboard-topic"
                  type="text"
                  value={topicInput}
                  onChange={(e) => setTopicInput(e.target.value)}
                  placeholder="e.g., Cellular Respiration, Supply and Demand, Recursion..."
                  className="flex-1 rounded-xl border border-[#DCD8EA] bg-[#FCFBF9] px-4 py-2.5 text-sm text-[#1C1B29] placeholder:text-[#8E8BA3] focus:border-[#5B45E0] focus:bg-white"
                />
                <button
                  type="submit"
                  disabled={!topicInput.trim()}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#5B45E0] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#4A35C8] disabled:opacity-50 transition-colors whitespace-nowrap shrink-0"
                >
                  Analyze Topic
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>

            <div>
              <p className="text-xs font-semibold text-[#525066]">Quick-pick starting mode</p>
              <div className="mt-2 grid grid-cols-1 sm:grid-cols-2 gap-3">
                {modeCards.map((m) => {
                  const active = selectedMode === m.id;
                  return (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => setSelectedMode(m.id)}
                      className={`rounded-xl border p-3.5 text-left transition-colors ${
                        active
                          ? 'border-[#5B45E0] bg-[#F4F1FC]'
                          : 'border-[#ECEAF4] bg-[#FCFBF9] hover:border-[#CBC4E8]'
                      }`}
                    >
                      <div className="flex items-center gap-2 text-sm font-semibold text-[#1C1B29]">
                        {m.icon}
                        <span>{m.label}</span>
                      </div>
                      <p className="mt-1 text-xs text-[#525066]">{m.desc}</p>
                    </button>
                  );
                })}
              </div>
            </div>
          </form>

          <div className="mt-6 pt-5 border-t border-[#ECEAF4] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <p className="text-sm font-semibold text-[#1C1B29]">Have study notes or a chapter PDF?</p>
              <p className="text-xs text-[#525066]">Extracts text on the server (max 10 MB, selectable text PDFs).</p>
            </div>
            <div>
              <input
                ref={fileInputRef}
                type="file"
                accept="application/pdf,.pdf"
                onChange={handleFileChange}
                className="sr-only"
                id="dashboard-pdf-upload"
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex items-center gap-2 rounded-xl border border-[#DCD8EA] bg-white px-4 py-2.5 text-sm font-semibold text-[#1C1B29] hover:border-[#5B45E0] transition-colors whitespace-nowrap"
              >
                <FileUp className="h-4 w-4 text-[#5B45E0]" aria-hidden="true" />
                Upload PDF
              </button>
            </div>
          </div>
          {pdfError && (
            <p role="alert" className="mt-3 text-xs text-[#9B2226]">
              {pdfError}
            </p>
          )}
        </section>

        {/* Right: Genuine Progress & Quick Mode Launcher */}
        <section className="lg:col-span-5 space-y-6">
          <div className="rounded-2xl border border-[#E5E2EE] bg-white p-6">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-[#1C1B29]">Your Learning Activity</h2>
              <button
                type="button"
                onClick={onGoToHistory}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#5B45E0] hover:underline whitespace-nowrap"
              >
                <History className="h-3.5 w-3.5" aria-hidden="true" />
                View History
              </button>
            </div>

            {sessions.length === 0 ? (
              <div className="mt-4 rounded-xl bg-[#FCFBF9] border border-[#ECEAF4] p-5">
                <p className="text-sm font-semibold text-[#1C1B29]">No recorded sessions yet</p>
                <p className="mt-1 text-xs leading-relaxed text-[#525066]">
                  We never show fabricated metrics. Once you explore a concept and complete an assessment, your real sessions, practiced topics, and evaluation progress will appear here.
                </p>
              </div>
            ) : (
              <div className="mt-4 grid grid-cols-3 gap-3">
                <div className="rounded-xl bg-[#FCFBF9] border border-[#ECEAF4] p-3.5">
                  <p className="text-xs text-[#525066]">Concepts</p>
                  <p className="mt-1 text-2xl font-bold text-[#1C1B29] tabular-nums">{sessions.length}</p>
                </div>
                <div className="rounded-xl bg-[#FCFBF9] border border-[#ECEAF4] p-3.5">
                  <p className="text-xs text-[#525066]">Assessments</p>
                  <p className="mt-1 text-2xl font-bold text-[#1C1B29] tabular-nums">{totalAttempts}</p>
                </div>
                <div className="rounded-xl bg-[#FCFBF9] border border-[#ECEAF4] p-3.5">
                  <p className="text-xs text-[#525066]">Avg Check-In</p>
                  <p className="mt-1 text-2xl font-bold text-[#1C1B29] tabular-nums">
                    {averageAccuracy !== null ? `${averageAccuracy}%` : '—'}
                  </p>
                </div>
              </div>
            )}

            <div className="mt-4 pt-3 border-t border-[#ECEAF4] flex items-center justify-between text-xs text-[#525066]">
              <span className="inline-flex items-center gap-1.5">
                <BookmarkCheck className="h-3.5 w-3.5 text-[#1D6B45]" aria-hidden="true" />
                Saved offline locally: <strong className="text-[#1C1B29] tabular-nums">{offlineCount}</strong>
              </span>
              <button type="button" onClick={onGoToHistory} className="font-semibold text-[#5B45E0] hover:underline">
                Manage shelf
              </button>
            </div>
          </div>

          {/* Dynamic Learning DNA Snapshot */}
          <div className="rounded-2xl border border-[#DCD7EE] bg-[#F8F6FE] p-6">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs font-semibold text-[#5B45E0]">Dynamic Learning DNA</p>
                <h2 className="mt-1 text-base font-bold text-[#1C1B29]">Adaptive Understanding Profile</h2>
              </div>
              <button
                type="button"
                onClick={onGoToDna}
                className="text-xs font-semibold text-[#5B45E0] hover:underline whitespace-nowrap shrink-0"
              >
                Open DNA →
              </button>
            </div>
            <p className="mt-2 text-xs leading-relaxed text-[#2D2266]">{dna.recommendation.basis}</p>
            <p className="mt-2 text-[11px] text-[#525066]">
              Evidence-based only · No permanent learning-style labels.
            </p>
          </div>

          {/* Quick Access to 4 Modes via Sample */}
          <div className="rounded-2xl border border-[#E5E2EE] bg-white p-6">
            <h2 className="text-base font-bold text-[#1C1B29]">Explore a Mode Directly</h2>
            <p className="mt-1 text-xs text-[#525066]">
              Jump straight into any of the four learning engines using the Photosynthesis sample.
            </p>
            <div className="mt-4 grid grid-cols-2 gap-2.5">
              {modeCards.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => onOpenSampleDemo(m.id)}
                  className={`flex items-center gap-2 rounded-xl ${m.bg} border border-[#E5E2EE] px-3.5 py-2.5 text-xs font-semibold text-[#1C1B29] hover:border-[#5B45E0] transition-colors whitespace-nowrap`}
                >
                  {m.icon}
                  <span className="truncate">{m.label}</span>
                </button>
              ))}
            </div>
          </div>
        </section>
      </div>

      {/* Recent Learning Sessions */}
      <section className="rounded-2xl border border-[#E5E2EE] bg-white p-6 sm:p-7">
        <div className="flex items-center justify-between gap-4">
          <h2 className="text-lg font-bold text-[#1C1B29]">Recent Learning Sessions</h2>
          <span className="text-xs text-[#525066]">Saved locally in browser storage</span>
        </div>

        {sessions.length === 0 ? (
          <div className="mt-4 py-8 text-center">
            <p className="text-sm text-[#525066]">
              Start your first topic above or try the{' '}
              <button type="button" onClick={() => onOpenSampleDemo('story')} className="font-semibold text-[#5B45E0] hover:underline">
                Photosynthesis Sample Journey
              </button>
              .
            </p>
          </div>
        ) : (
          <div className="mt-4 divide-y divide-[#ECEAF4]">
            {sessions.slice(0, 5).map((session) => {
              const latestAttempt = session.assessmentAttempts[session.assessmentAttempts.length - 1];
              return (
                <div key={session.id} className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-base font-bold text-[#1C1B29]">{session.title}</h3>
                      {session.isSampleDemo && (
                        <span className="text-xs font-semibold text-[#5B45E0]">· Sample Walkthrough</span>
                      )}
                    </div>
                    <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-[#525066]">
                      <span>{session.conceptOverview.difficultyLevel}</span>
                      <span aria-hidden="true">·</span>
                      <span>Modes: {session.selectedModes.join(', ')}</span>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">
                        {latestAttempt
                          ? `${latestAttempt.scoreCount}/${latestAttempt.totalCount} (${latestAttempt.misconceptionAnalysis.overallStatus})`
                          : 'No quiz attempted yet'}
                      </span>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => onReopenSession(session)}
                    className="self-start sm:self-auto inline-flex items-center gap-1.5 rounded-xl border border-[#DCD8EA] bg-[#FCFBF9] px-4 py-2 text-xs font-semibold text-[#1C1B29] hover:border-[#5B45E0] hover:bg-white transition-colors whitespace-nowrap"
                  >
                    Reopen Session
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
};
