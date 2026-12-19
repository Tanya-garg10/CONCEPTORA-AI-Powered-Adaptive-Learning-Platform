import React, { useState } from 'react';
import {
  AlertCircle,
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Loader2,
  RefreshCw,
  RotateCcw,
  Sparkles,
  TrendingUp,
} from 'lucide-react';
import {
  PHOTOSYNTHESIS_QUIZ_ATTEMPT_2,
  evaluateSampleQuizLocally,
} from '../data/photosynthesisSample';
import {
  evaluateAnswersApi,
  generateAdaptiveApi,
  generateAssessmentApi,
} from '../services/apiClient';
import { ListenAndLearnPlayer } from './ListenAndLearnPlayer';
import type {
  AdaptiveExplanation,
  AssessmentAttempt,
  AssessmentQuestion,
  ConceptOverview,
  LearningMode,
  MisconceptionAnalysis,
  QuestionEvaluation,
} from '../types/learning';

interface UnderstandingLoopPanelProps {
  overview: ConceptOverview;
  activeMode: LearningMode;
  activeLanguage?: 'en' | 'hi';
  isSampleDemo: boolean;
  isOnline?: boolean;
  sourceMaterial?: string;
  explanationContext?: string;
  attempts: AssessmentAttempt[];
  adaptiveExplanations: AdaptiveExplanation[];
  onRecordAttempt: (attempt: AssessmentAttempt, adaptive?: AdaptiveExplanation | null) => void;
  onSwitchMode: (mode: LearningMode) => void;
}

const MODE_LABELS: Record<LearningMode, string> = {
  story: 'Story Mode',
  visual: 'Visual Mode',
  reallife: 'Real-Life Mode',
  simple: 'Simple Language Mode',
};

