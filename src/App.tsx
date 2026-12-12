import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  BarChart3,
  BookOpen,
  Gamepad2,
  Home,
  RotateCcw,
  Sparkles,
  Square,
  Tv,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { APKGuideModal } from './components/APKGuideModal';
import { CategoryView } from './components/CategoryView';
import { DevelopmentReportsView } from './components/DevelopmentReportsView';
import { FloatingWiseOwl } from './components/FloatingWiseOwl';
import { GamesHub } from './components/GamesHub';
import { HomeView } from './components/HomeView';
import { LessonPlayer } from './components/LessonPlayer';
import { ParentPanelView } from './components/ParentPanelView';
import { ReadingStudio } from './components/ReadingStudio';
import { TopBar } from './components/TopBar';
import { BILSEM_MODULES } from './data/bilsemQuestions';
import { EXTRA_ACADEMY_MODULES } from './data/extraAcademies';
import { FIRST_GRADE_MODULES } from './data/firstGradeLessons';
import { PRESCHOOL_MODULES } from './data/preschoolLessons';
import { useOnlineStatus } from './hooks/usePWAInstall';
import { useTVNavigation } from './hooks/useTVNavigation';
import {
  AgeGroupId,
  CategoryId,
  ChildProfile,
  DifficultyLevel,
  LessonModule,
  OkulumStore,
  ParentSettings,
  ReadingSessionLog,
  ReportSubjectKey,
} from './types/education';
import { playTapPop, useTurkishSpeech } from './utils/audioSpeech';
import {
  getLocalDateKey,
  loadOkulumStore,
  saveOkulumStore,
} from './utils/progressStore';

const ALL_MODULES: LessonModule[] = [
  ...BILSEM_MODULES,
  ...FIRST_GRADE_MODULES,
  ...PRESCHOOL_MODULES,
  ...EXTRA_ACADEMY_MODULES,
];

const SECTION_LABELS: Record<CategoryId, string> = {
  'okuma-turkce': 'Okuma ve Türkçe',
  'heceleme-sesli': 'Renkli Heceleme ve Sesli Okuma',
  'okuma-parcalari': 'Okuma Parçaları',
  matematik: 'Matematik',
  bilsem: 'BİLSEM ve Zekâ Gelişimi',
  'okul-oncesi': 'Okul Öncesi',
  'birinci-sinif': 'İlkokul 1. Sınıf',
  'bilim-kesif': 'Bilim ve Keşif',
  ingilizce: 'İngilizce',
  'islami-egitim': 'İslami Eğitim ve Değerler',
  'egitici-oyunlar': 'Eğitici Oyunlar',
  'hikayeler-masallar': 'Hikâyeler ve Masallar',
  'gelisim-raporlari': 'Gelişim Raporları',
  'ebeveyn-paneli': 'Ebeveyn Paneli',
};

