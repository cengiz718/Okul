import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Eye,
  Home,
  Palette,
  Pause,
  Play,
  RotateCcw,
  Timer,
  Volume2,
  ZoomIn,
} from 'lucide-react';
import { READING_PASSAGES } from '../data/readingPassages';
import {
  ParentSettings,
  ReadingPassage,
  ReadingSessionLog,
  SyllablePaletteId,
} from '../types/education';
import { playSuccessChime, playTapPop, playTryAgainTone } from '../utils/audioSpeech';
import {
  countSyllableType,
  splitTurkishWord,
  SYLLABLE_PALETTES,
  tokenizeSentence,
} from '../utils/turkishSyllables';
import { CuteLambSvg } from './KidIllustrations';
import { ResilientImage } from './AnimalBabyGallery';

function getPassageIllustration(passage: ReadingPassage): { src: string; alt: string } {
  const haystack = `${passage.category} ${passage.title}`.toLocaleLowerCase('tr-TR');
  if (haystack.includes('deniz') || haystack.includes('balık') || haystack.includes('su')) {
    return {
      src: '/src/assets/images/sea_animals_ocean_1797032310057.jpg',
      alt: 'Deniz ve Okyanus Canlıları',
    };
  }
  if (haystack.includes('orman') || haystack.includes('aslan') || haystack.includes('fil') || haystack.includes('tilki')) {
    return {
      src: '/src/assets/images/forest_safari_animals_1797032310485.jpg',
      alt: 'Orman ve Safari Hayvanları',
    };
  }
  if (haystack.includes('hayvan') || haystack.includes('kuzu') || haystack.includes('doğa') || haystack.includes('çiftlik')) {
    return {
      src: '/src/assets/images/farm_animals_meadow_1797032309356.jpg',
      alt: 'Çiftlik Hayvanları Çayırı',
    };
  }
  if (haystack.includes('bebek') || haystack.includes('ilk okuma')) {
    return {
      src: '/src/assets/images/baby_animal_friends_1797032308566.jpg',
      alt: 'Bebek ve Minik Dostlar',
    };
  }
  return {
    src: '/src/assets/images/preschool_kids_learning_1797032310083.jpg',
    alt: 'Kitap Okuyan Çocuklar ve Kedi',
  };
}

interface ReadingStudioProps {
  mode: 'heceleme' | 'okuma' | 'hikayeler';
  settings: ParentSettings;
  onUpdateSettings: (partial: Partial<ParentSettings>) => void;
  previousReadingLogs: ReadingSessionLog[];
  onSaveReadingLog: (log: Omit<ReadingSessionLog, 'id' | 'profileId' | 'timestamp' | 'dateKey'>) => void;
  onSpeak: (text: string, lang?: string, rateOverride?: number) => void;
  onStopSpeak: () => void;
  onBack: () => void;
}

const PHONICS_ALPHABET = [
  'A', 'E', 'I', 'İ', 'O', 'Ö', 'U', 'Ü',
  'L', 'K', 'M', 'N', 'T', 'R', 'S', 'B', 'D', 'Y',
];

const SYLLABLE_DRILLS = [
  { syl: 'el', parts: ['e', 'l'] },
  { syl: 'al', parts: ['a', 'l'] },
  { syl: 'la', parts: ['l', 'a'] },
  { syl: 'ke', parts: ['k', 'e'] },
  { syl: 'ma', parts: ['m', 'a'] },
  { syl: 'ko', parts: ['k', 'o'] },
  { syl: 'gü', parts: ['g', 'ü'] },
  { syl: 'ok', parts: ['o', 'k'] },
  { syl: 'türk', parts: ['t', 'ü', 'r', 'k'] },
];

