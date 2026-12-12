import { useCallback, useEffect, useRef, useState } from 'react';

// Lightweight Web Audio API Synthesizer (Zero external assets, instant low-RAM playback)
let sharedAudioCtx: AudioContext | null = null;
const clientTtsAudioCache = new Map<string, string>(); // key -> data URI

function withActiveAudioContext(fn: (ctx: AudioContext) => void) {
  if (typeof window === 'undefined') return;
  try {
    if (!sharedAudioCtx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return;
      sharedAudioCtx = new AudioCtx();
    }
    const ctx = sharedAudioCtx;
    if (ctx.state === 'suspended') {
      ctx
        .resume()
        .then(() => {
          try {
            fn(ctx);
          } catch {
            // Ignore playback errors
          }
        })
        .catch(() => {});
    } else if (ctx.state === 'running') {
      fn(ctx);
    }
  } catch {
    // Ignore audio context errors on restricted devices
  }
}

export function unlockAudioEngine() {
  withActiveAudioContext(() => {
    // Ensures AudioContext is resumed inside a user gesture
  });
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    try {
      const synth = window.speechSynthesis;
      if (synth.paused) synth.resume();
      synth.getVoices();
    } catch {
      // Ignore
    }
  }
}

export function playTapPop(enabled = true) {
  if (!enabled) return;
  withActiveAudioContext((ctx) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(520, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(760, ctx.currentTime + 0.06);
    gain.gain.setValueAtTime(0.09, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.08);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.09);
  });
}

export function playSuccessChime(enabled = true) {
  if (!enabled) return;
  withActiveAudioContext((ctx) => {
    const notes = [523.25, 659.25, 783.99, 1046.5]; // C5 E5 G5 C6
    notes.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      const start = ctx.currentTime + i * 0.075;
      osc.frequency.setValueAtTime(freq, start);
      gain.gain.setValueAtTime(0.12, start);
      gain.gain.exponentialRampToValueAtTime(0.001, start + 0.24);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + 0.25);
    });
  });
}

export function playTryAgainTone(enabled = true) {
  if (!enabled) return;
  withActiveAudioContext((ctx) => {
    const notes = [330, 277.18];
    notes.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      const start = ctx.currentTime + i * 0.11;
      osc.frequency.setValueAtTime(freq, start);
      gain.gain.setValueAtTime(0.1, start);
      gain.gain.exponentialRampToValueAtTime(0.001, start + 0.18);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + 0.19);
    });
  });
}

export function playAnimalTone(kind: string, enabled = true) {
  if (!enabled) return;
  withActiveAudioContext((ctx) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = kind === 'owl' || kind === 'elephant' ? 'sine' : 'triangle';
    const now = ctx.currentTime;
    if (kind === 'cat') {
      osc.frequency.setValueAtTime(620, now);
      osc.frequency.exponentialRampToValueAtTime(880, now + 0.14);
      osc.frequency.exponentialRampToValueAtTime(520, now + 0.34);
    } else if (kind === 'owl') {
      osc.frequency.setValueAtTime(420, now);
      osc.frequency.setValueAtTime(360, now + 0.18);
    } else if (kind === 'elephant') {
      osc.frequency.setValueAtTime(220, now);
      osc.frequency.exponentialRampToValueAtTime(410, now + 0.25);
    } else {
      osc.frequency.setValueAtTime(500, now);
      osc.frequency.exponentialRampToValueAtTime(680, now + 0.16);
    }
    gain.gain.setValueAtTime(0.12, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.36);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.38);
  });
}

const SCALE_FREQS = [261.63, 293.66, 329.63, 349.23, 392.0, 440.0, 493.88, 523.25, 587.33, 659.25];

export function playRhythmicNote(stepIndex: number, reverse = false, enabled = true) {
  if (!enabled) return;
  withActiveAudioContext((ctx) => {
    const idx = stepIndex % SCALE_FREQS.length;
    const freq = SCALE_FREQS[reverse ? SCALE_FREQS.length - 1 - idx : idx];
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(0.12, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.28);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.29);
  });
}

