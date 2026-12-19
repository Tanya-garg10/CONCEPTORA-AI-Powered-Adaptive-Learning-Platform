import React, { createContext, useContext, useEffect, useState } from 'react';
import { loadAccessibilitySettings, saveAccessibilitySettings } from './sessionStorage';
import type { AccessibilitySettings } from '../types/learning';

interface AccessibilityContextValue {
  settings: AccessibilitySettings;
  updateSettings: (partial: Partial<AccessibilitySettings>) => void;
  resetSettings: () => void;
}

const DEFAULT_SETTINGS: AccessibilitySettings = {
  fontSize: 'standard',
  highContrast: false,
  reducedMotion: false,
};

const AccessibilityContext = createContext<AccessibilityContextValue>({
  settings: DEFAULT_SETTINGS,
  updateSettings: () => {},
  resetSettings: () => {},
});

export const AccessibilityProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [settings, setSettings] = useState<AccessibilitySettings>(() =>
    typeof window !== 'undefined' ? loadAccessibilitySettings() : DEFAULT_SETTINGS
  );

  useEffect(() => {
    const root = document.documentElement;
    root.classList.remove('a11y-font-large', 'a11y-font-xlarge', 'a11y-high-contrast', 'a11y-reduce-motion');

    if (settings.fontSize === 'large') root.classList.add('a11y-font-large');
    if (settings.fontSize === 'xlarge') root.classList.add('a11y-font-xlarge');
    if (settings.highContrast) root.classList.add('a11y-high-contrast');
    if (settings.reducedMotion) root.classList.add('a11y-reduce-motion');

    saveAccessibilitySettings(settings);
  }, [settings]);

  function updateSettings(partial: Partial<AccessibilitySettings>) {
    setSettings((prev) => ({ ...prev, ...partial }));
  }

  function resetSettings() {
    setSettings(DEFAULT_SETTINGS);
  }

  return (
    <AccessibilityContext.Provider value={{ settings, updateSettings, resetSettings }}>
      {children}
    </AccessibilityContext.Provider>
  );
};

export function useAccessibility() {
  return useContext(AccessibilityContext);
}
