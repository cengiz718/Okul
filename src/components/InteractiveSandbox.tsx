import React, { useEffect, useRef, useState } from 'react';
import {
  Minus,
  Music,
  Pause,
  Play,
  Plus,
  RotateCcw,
  Sparkles,
  Volume2,
} from 'lucide-react';
import { SandboxMode, SceneObjectKind, ShapeKind } from '../types/education';
import {
  playAnimalTone,
  playRhythmicNote,
  playSuccessChime,
  playTapPop,
} from '../utils/audioSpeech';
import { SceneObjectSVG, ShapeGlyphView } from './VisualStage';
import { PICTURE_CARDS, ResilientImage } from './AnimalBabyGallery';

interface InteractiveSandboxProps {
  mode: SandboxMode;
  onSpeak: (text: string) => void;
  soundEffects: boolean;
}

const SYLLABLES_LIST = [
  { word: 'KELEBEK', parts: ['KE', 'LE', 'BEK'], color: '#DC2626' },
  { word: 'OKUL', parts: ['O', 'KUL'], color: '#2563EB' },
  { word: 'KİTAP', parts: ['Kİ', 'TAP'], color: '#059669' },
  { word: 'GÜNEŞ', parts: ['GÜ', 'NEŞ'], color: '#D97706' },
  { word: 'ARKADAŞ', parts: ['AR', 'KA', 'DAŞ'], color: '#7C3AED' },
  { word: 'ÇİÇEK', parts: ['Çİ', 'ÇEK'], color: '#EC4899' },
];

const ANIMALS: { kind: SceneObjectKind; name: string; color: string; fact: string }[] = [
  { kind: 'cat', name: 'Kedi', color: '#F59E0B', fact: 'Kedi miyav der ve süt içmeyi çok sever.' },
  { kind: 'owl', name: 'Baykuş', color: '#1D4ED8', fact: 'Baykuş geceleri uyanık kalır ve çok iyi görür.' },
  { kind: 'elephant', name: 'Fil', color: '#0284C7', fact: 'Fil çok büyüktür, uzun hortumuyla su içer.' },
  { kind: 'bunny', name: 'Tavşan', color: '#EC4899', fact: 'Tavşan zıplayarak yürür ve havuç yer.' },
  { kind: 'fox', name: 'Tilki', color: '#EA580C', fact: 'Tilki ormanda yaşar ve çok hızlı koşar.' },
  { kind: 'fish', name: 'Balık', color: '#0891B2', fact: 'Balık denizde yüzgeçleriyle yüzer.' },
  { kind: 'butterfly', name: 'Kelebek', color: '#8B5CF6', fact: 'Kelebek rengârenk kanatlarıyla çiçeklerin üzerine konar.' },
];

const ANIMATED_SHAPES: { shape: ShapeKind; name: string; color: string; info: string }[] = [
  { shape: 'circle', name: 'Daire', color: '#2563EB', info: 'Daire yuvarlaktır, hiç kenarı ve köşesi yoktur.' },
  { shape: 'triangle', name: 'Üçgen', color: '#059669', info: 'Üçgenin üç kenarı ve üç köşesi vardır.' },
  { shape: 'square', name: 'Kare', color: '#DC2626', info: 'Karenin dört eşit kenarı ve dört köşesi vardır.' },
  { shape: 'star', name: 'Yıldız', color: '#F59E0B', info: 'Yıldız gökyüzünde parlar ve sivri uçları vardır.' },
  { shape: 'heart', name: 'Kalp', color: '#EC4899', info: 'Kalp sevgiyi ve şefkati simgeler.' },
  { shape: 'hexagon', name: 'Altıgen', color: '#7C3AED', info: 'Altıgenin altı kenarı vardır, arı peteğine benzer.' },
];

