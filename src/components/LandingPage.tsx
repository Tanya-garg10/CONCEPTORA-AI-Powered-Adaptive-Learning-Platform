import React, { useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import {
  Accessibility,
  ArrowRight,
  BookOpen,
  Compass,
  Eye,
  GitBranch,
  Layers,
  Menu,
  MessageSquareText,
  RefreshCw,
  ShieldCheck,
  X,
} from 'lucide-react';
import { PHOTOSYNTHESIS_REALLIFE, PHOTOSYNTHESIS_SIMPLE, PHOTOSYNTHESIS_STORY } from '../data/photosynthesisSample';

interface LandingPageProps {
  onStartLearning: () => void;
  onLaunchSampleDemo: () => void;
  onOpenAuth: (tab: 'login' | 'signup') => void;
  onOpenAccessibility?: () => void;
}

export const LandingPage: React.FC<LandingPageProps> = ({
  onStartLearning,
  onLaunchSampleDemo,
  onOpenAuth,
  onOpenAccessibility,
}) => {
  const prefersReduced = useReducedMotion();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [legalModal, setLegalModal] = useState<'privacy' | 'terms' | 'contact' | null>(null);

  React.useEffect(() => {
    if (!legalModal) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLegalModal(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [legalModal]);

  const fadeUp = prefersReduced
    ? {}
    : {
        initial: { opacity: 0, y: 12 },
        animate: { opacity: 1, y: 0 },
        transition: { duration: 0.4, ease: [0.16, 1, 0.3, 1] as const },
      };

  return (
    <div className="min-h-screen bg-[#FCFBF9] text-[#1C1B29]">
      {/* 3-Zone Top Bar Contract */}
      <header className="sticky top-0 z-30 border-b border-[#ECEAF4] bg-[#FCFBF9]/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-[1200px] items-center justify-between gap-6 px-6 py-4">
          <a
            href="#main-content"
            className="text-lg font-bold tracking-tight text-[#1C1B29] whitespace-nowrap shrink-0"
          >
            CONCEPTORA
          </a>

          <nav aria-label="Primary navigation" className="hidden md:flex items-center gap-7 text-sm font-medium text-[#525066]">
            <a href="#understanding-loop" className="hover:text-[#1C1B29] transition-colors whitespace-nowrap shrink-0">
              Understanding Loop
            </a>
            <a href="#learning-modes" className="hover:text-[#1C1B29] transition-colors whitespace-nowrap shrink-0">
              Learning Modes
            </a>
            <a href="#how-it-works" className="hover:text-[#1C1B29] transition-colors whitespace-nowrap shrink-0">
              How It Works
            </a>
            <a href="#example-experience" className="hover:text-[#1C1B29] transition-colors whitespace-nowrap shrink-0">
              Sample Journey
            </a>
          </nav>

          <div className="flex items-center gap-2.5 shrink-0">
            {onOpenAccessibility && (
              <button
                type="button"
                onClick={onOpenAccessibility}
                aria-label="Open accessibility controls"
                title="Accessibility controls"
                className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[#DCD8EA] bg-white text-[#1C1B29] hover:border-[#5B45E0] transition-colors shrink-0"
              >
                <Accessibility className="h-4 w-4" aria-hidden="true" />
              </button>
            )}
            <button
              type="button"
              onClick={onStartLearning}
              className="hidden sm:inline-flex min-h-[40px] items-center rounded-xl bg-[#5B45E0] px-4 py-2 text-sm font-semibold text-white hover:bg-[#4A35C8] transition-colors whitespace-nowrap shrink-0"
            >
              Start Learning
            </button>
            <button
              type="button"
              onClick={() => setMobileOpen((v) => !v)}
              aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileOpen}
              className="inline-flex md:hidden h-10 w-10 items-center justify-center rounded-xl border border-[#DCD8EA] bg-white text-[#1C1B29]"
            >
              {mobileOpen ? <X className="h-4 w-4" aria-hidden="true" /> : <Menu className="h-4 w-4" aria-hidden="true" />}
            </button>
          </div>
        </div>

        {mobileOpen && (
          <nav aria-label="Mobile navigation" className="border-t border-[#ECEAF4] bg-white px-6 py-4 flex flex-col gap-2 md:hidden">
            <a href="#understanding-loop" onClick={() => setMobileOpen(false)} className="min-h-[40px] flex items-center text-sm font-medium text-[#1C1B29]">
              Understanding Loop
            </a>
            <a href="#learning-modes" onClick={() => setMobileOpen(false)} className="min-h-[40px] flex items-center text-sm font-medium text-[#1C1B29]">
              Learning Modes
            </a>
            <a href="#how-it-works" onClick={() => setMobileOpen(false)} className="min-h-[40px] flex items-center text-sm font-medium text-[#1C1B29]">
              How It Works
            </a>
            <a href="#example-experience" onClick={() => setMobileOpen(false)} className="min-h-[40px] flex items-center text-sm font-medium text-[#1C1B29]">
              Sample Journey
            </a>
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                onStartLearning();
              }}
              className="mt-2 min-h-[42px] rounded-xl bg-[#5B45E0] text-sm font-semibold text-white"
            >
              Start Learning
            </button>
          </nav>
        )}
      </header>

      <main id="main-content">
        {/* Hero Section */}
        <section className="conceptora-hero-bg border-b border-[#ECEAF4]">
          <div className="mx-auto max-w-[1200px] px-6 py-14 lg:py-20">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
              <motion.div {...fadeUp} className="lg:col-span-6 flex flex-col justify-center">
                <p className="text-sm font-semibold text-[#5B45E0]">
                  Adaptive Learning Platform
                </p>
                <h1 className="mt-3 text-4xl sm:text-5xl font-bold tracking-tight text-[#1C1B29] leading-[1.12] text-balance">
                  One Concept. Multiple Ways to Understand.
                </h1>
                <p className="mt-5 max-w-xl text-base sm:text-lg leading-relaxed text-[#525066]">
                  Learning isn’t one-size-fits-all. Explore concepts through stories, visuals, real-life examples, and simple explanations that adapt to your understanding.
                </p>

                <div className="mt-8 flex flex-wrap items-center gap-4">
                  <button
                    type="button"
                    onClick={onStartLearning}
                    className="inline-flex items-center gap-2 rounded-xl bg-[#5B45E0] px-6 py-3.5 text-sm font-semibold text-white hover:bg-[#4A35C8] transition-colors whitespace-nowrap shrink-0"
                  >
                    Start Learning
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                  <a
                    href="#how-it-works"
                    className="inline-flex items-center gap-2 rounded-xl border border-[#DCD8EA] bg-white px-6 py-3.5 text-sm font-semibold text-[#1C1B29] hover:border-[#B8B0DC] hover:bg-[#F9F8FD] transition-colors whitespace-nowrap shrink-0"
                  >
                    Explore How It Works
                  </a>
                </div>

                <div className="mt-8 pt-6 border-t border-[#E8E4F3] flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-[#525066]">
                  <span>Story, Visual, Real-Life & Simple Modes</span>
                  <span aria-hidden="true">·</span>
                  <span>Misconception-Driven Re-teaching</span>
                  <span aria-hidden="true">·</span>
                  <button
                    type="button"
                    onClick={() => onOpenAuth('login')}
                    className="font-semibold text-[#5B45E0] hover:underline whitespace-nowrap"
                  >
                    Sign in or try Guest Mode
                  </button>
                </div>
              </motion.div>

              <motion.div
                {...fadeUp}
                className="lg:col-span-6 flex items-stretch"
              >
                <div className="relative w-full overflow-hidden rounded-2xl border border-[#E5E2EE] bg-white p-3 shadow-sm flex flex-col justify-between">
                  <div className="relative overflow-hidden rounded-xl bg-[#F8F6FE] aspect-[4/3]">
                    <img
                      src="/src/assets/images/hero_conceptora_branching_1797612338558.jpg"
                      alt="Illustration showing one luminous central concept branching smoothly into Story, Visual, Real-Life, and Simple Language learning pathways"
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-cover"
                    />
                  </div>
                  <div className="mt-3 grid grid-cols-2 sm:grid-cols-4 gap-2 px-1 pb-1 text-xs">
                    <div className="rounded-lg bg-[#F4F1FC] px-3 py-2">
                      <p className="font-semibold text-[#3C2AB8]">01. Story</p>
                      <p className="text-[#525066] truncate">Relatable narrative</p>
                    </div>
                    <div className="rounded-lg bg-[#EEF5FF] px-3 py-2">
                      <p className="font-semibold text-[#1E4F9C]">02. Visual</p>
                      <p className="text-[#525066] truncate">Live flow diagrams</p>
                    </div>
                    <div className="rounded-lg bg-[#FDF4EE] px-3 py-2">
                      <p className="font-semibold text-[#9C4A1A]">03. Real-Life</p>
                      <p className="text-[#525066] truncate">Everyday analogies</p>
                    </div>
                    <div className="rounded-lg bg-[#EFF8F3] px-3 py-2">
                      <p className="font-semibold text-[#1D6B45]">04. Simple</p>
                      <p className="text-[#525066] truncate">Clear short steps</p>
                    </div>
                  </div>
                </div>
              </motion.div>
            </div>
          </div>
        </section>

        {/* Core Philosophy + Understanding Loop */}
        <section id="understanding-loop" className="mx-auto max-w-[1200px] px-6 py-16 lg:py-20">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold text-[#5B45E0]">The Core Innovation</p>
            <h2 className="mt-2 text-3xl sm:text-4xl font-bold tracking-tight text-[#1C1B29] text-balance">
              The Understanding Loop
            </h2>
            <p className="mt-3 font-editorial text-lg text-[#434059]">
              “If a learner cannot understand an explanation, change the explanation, not the learner.”
            </p>
            <p className="mt-3 text-sm sm:text-base leading-relaxed text-[#525066]">
              Instead of repeating the same textbook paragraph or ending after a wrong quiz score, CONCEPTORA diagnoses why an answer tripped you up and automatically switches teaching strategies.
            </p>
          </div>

          <div className="mt-10 grid grid-cols-1 md:grid-cols-5 gap-4">
            {[
              {
                step: '01. Explain',
                detail: 'Explore the concept in Story, Visual, Real-Life, or Simple Language mode.',
                bg: 'bg-[#F4F1FC]',
              },
              {
                step: '02. Assess',
                detail: 'Answer 3 to 5 concept questions across multiple choice, true/false, and short response.',
                bg: 'bg-[#EEF5FF]',
              },
              {
                step: '03. Evaluate',
                detail: 'See which subtopics clicked and pinpoint the exact misconception behind missed answers.',
                bg: 'bg-[#FDF4EE]',
              },
              {
                step: '04. Adapt',
                detail: 'CONCEPTORA changes its teaching angle—switching to a fresh analogy or visual pathway.',
                bg: 'bg-[#EFF8F3]',
              },
              {
                step: '05. Reinforce',
                detail: 'Try a fresh targeted reassessment and review honest progress across every subtopic.',
                bg: 'bg-white',
              },
            ].map((item) => (
              <div
                key={item.step}
                className={`rounded-2xl border border-[#E5E2EE] ${item.bg} p-5 flex flex-col justify-between`}
              >
                <div>
                  <h3 className="text-base font-bold text-[#1C1B29]">{item.step}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#525066]">{item.detail}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Four Learning Modes */}
        <section id="learning-modes" className="conceptora-soft-band border-y border-[#ECEAF4]">
          <div className="mx-auto max-w-[1200px] px-6 py-16 lg:py-20">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
              <div className="max-w-2xl">
                <p className="text-xs font-semibold text-[#5B45E0]">Four Learning Engines</p>
                <h2 className="mt-2 text-3xl sm:text-4xl font-bold tracking-tight text-[#1C1B29] text-balance">
                  Switch formats anytime without losing your progress.
                </h2>
              </div>
              <button
                type="button"
                onClick={onLaunchSampleDemo}
                className="self-start md:self-auto inline-flex items-center gap-2 rounded-xl border border-[#DCD8EA] bg-white px-4 py-2.5 text-sm font-semibold text-[#1C1B29] hover:border-[#5B45E0] transition-colors whitespace-nowrap shrink-0"
              >
                Try Photosynthesis Sample
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="mt-10 grid grid-cols-1 md:grid-cols-2 gap-6">
              <article className="rounded-2xl border border-[#E5E2EE] bg-white p-6 flex flex-col gap-5">
                <div className="overflow-hidden rounded-xl bg-[#F4F1FC] aspect-[4/3]">
                  <img
                    src="/src/assets/images/mode_story_greenhouse_1797612340402.jpg"
                    alt="Story Mode illustration of a green sprout inside a sunlit glasshouse"
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover"
                  />
                </div>
                <div>
                  <div className="flex items-center gap-2 text-xs font-semibold text-[#5B45E0]">
                    <BookOpen className="h-4 w-4" aria-hidden="true" />
                    <span>01. Story Mode</span>
                  </div>
                  <h3 className="mt-1.5 text-xl font-bold text-[#1C1B29]">Narrative & Character Parallels</h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#525066]">
                    Turns abstract mechanisms into memorable stories where characters and events map directly back to accurate scientific principles.
                  </p>
                </div>
              </article>

              <article className="rounded-2xl border border-[#E5E2EE] bg-white p-6 flex flex-col gap-5">
                <div className="overflow-hidden rounded-xl bg-[#EEF5FF] aspect-[4/3]">
                  <img
                    src="/src/assets/images/mode_visual_diagram_1797612339416.jpg"
                    alt="Visual Mode isometric leaf diagram showing light rays and water flow"
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover"
                  />
                </div>
                <div>
                  <div className="flex items-center gap-2 text-xs font-semibold text-[#1E4F9C]">
                    <GitBranch className="h-4 w-4" aria-hidden="true" />
                    <span>02. Visual Mode</span>
                  </div>
                  <h3 className="mt-1.5 text-xl font-bold text-[#1C1B29]">Rendered Diagrams & Step Breakdowns</h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#525066]">
                    Generates interactive flowcharts, labeled stages, visual cues, and a plain-language walkthrough of every arrow and node.
                  </p>
                </div>
              </article>

              <article className="rounded-2xl border border-[#E5E2EE] bg-white p-6 flex flex-col gap-5">
                <div className="overflow-hidden rounded-xl bg-[#FDF4EE] aspect-[4/3]">
                  <img
                    src="/src/assets/images/mode_reallife_kitchen_1797612339399.jpg"
                    alt="Real-Life Mode illustration of herbs and a solar calculator on a sunny windowsill"
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover"
                  />
                </div>
                <div>
                  <div className="flex items-center gap-2 text-xs font-semibold text-[#9C4A1A]">
                    <Compass className="h-4 w-4" aria-hidden="true" />
                    <span>03. Real-Life Mode</span>
                  </div>
                  <h3 className="mt-1.5 text-xl font-bold text-[#1C1B29]">Everyday Situations & Theory Links</h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#525066]">
                    Anchors unfamiliar topics inside familiar situations—kitchens, solar batteries, commutes—explicitly linking each analogy to real theory.
                  </p>
                </div>
              </article>

              <article className="rounded-2xl border border-[#E5E2EE] bg-white p-6 flex flex-col justify-between gap-5">
                <div className="rounded-xl border border-[#DCEEE4] bg-[#EFF8F3] p-6">
                  <p className="text-xs font-semibold text-[#1D6B45]">Sample Plain-Language Breakdown</p>
                  <p className="mt-3 text-base font-semibold text-[#1C1B29]">
                    “{PHOTOSYNTHESIS_SIMPLE.coreIdeaInOneSentence}”
                  </p>
                  <ul className="mt-4 space-y-2 text-sm text-[#36443D]">
                    {PHOTOSYNTHESIS_SIMPLE.shortSentences.slice(0, 3).map((line) => (
                      <li key={line}>· {line}</li>
                    ))}
                  </ul>
                </div>
                <div>
                  <div className="flex items-center gap-2 text-xs font-semibold text-[#1D6B45]">
                    <MessageSquareText className="h-4 w-4" aria-hidden="true" />
                    <span>04. Simple Language Mode</span>
                  </div>
                  <h3 className="mt-1.5 text-xl font-bold text-[#1C1B29]">Short Sentences & Clear Definitions</h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#525066]">
                    Removes intimidating jargon with concise sentences, everyday glossaries, and direct examples while preserving full academic accuracy.
                  </p>
                </div>
              </article>
            </div>
          </div>
        </section>

        {/* How It Works */}
        <section id="how-it-works" className="mx-auto max-w-[1200px] px-6 py-16 lg:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            <div className="lg:col-span-5">
              <p className="text-xs font-semibold text-[#5B45E0]">Workflow</p>
              <h2 className="mt-2 text-3xl font-bold tracking-tight text-[#1C1B29] text-balance">
                From any topic or study PDF to genuine comprehension.
              </h2>
              <p className="mt-3 text-sm sm:text-base leading-relaxed text-[#525066]">
                Bring a syllabus topic, paste dense lecture notes, or upload a multi-page study PDF. CONCEPTORA breaks it down and guides you through an adaptive cycle.
              </p>
            </div>

            <div className="lg:col-span-7 divide-y divide-[#ECEAF4] rounded-2xl border border-[#E5E2EE] bg-white px-6">
              {[
                {
                  num: '01. Input Anything',
                  desc: 'Type a concept, paste challenging textbook paragraphs, or upload a text-based PDF and select a specific section.',
                },
                {
                  num: '02. Inspect Concept Structure',
                  desc: 'Review the main idea, difficulty level, prerequisites, key terms, and subtopics before choosing how to learn.',
                },
                {
                  num: '03. Learn & Switch Modes Freely',
                  desc: 'Read a story, view a Mermaid diagram, explore real-life parallels, or switch to simple language at any moment.',
                },
                {
                  num: '04. Adapt When Something Feels Unclear',
                  desc: 'Missed assessment questions trigger misconception analysis and a fresh teaching approach—never a repeated script.',
                },
              ].map((step) => (
                <div key={step.num} className="py-5">
                  <h3 className="text-base font-bold text-[#1C1B29]">{step.num}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-[#525066]">{step.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Example Learning Experience */}
        <section id="example-experience" className="border-y border-[#ECEAF4] bg-white">
          <div className="mx-auto max-w-[1200px] px-6 py-16 lg:py-20">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
              <div>
                <p className="text-xs font-semibold text-[#5B45E0]">Interactive Preview · Sample Journey</p>
                <h2 className="mt-2 text-3xl font-bold tracking-tight text-[#1C1B29] text-balance">
                  See how Photosynthesis adapts when a learner struggles
                </h2>
              </div>
              <button
                type="button"
                onClick={onLaunchSampleDemo}
                className="inline-flex items-center gap-2 rounded-xl bg-[#5B45E0] px-5 py-3 text-sm font-semibold text-white hover:bg-[#4A35C8] transition-colors whitespace-nowrap shrink-0"
              >
                Open Interactive Sample
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="mt-8 grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="rounded-2xl border border-[#E5E2EE] bg-[#FCFBF9] p-6">
                <p className="text-xs font-semibold text-[#5B45E0]">Story Mode Excerpt</p>
                <h3 className="mt-2 text-lg font-bold text-[#1C1B29]">{PHOTOSYNTHESIS_STORY.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-[#525066]">
                  {PHOTOSYNTHESIS_STORY.chapters[1].narrative}
                </p>
                <p className="mt-4 pt-3 border-t border-[#ECEAF4] text-xs font-medium text-[#3C2AB8]">
                  Concept link: {PHOTOSYNTHESIS_STORY.chapters[1].conceptConnection}
                </p>
              </div>

              <div className="rounded-2xl border border-[#E5E2EE] bg-[#FCFBF9] p-6">
                <p className="text-xs font-semibold text-[#9C4A1A]">Real-Life Analogy</p>
                <h3 className="mt-2 text-lg font-bold text-[#1C1B29]">
                  {PHOTOSYNTHESIS_REALLIFE.examples[1].scenarioTitle}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#525066]">
                  {PHOTOSYNTHESIS_REALLIFE.examples[1].howConceptWorks}
                </p>
                <p className="mt-4 pt-3 border-t border-[#ECEAF4] text-xs font-medium text-[#9C4A1A]">
                  Theory link: {PHOTOSYNTHESIS_REALLIFE.examples[1].theoryLink}
                </p>
              </div>

              <div className="rounded-2xl border border-[#E5E2EE] bg-[#F4F1FC] p-6">
                <div className="flex items-center gap-2 text-xs font-semibold text-[#3C2AB8]">
                  <RefreshCw className="h-4 w-4" aria-hidden="true" />
                  <span>Adaptive Re-teaching Example</span>
                </div>
                <h3 className="mt-2 text-lg font-bold text-[#1C1B29]">
                  When “water” is mistaken for the energy source
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#383454]">
                  Instead of repeating “sunlight provides energy,” CONCEPTORA explains why people confuse watering plants with fueling them—then switches to a solar-powered bakery analogy before re-assessing.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Accessibility-First Section */}
        <section className="mx-auto max-w-[1200px] px-6 py-16 lg:py-20">
          <div className="rounded-2xl border border-[#E5E2EE] bg-white p-8 lg:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-5">
              <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#5B45E0]">
                <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                <span>Accessibility-First Design</span>
              </div>
              <h2 className="mt-2 text-2xl sm:text-3xl font-bold tracking-tight text-[#1C1B29] text-balance">
                Built so cognitive barriers never lock learners out.
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-[#525066]">
                Designed with clear hierarchy, full keyboard navigation, readable contrast, and calm pacing for first-time digital learners.
              </p>
            </div>
            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="rounded-xl bg-[#FCFBF9] border border-[#ECEAF4] p-4">
                <Eye className="h-5 w-5 text-[#5B45E0]" aria-hidden="true" />
                <h3 className="mt-3 text-sm font-bold text-[#1C1B29]">WCAG AA Contrast</h3>
                <p className="mt-1 text-xs leading-relaxed text-[#525066]">
                  Warm-white surfaces paired with crisp dark ink and color + text state indicators.
                </p>
              </div>
              <div className="rounded-xl bg-[#FCFBF9] border border-[#ECEAF4] p-4">
                <Layers className="h-5 w-5 text-[#5B45E0]" aria-hidden="true" />
                <h3 className="mt-3 text-sm font-bold text-[#1C1B29]">Keyboard & Screen Readers</h3>
                <p className="mt-1 text-xs leading-relaxed text-[#525066]">
                  Semantic landmarks, visible focus outlines, explicit labels, and reduced-motion support.
                </p>
              </div>
              <div className="rounded-xl bg-[#FCFBF9] border border-[#ECEAF4] p-4">
                <MessageSquareText className="h-5 w-5 text-[#5B45E0]" aria-hidden="true" />
                <h3 className="mt-3 text-sm font-bold text-[#1C1B29]">Plain Language Ready</h3>
                <p className="mt-1 text-xs leading-relaxed text-[#525066]">
                  One-click simplification turns dense jargon into short, friendly sentences.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Final CTA */}
        <section className="mx-auto max-w-[1200px] px-6 pb-20">
          <div className="conceptora-soft-band rounded-2xl border border-[#E5E2EE] px-8 py-12 text-center">
            <h2 className="mx-auto max-w-2xl text-3xl font-bold tracking-tight text-[#1C1B29] text-balance">
              Ready to experience learning that adapts to you?
            </h2>
            <p className="mx-auto mt-3 max-w-xl text-sm sm:text-base text-[#525066]">
              Start with your own study topic, upload a PDF, or walk straight through the interactive Photosynthesis journey.
            </p>
            <div className="mt-7 flex flex-wrap justify-center gap-4">
              <button
                type="button"
                onClick={onStartLearning}
                className="inline-flex items-center gap-2 rounded-xl bg-[#5B45E0] px-6 py-3.5 text-sm font-semibold text-white hover:bg-[#4A35C8] transition-colors whitespace-nowrap"
              >
                Start Learning Now
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={onLaunchSampleDemo}
                className="inline-flex items-center gap-2 rounded-xl border border-[#DCD8EA] bg-white px-6 py-3.5 text-sm font-semibold text-[#1C1B29] hover:border-[#5B45E0] transition-colors whitespace-nowrap"
              >
                Try Sample Journey
              </button>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-[#ECEAF4] bg-white">
        <div className="mx-auto max-w-[1200px] px-6 py-12">
          <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4">
            <div className="space-y-2.5">
              <p className="text-base font-bold tracking-tight text-[#1C1B29]">CONCEPTORA</p>
              <p className="text-xs font-medium text-[#5B45E0]">One Concept. Multiple Ways to Understand.</p>
              <p className="text-xs leading-relaxed text-[#525066]">
                Adaptive learning platform turning tough ideas into stories, visuals, real-life analogies, and simple explanations.
              </p>
            </div>

            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-[#1C1B29]">Platform</h3>
              <ul className="mt-3 space-y-2 text-xs text-[#525066]">
                <li><a href="#learning-modes" className="hover:text-[#1C1B29] transition-colors">Learning Modes</a></li>
                <li><a href="#understanding-loop" className="hover:text-[#1C1B29] transition-colors">Understanding Loop</a></li>
                <li><a href="#how-it-works" className="hover:text-[#1C1B29] transition-colors">How It Works</a></li>
                <li><a href="#example-experience" className="hover:text-[#1C1B29] transition-colors">Sample Journey</a></li>
                <li>
                  <button type="button" onClick={() => onOpenAuth('login')} className="hover:text-[#1C1B29] transition-colors">
                    Account &amp; Guest Mode
                  </button>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-[#1C1B29]">Legal &amp; Trust</h3>
              <ul className="mt-3 space-y-2 text-xs text-[#525066]">
                <li>
                  <button type="button" onClick={() => setLegalModal('privacy')} className="hover:text-[#1C1B29] transition-colors">
                    Privacy Policy
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => setLegalModal('terms')} className="hover:text-[#1C1B29] transition-colors">
                    Terms of Use
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => setLegalModal('contact')} className="hover:text-[#1C1B29] transition-colors">
                    Support &amp; Feedback
                  </button>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-[#1C1B29]">Contact (Demo)</h3>
              <ul className="mt-3 space-y-2 text-xs text-[#525066]">
                <li>Email: hello@conceptora-demo.edu</li>
                <li>Phone: +1 (555) 014-8290 (Demo)</li>
                <li>Hours: Mon–Fri, 9:00 AM – 5:00 PM</li>
                <li className="text-[#6B6880]">Demo details for display only</li>
              </ul>
            </div>
          </div>

          <div className="mt-10 flex flex-col sm:flex-row items-center justify-between gap-3 border-t border-[#ECEAF4] pt-6 text-xs text-[#525066]">
            <p>© {new Date().getFullYear()} CONCEPTORA. All rights reserved.</p>
            <div className="flex flex-wrap items-center gap-4">
              <button type="button" onClick={() => setLegalModal('privacy')} className="hover:text-[#1C1B29] transition-colors">
                Privacy
              </button>
              <span aria-hidden="true">·</span>
              <button type="button" onClick={() => setLegalModal('terms')} className="hover:text-[#1C1B29] transition-colors">
                Terms
              </button>
              <span aria-hidden="true">·</span>
              <button type="button" onClick={() => setLegalModal('contact')} className="hover:text-[#1C1B29] transition-colors">
                Contact
              </button>
            </div>
          </div>
        </div>
      </footer>

      {legalModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#1C1B29]/35 backdrop-blur-[2px] p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="footer-modal-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) setLegalModal(null);
          }}
        >
          <div className="w-full max-w-lg rounded-2xl border border-[#DCD7EE] bg-white p-6 shadow-xl">
            <div className="flex items-start justify-between gap-3">
              <h2 id="footer-modal-title" className="text-lg font-bold text-[#1C1B29]">
                {legalModal === 'privacy'
                  ? 'Privacy Policy'
                  : legalModal === 'terms'
                    ? 'Terms of Use'
                    : 'Contact & Demo Details'}
              </h2>
              <button
                type="button"
                onClick={() => setLegalModal(null)}
                aria-label="Close dialog"
                className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#E5E2EE] text-[#525066] hover:text-[#1C1B29]"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            {legalModal === 'privacy' && (
              <div className="mt-4 space-y-3 text-sm leading-relaxed text-[#525066]">
                <p>
                  <strong className="text-[#1C1B29]">Local Browser Storage:</strong> Learning sessions, offline pinned lessons, Dynamic Learning DNA stats, and accessibility preferences are stored locally in your browser rather than an external cloud database.
                </p>
                <p>
                  <strong className="text-[#1C1B29]">AI &amp; PDF Processing:</strong> Submitted study text and selectable-text PDFs are processed on the server solely to extract sections and generate explanations, translations, or assessments. No personal learning data is sold or shared with advertisers.
                </p>
                <p>
                  <strong className="text-[#1C1B29]">Clearing Your Data:</strong> You can delete any saved session directly inside Learning History or clear your browser storage at any time.
                </p>
              </div>
            )}

            {legalModal === 'terms' && (
              <div className="mt-4 space-y-3 text-sm leading-relaxed text-[#525066]">
                <p>
                  <strong className="text-[#1C1B29]">Educational Purpose:</strong> CONCEPTORA is designed to support learning, comprehension, and revision through multiple explanation styles.
                </p>
                <p>
                  <strong className="text-[#1C1B29]">AI Content Note:</strong> AI-generated explanations, translations, and misconception notes are helpful study aids—not guaranteed academic or psychological diagnoses. Always verify critical exam or technical details against official coursework.
                </p>
                <p>
                  <strong className="text-[#1C1B29]">Offline Scope:</strong> Saved lessons and pre-loaded sample walkthroughs can be read offline, while generating new AI content requires an active internet connection.
                </p>
              </div>
            )}

            {legalModal === 'contact' && (
              <div className="mt-4 space-y-3 text-sm leading-relaxed text-[#525066]">
                <p>These are placeholder demo contact details shown for preview purposes:</p>
                <dl className="rounded-xl border border-[#ECEAF4] bg-[#FAF9FC] p-4 space-y-2 text-xs">
                  <div className="flex justify-between gap-4">
                    <dt className="font-semibold text-[#1C1B29]">General Email</dt>
                    <dd>hello@conceptora-demo.edu</dd>
                  </div>
                  <div className="flex justify-between gap-4">
                    <dt className="font-semibold text-[#1C1B29]">Support Phone</dt>
                    <dd>+1 (555) 014-8290</dd>
                  </div>
                  <div className="flex justify-between gap-4">
                    <dt className="font-semibold text-[#1C1B29]">Office Hours</dt>
                    <dd>Mon–Fri, 9:00 AM – 5:00 PM</dd>
                  </div>
                  <div className="flex justify-between gap-4">
                    <dt className="font-semibold text-[#1C1B29]">Address</dt>
                    <dd>240 Learning Way, Suite 3B (Demo)</dd>
                  </div>
                </dl>
              </div>
            )}

            <div className="mt-6 flex justify-end">
              <button
                type="button"
                onClick={() => setLegalModal(null)}
                className="min-h-[40px] rounded-full bg-[#5B45E0] px-5 py-2 text-xs font-semibold text-white hover:bg-[#4A35C8]"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
