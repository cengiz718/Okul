import React, { useMemo, useState } from 'react';
import {
  Calculator,
  CheckCircle2,
  Compass,
  Eye,
  Gamepad2,
  Grid,
  Home,
  Layers,
  MousePointerClick,
  Play,
  Puzzle,
  Search,
  Sparkles,
  Trophy,
  Type,
} from 'lucide-react';
import {
  EDUCATIONAL_GAMES,
  EducationalGameDef,
  GameCategoryFilter,
} from '../data/educationalGames';
import { ActivityLogEntry, DifficultyLevel, ReportSubjectKey } from '../types/education';
import { playTapPop } from '../utils/audioSpeech';
import { GamePlayArena } from './GamePlayArena';

interface GamesHubProps {
  profileLogs: ActivityLogEntry[];
  soundEffects: boolean;
  animationsEnabled: boolean;
  onSpeak: (text: string, lang?: string) => void;
  onRecordGameResult: (
    subject: ReportSubjectKey,
    moduleId: string,
    moduleTitle: string,
    isCorrect: boolean,
    durationSec: number,
    difficulty: DifficultyLevel
  ) => void;
  onBack: () => void;
}

const CATEGORIES: GameCategoryFilter[] = [
  'Tümü',
  'Gölge & Dikkat',
  'Türkçe & Okuma',
  'Matematik & Ritmik',
  'Zeka & Hafıza',
  'Sanat, Müzik & Keşif',
];

const QUICK_SHOWCASE: {
  title: string;
  query: string;
  icon: React.ComponentType<{ className?: string }>;
  badgeBg: string;
}[] = [
  { title: 'Harf Bulma', query: 'Harf', icon: Type, badgeBg: 'bg-sky-100 text-sky-700' },
  { title: 'Hece Birleştirme', query: 'Hece', icon: Puzzle, badgeBg: 'bg-emerald-100 text-emerald-700' },
  { title: 'Matematik Oyunları', query: 'Toplama', icon: Calculator, badgeBg: 'bg-rose-100 text-rose-700' },
  { title: 'Hafıza Oyunu', query: 'Hafıza', icon: Grid, badgeBg: 'bg-amber-100 text-amber-700' },
  { title: 'Yapboz & Şekil', query: 'Şekil', icon: Layers, badgeBg: 'bg-violet-100 text-violet-700' },
  { title: 'Labirent', query: 'Labirent', icon: Compass, badgeBg: 'bg-lime-100 text-lime-700' },
  { title: 'Dikkat & Fark Bulma', query: 'Fark', icon: Eye, badgeBg: 'bg-orange-100 text-orange-700' },
  { title: 'Sürükle & Kur', query: 'Kule', icon: MousePointerClick, badgeBg: 'bg-teal-100 text-teal-700' },
];

