import type { DynamicLearningDna, LearningMode, LearningSession, ModeEffectivenessRecord } from '../types/learning';

const ALL_MODES: LearningMode[] = ['story', 'visual', 'reallife', 'simple'];

const MODE_NAMES: Record<LearningMode, string> = {
  story: 'Story Mode',
  visual: 'Visual Mode',
  reallife: 'Real-Life Mode',
  simple: 'Simple Language Mode',
};

/**
 * Computes an evidence-based Dynamic Learning DNA snapshot from genuine recorded sessions.
 * Never invents scores, assigns permanent learning styles, or makes unsupported psychological claims.
 */
export function computeDynamicLearningDna(sessions: LearningSession[]): DynamicLearningDna {
  const modeMap = new Map<
    LearningMode,
    { sessionsUsed: number; scores: number[]; improvedTransitions: number }
  >();
  for (const mode of ALL_MODES) {
    modeMap.set(mode, { sessionsUsed: 0, scores: [], improvedTransitions: 0 });
  }

  let totalCorrect = 0;
  let totalQuestions = 0;
  let totalAssessments = 0;

  const misconceptionCounter = new Map<string, number>();
  const revisionSet = new Set<string>();
  const helpedImproveApproaches: DynamicLearningDna['helpedImproveApproaches'] = [];

  for (const session of sessions) {
    const uniqueModes = new Set<LearningMode>(session.selectedModes || [session.activeMode]);
    uniqueModes.forEach((m) => {
      const bucket = modeMap.get(m);
      if (bucket) bucket.sessionsUsed += 1;
    });

    const attempts = session.assessmentAttempts || [];
    totalAssessments += attempts.length;

    attempts.forEach((att, idx) => {
      const acc = att.totalCount > 0 ? att.scoreCount / att.totalCount : 0;
      totalCorrect += att.scoreCount;
      totalQuestions += att.totalCount;

      const modeForAttempt = att.modeUsed || session.activeMode;
      const bucket = modeMap.get(modeForAttempt);
      if (bucket) {
        bucket.scores.push(acc);
      }

      // Track repeated misconceptions strictly from recorded analyses
      att.misconceptionAnalysis.misconceptions.forEach((m) => {
        const key = `${m.linkedConcept || m.subtopic}`;
        misconceptionCounter.set(key, (misconceptionCounter.get(key) || 0) + 1);
      });

      // Track improvement between consecutive attempts when adaptive strategy was introduced
      if (idx > 0) {
        const prev = attempts[idx - 1];
        const prevAcc = prev.totalCount > 0 ? prev.scoreCount / prev.totalCount : 0;
        const deltaPercent = Math.round((acc - prevAcc) * 100);
        if (deltaPercent > 0) {
          const adaptiveUsed = session.adaptiveExplanations[idx - 1]?.switchedStrategy || modeForAttempt;
          const adaptiveBucket = modeMap.get(adaptiveUsed);
          if (adaptiveBucket) adaptiveBucket.improvedTransitions += 1;

          helpedImproveApproaches.push({
            mode: adaptiveUsed,
            scoreDeltaPercent: deltaPercent,
            sessionTitle: session.title,
            evidenceNote: `Assessment improved from ${prev.scoreCount}/${prev.totalCount} to ${att.scoreCount}/${att.totalCount} after switching to ${MODE_NAMES[adaptiveUsed]}.`,
          });
        }
      }
    });

    // Latest attempt concepts needing revision
    const latest = attempts[attempts.length - 1];
    if (latest) {
      latest.misconceptionAnalysis.conceptsNeedingPractice.forEach((c) => {
        revisionSet.add(`${session.title}: ${c}`);
      });
    }
  }

  const modesExplored: ModeEffectivenessRecord[] = ALL_MODES.map((mode) => {
    const b = modeMap.get(mode)!;
    const avg =
      b.scores.length > 0
        ? Math.round((b.scores.reduce((sum, s) => sum + s, 0) / b.scores.length) * 100)
        : null;
    return {
      mode,
      sessionsUsed: b.sessionsUsed,
      assessmentAttempts: b.scores.length,
      averageAccuracy: avg,
      improvedTransitions: b.improvedTransitions,
    };
  });

  const repeatedMisconceptions = Array.from(misconceptionCounter.entries())
    .map(([label, count]) => ({ label, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 6);

  const overallAccuracy = totalQuestions > 0 ? Math.round((totalCorrect / totalQuestions) * 100) : null;

  // Honest recommendation: prefer a mode with observed score improvements, else an unexplored mode
  let suggestedMode: LearningMode | null = null;
  let basis = 'Complete an assessment in any session so CONCEPTORA can base recommendations on real check-in evidence.';

  const bestImproved = [...modesExplored]
    .filter((m) => m.improvedTransitions > 0)
    .sort((a, b) => b.improvedTransitions - a.improvedTransitions)[0];

  if (bestImproved) {
    suggestedMode = bestImproved.mode;
    basis = `In your recorded reassessments, switching to ${MODE_NAMES[bestImproved.mode]} coincided with score improvements ${bestImproved.improvedTransitions} time${bestImproved.improvedTransitions > 1 ? 's' : ''}. You can still pick any mode at any time.`;
  } else if (sessions.length > 0) {
    const leastUsed = [...modesExplored].sort((a, b) => a.sessionsUsed - b.sessionsUsed)[0];
    if (leastUsed) {
      suggestedMode = leastUsed.mode;
      basis = `There isn't enough reassessment evidence yet to compare modes. Try ${MODE_NAMES[leastUsed.mode]} next to compare how a different explanation angle works for you.`;
    }
  }

  return {
    totalSessions: sessions.length,
    totalAssessments,
    modesExplored,
    overallAccuracy,
    repeatedMisconceptions,
    conceptsRequiringRevision: Array.from(revisionSet).slice(0, 8),
    helpedImproveApproaches,
    recommendation: {
      suggestedMode,
      basis,
    },
  };
}