export const ReadingStudio: React.FC<ReadingStudioProps> = ({
  mode,
  settings,
  onUpdateSettings,
  previousReadingLogs,
  onSaveReadingLog,
  onSpeak,
  onStopSpeak,
  onBack,
}) => {
  const passages = useMemo(() => {
    if (mode === 'hikayeler') {
      return READING_PASSAGES.filter(
        (p) =>
          p.isStory ||
          p.category === 'Eğitici Masallar' ||
          p.category === 'Değerler Eğitimi' ||
          p.category === 'Günlük Yaşam Hikâyeleri'
      );
    }
    return READING_PASSAGES;
  }, [mode]);

  const categories = useMemo(
    () => ['Tümü', ...Array.from(new Set(passages.map((p) => p.category)))],
    [passages]
  );

  const [selectedCategory, setSelectedCategory] = useState<string>('Tümü');
  const [selectedPassage, setSelectedPassage] = useState<ReadingPassage>(passages[0]);

  useEffect(() => {
    setSelectedCategory('Tümü');
    setSelectedPassage(passages[0]);
  }, [passages]);

  const filteredPassages = useMemo(() => {
    if (selectedCategory === 'Tümü') return passages;
    return passages.filter((p) => p.category === selectedCategory);
  }, [passages, selectedCategory]);

  const activeColors = useMemo(
    () => (SYLLABLE_PALETTES[settings.syllablePalette] || SYLLABLE_PALETTES.classic).colors,
    [settings.syllablePalette]
  );

  const [zoomedSyllableKey, setZoomedSyllableKey] = useState<string | null>(null);
  const [activeSyncKey, setActiveSyncKey] = useState<string | null>(null);
  const [readMode, setReadMode] = useState<'full' | 'sentence' | 'word' | 'syllable'>('syllable');
  const [isPlayingSync, setIsPlayingSync] = useState(false);
  const [isPausedSync, setIsPausedSync] = useState(false);
  const [textStepSize, setTextStepSize] = useState<0 | 1 | 2>(1);
  const syncTimerRef = useRef<number | null>(null);
  const syncIndexRef = useRef<number>(0);

  const [isReadingTimed, setIsReadingTimed] = useState(false);
  const [elapsedSec, setElapsedSec] = useState(0);
  const [missedWordsSet, setMissedWordsSet] = useState<Set<number>>(new Set());
  const [showComprehension, setShowComprehension] = useState(false);
  const [compAnswers, setCompAnswers] = useState<Record<number, number>>({});
  const [savedReport, setSavedReport] = useState<ReadingSessionLog | null>(null);
  const [customWord, setCustomWord] = useState('KELEBEK');

  const tokenizedParagraphs = useMemo(() => {
    let wCounter = 0;
    return selectedPassage.paragraphs.map((p, pIdx) => {
      const words = tokenizeSentence(p, wCounter);
      wCounter += words.length;
      return { pIdx, text: p, words };
    });
  }, [selectedPassage]);

  const allWords = useMemo(
    () => tokenizedParagraphs.flatMap((p) => p.words),
    [tokenizedParagraphs]
  );

  const allSyllableSteps = useMemo(() => {
    const steps: { key: string; text: string; wordIndex: number }[] = [];
    for (const w of allWords) {
      w.syllables.forEach((syl, sIdx) => {
        steps.push({
          key: `${w.wordIndex}-${sIdx}`,
          text: syl,
          wordIndex: w.wordIndex,
        });
      });
    }
    return steps;
  }, [allWords]);

  useEffect(() => {
    if (!isReadingTimed) return undefined;
    const id = window.setInterval(() => {
      setElapsedSec((prev) => prev + 1);
    }, 1000);
    return () => window.clearInterval(id);
  }, [isReadingTimed]);

  const stopSyncPlayback = () => {
    if (syncTimerRef.current) {
      window.clearTimeout(syncTimerRef.current);
      syncTimerRef.current = null;
    }
    setIsPlayingSync(false);
    setIsPausedSync(false);
    setActiveSyncKey(null);
    onStopSpeak();
  };

  useEffect(() => {
    return () => {
      if (syncTimerRef.current) window.clearTimeout(syncTimerRef.current);
    };
  }, []);

  const runSyncStep = (idx: number, modeChoice: 'sentence' | 'word' | 'syllable') => {
    const stepDelay =
      modeChoice === 'syllable'
        ? Math.round(900 / settings.speechRate)
        : modeChoice === 'word'
        ? Math.round(1050 / settings.speechRate)
        : Math.round(3200 / settings.speechRate);

    if (modeChoice === 'syllable') {
      if (idx >= allSyllableSteps.length) {
        stopSyncPlayback();
        return;
      }
      const step = allSyllableSteps[idx];
      syncIndexRef.current = idx;
      setActiveSyncKey(step.key);
      setZoomedSyllableKey(step.key);
      onSpeak(step.text, 'tr-TR', settings.speechRate);
      syncTimerRef.current = window.setTimeout(() => runSyncStep(idx + 1, modeChoice), stepDelay);
    } else if (modeChoice === 'word') {
      if (idx >= allWords.length) {
        stopSyncPlayback();
        return;
      }
      const w = allWords[idx];
      syncIndexRef.current = idx;
      setActiveSyncKey(`w-${w.wordIndex}`);
      onSpeak(w.cleanWord || w.rawWord, 'tr-TR', settings.speechRate);
      syncTimerRef.current = window.setTimeout(() => runSyncStep(idx + 1, modeChoice), stepDelay);
    } else {
      if (idx >= selectedPassage.paragraphs.length) {
        stopSyncPlayback();
        return;
      }
      const para = selectedPassage.paragraphs[idx];
      syncIndexRef.current = idx;
      setActiveSyncKey(`p-${idx}`);
      onSpeak(para, 'tr-TR', settings.speechRate);
      syncTimerRef.current = window.setTimeout(() => runSyncStep(idx + 1, modeChoice), stepDelay);
    }
  };

  const handleStartPlayback = (restart = false) => {
    playTapPop(settings.soundEffects);
    if (readMode === 'full') {
      stopSyncPlayback();
      setIsPlayingSync(true);
      onSpeak(selectedPassage.paragraphs.join(' '), 'tr-TR', settings.speechRate);
      return;
    }
    if (syncTimerRef.current) window.clearTimeout(syncTimerRef.current);
    const startIdx = restart || !isPausedSync ? 0 : syncIndexRef.current;
    setIsPlayingSync(true);
    setIsPausedSync(false);
    runSyncStep(startIdx, readMode);
  };

  const handlePausePlayback = () => {
    if (syncTimerRef.current) window.clearTimeout(syncTimerRef.current);
    setIsPlayingSync(false);
    setIsPausedSync(true);
    onStopSpeak();
  };

  const handleSelectPassage = (p: ReadingPassage) => {
    stopSyncPlayback();
    setSelectedPassage(p);
    setZoomedSyllableKey(null);
    setIsReadingTimed(false);
    setElapsedSec(0);
    setMissedWordsSet(new Set());
    setShowComprehension(false);
    setCompAnswers({});
    setSavedReport(null);
  };

  const handleFinishTimedReading = () => {
    setIsReadingTimed(false);
    setShowComprehension(true);
    playTapPop(settings.soundEffects);
    onSpeak('Harika okudun! Şimdi kısa anlama sorularını cevaplayalım.');
  };

  const handleSaveEvaluation = () => {
    const totalWords = allWords.length;
    const missedWords = Array.from(missedWordsSet).map((i) => allWords[i]?.cleanWord || '');
    const correctWords = Math.max(0, totalWords - missedWords.length);
    const secs = Math.max(5, elapsedSec || 15);
    const wpm = Math.round((totalWords / secs) * 60);
    const accuracyPct = Math.round((correctWords / Math.max(1, totalWords)) * 100);

    const totalComp = selectedPassage.comprehension.length;
    let compRight = 0;
    selectedPassage.comprehension.forEach((q, idx) => {
      if (compAnswers[idx] === q.correctIndex) compRight += 1;
    });
    const comprehensionPct = Math.round((compRight / Math.max(1, totalComp)) * 100);

    const payload: Omit<ReadingSessionLog, 'id' | 'profileId' | 'timestamp' | 'dateKey'> = {
      passageId: selectedPassage.id,
      passageTitle: selectedPassage.title,
      totalWords,
      correctWords,
      missedWords,
      wrongWords: missedWords,
      durationSec: secs,
      wpm,
      accuracyPct,
      comprehensionPct,
      usedColoredSyllables: settings.coloredSyllables,
      usedAudio: isPlayingSync,
    };

    onSaveReadingLog(payload);
    setSavedReport({
      ...payload,
      id: 'preview',
      profileId: 'active',
      timestamp: new Date().toISOString(),
      dateKey: '',
    });
    playSuccessChime(settings.soundEffects);
    onSpeak(
      `Tebrikler! Dakikada ${wpm} kelime hız ve yüzde ${accuracyPct} doğrulukla okudun. Anlama başarın yüzde ${comprehensionPct}.`
    );
  };

  const prevAttemptsForPassage = previousReadingLogs.filter(
    (l) => l.passageId === selectedPassage.id
  );
  const lastPrevAttempt = prevAttemptsForPassage[prevAttemptsForPassage.length - 1];

  const curIdx = Math.max(0, filteredPassages.findIndex((p) => p.id === selectedPassage.id));
  const hasPrev = curIdx > 0;
  const hasNext = curIdx >= 0 && curIdx + 1 < filteredPassages.length;
  const textSizeCls =
    textStepSize === 0
      ? 'text-lg sm:text-xl'
      : textStepSize === 2
      ? 'text-2xl sm:text-4xl'
      : 'text-xl sm:text-3xl';

  return (
    <div className="space-y-6 pb-20 md:pb-8 animate-pop-in">
      {/* Top Okuma Atölyesi Glossy Blue Header matching Reference */}
      <div className="rounded-3xl overflow-hidden border-2 border-white shadow-lg bg-white">
        <div className="kid-header-bar px-4 sm:px-6 py-3.5 text-white flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => {
                stopSyncPlayback();
                onBack();
              }}
              className="tv-focusable w-11 h-11 rounded-full bg-white text-sky-700 flex items-center justify-center shadow-sm hover:bg-sky-50 shrink-0"
              aria-label="Ana Menü"
            >
              <Home className="w-5 h-5" />
            </button>
            <div>
              <h1 className="font-display text-xl sm:text-2xl font-extrabold">
                {mode === 'heceleme'
                  ? 'Okuma ve Heceleme Atölyesi'
                  : mode === 'hikayeler'
                  ? 'Hikâyeler ve Masallar'
                  : 'Okuma Atölyesi'}
              </h1>
              <p className="text-xs text-sky-100 font-medium">
                Renkli heceleme, hece büyütme ve hız ayarlı sesli okuma
              </p>
            </div>
          </div>

          {/* Right Header Controls: Renkli Heceleme + Aa+ / Aa- */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => {
                playTapPop(settings.soundEffects);
                onUpdateSettings({ coloredSyllables: !settings.coloredSyllables });
              }}
              className={`tv-focusable inline-flex items-center gap-2 px-3.5 py-2 rounded-2xl text-xs sm:text-sm font-extrabold border-2 transition-colors min-h-[42px] ${
                settings.coloredSyllables
                  ? 'bg-emerald-500 text-white border-white'
                  : 'bg-white text-slate-800 border-sky-200'
              }`}
            >
              <span>Renkli Heceleme: {settings.coloredSyllables ? 'Açık' : 'Kapalı'}</span>
            </button>

            <button
              type="button"
              onClick={() => setTextStepSize((s) => (s < 2 ? ((s + 1) as 0 | 1 | 2) : 2))}
              aria-label="Yazıyı Büyüt"
              className="tv-focusable px-3 py-2 rounded-2xl bg-white text-sky-800 font-display font-extrabold text-sm hover:bg-sky-50 min-h-[42px]"
            >
              Aa +
            </button>
            <button
              type="button"
              onClick={() => setTextStepSize((s) => (s > 0 ? ((s - 1) as 0 | 1 | 2) : 0))}
              aria-label="Yazıyı Küçült"
              className="tv-focusable px-3 py-2 rounded-2xl bg-white text-sky-800 font-display font-extrabold text-sm hover:bg-sky-50 min-h-[42px]"
            >
              Aa -
            </button>
          </div>
        </div>

        {/* Sunny Meadow Featured Reading Stage (Reference Top-Right Layout) */}
        <div className="meadow-stage p-4 sm:p-6 space-y-5">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-center">
            {/* Crisp White Rounded Reading Canvas */}
            <div className="lg:col-span-8 bg-white/95 rounded-[1.75rem] border-2 border-white shadow-lg p-5 sm:p-7 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
                <div>
                  <div className="text-xs font-bold text-sky-700 tabular-nums">
                    {selectedPassage.category} · {selectedPassage.level} · {allWords.length} Kelime
                  </div>
                  <h2 className="font-display text-xl sm:text-2xl font-extrabold text-slate-900">
                    {selectedPassage.title}
                  </h2>
                </div>

                {!isReadingTimed ? (
                  <button
                    type="button"
                    onClick={() => {
                      stopSyncPlayback();
                      setElapsedSec(0);
                      setMissedWordsSet(new Set());
                      setSavedReport(null);
                      setIsReadingTimed(true);
                    }}
                    className="tv-focusable aero-btn inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-amber-50 text-amber-900 border border-amber-300 text-xs font-extrabold hover:bg-amber-100 min-h-[40px]"
                  >
                    <Timer className="w-4 h-4 text-amber-700" />
                    <span>Zamanlı Okuma Başlat</span>
                  </button>
                ) : (
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-sm font-bold text-amber-800 bg-amber-50 px-3 py-1.5 rounded-xl border border-amber-300 tabular-nums">
                      {Math.floor(elapsedSec / 60)}:{String(elapsedSec % 60).padStart(2, '0')}
                    </span>
                    <button
                      type="button"
                      onClick={handleFinishTimedReading}
                      className="tv-focusable aero-btn inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-600 text-white text-xs font-extrabold hover:bg-emerald-700 min-h-[40px]"
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      <span>Okumayı Bitirdim</span>
                    </button>
                  </div>
                )}
              </div>

              {/* Syllabified Paragraphs */}
              <div className="space-y-4 leading-loose">
                {tokenizedParagraphs.map((para) => {
                  const isParaActive = activeSyncKey === `p-${para.pIdx}`;
                  return (
                    <div
                      key={para.pIdx}
                      className={`p-3.5 rounded-2xl transition-colors flex flex-wrap items-center gap-x-3 gap-y-2.5 ${
                        isParaActive ? 'bg-amber-50 ring-2 ring-amber-300' : 'bg-sky-50/40'
                      }`}
                    >
                      {para.words.map((wordObj) => {
                        const isWordActive = activeSyncKey === `w-${wordObj.wordIndex}`;
                        const isMarkedMissed = missedWordsSet.has(wordObj.wordIndex);

                        if (isReadingTimed) {
                          return (
                            <button
                              key={wordObj.wordIndex}
                              type="button"
                              onClick={() => {
                                setMissedWordsSet((prev) => {
                                  const next = new Set(prev);
                                  if (next.has(wordObj.wordIndex)) next.delete(wordObj.wordIndex);
                                  else next.add(wordObj.wordIndex);
                                  return next;
                                });
                              }}
                              className={`px-2 py-1 rounded-xl font-display ${textSizeCls} font-extrabold transition-colors ${
                                isMarkedMissed
                                  ? 'bg-rose-100 text-rose-800 border border-rose-300 line-through'
                                  : 'text-slate-900 hover:bg-white'
                              }`}
                            >
                              {wordObj.rawWord}
                            </button>
                          );
                        }

                        return (
                          <span
                            key={wordObj.wordIndex}
                            className={`inline-flex flex-wrap items-center rounded-xl px-1 py-0.5 transition-all ${
                              isWordActive ? 'bg-amber-200 ring-2 ring-amber-400 scale-105' : ''
                            }`}
                          >
                            {wordObj.syllables.map((syl, sIdx) => {
                              const sylKey = `${wordObj.wordIndex}-${sIdx}`;
                              const isZoomed = zoomedSyllableKey === sylKey;
                              const isSylActive = activeSyncKey === sylKey;
                              const palette = activeColors[sIdx % activeColors.length];

                              return (
                                <button
                                  key={sylKey}
                                  type="button"
                                  onClick={() => {
                                    playTapPop(settings.soundEffects);
                                    setZoomedSyllableKey(isZoomed ? null : sylKey);
                                    onSpeak(syl, 'tr-TR', settings.speechRate);
                                  }}
                                  style={{
                                    color: settings.coloredSyllables ? palette.text : '#0F172A',
                                    backgroundColor: isSylActive
                                      ? '#FDE68A'
                                      : isZoomed && settings.coloredSyllables
                                      ? palette.bg
                                      : 'transparent',
                                    transform:
                                      isZoomed || isSylActive
                                        ? `scale(${settings.syllableScale})`
                                        : 'scale(1)',
                                    transitionDuration: settings.animationsEnabled
                                      ? `${settings.animationSpeedMs}ms`
                                      : '0ms',
                                  }}
                                  className={`tv-focusable inline-block px-0.5 rounded-lg font-display ${textSizeCls} font-extrabold transition-transform cursor-pointer origin-center ${
                                    isZoomed || isSylActive ? 'z-10 shadow-sm ring-1 ring-amber-400 mx-1' : ''
                                  }`}
                                >
                                  {syl}
                                </button>
                              );
                            })}
                            <button
                              type="button"
                              onClick={() =>
                                onSpeak(wordObj.cleanWord || wordObj.rawWord, 'tr-TR', settings.speechRate)
                              }
                              title="Kelimeyi dinle"
                              aria-label={`${wordObj.cleanWord} kelimesini dinle`}
                              className="ml-0.5 text-slate-400 hover:text-sky-600 p-0.5"
                            >
                              <Volume2 className="w-3.5 h-3.5" />
                            </button>
                          </span>
                        );
                      })}
                    </div>
                  );
                })}
              </div>

              <div className="text-xs text-slate-500 font-medium">
                {isReadingTimed
                  ? 'Okurken zorlandığın kelimelere dokunup işaretleyebilir, bitirince "Okumayı Bitirdim" butonuna basabilirsin.'
                  : 'İpucu: Herhangi bir heceye dokunarak büyütebilir ve sesli dinleyebilirsin!'}
              </div>
            </div>

            {/* Right Cute Lamb + Contextual Animal/Child Picture Card */}
            <div className="lg:col-span-4 flex flex-col items-center justify-center gap-3">
              {(() => {
                const illus = getPassageIllustration(selectedPassage);
                return (
                  <div className="w-full rounded-2xl overflow-hidden border-2 border-white shadow-md bg-white">
                    <ResilientImage
                      src={illus.src}
                      alt={illus.alt}
                      className="w-full h-36 sm:h-40 object-cover"
                    />
                  </div>
                );
              })()}

              <CuteLambSvg
                className={`w-32 h-32 sm:w-36 sm:h-36 drop-shadow-md ${
                  settings.animationsEnabled ? 'animate-float-slow' : ''
                }`}
              />

              {/* Circular 3D Glossy Transport Controls + Labels matching Reference */}
              <div className="w-full flex items-center justify-center gap-3.5 flex-wrap">
                <div className="flex flex-col items-center gap-1">
                  <button
                    type="button"
                    disabled={!hasPrev}
                    onClick={() => hasPrev && handleSelectPassage(filteredPassages[curIdx - 1])}
                    className="tv-focusable kid-circle-btn w-14 h-14 text-white flex items-center justify-center disabled:opacity-40"
                    title="Önceki Parça"
                    aria-label="Önceki Parça"
                  >
                    <ArrowLeft className="w-6 h-6" />
                  </button>
                  <span className="text-[11px] font-extrabold text-slate-900 bg-white/80 px-2 py-0.5 rounded-lg">
                    Önceki
                  </span>
                </div>

                <div className="flex flex-col items-center gap-1">
                  <button
                    type="button"
                    onClick={() => handleStartPlayback(false)}
                    className="tv-focusable kid-circle-btn w-16 h-16 text-white flex items-center justify-center"
                    title={isPausedSync ? 'Devam Et' : 'Dinle'}
                    aria-label="Dinle"
                  >
                    <Play className="w-7 h-7 fill-current ml-0.5" />
                  </button>
                  <span className="text-[11px] font-extrabold text-slate-900 bg-white/80 px-2 py-0.5 rounded-lg">
                    Dinle
                  </span>
                </div>

                <div className="flex flex-col items-center gap-1">
                  <button
                    type="button"
                    onClick={handlePausePlayback}
                    className="tv-focusable kid-circle-btn w-14 h-14 text-white flex items-center justify-center"
                    title="Duraklat"
                    aria-label="Duraklat"
                  >
                    <Pause className="w-6 h-6" />
                  </button>
                  <span className="text-[11px] font-extrabold text-slate-900 bg-white/80 px-2 py-0.5 rounded-lg">
                    Duraklat
                  </span>
                </div>

                <div className="flex flex-col items-center gap-1">
                  <button
                    type="button"
                    disabled={!hasNext}
                    onClick={() => hasNext && handleSelectPassage(filteredPassages[curIdx + 1])}
                    className="tv-focusable kid-circle-btn w-14 h-14 text-white flex items-center justify-center disabled:opacity-40"
                    title="Sonraki Parça"
                    aria-label="Sonraki Parça"
                  >
                    <ArrowRight className="w-6 h-6" />
                  </button>
                  <span className="text-[11px] font-extrabold text-slate-900 bg-white/80 px-2 py-0.5 rounded-lg">
                    Sonraki
                  </span>
                </div>
              </div>

              {/* Ses Hızı Card */}
              <div className="w-full bg-white/95 rounded-2xl border-2 border-white p-3.5 shadow-sm space-y-2">
                <div className="flex items-center justify-between text-xs font-extrabold text-slate-800">
                  <span>Ses Hızı</span>
                  <span className="font-mono text-sky-700 tabular-nums">{settings.speechRate.toFixed(2)}x</span>
                </div>
                <input
                  type="range"
                  min="0.6"
                  max="1.25"
                  step="0.05"
                  value={settings.speechRate}
                  onChange={(e) => onUpdateSettings({ speechRate: Number(e.target.value) })}
                  className="w-full accent-sky-600"
                />
                <div className="flex items-center justify-between gap-1">
                  {[
                    { label: 'Yavaş', val: 0.75 },
                    { label: 'Normal', val: 0.95 },
                    { label: 'Hızlı', val: 1.15 },
                  ].map((sp) => (
                    <button
                      key={sp.label}
                      type="button"
                      onClick={() => onUpdateSettings({ speechRate: sp.val })}
                      className={`tv-focusable flex-1 py-1 rounded-lg text-[11px] font-bold border ${
                        Math.abs(settings.speechRate - sp.val) < 0.08
                          ? 'bg-sky-600 text-white border-sky-700'
                          : 'bg-sky-50 text-slate-700 border-sky-200'
                      }`}
                    >
                      {sp.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Syllable Palette, Mode & Zoom Controls */}
      <div className="aero-panel rounded-3xl p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-1.5 bg-sky-50 p-1 rounded-xl border border-sky-200">
            {[
              { id: 'syllable' as const, label: 'Hece Hece' },
              { id: 'word' as const, label: 'Kelime Kelime' },
              { id: 'sentence' as const, label: 'Cümle Cümle' },
              { id: 'full' as const, label: 'Tamamını Oku' },
            ].map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => {
                  stopSyncPlayback();
                  setReadMode(m.id);
                }}
                className={`tv-focusable px-3 py-1.5 rounded-lg text-xs font-bold transition-colors min-h-[36px] ${
                  readMode === m.id ? 'bg-white text-sky-900 shadow-sm' : 'text-slate-600'
                }`}
              >
                {m.label}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Palette className="w-4 h-4 text-sky-700" />
            <span className="text-xs font-bold text-slate-700">Hece Renk Teması:</span>
            {(['classic', 'pastel', 'contrast'] as SyllablePaletteId[]).map((pid) => (
              <button
                key={pid}
                type="button"
                onClick={() => onUpdateSettings({ syllablePalette: pid })}
                className={`tv-focusable px-3 py-1.5 rounded-xl text-xs font-bold border min-h-[36px] ${
                  settings.syllablePalette === pid
                    ? 'bg-sky-600 text-white border-sky-700'
                    : 'bg-white text-slate-700 border-slate-200'
                }`}
              >
                {pid === 'classic' ? 'Canlı' : pid === 'pastel' ? 'Pastel' : 'Kontrast'}
              </button>
            ))}
            <button
              type="button"
              onClick={() => handleStartPlayback(true)}
              className="tv-focusable inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-slate-100 text-slate-800 text-xs font-bold hover:bg-slate-200 min-h-[36px]"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Baştan Oku</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-3 border-t border-slate-100 items-center">
          <label className="flex items-center gap-3 text-xs font-bold text-slate-700">
            <ZoomIn className="w-4 h-4 text-sky-600 shrink-0" />
            <span className="whitespace-nowrap">Hece Büyüklüğü: {settings.syllableScale.toFixed(2)}×</span>
            <input
              type="range"
              min="1.15"
              max="1.65"
              step="0.05"
              value={settings.syllableScale}
              onChange={(e) => onUpdateSettings({ syllableScale: Number(e.target.value) })}
              className="w-full accent-sky-600"
            />
          </label>

          <label className="flex items-center gap-3 text-xs font-bold text-slate-700">
            <Eye className="w-4 h-4 text-emerald-600 shrink-0" />
            <span className="whitespace-nowrap">Animasyon Hızı: {settings.animationSpeedMs} ms</span>
            <input
              type="range"
              min="120"
              max="500"
              step="20"
              value={settings.animationSpeedMs}
              onChange={(e) => onUpdateSettings({ animationSpeedMs: Number(e.target.value) })}
              className="w-full accent-emerald-600"
            />
          </label>
        </div>
      </div>

      {/* Phonics & Custom Word Syllabifier */}
      {mode === 'heceleme' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <div className="aero-panel rounded-3xl p-5 space-y-4">
            <h2 className="font-display text-lg font-extrabold text-slate-900">
              Sesleri Tanı ve Hece Oluştur
            </h2>
            <div className="flex flex-wrap gap-2">
              {PHONICS_ALPHABET.map((letter) => (
                <button
                  key={letter}
                  type="button"
                  onClick={() => {
                    playTapPop(settings.soundEffects);
                    onSpeak(letter);
                  }}
                  className="tv-focusable w-11 h-11 rounded-xl bg-sky-50 border border-sky-200 font-display text-lg font-extrabold text-sky-900 hover:bg-sky-600 hover:text-white transition-colors"
                >
                  {letter}
                </button>
              ))}
            </div>
            <div className="pt-2 border-t border-slate-100 flex flex-wrap gap-2">
              {SYLLABLE_DRILLS.map((d) => (
                <button
                  key={d.syl}
                  type="button"
                  onClick={() => {
                    playTapPop(settings.soundEffects);
                    onSpeak(`${d.parts.join(' ')}. ${d.syl}. ${countSyllableType(d.syl)}`);
                  }}
                  className="tv-focusable px-3.5 py-2 rounded-xl bg-emerald-50 border border-emerald-200 text-sm font-bold text-emerald-900 hover:bg-emerald-100 min-h-[42px]"
                >
                  {d.syl.toUpperCase()} · {countSyllableType(d.syl)}
                </button>
              ))}
            </div>
          </div>

          <div className="aero-panel rounded-3xl p-5 space-y-4">
            <h2 className="font-display text-lg font-extrabold text-slate-900">
              Kendi Kelimeni Hecele ve Büyüt
            </h2>
            <div className="flex gap-2">
              <input
                type="text"
                value={customWord}
                onChange={(e) => setCustomWord(e.target.value.slice(0, 28))}
                placeholder="Örnek: BİLGİSAYAR"
                aria-label="Hecelemek için kelime yazın"
                className="flex-1 px-4 py-2.5 rounded-xl border border-slate-300 font-display font-bold text-base text-slate-900"
              />
              <button
                type="button"
                onClick={() => {
                  const syls = splitTurkishWord(customWord || 'OKULUM');
                  onSpeak(`${syls.join('. ')}. ${customWord}`);
                }}
                className="tv-focusable px-4 py-2.5 rounded-xl bg-sky-600 text-white text-sm font-bold hover:bg-sky-700 min-h-[44px]"
              >
                Sesli Hecele
              </button>
            </div>
            <div className="flex flex-wrap items-center justify-center gap-3 p-4 rounded-2xl bg-sky-50/70 border border-sky-200 min-h-[88px]">
              {splitTurkishWord(customWord.trim() || 'OKULUM').map((syl, i) => {
                const palette = activeColors[i % activeColors.length];
                const key = `custom-${i}`;
                const zoomed = zoomedSyllableKey === key;
                return (
                  <button
                    key={i}
                    type="button"
                    onClick={() => {
                      playTapPop(settings.soundEffects);
                      setZoomedSyllableKey(zoomed ? null : key);
                      onSpeak(syl);
                    }}
                    className="tv-focusable px-4 py-2 rounded-xl font-display text-2xl font-extrabold border transition-transform"
                    style={{
                      color: settings.coloredSyllables ? palette.text : '#0F172A',
                      backgroundColor: settings.coloredSyllables ? palette.bg : '#FFFFFF',
                      borderColor: settings.coloredSyllables ? palette.border : '#CBD5E1',
                      transform: zoomed ? `scale(${settings.syllableScale})` : 'scale(1)',
                      transitionDuration: settings.animationsEnabled ? `${settings.animationSpeedMs}ms` : '0ms',
                    }}
                  >
                    {syl}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Passage Category & List Selector */}
      <div className="aero-panel rounded-3xl p-4 sm:p-5 space-y-3">
        <div className="flex flex-wrap gap-1.5">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => {
                setSelectedCategory(cat);
                const list = cat === 'Tümü' ? passages : passages.filter((p) => p.category === cat);
                if (list.length > 0) handleSelectPassage(list[0]);
              }}
              className={`tv-focusable px-3 py-1.5 rounded-xl text-xs font-semibold border transition-colors min-h-[36px] ${
                selectedCategory === cat
                  ? 'bg-sky-700 text-white border-sky-800'
                  : 'bg-sky-50/60 text-slate-700 border-sky-200 hover:bg-sky-100'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap gap-2 pt-2 border-t border-slate-100">
          {filteredPassages.map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => handleSelectPassage(p)}
              className={`tv-focusable px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold border transition-colors min-h-[42px] ${
                selectedPassage.id === p.id
                  ? 'bg-sky-100 text-sky-900 border-sky-500'
                  : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
              }`}
            >
              {p.title} ({p.level})
            </button>
          ))}
        </div>
      </div>

      {/* Comprehension Questions */}
      <div className="aero-panel rounded-3xl p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="font-display text-lg font-extrabold text-slate-900 flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-sky-600" />
            <span>Metin Sonu Anlama Soruları</span>
          </h3>
          {!showComprehension && (
            <button
              type="button"
              onClick={() => setShowComprehension(true)}
              className="tv-focusable px-4 py-2 rounded-xl bg-sky-600 text-white text-xs sm:text-sm font-bold hover:bg-sky-700 min-h-[40px]"
            >
              Soruları Çöz ve Kaydet
            </button>
          )}
        </div>

        {showComprehension && (
          <div className="space-y-4 animate-pop-in">
            {selectedPassage.comprehension.map((cq, qIdx) => {
              const picked = compAnswers[qIdx];
              return (
                <div key={qIdx} className="p-4 rounded-2xl bg-sky-50/50 border border-sky-200 space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="font-display font-bold text-base text-slate-900">
                      {qIdx + 1}. {cq.question}
                    </div>
                    <button
                      type="button"
                      onClick={() => onSpeak(cq.question)}
                      aria-label="Soruyu dinle"
                      className="tv-focusable p-2 rounded-lg bg-white border border-sky-200 text-sky-700"
                    >
                      <Volume2 className="w-4 h-4" />
                    </button>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {cq.options.map((opt, oIdx) => {
                      const isPicked = picked === oIdx;
                      const isRight = oIdx === cq.correctIndex;
                      return (
                        <button
                          key={oIdx}
                          type="button"
                          onClick={() => {
                            setCompAnswers((prev) => ({ ...prev, [qIdx]: oIdx }));
                            if (isRight) playSuccessChime(settings.soundEffects);
                            else playTryAgainTone(settings.soundEffects);
                          }}
                          className={`tv-focusable p-3 rounded-xl border text-left text-sm font-semibold min-h-[44px] ${
                            picked !== undefined
                              ? isRight
                                ? 'bg-emerald-50 border-emerald-500 text-emerald-900'
                                : isPicked
                                ? 'bg-rose-50 border-rose-400 text-rose-900'
                                : 'bg-white border-slate-200 text-slate-700'
                              : 'bg-white border-slate-200 hover:bg-sky-50 text-slate-900'
                          }`}
                        >
                          {opt}
                        </button>
                      );
                    })}
                  </div>
                  {picked !== undefined && (
                    <div className="text-xs font-medium text-sky-900">{cq.explanation}</div>
                  )}
                </div>
              );
            })}

            <button
              type="button"
              onClick={handleSaveEvaluation}
              className="tv-focusable px-5 py-3 rounded-2xl bg-emerald-600 text-white text-sm font-bold hover:bg-emerald-700 min-h-[48px]"
            >
              Okuma Sonucunu Gelişim Raporuna Kaydet
            </button>

            {savedReport && (
              <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-300 space-y-2 animate-pop-in">
                <div className="font-display font-bold text-base text-emerald-950">
                  Okuma Performansı Kaydedildi
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-sm tabular-nums">
                  <div>
                    <span className="text-xs text-emerald-700 block">Okuma Hızı</span>
                    <strong className="font-mono text-lg text-emerald-950">{savedReport.wpm} kelime/dk</strong>
                  </div>
                  <div>
                    <span className="text-xs text-emerald-700 block">Doğruluk</span>
                    <strong className="font-mono text-lg text-emerald-950">%{savedReport.accuracyPct}</strong>
                  </div>
                  <div>
                    <span className="text-xs text-emerald-700 block">Anlama</span>
                    <strong className="font-mono text-lg text-emerald-950">%{savedReport.comprehensionPct}</strong>
                  </div>
                  <div>
                    <span className="text-xs text-emerald-700 block">Süre</span>
                    <strong className="font-mono text-lg text-emerald-950">{savedReport.durationSec} sn</strong>
                  </div>
                </div>
                {lastPrevAttempt && (
                  <div className="text-xs font-semibold text-emerald-800 pt-1">
                    Önceki okumanla karşılaştırma: Önceki hız {lastPrevAttempt.wpm} kelime/dk, doğruluk %{lastPrevAttempt.accuracyPct} idi.
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