export const GamesHub: React.FC<GamesHubProps> = ({
  profileLogs,
  soundEffects,
  onSpeak,
  onRecordGameResult,
  onBack,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<GameCategoryFilter>('Tümü');
  const [difficultyFilter, setDifficultyFilter] = useState<'Tümü' | DifficultyLevel>('Tümü');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeGame, setActiveGame] = useState<EducationalGameDef | null>(null);

  const completedIds = useMemo(() => {
    const ids = new Set<string>();
    for (const log of profileLogs) {
      if (log.kind === 'game' && log.isCorrect) {
        ids.add(log.moduleId);
      }
    }
    return ids;
  }, [profileLogs]);

  const filteredGames = useMemo(() => {
    const q = searchQuery.trim().toLocaleLowerCase('tr-TR');
    return EDUCATIONAL_GAMES.filter((g) => {
      const catOk = selectedCategory === 'Tümü' || g.category === selectedCategory;
      const diffOk = difficultyFilter === 'Tümü' || g.difficulty === difficultyFilter;
      const textOk =
        !q ||
        g.title.toLocaleLowerCase('tr-TR').includes(q) ||
        g.desc.toLocaleLowerCase('tr-TR').includes(q);
      return catOk && diffOk && textOk;
    });
  }, [selectedCategory, difficultyFilter, searchQuery]);

  const featuredGame = useMemo(
    () => EDUCATIONAL_GAMES.find((g) => g.title.includes('Hece')) || EDUCATIONAL_GAMES[0],
    []
  );

  if (activeGame) {
    return (
      <GamePlayArena
        game={activeGame}
        soundEffects={soundEffects}
        onSpeak={onSpeak}
        onRecordGameResult={(subject, modId, modTitle, ok, dur, diff) => {
          onRecordGameResult(subject, modId, modTitle, ok, dur, diff);
        }}
        onBackToList={() => {
          playTapPop(soundEffects);
          setActiveGame(null);
        }}
      />
    );
  }

  return (
    <div className="space-y-6 pb-20 md:pb-8 animate-pop-in">
      {/* Glossy Blue Eğitici Oyunlar Header matching Reference */}
      <div className="rounded-3xl overflow-hidden border-2 border-white shadow-lg bg-white">
        <div className="kid-header-bar px-4 sm:px-6 py-3.5 text-white flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onBack}
              className="tv-focusable w-11 h-11 rounded-full bg-white text-sky-700 flex items-center justify-center shadow-sm hover:bg-sky-50 shrink-0"
              aria-label="Ana Menü"
            >
              <Home className="w-5 h-5" />
            </button>
            <div>
              <h1 className="font-display text-xl sm:text-2xl font-extrabold flex items-center gap-2">
                <Trophy className="w-6 h-6 text-amber-300" />
                <span>Eğitici Oyunlar (50 Gerçek Oyun)</span>
              </h1>
              <p className="text-xs text-sky-100 font-medium">
                Gölge, hafıza, dikkat, hece, matematik, labirent ve uzamsal düşünme oyunları
              </p>
            </div>
          </div>

          <div className="bg-white/95 text-amber-800 rounded-2xl px-3.5 py-1.5 font-display font-extrabold text-sm tabular-nums shadow-sm">
            Tamamlanan: {completedIds.size}/50
          </div>
        </div>

        {/* 8 Reference Quick-Launch Category Tiles + Spotlight Banner */}
        <div className="p-4 sm:p-6 bg-gradient-to-b from-sky-50/70 to-amber-50/30 space-y-4">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {QUICK_SHOWCASE.map((card) => {
              const Icon = card.icon;
              const matched = EDUCATIONAL_GAMES.find((g) =>
                g.title.toLocaleLowerCase('tr-TR').includes(card.query.toLocaleLowerCase('tr-TR'))
              );
              return (
                <button
                  key={card.title}
                  type="button"
                  onClick={() => {
                    playTapPop(soundEffects);
                    if (matched) {
                      setActiveGame(matched);
                      onSpeak(`${matched.title}. ${matched.desc}`);
                    } else {
                      setSearchQuery(card.query);
                    }
                  }}
                  className="tv-focusable aero-card rounded-2xl border-2 border-amber-100 bg-white p-3.5 flex flex-col items-center justify-center gap-2 text-center hover:border-sky-400"
                >
                  <div className={`w-12 h-12 rounded-2xl flex items-center justify-center ${card.badgeBg}`}>
                    <Icon className="w-6 h-6" />
                  </div>
                  <span className="font-display font-extrabold text-xs sm:text-sm text-slate-900">
                    {card.title}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Highlighted Spotlight Game Banner */}
          <div className="rounded-2xl bg-gradient-to-r from-amber-300 via-yellow-300 to-amber-200 border-2 border-white shadow-sm px-4 py-3 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-white text-violet-700 flex items-center justify-center shadow-sm">
                <Gamepad2 className="w-5 h-5" />
              </div>
              <div className="font-display font-extrabold text-sm sm:text-base text-slate-900">
                Önerilen Oyun: {featuredGame.title} ({featuredGame.difficulty})
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                playTapPop(soundEffects);
                setActiveGame(featuredGame);
                onSpeak(`${featuredGame.title}. ${featuredGame.desc}`);
              }}
              className="tv-focusable kid-tile rounded-xl px-5 py-2 bg-gradient-to-b from-emerald-400 to-emerald-600 text-white font-display font-extrabold text-sm"
            >
              Oyna
            </button>
          </div>
        </div>
      </div>

      {/* Filters & Search */}
      <div className="aero-panel rounded-3xl p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-1.5">
            {CATEGORIES.map((cat) => {
              const count =
                cat === 'Tümü'
                  ? EDUCATIONAL_GAMES.length
                  : EDUCATIONAL_GAMES.filter((g) => g.category === cat).length;
              const active = selectedCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => {
                    playTapPop(soundEffects);
                    setSelectedCategory(cat);
                  }}
                  className={`tv-focusable px-3 py-1.5 rounded-xl text-xs font-bold border min-h-[38px] ${
                    active
                      ? 'bg-sky-600 text-white border-sky-700'
                      : 'bg-white text-slate-700 border-slate-200 hover:bg-sky-50'
                  }`}
                >
                  {cat} ({count})
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
            <div className="flex items-center gap-1 bg-sky-50 p-1 rounded-xl border border-sky-200">
              {(['Tümü', 'Kolay', 'Orta', 'Zor'] as const).map((lvl) => (
                <button
                  key={lvl}
                  type="button"
                  onClick={() => setDifficultyFilter(lvl)}
                  className={`tv-focusable px-2.5 py-1 rounded-lg text-xs font-bold min-h-[32px] ${
                    difficultyFilter === lvl ? 'bg-white text-sky-900 shadow-sm' : 'text-slate-600'
                  }`}
                >
                  {lvl}
                </button>
              ))}
            </div>

            <div className="relative flex-1 sm:w-56">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Oyun ara..."
                aria-label="Oyunlarda ara"
                className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 bg-white text-sm"
              />
            </div>
          </div>
        </div>
      </div>

      {/* All 50 Playable Games Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredGames.map((g) => {
          const isDone = completedIds.has(g.id);
          return (
            <button
              key={g.id}
              type="button"
              onClick={() => {
                playTapPop(soundEffects);
                setActiveGame(g);
                onSpeak(`${g.title}. ${g.desc}`);
              }}
              className="tv-focusable aero-card group text-left rounded-3xl border border-sky-100 p-4 sm:p-5 hover:border-sky-400 flex flex-col justify-between gap-3"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="text-xs font-bold text-sky-700 tabular-nums">
                  #{String(g.num).padStart(2, '0')} · {g.category}
                </div>
                {isDone ? (
                  <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                ) : (
                  <Sparkles className="w-4 h-4 text-amber-400 shrink-0" />
                )}
              </div>

              <div>
                <h2 className="font-display text-base sm:text-lg font-extrabold text-slate-900 group-hover:text-sky-700 transition-colors">
                  {g.title}
                </h2>
                <p className="mt-1 text-xs text-slate-600 line-clamp-2">{g.desc}</p>
              </div>

              <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs font-bold">
                <span className="text-slate-500">Seviye: {g.difficulty}</span>
                <span className="inline-flex items-center gap-1 text-sky-700">
                  <Play className="w-3.5 h-3.5 fill-current" />
                  <span>Oyna</span>
                </span>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};
