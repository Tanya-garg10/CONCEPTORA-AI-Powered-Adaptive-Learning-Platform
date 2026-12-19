import React, { useEffect, useId, useState } from 'react';
import mermaid from 'mermaid';
import { ArrowRight } from 'lucide-react';

interface MermaidDiagramProps {
  code: string;
  caption?: string;
  fallbackSteps?: { stepNumber: number; label: string; visualCue: string }[];
}

let mermaidInitialized = false;

function normalizeMermaidLabels(raw: string): string {
  return raw
    .replace(/^```mermaid\s*/i, '')
    .replace(/^```\s*/i, '')
    .replace(/```$/i, '')
    .replace(/\r\n/g, '\n')
    // Only normalize alphanumeric node IDs followed by unquoted square-bracket labels
    .replace(/\b([A-Za-z][A-Za-z0-9_]*)\[([^\]"]+)\]/g, (_match, nodeId: string, inner: string) => {
      const safe = inner.replace(/"/g, "'").replace(/[<>]/g, '').trim();
      return `${nodeId}["${safe}"]`;
    })
    .trim();
}

export const MermaidDiagram: React.FC<MermaidDiagramProps> = ({ code, caption, fallbackSteps }) => {
  const reactId = useId().replace(/:/g, '_');
  const [svgMarkup, setSvgMarkup] = useState<string>('');
  const [renderFailed, setRenderFailed] = useState(false);

  useEffect(() => {
    let active = true;
    const renderId = `conceptora_diagram_${reactId}_${Date.now()}`;

    async function renderChart() {
      setRenderFailed(false);
      setSvgMarkup('');
      if (!code || !code.trim()) {
        setRenderFailed(true);
        return;
      }

      if (!mermaidInitialized) {
        mermaid.initialize({
          startOnLoad: false,
          securityLevel: 'strict',
          theme: 'base',
          themeVariables: {
            primaryColor: '#F4F1FC',
            primaryTextColor: '#1C1B29',
            primaryBorderColor: '#8B7AE8',
            lineColor: '#5B45E0',
            secondaryColor: '#EEF5FF',
            tertiaryColor: '#FDF4EE',
            fontFamily: 'Plus Jakarta Sans, sans-serif',
            fontSize: '14px',
          },
          flowchart: {
            curve: 'basis',
            padding: 16,
          },
        });
        mermaidInitialized = true;
      }

      try {
        const cleaned = normalizeMermaidLabels(code);
        const { svg } = await mermaid.render(renderId, cleaned);
        if (active) {
          setSvgMarkup(svg);
        }
      } catch {
        // Mermaid v13 may inject an orphan error node into document.body on syntax errors
        const orphan = document.getElementById(`d${renderId}`) || document.getElementById(renderId);
        orphan?.remove();
        if (active) {
          setRenderFailed(true);
        }
      }
    }

    renderChart();
    return () => {
      active = false;
    };
  }, [code, reactId]);

  if (renderFailed) {
    return (
      <figure className="rounded-2xl border border-[#E5E2EE] bg-white p-6">
        <div className="flex flex-wrap items-center justify-center gap-3 py-4">
          {(fallbackSteps || []).map((step, index) => (
            <React.Fragment key={step.stepNumber}>
              <div className="min-w-[160px] max-w-[220px] rounded-xl border border-[#DCD7EE] bg-[#F8F6FE] p-4 text-left">
                <p className="text-xs font-medium text-[#5B45E0] tabular-nums">Step {step.stepNumber}</p>
                <p className="mt-1 text-sm font-semibold text-[#1C1B29]">{step.label}</p>
                <p className="mt-1 text-xs text-[#525066]">{step.visualCue}</p>
              </div>
              {index < (fallbackSteps?.length || 0) - 1 && (
                <ArrowRight className="h-4 w-4 shrink-0 text-[#5B45E0]" aria-hidden="true" />
              )}
            </React.Fragment>
          ))}
        </div>
        {caption && <figcaption className="mt-3 text-center text-xs text-[#525066]">{caption}</figcaption>}
      </figure>
    );
  }

  return (
    <figure className="rounded-2xl border border-[#E5E2EE] bg-white p-5 overflow-x-auto">
      {svgMarkup ? (
        <div
          className="flex justify-center [&>svg]:max-w-full [&>svg]:h-auto"
          role="img"
          aria-label={caption || 'Concept structure diagram'}
          dangerouslySetInnerHTML={{ __html: svgMarkup }}
        />
      ) : (
        <div className="py-10 text-center text-xs text-[#525066]" role="status">
          Rendering diagram...
        </div>
      )}
      {caption && <figcaption className="mt-4 text-center text-xs text-[#525066]">{caption}</figcaption>}
    </figure>
  );
};
