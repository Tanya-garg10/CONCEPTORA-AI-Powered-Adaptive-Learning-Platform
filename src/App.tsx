import React, { useEffect, useMemo, useState } from 'react';
import { MotionConfig } from 'framer-motion';
import { Accessibility, Menu, X } from 'lucide-react';
import { AccessibilityControls } from './components/AccessibilityControls';
import { AuthView } from './components/AuthView';
import { DashboardView } from './components/DashboardView';
import { DynamicLearningDnaView } from './components/DynamicLearningDnaView';
import { LandingPage } from './components/LandingPage';
import { LearningHistoryView } from './components/LearningHistoryView';
import { LearningWorkspace } from './components/LearningWorkspace';
import { OfflineBanner } from './components/OfflineBanner';
import {
  PHOTOSYNTHESIS_DEPENDENCY_MAP,
  PHOTOSYNTHESIS_HINDI_TRANSLATIONS,
} from './data/innovationSampleData';
import {
  PHOTOSYNTHESIS_OVERVIEW,
  PHOTOSYNTHESIS_REALLIFE,
  PHOTOSYNTHESIS_SIMPLE,
  PHOTOSYNTHESIS_STORY,
  PHOTOSYNTHESIS_VISUAL,
} from './data/photosynthesisSample';
import { useAccessibility } from './services/accessibilityContext';
import { checkHealth, getCurrentUser, logoutAccount } from './services/apiClient';
import {
  deleteLearningSession,
  loadLearningSessions,
  removeLessonFromOfflineShelf,
  saveLearningSession,
  saveLessonToOfflineShelf,
} from './services/sessionStorage';
import type { AuthUser, LearningMode, LearningSession } from './types/learning';

type AppRoute = 'landing' | 'auth' | 'dashboard' | 'workspace' | 'history' | 'dna';

const GUEST_USER: AuthUser = {
  id: 'guest',
  name: 'Guest Learner',
  email: 'guest@local-demo',
  isGuest: true,
};

