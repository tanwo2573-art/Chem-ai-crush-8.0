/* © 2026 CHEM AI CRUSH 8.0 — Автор: Нұрахмет Таңшолпан Серікқызы. Барлық құқықтар қорғалған. */

import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';

export type FontScaleOption = 100 | 120 | 140;

export type AccommodationFocus =
  | 'vision'
  | 'attention'
  | 'motor'
  | 'hearing_speech';

export interface AccessibilitySettings {
  ebqEnabled: boolean;
  fontScale: FontScaleOption;
  highContrast: boolean;
  wideSpacing: boolean;
  reducedMotion: boolean;
  simplifiedInstructions: boolean;
  selectedNeeds: AccommodationFocus[];
}

interface AccessibilityContextValue {
  settings: AccessibilitySettings;
  updateSettings: (patch: Partial<AccessibilitySettings>) => void;
  toggleNeed: (need: AccommodationFocus) => void;
  resetSettings: () => void;
  speakText: (text: string) => { supported: boolean; hasKazakhVoice: boolean };
  stopSpeaking: () => void;
  isSpeaking: boolean;
}

const DEFAULT_SETTINGS: AccessibilitySettings = {
  ebqEnabled: false,
  fontScale: 100,
  highContrast: false,
  wideSpacing: false,
  reducedMotion: false,
  simplifiedInstructions: false,
  selectedNeeds: ['vision'],
};

const STORAGE_KEY = 'chem_ai_crush_ebq_v1';

const AccessibilityContext = createContext<AccessibilityContextValue | null>(null);

export function AccessibilityProvider({ children }: { children: ReactNode }) {
  const [settings, setSettings] = useState<AccessibilitySettings>(() => {
    if (typeof window === 'undefined') return DEFAULT_SETTINGS;
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        return { ...DEFAULT_SETTINGS, ...JSON.parse(raw) };
      }
    } catch {
      // Ignore storage read failures
    }
    return DEFAULT_SETTINGS;
  });

  const [isSpeaking, setIsSpeaking] = useState(false);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
    } catch {
      // Ignore storage write failures
    }

    const root = document.documentElement;
    root.style.fontSize = settings.ebqEnabled ? `${settings.fontScale}%` : '100%';
    root.dataset.ebqContrast = settings.ebqEnabled && settings.highContrast ? 'high' : 'normal';
    root.dataset.ebqSpacing = settings.ebqEnabled && settings.wideSpacing ? 'wide' : 'normal';
    root.dataset.ebqMotion = settings.ebqEnabled && settings.reducedMotion ? 'reduced' : 'normal';
  }, [settings]);

  const updateSettings = (patch: Partial<AccessibilitySettings>) => {
    setSettings((prev) => ({ ...prev, ...patch }));
  };

  const toggleNeed = (need: AccommodationFocus) => {
    setSettings((prev) => {
      const exists = prev.selectedNeeds.includes(need);
      const nextNeeds = exists
        ? prev.selectedNeeds.filter((n) => n !== need)
        : [...prev.selectedNeeds, need];
      return { ...prev, selectedNeeds: nextNeeds };
    });
  };

  const resetSettings = () => {
    setSettings(DEFAULT_SETTINGS);
  };

  const stopSpeaking = () => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setIsSpeaking(false);
  };

  const speakText = (text: string): { supported: boolean; hasKazakhVoice: boolean } => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      return { supported: false, hasKazakhVoice: false };
    }
    const synth = window.speechSynthesis;
    synth.cancel();
    const voices = synth.getVoices();
    const kkVoice = voices.find((v) => v.lang.toLowerCase().startsWith('kk'));
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = kkVoice ? kkVoice.lang : 'kk-KZ';
    if (kkVoice) {
      utterance.voice = kkVoice;
    }
    utterance.rate = 0.92;
    utterance.onstart = () => setIsSpeaking(true);
    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = () => setIsSpeaking(false);
    synth.speak(utterance);
    setIsSpeaking(true);

    return { supported: true, hasKazakhVoice: Boolean(kkVoice) };
  };

  return (
    <AccessibilityContext.Provider
      value={{
        settings,
        updateSettings,
        toggleNeed,
        resetSettings,
        speakText,
        stopSpeaking,
        isSpeaking,
      }}
    >
      {children}
    </AccessibilityContext.Provider>
  );
}

export function useAccessibility(): AccessibilityContextValue {
  const ctx = useContext(AccessibilityContext);
  if (!ctx) {
    throw new Error('useAccessibility must be used inside AccessibilityProvider');
  }
  return ctx;
}
