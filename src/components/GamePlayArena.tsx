import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Award,
  Eraser,
  HelpCircle,
  RotateCcw,
  Sparkles,
  Star,
  Timer,
  Volume2,
} from 'lucide-react';
import { EducationalGameDef } from '../data/educationalGames';
import { DifficultyLevel, ReportSubjectKey, ShapeKind } from '../types/education';
import {
  playMusicalNote,
  playRhythmicNote,
  playSuccessChime,
  playTapPop,
  playTryAgainTone,
} from '../utils/audioSpeech';
import { ConfettiBurst } from './ConfettiBurst';
import { MascotCompanion } from './MascotCompanion';
import { SceneObjectSVG, ShapeGlyphView } from './VisualStage';

interface GamePlayArenaProps {
  game: EducationalGameDef;
  soundEffects: boolean;
  onSpeak: (text: string, lang?: string) => void;
  onRecordGameResult: (
    subject: ReportSubjectKey,
    moduleId: string,
    moduleTitle: string,
    isCorrect: boolean,
    durationSec: number,
    difficulty: DifficultyLevel
  ) => void;
  onBackToList: () => void;
}

const SHAPE_BANK: { shape: ShapeKind; name: string; color: string; hint: string }[] = [
  { shape: 'circle', name: 'Daire', color: '#2563EB', hint: 'Köşesi ve kenarı yok, yuvarlak!' },
  { shape: 'triangle', name: 'Üçgen', color: '#059669', hint: '3 kenarı ve 3 köşesi var!' },
  { shape: 'square', name: 'Kare', color: '#DC2626', hint: '4 eşit kenarı var!' },
  { shape: 'star', name: 'Yıldız', color: '#F59E0B', hint: 'Gökyüzünde parlayan şekil!' },
  { shape: 'heart', name: 'Kalp', color: '#EC4899', hint: 'Sevgi sembolü!' },
  { shape: 'hexagon', name: 'Altıgen', color: '#7C3AED', hint: 'Arı peteği gibi 6 kenarlı!' },
];

const PIXEL_COLORS = ['#FFFFFF', '#2563EB', '#DC2626', '#059669', '#F59E0B', '#7C3AED', '#0F172A'];
const SIMON_COLORS = [
  { id: 0, name: 'Mavi', bg: 'bg-blue-600', activeBg: 'bg-blue-300', freq: 261.63 },
  { id: 1, name: 'Kırmızı', bg: 'bg-rose-600', activeBg: 'bg-rose-300', freq: 329.63 },
  { id: 2, name: 'Yeşil', bg: 'bg-emerald-600', activeBg: 'bg-emerald-300', freq: 392.0 },
  { id: 3, name: 'Sarı', bg: 'bg-amber-500', activeBg: 'bg-amber-200', freq: 523.25 },
];
const PIANO_KEYS = [
  { note: 'DO', freq: 261.63, cls: 'bg-rose-500 text-white' },
  { note: 'RE', freq: 293.66, cls: 'bg-orange-500 text-white' },
  { note: 'Mİ', freq: 329.63, cls: 'bg-amber-400 text-slate-900' },
  { note: 'FA', freq: 349.23, cls: 'bg-emerald-500 text-white' },
  { note: 'SOL', freq: 392.0, cls: 'bg-sky-500 text-white' },
  { note: 'LA', freq: 440.0, cls: 'bg-indigo-500 text-white' },
  { note: 'Sİ', freq: 493.88, cls: 'bg-violet-500 text-white' },
  { note: 'DO²', freq: 523.25, cls: 'bg-pink-500 text-white' },
];