export const InteractiveSandbox: React.FC<InteractiveSandboxProps> = ({
  mode,
  onSpeak,
  soundEffects,
}) => {
  // Math abacus & 4-operations + rhythmic counting state
  const [mathTab, setMathTab] = useState<'ops' | 'rhythmic'>('ops');
  const [leftNum, setLeftNum] = useState(4);
  const [rightNum, setRightNum] = useState(3);
  const [op, setOp] = useState<'+' | '-' | '×' | '÷'>('+');
  const [opAnimTick, setOpAnimTick] = useState(0);

  // Rhythmic counting state
  const [rhythmStep, setRhythmStep] = useState<1 | 2 | 3 | 4 | 5 | 10>(2);
  const [rhythmDir, setRhythmDir] = useState<'forward' | 'backward'>('forward');
  const [activeRhythmIdx, setActiveRhythmIdx] = useState<number>(-1);
  const [isPlayingRhythm, setIsPlayingRhythm] = useState(false);
  const rhythmTimerRef = useRef<number | null>(null);

  // Counting garden & animated shapes state
  const [countLit, setCountLit] = useState(3);
  const [activeShapeIdx, setActiveShapeIdx] = useState<number | null>(null);

  // Color lab state
  const [color1, setColor1] = useState<'red' | 'yellow' | 'blue'>('yellow');
  const [color2, setColor2] = useState<'red' | 'yellow' | 'blue'>('blue');

  // Syllable lab state
  const [selectedWordIdx, setSelectedWordIdx] = useState(0);

  // Clock lab state
  const [labHour, setLabHour] = useState(3);
  const [labMin, setLabMin] = useState<0 | 30>(0);

  useEffect(() => {
    return () => {
      if (rhythmTimerRef.current) window.clearTimeout(rhythmTimerRef.current);
    };
  }, []);

  if (mode === 'none') return null;

  if (mode === 'math-abacus') {
    const baseNums = Array.from({ length: 10 }, (_, i) => (i + 1) * rhythmStep);
    const rhythmNumbers = rhythmDir === 'forward' ? baseNums : [...baseNums].reverse();

    const stopRhythm = () => {
      if (rhythmTimerRef.current) {
        window.clearTimeout(rhythmTimerRef.current);
        rhythmTimerRef.current = null;
      }
      setIsPlayingRhythm(false);
      setActiveRhythmIdx(-1);
    };

    const runRhythmStep = (idx: number, nums: number[], reverse: boolean) => {
      if (idx >= nums.length) {
        playSuccessChime(soundEffects);
        stopRhythm();
        return;
      }
      setActiveRhythmIdx(idx);
      playRhythmicNote(idx, reverse, soundEffects);
      onSpeak(`${nums[idx]}`);
      rhythmTimerRef.current = window.setTimeout(() => {
        runRhythmStep(idx + 1, nums, reverse);
      }, 950);
    };

    const startRhythm = () => {
      stopRhythm();
      setIsPlayingRhythm(true);
      runRhythmStep(0, rhythmNumbers, rhythmDir === 'backward');
    };

    // Animated 4-operation values
    const safeRight = op === '÷' ? Math.max(1, Math.min(5, rightNum)) : rightNum;
    const divDividend = op === '÷' ? safeRight * Math.max(1, Math.min(5, leftNum)) : leftNum;
    const displayLeft = op === '÷' ? divDividend : leftNum;
    const opResult =
      op === '+'
        ? leftNum + rightNum
        : op === '-'
        ? Math.max(0, leftNum - rightNum)
        : op === '×'
        ? leftNum * Math.min(5, rightNum)
        : Math.floor(divDividend / safeRight);

    const speakOpSentence = () => {
      if (op === '+') {
        onSpeak(`${leftNum} artı ${rightNum} eşittir ${opResult}. İki grup birleşir.`);
      } else if (op === '-') {
        onSpeak(`${leftNum} eksi ${rightNum} eşittir ${opResult}. Geriye ${opResult} tane kalır.`);
      } else if (op === '×') {
        const groups = Math.min(5, rightNum);
        onSpeak(`${leftNum} çarpı ${groups} eşittir ${opResult}. Yani ${groups} tane ${leftNum} toplandı.`);
      } else {
        onSpeak(`${divDividend} bölü ${safeRight} eşittir ${opResult}. ${divDividend} elma ${safeRight} sepete eşit paylaştırıldı.`);
      }
    };

    return (
      <div className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="font-display text-lg font-bold text-slate-900">
              Animasyonlu Matematik &amp; Müzikli Ritmik Sayma
            </h3>
            <p className="text-xs text-slate-600">
              Toplama, çıkarma, çarpma, bölmeyi görerek ve ileri-geri ritmik saymayı müzikle öğren
            </p>
          </div>

          <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl">
            <button
              type="button"
              onClick={() => {
                playTapPop(soundEffects);
                stopRhythm();
                setMathTab('ops');
              }}
              className={`tv-focusable px-3 py-1.5 rounded-lg text-xs font-bold min-h-[36px] ${
                mathTab === 'ops' ? 'bg-white text-blue-700 shadow-sm' : 'text-slate-600'
              }`}
            >
              Animasyonlu 4 İşlem
            </button>
            <button
              type="button"
              onClick={() => {
                playTapPop(soundEffects);
                setMathTab('rhythmic');
              }}
              className={`tv-focusable inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold min-h-[36px] ${
                mathTab === 'rhythmic' ? 'bg-white text-emerald-700 shadow-sm' : 'text-slate-600'
              }`}
            >
              <Music className="w-3.5 h-3.5" />
              <span>Müzikli Ritmik Sayma</span>
            </button>
          </div>
        </div>

        {mathTab === 'ops' ? (
          <div className="space-y-4 animate-pop-in">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 items-center">
              <div className="flex items-center justify-between bg-slate-50 p-2.5 rounded-xl border border-slate-200">
                <button
                  type="button"
                  onClick={() => {
                    playTapPop(soundEffects);
                    setLeftNum((v) => Math.max(1, v - 1));
                    setOpAnimTick((t) => t + 1);
                  }}
                  aria-label="Birinci sayıyı azalt"
                  className="tv-focusable w-10 h-10 rounded-xl bg-white border border-slate-200 flex items-center justify-center hover:bg-slate-100"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <div className="text-center">
                  <span className="block text-[10px] font-bold text-slate-400">
                    {op === '÷' ? 'PAY' : '1. SAYI'}
                  </span>
                  <span className="font-mono text-2xl font-extrabold text-blue-700 tabular-nums">
                    {displayLeft}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    playTapPop(soundEffects);
                    setLeftNum((v) => Math.min(op === '×' ? 6 : 10, v + 1));
                    setOpAnimTick((t) => t + 1);
                  }}
                  aria-label="Birinci sayıyı artır"
                  className="tv-focusable w-10 h-10 rounded-xl bg-white border border-slate-200 flex items-center justify-center hover:bg-slate-100"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>

              <div className="flex items-center justify-center gap-1.5">
                {(['+', '-', '×', '÷'] as const).map((sym) => (
                  <button
                    key={sym}
                    type="button"
                    onClick={() => {
                      playTapPop(soundEffects);
                      setOp(sym);
                      setOpAnimTick((t) => t + 1);
                    }}
                    className={`tv-focusable min-w-[46px] min-h-[44px] rounded-xl font-display text-xl font-extrabold border transition-transform active:scale-95 ${
                      op === sym
                        ? 'bg-blue-600 text-white border-blue-700 scale-105'
                        : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    {sym === '-' ? '−' : sym}
                  </button>
                ))}
              </div>

              <div className="flex items-center justify-between bg-slate-50 p-2.5 rounded-xl border border-slate-200">
                <button
                  type="button"
                  onClick={() => {
                    playTapPop(soundEffects);
                    setRightNum((v) => Math.max(1, v - 1));
                    setOpAnimTick((t) => t + 1);
                  }}
                  aria-label="İkinci sayıyı azalt"
                  className="tv-focusable w-10 h-10 rounded-xl bg-white border border-slate-200 flex items-center justify-center hover:bg-slate-100"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <div className="text-center">
                  <span className="block text-[10px] font-bold text-slate-400">
                    {op === '÷' ? 'SEPET' : op === '×' ? 'GRUP' : '2. SAYI'}
                  </span>
                  <span className="font-mono text-2xl font-extrabold text-amber-700 tabular-nums">
                    {op === '×' ? Math.min(5, rightNum) : safeRight}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    playTapPop(soundEffects);
                    setRightNum((v) => Math.min(op === '×' || op === '÷' ? 5 : 10, v + 1));
                    setOpAnimTick((t) => t + 1);
                  }}
                  aria-label="İkinci sayıyı artır"
                  className="tv-focusable w-10 h-10 rounded-xl bg-white border border-slate-200 flex items-center justify-center hover:bg-slate-100"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Animated Visual Stage for +, -, ×, ÷ */}
            <div
              key={`${op}-${leftNum}-${rightNum}-${opAnimTick}`}
              className="bg-slate-50 p-4 rounded-2xl border border-slate-200 space-y-3 animate-pop-in"
            >
              {op === '×' ? (
                <div className="flex flex-wrap items-center justify-center gap-3">
                  {Array.from({ length: Math.min(5, rightNum) }).map((_, gIdx) => (
                    <div
                      key={gIdx}
                      className="p-2.5 rounded-xl bg-white border-2 border-emerald-300 flex flex-wrap gap-1 max-w-[120px] justify-center animate-bounce-soft"
                      style={{ animationDelay: `${gIdx * 120}ms` }}
                    >
                      {Array.from({ length: leftNum }).map((__, iIdx) => (
                        <span
                          key={iIdx}
                          className="w-5 h-5 rounded-full bg-emerald-500 text-white text-[10px] font-bold flex items-center justify-center"
                        >
                          ★
                        </span>
                      ))}
                    </div>
                  ))}
                </div>
              ) : op === '÷' ? (
                <div className="flex flex-wrap items-center justify-center gap-3">
                  {Array.from({ length: safeRight }).map((_, bIdx) => (
                    <div
                      key={bIdx}
                      className="p-2.5 rounded-xl bg-amber-50 border-2 border-amber-400 flex flex-col items-center gap-1 min-w-[84px]"
                    >
                      <span className="text-[11px] font-bold text-amber-800">{bIdx + 1}. Sepet</span>
                      <div className="flex flex-wrap gap-1 justify-center">
                        {Array.from({ length: opResult }).map((__, iIdx) => (
                          <span
                            key={iIdx}
                            className="w-5 h-5 rounded-full bg-rose-500 border border-rose-700 animate-pulse-gentle"
                          />
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="flex flex-wrap items-center justify-center gap-2">
                  {Array.from({ length: leftNum }).map((_, i) => {
                    const removed = op === '-' && i >= leftNum - rightNum;
                    return (
                      <span
                        key={i}
                        className={`w-7 h-7 rounded-full border inline-flex items-center justify-center text-xs font-bold transition-all ${
                          removed
                            ? 'bg-rose-100 border-rose-300 text-rose-600 line-through opacity-50'
                            : 'bg-blue-500 border-blue-700 text-white animate-bounce-soft'
                        }`}
                        style={{ animationDelay: `${(i % 5) * 80}ms` }}
                      >
                        {i + 1}
                      </span>
                    );
                  })}
                  {op === '+' && (
                    <>
                      <span className="font-display text-2xl font-extrabold text-emerald-600 mx-1">+</span>
                      {Array.from({ length: rightNum }).map((_, i) => (
                        <span
                          key={`r-${i}`}
                          className="w-7 h-7 rounded-full bg-amber-400 border border-amber-600 text-slate-900 inline-flex items-center justify-center text-xs font-bold animate-bounce-soft"
                          style={{ animationDelay: `${(i % 5) * 90}ms` }}
                        >
                          {i + 1}
                        </span>
                      ))}
                    </>
                  )}
                </div>
              )}

              <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-200">
                <div className="font-mono text-lg sm:text-xl font-extrabold text-slate-900 tabular-nums">
                  {displayLeft} {op === '-' ? '−' : op} {op === '×' ? Math.min(5, rightNum) : safeRight} ={' '}
                  <span className="text-blue-700">{opResult}</span>
                </div>
                <button
                  type="button"
                  onClick={speakOpSentence}
                  className="tv-focusable inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-blue-600 text-white text-xs font-bold hover:bg-blue-700 min-h-[40px]"
                >
                  <Volume2 className="w-4 h-4" />
                  <span>Animasyonu Sesli Anlat</span>
                </button>
              </div>
            </div>
          </div>
        ) : (
          <div className="space-y-4 animate-pop-in">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-1.5">
                {([1, 2, 3, 4, 5, 10] as const).map((step) => (
                  <button
                    key={step}
                    type="button"
                    onClick={() => {
                      stopRhythm();
                      playTapPop(soundEffects);
                      setRhythmStep(step);
                    }}
                    className={`tv-focusable px-3 py-1.5 rounded-xl text-xs font-bold border min-h-[38px] ${
                      rhythmStep === step
                        ? 'bg-emerald-600 text-white border-emerald-700'
                        : 'bg-slate-50 text-slate-700 border-slate-200'
                    }`}
                  >
                    {step}’{step === 2 || step === 3 || step === 4 ? 'şer' : step === 1 ? 'er' : 'ar'}
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-2">
                <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl">
                  <button
                    type="button"
                    onClick={() => {
                      stopRhythm();
                      setRhythmDir('forward');
                    }}
                    className={`tv-focusable px-3 py-1 rounded-lg text-xs font-bold min-h-[34px] ${
                      rhythmDir === 'forward' ? 'bg-white text-blue-700 shadow-sm' : 'text-slate-600'
                    }`}
                  >
                    İleriye Doğru ➔
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      stopRhythm();
                      setRhythmDir('backward');
                    }}
                    className={`tv-focusable px-3 py-1 rounded-lg text-xs font-bold min-h-[34px] ${
                      rhythmDir === 'backward' ? 'bg-white text-rose-700 shadow-sm' : 'text-slate-600'
                    }`}
                  >
                    ⬅ Geriye Doğru
                  </button>
                </div>

                {!isPlayingRhythm ? (
                  <button
                    type="button"
                    onClick={startRhythm}
                    className="tv-focusable inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-amber-500 text-white text-xs font-bold hover:bg-amber-600 min-h-[40px]"
                  >
                    <Play className="w-4 h-4" />
                    <span>Müzikle Çal</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={stopRhythm}
                    className="tv-focusable inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-rose-600 text-white text-xs font-bold min-h-[40px]"
                  >
                    <Pause className="w-4 h-4" />
                    <span>Durdur</span>
                  </button>
                )}
              </div>
            </div>

            <div className="grid grid-cols-5 sm:grid-cols-10 gap-2">
              {rhythmNumbers.map((num, idx) => {
                const isActive = activeRhythmIdx === idx;
                return (
                  <button
                    key={`${num}-${idx}`}
                    type="button"
                    onClick={() => {
                      setActiveRhythmIdx(idx);
                      playRhythmicNote(idx, rhythmDir === 'backward', soundEffects);
                      onSpeak(`${num}`);
                    }}
                    className={`tv-focusable h-14 rounded-2xl font-display text-lg font-extrabold border-2 transition-all tabular-nums ${
                      isActive
                        ? 'bg-amber-400 text-slate-900 border-amber-600 scale-110 animate-bounce-soft shadow-md'
                        : 'bg-slate-50 text-slate-800 border-slate-200 hover:bg-emerald-50 hover:border-emerald-300'
                    }`}
                  >
                    {num}
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>
    );
  }

  if (mode === 'syllable-lab') {
    const active = SYLLABLES_LIST[selectedWordIdx];
    return (
      <div className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <div>
            <h3 className="font-display text-lg font-bold text-slate-900">
              Etkileşimli Hece Laboratuvarı
            </h3>
            <p className="text-xs text-slate-600">
              Kelimelere dokun ve hecelerini sesli dinle
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              playTapPop(soundEffects);
              onSpeak(`${active.parts.join('. ')}. ${active.word}. ${active.parts.length} hece.`);
            }}
            className="tv-focusable inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-rose-600 text-white text-xs font-semibold hover:bg-rose-700 min-h-[44px]"
          >
            <Volume2 className="w-4 h-4" />
            Hecele ve Oku
          </button>
        </div>

        <div className="flex flex-wrap gap-2 mb-4">
          {SYLLABLES_LIST.map((item, idx) => (
            <button
              key={item.word}
              type="button"
              onClick={() => {
                playTapPop(soundEffects);
                setSelectedWordIdx(idx);
                onSpeak(`${item.parts.join(', ')}. ${item.word}`);
              }}
              className={`tv-focusable px-3.5 py-2 rounded-xl text-sm font-bold border transition-colors min-h-[44px] ${
                selectedWordIdx === idx
                  ? 'bg-slate-900 text-white border-slate-900'
                  : 'bg-slate-50 text-slate-800 border-slate-200 hover:bg-slate-100'
              }`}
            >
              {item.word}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center justify-center gap-2.5 bg-slate-50 p-4 rounded-xl border border-slate-200">
          {active.parts.map((part, i) => (
            <button
              key={i}
              type="button"
              onClick={() => {
                playTapPop(soundEffects);
                onSpeak(part);
              }}
              className="tv-focusable px-4 py-2.5 rounded-xl bg-white border-2 font-display text-xl font-extrabold text-slate-900 hover:scale-110 transition-transform min-h-[48px]"
              style={{ borderColor: active.color }}
            >
              {part}
            </button>
          ))}
          <span className="text-sm font-bold text-slate-600 ml-2">
            ({active.parts.length} Hece)
          </span>
        </div>
      </div>
    );
  }

  if (mode === 'counting-garden') {
    return (
      <div className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 space-y-5">
        <div>
          <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
            <div>
              <h3 className="font-display text-lg font-bold text-slate-900">
                Müzikli Dokun ve Say Bahçesi (1–10)
              </h3>
              <p className="text-xs text-slate-600">
                Her sayıya dokundukça notalarla birlikte 10’a kadar sesli sayabilirsin
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                playTapPop(soundEffects);
                setCountLit(1);
                onSpeak('1');
              }}
              className="tv-focusable inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-100 text-slate-700 text-xs font-semibold hover:bg-slate-200 min-h-[44px]"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Sıfırla
            </button>
          </div>

          <div className="grid grid-cols-5 gap-2 sm:gap-3">
            {Array.from({ length: 10 }, (_, i) => i + 1).map((num) => {
              const active = num <= countLit;
              return (
                <button
                  key={num}
                  type="button"
                  onClick={() => {
                    playRhythmicNote(num - 1, false, soundEffects);
                    setCountLit(num);
                    onSpeak(`${num}`);
                  }}
                  className={`tv-focusable h-14 sm:h-16 rounded-2xl font-display text-xl font-extrabold border transition-transform active:scale-95 tabular-nums ${
                    active
                      ? 'bg-amber-400 text-slate-900 border-amber-500 animate-pop-in'
                      : 'bg-slate-50 text-slate-400 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  {num}
                </button>
              );
            })}
          </div>
        </div>

        {/* Animated Shape Recognition Showcase */}
        <div className="pt-4 border-t border-slate-100 space-y-3">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-violet-600" />
            <h4 className="font-display text-base font-extrabold text-slate-900">
              Animasyonlu Şekilleri Tanı ve Dokun
            </h4>
          </div>
          <div className="grid grid-cols-3 sm:grid-cols-6 gap-2.5">
            {ANIMATED_SHAPES.map((s, idx) => {
              const selected = activeShapeIdx === idx;
              return (
                <button
                  key={s.shape}
                  type="button"
                  onClick={() => {
                    playSuccessChime(soundEffects);
                    setActiveShapeIdx(idx);
                    onSpeak(`${s.name}. ${s.info}`);
                  }}
                  className={`tv-focusable p-3 rounded-2xl border-2 flex flex-col items-center justify-center gap-1.5 transition-all ${
                    selected
                      ? 'bg-violet-50 border-violet-500 scale-105'
                      : 'bg-slate-50 border-slate-200 hover:bg-white hover:border-blue-300'
                  }`}
                >
                  <div className={selected ? 'animate-bounce-soft' : 'animate-float-slow'}>
                    <ShapeGlyphView glyph={{ shape: s.shape, color: s.color }} boxSize={48} />
                  </div>
                  <span className="text-xs font-bold text-slate-900">{s.name}</span>
                </button>
              );
            })}
          </div>
          {activeShapeIdx !== null && (
            <div className="text-xs sm:text-sm font-semibold text-violet-900 bg-violet-50 border border-violet-200 rounded-xl px-3.5 py-2 animate-pop-in">
              {ANIMATED_SHAPES[activeShapeIdx].info}
            </div>
          )}
        </div>
      </div>
    );
  }

  if (mode === 'color-lab') {
    const colorMap = {
      red: { name: 'Kırmızı', hex: '#DC2626' },
      yellow: { name: 'Sarı', hex: '#FACC15' },
      blue: { name: 'Mavi', hex: '#2563EB' },
    };

    const getMixResult = () => {
      const pair = [color1, color2].sort().join('+');
      if (pair === 'blue+yellow') return { name: 'Yeşil', hex: '#059669' };
      if (pair === 'red+yellow') return { name: 'Turuncu', hex: '#F97316' };
      if (pair === 'blue+red') return { name: 'Mor', hex: '#7C3AED' };
      return colorMap[color1];
    };

    const res = getMixResult();

    return (
      <div className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
          <div>
            <h3 className="font-display text-lg font-bold text-slate-900">
              Etkileşimli Renk Karıştırma Atölyesi
            </h3>
            <p className="text-xs text-slate-600">
              İki rengi seç ve karışınca hangi renk olduğunu gör
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              playTapPop(soundEffects);
              onSpeak(
                `${colorMap[color1].name} ile ${colorMap[color2].name} karışınca ${res.name} olur.`
              );
            }}
            className="tv-focusable inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-rose-600 text-white text-xs font-semibold hover:bg-rose-700 min-h-[44px]"
          >
            <Volume2 className="w-4 h-4" />
            Dinle
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-center">
          <div className="flex items-center justify-center gap-2 bg-slate-50 p-2.5 rounded-xl border border-slate-200">
            {(['red', 'yellow', 'blue'] as const).map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => {
                  playTapPop(soundEffects);
                  setColor1(c);
                }}
                aria-label={`Birinci renk ${colorMap[c].name}`}
                className={`tv-focusable w-11 h-11 rounded-full border-4 transition-transform ${
                  color1 === c ? 'border-slate-900 scale-110' : 'border-white'
                }`}
                style={{ backgroundColor: colorMap[c].hex }}
              />
            ))}
          </div>

          <div className="flex items-center justify-center gap-2 bg-slate-50 p-2.5 rounded-xl border border-slate-200">
            {(['red', 'yellow', 'blue'] as const).map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => {
                  playTapPop(soundEffects);
                  setColor2(c);
                }}
                aria-label={`İkinci renk ${colorMap[c].name}`}
                className={`tv-focusable w-11 h-11 rounded-full border-4 transition-transform ${
                  color2 === c ? 'border-slate-900 scale-110' : 'border-white'
                }`}
                style={{ backgroundColor: colorMap[c].hex }}
              />
            ))}
          </div>

          <div className="flex items-center justify-center gap-3 bg-slate-50 p-3 rounded-xl border border-slate-200">
            <span
              className="w-11 h-11 rounded-2xl border border-slate-900/15 shrink-0 animate-pulse-gentle"
              style={{ backgroundColor: res.hex }}
            />
            <span className="font-display text-lg font-bold text-slate-900">{res.name}</span>
          </div>
        </div>
      </div>
    );
  }

  if (mode === 'clock-lab') {
    const hourText = `${String(labHour).padStart(2, '0')}:${labMin === 0 ? '00' : '30'}`;
    return (
      <div className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h3 className="font-display text-lg font-bold text-slate-900">
            Etkileşimli Saat ve Şekil Laboratuvarı
          </h3>
          <p className="text-xs text-slate-600">
            Saati ileri-geri al ve tam / buçuk okunuşunu dinle
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => {
              playTapPop(soundEffects);
              setLabHour((h) => (h <= 1 ? 12 : h - 1));
            }}
            className="tv-focusable px-3 py-2 rounded-xl bg-slate-100 text-xs font-bold text-slate-800"
          >
            −1 Saat
          </button>
          <span className="font-mono text-2xl font-extrabold text-blue-700 px-3 tabular-nums">
            {hourText}
          </span>
          <button
            type="button"
            onClick={() => {
              playTapPop(soundEffects);
              setLabHour((h) => (h >= 12 ? 1 : h + 1));
            }}
            className="tv-focusable px-3 py-2 rounded-xl bg-slate-100 text-xs font-bold text-slate-800"
          >
            +1 Saat
          </button>
          <button
            type="button"
            onClick={() => {
              playTapPop(soundEffects);
              setLabMin((m) => (m === 0 ? 30 : 0));
            }}
            className="tv-focusable px-3 py-2 rounded-xl bg-amber-100 text-xs font-bold text-amber-900"
          >
            {labMin === 0 ? 'Buçuk Yap (:30)' : 'Tam Saat Yap (:00)'}
          </button>
          <button
            type="button"
            onClick={() =>
              onSpeak(`Saat ${labHour} ${labMin === 30 ? 'buçuk' : 'sıfır sıfır'}.`)
            }
            className="tv-focusable inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-blue-600 text-white text-xs font-bold"
          >
            <Volume2 className="w-4 h-4" />
            <span>Saati Oku</span>
          </button>
        </div>
      </div>
    );
  }

  // animal-sounds (Hayvanlar, Nesneler ve Şekilleri Tanıma Bahçesi)
  const EVERYDAY_OBJECTS: { kind: SceneObjectKind; name: string; color: string; fact: string }[] = [
    { kind: 'house', name: 'Ev', color: '#EA580C', fact: 'Ev ailemizle güven içinde yaşadığımız yuvamızdır.' },
    { kind: 'car', name: 'Araba', color: '#2563EB', fact: 'Araba dört tekerleği ile karada yolculuk yapmamızı sağlar.' },
    { kind: 'boat', name: 'Gemi', color: '#0284C7', fact: 'Gemi denizlerde ve okyanuslarda yüzen büyük bir ulaşım aracıdır.' },
    { kind: 'umbrella', name: 'Şemsiye', color: '#7C3AED', fact: 'Şemsiye yağmurlu havalarda ıslanmamamızı sağlar.' },
    { kind: 'apple', name: 'Elma', color: '#DC2626', fact: 'Elma vitamin dolu sağlıklı ve lezzetli bir meyvedir.' },
    { kind: 'rocket', name: 'Roket', color: '#059669', fact: 'Roket astronotları Dünya’dan uzaya ve yıldızlara taşır.' },
  ];

  return (
    <div className="aero-panel rounded-2xl p-4 sm:p-5 space-y-5">
      <div>
        <div className="mb-3">
          <h3 className="font-display text-lg font-bold text-slate-900">
            Hayvanları, Nesneleri ve Şekilleri Tanı
          </h3>
          <p className="text-xs text-slate-600">
            Hayvanlara, günlük nesnelere ve hareketli şekillere dokunarak seslerini ve özelliklerini dinle
          </p>
        </div>

        {/* Illustrated Baby & Animal Habitat Picture Strip */}
        <div className="mb-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {PICTURE_CARDS.slice(0, 4).map((pic) => (
            <button
              key={pic.id}
              type="button"
              onClick={() => {
                playTapPop(soundEffects);
                onSpeak(`${pic.title}. ${pic.speechText}`);
              }}
              className="tv-focusable aero-card rounded-2xl overflow-hidden border border-sky-200 bg-white text-left hover:border-sky-400 flex flex-col"
            >
              <ResilientImage
                src={pic.src}
                alt={pic.title}
                fallbackGradient={pic.accentGradient}
                className="w-full h-32 object-cover"
              />
              <div className="p-2.5 flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <div className="font-display font-extrabold text-xs sm:text-sm text-slate-900 truncate">
                    {pic.title}
                  </div>
                  <div className="text-[11px] text-slate-600 truncate">{pic.subtitle}</div>
                </div>
                <Volume2 className="w-4 h-4 text-sky-600 shrink-0" />
              </div>
            </button>
          ))}
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2.5">
          {ANIMALS.map((animal) => (
            <button
              key={animal.kind}
              type="button"
              onClick={() => {
                playAnimalTone(animal.kind, soundEffects);
                onSpeak(`${animal.name}. ${animal.fact}`);
              }}
              className="tv-focusable aero-card flex flex-col items-center justify-center p-3 rounded-2xl border border-slate-200 hover:bg-emerald-50 hover:border-emerald-300 min-h-[104px]"
            >
              <div className="animate-float-slow">
                <SceneObjectSVG object={animal.kind} color={animal.color} size={56} />
              </div>
              <span className="mt-1.5 text-sm font-bold text-slate-900">{animal.name}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="pt-3 border-t border-slate-100">
        <div className="text-xs font-bold text-sky-800 mb-2">
          Günlük Nesneler ve Araçlar (Dokun ve Tanı)
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
          {EVERYDAY_OBJECTS.map((obj) => (
            <button
              key={obj.kind}
              type="button"
              onClick={() => {
                playTapPop(soundEffects);
                onSpeak(`${obj.name}. ${obj.fact}`);
              }}
              className="tv-focusable aero-card flex flex-col items-center justify-center p-3 rounded-2xl border border-slate-200 hover:bg-sky-50 hover:border-sky-300 min-h-[100px]"
            >
              <div className="animate-float-slow">
                <SceneObjectSVG object={obj.kind} color={obj.color} size={52} />
              </div>
              <span className="mt-1.5 text-xs sm:text-sm font-bold text-slate-900">{obj.name}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="pt-3 border-t border-slate-100">
        <div className="text-xs font-bold text-violet-800 mb-2">
          Animasyonlu Şekiller (Dokun ve Dinle)
        </div>
        <div className="grid grid-cols-3 sm:grid-cols-6 gap-2.5">
          {ANIMATED_SHAPES.map((s) => (
            <button
              key={s.shape}
              type="button"
              onClick={() => {
                playSuccessChime(soundEffects);
                onSpeak(`${s.name}. ${s.info}`);
              }}
              className="tv-focusable aero-card p-3 rounded-2xl border border-slate-200 hover:bg-violet-50 hover:border-violet-300 flex flex-col items-center justify-center gap-1.5"
            >
              <div className="animate-bounce-soft">
                <ShapeGlyphView glyph={{ shape: s.shape, color: s.color }} boxSize={44} />
              </div>
              <span className="text-xs font-bold text-slate-900">{s.name}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