export const UnderstandingLoopPanel: React.FC<UnderstandingLoopPanelProps> = ({
  overview,
  activeMode,
  activeLanguage = 'en',
  isSampleDemo,
  isOnline = true,
  sourceMaterial,
  explanationContext,
  attempts,
  adaptiveExplanations,
  onRecordAttempt,
  onSwitchMode,
}) => {
  const [stage, setStage] = useState<'idle' | 'loading_quiz' | 'answering' | 'evaluating' | 'results'>(
    attempts.length > 0 ? 'results' : 'idle'
  );
  const [questions, setQuestions] = useState<AssessmentQuestion[]>([]);
  const [userAnswers, setUserAnswers] = useState<Record<string, string>>({});
  const [isReassessment, setIsReassessment] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const latestAttempt = attempts[attempts.length - 1];
  const latestAdaptive = adaptiveExplanations[adaptiveExplanations.length - 1];
  const firstAttempt = attempts.length >= 2 ? attempts[0] : null;

  async function startAssessment(reassess = false, focusSubtopics?: string[]) {
    setErrorMsg('');
    setIsReassessment(reassess);
    setUserAnswers({});

    if (isSampleDemo) {
      const { PHOTOSYNTHESIS_QUIZ_ATTEMPT_1 } = await import('../data/photosynthesisSample');
      setQuestions(reassess ? PHOTOSYNTHESIS_QUIZ_ATTEMPT_2 : PHOTOSYNTHESIS_QUIZ_ATTEMPT_1);
      setStage('answering');
      return;
    }

    if (!isOnline) {
      setErrorMsg(
        'You are currently offline. Generating a new live AI assessment requires an internet connection. Previously saved lessons remain readable offline.'
      );
      return;
    }

    setStage('loading_quiz');
    try {
      const res = await generateAssessmentApi({
        overview,
        modeUsed: activeMode,
        sourceMaterial,
        explanationContext,
        focusSubtopics,
        isReassessment: reassess,
      });
      setQuestions(res.questions);
      setStage('answering');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Could not create assessment questions.');
      setStage(attempts.length > 0 ? 'results' : 'idle');
    }
  }

  function simulateSampleMisconception() {
    if (!isSampleDemo || questions.length === 0) return;
    const prefilled: Record<string, string> = {};
    questions.forEach((q) => {
      if (q.id === 'photo_q1') {
        prefilled[q.id] = 'Water pulled up from the soil';
      } else if (q.type === 'short_answer') {
        prefilled[q.id] = 'Plants make glucose to store chemical energy and grow.';
      } else {
        prefilled[q.id] = q.correctAnswer;
      }
    });
    setUserAnswers(prefilled);
  }

  async function handleSubmitAnswers(e: React.FormEvent) {
    e.preventDefault();
    setErrorMsg('');

    const unanswered = questions.filter((q) => !(userAnswers[q.id] || '').trim());
    if (unanswered.length > 0) {
      setErrorMsg(`Please answer all ${questions.length} questions before submitting.`);
      return;
    }

    if (!isSampleDemo && !isOnline) {
      setErrorMsg(
        'You are offline. Live AI evaluation requires an internet connection. Keep this tab open and submit once you reconnect.'
      );
      return;
    }

    setStage('evaluating');

    try {
      let evaluations: QuestionEvaluation[];
      let misconceptionAnalysis: MisconceptionAnalysis;
      let adaptive: AdaptiveExplanation | null = null;
      const priorMistakes = attempts.flatMap((a) => a.misconceptionAnalysis.conceptsNeedingPractice);

      if (isSampleDemo) {
        const res = evaluateSampleQuizLocally(questions, userAnswers, activeMode, priorMistakes);
        evaluations = res.evaluations;
        misconceptionAnalysis = res.misconceptionAnalysis;
        adaptive = res.adaptiveExplanation;
      } else {
        const evalRes = await evaluateAnswersApi({
          overview,
          questions,
          userAnswers,
          priorRepeatedMistakes: priorMistakes,
        });
        evaluations = evalRes.evaluations;
        misconceptionAnalysis = evalRes.misconceptionAnalysis;

        if (misconceptionAnalysis.hasGaps || evaluations.some((ev) => !ev.isCorrect)) {
          try {
            const adaptRes = await generateAdaptiveApi({
              overview,
              previousMode: activeMode,
              sourceMaterial,
              evaluations,
              misconceptionAnalysis,
            });
            adaptive = adaptRes.adaptiveExplanation;
          } catch (adaptErr) {
            setErrorMsg(
              adaptErr instanceof Error
                ? `Your answers were graded below, but generating the follow-up alternative explanation failed: ${adaptErr.message}`
                : 'Your answers were graded below, but the follow-up alternative explanation could not be generated right now.'
            );
          }
        }
      }

      const scoreCount = evaluations.filter((ev) => ev.isCorrect).length;
      const attempt: AssessmentAttempt = {
        attemptNumber: attempts.length + 1,
        timestamp: new Date().toISOString(),
        isReassessment,
        modeUsed: activeMode,
        questions,
        evaluations,
        misconceptionAnalysis,
        scoreCount,
        totalCount: evaluations.length,
      };

      onRecordAttempt(attempt, adaptive);
      setStage('results');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to evaluate answers right now.');
      setStage('answering');
    }
  }

  return (
    <section
      aria-labelledby="understanding-loop-heading"
      className="rounded-2xl border border-[#DCD7EE] bg-white p-6 sm:p-8 space-y-6"
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#ECEAF4] pb-5">
        <div>
          <p className="text-xs font-semibold text-[#5B45E0]">The Understanding Loop · Adaptive Check-In</p>
          <h2 id="understanding-loop-heading" className="mt-1 text-xl sm:text-2xl font-bold text-[#1C1B29]">
            Check Your Understanding & Adapt
          </h2>
          <p className="mt-1 text-sm text-[#525066]">
            If an answer reveals possible confusion, CONCEPTORA analyzes the likely gap and teaches that part from a fresh angle.
          </p>
        </div>

        {(stage === 'idle' || stage === 'results') && (
          <button
            type="button"
            disabled={!isOnline && !isSampleDemo}
            onClick={() =>
              startAssessment(
                attempts.length > 0,
                latestAttempt?.misconceptionAnalysis.conceptsNeedingPractice
              )
            }
            className="self-start sm:self-auto inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#5B45E0] px-5 py-3 text-sm font-semibold text-white hover:bg-[#4A35C8] disabled:opacity-50 transition-colors whitespace-nowrap shrink-0"
          >
            {attempts.length === 0 ? (
              <>
                Start Understanding Check
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </>
            ) : (
              <>
                <RefreshCw className="h-4 w-4" aria-hidden="true" />
                Try Reassessment (Attempt {attempts.length + 1})
              </>
            )}
          </button>
        )}
      </div>

      {activeLanguage === 'hi' && (
        <p className="rounded-xl border border-[#DCD7EE] bg-[#F8F6FE] px-4 py-2.5 text-xs text-[#2D2266]" role="note">
          Hindi Language Bridge is active above. Understanding Check questions and feedback are currently presented in English to preserve consistent rubric grading.
        </p>
      )}

      {!isOnline && !isSampleDemo && stage === 'idle' && (
        <p className="rounded-xl bg-[#FDF6E8] px-4 py-3 text-xs text-[#5E3E0B]" role="status">
          Offline mode: live AI quiz generation requires an internet connection. Previously generated results remain visible.
        </p>
      )}

      {errorMsg && (
        <div role="alert" className="rounded-xl border border-[#F3C6C6] bg-[#FDF2F2] px-4 py-3 text-sm text-[#9B2226]">
          {errorMsg}
        </div>
      )}

      {(stage === 'loading_quiz' || stage === 'evaluating') && (
        <div className="py-12 flex flex-col items-center justify-center gap-3 text-center" role="status" aria-live="polite">
          <Loader2 className="h-6 w-6 animate-spin text-[#5B45E0]" aria-hidden="true" />
          <p className="text-sm font-semibold text-[#1C1B29]">
            {stage === 'loading_quiz'
              ? 'Preparing diagnostic questions...'
              : 'Evaluating answers and analyzing possible misconceptions...'}
          </p>
          <p className="text-xs text-[#525066]">
            {stage === 'evaluating'
              ? 'If any gap appears, an alternative explanation will be crafted automatically.'
              : 'Grounded in your lesson content for ' + overview.mainConcept}
          </p>
        </div>
      )}

      {stage === 'answering' && questions.length > 0 && (
        <form onSubmit={handleSubmitAnswers} className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-[#FCFBF9] border border-[#ECEAF4] px-4 py-3">
            <p className="text-xs font-medium text-[#525066]">
              {isReassessment
                ? `Reassessment Attempt ${attempts.length + 1} · Focused on clarifying previous gaps`
                : `Assessment · ${questions.length} questions across ${overview.mainConcept}`}
            </p>
            {isSampleDemo && !isReassessment && (
              <button
                type="button"
                onClick={simulateSampleMisconception}
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-[#DCD7EE] bg-white px-3 py-1.5 text-xs font-semibold text-[#5B45E0] hover:bg-[#F4F1FC] transition-colors whitespace-nowrap"
              >
                <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                Demo Incorrect Answer on Q1
              </button>
            )}
          </div>

          <div className="space-y-5">
            {questions.map((q, idx) => (
              <fieldset key={q.id} className="rounded-xl border border-[#E5E2EE] bg-[#FCFBF9] p-5">
                <legend className="px-1 text-xs font-semibold text-[#5B45E0]">
                  Question {idx + 1} · {q.subtopic}
                </legend>
                <p className="mt-1 text-sm sm:text-base font-semibold text-[#1C1B29]">{q.prompt}</p>

                {q.type === 'short_answer' ? (
                  <div className="mt-3">
                    <label htmlFor={`answer_${q.id}`} className="sr-only">
                      Your short answer for question {idx + 1}
                    </label>
                    <textarea
                      id={`answer_${q.id}`}
                      rows={3}
                      value={userAnswers[q.id] || ''}
                      onChange={(e) => setUserAnswers((prev) => ({ ...prev, [q.id]: e.target.value }))}
                      placeholder="Write a brief explanation in your own words..."
                      className="w-full rounded-xl border border-[#DCD8EA] bg-white p-3 text-sm text-[#1C1B29] placeholder:text-[#8E8BA3] focus:border-[#5B45E0]"
                    />
                  </div>
                ) : (
                  <div className="mt-3 space-y-2">
                    {(q.options || []).map((opt) => {
                      const checked = userAnswers[q.id] === opt;
                      return (
                        <label
                          key={opt}
                          className={`flex min-h-[44px] items-center gap-3 rounded-xl border px-4 py-3 text-sm cursor-pointer transition-colors ${
                            checked
                              ? 'border-[#5B45E0] bg-[#F4F1FC] font-semibold text-[#1C1B29]'
                              : 'border-[#E5E2EE] bg-white text-[#2D2B3D] hover:border-[#CBC4E8]'
                          }`}
                        >
                          <input
                            type="radio"
                            name={`q_${q.id}`}
                            value={opt}
                            checked={checked}
                            onChange={() => setUserAnswers((prev) => ({ ...prev, [q.id]: opt }))}
                            className="h-4 w-4 accent-[#5B45E0]"
                          />
                          <span>{opt}</span>
                        </label>
                      );
                    })}
                  </div>
                )}
              </fieldset>
            ))}
          </div>

          <div className="flex flex-wrap items-center justify-end gap-3">
            <button
              type="button"
              onClick={() => setStage(attempts.length > 0 ? 'results' : 'idle')}
              className="min-h-[42px] rounded-xl border border-[#DCD8EA] bg-white px-4 py-2.5 text-sm font-semibold text-[#525066] hover:text-[#1C1B29]"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="inline-flex min-h-[42px] items-center gap-2 rounded-xl bg-[#5B45E0] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#4A35C8] transition-colors whitespace-nowrap"
            >
              Submit & Evaluate Understanding
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </form>
      )}

      {stage === 'results' && latestAttempt && (
        <div className="space-y-6">
          {/* Honest Attempt Progression Summary when 2+ attempts */}
          {firstAttempt && (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#DCEEE4] bg-[#F4FBF6] px-4 py-3 text-xs text-[#154F33]">
              <div className="flex items-center gap-2">
                <TrendingUp className="h-4 w-4 shrink-0 text-[#1D6B45]" aria-hidden="true" />
                <span>
                  <strong>Progression across {attempts.length} attempts:</strong>{' '}
                  <span className="tabular-nums">
                    Attempt {firstAttempt.attemptNumber} ({firstAttempt.scoreCount}/{firstAttempt.totalCount}) → Attempt{' '}
                    {latestAttempt.attemptNumber} ({latestAttempt.scoreCount}/{latestAttempt.totalCount})
                  </span>
                </span>
              </div>
              <span className="text-[#36443D]">
                {latestAttempt.scoreCount / Math.max(1, latestAttempt.totalCount) >
                firstAttempt.scoreCount / Math.max(1, firstAttempt.totalCount)
                  ? 'Score improved after adaptive review'
                  : 'Keep exploring another angle below'}
              </span>
            </div>
          )}

          {/* Honest Progress Summary */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="rounded-xl border border-[#E5E2EE] bg-[#FCFBF9] p-4">
              <p className="text-xs text-[#525066]">Attempt {latestAttempt.attemptNumber} Score</p>
              <p className="mt-1 text-2xl font-bold text-[#1C1B29] tabular-nums">
                {latestAttempt.scoreCount} / {latestAttempt.totalCount}
              </p>
              {latestAttempt.modeUsed && (
                <p className="mt-0.5 text-[11px] text-[#525066]">
                  Studied in {MODE_LABELS[latestAttempt.modeUsed]}
                </p>
              )}
            </div>
            <div className="rounded-xl border border-[#E5E2EE] bg-[#FCFBF9] p-4">
              <p className="text-xs text-[#525066]">Current Understanding Status</p>
              <p className="mt-1 text-lg font-bold text-[#5B45E0]">
                {latestAttempt.misconceptionAnalysis.overallStatus}
              </p>
            </div>
            <div className="rounded-xl border border-[#E5E2EE] bg-[#FCFBF9] p-4">
              <p className="text-xs text-[#525066]">Recommended Next Step</p>
              <p className="mt-1 text-xs leading-relaxed font-medium text-[#1C1B29]">
                {latestAttempt.misconceptionAnalysis.recommendedNextActivity}
              </p>
            </div>
          </div>

          {/* Repeated Mistake Alert */}
          {latestAttempt.misconceptionAnalysis.repeatedMistakes &&
            latestAttempt.misconceptionAnalysis.repeatedMistakes.length > 0 && (
              <div className="flex items-start gap-2.5 rounded-xl border border-[#E5C99A] bg-[#FDF6E8] px-4 py-3 text-xs text-[#5E3E0B]" role="status">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                <p>
                  <strong>Recurring area spotted:</strong>{' '}
                  {latestAttempt.misconceptionAnalysis.repeatedMistakes.join(', ')} came up in a previous attempt too.
                  Try viewing this concept in a different mode before retrying.
                </p>
              </div>
            )}

          {/* Understood vs Needs Practice */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="rounded-xl border border-[#DCEEE4] bg-[#EFF8F3] p-4">
              <p className="text-xs font-semibold text-[#1D6B45]">Concepts Understood So Far</p>
              {latestAttempt.misconceptionAnalysis.conceptsUnderstood.length === 0 ? (
                <p className="mt-2 text-xs text-[#36443D]">Still building foundations—review the adapted guide below.</p>
              ) : (
                <ul className="mt-2 space-y-1 text-sm text-[#154F33]">
                  {latestAttempt.misconceptionAnalysis.conceptsUnderstood.map((c) => (
                    <li key={c}>· {c}</li>
                  ))}
                </ul>
              )}
            </div>

            <div className="rounded-xl border border-[#F2DEC9] bg-[#FDF4EE] p-4">
              <p className="text-xs font-semibold text-[#9C4A1A]">Concepts Needing Practice</p>
              {latestAttempt.misconceptionAnalysis.conceptsNeedingPractice.length === 0 ? (
                <p className="mt-2 text-xs text-[#5A4235]">No gaps detected in this check-in. Try another mode to deepen perspective.</p>
              ) : (
                <ul className="mt-2 space-y-1 text-sm text-[#7A3812]">
                  {latestAttempt.misconceptionAnalysis.conceptsNeedingPractice.map((c) => (
                    <li key={c}>· {c}</li>
                  ))}
                </ul>
              )}
            </div>
          </div>

          {/* Question-by-Question Feedback */}
          <div className="divide-y divide-[#ECEAF4] rounded-xl border border-[#E5E2EE] bg-white px-5">
            {latestAttempt.evaluations.map((ev, i) => (
              <div key={ev.questionId} className="py-4 flex items-start gap-3">
                {ev.isCorrect ? (
                  <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[#1D6B45]" aria-hidden="true" />
                ) : (
                  <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-[#B45309]" aria-hidden="true" />
                )}
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <span className={`font-bold ${ev.isCorrect ? 'text-[#1D6B45]' : 'text-[#B45309]'}`}>
                      {ev.isCorrect ? 'Correct' : 'Needs Clarification'}
                    </span>
                    <span aria-hidden="true" className="text-[#9E9BB0]">·</span>
                    <span className="text-[#525066]">Q{i + 1}: {ev.subtopic}</span>
                  </div>
                  <p className="mt-1 text-sm text-[#1C1B29]">
                    Your answer: <span className="font-medium">{ev.userAnswer}</span>
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-[#525066]">{ev.feedback}</p>
                </div>
              </div>
            ))}
          </div>

          {/* MISCONCEPTION DETECTOR (hedged, evidence-linked analysis) */}
          {latestAttempt.misconceptionAnalysis.misconceptions.length > 0 && (
            <div className="rounded-2xl border border-[#E5D2B5] bg-[#FEF9F1] p-6 space-y-4">
              <div>
                <p className="text-xs font-semibold text-[#9C4A1A]">
                  Misconception Detector · Possible Reasoning Patterns
                </p>
                <h3 className="mt-1 text-lg font-bold text-[#1C1B29]">
                  What might be causing the confusion
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-[#5E3E0B]">
                  {latestAttempt.misconceptionAnalysis.uncertaintyDisclaimer ||
                    'These notes describe possible interpretations inferred from your submitted answers—not confirmed facts about your understanding.'}
                </p>
              </div>

              <div className="space-y-3">
                {latestAttempt.misconceptionAnalysis.misconceptions.map((item, idx) => (
                  <article
                    key={`${item.subtopic}-${idx}`}
                    className="rounded-xl border border-[#ECDEC6] bg-white p-4 space-y-2.5"
                  >
                    <div className="flex flex-wrap items-baseline justify-between gap-2 text-xs">
                      <span className="font-semibold text-[#1C1B29]">
                        Linked concept: {item.linkedConcept || item.subtopic}
                      </span>
                      <span className="font-medium text-[#9C4A1A]">
                        Confidence: {item.confidenceLevel || 'Possible Interpretation'}
                      </span>
                    </div>
                    <p className="text-sm leading-relaxed text-[#1C1B29]">
                      <strong>Possible misunderstanding:</strong> {item.likelyMisconception}
                    </p>
                    {item.evidenceFromAnswer && (
                      <p className="text-xs text-[#525066]">
                        <strong>Based on:</strong> {item.evidenceFromAnswer}
                      </p>
                    )}
                    <p className="text-xs leading-relaxed text-[#525066]">
                      <strong>Why this can happen:</strong> {item.whyConfusionHappens}
                    </p>
                    {item.targetedCorrectiveExplanation && (
                      <p className="rounded-lg bg-[#EFF8F3] px-3.5 py-2.5 text-xs leading-relaxed text-[#154F33]">
                        <strong>Targeted correction:</strong> {item.targetedCorrectiveExplanation}
                      </p>
                    )}
                  </article>
                ))}
              </div>
            </div>
          )}

          {/* STEP 4: ADAPTIVE EXPLANATION WHEN LEARNER STRUGGLED */}
          {latestAttempt.misconceptionAnalysis.hasGaps && latestAdaptive && (
            <div className="rounded-2xl border border-[#8B7AE8] bg-[#F4F1FC] p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="text-xs font-bold text-[#3C2AB8]">
                    Adaptive Re-Teaching · Switched to {MODE_LABELS[latestAdaptive.switchedStrategy]}
                  </p>
                  <h3 className="mt-1 text-xl font-bold text-[#1C1B29]">{latestAdaptive.newExplanationTitle}</h3>
                </div>
                <button
                  type="button"
                  onClick={() => onSwitchMode(latestAdaptive.switchedStrategy)}
                  className="min-h-[40px] rounded-xl border border-[#8B7AE8] bg-white px-3.5 py-2 text-xs font-semibold text-[#3C2AB8] hover:bg-[#FAF8FF] whitespace-nowrap"
                >
                  Open Full {MODE_LABELS[latestAdaptive.switchedStrategy]}
                </button>
              </div>

              <ListenAndLearnPlayer
                compact
                title={latestAdaptive.newExplanationTitle}
                language="en"
                text={[
                  latestAdaptive.newExplanationTitle,
                  latestAdaptive.whyMisunderstandingHappened,
                  latestAdaptive.newAnalogyOrExample,
                  ...latestAdaptive.adaptedExplanationSteps,
                  `Key takeaway: ${latestAdaptive.keyClarification}`,
                ].join(' ')}
              />

              <div className="rounded-xl bg-white/90 p-4 border border-[#DFDAF2]">
                <p className="text-xs font-semibold text-[#5B45E0]">Why That Confusion Can Happen</p>
                <p className="mt-1 text-sm leading-relaxed text-[#2D2B3D]">
                  {latestAdaptive.whyMisunderstandingHappened}
                </p>
              </div>

              <div className="rounded-xl bg-white p-5 border border-[#DFDAF2] space-y-3">
                <p className="text-xs font-semibold text-[#3C2AB8]">New Perspective & Analogy</p>
                <p className="text-sm sm:text-base leading-relaxed text-[#1C1B29]">
                  {latestAdaptive.newAnalogyOrExample}
                </p>
                <ul className="space-y-2 pt-2 border-t border-[#ECEAF4]">
                  {latestAdaptive.adaptedExplanationSteps.map((step, i) => (
                    <li key={i} className="text-sm text-[#2D2B3D] flex items-start gap-2.5">
                      <span className="font-mono-data text-xs font-semibold text-[#5B45E0] mt-0.5">
                        0{i + 1}
                      </span>
                      <span>{step}</span>
                    </li>
                  ))}
                </ul>
                <p className="pt-2 text-xs font-bold text-[#1D6B45]">
                  Key Takeaway: {latestAdaptive.keyClarification}
                </p>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                <p className="text-xs text-[#383454]">
                  Ready to check if this new explanation helped?
                </p>
                <button
                  type="button"
                  disabled={!isOnline && !isSampleDemo}
                  onClick={() =>
                    startAssessment(true, latestAttempt.misconceptionAnalysis.conceptsNeedingPractice)
                  }
                  className="inline-flex min-h-[42px] items-center gap-2 rounded-xl bg-[#5B45E0] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#4A35C8] disabled:opacity-50 transition-colors whitespace-nowrap"
                >
                  <RotateCcw className="h-4 w-4" aria-hidden="true" />
                  Take Targeted Reassessment
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </section>
  );
};
