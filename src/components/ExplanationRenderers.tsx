import React, { useState } from 'react';
import { BookOpen, Compass, Eye, HelpCircle, Languages, MessageSquareText } from 'lucide-react';
import { ListenAndLearnPlayer } from './ListenAndLearnPlayer';
import { MermaidDiagram } from './MermaidDiagram';
import type {
  RealLifeExplanation,
  SimpleLanguageExplanation,
  StoryExplanation,
  TranslatedExplanation,
  VisualExplanation,
} from '../types/learning';

export const StoryModeView: React.FC<{ data: StoryExplanation }> = ({ data }) => {
  const [showHint, setShowHint] = useState(false);
  const [showAnswer, setShowAnswer] = useState(false);

  const audioText = [
    data.title,
    data.setting,
    ...data.chapters.map((c) => `${c.heading}. ${c.narrative} ${c.conceptConnection}`),
    `Key takeaway: ${data.shortTakeaway}`,
  ].join(' ');

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-[#E5E2EE] bg-[#F8F6FE] p-6">
        <div className="flex items-center gap-2 text-xs font-semibold text-[#5B45E0]">
          <BookOpen className="h-4 w-4" aria-hidden="true" />
          <span>Story Mode · Narrative Explanation</span>
        </div>
        <h3 className="mt-2 font-editorial text-2xl font-semibold text-[#1C1B29]">{data.title}</h3>
        <p className="mt-2 text-sm leading-relaxed text-[#434059]">{data.setting}</p>
      </div>

      <ListenAndLearnPlayer text={audioText} title={data.title} language="en" />

      {/* Cast & Concept Parallels */}
      <div>
        <h4 className="text-sm font-bold text-[#1C1B29]">Story Characters & What They Represent</h4>
        <div className="mt-3 grid grid-cols-1 md:grid-cols-3 gap-4">
          {data.characters.map((char) => (
            <div key={char.name} className="rounded-xl border border-[#E5E2EE] bg-white p-4">
              <p className="text-sm font-bold text-[#1C1B29]">{char.name}</p>
              <p className="mt-1 text-xs text-[#525066]">{char.roleInStory}</p>
              <p className="mt-3 pt-2.5 border-t border-[#ECEAF4] text-xs font-medium text-[#5B45E0]">
                Represents: {char.conceptParallel}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Story Chapters */}
      <div className="divide-y divide-[#ECEAF4] rounded-2xl border border-[#E5E2EE] bg-white px-6">
        {data.chapters.map((chapter) => (
          <article key={chapter.heading} className="py-5">
            <h4 className="text-base font-bold text-[#1C1B29]">{chapter.heading}</h4>
            <p className="mt-2 text-sm sm:text-base leading-relaxed text-[#2D2B3D]">{chapter.narrative}</p>
            <p className="mt-3 text-xs font-medium text-[#3C2AB8] bg-[#F4F1FC] rounded-lg px-3.5 py-2.5">
              Concept Connection: {chapter.conceptConnection}
            </p>
          </article>
        ))}
      </div>

      {/* Takeaway + Interactive Check */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-5 rounded-2xl border border-[#E5E2EE] bg-[#FCFBF9] p-5">
          <p className="text-xs font-semibold text-[#5B45E0]">Story Takeaway</p>
          <p className="mt-2 text-sm font-medium leading-relaxed text-[#1C1B29]">{data.shortTakeaway}</p>
        </div>

        <div className="lg:col-span-7 rounded-2xl border border-[#E5E2EE] bg-white p-5">
          <div className="flex items-center gap-2 text-xs font-semibold text-[#525066]">
            <HelpCircle className="h-4 w-4 text-[#5B45E0]" aria-hidden="true" />
            <span>Quick Story Reflection</span>
          </div>
          <p className="mt-2 text-sm font-semibold text-[#1C1B29]">{data.comprehensionQuestion.question}</p>
          <div className="mt-3 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setShowHint((v) => !v)}
              className="rounded-lg border border-[#DCD8EA] bg-[#FCFBF9] px-3 py-1.5 text-xs font-semibold text-[#1C1B29] hover:border-[#5B45E0]"
            >
              {showHint ? 'Hide Hint' : 'Show Hint'}
            </button>
            <button
              type="button"
              onClick={() => setShowAnswer((v) => !v)}
              className="rounded-lg bg-[#F4F1FC] px-3 py-1.5 text-xs font-semibold text-[#3C2AB8] hover:bg-[#EAE4FA]"
            >
              {showAnswer ? 'Hide Answer' : 'Reveal Explanation'}
            </button>
          </div>
          {showHint && (
            <p className="mt-3 text-xs text-[#525066]">Hint: {data.comprehensionQuestion.hint}</p>
          )}
          {showAnswer && (
            <p className="mt-3 rounded-lg bg-[#EFF8F3] px-3.5 py-2.5 text-xs leading-relaxed text-[#1D6B45]">
              {data.comprehensionQuestion.answerExplanation}
            </p>
          )}
        </div>
      </div>
    </div>
  );
};

export const VisualModeView: React.FC<{ data: VisualExplanation }> = ({ data }) => {
  const audioText = [
    data.title,
    data.diagramCaption,
    ...data.steps.map((s) => `Step ${s.stepNumber}: ${s.label}. ${s.explanation}`),
    data.plainLanguageWalkthrough,
  ].join(' ');

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-[#E5E2EE] bg-[#EEF5FF] p-6">
        <div className="flex items-center gap-2 text-xs font-semibold text-[#1E4F9C]">
          <Eye className="h-4 w-4" aria-hidden="true" />
          <span>Visual Mode · Concept Diagram & Step Breakdown</span>
        </div>
        <h3 className="mt-2 text-2xl font-bold text-[#1C1B29]">{data.title}</h3>
        <p className="mt-1.5 text-sm text-[#394A66]">{data.diagramCaption}</p>
      </div>

      <ListenAndLearnPlayer text={audioText} title={data.title} language="en" />

      {/* Rendered Mermaid Diagram */}
      <MermaidDiagram
        code={data.mermaidCode}
        caption={data.diagramCaption}
        fallbackSteps={data.steps}
      />

      {/* Step-by-Step Breakdown */}
      <div>
        <h4 className="text-sm font-bold text-[#1C1B29]">Step-by-Step Visual Breakdown</h4>
        <div className="mt-3 grid grid-cols-1 md:grid-cols-2 gap-4">
          {data.steps.map((step) => (
            <div key={step.stepNumber} className="rounded-xl border border-[#E5E2EE] bg-white p-5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold text-[#1E4F9C] tabular-nums">
                  Step {step.stepNumber}
                </span>
                <span className="text-xs text-[#525066]">{step.visualCue}</span>
              </div>
              <h5 className="mt-1.5 text-base font-bold text-[#1C1B29]">{step.label}</h5>
              <p className="mt-1.5 text-sm leading-relaxed text-[#525066]">{step.explanation}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Visual Summary & Plain-Language Walkthrough */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-5 rounded-2xl border border-[#E5E2EE] bg-[#FCFBF9] p-5">
          <p className="text-xs font-semibold text-[#1E4F9C]">Visual Summary</p>
          <p className="mt-2 font-mono-data text-sm leading-relaxed text-[#1C1B29]">{data.visualSummary}</p>
        </div>
        <div className="lg:col-span-7 rounded-2xl border border-[#E5E2EE] bg-white p-5">
          <p className="text-xs font-semibold text-[#1E4F9C]">Diagram Explained in Simple Language</p>
          <p className="mt-2 text-sm leading-relaxed text-[#2D2B3D]">{data.plainLanguageWalkthrough}</p>
        </div>
      </div>
    </div>
  );
};

export const RealLifeModeView: React.FC<{ data: RealLifeExplanation }> = ({ data }) => {
  const [showClue, setShowClue] = useState(false);
  const [showSample, setShowSample] = useState(false);

  const audioText = [
    data.title,
    data.introHook,
    ...data.examples.map(
      (ex) => `${ex.scenarioTitle}. ${ex.everydayContext} ${ex.howConceptWorks} Connection: ${ex.theoryLink}`
    ),
  ].join(' ');

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-[#E5E2EE] bg-[#FDF4EE] p-6">
        <div className="flex items-center gap-2 text-xs font-semibold text-[#9C4A1A]">
          <Compass className="h-4 w-4" aria-hidden="true" />
          <span>Real-Life Mode · Everyday Situations</span>
        </div>
        <h3 className="mt-2 text-2xl font-bold text-[#1C1B29]">{data.title}</h3>
        <p className="mt-1.5 text-sm leading-relaxed text-[#5A4235]">{data.introHook}</p>
      </div>

      <ListenAndLearnPlayer text={audioText} title={data.title} language="en" />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {data.examples.map((ex, idx) => (
          <article key={ex.scenarioTitle} className="rounded-2xl border border-[#E5E2EE] bg-white p-6 flex flex-col justify-between gap-4">
            <div>
              <p className="text-xs font-semibold text-[#9C4A1A]">Example 0{idx + 1}</p>
              <h4 className="mt-1 text-lg font-bold text-[#1C1B29]">{ex.scenarioTitle}</h4>
              <p className="mt-2 text-sm leading-relaxed text-[#525066]">{ex.everydayContext}</p>
              <div className="mt-4 pt-4 border-t border-[#ECEAF4]">
                <p className="text-xs font-semibold text-[#1C1B29]">How It Works Here</p>
                <p className="mt-1 text-sm leading-relaxed text-[#2D2B3D]">{ex.howConceptWorks}</p>
              </div>
            </div>
            <p className="rounded-xl bg-[#FDF4EE] px-4 py-3 text-xs leading-relaxed font-medium text-[#7A3812]">
              Connection to Theory: {ex.theoryLink}
            </p>
          </article>
        ))}
      </div>

      {/* Application Question */}
      <div className="rounded-2xl border border-[#E5E2EE] bg-white p-6">
        <p className="text-xs font-semibold text-[#9C4A1A]">Apply It Yourself</p>
        <p className="mt-1.5 text-base font-bold text-[#1C1B29]">{data.applicationQuestion.prompt}</p>
        <div className="mt-3 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setShowClue((v) => !v)}
            className="rounded-lg border border-[#DCD8EA] bg-[#FCFBF9] px-3 py-1.5 text-xs font-semibold text-[#1C1B29] hover:border-[#9C4A1A]"
          >
            {showClue ? 'Hide Clue' : 'Need a Clue?'}
          </button>
          <button
            type="button"
            onClick={() => setShowSample((v) => !v)}
            className="rounded-lg bg-[#FDF4EE] px-3 py-1.5 text-xs font-semibold text-[#9C4A1A] hover:bg-[#F9E8DC]"
          >
            {showSample ? 'Hide Sample Answer' : 'See Sample Answer'}
          </button>
        </div>
        {showClue && (
          <p className="mt-3 text-xs text-[#525066]">Clue: {data.applicationQuestion.guidingClue}</p>
        )}
        {showSample && (
          <p className="mt-3 rounded-lg bg-[#EFF8F3] px-4 py-3 text-xs leading-relaxed text-[#1D6B45]">
            {data.applicationQuestion.sampleAnswer}
          </p>
        )}
      </div>
    </div>
  );
};

export const SimpleModeView: React.FC<{ data: SimpleLanguageExplanation }> = ({ data }) => {
  const audioText = [
    data.title,
    data.coreIdeaInOneSentence,
    ...data.shortSentences,
    `Simple example: ${data.simpleExample}`,
    `Quick summary: ${data.quickSummary}`,
  ].join(' ');

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-[#E5E2EE] bg-[#EFF8F3] p-6">
        <div className="flex items-center gap-2 text-xs font-semibold text-[#1D6B45]">
          <MessageSquareText className="h-4 w-4" aria-hidden="true" />
          <span>Simple Language Mode · Plain Vocabulary & Short Sentences</span>
        </div>
        <h3 className="mt-2 text-2xl font-bold text-[#1C1B29]">{data.title}</h3>
        <p className="mt-2 text-base font-semibold text-[#154F33]">“{data.coreIdeaInOneSentence}”</p>
      </div>

      <ListenAndLearnPlayer text={audioText} title={data.title} language="en" />

      {/* Short Clear Sentences */}
      <div className="rounded-2xl border border-[#E5E2EE] bg-white p-6">
        <h4 className="text-sm font-bold text-[#1C1B29]">Step-by-Step in Short Sentences</h4>
        <ol className="mt-4 space-y-3">
          {data.shortSentences.map((sentence, idx) => (
            <li key={idx} className="flex items-start gap-3 text-sm sm:text-base leading-relaxed text-[#1C1B29]">
              <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#EFF8F3] text-xs font-bold text-[#1D6B45] tabular-nums">
                {idx + 1}
              </span>
              <span>{sentence}</span>
            </li>
          ))}
        </ol>
      </div>

      {/* Term Glossary + Example + Summary */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-6 rounded-2xl border border-[#E5E2EE] bg-white p-5">
          <h4 className="text-sm font-bold text-[#1C1B29]">Tricky Words Made Simple</h4>
          <dl className="mt-3 divide-y divide-[#ECEAF4]">
            {data.termGlossary.map((item) => (
              <div key={item.word} className="py-2.5">
                <dt className="text-sm font-semibold text-[#1C1B29]">{item.word}</dt>
                <dd className="mt-0.5 text-xs leading-relaxed text-[#525066]">{item.everydayMeaning}</dd>
              </div>
            ))}
          </dl>
        </div>

        <div className="lg:col-span-6 space-y-5">
          <div className="rounded-2xl border border-[#E5E2EE] bg-white p-5">
            <p className="text-xs font-semibold text-[#1D6B45]">Simple Example</p>
            <p className="mt-2 text-sm leading-relaxed text-[#2D2B3D]">{data.simpleExample}</p>
          </div>
          <div className="rounded-2xl border border-[#DCEEE4] bg-[#EFF8F3] p-5">
            <p className="text-xs font-semibold text-[#1D6B45]">Quick Summary</p>
            <p className="mt-2 text-sm font-semibold text-[#1C1B29]">{data.quickSummary}</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export const HindiBridgeExplanationView: React.FC<{
  data: TranslatedExplanation;
  onSwitchBackToEnglish: () => void;
}> = ({ data, onSwitchBackToEnglish }) => {
  const audioText = [
    data.translatedTitle,
    data.coreSummary,
    ...data.sections.map((s) => `${s.heading}. ${s.body}`),
    data.takeaway,
  ].join(' ');

  return (
    <div className="space-y-6 lang-hi" lang="hi">
      <div className="rounded-2xl border border-[#DCD7EE] bg-[#F4F1FC] p-6">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-semibold text-[#5B45E0]">
          <span className="flex items-center gap-2">
            <Languages className="h-4 w-4" aria-hidden="true" />
            Language Bridge · हिन्दी (Technical terms preserved)
          </span>
          <button
            type="button"
            onClick={onSwitchBackToEnglish}
            className="underline hover:text-[#2D2266] whitespace-nowrap shrink-0"
          >
            View Original English
          </button>
        </div>
        <h3 className="mt-2 text-2xl font-bold text-[#1C1B29]">{data.translatedTitle}</h3>
        <p className="mt-2 text-sm sm:text-base leading-relaxed text-[#2D2266]">{data.coreSummary}</p>
      </div>

      <ListenAndLearnPlayer text={audioText} title={data.translatedTitle} language="hi" />

      <div className="divide-y divide-[#ECEAF4] rounded-2xl border border-[#E5E2EE] bg-white px-6">
        {data.sections.map((section) => (
          <article key={section.heading} className="py-5">
            <h4 className="text-base font-bold text-[#1C1B29]">{section.heading}</h4>
            <p className="mt-2 whitespace-pre-line text-sm sm:text-base leading-relaxed text-[#2D2B3D]">
              {section.body}
            </p>
            {section.keyNote && (
              <p className="mt-3 rounded-lg bg-[#F4F1FC] px-3.5 py-2.5 text-xs font-medium text-[#3C2AB8]">
                {section.keyNote}
              </p>
            )}
          </article>
        ))}
      </div>

      {/* Preserved Technical Terms Bilingual Glossary */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-7 rounded-2xl border border-[#E5E2EE] bg-white p-5">
          <h4 className="text-sm font-bold text-[#1C1B29]">
            Preserved Technical Terms · मुख्य तकनीकी शब्द
          </h4>
          <dl className="mt-3 divide-y divide-[#ECEAF4]">
            {data.preservedTerms.map((term) => (
              <div key={term.englishTerm} className="py-3">
                <dt className="flex flex-wrap items-baseline gap-2 text-sm">
                  <span className="font-semibold text-[#5B45E0]">{term.englishTerm}</span>
                  <span aria-hidden="true" className="text-[#9E9BB0]">·</span>
                  <span className="font-semibold text-[#1C1B29]">{term.hindiEquivalent}</span>
                </dt>
                <dd className="mt-1 text-xs leading-relaxed text-[#525066]">{term.meaningInContext}</dd>
              </div>
            ))}
          </dl>
        </div>

        <div className="lg:col-span-5 space-y-4">
          <div className="rounded-2xl border border-[#DCEEE4] bg-[#EFF8F3] p-5">
            <p className="text-xs font-semibold text-[#1D6B45]">मुख्य निष्कर्ष · Key Takeaway</p>
            <p className="mt-2 text-sm font-medium leading-relaxed text-[#154F33]">{data.takeaway}</p>
          </div>
          <p className="rounded-xl border border-[#E5E2EE] bg-[#FAF9FC] px-4 py-3 text-xs leading-relaxed text-[#525066]">
            <strong className="text-[#1C1B29]">Consistency check:</strong> {data.consistencyNote}
          </p>
        </div>
      </div>
    </div>
  );
};