export default function App() {
  const { settings } = useAccessibility();
  const [route, setRoute] = useState<AppRoute>('landing');
  const [authTab, setAuthTab] = useState<'login' | 'signup'>('login');
  const [user, setUser] = useState<AuthUser | null>(null);
  const [aiConfigured, setAiConfigured] = useState<boolean>(true);
  const [sessions, setSessions] = useState<LearningSession[]>([]);
  const [activeSession, setActiveSession] = useState<LearningSession | null>(null);
  const [pendingTopic, setPendingTopic] = useState<{ topic: string; mode: LearningMode } | null>(null);
  const [pendingPdfFile, setPendingPdfFile] = useState<File | null>(null);
  const [a11yOpen, setA11yOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const offlineSavedCount = useMemo(
    () => sessions.filter((s) => s.savedOffline).length,
    [sessions]
  );

  useEffect(() => {
    void checkHealth()
      .then((h) => setAiConfigured(h.aiConfigured))
      .catch(() => setAiConfigured(false));

    void getCurrentUser()
      .then((res) => {
        if (res.user) {
          setUser(res.user);
          setSessions(loadLearningSessions(res.user.id));
        }
      })
      .catch(() => {
        // stay on landing
      });
  }, []);

  function enterAppAsUser(nextUser: AuthUser, targetRoute: AppRoute = 'dashboard') {
    setUser(nextUser);
    setSessions(loadLearningSessions(nextUser.id));
    setRoute(targetRoute);
  }

  function handleLaunchSampleDemo(preferredMode: LearningMode = 'story') {
    const activeUser = user || GUEST_USER;
    if (!user) {
      setUser(activeUser);
      setSessions(loadLearningSessions(activeUser.id));
    }
    const now = new Date().toISOString();
    const sampleId = `sample_photosynthesis_${activeUser.id}`;
    const existingList = loadLearningSessions(activeUser.id);
    const existingSample = existingList.find((s) => s.id === sampleId);

    const sampleSession: LearningSession = existingSample
      ? {
          ...existingSample,
          dependencyMap: existingSample.dependencyMap || PHOTOSYNTHESIS_DEPENDENCY_MAP,
          translations: existingSample.translations || PHOTOSYNTHESIS_HINDI_TRANSLATIONS,
          activeMode: preferredMode,
          selectedModes: existingSample.selectedModes.includes(preferredMode)
            ? existingSample.selectedModes
            : [...existingSample.selectedModes, preferredMode],
          updatedAt: now,
        }
      : {
          id: sampleId,
          userId: activeUser.id,
          title: 'Photosynthesis (Sample Journey)',
          inputType: 'topic',
          sourceSnippet: PHOTOSYNTHESIS_OVERVIEW.summary,
          isSampleDemo: true,
          conceptOverview: PHOTOSYNTHESIS_OVERVIEW,
          dependencyMap: PHOTOSYNTHESIS_DEPENDENCY_MAP,
          prerequisiteDiagnosticResults: {},
          selectedModes: [preferredMode],
          activeMode: preferredMode,
          activeLanguage: 'en',
          explanations: {
            story: PHOTOSYNTHESIS_STORY,
            visual: PHOTOSYNTHESIS_VISUAL,
            reallife: PHOTOSYNTHESIS_REALLIFE,
            simple: PHOTOSYNTHESIS_SIMPLE,
          },
          translations: PHOTOSYNTHESIS_HINDI_TRANSLATIONS,
          assessmentAttempts: [],
          adaptiveExplanations: [],
          savedOffline: true,
          cachedAt: now,
          syncStatus: 'local-only',
          status: 'in_progress',
          createdAt: now,
          updatedAt: now,
        };
    const updatedList = saveLearningSession(activeUser.id, sampleSession);
    setSessions(updatedList);
    setActiveSession(sampleSession);
    setMobileMenuOpen(false);
    setRoute('workspace');
  }

  function handleSaveSession(session: LearningSession) {
    const activeUser = user || GUEST_USER;
    const updatedList = saveLearningSession(activeUser.id, session);
    setSessions(updatedList);
    setActiveSession(session);
  }

  function handleToggleOffline(session: LearningSession) {
    const activeUser = user || GUEST_USER;
    let nextSession: LearningSession;
    if (session.savedOffline) {
      removeLessonFromOfflineShelf(session.id);
      nextSession = {
        ...session,
        savedOffline: false,
        cachedAt: undefined,
        syncStatus: 'local-only',
      };
    } else {
      nextSession = saveLessonToOfflineShelf(session);
    }
    const updatedList = saveLearningSession(activeUser.id, nextSession);
    setSessions(updatedList);
    if (activeSession?.id === nextSession.id) {
      setActiveSession(nextSession);
    }
  }

  function handleDeleteSession(sessionId: string) {
    if (!user) return;
    const updated = deleteLearningSession(user.id, sessionId);
    setSessions(updated);
    if (activeSession?.id === sessionId) {
      setActiveSession(null);
    }
  }

  async function handleLogout() {
    if (user && !user.isGuest) {
      await logoutAccount().catch(() => {});
    }
    setUser(null);
    setActiveSession(null);
    setSessions([]);
    setMobileMenuOpen(false);
    setRoute('landing');
  }

  function navigateTo(next: AppRoute) {
    if (next === 'workspace' && route !== 'workspace') {
      setActiveSession(null);
    }
    setMobileMenuOpen(false);
    setRoute(next);
  }

  const currentUser = user || GUEST_USER;

  return (
    <MotionConfig reducedMotion={settings.reducedMotion ? 'always' : 'user'}>
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[60] focus:rounded-lg focus:bg-[#5B45E0] focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white"
      >
        Skip to main content
      </a>

      <AccessibilityControls isOpen={a11yOpen} onClose={() => setA11yOpen(false)} />

      {route === 'landing' && (
        <LandingPage
          onStartLearning={() => {
            if (user) {
              setRoute('dashboard');
            } else {
              setAuthTab('login');
              setRoute('auth');
            }
          }}
          onLaunchSampleDemo={() => handleLaunchSampleDemo('story')}
          onOpenAuth={(tab) => {
            setAuthTab(tab);
            setRoute('auth');
          }}
          onOpenAccessibility={() => setA11yOpen(true)}
        />
      )}

      {route === 'auth' && (
        <AuthView
          initialTab={authTab}
          onAuthenticated={(u) => enterAppAsUser(u, 'dashboard')}
          onContinueAsGuest={() => enterAppAsUser(GUEST_USER, 'dashboard')}
          onBackToLanding={() => setRoute('landing')}
        />
      )}

      {route !== 'landing' && route !== 'auth' && (
        <div className="min-h-screen bg-[#FCFBF9] text-[#1C1B29] flex flex-col">
          <OfflineBanner
            offlineSavedCount={offlineSavedCount}
            onOpenOfflineShelf={() => setRoute('history')}
          />

          {/* Authenticated App Top Bar — strict 3-zone contract */}
          <header className="sticky top-0 z-30 border-b border-[#ECEAF4] bg-[#FCFBF9]/95 backdrop-blur-md">
            <div className="mx-auto flex max-w-[1200px] items-center justify-between gap-6 px-6 py-3.5">
              <button
                type="button"
                onClick={() => navigateTo('dashboard')}
                className="text-lg font-bold tracking-tight text-[#1C1B29] whitespace-nowrap shrink-0"
              >
                CONCEPTORA
              </button>

              <nav aria-label="Workspace navigation" className="hidden md:flex items-center gap-6 text-sm font-medium">
                <button
                  type="button"
                  onClick={() => navigateTo('dashboard')}
                  className={`whitespace-nowrap shrink-0 transition-colors ${
                    route === 'dashboard' ? 'text-[#5B45E0] font-semibold' : 'text-[#525066] hover:text-[#1C1B29]'
                  }`}
                >
                  Dashboard
                </button>
                <button
                  type="button"
                  onClick={() => navigateTo('workspace')}
                  className={`whitespace-nowrap shrink-0 transition-colors ${
                    route === 'workspace' ? 'text-[#5B45E0] font-semibold' : 'text-[#525066] hover:text-[#1C1B29]'
                  }`}
                >
                  Workspace
                </button>
                <button
                  type="button"
                  onClick={() => navigateTo('dna')}
                  className={`whitespace-nowrap shrink-0 transition-colors ${
                    route === 'dna' ? 'text-[#5B45E0] font-semibold' : 'text-[#525066] hover:text-[#1C1B29]'
                  }`}
                >
                  Learning DNA
                </button>
                <button
                  type="button"
                  onClick={() => navigateTo('history')}
                  className={`whitespace-nowrap shrink-0 transition-colors ${
                    route === 'history' ? 'text-[#5B45E0] font-semibold' : 'text-[#525066] hover:text-[#1C1B29]'
                  }`}
                >
                  History
                </button>
                <button
                  type="button"
                  onClick={() => handleLaunchSampleDemo('story')}
                  className="whitespace-nowrap shrink-0 text-[#525066] hover:text-[#1C1B29] transition-colors"
                >
                  Sample Demo
                </button>
              </nav>

              <div className="flex items-center gap-2.5 shrink-0">
                <button
                  type="button"
                  onClick={() => setA11yOpen(true)}
                  aria-label="Open accessibility controls"
                  title="Accessibility controls"
                  className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[#DCD8EA] bg-white text-[#1C1B29] hover:border-[#5B45E0] transition-colors shrink-0"
                >
                  <Accessibility className="h-4 w-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => void handleLogout()}
                  className="hidden sm:inline-flex min-h-[40px] items-center rounded-xl border border-[#DCD8EA] bg-white px-4 py-2 text-xs font-semibold text-[#1C1B29] hover:border-[#5B45E0] transition-colors whitespace-nowrap shrink-0"
                >
                  {currentUser.isGuest ? 'Exit Guest' : 'Log Out'}
                </button>
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen((v) => !v)}
                  aria-label={mobileMenuOpen ? 'Close menu' : 'Open navigation menu'}
                  aria-expanded={mobileMenuOpen}
                  className="inline-flex md:hidden h-10 w-10 items-center justify-center rounded-xl border border-[#DCD8EA] bg-white text-[#1C1B29]"
                >
                  {mobileMenuOpen ? <X className="h-4 w-4" aria-hidden="true" /> : <Menu className="h-4 w-4" aria-hidden="true" />}
                </button>
              </div>
            </div>

            {mobileMenuOpen && (
              <nav
                aria-label="Mobile navigation"
                className="border-t border-[#ECEAF4] bg-white px-6 py-4 flex flex-col gap-2 md:hidden"
              >
                <button type="button" onClick={() => navigateTo('dashboard')} className="min-h-[42px] text-left text-sm font-medium text-[#1C1B29]">
                  Dashboard
                </button>
                <button type="button" onClick={() => navigateTo('workspace')} className="min-h-[42px] text-left text-sm font-medium text-[#1C1B29]">
                  Workspace
                </button>
                <button type="button" onClick={() => navigateTo('dna')} className="min-h-[42px] text-left text-sm font-medium text-[#1C1B29]">
                  Learning DNA
                </button>
                <button type="button" onClick={() => navigateTo('history')} className="min-h-[42px] text-left text-sm font-medium text-[#1C1B29]">
                  History &amp; Offline ({offlineSavedCount})
                </button>
                <button type="button" onClick={() => handleLaunchSampleDemo('story')} className="min-h-[42px] text-left text-sm font-medium text-[#5B45E0]">
                  Photosynthesis Sample Demo
                </button>
                <button
                  type="button"
                  onClick={() => void handleLogout()}
                  className="mt-2 min-h-[42px] rounded-xl border border-[#DCD8EA] text-sm font-semibold text-[#1C1B29]"
                >
                  {currentUser.isGuest ? 'Exit Guest' : 'Log Out'}
                </button>
              </nav>
            )}
          </header>

          <main id="main-content" className="flex-1">
            {route === 'dashboard' && (
              <DashboardView
                user={currentUser}
                sessions={sessions}
                aiConfigured={aiConfigured}
                onStartTopicSession={(topic, mode) => {
                  setActiveSession(null);
                  setPendingTopic({ topic, mode });
                  setRoute('workspace');
                }}
                onOpenPdfWorkspace={(file) => {
                  setActiveSession(null);
                  setPendingPdfFile(file);
                  setRoute('workspace');
                }}
                onOpenSampleDemo={(mode) => handleLaunchSampleDemo(mode || 'story')}
                onReopenSession={(sess) => {
                  setActiveSession(sess);
                  setRoute('workspace');
                }}
                onGoToHistory={() => setRoute('history')}
                onGoToDna={() => setRoute('dna')}
                onGoToWorkspace={() => {
                  setActiveSession(null);
                  setRoute('workspace');
                }}
              />
            )}

            {route === 'workspace' && (
              <LearningWorkspace
                user={currentUser}
                sessions={sessions}
                aiConfigured={aiConfigured}
                activeSession={activeSession}
                pendingTopic={pendingTopic}
                pendingPdfFile={pendingPdfFile}
                onClearPending={() => {
                  setPendingTopic(null);
                  setPendingPdfFile(null);
                }}
                onSaveSession={handleSaveSession}
                onToggleOffline={handleToggleOffline}
                onStartFreshSession={() => setActiveSession(null)}
                onLaunchSampleDemo={handleLaunchSampleDemo}
                onBackToDashboard={() => setRoute('dashboard')}
              />
            )}

            {route === 'dna' && (
              <DynamicLearningDnaView
                sessions={sessions}
                onStartNewSession={() => {
                  setActiveSession(null);
                  setRoute('workspace');
                }}
                onResumeSession={(sess) => {
                  setActiveSession(sess);
                  setRoute('workspace');
                }}
              />
            )}

            {route === 'history' && (
              <LearningHistoryView
                user={currentUser}
                sessions={sessions}
                onReopenSession={(sess) => {
                  setActiveSession(sess);
                  setRoute('workspace');
                }}
                onDeleteSession={handleDeleteSession}
                onToggleOffline={handleToggleOffline}
                onStartNewSession={() => {
                  setActiveSession(null);
                  setRoute('workspace');
                }}
              />
            )}
          </main>
        </div>
      )}
    </MotionConfig>
  );
}
