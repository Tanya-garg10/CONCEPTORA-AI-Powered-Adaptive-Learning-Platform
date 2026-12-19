import React, { useMemo, useState } from 'react';
import { ArrowRight, BookmarkCheck, BookmarkPlus, HardDrive, Trash2 } from 'lucide-react';
import type { AuthUser, LearningSession } from '../types/learning';

interface LearningHistoryViewProps {
  user: AuthUser;
  sessions: LearningSession[];
  onReopenSession: (session: LearningSession) => void;
  onDeleteSession: (sessionId: string) => void;
  onToggleOffline: (session: LearningSession) => void;
  onStartNewSession: () => void;
}

export const LearningHistoryView: React.FC<LearningHistoryViewProps> = ({
  user,
  sessions,
  onReopenSession,
  onDeleteSession,
  onToggleOffline,
  onStartNewSession,
}) => {
  const [filter, setFilter] = useState<'all' | 'offline'>('all');

  const offlineCount = useMemo(() => sessions.filter((s) => s.savedOffline).length, [sessions]);
  const visibleSessions = useMemo(
    () => (filter === 'offline' ? sessions.filter((s) => s.savedOffline) : sessions),
    [sessions, filter]
  );

  return (
    <div className="mx-auto max-w-[1100px] px-6 py-8 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#1C1B29]">
            Learning History & Offline Shelf
          </h1>
          <p className="mt-1 text-sm text-[#525066]">
            Reopen past concepts, pin lessons for offline reading, and revisit topics marked for practice.
          </p>
        </div>
        <button
          type="button"
          onClick={onStartNewSession}
          className="self-start sm:self-auto min-h-[42px] rounded-xl bg-[#5B45E0] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#4A35C8] transition-colors whitespace-nowrap"
        >
          New Learning Session
        </button>
      </div>

      {/* Honest Storage Notice */}
      <div className="rounded-2xl border border-[#E5E2EE] bg-white px-5 py-4 flex items-start gap-3 text-xs text-[#525066]">
        <HardDrive className="mt-0.5 h-4 w-4 shrink-0 text-[#5B45E0]" aria-hidden="true" />
        <p>
          <strong className="text-[#1C1B29]">Local Browser Storage (Not synced to cloud):</strong>{' '}
          Sessions for <span className="font-medium text-[#1C1B29]">{user.isGuest ? 'Guest Mode' : user.email}</span> are
          saved locally in this browser. Lessons pinned for offline access can be reopened without internet; generating new
          AI explanations or quizzes always requires an internet connection.
        </p>
      </div>

      {/* Filter Tabs */}
      {sessions.length > 0 && (
        <div className="flex items-center gap-2 border-b border-[#E5E2EE] pb-3" role="tablist" aria-label="Filter saved sessions">
          <button
            type="button"
            role="tab"
            aria-selected={filter === 'all'}
            onClick={() => setFilter('all')}
            className={`min-h-[38px] rounded-full px-4 py-1.5 text-xs font-semibold transition whitespace-nowrap shrink-0 ${
              filter === 'all' ? 'bg-[#F4F1FC] text-[#3C2AB8]' : 'text-[#525066] hover:text-[#1C1B29]'
            }`}
          >
            All Sessions ({sessions.length})
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={filter === 'offline'}
            onClick={() => setFilter('offline')}
            className={`min-h-[38px] rounded-full px-4 py-1.5 text-xs font-semibold transition whitespace-nowrap shrink-0 ${
              filter === 'offline' ? 'bg-[#EFF8F3] text-[#145334]' : 'text-[#525066] hover:text-[#1C1B29]'
            }`}
          >
            Saved Offline ({offlineCount})
          </button>
        </div>
      )}

      {visibleSessions.length === 0 ? (
        <div className="rounded-2xl border border-[#E5E2EE] bg-white p-10 text-center">
          <p className="text-base font-semibold text-[#1C1B29]">
            {filter === 'offline' ? 'No lessons pinned for offline reading yet' : 'Your learning history is empty'}
          </p>
          <p className="mt-1 text-sm text-[#525066]">
            {filter === 'offline'
              ? 'Open any session and click "Save for Offline" to keep it pinned in your low-bandwidth reading shelf.'
              : 'Explore a concept in the workspace to save your first learning session here.'}
          </p>
          {filter === 'all' ? (
            <button
              type="button"
              onClick={onStartNewSession}
              className="mt-5 rounded-xl bg-[#5B45E0] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#4A35C8]"
            >
              Start Learning
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setFilter('all')}
              className="mt-5 rounded-xl border border-[#DCD8EA] bg-white px-5 py-2.5 text-sm font-semibold text-[#1C1B29]"
            >
              Show All Sessions
            </button>
          )}
        </div>
      ) : (
        <div className="space-y-4">
          {visibleSessions.map((session) => {
            const totalCorrect = session.assessmentAttempts.reduce((sum, a) => sum + a.scoreCount, 0);
            const totalAsked = session.assessmentAttempts.reduce((sum, a) => sum + a.totalCount, 0);
            const totalIncorrect = totalAsked - totalCorrect;
            const latestAttempt = session.assessmentAttempts[session.assessmentAttempts.length - 1];
            const revisionTopics = latestAttempt
              ? latestAttempt.misconceptionAnalysis.conceptsNeedingPractice
              : [];

            return (
              <article
                key={session.id}
                className="rounded-2xl border border-[#E5E2EE] bg-white p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-6"
              >
                <div className="space-y-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="text-lg font-bold text-[#1C1B29]">{session.title}</h2>
                    {session.isSampleDemo && (
                      <span className="text-xs font-semibold text-[#5B45E0]">· Sample Journey</span>
                    )}
                    {session.savedOffline && (
                      <span className="text-xs font-semibold text-[#1D6B45]">· Pinned Offline</span>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#525066]">
                    <span>Modes explored: {session.selectedModes.join(', ')}</span>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums">
                      Attempts: {session.assessmentAttempts.length}
                    </span>
                    {totalAsked > 0 && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="tabular-nums">
                          {totalCorrect} correct, {totalIncorrect} needing clarification
                        </span>
                      </>
                    )}
                    <span aria-hidden="true">·</span>
                    <span>Saved locally (not synced to server)</span>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums">
                      Updated {new Date(session.updatedAt).toLocaleDateString()}
                    </span>
                  </div>

                  {revisionTopics.length > 0 && (
                    <p className="text-xs font-medium text-[#9C4A1A]">
                      Needs revision: {revisionTopics.join(', ')}
                    </p>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => onToggleOffline(session)}
                    className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap ${
                      session.savedOffline
                        ? 'border-[#B9DEC8] bg-[#EFF8F3] text-[#145334] hover:bg-[#E1F3E8]'
                        : 'border-[#E5E2EE] bg-white text-[#525066] hover:border-[#8B7AE8] hover:text-[#1C1B29]'
                    }`}
                  >
                    {session.savedOffline ? (
                      <>
                        <BookmarkCheck className="h-3.5 w-3.5" aria-hidden="true" />
                        Saved Offline
                      </>
                    ) : (
                      <>
                        <BookmarkPlus className="h-3.5 w-3.5" aria-hidden="true" />
                        Save Offline
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteSession(session.id)}
                    aria-label={`Delete session ${session.title}`}
                    className="min-h-[40px] min-w-[40px] inline-flex items-center justify-center rounded-xl border border-[#E5E2EE] p-2.5 text-[#76738C] hover:border-[#F3C6C6] hover:text-[#9B2226] transition-colors"
                  >
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onReopenSession(session)}
                    className="inline-flex min-h-[40px] items-center gap-2 rounded-xl bg-[#F4F1FC] px-4 py-2.5 text-xs font-semibold text-[#3C2AB8] hover:bg-[#EAE4FA] transition-colors whitespace-nowrap"
                  >
                    Reopen Session
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};