export const GamePlayArena: React.FC<GamePlayArenaProps> = ({
  game,
  soundEffects,
  onSpeak,
  onRecordGameResult,
  onBackToList,
}) => {
  const [confetti, setConfetti] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [showHint, setShowHint] = useState(false);
  const [gameStars, setGameStars] = useState(0);
  const [gameSec, setGameSec] = useState(0);
  const startRef = useRef<number>(Date.now());

  useEffect(() => {
    setGameSec(0);
    setShowHint(false);
    const id = window.setInterval(() => {
      setGameSec((s) => s + 1);
    }, 1000);
    return () => window.clearInterval(id);
  }, [game.id]);

  const gameHintText = useMemo(() => {
    switch (game.engine) {
      case 'shadow-hunter':
        return 'İpucu: Şeklin durduğu yöne, kulaklarına veya kanatlarına dikkat et; dönmüş ya da eksik olanları ele!';
      case 'spot-diff-shapes':
      case 'spot-diff-grid':
        return 'İpucu: Satır satır soldan sağa tarayarak şekil, dolgu veya harf farkını yakala.';
      case 'word-complete':
      case 'syllable-builder':
      case 'word-anagram':
      case 'sentence-order':
        return 'İpucu: Sesli ve sessiz harfleri sırayla söyleyip anlamlı kelimeyi veya cümleyi kur.';
      case 'memory-scene':
      case 'memory-pairs':
        return 'İpucu: Açtığın kartların yerini aklında tut ve eşlerini sırayla eşleştir.';
      case 'rhythmic-tap':
        return 'İpucu: Sayılar arasındaki sabit artışı veya azalışı takip et!';
      default:
        return `İpucu: ${game.desc}`;
    }
  }, [game.engine, game.desc]);

  const triggerWin = (msg: string) => {
    playSuccessChime(soundEffects);
    setConfetti(true);
    setFeedback(msg);
    setGameStars((s) => s + 10);
    setTimeout(() => setConfetti(false), 1100);
    const dur = Math.max(4, Math.round((Date.now() - startRef.current) / 1000));
    onRecordGameResult(game.reportSubject, game.id, game.title, true, dur, game.difficulty);
    onSpeak(msg);
  };

  // --- Shared Round Index ---
  const [roundIdx, setRoundIdx] = useState(0);

  // --- 1. MEMORY (Scene or Text Pairs) ---
  const [memDeck, setMemDeck] = useState<{ uid: number; pairId: string; text: string; color?: string; scene?: string; matched: boolean }[]>([]);
  const [flipped, setFlipped] = useState<number[]>([]);
  const [moves, setMoves] = useState(0);

  const initMemory = () => {
    const pairs = game.memoryPairs || [];
    const cards: typeof memDeck = [];
    pairs.forEach((p, idx) => {
      cards.push({ uid: idx * 2, pairId: p.id, text: p.a, color: p.color, scene: p.scene, matched: false });
      cards.push({ uid: idx * 2 + 1, pairId: p.id, text: p.b, color: p.color, scene: p.scene, matched: false });
    });
    setMemDeck(cards.sort(() => Math.random() - 0.5));
    setFlipped([]);
    setMoves(0);
    setFeedback(null);
    startRef.current = Date.now();
  };

  // --- 2. WORD BUILDER / ANAGRAM / SENTENCE ---
  const [placedTiles, setPlacedTiles] = useState<string[]>([]);
  const [poolTiles, setPoolTiles] = useState<string[]>([]);

  const loadWordRound = (idx: number) => {
    const bank = game.wordBank || [];
    const item = bank[idx % Math.max(1, bank.length)];
    if (!item) return;
    setPlacedTiles([]);
    setPoolTiles([...item.tiles].sort(() => Math.random() - 0.5));
    setFeedback(null);
    startRef.current = Date.now();
  };

  // --- 3. BUBBLE POP ---
  const [poppedSet, setPoppedSet] = useState<Set<number>>(new Set());

  // --- 4. SHADOW HUNTER ---
  const shadowChoices = useMemo(() => {
    const pool = game.shadowPool || [];
    if (pool.length === 0) return [];
    const current = pool[roundIdx % pool.length];
    return [
      { id: 'c0', flip: false, rotated: 0, wrongPart: false, isCorrect: true },
      { id: 'c1', flip: false, rotated: 0, wrongPart: true, isCorrect: false },
      { id: 'c2', flip: true, rotated: 0, wrongPart: false, isCorrect: false },
      { id: 'c3', flip: false, rotated: 90, wrongPart: false, isCorrect: false },
    ].sort((a, b) => (a.id.charCodeAt(1) + roundIdx) % 3 - (b.id.charCodeAt(1) % 2));
  }, [game.shadowPool, roundIdx]);

  // --- 5. SPOT DIFF SHAPES / GRID ---
  const spotShapeRound = useMemo(() => {
    const shapes: ShapeKind[] = ['triangle', 'star', 'circle', 'square', 'heart', 'pentagon'];
    const s = shapes[roundIdx % shapes.length];
    const diffPos = (roundIdx * 3 + 1) % 6;
    const modeDiff = roundIdx % 3; // 0: rotated, 1: hollow, 2: different color
    return { s, diffPos, modeDiff };
  }, [roundIdx]);

  const spotGridRound = useMemo(() => {
    const items = game.quizItems || [{ prompt: 'B harfleri arasında D’yi bul', choices: ['B', 'D'], correct: 1 }];
    const item = items[roundIdx % items.length];
    const normal = item.choices[0];
    const diff = item.choices[1];
    const diffIdx = (roundIdx * 7 + 5) % 16;
    return { prompt: item.prompt, normal, diff, diffIdx };
  }, [game.quizItems, roundIdx]);

  // --- 6. RHYTHMIC TAP ---
  const rhythmSeq = useMemo(() => {
    const cfg = game.rhythmConfig || { step: 2, reverse: false, count: 8 };
    const arr = Array.from({ length: cfg.count }, (_, i) => (i + 1) * cfg.step);
    return cfg.reverse ? [...arr].reverse() : arr;
  }, [game.rhythmConfig]);
  const [rhythmProgress, setRhythmProgress] = useState(0);
  const [rhythmShuffled, setRhythmShuffled] = useState<number[]>([]);

  // --- 7. SIMON COLORS ---
  const [simonSeq, setSimonSeq] = useState<number[]>([0, 2]);
  const [simonUserIdx, setSimonUserIdx] = useState(0);
  const [simonLit, setSimonLit] = useState<number | null>(null);

  const playSimonSequence = (seq: number[]) => {
    setSimonUserIdx(0);
    seq.forEach((colorId, step) => {
      setTimeout(() => {
        setSimonLit(colorId);
        playMusicalNote(SIMON_COLORS[colorId].freq, soundEffects);
        setTimeout(() => setSimonLit(null), 420);
      }, step * 620 + 200);
    });
  };

  // --- 8. MAZE RUNNER ---
  const [mazePos, setMazePos] = useState({ r: 0, c: 0 });
  const [mazeWon, setMazeWon] = useState(false);

  // --- 9. CANVAS DRAW ---
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const drawingRef = useRef(false);
  const [brushColor, setBrushColor] = useState('#2563EB');
  const [traceChar, setTraceChar] = useState('A');

  // --- 10. PIXEL PAINTER ---
  const [pixelGrid, setPixelGrid] = useState<string[]>(() => Array(64).fill('#FFFFFF'));
  const [pixelColor, setPixelColor] = useState('#2563EB');

  // --- 11. SUDOKU 3x3 ---
  const sudokuTarget: ShapeKind[] = ['circle', 'square', 'triangle'];
  const [sudokuCells, setSudokuCells] = useState<(ShapeKind | null)[]>([
    'circle', null, 'triangle',
    null, 'triangle', 'circle',
    'triangle', 'circle', null,
  ]);
  const [sudokuFixed] = useState<boolean[]>([true, false, true, false, true, true, true, true, false]);

  // --- 12. HANOI TOWERS ---
  const [pegs, setPegs] = useState<number[][]>([[3, 2, 1], [], []]);
  const [selectedPeg, setSelectedPeg] = useState<number | null>(null);

  // --- 13. SYMMETRY MIRROR ---
  const leftMirrorPattern = useMemo(() => [
    1, 0, 0,
    1, 1, 0,
    1, 1, 1,
    1, 1, 0,
  ], []);
  const [rightMirror, setRightMirror] = useState<number[]>(Array(12).fill(0));

  // --- 14. BASE 10 BLOCKS & COIN COUNTER & CLOCK ---
  const [tens, setTens] = useState(1);
  const [ones, setOnes] = useState(2);
  const base10Targets = [24, 35, 17, 42, 53];
  const [coinsTotal, setCoinsTotal] = useState(0);
  const coinTargets = [16, 25, 13, 30, 18];
  const [clockHour, setClockHour] = useState(12);
  const [clockMin, setClockMin] = useState<0 | 30>(0);
  const clockTargets: { h: number; m: 0 | 30; text: string }[] = [
    { h: 3, m: 0, text: 'Saat 03:00' },
    { h: 7, m: 30, text: 'Saat 07:30 (Yedi buçuk)' },
    { h: 9, m: 0, text: 'Saat 09:00' },
    { h: 2, m: 30, text: 'Saat 02:30 (İki buçuk)' },
  ];

  // --- 15. SORTING GAME ---
  const [sortIdx, setSortIdx] = useState(0);

  // --- 16. COLOR MIX CHALLENGE ---
  const colorMixTargets = [
    { a: 'Sarı', hexA: '#FACC15', b: 'Mavi', hexB: '#2563EB', ans: 'Yeşil', choices: ['Yeşil', 'Turuncu', 'Mor', 'Kahverengi'] },
    { a: 'Kırmızı', hexA: '#DC2626', b: 'Sarı', hexB: '#FACC15', ans: 'Turuncu', choices: ['Mor', 'Turuncu', 'Yeşil', 'Siyah'] },
    { a: 'Kırmızı', hexA: '#DC2626', b: 'Mavi', hexB: '#2563EB', ans: 'Mor', choices: ['Yeşil', 'Turuncu', 'Mor', 'Pembe'] },
  ];

  // --- 17. CIPHER BREAK ---
  const cipherRounds = [
    { pairs: [{ s: 'star' as ShapeKind, c: '#F59E0B', v: '3' }, { s: 'circle' as ShapeKind, c: '#2563EB', v: '7' }, { s: 'triangle' as ShapeKind, c: '#059669', v: '5' }], ask: [0, 2, 1], ans: '357', opts: ['357', '375', '537', '753'] },
    { pairs: [{ s: 'square' as ShapeKind, c: '#DC2626', v: '2' }, { s: 'heart' as ShapeKind, c: '#EC4899', v: '8' }, { s: 'hexagon' as ShapeKind, c: '#7C3AED', v: '4' }], ask: [1, 0, 2], ans: '824', opts: ['842', '284', '824', '428'] },
  ];

  // --- 18. PIANO ---
  const [pianoGoal, setPianoGoal] = useState<number[]>([0, 2, 4]);
  const [pianoStep, setPianoStep] = useState(0);

  // Initialize game on mount or game switch
  useEffect(() => {
    setRoundIdx(0);
    setFeedback(null);
    setConfetti(false);
    startRef.current = Date.now();

    if (game.engine === 'memory-scene' || game.engine === 'memory-pairs') {
      initMemory();
    } else if (game.engine === 'syllable-builder' || game.engine === 'word-anagram' || game.engine === 'sentence-order') {
      loadWordRound(0);
    } else if (game.engine === 'bubble-pop') {
      setPoppedSet(new Set());
    } else if (game.engine === 'rhythmic-tap') {
      setRhythmProgress(0);
      setRhythmShuffled([...rhythmSeq].sort(() => Math.random() - 0.5));
    } else if (game.engine === 'simon-colors') {
      const start = [0, 2];
      setSimonSeq(start);
      playSimonSequence(start);
    } else if (game.engine === 'maze-runner') {
      setMazePos({ r: 0, c: 0 });
      setMazeWon(false);
    } else if (game.engine === 'canvas-draw') {
      setTraceChar(game.canvasMode === 'numbers' ? '1' : game.canvasMode === 'free' ? '' : 'A');
      const cvs = canvasRef.current;
      if (cvs) cvs.getContext('2d')?.clearRect(0, 0, cvs.width, cvs.height);
    } else if (game.engine === 'pixel-painter') {
      setPixelGrid(Array(64).fill('#FFFFFF'));
    } else if (game.engine === 'hanoi-towers') {
      setPegs([[3, 2, 1], [], []]);
      setSelectedPeg(null);
    } else if (game.engine === 'symmetry-mirror') {
      setRightMirror(Array(12).fill(0));
    } else if (game.engine === 'base10-builder') {
      setTens(0);
      setOnes(0);
    } else if (game.engine === 'coin-counter') {
      setCoinsTotal(0);
    } else if (game.engine === 'sorting-game') {
      setSortIdx(0);
    } else if (game.engine === 'piano-play') {
      setPianoStep(0);
      setPianoGoal([0, 2, 4, 5]);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [game.id]);

  // Helper for Memory Flip
  const handleFlipMem = (idx: number) => {
    if (flipped.length === 2 || flipped.includes(idx) || memDeck[idx]?.matched) return;
    playTapPop(soundEffects);
    const next = [...flipped, idx];
    setFlipped(next);
    if (next.length === 2) {
      setMoves((m) => m + 1);
      const [a, b] = next;
      if (memDeck[a].pairId === memDeck[b].pairId) {
        playSuccessChime(soundEffects);
        onSpeak(`Harika! ${memDeck[a].text} eşleşti.`);
        const updated = memDeck.map((c, i) => (i === a || i === b ? { ...c, matched: true } : c));
        setMemDeck(updated);
        setFlipped([]);
        if (updated.every((c) => c.matched)) {
          triggerWin(`Tebrikler! Tüm eşleştirmeleri ${moves + 1} hamlede tamamladın!`);
        }
      } else {
        setTimeout(() => setFlipped([]), 650);
      }
    }
  };

  // Helper for Maze Movement
  const mazeGrid = game.mazeGrid || [
    [0, 0, 1, 0, 0, 0],
    [1, 0, 1, 0, 1, 0],
    [0, 0, 0, 0, 1, 0],
    [0, 1, 1, 0, 1, 0],
    [0, 0, 0, 1, 0, 0],
    [1, 1, 0, 0, 0, 2],
  ];

  const moveMaze = (dr: number, dc: number) => {
    if (mazeWon) return;
    const nr = mazePos.r + dr;
    const nc = mazePos.c + dc;
    if (nr < 0 || nr >= 6 || nc < 0 || nc >= 6 || mazeGrid[nr][nc] === 1) {
      playTryAgainTone(soundEffects);
      return;
    }
    playTapPop(soundEffects);
    setMazePos({ r: nr, c: nc });
    if (mazeGrid[nr][nc] === 2) {
      setMazeWon(true);
      triggerWin(`Süper! ${game.mazeGoalLabel || 'Çıkışa'} başarıyla ulaştın!`);
    }
  };

  // Canvas drawing handlers
  const drawPointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const cvs = canvasRef.current;
    if (!cvs) return;
    const rect = cvs.getBoundingClientRect();
    const ctx = cvs.getContext('2d');
    if (!ctx) return;
    ctx.beginPath();
    ctx.moveTo(((e.clientX - rect.left) / rect.width) * cvs.width, ((e.clientY - rect.top) / rect.height) * cvs.height);
    ctx.strokeStyle = brushColor;
    ctx.lineWidth = 8;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    drawingRef.current = true;
  };
  const drawPointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!drawingRef.current) return;
    const cvs = canvasRef.current;
    if (!cvs) return;
    const rect = cvs.getBoundingClientRect();
    const ctx = cvs.getContext('2d');
    if (!ctx) return;
    ctx.lineTo(((e.clientX - rect.left) / rect.width) * cvs.width, ((e.clientY - rect.top) / rect.height) * cvs.height);
    ctx.stroke();
  };

  return (
    <div className="space-y-5 pb-20 md:pb-8 animate-pop-in relative">
      <ConfettiBurst active={confetti} />

      {/* Top Bar for Active Game */}
      <div className="aero-panel rounded-3xl p-4 sm:p-5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onBackToList}
            className="tv-focusable aero-btn inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-100 text-slate-800 text-sm font-bold hover:bg-slate-200 min-h-[44px]"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>50 Oyun Listesi</span>
          </button>
          <div>
            <div className="text-xs font-bold text-blue-700">
              Oyun #{String(game.num).padStart(2, '0')} · {game.category} · {game.difficulty}
            </div>
            <h2 className="font-display text-lg sm:text-xl font-extrabold text-slate-900">
              {game.title}
            </h2>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 text-xs font-mono font-bold text-slate-800 tabular-nums">
            <Timer className="w-3.5 h-3.5 text-sky-600" />
            {String(Math.floor(gameSec / 60)).padStart(2, '0')}:{String(gameSec % 60).padStart(2, '0')}
          </span>
          <span className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-amber-50 border border-amber-200 text-xs font-bold text-amber-800 tabular-nums">
            <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-500" />
            {gameStars} Puan
          </span>
          <button
            type="button"
            onClick={() => {
              playTapPop(soundEffects);
              const next = !showHint;
              setShowHint(next);
              if (next) onSpeak(gameHintText);
            }}
            className="tv-focusable aero-btn inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-amber-50 border border-amber-300 text-amber-900 text-xs font-bold hover:bg-amber-100 min-h-[42px]"
          >
            <HelpCircle className="w-4 h-4" />
            <span>İpucu</span>
          </button>
          <button
            type="button"
            onClick={() => onSpeak(`${game.title}. ${game.desc}`)}
            className="tv-focusable aero-btn inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-blue-50 text-blue-800 text-xs font-bold min-h-[42px]"
          >
            <Volume2 className="w-4 h-4" />
            <span>Oyunu Dinle</span>
          </button>
        </div>
      </div>

      {showHint && (
        <div className="aero-panel rounded-2xl px-4 py-3 text-xs sm:text-sm font-semibold text-amber-950 bg-amber-50/90 border-amber-300 animate-pop-in">
          {gameHintText}
        </div>
      )}

      {/* GAME ENGINE AREA */}
      <div className="aero-panel rounded-3xl p-5 sm:p-7 space-y-5">
        {feedback ? (
          <MascotCompanion
            compact
            mood={feedback.includes('tekrar') || feedback.includes('dikkat') ? 'encourage' : 'happy'}
            message={feedback}
            onSpeak={(msg) => onSpeak(msg)}
          />
        ) : (
          <MascotCompanion
            compact
            mood="guide"
            message={`${game.desc} Hadi başlayalım!`}
            onSpeak={(msg) => onSpeak(msg)}
          />
        )}

        {/* 1. MEMORY SCENE OR PAIRS */}
        {(game.engine === 'memory-scene' || game.engine === 'memory-pairs') && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-sm font-semibold text-slate-600">
                Hamle: <strong className="tabular-nums text-slate-900">{moves}</strong>
              </span>
              <button
                type="button"
                onClick={initMemory}
                className="tv-focusable inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-100 text-xs font-bold text-slate-800"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Yeniden Dağıt</span>
              </button>
            </div>
            <div className="grid grid-cols-3 sm:grid-cols-4 gap-3 max-w-2xl mx-auto">
              {memDeck.map((card, idx) => {
                const open = flipped.includes(idx) || card.matched;
                return (
                  <button
                    key={card.uid}
                    type="button"
                    onClick={() => handleFlipMem(idx)}
                    className={`tv-focusable aspect-square rounded-2xl border-2 flex flex-col items-center justify-center p-2 transition-all ${
                      card.matched
                        ? 'bg-emerald-50 border-emerald-400'
                        : open
                        ? 'bg-white border-blue-500'
                        : 'bg-blue-600 border-blue-700 hover:bg-blue-700'
                    }`}
                  >
                    {open ? (
                      card.scene ? (
                        <>
                          <SceneObjectSVG object={card.scene as never} color={card.color || '#2563EB'} size={54} />
                          <span className="mt-1 text-xs font-bold text-slate-900">{card.text}</span>
                        </>
                      ) : (
                        <span className="font-display text-base sm:text-lg font-extrabold text-slate-900 text-center">
                          {card.text}
                        </span>
                      )
                    ) : (
                      <Sparkles className="w-7 h-7 text-amber-300" />
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* 2. SHADOW HUNTER */}
        {game.engine === 'shadow-hunter' && game.shadowPool && (
          <div className="space-y-5 max-w-xl mx-auto text-center">
            {(() => {
              const target = game.shadowPool[roundIdx % game.shadowPool.length];
              return (
                <>
                  <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200 flex flex-col items-center">
                    <div className="animate-float-slow">
                      <SceneObjectSVG object={target.object} color={target.color} size={132} />
                    </div>
                    <span className="mt-2 font-display text-lg font-bold text-slate-900">
                      {target.name} şeklinin doğru gölgesini seç!
                    </span>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    {shadowChoices.map((ch) => (
                      <button
                        key={ch.id}
                        type="button"
                        onClick={() => {
                          if (ch.isCorrect) {
                            triggerWin(`Harika! ${target.name} gölgesini doğru yakaladın.`);
                            setTimeout(() => {
                              setFeedback(null);
                              setRoundIdx((r) => r + 1);
                            }, 900);
                          } else {
                            playTryAgainTone(soundEffects);
                            setFeedback('Yönüne ve eksik parçasına dikkat ederek tekrar dene!');
                          }
                        }}
                        className="tv-focusable p-4 rounded-2xl bg-white border-2 border-slate-200 hover:border-blue-500 flex items-center justify-center min-h-[104px]"
                      >
                        <SceneObjectSVG
                          object={target.object}
                          color="#0F172A"
                          isShadow
                          flip={ch.flip}
                          rotated={ch.rotated}
                          wrongPart={ch.wrongPart}
                          size={72}
                        />
                      </button>
                    ))}
                  </div>
                </>
              );
            })()}
          </div>
        )}

        {/* 3. SPOT DIFF SHAPES */}
        {game.engine === 'spot-diff-shapes' && (
          <div className="space-y-5 max-w-lg mx-auto text-center">
            <h3 className="font-display text-lg font-extrabold text-slate-900">
              6 şekilden hangisi diğerlerinden FARKLI?
            </h3>
            <div className="grid grid-cols-3 gap-3">
              {Array.from({ length: 6 }).map((_, idx) => {
                const isDiff = idx === spotShapeRound.diffPos;
                const glyphColor = isDiff && spotShapeRound.modeDiff === 2 ? '#DC2626' : '#2563EB';
                const rotation = isDiff && spotShapeRound.modeDiff === 0 ? 180 : 0;
                const hollow = isDiff && spotShapeRound.modeDiff === 1;
                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => {
                      if (isDiff) {
                        triggerWin('Müthiş dikkat! Farklı şekli hemen buldun!');
                        setTimeout(() => {
                          setFeedback(null);
                          setRoundIdx((r) => r + 1);
                        }, 800);
                      } else {
                        playTryAgainTone(soundEffects);
                        setFeedback('Bu diğerleriyle aynı görünüyor, tekrar bak!');
                      }
                    }}
                    className="tv-focusable p-4 rounded-2xl bg-slate-50 border-2 border-slate-200 hover:border-blue-500 flex items-center justify-center min-h-[104px]"
                  >
                    <ShapeGlyphView
                      glyph={{ shape: spotShapeRound.s, color: glyphColor, rotation, hollow }}
                      boxSize={58}
                    />
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* 4. SPOT DIFF GRID (LETTERS & NUMBERS) */}
        {game.engine === 'spot-diff-grid' && (
          <div className="space-y-4 max-w-md mx-auto text-center">
            <h3 className="font-display text-lg font-extrabold text-slate-900">
              {spotGridRound.prompt}
            </h3>
            <div className="grid grid-cols-4 gap-2.5">
              {Array.from({ length: 16 }).map((_, idx) => {
                const isTarget = idx === spotGridRound.diffIdx;
                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => {
                      if (isTarget) {
                        triggerWin(`Süper gözlem! ${spotGridRound.diff} karakterini buldun!`);
                        setTimeout(() => {
                          setFeedback(null);
                          setRoundIdx((r) => r + 1);
                        }, 800);
                      } else {
                        playTryAgainTone(soundEffects);
                      }
                    }}
                    className="tv-focusable h-16 rounded-2xl bg-slate-50 border-2 border-slate-200 hover:border-blue-500 font-display text-2xl font-extrabold text-slate-900"
                  >
                    {isTarget ? spotGridRound.diff : spotGridRound.normal}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* 5. WORD COMPLETE */}
        {game.engine === 'word-complete' && game.completeBank && (
          <div className="space-y-5 max-w-lg mx-auto text-center">
            {(() => {
              const item = game.completeBank[roundIdx % game.completeBank.length];
              return (
                <>
                  <div className="text-xs font-bold text-slate-500">İpucu: {item.hint}</div>
                  <div className="p-6 rounded-2xl bg-blue-50 border border-blue-200 font-display text-3xl sm:text-4xl font-extrabold text-blue-900 tracking-widest">
                    {item.masked}
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    {item.options.map((opt) => (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => {
                          if (opt === item.answer) {
                            triggerWin(`Harika! Doğru harf ${opt}.`);
                            setTimeout(() => {
                              setFeedback(null);
                              setRoundIdx((r) => r + 1);
                            }, 850);
                          } else {
                            playTryAgainTone(soundEffects);
                            setFeedback('Bu harf kelimeyi tamamlamadı, tekrar dene!');
                          }
                        }}
                        className="tv-focusable h-16 rounded-2xl bg-white border-2 border-slate-200 hover:border-blue-500 font-display text-2xl font-extrabold text-slate-900"
                      >
                        {opt}
                      </button>
                    ))}
                  </div>
                </>
              );
            })()}
          </div>
        )}

        {/* 6. SYLLABLE / ANAGRAM / SENTENCE BUILDER */}
        {(game.engine === 'syllable-builder' || game.engine === 'word-anagram' || game.engine === 'sentence-order') && game.wordBank && (
          <div className="space-y-5 max-w-2xl mx-auto">
            {(() => {
              const item = game.wordBank[roundIdx % game.wordBank.length];
              return (
                <>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-sm font-semibold text-slate-600">
                      İpucu: <strong className="text-slate-900">{item.hint}</strong>
                    </span>
                    <button
                      type="button"
                      onClick={() => loadWordRound(roundIdx)}
                      className="tv-focusable inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 text-xs font-bold text-slate-800"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      <span>Sıfırla</span>
                    </button>
                  </div>

                  <div className="min-h-[96px] p-4 rounded-2xl bg-amber-50 border-2 border-dashed border-amber-400 flex flex-wrap items-center justify-center gap-2.5">
                    {placedTiles.length === 0 ? (
                      <span className="text-sm font-bold text-amber-800">
                        Alttaki parçalara doğru sırayla dokun
                      </span>
                    ) : (
                      placedTiles.map((t, i) => (
                        <span
                          key={i}
                          className="px-4 py-2 rounded-xl bg-white border-2 border-blue-500 font-display text-xl font-extrabold text-blue-900"
                        >
                          {t}
                        </span>
                      ))
                    )}
                  </div>

                  <div className="flex flex-wrap items-center justify-center gap-3">
                    {poolTiles.map((tile, idx) => (
                      <button
                        key={`${tile}-${idx}`}
                        type="button"
                        onClick={() => {
                          playTapPop(soundEffects);
                          onSpeak(tile);
                          const nextPlaced = [...placedTiles, tile];
                          const nextPool = poolTiles.filter((_, i) => i !== idx);
                          setPlacedTiles(nextPlaced);
                          setPoolTiles(nextPool);
                          if (nextPool.length === 0) {
                            const formed =
                              game.engine === 'sentence-order'
                                ? nextPlaced.join(' ')
                                : nextPlaced.join('');
                            if (formed === item.target) {
                              triggerWin(`Tebrikler! ${item.target} doğru oluşturuldu!`);
                              setTimeout(() => {
                                const nxt = roundIdx + 1;
                                setRoundIdx(nxt);
                                loadWordRound(nxt);
                              }, 1000);
                            } else {
                              playTryAgainTone(soundEffects);
                              setFeedback('Sıra biraz karışık oldu, sıfırlayıp tekrar deneyelim.');
                            }
                          }
                        }}
                        className="tv-focusable px-5 py-3 rounded-2xl bg-blue-600 text-white font-display text-xl font-extrabold hover:bg-blue-700 min-h-[52px]"
                      >
                        {tile}
                      </button>
                    ))}
                  </div>
                </>
              );
            })()}
          </div>
        )}

        {/* 7. BUBBLE POP */}
        {game.engine === 'bubble-pop' && game.bubbles && (
          <div className="space-y-4 max-w-xl mx-auto text-center">
            <div className="p-3 rounded-xl bg-blue-50 border border-blue-200 font-bold text-sm text-blue-900">
              {game.bubbleRule}
            </div>
            <div className="flex flex-wrap items-center justify-center gap-3 py-2">
              {game.bubbles.map((b, idx) => {
                const popped = poppedSet.has(idx);
                return (
                  <button
                    key={idx}
                    type="button"
                    disabled={popped}
                    onClick={() => {
                      if (b.isTarget) {
                        playRhythmicNote(idx, false, soundEffects);
                        const next = new Set(poppedSet);
                        next.add(idx);
                        setPoppedSet(next);
                        const totalTargets = game.bubbles!.filter((x) => x.isTarget).length;
                        if (next.size >= totalTargets) {
                          triggerWin('Harika! Tüm doğru balonları patlattın!');
                          setTimeout(() => {
                            setPoppedSet(new Set());
                            setFeedback(null);
                          }, 1200);
                        }
                      } else {
                        playTryAgainTone(soundEffects);
                        setFeedback(`Dikkat! ${b.label} kurala uymuyor.`);
                      }
                    }}
                    className={`tv-focusable w-16 h-16 rounded-full font-display text-xl font-extrabold border-2 transition-all ${
                      popped
                        ? 'bg-emerald-100 border-emerald-300 text-emerald-400 scale-75 opacity-40'
                        : 'bg-sky-500 text-white border-sky-700 hover:scale-110 animate-float-slow'
                    }`}
                    style={{ animationDelay: `${(idx % 4) * 180}ms` }}
                  >
                    {popped ? '✓' : b.label}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* 8. RHYTHMIC TAP */}
        {game.engine === 'rhythmic-tap' && (
          <div className="space-y-5 max-w-xl mx-auto text-center">
            <div className="text-sm font-semibold text-slate-600">
              Sıradaki sayıya müzik eşliğinde dokun! İlerleme: <strong>{rhythmProgress} / {rhythmSeq.length}</strong>
            </div>
            <div className="flex flex-wrap justify-center gap-1.5 min-h-[40px]">
              {rhythmSeq.slice(0, rhythmProgress).map((n, i) => (
                <span key={i} className="px-3 py-1 rounded-xl bg-emerald-100 text-emerald-900 font-mono font-bold">
                  {n}
                </span>
              ))}
            </div>
            <div className="grid grid-cols-4 gap-3">
              {rhythmShuffled.map((num, idx) => {
                const alreadyDone = rhythmSeq.slice(0, rhythmProgress).includes(num);
                return (
                  <button
                    key={`${num}-${idx}`}
                    type="button"
                    disabled={alreadyDone}
                    onClick={() => {
                      if (num === rhythmSeq[rhythmProgress]) {
                        playRhythmicNote(rhythmProgress, game.rhythmConfig?.reverse, soundEffects);
                        onSpeak(`${num}`);
                        const nextP = rhythmProgress + 1;
                        setRhythmProgress(nextP);
                        if (nextP === rhythmSeq.length) {
                          triggerWin('Bravo! Tüm ritmik sayma melodisini tamamladın!');
                          setTimeout(() => {
                            setRhythmProgress(0);
                            setRhythmShuffled([...rhythmSeq].sort(() => Math.random() - 0.5));
                            setFeedback(null);
                          }, 1200);
                        }
                      } else {
                        playTryAgainTone(soundEffects);
                        setFeedback(`Şu an ${rhythmSeq[rhythmProgress]} sayısını arıyoruz.`);
                      }
                    }}
                    className={`tv-focusable h-16 rounded-2xl font-display text-2xl font-extrabold border-2 tabular-nums ${
                      alreadyDone
                        ? 'bg-emerald-50 border-emerald-200 text-emerald-300'
                        : 'bg-white border-slate-200 hover:border-amber-500 text-slate-900'
                    }`}
                  >
                    {num}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* 9. TIMED QUIZ (Turkish Title, Punctuation, Addition, Subtraction, Division, English Listen) */}
        {game.engine === 'timed-quiz' && game.quizItems && (
          <div className="space-y-4 max-w-xl mx-auto">
            {(() => {
              const q = game.quizItems[roundIdx % game.quizItems.length];
              return (
                <>
                  <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200 flex items-center justify-between gap-3">
                    <span className="font-display text-lg sm:text-xl font-extrabold text-slate-900">
                      {q.prompt}
                    </span>
                    <button
                      type="button"
                      onClick={() => onSpeak(q.speak || q.prompt, q.lang)}
                      className="tv-focusable shrink-0 p-2.5 rounded-xl bg-blue-600 text-white"
                      aria-label="Soruyu sesli dinle"
                    >
                      <Volume2 className="w-5 h-5" />
                    </button>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {q.choices.map((ch, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => {
                          if (idx === q.correct) {
                            triggerWin(`Doğru cevap: ${ch}!`);
                            setTimeout(() => {
                              setFeedback(null);
                              setRoundIdx((r) => r + 1);
                            }, 850);
                          } else {
                            playTryAgainTone(soundEffects);
                            setFeedback('Bir kez daha dikkatlice düşünelim.');
                          }
                        }}
                        className="tv-focusable p-4 rounded-2xl bg-white border-2 border-slate-200 hover:border-blue-500 font-display text-lg font-bold text-slate-900 min-h-[60px]"
                      >
                        {ch}
                      </button>
                    ))}
                  </div>
                </>
              );
            })()}
          </div>
        )}

        {/* 10. SCALE COMPARE (< > =) */}
        {game.engine === 'scale-compare' && game.scaleRounds && (
          <div className="space-y-5 max-w-lg mx-auto text-center">
            {(() => {
              const r = game.scaleRounds[roundIdx % game.scaleRounds.length];
              const ans = r.leftVal > r.rightVal ? '>' : r.leftVal < r.rightVal ? '<' : '=';
              return (
                <>
                  <div className="flex items-center justify-center gap-4">
                    <div className="px-6 py-4 rounded-2xl bg-blue-50 border border-blue-200 font-mono text-2xl font-extrabold text-blue-900">
                      {r.leftExpr}
                    </div>
                    <div className="w-14 h-14 rounded-2xl bg-amber-50 border-2 border-dashed border-amber-400 flex items-center justify-center font-display text-2xl font-extrabold text-amber-700">
                      ?
                    </div>
                    <div className="px-6 py-4 rounded-2xl bg-emerald-50 border border-emerald-200 font-mono text-2xl font-extrabold text-emerald-900">
                      {r.rightExpr}
                    </div>
                  </div>
                  <div className="grid grid-cols-3 gap-3">
                    {(['<', '=', '>'] as const).map((sym) => (
                      <button
                        key={sym}
                        type="button"
                        onClick={() => {
                          if (sym === ans) {
                            triggerWin(`Harika! ${r.leftExpr} ${ans} ${r.rightExpr}`);
                            setTimeout(() => {
                              setFeedback(null);
                              setRoundIdx((x) => x + 1);
                            }, 850);
                          } else {
                            playTryAgainTone(soundEffects);
                            setFeedback('Terazinin iki tarafını hesaplayıp tekrar dene.');
                          }
                        }}
                        className="tv-focusable h-16 rounded-2xl bg-white border-2 border-slate-200 hover:border-blue-500 font-display text-3xl font-extrabold text-slate-900"
                      >
                        {sym}
                      </button>
                    ))}
                  </div>
                </>
              );
            })()}
          </div>
        )}

        {/* 11. SIMON COLORS */}
        {game.engine === 'simon-colors' && (
          <div className="space-y-5 max-w-sm mx-auto text-center">
            <div className="flex items-center justify-between">
              <span className="text-sm font-bold text-slate-700">
                Seviye: {simonSeq.length} Renk
              </span>
              <button
                type="button"
                onClick={() => playSimonSequence(simonSeq)}
                className="tv-focusable px-3 py-1.5 rounded-xl bg-slate-100 text-xs font-bold text-slate-800"
              >
                Tekrar Göster
              </button>
            </div>
            <div className="grid grid-cols-2 gap-3">
              {SIMON_COLORS.map((c) => {
                const isLit = simonLit === c.id;
                return (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => {
                      playMusicalNote(c.freq, soundEffects);
                      setSimonLit(c.id);
                      setTimeout(() => setSimonLit(null), 200);
                      if (c.id === simonSeq[simonUserIdx]) {
                        if (simonUserIdx + 1 === simonSeq.length) {
                          triggerWin(`Harika hafıza! ${simonSeq.length} adımı bildin!`);
                          const nextSeq = [...simonSeq, Math.floor(Math.random() * 4)];
                          setTimeout(() => {
                            setFeedback(null);
                            setSimonSeq(nextSeq);
                            playSimonSequence(nextSeq);
                          }, 1000);
                        } else {
                          setSimonUserIdx((u) => u + 1);
                        }
                      } else {
                        playTryAgainTone(soundEffects);
                        setFeedback('Sıra karıştı! Baştan tekrar izle.');
                        setTimeout(() => playSimonSequence(simonSeq), 600);
                      }
                    }}
                    className={`tv-focusable h-28 rounded-3xl font-display text-lg font-extrabold text-white transition-transform ${
                      isLit ? `${c.activeBg} scale-105 ring-4 ring-slate-900` : c.bg
                    }`}
                  >
                    {c.name}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* 12. BASE 10 BUILDER */}
        {game.engine === 'base10-builder' && (
          <div className="space-y-4 max-w-lg mx-auto text-center">
            {(() => {
              const target = base10Targets[roundIdx % base10Targets.length];
              const total = tens * 10 + ones;
              return (
                <>
                  <div className="p-4 rounded-2xl bg-indigo-50 border border-indigo-200">
                    <span className="text-xs font-bold text-indigo-700 block">Hedef Sayı</span>
                    <span className="font-mono text-4xl font-extrabold text-indigo-950">{target}</span>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
                      <div className="text-xs font-bold text-slate-600">Onluk (10’luk): {tens}</div>
                      <div className="flex justify-center gap-2">
                        <button type="button" onClick={() => setTens((t) => Math.max(0, t - 1))} className="px-3 py-1.5 rounded-xl bg-white border font-bold">−10</button>
                        <button type="button" onClick={() => setTens((t) => Math.min(9, t + 1))} className="px-3 py-1.5 rounded-xl bg-blue-600 text-white font-bold">+10</button>
                      </div>
                    </div>
                    <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
                      <div className="text-xs font-bold text-slate-600">Birlik (1’lik): {ones}</div>
                      <div className="flex justify-center gap-2">
                        <button type="button" onClick={() => setOnes((o) => Math.max(0, o - 1))} className="px-3 py-1.5 rounded-xl bg-white border font-bold">−1</button>
                        <button type="button" onClick={() => setOnes((o) => Math.min(9, o + 1))} className="px-3 py-1.5 rounded-xl bg-amber-500 text-white font-bold">+1</button>
                      </div>
                    </div>
                  </div>
                  <div className="font-mono text-2xl font-bold text-slate-900">Oluşan Sayı: {total}</div>
                  <button
                    type="button"
                    onClick={() => {
                      if (total === target) {
                        triggerWin(`Süper! ${target} sayısını ${tens} onluk ve ${ones} birlik ile kurdun!`);
                        setTimeout(() => {
                          setTens(0);
                          setOnes(0);
                          setFeedback(null);
                          setRoundIdx((r) => r + 1);
                        }, 1000);
                      } else {
                        playTryAgainTone(soundEffects);
                        setFeedback(`Şu an ${total} oldu, hedefimiz ${target}.`);
                      }
                    }}
                    className="tv-focusable px-6 py-3 rounded-2xl bg-emerald-600 text-white font-bold text-sm"
                  >
                    Kontrol Et
                  </button>
                </>
              );
            })()}
          </div>
        )}

        {/* 13. COIN COUNTER */}
        {game.engine === 'coin-counter' && (
          <div className="space-y-4 max-w-lg mx-auto text-center">
            {(() => {
              const target = coinTargets[roundIdx % coinTargets.length];
              return (
                <>
                  <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200">
                    <span className="text-xs font-bold text-emerald-700 block">Alışveriş Tutarı</span>
                    <span className="font-mono text-3xl font-extrabold text-emerald-950">{target} TL</span>
                  </div>
                  <div className="font-mono text-2xl font-bold text-slate-900">
                    Kasaya Koyulan: <span className="text-blue-700">{coinsTotal} TL</span>
                  </div>
                  <div className="flex flex-wrap justify-center gap-3">
                    {[1, 5, 10].map((val) => (
                      <button
                        key={val}
                        type="button"
                        onClick={() => {
                          playTapPop(soundEffects);
                          const next = coinsTotal + val;
                          setCoinsTotal(next);
                          if (next === target) {
                            triggerWin(`Harika! Tam ${target} TL ödedin!`);
                            setTimeout(() => {
                              setCoinsTotal(0);
                              setFeedback(null);
                              setRoundIdx((r) => r + 1);
                            }, 1000);
                          } else if (next > target) {
                            playTryAgainTone(soundEffects);
                            setFeedback('Tutar fazla oldu, sıfırlayıp tam ödemeyi dene!');
                          }
                        }}
                        className="tv-focusable px-5 py-3 rounded-2xl bg-amber-400 border-2 border-amber-600 font-display text-lg font-extrabold text-slate-900"
                      >
                        +{val} TL Ekle
                      </button>
                    ))}
                    <button
                      type="button"
                      onClick={() => {
                        setCoinsTotal(0);
                        setFeedback(null);
                      }}
                      className="tv-focusable px-4 py-3 rounded-2xl bg-slate-100 font-bold text-sm text-slate-800"
                    >
                      Sıfırla
                    </button>
                  </div>
                </>
              );
            })()}
          </div>
        )}

        {/* 14. CLOCK SETTER */}
        {game.engine === 'clock-setter' && (
          <div className="space-y-4 max-w-lg mx-auto text-center">
            {(() => {
              const target = clockTargets[roundIdx % clockTargets.length];
              return (
                <>
                  <div className="p-4 rounded-2xl bg-teal-50 border border-teal-200 font-display text-xl font-extrabold text-teal-900">
                    Hedef: {target.text}
                  </div>
                  <div className="font-mono text-4xl font-extrabold text-slate-900 tabular-nums">
                    {String(clockHour).padStart(2, '0')}:{clockMin === 0 ? '00' : '30'}
                  </div>
                  <div className="flex flex-wrap justify-center gap-2">
                    <button type="button" onClick={() => setClockHour((h) => (h <= 1 ? 12 : h - 1))} className="px-4 py-2 rounded-xl bg-slate-100 font-bold">−1 Saat</button>
                    <button type="button" onClick={() => setClockHour((h) => (h >= 12 ? 1 : h + 1))} className="px-4 py-2 rounded-xl bg-slate-100 font-bold">+1 Saat</button>
                    <button type="button" onClick={() => setClockMin((m) => (m === 0 ? 30 : 0))} className="px-4 py-2 rounded-xl bg-amber-100 text-amber-900 font-bold">
                      {clockMin === 0 ? 'Buçuk (:30)' : 'Tam (:00)'}
                    </button>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      if (clockHour === target.h && clockMin === target.m) {
                        triggerWin(`Süper! ${target.text} ayarlandı.`);
                        setTimeout(() => {
                          setFeedback(null);
                          setRoundIdx((r) => r + 1);
                        }, 1000);
                      } else {
                        playTryAgainTone(soundEffects);
                        setFeedback('Saati kontrol edip tekrar dene!');
                      }
                    }}
                    className="tv-focusable px-6 py-3 rounded-2xl bg-emerald-600 text-white font-bold text-sm"
                  >
                    Saati Onayla
                  </button>
                </>
              );
            })()}
          </div>
        )}

        {/* 15. MAZE RUNNER */}
        {game.engine === 'maze-runner' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center max-w-2xl mx-auto">
            <div className="grid grid-cols-6 gap-1.5 bg-slate-200 p-2 rounded-2xl">
              {mazeGrid.map((row, rIdx) =>
                row.map((cell, cIdx) => {
                  const isPlayer = mazePos.r === rIdx && mazePos.c === cIdx;
                  return (
                    <div
                      key={`${rIdx}-${cIdx}`}
                      className={`aspect-square rounded-lg flex items-center justify-center font-bold ${
                        cell === 1 ? 'bg-slate-800' : cell === 2 ? 'bg-amber-100 border border-amber-400' : 'bg-white'
                      }`}
                    >
                      {isPlayer ? (
                        <span className="w-6 h-6 rounded-full bg-blue-600 text-white text-xs flex items-center justify-center animate-bounce-soft">
                          ★
                        </span>
                      ) : cell === 2 ? (
                        <Award className="w-5 h-5 text-amber-600" />
                      ) : null}
                    </div>
                  );
                })
              )}
            </div>
            <div className="flex flex-col items-center gap-2">
              <button type="button" onClick={() => moveMaze(-1, 0)} aria-label="Yukarı" className="tv-focusable w-14 h-14 rounded-2xl bg-blue-600 text-white flex items-center justify-center">
                <ArrowUp className="w-6 h-6" />
              </button>
              <div className="flex items-center gap-2">
                <button type="button" onClick={() => moveMaze(0, -1)} aria-label="Sol" className="tv-focusable w-14 h-14 rounded-2xl bg-blue-600 text-white flex items-center justify-center">
                  <ArrowLeft className="w-6 h-6" />
                </button>
                <button type="button" onClick={() => moveMaze(1, 0)} aria-label="Aşağı" className="tv-focusable w-14 h-14 rounded-2xl bg-blue-600 text-white flex items-center justify-center">
                  <ArrowDown className="w-6 h-6" />
                </button>
                <button type="button" onClick={() => moveMaze(0, 1)} aria-label="Sağ" className="tv-focusable w-14 h-14 rounded-2xl bg-blue-600 text-white flex items-center justify-center">
                  <ArrowRight className="w-6 h-6" />
                </button>
              </div>
              <button
                type="button"
                onClick={() => {
                  setMazePos({ r: 0, c: 0 });
                  setMazeWon(false);
                  setFeedback(null);
                }}
                className="mt-2 px-4 py-2 rounded-xl bg-slate-100 text-xs font-bold text-slate-800"
              >
                Yeniden Başla
              </button>
            </div>
          </div>
        )}

        {/* 16. SUDOKU 3x3 */}
        {game.engine === 'sudoku-3x3' && (
          <div className="space-y-4 max-w-sm mx-auto text-center">
            <p className="text-xs sm:text-sm text-slate-600">
              Boş kutulara dokunarak her satır ve sütunda Daire, Kare ve Üçgen olacak şekilde tamamla!
            </p>
            <div className="grid grid-cols-3 gap-2 bg-slate-200 p-2 rounded-2xl">
              {sudokuCells.map((cell, i) => (
                <button
                  key={i}
                  type="button"
                  disabled={sudokuFixed[i]}
                  onClick={() => {
                    playTapPop(soundEffects);
                    const nextIdx = cell ? (sudokuTarget.indexOf(cell) + 1) % 3 : 0;
                    const updated = [...sudokuCells];
                    updated[i] = sudokuTarget[nextIdx];
                    setSudokuCells(updated);
                    // Check solution: row 0 [c,s,t], row 1 [s,t,c], row 2 [t,c,s]
                    const isSolved =
                      updated[1] === 'square' && updated[3] === 'square' && updated[8] === 'square';
                    if (isSolved) {
                      triggerWin('Harika BİLSEM mantığı! 3×3 Şekil Sudoku çözüldü!');
                    }
                  }}
                  className={`tv-focusable aspect-square rounded-xl flex items-center justify-center border-2 ${
                    sudokuFixed[i] ? 'bg-slate-100 border-slate-300' : 'bg-amber-50 border-amber-400'
                  }`}
                >
                  {cell ? (
                    <ShapeGlyphView
                      glyph={{
                        shape: cell,
                        color: cell === 'circle' ? '#2563EB' : cell === 'square' ? '#DC2626' : '#059669',
                      }}
                      boxSize={44}
                    />
                  ) : (
                    <HelpCircle className="w-6 h-6 text-amber-500" />
                  )}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* 17. HANOI TOWERS */}
        {game.engine === 'hanoi-towers' && (
          <div className="space-y-4 max-w-xl mx-auto text-center">
            <p className="text-xs sm:text-sm text-slate-600">
              Bir kuleye dokunup en üstteki halkayı al, sonra hedef kuleye dokun (Büyük halka küçüğün üstüne gelmez!).
            </p>
            <div className="grid grid-cols-3 gap-3">
              {pegs.map((stack, pIdx) => (
                <button
                  key={pIdx}
                  type="button"
                  onClick={() => {
                    if (selectedPeg === null) {
                      if (stack.length === 0) return;
                      playTapPop(soundEffects);
                      setSelectedPeg(pIdx);
                    } else if (selectedPeg === pIdx) {
                      setSelectedPeg(null);
                    } else {
                      const fromStack = [...pegs[selectedPeg]];
                      const moving = fromStack[fromStack.length - 1];
                      const toStack = [...pegs[pIdx]];
                      const topDest = toStack[toStack.length - 1];
                      if (topDest !== undefined && moving > topDest) {
                        playTryAgainTone(soundEffects);
                        setFeedback('Büyük halka küçüğün üzerine konulamaz!');
                        setSelectedPeg(null);
                        return;
                      }
                      fromStack.pop();
                      toStack.push(moving);
                      const nextPegs = pegs.map((s, idx) =>
                        idx === selectedPeg ? fromStack : idx === pIdx ? toStack : s
                      );
                      setPegs(nextPegs);
                      setSelectedPeg(null);
                      setFeedback(null);
                      playTapPop(soundEffects);
                      if (nextPegs[2].length === 3) {
                        triggerWin('Tebrikler! Tüm kuleyi sağ direğe başarıyla taşıdın!');
                      }
                    }
                  }}
                  className={`tv-focusable h-44 rounded-2xl border-2 p-3 flex flex-col-reverse items-center justify-start gap-2 ${
                    selectedPeg === pIdx ? 'bg-blue-50 border-blue-500' : 'bg-slate-50 border-slate-200'
                  }`}
                >
                  <span className="text-[11px] font-bold text-slate-400">{pIdx + 1}. Direk</span>
                  {stack.map((disk) => (
                    <div
                      key={disk}
                      className={`h-7 rounded-xl font-bold text-xs text-white flex items-center justify-center ${
                        disk === 3 ? 'w-28 bg-rose-500' : disk === 2 ? 'w-20 bg-amber-500' : 'w-12 bg-emerald-500'
                      }`}
                    >
                      {disk}
                    </div>
                  ))}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* 18. SYMMETRY MIRROR */}
        {game.engine === 'symmetry-mirror' && (
          <div className="space-y-4 max-w-md mx-auto text-center">
            <p className="text-xs sm:text-sm text-slate-600">
              Sol taraftaki mavi desenin sağ tarafa ayna simetrisini karelere dokunarak oluştur!
            </p>
            <div className="grid grid-cols-2 gap-4 bg-slate-100 p-4 rounded-2xl">
              <div className="grid grid-cols-3 gap-1.5">
                {leftMirrorPattern.map((v, i) => (
                  <div
                    key={i}
                    className={`aspect-square rounded-lg border ${v ? 'bg-blue-600 border-blue-700' : 'bg-white border-slate-200'}`}
                  />
                ))}
              </div>
              <div className="grid grid-cols-3 gap-1.5">
                {rightMirror.map((v, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => {
                      playTapPop(soundEffects);
                      const next = [...rightMirror];
                      next[i] = v ? 0 : 1;
                      setRightMirror(next);
                      // Check horizontal mirror per row (3 cols): row r, col c mirrors col 2-c
                      const ok = next.every((val, idx) => {
                        const r = Math.floor(idx / 3);
                        const c = idx % 3;
                        return val === leftMirrorPattern[r * 3 + (2 - c)];
                      });
                      if (ok) triggerWin('Harika! Ayna simetrisini kusursuz çizdin!');
                    }}
                    className={`tv-focusable aspect-square rounded-lg border ${
                      v ? 'bg-emerald-600 border-emerald-700' : 'bg-white border-amber-300'
                    }`}
                  />
                ))}
              </div>
            </div>
          </div>
        )}

        {/* 19. CIPHER BREAK */}
        {game.engine === 'cipher-break' && (
          <div className="space-y-5 max-w-lg mx-auto text-center">
            {(() => {
              const r = cipherRounds[roundIdx % cipherRounds.length];
              return (
                <>
                  <div className="grid grid-cols-3 gap-2">
                    {r.pairs.map((p, i) => (
                      <div key={i} className="p-3 rounded-2xl bg-slate-50 border border-slate-200 flex items-center justify-center gap-2">
                        <ShapeGlyphView glyph={{ shape: p.s, color: p.c }} boxSize={36} />
                        <span className="font-mono text-xl font-bold">= {p.v}</span>
                      </div>
                    ))}
                  </div>
                  <div className="p-4 rounded-2xl bg-amber-50 border border-amber-300 flex items-center justify-center gap-3">
                    {r.ask.map((idx, i) => (
                      <ShapeGlyphView key={i} glyph={{ shape: r.pairs[idx].s, color: r.pairs[idx].c }} boxSize={44} />
                    ))}
                    <span className="font-display text-2xl font-extrabold text-amber-800">= ?</span>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                    {r.opts.map((opt) => (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => {
                          if (opt === r.ans) {
                            triggerWin(`Şifre kırıldı! Doğru kod ${opt}.`);
                            setTimeout(() => {
                              setFeedback(null);
                              setRoundIdx((x) => x + 1);
                            }, 900);
                          } else {
                            playTryAgainTone(soundEffects);
                          }
                        }}
                        className="tv-focusable h-14 rounded-2xl bg-white border-2 border-slate-200 hover:border-blue-500 font-mono text-xl font-extrabold"
                      >
                        {opt}
                      </button>
                    ))}
                  </div>
                </>
              );
            })()}
          </div>
        )}

        {/* 20. CANVAS DRAW */}
        {game.engine === 'canvas-draw' && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap gap-1.5">
                {(game.canvasMode === 'numbers'
                  ? ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9']
                  : game.canvasMode === 'free'
                  ? []
                  : ['A', 'B', 'C', 'E', 'K', 'L', 'M', 'O', 'S', 'T']
                ).map((ch) => (
                  <button
                    key={ch}
                    type="button"
                    onClick={() => {
                      setTraceChar(ch);
                      const cvs = canvasRef.current;
                      cvs?.getContext('2d')?.clearRect(0, 0, cvs.width, cvs.height);
                      onSpeak(ch);
                    }}
                    className={`tv-focusable w-9 h-9 rounded-xl font-display font-bold border ${
                      traceChar === ch ? 'bg-slate-900 text-white' : 'bg-slate-50 text-slate-800'
                    }`}
                  >
                    {ch}
                  </button>
                ))}
              </div>
              <div className="flex items-center gap-2">
                {['#2563EB', '#DC2626', '#059669', '#D97706', '#7C3AED'].map((col) => (
                  <button
                    key={col}
                    type="button"
                    onClick={() => setBrushColor(col)}
                    className={`w-8 h-8 rounded-full border-2 ${brushColor === col ? 'border-slate-900 scale-110' : 'border-white'}`}
                    style={{ backgroundColor: col }}
                    aria-label="Fırça rengi"
                  />
                ))}
                <button
                  type="button"
                  onClick={() => {
                    const cvs = canvasRef.current;
                    cvs?.getContext('2d')?.clearRect(0, 0, cvs.width, cvs.height);
                  }}
                  className="px-3 py-1.5 rounded-xl bg-slate-100 text-xs font-bold inline-flex items-center gap-1"
                >
                  <Eraser className="w-3.5 h-3.5" />
                  Temizle
                </button>
                <button
                  type="button"
                  onClick={() => triggerWin('Harika çizim! Çalışman rapora eklendi.')}
                  className="px-4 py-1.5 rounded-xl bg-emerald-600 text-white text-xs font-bold"
                >
                  Kaydet
                </button>
              </div>
            </div>
            <div className="relative w-full max-w-xl mx-auto h-64 rounded-2xl bg-slate-50 border-2 border-dashed border-slate-300 overflow-hidden touch-none">
              {traceChar && (
                <div className="absolute inset-0 flex items-center justify-center font-display text-[140px] font-extrabold text-slate-200 select-none pointer-events-none">
                  {traceChar}
                </div>
              )}
              <canvas
                ref={canvasRef}
                width={640}
                height={300}
                onPointerDown={drawPointerDown}
                onPointerMove={drawPointerMove}
                onPointerUp={() => { drawingRef.current = false; }}
                onPointerLeave={() => { drawingRef.current = false; }}
                className="relative z-10 w-full h-full cursor-crosshair"
              />
            </div>
          </div>
        )}

        {/* 21. PIXEL PAINTER */}
        {game.engine === 'pixel-painter' && (
          <div className="space-y-4 max-w-md mx-auto text-center">
            <div className="flex flex-wrap justify-center gap-2">
              {PIXEL_COLORS.map((col) => (
                <button
                  key={col}
                  type="button"
                  onClick={() => setPixelColor(col)}
                  className={`w-8 h-8 rounded-lg border-2 ${pixelColor === col ? 'border-slate-900 scale-110' : 'border-slate-300'}`}
                  style={{ backgroundColor: col }}
                  aria-label="Piksel rengi"
                />
              ))}
              <button
                type="button"
                onClick={() => triggerWin('Harika piksel sanat eseri!')}
                className="px-3 py-1.5 rounded-xl bg-emerald-600 text-white text-xs font-bold"
              >
                Tamamladım
              </button>
            </div>
            <div className="grid grid-cols-8 gap-1 bg-slate-200 p-2 rounded-2xl">
              {pixelGrid.map((col, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => {
                    playTapPop(soundEffects);
                    const next = [...pixelGrid];
                    next[idx] = pixelColor;
                    setPixelGrid(next);
                  }}
                  className="aspect-square rounded border border-slate-300/60"
                  style={{ backgroundColor: col }}
                  aria-label={`Kare ${idx + 1}`}
                />
              ))}
            </div>
          </div>
        )}

        {/* 22. COLOR MIX CHALLENGE */}
        {game.engine === 'color-lab-challenge' && (
          <div className="space-y-5 max-w-lg mx-auto text-center">
            {(() => {
              const c = colorMixTargets[roundIdx % colorMixTargets.length];
              return (
                <>
                  <div className="flex items-center justify-center gap-4">
                    <div className="flex flex-col items-center gap-1">
                      <span className="w-16 h-16 rounded-2xl border-2 border-slate-200" style={{ backgroundColor: c.hexA }} />
                      <span className="text-xs font-bold">{c.a}</span>
                    </div>
                    <span className="text-2xl font-extrabold">+</span>
                    <div className="flex flex-col items-center gap-1">
                      <span className="w-16 h-16 rounded-2xl border-2 border-slate-200" style={{ backgroundColor: c.hexB }} />
                      <span className="text-xs font-bold">{c.b}</span>
                    </div>
                    <span className="text-2xl font-extrabold">= ?</span>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    {c.choices.map((ch) => (
                      <button
                        key={ch}
                        type="button"
                        onClick={() => {
                          if (ch === c.ans) {
                            triggerWin(`Doğru! ${c.a} + ${c.b} = ${c.ans}`);
                            setTimeout(() => {
                              setFeedback(null);
                              setRoundIdx((x) => x + 1);
                            }, 900);
                          } else {
                            playTryAgainTone(soundEffects);
                          }
                        }}
                        className="tv-focusable p-4 rounded-2xl bg-white border-2 border-slate-200 hover:border-blue-500 font-display text-lg font-bold"
                      >
                        {ch}
                      </button>
                    ))}
                  </div>
                </>
              );
            })()}
          </div>
        )}

        {/* 23. PIANO XYLO */}
        {game.engine === 'piano-play' && (
          <div className="space-y-4 max-w-2xl mx-auto text-center">
            <div className="flex flex-wrap items-center justify-between gap-2 bg-violet-50 p-3 rounded-2xl border border-violet-200">
              <span className="text-xs sm:text-sm font-bold text-violet-900">
                Melodi Hedefi: {pianoGoal.map((i) => PIANO_KEYS[i].note).join(' - ')} (İlerleme: {pianoStep}/{pianoGoal.length})
              </span>
              <button
                type="button"
                onClick={() => {
                  pianoGoal.forEach((kIdx, step) => {
                    setTimeout(() => playMusicalNote(PIANO_KEYS[kIdx].freq, soundEffects), step * 380);
                  });
                }}
                className="px-3 py-1.5 rounded-xl bg-violet-600 text-white text-xs font-bold"
              >
                Melodiyi Dinle
              </button>
            </div>
            <div className="grid grid-cols-4 sm:grid-cols-8 gap-2">
              {PIANO_KEYS.map((k, idx) => (
                <button
                  key={k.note}
                  type="button"
                  onClick={() => {
                    playMusicalNote(k.freq, soundEffects);
                    if (idx === pianoGoal[pianoStep]) {
                      const nextStep = pianoStep + 1;
                      setPianoStep(nextStep);
                      if (nextStep === pianoGoal.length) {
                        triggerWin('Harika! Ksilofon melodisini eksiksiz çaldın!');
                        setTimeout(() => {
                          setPianoStep(0);
                          setFeedback(null);
                        }, 1000);
                      }
                    } else {
                      setPianoStep(0);
                    }
                  }}
                  className={`tv-focusable h-28 rounded-2xl font-display text-lg font-extrabold border-2 border-slate-900/15 active:scale-95 transition-transform ${k.cls}`}
                >
                  {k.note}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* 24. ANIMATED SHAPE CATCH */}
        {game.engine === 'shape-catch' && (
          <div className="space-y-5 max-w-lg mx-auto text-center">
            {(() => {
              const target = SHAPE_BANK[roundIdx % SHAPE_BANK.length];
              return (
                <>
                  <div className="p-4 rounded-2xl bg-cyan-50 border border-cyan-200">
                    <div className="font-display text-xl font-extrabold text-cyan-950">
                      Bana “{target.name}” şeklini yakala!
                    </div>
                    <div className="text-xs text-cyan-800 mt-1">{target.hint}</div>
                  </div>
                  <div className="grid grid-cols-3 gap-3">
                    {SHAPE_BANK.map((s, idx) => (
                      <button
                        key={s.shape}
                        type="button"
                        onClick={() => {
                          if (s.shape === target.shape) {
                            triggerWin(`Harika! ${s.name} şeklini yakaladın!`);
                            setTimeout(() => {
                              setFeedback(null);
                              setRoundIdx((r) => r + 1);
                            }, 900);
                          } else {
                            playTryAgainTone(soundEffects);
                            setFeedback(`Bu ${s.name}, aradığımız ise ${target.name}!`);
                          }
                        }}
                        className="tv-focusable p-4 rounded-2xl bg-white border-2 border-slate-200 hover:border-blue-500 flex flex-col items-center gap-2"
                      >
                        <div className={idx % 2 === 0 ? 'animate-bounce-soft' : 'animate-float-slow'}>
                          <ShapeGlyphView glyph={{ shape: s.shape, color: s.color }} boxSize={52} />
                        </div>
                      </button>
                    ))}
                  </div>
                </>
              );
            })()}
          </div>
        )}

        {/* 25. SORTING GAME (Recycling / Values Education) */}
        {game.engine === 'sorting-game' && game.sortConfig && (
          <div className="space-y-5 max-w-xl mx-auto text-center">
            {(() => {
              const items = game.sortConfig.items;
              const current = items[sortIdx % items.length];
              const handleSort = (picked: 'left' | 'right') => {
                if (picked === current.bin) {
                  playSuccessChime(soundEffects);
                  if (sortIdx + 1 >= items.length) {
                    triggerWin('Tebrikler! Tüm seçimleri doğru sınıflandırdın!');
                    setTimeout(() => {
                      setSortIdx(0);
                      setFeedback(null);
                    }, 1100);
                  } else {
                    setSortIdx((s) => s + 1);
                    setFeedback('Doğru seçim! Harikasın!');
                  }
                } else {
                  playTryAgainTone(soundEffects);
                  setFeedback('Bu davranış diğer gruba uygun, tekrar düşün!');
                }
              };

              return (
                <>
                  <div className="p-6 rounded-2xl bg-slate-50 border border-slate-200 font-display text-xl sm:text-2xl font-extrabold text-slate-900">
                    “{current.label}”
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <button
                      type="button"
                      onClick={() => handleSort('left')}
                      className="tv-focusable p-5 rounded-2xl bg-emerald-50 border-2 border-emerald-300 hover:bg-emerald-100 font-display text-lg font-extrabold text-emerald-950"
                    >
                      {game.sortConfig.leftBin}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleSort('right')}
                      className="tv-focusable p-5 rounded-2xl bg-amber-50 border-2 border-amber-300 hover:bg-amber-100 font-display text-lg font-extrabold text-amber-950"
                    >
                      {game.sortConfig.rightBin}
                    </button>
                  </div>
                </>
              );
            })()}
          </div>
        )}
      </div>
    </div>
  );
};
