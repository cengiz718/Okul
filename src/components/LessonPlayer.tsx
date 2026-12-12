import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  CheckCircle2,
  HelpCircle,
  Home,
  RotateCcw,
  Shuffle,
  Star,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { DifficultyLevel, LessonModule } from '../types/education';
import { playSuccessChime, playTapPop, playTryAgainTone } from '../utils/audioSpeech';
import { ConfettiBurst } from './ConfettiBurst';
import { InteractiveSandbox } from './InteractiveSandbox';
import { MascotCharacter, MascotCompanion } from './MascotCompanion';
import { OptionVisualView, VisualStage } from './VisualStage';

interface LessonPlayerProps {
  module: LessonModule;
  autoRead: boolean;
  soundEffects: boolean;
  animationsEnabled: boolean;
  isSpeaking: boolean;
  onSpeak: (text: string, langOverride?: string) => void;
  onStopSpeak: () => void;
  onAnswerRecorded: (
    module: LessonModule,
    questionId: string,
    difficulty: DifficultyLevel,
    isCorrect: boolean,
    durationSec: number
  ) => void;
  onBack: () => void;
}

const OPTION_COLOR_CLASSES = [
  'bg-gradient-to-b from-cyan-400 to-teal-600 text-white border-white',
  'bg-gradient-to-b from-amber-400 to-orange-500 text-white border-white',
  'bg-gradient-to-b from-violet-400 to-purple-600 text-white border-white',
  'bg-gradient-to-b from-sky-400 to-blue-600 text-white border-white',
];

