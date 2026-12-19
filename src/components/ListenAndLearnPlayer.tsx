import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Play, Pause, RotateCcw, Square, Volume2, VolumeX } from 'lucide-react';
import type { ContentLanguage } from '../types/learning';

interface ListenAndLearnPlayerProps {
  text: string;
  title?: string;
  language?: ContentLanguage;
  compact?: boolean;
}

const SPEED_OPTIONS = [0.85, 1, 1.2];

function splitSentences(raw: string): string[] {
  const normalized = raw.replace(/\s+/g, ' ').trim();
  if (!normalized) return [];
  const parts = normalized.match(/[^.!?।]+[.!?।]*/g) || [normalized];
  return parts.map((p) => p.trim()).filter(Boolean);
}

export const ListenAndLearnPlayer: React.FC<ListenAndLearnPlayerProps> = ({
  text,
  title = 'Listen to this explanation',
  language = 'en',
  compact = false,
}) => {
  const [supported, setSupported] = useState(true);
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [status, setStatus] = useState<'idle' | 'playing' | 'paused'>('idle');
  const [rate, setRate] = useState<number>(1);
  const [activeSentenceIdx, setActiveSentenceIdx] = useState<number>(-1);
  const [showTranscript, setShowTranscript] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  const sentences = useMemo(() => splitSentences(text), [text]);
  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);
  const sentenceQueueRef = useRef<number>(0);
  const cancelledRef = useRef<boolean>(false);

  useEffect(() => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      setSupported(false);
      return;
    }

    const loadVoices = () => {
      const list = window.speechSynthesis.getVoices() || [];
      setVoices(list);
    };
    loadVoices();
    window.speechSynthesis.onvoiceschanged = loadVoices;

    return () => {
      cancelledRef.current = true;
      window.speechSynthesis.cancel();
      window.speechSynthesis.onvoiceschanged = null;
    };
  }, []);

  // Reset playback cleanly whenever content or language changes
  useEffect(() => {
    cancelledRef.current = true;
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setStatus('idle');
    setActiveSentenceIdx(-1);
    setNotice(null);
    sentenceQueueRef.current = 0;
  }, [text, language]);

  function pickVoice(): { voice: SpeechSynthesisVoice | null; missingRequestedLang: boolean } {
    if (voices.length === 0) return { voice: null, missingRequestedLang: false };
    if (language === 'hi') {
      const hindiVoice =
        voices.find((v) => v.lang.toLowerCase().startsWith('hi-in')) ||
        voices.find((v) => v.lang.toLowerCase().startsWith('hi'));
      if (hindiVoice) return { voice: hindiVoice, missingRequestedLang: false };
      return { voice: null, missingRequestedLang: true };
    }
    const enVoice =
      voices.find((v) => v.lang.toLowerCase().startsWith('en-us') && v.localService) ||
      voices.find((v) => v.lang.toLowerCase().startsWith('en'));
    return { voice: enVoice || null, missingRequestedLang: false };
  }

  function speakFromIndex(startIndex: number) {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    if (sentences.length === 0) return;

    window.speechSynthesis.cancel();
    cancelledRef.current = false;
    sentenceQueueRef.current = startIndex;

    const { voice, missingRequestedLang } = pickVoice();
    if (missingRequestedLang) {
      setNotice(
        'No dedicated Hindi voice is installed in this browser. Playback will use your device default voice; the full Hindi transcript remains readable below.'
      );
    } else {
      setNotice(null);
    }

    const speakNext = (index: number) => {
      if (cancelledRef.current || index >= sentences.length) {
        if (!cancelledRef.current) {
          setStatus('idle');
          setActiveSentenceIdx(-1);
          sentenceQueueRef.current = 0;
        }
        return;
      }

      const utterance = new SpeechSynthesisUtterance(sentences[index]);
      utterance.lang = language === 'hi' ? 'hi-IN' : 'en-US';
      utterance.rate = rate;
      if (voice) utterance.voice = voice;

      utterance.onstart = () => {
        if (cancelledRef.current) return;
        setActiveSentenceIdx(index);
        sentenceQueueRef.current = index;
        setStatus('playing');
      };

      utterance.onend = () => {
        if (cancelledRef.current) return;
        speakNext(index + 1);
      };

      utterance.onerror = (event) => {
        if (cancelledRef.current) return;
        if (event.error === 'interrupted' || event.error === 'canceled') return;
        setStatus('idle');
        setActiveSentenceIdx(-1);
        setNotice('Audio playback is unavailable in this browser environment. You can read the text directly.');
      };

      utteranceRef.current = utterance;
      window.speechSynthesis.speak(utterance);
    };

    speakNext(startIndex);
  }

  function handlePlayOrResume() {
    if (!supported) return;
    if (status === 'paused') {
      window.speechSynthesis.resume();
      setStatus('playing');
      return;
    }
    speakFromIndex(sentenceQueueRef.current || 0);
  }

  function handlePause() {
    if (!supported) return;
    window.speechSynthesis.pause();
    setStatus('paused');
  }

  function handleReplay() {
    if (!supported) return;
    sentenceQueueRef.current = 0;
    speakFromIndex(0);
  }

  function handleStop() {
    cancelledRef.current = true;
    if (supported) {
      window.speechSynthesis.cancel();
    }
    setStatus('idle');
    setActiveSentenceIdx(-1);
    sentenceQueueRef.current = 0;
  }

  function handleRateChange(nextRate: number) {
    setRate(nextRate);
    if (status === 'playing' || status === 'paused') {
      const idx = sentenceQueueRef.current || 0;
      setTimeout(() => speakFromIndex(idx), 30);
    }
  }

  if (!supported) {
    return (
      <div
        className="flex items-start gap-3 rounded-xl border border-[#E5E2EE] bg-[#FAF9FC] px-4 py-3 text-sm text-[#525066]"
        role="status"
      >
        <VolumeX className="mt-0.5 h-4 w-4 shrink-0 text-[#525066]" aria-hidden="true" />
        <p>
          Audio playback (text-to-speech) is not supported by this browser. The full written explanation remains
          available to read.
        </p>
      </div>
    );
  }

  return (
    <div
      className={`rounded-xl border border-[#E5E2EE] bg-[#FAF9FC] ${compact ? 'px-4 py-3' : 'px-5 py-4'}`}
      aria-label={`Listen and Learn audio controls for ${title}`}
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <Volume2 className="h-4 w-4 shrink-0 text-[#5B45E0]" aria-hidden="true" />
          <div className="min-w-0">
            <p className="text-xs font-semibold text-[#1C1B29] truncate">Listen &amp; Learn</p>
            <p className="text-xs text-[#525066]">
              {status === 'playing'
                ? `Reading sentence ${Math.max(activeSentenceIdx + 1, 1)} of ${sentences.length}`
                : status === 'paused'
                  ? 'Paused'
                  : `${language === 'hi' ? 'Hindi' : 'English'} browser audio · ${sentences.length} sentences`}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {status === 'playing' ? (
            <button
              type="button"
              onClick={handlePause}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full bg-[#5B45E0] px-3.5 py-1.5 text-xs font-semibold text-white transition hover:bg-[#4A35C8] whitespace-nowrap shrink-0"
              aria-label="Pause audio explanation"
            >
              <Pause className="h-3.5 w-3.5" aria-hidden="true" />
              Pause
            </button>
          ) : (
            <button
              type="button"
              onClick={handlePlayOrResume}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full bg-[#5B45E0] px-3.5 py-1.5 text-xs font-semibold text-white transition hover:bg-[#4A35C8] whitespace-nowrap shrink-0"
              aria-label={status === 'paused' ? 'Resume audio explanation' : 'Play audio explanation'}
            >
              <Play className="h-3.5 w-3.5" aria-hidden="true" />
              {status === 'paused' ? 'Resume' : 'Play'}
            </button>
          )}

          <button
            type="button"
            onClick={handleReplay}
            className="inline-flex min-h-[38px] items-center gap-1 rounded-full border border-[#DCD7EE] bg-white px-3 py-1.5 text-xs font-medium text-[#1C1B29] transition hover:border-[#8B7AE8] whitespace-nowrap shrink-0"
            aria-label="Replay audio from the beginning"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            Replay
          </button>

          {status !== 'idle' && (
            <button
              type="button"
              onClick={handleStop}
              className="inline-flex min-h-[38px] items-center gap-1 rounded-full border border-[#E5E2EE] bg-white px-3 py-1.5 text-xs font-medium text-[#525066] transition hover:text-[#1C1B29] whitespace-nowrap shrink-0"
              aria-label="Stop audio explanation"
            >
              <Square className="h-3 w-3" aria-hidden="true" />
              Stop
            </button>
          )}

          <div className="flex items-center gap-1 pl-1" role="group" aria-label="Playback speed">
            {SPEED_OPTIONS.map((opt) => (
              <button
                key={opt}
                type="button"
                onClick={() => handleRateChange(opt)}
                className={`min-h-[34px] rounded-full px-2.5 text-xs tabular-nums transition whitespace-nowrap shrink-0 ${
                  rate === opt
                    ? 'bg-[#E7E2FA] font-semibold text-[#2D2266]'
                    : 'text-[#525066] hover:text-[#1C1B29]'
                }`}
                aria-pressed={rate === opt}
              >
                {opt}x
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => setShowTranscript((prev) => !prev)}
            className="min-h-[34px] px-2 text-xs font-medium text-[#5B45E0] hover:underline whitespace-nowrap shrink-0"
            aria-expanded={showTranscript}
          >
            {showTranscript ? 'Hide read-along' : 'Read-along text'}
          </button>
        </div>
      </div>

      {notice && (
        <p className="mt-2.5 text-xs text-[#6B4A16] bg-[#FDF6E8] rounded-lg px-3 py-2" role="status">
          {notice}
        </p>
      )}

      {(showTranscript || status === 'playing' || status === 'paused') && (
        <div
          className={`mt-3 rounded-lg border border-[#E5E2EE] bg-white px-4 py-3 text-sm leading-relaxed text-[#1C1B29] max-h-48 overflow-y-auto ${
            language === 'hi' ? 'lang-hi' : ''
          }`}
          aria-live="off"
        >
          {sentences.map((sentence, idx) => {
            const isActive = idx === activeSentenceIdx;
            return (
              <span
                key={`${idx}-${sentence.slice(0, 12)}`}
                onClick={() => speakFromIndex(idx)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    speakFromIndex(idx);
                  }
                }}
                className={`cursor-pointer rounded px-0.5 transition ${
                  isActive ? 'bg-[#E7E2FA] text-[#1C1B29] font-medium' : 'hover:bg-[#F4F1FC]'
                }`}
              >
                {sentence}{' '}
              </span>
            );
          })}
        </div>
      )}
    </div>
  );
};
