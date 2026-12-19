import React, { useMemo } from 'react';
import { ArrowRight, BookOpen, Compass, AlertTriangle, TrendingUp, RefreshCw } from 'lucide-react';
import { computeDynamicLearningDna } from '../services/learningDnaService';
import type { LearningMode, LearningSession } from '../types/learning';

interface DynamicLearningDnaViewProps {
  sessions: LearningSession[];
  onStartNewSession: () => void;
  onResumeSession: (session: LearningSession) => void;
}

const MODE_LABELS: Record<LearningMode, string> = {
  story: 'Story Mode',
  visual: 'Visual Mode',
  reallife: 'Real-Life Mode',
  simple: 'Simple Language',
};

export const DynamicLearningDnaView: React.FC<DynamicLearningDnaViewProps> = ({
  sessions,
  onStartNewSession,
  onResumeSession,
}) => {
  const dna = useMemo(() => computeDynamicLearningDna(sessions), [sessions]);

  if (sessions.length === 0) {
    return (
      <main id="main-content" className="mx-auto max-w-4xl px-4 py-12 sm:px-6">
        <div className="rounded-2xl border border-[#E5E2EE] bg-white p-10 text-center">
          <Compass className="mx-auto h-9 w-9 text-[#5B45E0]" aria-hidden="true" />
          <h1 className="font-editorial mt-4 text-3xl font-medium text-[#1C1B29]">Dynamic Learning DNA</h1>
          <p className="mx-auto mt-3 max-w-lg text-sm leading-relaxed text-[#525066]">
            Your adaptive learning profile is built strictly from real sessions and assessment attempts—never assumed
            learning-style labels or pre-filled metrics. Complete a concept lesson and quiz to begin seeing evidence.
          </p>
          <button
            type="button"
            onClick={onStartNewSession}
            className="mt-6 inline-flex min-h-[44px] items-center gap-2 rounded-full bg-[#5B45E0] px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-[#4A35C8]"
          >
            Start a Learning Session
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </main>
    );
  }

  return (
    <main id="main-content" className="mx-auto max-w-6xl px-4 py-10 sm:px-6 space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-[#5B45E0]">Dynamic Learning DNA</p>
          <h1 className="font-editorial mt-1 text-3xl sm:text-4xl font-medium text-[#1C1B29]">
            Adaptive Understanding Profile
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-[#525066]">
            Calculated directly from your recorded sessions in this browser. CONCEPTORA avoids permanent learning-style
            labels and only recommends approaches backed by observed check-in results.
          </p>
        </div>
        <button
          type="button"
          onClick={onStartNewSession}
          className="inline-flex min-h-[42px] items-center gap-2 rounded-full bg-[#5B45E0] px-5 py-2 text-sm font-semibold text-white transition hover:bg-[#4A35C8] whitespace-nowrap shrink-0"
        >
          Explore Another Concept
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>

      {/* Key Evidence Summary (no pill clutter, clean hairline stats) */}
      <section className="grid gap-4 sm:grid-cols-3" aria-label="Recorded learning totals">
        <div className="rounded-2xl border border-[#E5E2EE] bg-white p-5">
          <p className="text-xs font-medium text-[#525066]">Recorded Sessions</p>
          <p className="mt-2 text-3xl font-semibold text-[#1C1B29] tabular-nums">{dna.totalSessions}</p>
          <p className="mt-1 text-xs text-[#525066]">Stored locally in your browser</p>
        </div>
        <div className="rounded-2xl border border-[#E5E2EE] bg-white p-5">
          <p className="text-xs font-medium text-[#525066]">Assessment Check-Ins</p>
          <p className="mt-2 text-3xl font-semibold text-[#1C1B29] tabular-nums">{dna.totalAssessments}</p>
          <p className="mt-1 text-xs text-[#525066]">Initial quizzes and reassessments</p>
        </div>
        <div className="rounded-2xl border border-[#E5E2EE] bg-white p-5">
          <p className="text-xs font-medium text-[#525066]">Overall Question Accuracy</p>
          <p className="mt-2 text-3xl font-semibold text-[#1C1B29] tabular-nums">
            {dna.overallAccuracy !== null ? `${dna.overallAccuracy}%` : '—'}
          </p>
          <p className="mt-1 text-xs text-[#525066]">
            {dna.overallAccuracy !== null ? 'Across all submitted answers' : 'Complete a quiz to measure'}
          </p>
        </div>
      </section>

      {/* Honest Recommendation Banner */}
      <section className="rounded-2xl border border-[#DCD7EE] bg-[#F4F1FC] p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold text-[#5B45E0]">Suggested Next Approach</p>
            <h2 className="mt-1 text-xl font-semibold text-[#1C1B29]">
              {dna.recommendation.suggestedMode
                ? `Consider starting with ${MODE_LABELS[dna.recommendation.suggestedMode]}`
                : 'Gather a little more check-in evidence'}
            </h2>
            <p className="mt-1.5 text-sm leading-relaxed text-[#2D2266]">{dna.recommendation.basis}</p>
          </div>
          <span className="text-xs font-medium text-[#525066]">Flexible · Not a fixed label</span>
        </div>
      </section>

      {/* Mode Usage & Assessment Table */}
      <section className="rounded-2xl border border-[#E5E2EE] bg-white p-6">
        <h2 className="text-lg font-semibold text-[#1C1B29]">Explanation Modes Explored</h2>
        <p className="mt-1 text-xs text-[#525066]">
          Compares how often each mode was opened alongside recorded assessment scores.
        </p>

        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[520px] text-left text-sm">
            <thead className="border-b border-[#E5E2EE] text-xs font-medium text-[#525066]">
              <tr>
                <th className="py-3 pr-4">Explanation Mode</th>
                <th className="py-3 px-4">Sessions Used</th>
                <th className="py-3 px-4">Assessments Taken</th>
                <th className="py-3 px-4">Avg Accuracy</th>
                <th className="py-3 pl-4">Improved Reassessments</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F0EDF6]">
              {dna.modesExplored.map((row) => (
                <tr key={row.mode}>
                  <td className="py-3.5 pr-4 font-semibold text-[#1C1B29]">{MODE_LABELS[row.mode]}</td>
                  <td className="py-3.5 px-4 tabular-nums text-[#525066]">{row.sessionsUsed}</td>
                  <td className="py-3.5 px-4 tabular-nums text-[#525066]">{row.assessmentAttempts}</td>
                  <td className="py-3.5 px-4 tabular-nums font-medium text-[#1C1B29]">
                    {row.averageAccuracy !== null ? `${row.averageAccuracy}%` : 'No data yet'}
                  </td>
                  <td className="py-3.5 pl-4 tabular-nums text-[#1F7A4D]">
                    {row.improvedTransitions > 0 ? `+${row.improvedTransitions}` : '0'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Observed Improvement Evidence */}
        <section className="rounded-2xl border border-[#E5E2EE] bg-white p-6">
          <div className="flex items-center gap-2">
            <TrendingUp className="h-4 w-4 text-[#1F7A4D]" aria-hidden="true" />
            <h2 className="text-lg font-semibold text-[#1C1B29]">Approaches Linked to Score Gains</h2>
          </div>
          {dna.helpedImproveApproaches.length === 0 ? (
            <p className="mt-3 text-sm text-[#525066]">
              No reassessment improvements recorded yet. After switching explanation approaches and retaking a quiz,
              verified score changes will appear here.
            </p>
          ) : (
            <ul className="mt-4 space-y-3">
              {dna.helpedImproveApproaches.map((item, idx) => (
                <li key={`${item.sessionTitle}-${idx}`} className="rounded-xl bg-[#EEF8F2] p-4 text-sm">
                  <div className="flex items-baseline justify-between gap-2">
                    <p className="font-semibold text-[#145334]">{item.sessionTitle}</p>
                    <span className="text-xs font-semibold text-[#1F7A4D] tabular-nums">
                      +{item.scoreDeltaPercent}% change
                    </span>
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-[#145334]">{item.evidenceNote}</p>
                </li>
              ))}
            </ul>
          )}
        </section>

        {/* Repeated Misconceptions & Revision Targets */}
        <section className="rounded-2xl border border-[#E5E2EE] bg-white p-6 space-y-5">
          <div>
            <div className="flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 text-[#9B5B13]" aria-hidden="true" />
              <h2 className="text-lg font-semibold text-[#1C1B29]">Recurring Confusion Patterns</h2>
            </div>
            <p className="mt-1 text-xs text-[#525066]">
              Possible patterns observed across submitted quiz answers—helpful prompts to review, not fixed diagnoses.
            </p>
            {dna.repeatedMisconceptions.length === 0 ? (
              <p className="mt-3 text-sm text-[#525066]">No repeated misconceptions recorded yet.</p>
            ) : (
              <ul className="mt-3 divide-y divide-[#F0EDF6]">
                {dna.repeatedMisconceptions.map((item) => (
                  <li key={item.label} className="flex items-center justify-between gap-3 py-2.5 text-sm">
                    <span className="text-[#1C1B29]">{item.label}</span>
                    <span className="text-xs font-medium text-[#9B5B13] tabular-nums whitespace-nowrap shrink-0">
                      Seen {item.count}×
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="border-t border-[#E5E2EE] pt-4">
            <div className="flex items-center gap-2">
              <RefreshCw className="h-4 w-4 text-[#5B45E0]" aria-hidden="true" />
              <h3 className="text-base font-semibold text-[#1C1B29]">Concepts to Revisit</h3>
            </div>
            {dna.conceptsRequiringRevision.length === 0 ? (
              <p className="mt-2 text-sm text-[#525066]">Everything checked so far looks solid.</p>
            ) : (
              <ul className="mt-3 space-y-2">
                {dna.conceptsRequiringRevision.map((entry) => {
                  const sessionTitle = entry.split(':')[0];
                  const matchSession = sessions.find((s) => s.title === sessionTitle);
                  return (
                    <li
                      key={entry}
                      className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-[#FAF9FC] px-3.5 py-2.5 text-xs"
                    >
                      <span className="text-[#1C1B29] font-medium">{entry}</span>
                      {matchSession && (
                        <button
                          type="button"
                          onClick={() => onResumeSession(matchSession)}
                          className="inline-flex items-center gap-1 font-semibold text-[#5B45E0] hover:underline whitespace-nowrap shrink-0"
                        >
                          <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
                          Review
                        </button>
                      )}
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </section>
      </div>
    </main>
  );
};
