import React, { useEffect, useRef } from 'react';
import { Eye, Contrast, Gauge, RotateCcw, X, Download } from 'lucide-react';
import { useAccessibility } from '../services/accessibilityContext';
import { usePWAInstall } from '../hooks/usePWAInstall';
import type { AccessibilitySettings } from '../types/learning';

interface AccessibilityControlsProps {
  isOpen: boolean;
  onClose: () => void;
}

const FONT_SIZES: { id: AccessibilitySettings['fontSize']; label: string; sample: string }[] = [
  { id: 'standard', label: 'Standard', sample: '100%' },
  { id: 'large', label: 'Large', sample: '112%' },
  { id: 'xlarge', label: 'Extra Large', sample: '125%' },
];

export const AccessibilityControls: React.FC<AccessibilityControlsProps> = ({ isOpen, onClose }) => {
  const { settings, updateSettings, resetSettings } = useAccessibility();
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!isOpen) return;
    const prevFocused = document.activeElement as HTMLElement | null;
    closeButtonRef.current?.focus();
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => {
      window.removeEventListener('keydown', handleKey);
      prevFocused?.focus?.();
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-end bg-[#1C1B29]/30 backdrop-blur-[2px] p-3 sm:p-5"
      role="dialog"
      aria-modal="true"
      aria-labelledby="a11y-dialog-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-sm rounded-2xl border border-[#DCD7EE] bg-white p-6 shadow-xl">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 id="a11y-dialog-title" className="text-lg font-semibold text-[#1C1B29]">
              Accessibility Controls
            </h2>
            <p className="mt-1 text-xs text-[#525066]">
              Preferences save automatically in this browser.
            </p>
          </div>
          <button
            ref={closeButtonRef}
            type="button"
            onClick={onClose}
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#E5E2EE] text-[#525066] transition hover:text-[#1C1B29]"
            aria-label="Close accessibility controls"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="mt-6 space-y-6">
          {/* Font size */}
          <fieldset>
            <legend className="flex items-center gap-2 text-sm font-semibold text-[#1C1B29]">
              <Eye className="h-4 w-4 text-[#5B45E0]" aria-hidden="true" />
              Text Size
            </legend>
            <div className="mt-3 grid grid-cols-3 gap-2">
              {FONT_SIZES.map((option) => {
                const selected = settings.fontSize === option.id;
                return (
                  <button
                    key={option.id}
                    type="button"
                    onClick={() => updateSettings({ fontSize: option.id })}
                    aria-pressed={selected}
                    className={`min-h-[48px] rounded-xl border px-2 py-2 text-center transition ${
                      selected
                        ? 'border-[#5B45E0] bg-[#F4F1FC] text-[#2D2266] font-semibold'
                        : 'border-[#E5E2EE] bg-white text-[#525066] hover:border-[#8B7AE8]'
                    }`}
                  >
                    <span className="block text-xs">{option.label}</span>
                    <span className="block text-[11px] tabular-nums opacity-80">{option.sample}</span>
                  </button>
                );
              })}
            </div>
          </fieldset>

          {/* High contrast */}
          <div className="flex items-center justify-between gap-4 border-t border-[#E5E2EE] pt-5">
            <div className="flex items-start gap-2.5">
              <Contrast className="mt-0.5 h-4 w-4 shrink-0 text-[#5B45E0]" aria-hidden="true" />
              <div>
                <p className="text-sm font-semibold text-[#1C1B29]">High-Contrast Mode</p>
                <p className="text-xs text-[#525066]">Stronger borders, dark ink, and vivid focus outlines.</p>
              </div>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={settings.highContrast}
              aria-label="Toggle high-contrast mode"
              onClick={() => updateSettings({ highContrast: !settings.highContrast })}
              className={`relative inline-flex h-7 w-12 shrink-0 items-center rounded-full transition ${
                settings.highContrast ? 'bg-[#5B45E0]' : 'bg-[#D6D2E3]'
              }`}
            >
              <span
                className={`inline-block h-5 w-5 transform rounded-full bg-white shadow transition ${
                  settings.highContrast ? 'translate-x-6' : 'translate-x-1'
                }`}
              />
            </button>
          </div>

          {/* Reduced motion */}
          <div className="flex items-center justify-between gap-4 border-t border-[#E5E2EE] pt-5">
            <div className="flex items-start gap-2.5">
              <Gauge className="mt-0.5 h-4 w-4 shrink-0 text-[#5B45E0]" aria-hidden="true" />
              <div>
                <p className="text-sm font-semibold text-[#1C1B29]">Reduced Motion</p>
                <p className="text-xs text-[#525066]">Minimizes transitions and animated movements.</p>
              </div>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={settings.reducedMotion}
              aria-label="Toggle reduced motion"
              onClick={() => updateSettings({ reducedMotion: !settings.reducedMotion })}
              className={`relative inline-flex h-7 w-12 shrink-0 items-center rounded-full transition ${
                settings.reducedMotion ? 'bg-[#5B45E0]' : 'bg-[#D6D2E3]'
              }`}
            >
              <span
                className={`inline-block h-5 w-5 transform rounded-full bg-white shadow transition ${
                  settings.reducedMotion ? 'translate-x-6' : 'translate-x-1'
                }`}
              />
            </button>
          </div>

          {/* Keyboard hint */}
          <div className="border-t border-[#E5E2EE] pt-4 text-xs text-[#525066] leading-relaxed">
            <span className="font-semibold text-[#1C1B29]">Keyboard navigation:</span> Use{' '}
            <kbd className="rounded border border-[#DCD7EE] bg-[#FAF9FC] px-1.5 py-0.5 font-mono-data text-[11px]">
              Tab
            </kbd>{' '}
            to move between controls,{' '}
            <kbd className="rounded border border-[#DCD7EE] bg-[#FAF9FC] px-1.5 py-0.5 font-mono-data text-[11px]">
              Enter
            </kbd>{' '}
            to select, and{' '}
            <kbd className="rounded border border-[#DCD7EE] bg-[#FAF9FC] px-1.5 py-0.5 font-mono-data text-[11px]">
              Esc
            </kbd>{' '}
            to close dialogs.
          </div>

          {/* Optional PWA install button when supported */}
          {!isInstalled && isInstallable && (
            <button
              type="button"
              onClick={() => install()}
              className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-full border border-[#DCD7EE] bg-[#F4F1FC] px-4 py-2 text-sm font-semibold text-[#2D2266] transition hover:bg-[#E7E2FA]"
            >
              <Download className="h-4 w-4" aria-hidden="true" />
              Install CONCEPTORA App
            </button>
          )}
          {!isInstalled && !isInstallable && isIOS && (
            <p className="text-xs text-[#525066]">
              On iPhone or iPad, tap Share and choose &ldquo;Add to Home Screen&rdquo; for offline lesson access.
            </p>
          )}

          <div className="flex items-center justify-between border-t border-[#E5E2EE] pt-4">
            <button
              type="button"
              onClick={resetSettings}
              className="inline-flex min-h-[40px] items-center gap-1.5 text-xs font-medium text-[#525066] hover:text-[#1C1B29]"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              Reset defaults
            </button>
            <button
              type="button"
              onClick={onClose}
              className="inline-flex min-h-[40px] items-center rounded-full bg-[#5B45E0] px-5 py-2 text-xs font-semibold text-white transition hover:bg-[#4A35C8]"
            >
              Done
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