export const LessonPlayer: React.FC<LessonPlayerProps> = ({
  module,
  autoRead,
  soundEffects,
  animationsEnabled,
  isSpeaking,
  onSpeak,
  onStopSpeak,
  onAnswerRecorded,
  onBack,
}) => {
  const [diffFilter, setDiffFilter] = useState<'Tümü' | DifficultyLevel>('Tümü');
  const [shuffled, setShuffled] = useState(false);
  const questions = useMemo(() => {
    const base =
      diffFilter === 'Tümü'
        ? module.questions
        : module.questions.filter((q) => q.difficulty === diffFilter);
    const list = base.length > 0 ? [...base] : [...module.questions];
    if (!shuffled) return list;
    for (let i = list.length - 1; i > 0; i--) {
      const j = (i * 7 + list.length) % (i + 1);
      [list[i], list[j]] = [list[j], list[i]];
    }
    return list;
  }, [module.questions, diffFilter, shuffled]);

  const [qIndex, setQIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [isCorrect, setIsCorrect] = useState<boolean | null>(null);
  const [showSolution, setShowSolution] = useState(false);
  const [showConfetti, setShowConfetti] = useState(false);
  const [sessionScore, setSessionScore] = useState(0);
  const [finished, setFinished] = useState(false);
  const qStartRef = useRef<number>(Date.now());

  const currentQuestion = questions[qIndex] || questions[0];

  const mascotCharacter: MascotCharacter = useMemo(() => {
    if (module.category === 'matematik' || module.category === 'bilim-kesif') return 'robot';
    if (module.category === 'bilsem') return 'fox';
    if (module.category === 'okul-oncesi' || module.category === 'ingilizce') return 'cat';
    return 'owl';
  }, [module.category]);

  useEffect(() => {
    setQIndex(0);
    setSelectedOption(null);
    setIsCorrect(null);
    setShowSolution(false);
    setFinished(false);
    qStartRef.current = Date.now();
  }, [diffFilter, shuffled, module.id]);

  useEffect(() => {
    qStartRef.current = Date.now();
    if (!finished && currentQuestion && autoRead) {
      const timer = setTimeout(() => {
        onSpeak(currentQuestion.spokenText, currentQuestion.speechLang);
      }, 120);
      return () => clearTimeout(timer);
    }
    return undefined;
  }, [qIndex, finished, currentQuestion, autoRead, onSpeak]);

  // Allow quick keyboard/TV remote shortcut 'r' to re-read question aloud
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName || '';
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if ((e.key === 'r' || e.key === 'R') && !finished && currentQuestion) {
        onSpeak(currentQuestion.spokenText, currentQuestion.speechLang);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [finished, currentQuestion, onSpeak]);

  const handleSelectOption = (idx: number) => {
    if (selectedOption !== null && isCorrect) return;
    setSelectedOption(idx);
    const correct = idx === currentQuestion.correctIndex;
    setIsCorrect(correct);
    const dur = Math.max(2, Math.round((Date.now() - qStartRef.current) / 1000));
    onAnswerRecorded(module, currentQuestion.id, currentQuestion.difficulty, correct, dur);

    if (correct) {
      playSuccessChime(soundEffects);
      setShowConfetti(true);
      setShowSolution(true);
      setSessionScore((prev) => prev + 1);
      if (autoRead) {
        onSpeak(`Harika! ${currentQuestion.solutionSummary}`);
      }
      setTimeout(() => setShowConfetti(false), 1000);
    } else {
      playTryAgainTone(soundEffects);
      if (autoRead) {
        onSpeak('Bir kez daha düşünelim veya adım adım çözümü açalım.');
      }
    }
  };

  const handleNext = () => {
    playTapPop(soundEffects);
    onStopSpeak();
    if (qIndex + 1 < questions.length) {
      setQIndex((prev) => prev + 1);
      setSelectedOption(null);
      setIsCorrect(null);
      setShowSolution(false);
      setShowConfetti(false);
    } else {
      setFinished(true);
      if (autoRead) {
        onSpeak(`Tebrikler! ${module.title} bölümünü tamamladın.`);
      }
    }
  };

  const handleRestart = () => {
    playTapPop(soundEffects);
    setQIndex(0);
    setSelectedOption(null);
    setIsCorrect(null);
    setShowSolution(false);
    setFinished(false);
    setSessionScore(0);
  };

  if (finished) {
    return (
      <div className="aero-panel rounded-3xl p-6 sm:p-10 max-w-2xl mx-auto text-center animate-pop-in relative overflow-hidden">
        <ConfettiBurst active={animationsEnabled} />
        <div className="w-20 h-20 rounded-full bg-amber-100 border-2 border-amber-300 flex items-center justify-center mx-auto text-amber-600">
          <Award className="w-10 h-10" />
        </div>
        <h2 className="mt-4 font-display text-2xl sm:text-3xl font-extrabold text-slate-900">
          Harika İş Çıkardın!
        </h2>
        <p className="mt-2 text-slate-600 text-base">
          {module.title} bölümündeki {questions.length} sorudan{' '}
          <strong className="text-emerald-700 tabular-nums">{sessionScore}</strong> tanesini doğru yanıtladın.
        </p>

        <div className="mt-6 flex items-center justify-center gap-2 text-amber-600 font-display text-xl font-bold tabular-nums">
          <Star className="w-6 h-6 fill-amber-400 text-amber-500" />
          <span>+{sessionScore * 10} Yıldız Eklendi</span>
        </div>

        <div className="mt-5 rounded-2xl bg-emerald-50 border border-emerald-200 px-4 py-3 text-xs sm:text-sm text-emerald-950 font-medium">
          Günün Öğüdü: Doğru sözlü, yardımsever ve tüm canlılara merhametli olmak gerçek başarının kalbidir.
        </div>

        <p className="mt-4 text-xs font-semibold text-slate-500">
          Minik Ceylan · Yapımcı: Mehmet Cengiz Akdağ
        </p>

        <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={handleRestart}
            className="tv-focusable inline-flex items-center gap-2 px-5 py-3 rounded-2xl bg-sky-600 text-white font-semibold hover:bg-sky-700 min-h-[48px]"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Tekrar Çöz</span>
          </button>
          <button
            type="button"
            onClick={onBack}
            className="tv-focusable inline-flex items-center gap-2 px-5 py-3 rounded-2xl bg-slate-100 text-slate-800 font-semibold hover:bg-slate-200 min-h-[48px]"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Bölümlere Dön</span>
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-5 pb-20 md:pb-8">
      {/* Glossy Blue Lesson Header matching Reference Matematik Dünyası */}
      <div className="rounded-3xl overflow-hidden border-2 border-white shadow-md bg-white">
        <div className="kid-header-bar px-4 sm:px-6 py-3 text-white flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => {
                onStopSpeak();
                onBack();
              }}
              className="tv-focusable w-10 h-10 rounded-full bg-white text-sky-700 flex items-center justify-center shadow-sm hover:bg-sky-50 shrink-0"
              aria-label="Geri Dön"
            >
              <Home className="w-5 h-5" />
            </button>
            <div>
              <h2 className="font-display text-base sm:text-xl font-extrabold">
                {module.title}
              </h2>
              <div className="text-xs text-sky-100 font-medium tabular-nums">
                Soru {qIndex + 1} / {questions.length} · {currentQuestion.difficulty}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="bg-white/95 text-amber-800 rounded-xl px-3 py-1.5 font-display font-extrabold text-xs sm:text-sm flex items-center gap-1 tabular-nums">
              <Star className="w-4 h-4 fill-amber-400 text-amber-500" />
              <span>{sessionScore * 10}</span>
            </div>

            <button
              type="button"
              onClick={() => {
                if (isSpeaking) onStopSpeak();
                else onSpeak(currentQuestion.spokenText, currentQuestion.speechLang);
              }}
              className={`tv-focusable inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-extrabold border-2 transition-colors min-h-[40px] ${
                isSpeaking
                  ? 'bg-amber-300 text-slate-900 border-white'
                  : 'bg-white text-sky-800 border-white hover:bg-sky-50'
              }`}
            >
              {isSpeaking ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
              <span>{isSpeaking ? 'Durdur' : 'Sesli Oku'}</span>
            </button>
          </div>
        </div>

        {/* Sub-toolbar: Difficulty Filter, Shuffle, Question Selector */}
        <div className="px-4 py-2.5 bg-sky-50/70 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-1 bg-white p-1 rounded-xl border border-sky-200">
            {(['Tümü', 'Kolay', 'Orta', 'Zor'] as const).map((lvl) => (
              <button
                key={lvl}
                type="button"
                onClick={() => setDiffFilter(lvl)}
                className={`tv-focusable px-2.5 py-1 rounded-lg text-xs font-bold min-h-[30px] ${
                  diffFilter === lvl ? 'bg-sky-600 text-white' : 'text-slate-600'
                }`}
              >
                {lvl}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                playTapPop(soundEffects);
                setShuffled((s) => !s);
              }}
              className={`tv-focusable inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold border min-h-[36px] ${
                shuffled
                  ? 'bg-indigo-100 text-indigo-800 border-indigo-300'
                  : 'bg-white text-slate-700 border-slate-200'
              }`}
            >
              <Shuffle className="w-3.5 h-3.5" />
              <span>Karıştır</span>
            </button>

            <select
              aria-label="Soru Seç"
              value={qIndex}
              onChange={(e) => {
                playTapPop(soundEffects);
                onStopSpeak();
                setQIndex(Number(e.target.value));
                setSelectedOption(null);
                setIsCorrect(null);
                setShowSolution(false);
                setShowConfetti(false);
              }}
              className="tv-focusable rounded-xl border border-sky-200 bg-white px-2.5 py-1.5 text-xs font-bold text-slate-800 min-h-[36px]"
            >
              {questions.map((_, i) => (
                <option key={i} value={i}>
                  Soru {i + 1} / {questions.length}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {module.sandbox && module.sandbox !== 'none' && (
        <InteractiveSandbox
          mode={module.sandbox}
          onSpeak={onSpeak}
          soundEffects={soundEffects}
        />
      )}

      {/* Meadow Stage + Colorful Glossy Answer Tiles */}
      <div className="relative meadow-stage max-w-full overflow-x-clip rounded-[2rem] border-4 border-white shadow-lg p-3.5 sm:p-5 lg:p-6 animate-pop-in space-y-4 sm:space-y-5">
        <ConfettiBurst active={showConfetti && animationsEnabled} />

        {/* Warm Golden Question Banner */}
        <div className="max-w-4xl mx-auto w-full rounded-2xl bg-gradient-to-b from-amber-300 to-amber-400 border-2 border-white shadow-md px-4 sm:px-5 py-2.5 sm:py-3 text-center">
          <div className="text-[11px] font-extrabold text-amber-950 uppercase tracking-wide break-words">
            {currentQuestion.title}
          </div>
          <h3 className="font-display text-base sm:text-xl lg:text-2xl font-black text-slate-900 leading-snug break-words">
            {currentQuestion.questionText}
          </h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 lg:gap-5 items-start">
          <div className="md:col-span-6 min-w-0 space-y-3">
            <div className="w-full max-w-full overflow-hidden bg-white/95 rounded-3xl border-2 border-white shadow-sm p-3 sm:p-5 flex flex-col items-center justify-center min-h-[200px] sm:min-h-[250px]">
              <div className="w-full max-w-full flex items-center justify-center overflow-x-auto">
                <VisualStage visual={currentQuestion.visual} />
              </div>
            </div>
            <MascotCompanion
              compact
              character={mascotCharacter}
              animationsEnabled={animationsEnabled}
              mood={
                selectedOption === null
                  ? 'guide'
                  : isCorrect
                  ? 'happy'
                  : 'encourage'
              }
              message={
                selectedOption === null
                  ? 'Soruyu dikkatle incele, doğru olduğunu düşündüğün kutuya dokun!'
                  : isCorrect
                  ? 'Harikasın! Doğru cevabı buldun ve alkışı hak ettin!'
                  : 'Sorun değil, adım adım çözüme bakarak tekrar deneyebilirsin!'
              }
              onSpeak={onSpeak}
            />
          </div>

          <div className="md:col-span-6 min-w-0 space-y-4">
            {/* Chunky Glossy Colorful Answer Buttons matching Reference */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 min-w-0">
              {currentQuestion.options.map((opt, idx) => {
                const isSelected = selectedOption === idx;
                const isCorrectChoice = idx === currentQuestion.correctIndex;
                let tileStyle = OPTION_COLOR_CLASSES[idx % OPTION_COLOR_CLASSES.length];

                if (selectedOption !== null) {
                  if (isCorrectChoice && (isCorrect || showSolution)) {
                    tileStyle = 'bg-gradient-to-b from-emerald-400 to-emerald-600 text-white border-white ring-4 ring-emerald-200';
                  } else if (isSelected && !isCorrect) {
                    tileStyle = 'bg-gradient-to-b from-rose-400 to-rose-600 text-white border-white animate-shake-gentle';
                  } else {
                    tileStyle = 'bg-white/90 text-slate-700 border-white';
                  }
                }

                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => handleSelectOption(idx)}
                    className={`tv-focusable kid-tile w-full min-w-0 min-h-[72px] p-3 rounded-3xl flex items-center gap-2.5 text-left ${tileStyle}`}
                  >
                    <span className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-white/95 font-display font-black text-sm sm:text-base flex items-center justify-center shrink-0 text-slate-900 shadow-sm">
                      {String.fromCharCode(65 + idx)}
                    </span>
                    <div className="flex-1 min-w-0 flex items-center justify-center overflow-hidden">
                      {opt.visual ? (
                        <div className="bg-white/90 rounded-xl px-2 py-1 max-w-full overflow-hidden">
                          <OptionVisualView visual={opt.visual} />
                        </div>
                      ) : (
                        <span className="font-display font-extrabold text-sm sm:text-base lg:text-lg leading-snug text-center break-words hyphens-auto w-full">
                          {opt.label}
                        </span>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>

            {selectedOption !== null && (
              <div
                className={`p-3.5 rounded-2xl border-2 flex flex-wrap items-center justify-between gap-3 bg-white/95 ${
                  isCorrect ? 'border-emerald-400 text-emerald-900' : 'border-amber-400 text-amber-900'
                }`}
              >
                <div className="flex items-center gap-2 font-bold text-sm sm:text-base">
                  {isCorrect ? (
                    <>
                      <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                      <span>Tebrikler! Doğru cevap!</span>
                    </>
                  ) : (
                    <>
                      <HelpCircle className="w-5 h-5 text-amber-600 shrink-0" />
                      <span>Tekrar dene veya çözümü aç!</span>
                    </>
                  )}
                </div>

                {!showSolution && (
                  <button
                    type="button"
                    onClick={() => setShowSolution(true)}
                    className="tv-focusable px-3.5 py-2 rounded-xl bg-amber-100 border border-amber-300 text-xs font-bold text-amber-900 hover:bg-amber-200 min-h-[38px]"
                  >
                    Çözümü Göster
                  </button>
                )}
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
              <button
                type="button"
                onClick={() => {
                  const next = !showSolution;
                  setShowSolution(next);
                  if (next) {
                    onSpeak(
                      `${currentQuestion.solutionSummary} ${currentQuestion.solutionSteps.join(' ')}`
                    );
                  }
                }}
                className="tv-focusable inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/95 text-slate-800 text-xs sm:text-sm font-bold hover:bg-white shadow-sm min-h-[44px]"
              >
                <HelpCircle className="w-4 h-4 text-sky-600" />
                <span>{showSolution ? 'Çözümü Gizle' : 'Adım Adım Çözüm'}</span>
              </button>

              <div className="flex items-center gap-2">
                {qIndex > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      playTapPop(soundEffects);
                      onStopSpeak();
                      setQIndex((prev) => Math.max(0, prev - 1));
                      setSelectedOption(null);
                      setIsCorrect(null);
                      setShowSolution(false);
                      setShowConfetti(false);
                    }}
                    className="tv-focusable inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-white/95 text-slate-800 text-sm font-bold hover:bg-white shadow-sm min-h-[44px]"
                  >
                    <ArrowLeft className="w-4 h-4" />
                    <span>Önceki</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={handleNext}
                  className="tv-focusable kid-tile rounded-xl px-5 py-2.5 bg-gradient-to-b from-sky-500 to-blue-600 text-white text-sm font-extrabold inline-flex items-center gap-2 min-h-[44px]"
                >
                  <span>{qIndex + 1 < questions.length ? 'Sonraki Soru' : 'Bölümü Bitir'}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>

            {showSolution && (
              <div className="bg-white/95 rounded-2xl border-2 border-sky-300 p-4 space-y-2 animate-pop-in">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-display font-bold text-sm text-sky-900">
                    {currentQuestion.solutionSummary}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      onSpeak(
                        `${currentQuestion.solutionSummary} ${currentQuestion.solutionSteps.join(' ')}`
                      )
                    }
                    className="tv-focusable inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-sky-50 border border-sky-200 text-xs font-bold text-sky-800 hover:bg-sky-100 min-h-[36px]"
                  >
                    <Volume2 className="w-3.5 h-3.5" />
                    <span>Çözümü Dinle</span>
                  </button>
                </div>
                <ul className="space-y-1.5 text-sm text-slate-800">
                  {currentQuestion.solutionSteps.map((step, i) => (
                    <li key={i} className="leading-relaxed">
                      {step}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
