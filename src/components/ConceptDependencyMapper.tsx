import React, { useMemo, useState } from 'react';
import { GitBranch, CheckCircle2, AlertCircle, Loader2, ChevronDown, ChevronUp, ArrowRight } from 'lucide-react';
import { MermaidDiagram } from './MermaidDiagram';
import type { ConceptDependencyMap, PrerequisiteNode } from '../types/learning';

interface ConceptDependencyMapperProps {
  conceptTitle: string;
  dependencyMap?: ConceptDependencyMap;
  diagnosticResults?: Record<string, { selected: string; isCorrect: boolean }>;
  isLoading: boolean;
  error: string | null;
  isOnline: boolean;
  isSampleDemo: boolean;
  onGenerateMap: () => void;
  onRecordDiagnostic: (questionId: string, selected: string, isCorrect: boolean) => void;
  onExplorePrerequisite?: (prereqTitle: string) => void;
}

export const ConceptDependencyMapper: React.FC<ConceptDependencyMapperProps> = ({
  conceptTitle,
  dependencyMap,
  diagnosticResults = {},
  isLoading,
  error,
  isOnline,
  isSampleDemo,
  onGenerateMap,
  onRecordDiagnostic,
  onExplorePrerequisite,
}) => {
  const [isExpanded, setIsExpanded] = useState<boolean>(Boolean(dependencyMap));
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(
    dependencyMap?.prerequisites[0]?.id || null
  );
  const [showDiagnostics, setShowDiagnostics] = useState(false);

  const selectedNode: PrerequisiteNode | undefined = useMemo(() => {
    if (!dependencyMap) return undefined;
    return (
      dependencyMap.prerequisites.find((n) => n.id === selectedNodeId) ||
      dependencyMap.prerequisites[0]
    );
  }, [dependencyMap, selectedNodeId]);

  const answeredCount = dependencyMap
    ? dependencyMap.diagnosticQuestions.filter((q) => Boolean(diagnosticResults[q.id])).length
    : 0;
  const gapQuestions = dependencyMap
    ? dependencyMap.diagnosticQuestions.filter((q) => diagnosticResults[q.id] && !diagnosticResults[q.id].isCorrect)
    : [];

  return (
    <section
      className="rounded-2xl border border-[#E5E2EE] bg-white p-6"
      aria-labelledby="dependency-mapper-heading"
    >
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0 max-w-2xl">
          <div className="flex items-center gap-2 text-xs font-medium text-[#5B45E0]">
            <GitBranch className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Concept Dependency Mapper</span>
            {dependencyMap && (
              <span className="text-[#525066] font-normal tabular-nums">
                · {dependencyMap.prerequisites.length} prerequisites
                {answeredCount > 0 ? ` · ${gapQuestions.length} possible gap${gapQuestions.length === 1 ? '' : 's'}` : ''}
              </span>
            )}
          </div>
          <h2 id="dependency-mapper-heading" className="mt-1.5 text-xl font-semibold text-[#1C1B29]">
            Check what helps before diving into {conceptTitle}
          </h2>
          <p className="mt-1 text-sm text-[#525066]">
            {dependencyMap
              ? dependencyMap.summary
              : 'Map the foundational ideas this topic builds on and run a quick 3-question check to spot possible gaps.'}
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {!dependencyMap ? (
            <button
              type="button"
              onClick={() => {
                setIsExpanded(true);
                onGenerateMap();
              }}
              disabled={isLoading || (!isOnline && !isSampleDemo)}
              className="inline-flex min-h-[42px] items-center gap-2 rounded-full bg-[#5B45E0] px-5 py-2 text-sm font-semibold text-white transition hover:bg-[#4A35C8] disabled:opacity-50 whitespace-nowrap shrink-0"
            >
              {isLoading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  Mapping...
                </>
              ) : (
                'Map Prerequisites'
              )}
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setIsExpanded((prev) => !prev)}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-[#DCD7EE] bg-white px-4 py-1.5 text-xs font-semibold text-[#1C1B29] transition hover:border-[#8B7AE8] whitespace-nowrap shrink-0"
              aria-expanded={isExpanded}
            >
              {isExpanded ? (
                <>
                  Hide map <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
                </>
              ) : (
                <>
                  Explore map <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
                </>
              )}
            </button>
          )}
        </div>
      </div>

      {!isOnline && !dependencyMap && !isSampleDemo && (
        <p className="mt-3 text-xs text-[#6B4A16] bg-[#FDF6E8] rounded-lg px-3 py-2" role="status">
          You are offline. Mapping new prerequisites requires an internet connection.
        </p>
      )}

      {error && (
        <p className="mt-3 text-sm text-[#8F2A2A] bg-[#FDF2F2] rounded-lg px-4 py-3" role="alert">
          {error}
        </p>
      )}

      {isLoading && !dependencyMap && (
        <div className="mt-5 flex items-center gap-3 rounded-xl bg-[#FAF9FC] px-4 py-6 text-sm text-[#525066]" role="status">
          <Loader2 className="h-4 w-4 animate-spin text-[#5B45E0]" aria-hidden="true" />
          Identifying foundational prerequisites and diagnostic questions for {conceptTitle}...
        </div>
      )}

      {dependencyMap && isExpanded && (
        <div className="mt-6 space-y-6 border-t border-[#E5E2EE] pt-6">
          {/* Interactive Prerequisite Graph */}
          <MermaidDiagram
            code={dependencyMap.mermaidCode}
            caption={`Prerequisite pathway leading to ${dependencyMap.targetConcept}`}
            fallbackSteps={dependencyMap.prerequisites.map((p, idx) => ({
              stepNumber: idx + 1,
              label: p.title,
              visualCue: p.importance,
            }))}
          />

          {/* Clickable prerequisite explorer */}
          <div className="grid gap-5 lg:grid-cols-[280px_1fr]">
            <div className="space-y-2" role="tablist" aria-label="Prerequisite concepts">
              <p className="text-xs font-semibold text-[#525066] mb-2">Select a prerequisite to inspect</p>
              {dependencyMap.prerequisites.map((node) => {
                const isSelected = selectedNode?.id === node.id;
                const linkedDiag = dependencyMap.diagnosticQuestions.find((q) => q.prerequisiteId === node.id);
                const result = linkedDiag ? diagnosticResults[linkedDiag.id] : undefined;
                return (
                  <button
                    key={node.id}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    onClick={() => setSelectedNodeId(node.id)}
                    className={`w-full rounded-xl border px-4 py-3 text-left transition ${
                      isSelected
                        ? 'border-[#5B45E0] bg-[#F4F1FC]'
                        : 'border-[#E5E2EE] bg-white hover:border-[#8B7AE8]'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <p className="text-sm font-semibold text-[#1C1B29]">{node.title}</p>
                      {result ? (
                        result.isCorrect ? (
                          <CheckCircle2 className="h-4 w-4 shrink-0 text-[#1F7A4D]" aria-label="Ready" />
                        ) : (
                          <AlertCircle className="h-4 w-4 shrink-0 text-[#9B5B13]" aria-label="Needs refresher" />
                        )
                      ) : null}
                    </div>
                    <p className="mt-0.5 text-xs text-[#525066]">{node.importance}</p>
                  </button>
                );
              })}
            </div>

            {selectedNode && (
              <div className="rounded-xl border border-[#E5E2EE] bg-[#FAF9FC] p-5" role="tabpanel">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <h3 className="text-lg font-semibold text-[#1C1B29]">{selectedNode.title}</h3>
                  <span className="text-xs font-medium text-[#5B45E0]">{selectedNode.importance} foundation</span>
                </div>
                <p className="mt-2.5 text-sm leading-relaxed text-[#1C1B29]">{selectedNode.primerSummary}</p>

                <dl className="mt-4 grid gap-4 sm:grid-cols-2 border-t border-[#E5E2EE] pt-4 text-sm">
                  <div>
                    <dt className="text-xs font-semibold text-[#525066]">Why it matters here</dt>
                    <dd className="mt-1 text-[#1C1B29] leading-relaxed">{selectedNode.whyItMatters}</dd>
                  </div>
                  <div>
                    <dt className="text-xs font-semibold text-[#525066]">Quick example</dt>
                    <dd className="mt-1 text-[#1C1B29] leading-relaxed">{selectedNode.quickExample}</dd>
                  </div>
                </dl>

                {onExplorePrerequisite && (
                  <div className="mt-4 pt-3 border-t border-[#E5E2EE]">
                    <button
                      type="button"
                      onClick={() => onExplorePrerequisite(selectedNode.title)}
                      disabled={!isOnline}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#5B45E0] hover:underline disabled:opacity-50"
                    >
                      Start a full lesson on {selectedNode.title}
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Prerequisite Diagnostic Check */}
          <div className="border-t border-[#E5E2EE] pt-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="text-base font-semibold text-[#1C1B29]">
                  Quick Readiness Check ({answeredCount}/{dependencyMap.diagnosticQuestions.length} answered)
                </h3>
                <p className="text-xs text-[#525066]">
                  Optional short questions to surface possible prerequisite gaps before your main lesson.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowDiagnostics((prev) => !prev)}
                className="inline-flex min-h-[38px] items-center rounded-full border border-[#DCD7EE] bg-white px-4 py-1.5 text-xs font-semibold text-[#5B45E0] transition hover:bg-[#F4F1FC] whitespace-nowrap shrink-0"
                aria-expanded={showDiagnostics}
              >
                {showDiagnostics ? 'Hide questions' : answeredCount > 0 ? 'Review answers' : 'Check readiness'}
              </button>
            </div>

            {showDiagnostics && (
              <div className="mt-4 space-y-4">
                {dependencyMap.diagnosticQuestions.map((q, idx) => {
                  const res = diagnosticResults[q.id];
                  return (
                    <div key={q.id} className="rounded-xl border border-[#E5E2EE] bg-white p-4">
                      <p className="text-xs font-medium text-[#525066] tabular-nums">
                        Question {idx + 1} · {q.prerequisiteTitle}
                      </p>
                      <p className="mt-1 text-sm font-medium text-[#1C1B29]">{q.prompt}</p>
                      <div className="mt-3 grid gap-2 sm:grid-cols-2">
                        {q.options.map((opt) => {
                          const picked = res?.selected === opt;
                          const isCorrectOption = opt === q.correctAnswer;
                          let style = 'border-[#E5E2EE] bg-[#FAF9FC] text-[#1C1B29] hover:border-[#8B7AE8]';
                          if (res) {
                            if (picked && res.isCorrect) {
                              style = 'border-[#1F7A4D] bg-[#EEF8F2] text-[#145334] font-medium';
                            } else if (picked && !res.isCorrect) {
                              style = 'border-[#C27824] bg-[#FDF6E8] text-[#6B420F] font-medium';
                            } else if (isCorrectOption && !res.isCorrect) {
                              style = 'border-[#1F7A4D]/60 bg-[#F4FBF6] text-[#145334]';
                            }
                          }
                          return (
                            <button
                              key={opt}
                              type="button"
                              onClick={() => onRecordDiagnostic(q.id, opt, opt === q.correctAnswer)}
                              className={`min-h-[42px] rounded-xl border px-3.5 py-2 text-left text-xs transition ${style}`}
                            >
                              {opt}
                            </button>
                          );
                        })}
                      </div>
                      {res && (
                        <p
                          className={`mt-3 rounded-lg px-3 py-2 text-xs leading-relaxed ${
                            res.isCorrect
                              ? 'bg-[#EEF8F2] text-[#145334]'
                              : 'bg-[#FDF6E8] text-[#5E3E0B]'
                          }`}
                          role="status"
                        >
                          <strong>{res.isCorrect ? 'Looks solid.' : 'Possible gap spotted:'}</strong>{' '}
                          {q.quickRefresher}
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}
    </section>
  );
};