export function playMusicalNote(freq: number, enabled = true) {
  if (!enabled) return;
  withActiveAudioContext((ctx) => {
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(0.14, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.35);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.36);
  });
}

export function useTurkishSpeech() {
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [speechRate, setSpeechRate] = useState<number>(0.95);
  const [autoRead, setAutoRead] = useState<boolean>(true);
  const [soundEffects, setSoundEffects] = useState<boolean>(true);
  const [ttsSupported, setTtsSupported] = useState<boolean>(true);
  const [ttsWarning, setTtsWarning] = useState<string | null>(null);
  const [hasLastSpoken, setHasLastSpoken] = useState<boolean>(false);

  const selectedVoiceRef = useRef<SpeechSynthesisVoice | null>(null);
  const currentUtteranceRef = useRef<SpeechSynthesisUtterance | null>(null);
  const speakTimerRef = useRef<number | null>(null);
  const activeAudioRef = useRef<HTMLAudioElement | null>(null);
  const fetchAbortRef = useRef<AbortController | null>(null);
  const lastSpokenRef = useRef<{ text: string; lang?: string; rate?: number } | null>(null);
  const pendingBlockedRef = useRef<{ text: string; lang?: string; rate?: number } | null>(null);

  const pickBestVoice = useCallback((langCode: string) => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return null;
    try {
      const voices = window.speechSynthesis.getVoices();
      if (!voices || voices.length === 0) return null;
      const prefix = langCode.slice(0, 2).toLowerCase();
      return (
        voices.find(
          (v) => v.lang.toLowerCase().replace('_', '-').startsWith(`${prefix}-`) && v.localService
        ) ||
        voices.find((v) => v.lang.toLowerCase().startsWith(prefix) && v.localService) ||
        voices.find((v) => v.lang.toLowerCase().replace('_', '-').startsWith(`${prefix}-`)) ||
        voices.find((v) => v.lang.toLowerCase().startsWith(prefix)) ||
        null
      );
    } catch {
      return null;
    }
  }, []);

  const stopAudioElement = useCallback(() => {
    if (fetchAbortRef.current) {
      fetchAbortRef.current.abort();
      fetchAbortRef.current = null;
    }
    if (activeAudioRef.current) {
      try {
        activeAudioRef.current.pause();
        activeAudioRef.current.currentTime = 0;
        activeAudioRef.current.src = '';
      } catch {
        // Ignore
      }
      activeAudioRef.current = null;
    }
  }, []);

  const stop = useCallback(() => {
    if (speakTimerRef.current) {
      window.clearTimeout(speakTimerRef.current);
      speakTimerRef.current = null;
    }
    pendingBlockedRef.current = null;
    currentUtteranceRef.current = null;
    stopAudioElement();
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // Ignore
      }
    }
    setIsSpeaking(false);
  }, [stopAudioElement]);

  // HTML5 <audio> fallback powered by server-side Gemini TTS (works reliably on Android TV / TV Box)
  const playServerTts = useCallback(
    async (text: string, langOverride?: string, rateOverride?: number) => {
      stopAudioElement();
      const lang = langOverride?.toLowerCase().startsWith('en') ? 'en-US' : 'tr-TR';
      const cacheKey = `${lang}::${text}`;
      const rate = Math.max(0.65, Math.min(1.4, rateOverride ?? speechRate));

      const playDataUri = (dataUri: string) => {
        try {
          const audio = new Audio(dataUri);
          audio.volume = 1;
          audio.playbackRate = rate;
          activeAudioRef.current = audio;

          audio.onplay = () => {
            pendingBlockedRef.current = null;
            setIsSpeaking(true);
            setTtsWarning(null);
          };
          audio.onended = () => {
            if (activeAudioRef.current === audio) {
              activeAudioRef.current = null;
            }
            setIsSpeaking(false);
          };
          audio.onerror = () => {
            if (activeAudioRef.current === audio) {
              activeAudioRef.current = null;
            }
            setIsSpeaking(false);
            setTtsWarning('TV ses çıkışı oynatılamadı; cihaz sesini kontrol edin.');
          };

          audio.play().catch((err) => {
            setIsSpeaking(false);
            if (err?.name === 'NotAllowedError') {
              pendingBlockedRef.current = { text, lang: langOverride, rate: rateOverride };
              setTtsWarning('Sesi açmak için ekrana dokunun veya kumandadan OK tuşuna basın.');
            }
          });
        } catch {
          setIsSpeaking(false);
        }
      };

      const cached = clientTtsAudioCache.get(cacheKey);
      if (cached) {
        playDataUri(cached);
        return;
      }

      if (typeof navigator !== 'undefined' && !navigator.onLine) {
        setTtsWarning('TV cihazında yerleşik Türkçe ses paketi yok; sesli okuma için internet bağlantısı gerekir.');
        return;
      }

      const controller = new AbortController();
      fetchAbortRef.current = controller;

      try {
        setIsSpeaking(true);
        const res = await fetch('/api/tts', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ text, lang }),
          signal: controller.signal,
        });

        if (!res.ok) {
          setIsSpeaking(false);
          setTtsWarning('TV ses servisi şu an kullanılamıyor.');
          return;
        }

        const data = (await res.json()) as { audioBase64?: string; mimeType?: string };
        if (controller.signal.aborted) return;
        if (!data.audioBase64) {
          setIsSpeaking(false);
          return;
        }

        const dataUri = `data:${data.mimeType || 'audio/wav'};base64,${data.audioBase64}`;
        if (clientTtsAudioCache.size > 40) {
          const firstKey = clientTtsAudioCache.keys().next().value;
          if (firstKey) clientTtsAudioCache.delete(firstKey);
        }
        clientTtsAudioCache.set(cacheKey, dataUri);
        playDataUri(dataUri);
      } catch (err) {
        if ((err as { name?: string })?.name !== 'AbortError') {
          setIsSpeaking(false);
          setTtsWarning('Sesli okuma sunucusuna ulaşılamadı.');
        }
      }
    },
    [speechRate, stopAudioElement]
  );

  const speakInternal = useCallback(
    (text: string, langOverride?: string, rateOverride?: number) => {
      const cleanText = (text || '').trim();
      if (!cleanText) return;
      lastSpokenRef.current = { text: cleanText, lang: langOverride, rate: rateOverride };
      setHasLastSpoken(true);
      stopAudioElement();

      if (speakTimerRef.current) {
        window.clearTimeout(speakTimerRef.current);
        speakTimerRef.current = null;
      }

      const targetLang = langOverride || 'tr-TR';
      const hasWebSpeech = typeof window !== 'undefined' && 'speechSynthesis' in window;
      const matchedVoice = hasWebSpeech
        ? langOverride
          ? pickBestVoice(langOverride)
          : selectedVoiceRef.current || pickBestVoice('tr-TR')
        : null;

      // Key TV fix: Android TV / TV Box browsers often lack local Turkish voices.
      // Whenever no native voice is available, immediately stream natural WAV audio from /api/tts.
      if (!hasWebSpeech || !matchedVoice) {
        void playServerTts(cleanText, langOverride, rateOverride);
        return;
      }

      if (!langOverride) {
        selectedVoiceRef.current = matchedVoice;
      }

      const synth = window.speechSynthesis;

      const enqueue = () => {
        try {
          if (synth.paused) synth.resume();

          const utterance = new SpeechSynthesisUtterance(cleanText);
          utterance.lang = targetLang;
          utterance.rate = Math.max(0.5, Math.min(1.5, rateOverride ?? speechRate));
          utterance.pitch = 1.0;
          utterance.volume = 1.0;
          utterance.voice = matchedVoice;

          currentUtteranceRef.current = utterance;

          utterance.onstart = () => {
            pendingBlockedRef.current = null;
            setIsSpeaking(true);
            setTtsWarning(null);
          };
          utterance.onend = () => {
            if (currentUtteranceRef.current === utterance) {
              currentUtteranceRef.current = null;
            }
            setIsSpeaking(false);
          };
          utterance.onerror = (ev) => {
            if (currentUtteranceRef.current === utterance) {
              currentUtteranceRef.current = null;
            }
            setIsSpeaking(false);

            if (ev.error === 'not-allowed') {
              pendingBlockedRef.current = { text: cleanText, lang: langOverride, rate: rateOverride };
              setTtsWarning('Sesi açmak için ekrana dokunun veya kumandadan OK tuşuna basın.');
              return;
            }
            if (ev.error !== 'interrupted' && ev.error !== 'canceled') {
              // Fall back seamlessly to server-side WAV audio on TV WebView failures
              void playServerTts(cleanText, langOverride, rateOverride);
            }
          };

          synth.speak(utterance);

          window.setTimeout(() => {
            try {
              if (synth.paused) synth.resume();
            } catch {
              // Ignore
            }
          }, 120);
        } catch {
          void playServerTts(cleanText, langOverride, rateOverride);
        }
      };

      try {
        if (synth.speaking || synth.pending) {
          synth.cancel();
          speakTimerRef.current = window.setTimeout(enqueue, 80);
        } else {
          enqueue();
        }
      } catch {
        void playServerTts(cleanText, langOverride, rateOverride);
      }
    },
    [speechRate, pickBestVoice, playServerTts, stopAudioElement]
  );

  const speak = useCallback(
    (text: string, langOverride?: string, rateOverride?: number) => {
      unlockAudioEngine();
      speakInternal(text, langOverride, rateOverride);
    },
    [speakInternal]
  );

  const replay = useCallback(() => {
    const last = lastSpokenRef.current;
    if (!last) return;
    unlockAudioEngine();
    speakInternal(last.text, last.lang, last.rate);
  }, [speakInternal]);

  useEffect(() => {
    setTtsSupported(true);
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      return;
    }

    const refreshVoices = () => {
      selectedVoiceRef.current = pickBestVoice('tr-TR');
    };

    refreshVoices();
    const synth = window.speechSynthesis;
    if (typeof synth.addEventListener === 'function') {
      synth.addEventListener('voiceschanged', refreshVoices);
    } else {
      synth.onvoiceschanged = refreshVoices;
    }

    const unlockOnGesture = () => {
      unlockAudioEngine();
      refreshVoices();
      const queued = pendingBlockedRef.current;
      if (queued && !synth.speaking && !activeAudioRef.current) {
        pendingBlockedRef.current = null;
        speakInternal(queued.text, queued.lang, queued.rate);
      }
    };

    window.addEventListener('keydown', unlockOnGesture, { passive: true });
    window.addEventListener('pointerdown', unlockOnGesture, { passive: true });
    window.addEventListener('touchstart', unlockOnGesture, { passive: true });

    return () => {
      if (speakTimerRef.current) {
        window.clearTimeout(speakTimerRef.current);
        speakTimerRef.current = null;
      }
      stopAudioElement();
      window.removeEventListener('keydown', unlockOnGesture);
      window.removeEventListener('pointerdown', unlockOnGesture);
      window.removeEventListener('touchstart', unlockOnGesture);
      if (typeof synth.removeEventListener === 'function') {
        synth.removeEventListener('voiceschanged', refreshVoices);
      }
      try {
        synth.cancel();
      } catch {
        // Ignore
      }
    };
  }, [pickBestVoice, speakInternal, stopAudioElement]);

  return {
    isSpeaking,
    speechRate,
    setSpeechRate,
    autoRead,
    setAutoRead,
    soundEffects,
    setSoundEffects,
    ttsSupported,
    ttsWarning,
    hasLastSpoken,
    clearTtsWarning: () => setTtsWarning(null),
    speak,
    replay,
    stop,
  };
}