export default function App() {
  const [store, setStore] = useState<OkulumStore>(() => loadOkulumStore());
  const [activeSection, setActiveSection] = useState<CategoryId | 'home'>('home');
  const [activeModule, setActiveModule] = useState<LessonModule | null>(null);
  const [installModalOpen, setInstallModalOpen] = useState(false);
  const [limitNoticeDismissed, setLimitNoticeDismissed] = useState(false);

  // Live Date, Clock & Active Study Session Timer
  const [nowDate, setNowDate] = useState<Date>(() => new Date());
  const [sessionSeconds, setSessionSeconds] = useState(0);

  useEffect(() => {
    const id = window.setInterval(() => {
      setNowDate(new Date());
      setSessionSeconds((s) => s + 1);
    }, 1000);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    saveOkulumStore(store);
  }, [store]);

  const activeProfile = useMemo(
    () =>
      store.profiles.find((p) => p.id === store.activeProfileId) ||
      store.profiles[0],
    [store.profiles, store.activeProfileId]
  );

  const isOnline = useOnlineStatus();
  const {
    isSpeaking,
    setSpeechRate,
    setAutoRead,
    setSoundEffects,
    ttsWarning,
    hasLastSpoken,
    clearTtsWarning,
    speak,
    replay,
    stop,
  } = useTurkishSpeech();

  useEffect(() => {
    setSpeechRate(store.settings.speechRate);
    setAutoRead(store.settings.autoRead);
    setSoundEffects(store.settings.soundEffects);
  }, [store.settings, setSpeechRate, setAutoRead, setSoundEffects]);

  // Apply live global font scale across all rem-based typography
  useEffect(() => {
    const basePx = 16 * (store.settings.fontScale || 1);
    document.documentElement.style.fontSize = `${basePx}px`;
    return () => {
      document.documentElement.style.fontSize = '';
    };
  }, [store.settings.fontScale]);

  const updateSettings = useCallback((partial: Partial<ParentSettings>) => {
    setStore((prev) => ({
      ...prev,
      settings: { ...prev.settings, ...partial },
    }));
  }, []);

  const handleBack = useCallback(() => {
    if (installModalOpen) {
      setInstallModalOpen(false);
      return;
    }
    if (activeModule) {
      stop();
      setActiveModule(null);
      return;
    }
    if (activeSection !== 'home') {
      stop();
      setActiveSection('home');
    }
  }, [installModalOpen, activeModule, activeSection, stop]);

  useTVNavigation(handleBack);

  const handleNavigate = (target: CategoryId | 'home') => {
    playTapPop(store.settings.soundEffects);
    stop();
    setActiveModule(null);
    setActiveSection(target);
    if (
      target !== 'home' &&
      target !== 'gelisim-raporlari' &&
      target !== 'ebeveyn-paneli'
    ) {
      setStore((prev) => ({
        ...prev,
        lastVisited: {
          section: target,
          label: SECTION_LABELS[target] || target,
          updatedAt: new Date().toISOString(),
        },
      }));
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenModule = (mod: LessonModule) => {
    playTapPop(store.settings.soundEffects);
    setActiveModule(mod);
    setStore((prev) => ({
      ...prev,
      lastVisited: {
        section: mod.category,
        moduleId: mod.id,
        label: mod.title,
        updatedAt: new Date().toISOString(),
      },
    }));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleResumeLast = () => {
    const lv = store.lastVisited;
    if (!lv) {
      handleNavigate('heceleme-sesli');
      return;
    }
    playTapPop(store.settings.soundEffects);
    stop();
    setActiveSection(lv.section);
    if (lv.moduleId) {
      const found = ALL_MODULES.find((m) => m.id === lv.moduleId) || null;
      setActiveModule(found);
    } else {
      setActiveModule(null);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectAgeGroup = (age: AgeGroupId) => {
    playTapPop(store.settings.soundEffects);
    const labelMap: Record<AgeGroupId, string> = {
      '3-4': '3–4 Yaş Okul Öncesi',
      '5-6': '5–6 Yaş Hazırlık',
      '6-7': 'İlkokul 1. Sınıf',
      ileri: 'İleri Seviye & BİLSEM',
    };
    setStore((prev) => ({
      ...prev,
      profiles: prev.profiles.map((p) =>
        p.id === prev.activeProfileId
          ? { ...p, ageGroup: age, gradeLabel: labelMap[age] }
          : p
      ),
    }));
  };

  const handleRecordQuestion = useCallback(
    (
      mod: LessonModule,
      questionId: string,
      difficulty: DifficultyLevel,
      isCorrect: boolean,
      durationSec: number
    ) => {
      const now = new Date();
      setStore((prev) => ({
        ...prev,
        activityLogs: [
          ...prev.activityLogs,
          {
            id: `act-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
            profileId: prev.activeProfileId,
            timestamp: now.toISOString(),
            dateKey: getLocalDateKey(now),
            subject: mod.reportSubject,
            moduleId: mod.id,
            moduleTitle: mod.title,
            itemId: questionId,
            difficulty,
            isCorrect,
            durationSec,
            kind: 'question',
          },
        ],
      }));
    },
    []
  );

  const handleRecordGameResult = useCallback(
    (
      subject: ReportSubjectKey,
      moduleId: string,
      moduleTitle: string,
      isCorrect: boolean,
      durationSec: number,
      difficulty: DifficultyLevel
    ) => {
      const now = new Date();
      setStore((prev) => ({
        ...prev,
        activityLogs: [
          ...prev.activityLogs,
          {
            id: `game-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
            profileId: prev.activeProfileId,
            timestamp: now.toISOString(),
            dateKey: getLocalDateKey(now),
            subject,
            moduleId,
            moduleTitle,
            itemId: moduleId,
            difficulty,
            isCorrect,
            durationSec,
            kind: 'game',
          },
        ],
      }));
    },
    []
  );

  const handleSaveReadingLog = useCallback(
    (log: Omit<ReadingSessionLog, 'id' | 'profileId' | 'timestamp' | 'dateKey'>) => {
      const now = new Date();
      setStore((prev) => ({
        ...prev,
        readingLogs: [
          ...prev.readingLogs,
          {
            ...log,
            id: `read-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
            profileId: prev.activeProfileId,
            timestamp: now.toISOString(),
            dateKey: getLocalDateKey(now),
          },
        ],
      }));
    },
    []
  );

  const modulesForSection = useMemo(() => {
    if (activeSection === 'birinci-sinif') {
      return ALL_MODULES.filter(
        (m) =>
          m.category === 'birinci-sinif' ||
          m.category === 'okuma-turkce' ||
          m.category === 'matematik' ||
          m.category === 'ingilizce'
      );
    }
    return ALL_MODULES.filter((m) => m.category === activeSection);
  }, [activeSection]);

  const profileLogs = useMemo(
    () => store.activityLogs.filter((l) => l.profileId === activeProfile.id),
    [store.activityLogs, activeProfile.id]
  );

  const todayKey = getLocalDateKey(nowDate);
  const todayStudyMinutes = useMemo(() => {
    const actSec = profileLogs
      .filter((l) => l.dateKey === todayKey)
      .reduce((s, l) => s + l.durationSec, 0);
    const readSec = store.readingLogs
      .filter((r) => r.profileId === activeProfile.id && r.dateKey === todayKey)
      .reduce((s, r) => s + r.durationSec, 0);
    return Math.round((actSec + readSec + sessionSeconds) / 60);
  }, [profileLogs, store.readingLogs, activeProfile.id, todayKey, sessionSeconds]);

  const isReadingStudioSection =
    activeSection === 'heceleme-sesli' ||
    activeSection === 'okuma-parcalari' ||
    activeSection === 'hikayeler-masallar';

  return (
    <div
      className={`min-h-dvh flex flex-col sky-meadow-canvas text-slate-900 overflow-x-clip ${
        store.settings.tvMode ? 'tv-mode' : ''
      } ${!store.settings.animationsEnabled ? 'motion-reduce' : ''} ${
        store.settings.fontStyle === 'reading-aid'
          ? 'font-style-reading-aid'
          : store.settings.fontStyle === 'classic'
          ? 'font-style-classic'
          : ''
      } ${store.settings.highContrast ? 'high-contrast-mode' : ''}`}
    >
      <TopBar
        activeSection={activeSection}
        onNavigate={handleNavigate}
        onOpenInstall={() => {
          playTapPop(store.settings.soundEffects);
          setInstallModalOpen(true);
        }}
      />

      {/* Quick Audio, Colored Syllable & TV Controls Strip */}
      <div className="no-print bg-white/80 backdrop-blur-md border-b border-sky-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-2 flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => {
                const next = !store.settings.autoRead;
                updateSettings({ autoRead: next });
                if (!next) stop();
              }}
              className={`tv-focusable aero-btn inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border min-h-[36px] ${
                store.settings.autoRead
                  ? 'bg-sky-50 text-sky-900 border-sky-300'
                  : 'bg-slate-50 text-slate-600 border-slate-200'
              }`}
            >
              {store.settings.autoRead ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
              <span>Sesli Okuma: {store.settings.autoRead ? 'Açık' : 'Kapalı'}</span>
            </button>

            <button
              type="button"
              onClick={() =>
                updateSettings({ coloredSyllables: !store.settings.coloredSyllables })
              }
              className={`tv-focusable aero-btn inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border min-h-[36px] ${
                store.settings.coloredSyllables
                  ? 'bg-emerald-50 text-emerald-900 border-emerald-300'
                  : 'bg-slate-50 text-slate-600 border-slate-200'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Renkli Heceleme: {store.settings.coloredSyllables ? 'Açık' : 'Kapalı'}</span>
            </button>

            <button
              type="button"
              onClick={stop}
              disabled={!isSpeaking}
              className={`tv-focusable aero-btn inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border min-h-[36px] disabled:opacity-45 ${
                isSpeaking
                  ? 'bg-rose-50 text-rose-800 border-rose-300 hover:bg-rose-100'
                  : 'bg-slate-50 text-slate-600 border-slate-200'
              }`}
              title="Sesi Durdur"
            >
              <Square className="w-3.5 h-3.5 fill-current" />
              <span>Durdur</span>
            </button>

            <button
              type="button"
              onClick={() => {
                if (hasLastSpoken) {
                  replay();
                } else {
                  speak(
                    'Minik Ceylan eğitim platformuna hoş geldin! Yapımcı Mehmet Cengiz Akdağ. İstediğin dersi veya oyunu seçebilirsin.'
                  );
                }
              }}
              className="tv-focusable aero-btn inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-50 text-amber-900 border border-amber-300 text-xs font-semibold hover:bg-amber-100 min-h-[36px]"
              title="Son Sesi Tekrar Başlat"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Tekrar Başlat</span>
            </button>
          </div>

          <button
            type="button"
            onClick={() => updateSettings({ tvMode: !store.settings.tvMode })}
            className="hidden sm:inline-flex tv-focusable aero-btn items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white border border-sky-200 text-xs font-semibold text-slate-700 hover:bg-sky-50 min-h-[36px]"
          >
            <Tv className="w-3.5 h-3.5" />
            <span>{store.settings.tvMode ? 'Standart Görünüm' : 'TV Büyük Mod'}</span>
          </button>
        </div>
      </div>

      {todayStudyMinutes >= activeProfile.dailyScreenLimitMinutes && !limitNoticeDismissed && (
        <div className="no-print bg-amber-50 border-b border-amber-200">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 py-2 flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm text-amber-950 font-semibold">
            <span>
              Dinlenme Hatırlatıcısı: {activeProfile.name} için günlük {activeProfile.dailyScreenLimitMinutes} dakikalık öğrenme süresine ulaşıldı ({todayStudyMinutes} dk). Gözlerini dinlendirmeyi unutma!
            </span>
            <button
              type="button"
              onClick={() => setLimitNoticeDismissed(true)}
              className="tv-focusable px-3 py-1 rounded-lg bg-amber-200 hover:bg-amber-300 text-amber-950 text-xs font-extrabold"
            >
              Tamam
            </button>
          </div>
        </div>
      )}

      {ttsWarning && (
        <div className="no-print bg-sky-50 border-b border-sky-200">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 py-2 flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm text-sky-950 font-semibold">
            <span>{ttsWarning}</span>
            <button
              type="button"
              onClick={clearTtsWarning}
              className="tv-focusable px-3 py-1 rounded-lg bg-sky-200 hover:bg-sky-300 text-sky-950 text-xs font-extrabold"
            >
              Kapat
            </button>
          </div>
        </div>
      )}

      {/* Main Workspace */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 pt-5 sm:pt-7">
        {activeModule ? (
          <LessonPlayer
            module={activeModule}
            autoRead={store.settings.autoRead}
            soundEffects={store.settings.soundEffects}
            animationsEnabled={store.settings.animationsEnabled}
            isSpeaking={isSpeaking}
            onSpeak={speak}
            onStopSpeak={stop}
            onAnswerRecorded={handleRecordQuestion}
            onBack={() => setActiveModule(null)}
          />
        ) : activeSection === 'home' ? (
          <HomeView
            store={store}
            activeProfile={activeProfile}
            sessionSeconds={sessionSeconds}
            nowDate={nowDate}
            onSelectSection={handleNavigate}
            onResumeLast={handleResumeLast}
            onSelectAgeGroup={handleSelectAgeGroup}
            onSpeakWelcome={() =>
              speak(
                'Minik Ceylan eğitim platformuna hoş geldin! Yapımcı Mehmet Cengiz Akdağ. Okuma, renkli heceleme, matematik, BİLSEM, okul öncesi, bilim, İngilizce, İslami eğitim ve 50 eğlenceli oyundan istediğini seçebilirsin.'
              )
            }
            onSpeakText={speak}
          />
        ) : isReadingStudioSection ? (
          <ReadingStudio
            mode={
              activeSection === 'heceleme-sesli'
                ? 'heceleme'
                : activeSection === 'hikayeler-masallar'
                ? 'hikayeler'
                : 'okuma'
            }
            settings={store.settings}
            onUpdateSettings={updateSettings}
            previousReadingLogs={store.readingLogs.filter(
              (r) => r.profileId === activeProfile.id
            )}
            onSaveReadingLog={handleSaveReadingLog}
            onSpeak={speak}
            onStopSpeak={stop}
            onBack={() => handleNavigate('home')}
          />
        ) : activeSection === 'egitici-oyunlar' ? (
          <GamesHub
            profileLogs={profileLogs}
            soundEffects={store.settings.soundEffects}
            animationsEnabled={store.settings.animationsEnabled}
            onSpeak={speak}
            onRecordGameResult={handleRecordGameResult}
            onBack={() => handleNavigate('home')}
          />
        ) : activeSection === 'gelisim-raporlari' ? (
          <DevelopmentReportsView
            store={store}
            activeProfile={activeProfile}
            onOpenParentGoals={() => handleNavigate('ebeveyn-paneli')}
            onBack={() => handleNavigate('home')}
          />
        ) : activeSection === 'ebeveyn-paneli' ? (
          <ParentPanelView
            store={store}
            activeProfile={activeProfile}
            todayStudyMinutes={todayStudyMinutes}
            onSelectProfile={(id) =>
              setStore((prev) => ({ ...prev, activeProfileId: id }))
            }
            onAddProfile={(profile: ChildProfile) =>
              setStore((prev) => ({
                ...prev,
                profiles: [...prev.profiles, profile],
                activeProfileId: profile.id,
              }))
            }
            onUpdateProfileGoal={(dailyGoalMinutes, dailyScreenLimitMinutes, ageGroup) => {
              const labelMap: Record<AgeGroupId, string> = {
                '3-4': '3–4 Yaş Okul Öncesi',
                '5-6': '5–6 Yaş Hazırlık',
                '6-7': 'İlkokul 1. Sınıf',
                ileri: 'İleri Seviye & BİLSEM',
              };
              setStore((prev) => ({
                ...prev,
                profiles: prev.profiles.map((p) =>
                  p.id === prev.activeProfileId
                    ? {
                        ...p,
                        dailyGoalMinutes,
                        dailyScreenLimitMinutes,
                        ageGroup,
                        gradeLabel: labelMap[ageGroup],
                      }
                    : p
                ),
              }));
            }}
            onUpdateProfileAvatar={(avatarSrc) => {
              setStore((prev) => ({
                ...prev,
                profiles: prev.profiles.map((p) =>
                  p.id === prev.activeProfileId ? { ...p, avatarSrc } : p
                ),
              }));
            }}
            onResetProfileLogs={() => {
              setStore((prev) => ({
                ...prev,
                activityLogs: prev.activityLogs.filter((l) => l.profileId !== prev.activeProfileId),
                readingLogs: prev.readingLogs.filter((r) => r.profileId !== prev.activeProfileId),
              }));
            }}
            onUpdateSettings={updateSettings}
            onBack={() => handleNavigate('home')}
          />
        ) : (
          <CategoryView
            category={activeSection}
            modules={modulesForSection}
            profileLogs={profileLogs}
            onSelectModule={handleOpenModule}
            onSpeak={speak}
            onBack={() => handleNavigate('home')}
          />
        )}
      </main>

      {/* Footer */}
      <footer className="no-print hidden md:block bg-white/90 border-t border-sky-200 mt-auto">
        <div className="max-w-7xl mx-auto px-6 py-4 flex flex-wrap items-center justify-between gap-4 text-xs sm:text-sm text-slate-600">
          <span className="font-semibold text-slate-900">
            Minik Ceylan · Yapımcı: Mehmet Cengiz Akdağ · Sürüm 1.2.0
          </span>
          <span>Okul Öncesi · İlkokul · BİLSEM · Gelişim Takip Platformu</span>
        </div>
      </footer>

      {/* Mobile Bottom Tab Bar */}
      <nav
        className="no-print md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-sky-200 pb-safe"
        aria-label="Mobil Alt Menü"
      >
        <div className="grid grid-cols-4 items-center h-14">
          <button
            type="button"
            onClick={() => handleNavigate('home')}
            className={`flex flex-col items-center justify-center h-full text-[11px] font-semibold ${
              activeSection === 'home' && !activeModule ? 'text-sky-700' : 'text-slate-600'
            }`}
          >
            <Home className="w-5 h-5" />
            <span className="mt-0.5">Ana Menü</span>
          </button>
          <button
            type="button"
            onClick={() => handleNavigate('heceleme-sesli')}
            className={`flex flex-col items-center justify-center h-full text-[11px] font-semibold ${
              isReadingStudioSection ? 'text-sky-700' : 'text-slate-600'
            }`}
          >
            <BookOpen className="w-5 h-5" />
            <span className="mt-0.5">Okuma</span>
          </button>
          <button
            type="button"
            onClick={() => handleNavigate('egitici-oyunlar')}
            className={`flex flex-col items-center justify-center h-full text-[11px] font-semibold ${
              activeSection === 'egitici-oyunlar' ? 'text-sky-700' : 'text-slate-600'
            }`}
          >
            <Gamepad2 className="w-5 h-5" />
            <span className="mt-0.5">Oyunlar</span>
          </button>
          <button
            type="button"
            onClick={() => handleNavigate('gelisim-raporlari')}
            className={`flex flex-col items-center justify-center h-full text-[11px] font-semibold ${
              activeSection === 'gelisim-raporlari' ? 'text-sky-700' : 'text-slate-600'
            }`}
          >
            <BarChart3 className="w-5 h-5" />
            <span className="mt-0.5">Raporlar</span>
          </button>
        </div>
      </nav>

      {/* Offline Banner */}
      {!isOnline && (
        <div className="no-print fixed bottom-16 md:bottom-4 left-4 z-50 rounded-xl bg-amber-600 px-3.5 py-2 text-xs font-semibold text-white shadow-lg">
          Çevrimdışı Mod — Dersler, oyunlar ve yerel raporlar aktif
        </div>
      )}

      <FloatingWiseOwl
        isSpeaking={isSpeaking}
        onPress={() => {
          playTapPop(store.settings.soundEffects);
          if (isSpeaking) {
            stop();
          } else if (hasLastSpoken) {
            replay();
          } else {
            speak(
              `Merhaba ${activeProfile.name}! Ben Bilge Baykuş. Minik Ceylan ile her gün eğlenerek öğrenmeye hazır mısın?`
            );
          }
        }}
      />

      <APKGuideModal open={installModalOpen} onClose={() => setInstallModalOpen(false)} />
    </div>
  );
}
