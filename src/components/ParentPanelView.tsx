import React, { useState } from 'react';
import {
  Bot,
  Check,
  Database,
  Download,
  Home,
  Lock,
  Monitor,
  Plus,
  RotateCcw,
  Send,
  ShieldCheck,
  Sparkles,
  Trash2,
  Type,
  Unlock,
  Volume2,
} from 'lucide-react';
import {
  AgeGroupId,
  ChildProfile,
  FontStyleId,
  OkulumStore,
  ParentSettings,
  SyllablePaletteId,
} from '../types/education';
import { DEFAULT_SETTINGS, recommendDifficultyFromLogs } from '../utils/progressStore';
import { SYLLABLE_PALETTES } from '../utils/turkishSyllables';
import { OrangeCatSvg } from './KidIllustrations';
import { PICTURE_CARDS, ResilientImage } from './AnimalBabyGallery';

interface ParentPanelViewProps {
  store: OkulumStore;
  activeProfile: ChildProfile;
  todayStudyMinutes: number;
  onSelectProfile: (id: string) => void;
  onAddProfile: (profile: ChildProfile) => void;
  onUpdateProfileGoal: (
    dailyGoalMinutes: number,
    dailyScreenLimitMinutes: number,
    ageGroup: AgeGroupId
  ) => void;
  onUpdateProfileAvatar: (avatarSrc: string) => void;
  onResetProfileLogs: () => void;
  onUpdateSettings: (partial: Partial<ParentSettings>) => void;
  onBack: () => void;
}

type SettingsTabId = 'ses' | 'heceleme' | 'ekran' | 'ebeveyn' | 'veri';

const AGE_OPTIONS: { id: AgeGroupId; label: string; grade: string }[] = [
  { id: '3-4', label: '3–4 Yaş', grade: 'Okul Öncesi Başlangıç' },
  { id: '5-6', label: '5–6 Yaş', grade: 'Okul Öncesi Hazırlık' },
  { id: '6-7', label: '6–7 Yaş', grade: 'İlkokul 1. Sınıf' },
  { id: 'ileri', label: 'İleri Seviye', grade: 'BİLSEM & Hızlı Okuma' },
];

const SIDEBAR_TABS: {
  id: SettingsTabId;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { id: 'ses', label: 'Ses Ayarları', icon: Volume2 },
  { id: 'heceleme', label: 'Heceleme Ayarları', icon: Sparkles },
  { id: 'ekran', label: 'Yazı Tipi & Ekran', icon: Monitor },
  { id: 'ebeveyn', label: 'Ebeveyn Kontrolü', icon: ShieldCheck },
  { id: 'veri', label: 'Veri Yönetimi', icon: Database },
];

export const ParentPanelView: React.FC<ParentPanelViewProps> = ({
  store,
  activeProfile,
  todayStudyMinutes,
  onSelectProfile,
  onAddProfile,
  onUpdateProfileGoal,
  onUpdateProfileAvatar,
  onResetProfileLogs,
  onUpdateSettings,
  onBack,
}) => {
  // Light Parent Gate (Ebeveyn Girişi)
  const [gateUnlocked, setGateUnlocked] = useState(false);
  const [gateInput, setGateInput] = useState('');
  const [gateError, setGateError] = useState(false);
  const gateA = 14;
  const gateB = 27;

  const [activeTab, setActiveTab] = useState<SettingsTabId>('heceleme');
  const [savedToast, setSavedToast] = useState(false);

  const [goalMinutes, setGoalMinutes] = useState(activeProfile.dailyGoalMinutes);
  const [limitMinutes, setLimitMinutes] = useState(activeProfile.dailyScreenLimitMinutes);
  const [profileAge, setProfileAge] = useState<AgeGroupId>(activeProfile.ageGroup);

  const [newName, setNewName] = useState('');
  const [newAge, setNewAge] = useState<AgeGroupId>('6-7');
  const [newLimit, setNewLimit] = useState(45);

  const [tutorQuestion, setTutorQuestion] = useState('');
  const [tutorReply, setTutorReply] = useState<string | null>(null);
  const [tutorLoading, setTutorLoading] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);

  const profileLogs = store.activityLogs.filter((l) => l.profileId === activeProfile.id);
  const recommendation = recommendDifficultyFromLogs(profileLogs, activeProfile.ageGroup);

  const triggerSaveToast = () => {
    setSavedToast(true);
    setTimeout(() => setSavedToast(false), 2000);
  };

  const handleCreateProfile = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = newName.trim();
    if (!clean) return;
    const ageMeta = AGE_OPTIONS.find((a) => a.id === newAge) || AGE_OPTIONS[2];
    const profile: ChildProfile = {
      id: `child-${Date.now()}`,
      name: clean.slice(0, 24),
      ageGroup: newAge,
      gradeLabel: ageMeta.grade,
      avatarColor: '#059669',
      dailyGoalMinutes: 20,
      dailyScreenLimitMinutes: Math.max(10, Math.min(180, newLimit)),
    };
    onAddProfile(profile);
    setNewName('');
    triggerSaveToast();
  };

  const handleAskTutor = async (e: React.FormEvent) => {
    e.preventDefault();
    const q = tutorQuestion.trim();
    if (!q) return;
    setTutorLoading(true);
    try {
      const res = await fetch('/api/tutor', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mode: 'ask',
          ageGroup: activeProfile.ageGroup,
          question: q,
        }),
      });
      const data = (await res.json()) as { answer?: string; error?: string };
      if (!res.ok || !data.answer) {
        setTutorReply(
          `${data.error || 'Çevrimdışı modda çalışılıyor.'}\n\nÖneri: "${q}" konusu için ilgili akademi bölümündeki sesli anlatımlı soruları ve renkli heceleme stüdyosunu kullanabilirsiniz.`
        );
      } else {
        setTutorReply(data.answer);
      }
    } catch {
      setTutorReply(
        'İnternet bağlantısı olmadığında Minik Ceylan çevrimdışı öğretmen modu aktiftir. Tüm dersler, sesli okuma, oyunlar ve raporlar internet olmadan çalışmaya devam eder.'
      );
    } finally {
      setTutorLoading(false);
    }
  };

  const handleExportBackup = () => {
    const blob = new Blob([JSON.stringify(store, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `okulum-yedek-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (!gateUnlocked) {
    return (
      <div className="max-w-lg mx-auto py-8 animate-pop-in">
        <div className="rounded-3xl overflow-hidden border-2 border-white shadow-lg bg-white">
          <div className="kid-header-bar px-5 py-4 text-white flex items-center justify-between">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={onBack}
                className="tv-focusable w-10 h-10 rounded-full bg-white text-sky-700 flex items-center justify-center"
                aria-label="Ana Menü"
              >
                <Home className="w-5 h-5" />
              </button>
              <h1 className="font-display text-lg sm:text-xl font-extrabold">
                Ebeveyn Girişi ve Ayarlar
              </h1>
            </div>
            <Lock className="w-5 h-5" />
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (Number(gateInput.trim()) === gateA + gateB) {
                setGateUnlocked(true);
                setGateError(false);
              } else {
                setGateError(true);
              }
            }}
            className="p-6 space-y-4 text-center"
          >
            <p className="text-sm text-slate-600 font-medium">
              Çocuk güvenliği için lütfen aşağıdaki ebeveyn doğrulama işlemini yanıtlayın:
            </p>
            <div className="font-display text-3xl font-black text-sky-800 bg-sky-50 border border-sky-200 rounded-2xl py-4">
              {gateA} + {gateB} = ?
            </div>
            <input
              type="number"
              inputMode="numeric"
              value={gateInput}
              onChange={(e) => {
                setGateInput(e.target.value);
                setGateError(false);
              }}
              placeholder="Sonucu yazın"
              aria-label="Ebeveyn doğrulama cevabı"
              className="w-full px-4 py-3 rounded-2xl border-2 border-sky-200 text-center font-mono text-xl font-bold focus:outline-none focus:border-sky-500"
            />
            {gateError && (
              <div className="text-xs font-bold text-rose-600">
                Sonuç doğru değil, lütfen tekrar deneyin.
              </div>
            )}
            <div className="flex items-center justify-center gap-3">
              <button
                type="button"
                onClick={onBack}
                className="tv-focusable px-4 py-2.5 rounded-xl bg-slate-100 text-slate-700 text-sm font-bold min-h-[44px]"
              >
                Vazgeç
              </button>
              <button
                type="submit"
                className="tv-focusable kid-tile rounded-xl px-6 py-2.5 bg-gradient-to-b from-sky-500 to-blue-600 text-white text-sm font-extrabold inline-flex items-center gap-2 min-h-[44px]"
              >
                <Unlock className="w-4 h-4" />
                <span>Giriş Yap</span>
              </button>
            </div>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-20 md:pb-8 animate-pop-in">
      {/* Glossy Blue Header matching Bottom-Right Ayarlar Reference */}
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
              <h1 className="font-display text-xl sm:text-2xl font-extrabold">
                Ayarlar ve Ebeveyn Kontrol Paneli
              </h1>
              <p className="text-xs text-sky-100 font-medium">
                Ses, renkli heceleme, animasyon, çocuk profilleri ve kullanım süreleri
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setGateUnlocked(false)}
              className="tv-focusable px-3 py-2 rounded-xl bg-white/20 border border-white/50 text-white text-xs font-bold hover:bg-white/30 min-h-[40px] inline-flex items-center gap-1.5"
            >
              <Lock className="w-3.5 h-3.5" />
              <span>Kilitle</span>
            </button>
            <button
              type="button"
              onClick={handleExportBackup}
              className="tv-focusable px-3.5 py-2 rounded-xl bg-white text-sky-900 text-xs font-extrabold hover:bg-sky-50 min-h-[40px] inline-flex items-center gap-1.5"
            >
              <Download className="w-4 h-4" />
              <span>Yedek İndir</span>
            </button>
          </div>
        </div>

        {/* 2-Column Reference Ayarlar Studio */}
        <div className="p-4 sm:p-6 bg-sky-50/40 grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Left 5-Category Sidebar */}
          <div className="lg:col-span-4 space-y-2">
            {SIDEBAR_TABS.map((t) => {
              const Icon = t.icon;
              const isActive = activeTab === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setActiveTab(t.id)}
                  className={`tv-focusable w-full px-4 py-3 rounded-2xl border-2 flex items-center gap-3 text-left font-display font-extrabold text-sm transition-colors ${
                    isActive
                      ? 'bg-sky-600 text-white border-white shadow-sm'
                      : 'bg-white text-slate-800 border-sky-100 hover:bg-sky-50'
                  }`}
                >
                  <Icon className="w-5 h-5 shrink-0" />
                  <span>{t.label}</span>
                </button>
              );
            })}

            <div className="pt-2 flex justify-center">
              <OrangeCatSvg
                className={`w-32 h-32 drop-shadow-sm ${
                  store.settings.animationsEnabled ? 'animate-float-slow' : ''
                }`}
              />
            </div>
          </div>

          {/* Right Settings Control Surface */}
          <div className="lg:col-span-8 bg-white rounded-3xl border-2 border-white shadow-sm p-5 sm:p-6 space-y-5">
            {activeTab === 'ses' && (
              <div className="space-y-4">
                <h2 className="font-display text-lg font-extrabold text-slate-900">
                  Seslendirme ve Efekt Ayarları
                </h2>
                <label className="block space-y-1.5 text-sm font-bold text-slate-700">
                  <div className="flex justify-between">
                    <span>Sesli Okuma Hızı</span>
                    <span className="font-mono text-sky-700">{store.settings.speechRate.toFixed(2)}x</span>
                  </div>
                  <input
                    type="range"
                    min="0.6"
                    max="1.25"
                    step="0.05"
                    value={store.settings.speechRate}
                    onChange={(e) => onUpdateSettings({ speechRate: Number(e.target.value) })}
                    className="w-full accent-sky-600"
                  />
                </label>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => onUpdateSettings({ autoRead: !store.settings.autoRead })}
                    className={`tv-focusable p-3.5 rounded-2xl border-2 flex items-center justify-between text-sm font-bold ${
                      store.settings.autoRead
                        ? 'bg-emerald-50 border-emerald-300 text-emerald-900'
                        : 'bg-slate-50 border-slate-200 text-slate-600'
                    }`}
                  >
                    <span>Otomatik Sesli Okuma</span>
                    <span>{store.settings.autoRead ? 'Açık' : 'Kapalı'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => onUpdateSettings({ soundEffects: !store.settings.soundEffects })}
                    className={`tv-focusable p-3.5 rounded-2xl border-2 flex items-center justify-between text-sm font-bold ${
                      store.settings.soundEffects
                        ? 'bg-emerald-50 border-emerald-300 text-emerald-900'
                        : 'bg-slate-50 border-slate-200 text-slate-600'
                    }`}
                  >
                    <span>Müzik ve Ses Efektleri</span>
                    <span>{store.settings.soundEffects ? 'Açık' : 'Kapalı'}</span>
                  </button>
                </div>
              </div>
            )}

            {activeTab === 'heceleme' && (
              <div className="space-y-4">
                <h2 className="font-display text-lg font-extrabold text-slate-900">
                  Heceleme ve Renk Ayarları
                </h2>
                <label className="block space-y-1.5 text-sm font-bold text-slate-700">
                  <div className="flex justify-between">
                    <span>Hece Büyüklüğü</span>
                    <span className="font-mono text-sky-700">{store.settings.syllableScale.toFixed(2)}×</span>
                  </div>
                  <input
                    type="range"
                    min="1.15"
                    max="1.65"
                    step="0.05"
                    value={store.settings.syllableScale}
                    onChange={(e) => onUpdateSettings({ syllableScale: Number(e.target.value) })}
                    className="w-full accent-sky-600"
                  />
                </label>

                <button
                  type="button"
                  onClick={() => onUpdateSettings({ coloredSyllables: !store.settings.coloredSyllables })}
                  className={`tv-focusable w-full p-3.5 rounded-2xl border-2 flex items-center justify-between text-sm font-bold ${
                    store.settings.coloredSyllables
                      ? 'bg-emerald-50 border-emerald-300 text-emerald-900'
                      : 'bg-slate-50 border-slate-200 text-slate-600'
                  }`}
                >
                  <span>Renkli Heceleme</span>
                  <span>{store.settings.coloredSyllables ? 'Açık' : 'Kapalı'}</span>
                </button>

                <div className="space-y-2">
                  <div className="text-xs font-bold text-slate-600">Hece Renk Paleti Seçimi</div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                    {(['classic', 'pastel', 'contrast'] as SyllablePaletteId[]).map((pid) => (
                      <button
                        key={pid}
                        type="button"
                        onClick={() => onUpdateSettings({ syllablePalette: pid })}
                        className={`tv-focusable p-2.5 rounded-xl border text-xs font-bold text-left ${
                          store.settings.syllablePalette === pid
                            ? 'bg-sky-50 border-sky-500 text-sky-900'
                            : 'bg-white border-slate-200 text-slate-700'
                        }`}
                      >
                        {SYLLABLE_PALETTES[pid].label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'ekran' && (
              <div className="space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="font-display text-lg font-extrabold text-slate-900 flex items-center gap-2">
                    <Type className="w-5 h-5 text-sky-600" />
                    <span>Yazı Fontu Büyütme, Görünüm ve Animasyon</span>
                  </h2>
                  <button
                    type="button"
                    onClick={() => {
                      onUpdateSettings(DEFAULT_SETTINGS);
                      triggerSaveToast();
                    }}
                    className="tv-focusable inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-slate-100 text-slate-700 text-xs font-bold hover:bg-slate-200"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Varsayılana Dön</span>
                  </button>
                </div>

                {/* Global Font Size Slider & Quick Presets */}
                <div className="p-4 rounded-2xl bg-sky-50/70 border border-sky-200 space-y-3">
                  <div className="flex items-center justify-between text-sm font-bold text-slate-800">
                    <span>Genel Yazı Boyutu (Tüm Uygulama)</span>
                    <span className="font-mono text-sky-700 tabular-nums">
                      %{Math.round((store.settings.fontScale || 1) * 100)}
                    </span>
                  </div>
                  <input
                    type="range"
                    min="0.9"
                    max="1.25"
                    step="0.05"
                    value={store.settings.fontScale || 1}
                    onChange={(e) => onUpdateSettings({ fontScale: Number(e.target.value) })}
                    className="w-full accent-sky-600"
                  />
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    {[
                      { label: 'Küçük (%90)', val: 0.9 },
                      { label: 'Normal (%100)', val: 1 },
                      { label: 'Büyük (%112)', val: 1.12 },
                      { label: 'Çok Büyük (%125)', val: 1.25 },
                    ].map((preset) => (
                      <button
                        key={preset.label}
                        type="button"
                        onClick={() => onUpdateSettings({ fontScale: preset.val })}
                        className={`tv-focusable py-2 px-2.5 rounded-xl text-xs font-extrabold border ${
                          Math.abs((store.settings.fontScale || 1) - preset.val) < 0.03
                            ? 'bg-sky-600 text-white border-sky-700'
                            : 'bg-white text-slate-700 border-sky-200 hover:bg-sky-100'
                        }`}
                      >
                        {preset.label}
                      </button>
                    ))}
                  </div>
                  <div className="p-3 rounded-xl bg-white border border-sky-100 text-slate-800">
                    <div className="text-[11px] font-bold text-sky-700 mb-0.5">Canlı Önizleme</div>
                    <p className="font-display font-bold text-base">
                      Minik kuzu, yeşil çayırda neşeyle oyun oynuyor.
                    </p>
                  </div>
                </div>

                {/* Font Style Selector */}
                <div className="space-y-2">
                  <div className="text-xs font-bold text-slate-700">Yazı Tipi (Font) Stili</div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                    {[
                      { id: 'modern' as FontStyleId, label: 'Modern Çocuk Dostu', desc: 'Yumuşak ve yuvarlak hatlı' },
                      { id: 'reading-aid' as FontStyleId, label: 'Okuma Kolaylığı', desc: 'Geniş harf ve satır aralığı' },
                      { id: 'classic' as FontStyleId, label: 'Klasik Sade Font', desc: 'Alışılmış net harf yapısı' },
                    ].map((fs) => (
                      <button
                        key={fs.id}
                        type="button"
                        onClick={() => onUpdateSettings({ fontStyle: fs.id })}
                        className={`tv-focusable p-3 rounded-2xl border-2 text-left transition-colors ${
                          store.settings.fontStyle === fs.id
                            ? 'bg-sky-50 border-sky-500 text-sky-950'
                            : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                        }`}
                      >
                        <div className="text-xs font-extrabold">{fs.label}</div>
                        <div className="text-[11px] text-slate-500 mt-0.5">{fs.desc}</div>
                      </button>
                    ))}
                  </div>
                </div>

                <label className="block space-y-1.5 text-sm font-bold text-slate-700">
                  <div className="flex justify-between">
                    <span>Hece Büyütme Animasyon Hızı</span>
                    <span className="font-mono text-sky-700">{store.settings.animationSpeedMs} ms</span>
                  </div>
                  <input
                    type="range"
                    min="120"
                    max="500"
                    step="20"
                    value={store.settings.animationSpeedMs}
                    onChange={(e) => onUpdateSettings({ animationSpeedMs: Number(e.target.value) })}
                    className="w-full accent-sky-600"
                  />
                </label>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <button
                    type="button"
                    onClick={() =>
                      onUpdateSettings({ animationsEnabled: !store.settings.animationsEnabled })
                    }
                    className={`tv-focusable p-3.5 rounded-2xl border-2 flex items-center justify-between text-xs sm:text-sm font-bold ${
                      store.settings.animationsEnabled
                        ? 'bg-emerald-50 border-emerald-300 text-emerald-900'
                        : 'bg-slate-50 border-slate-200 text-slate-600'
                    }`}
                  >
                    <span>Animasyonlar</span>
                    <span>{store.settings.animationsEnabled ? 'Açık' : 'Kapalı'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      onUpdateSettings({ highContrast: !store.settings.highContrast })
                    }
                    className={`tv-focusable p-3.5 rounded-2xl border-2 flex items-center justify-between text-xs sm:text-sm font-bold ${
                      store.settings.highContrast
                        ? 'bg-emerald-50 border-emerald-300 text-emerald-900'
                        : 'bg-slate-50 border-slate-200 text-slate-600'
                    }`}
                  >
                    <span>Yüksek Kontrast</span>
                    <span>{store.settings.highContrast ? 'Açık' : 'Kapalı'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => onUpdateSettings({ tvMode: !store.settings.tvMode })}
                    className={`tv-focusable p-3.5 rounded-2xl border-2 flex items-center justify-between text-xs sm:text-sm font-bold ${
                      store.settings.tvMode
                        ? 'bg-emerald-50 border-emerald-300 text-emerald-900'
                        : 'bg-slate-50 border-slate-200 text-slate-600'
                    }`}
                  >
                    <span>TV Büyük Mod</span>
                    <span>{store.settings.tvMode ? 'Açık' : 'Kapalı'}</span>
                  </button>
                </div>
              </div>
            )}

            {activeTab === 'ebeveyn' && (
              <div className="space-y-4">
                <h2 className="font-display text-lg font-extrabold text-slate-900">
                  Çocuk Profili, Seviye ve Günlük Süre Limiti
                </h2>
                <div className="space-y-2">
                  {store.profiles.map((prof) => {
                    const isSelected = prof.id === activeProfile.id;
                    return (
                      <button
                        key={prof.id}
                        type="button"
                        onClick={() => {
                          onSelectProfile(prof.id);
                          setGoalMinutes(prof.dailyGoalMinutes);
                          setLimitMinutes(prof.dailyScreenLimitMinutes);
                          setProfileAge(prof.ageGroup);
                        }}
                        className={`tv-focusable w-full p-3 rounded-2xl border-2 flex items-center justify-between text-left ${
                          isSelected ? 'bg-sky-50 border-sky-500' : 'bg-slate-50 border-slate-200'
                        }`}
                      >
                        <div>
                          <div className="font-display font-bold text-sm text-slate-900">{prof.name}</div>
                          <div className="text-xs text-slate-600">
                            {prof.gradeLabel} · Hedef: {prof.dailyGoalMinutes} dk · Limit: {prof.dailyScreenLimitMinutes} dk
                          </div>
                        </div>
                        {isSelected && <Check className="w-5 h-5 text-sky-700 shrink-0" />}
                      </button>
                    );
                  })}
                </div>

                {/* Profile Avatar Picker (Baby & Animal Photos) */}
                <div className="space-y-2 pt-2 border-t border-slate-100">
                  <div className="text-xs font-bold text-slate-700">
                    Profil Fotoğrafı Seç ({activeProfile.name})
                  </div>
                  <div className="flex flex-wrap gap-2.5">
                    {PICTURE_CARDS.slice(0, 6).map((pic) => {
                      const activePic =
                        (activeProfile.avatarSrc ||
                          '/src/assets/images/baby_animal_friends_1797032308566.jpg') === pic.src;
                      return (
                        <button
                          key={pic.id}
                          type="button"
                          onClick={() => {
                            onUpdateProfileAvatar(pic.src);
                            triggerSaveToast();
                          }}
                          title={pic.title}
                          className={`tv-focusable w-14 h-14 rounded-2xl overflow-hidden border-2 transition-transform ${
                            activePic
                              ? 'border-sky-600 ring-2 ring-sky-300 scale-105'
                              : 'border-slate-200 hover:border-sky-400'
                          }`}
                        >
                          <ResilientImage
                            src={pic.src}
                            alt={pic.title}
                            className="w-full h-full object-cover"
                          />
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 border-t border-slate-100">
                  <label className="text-xs font-bold text-slate-700 space-y-1">
                    <span>Sınıf / Seviye</span>
                    <select
                      value={profileAge}
                      onChange={(e) => setProfileAge(e.target.value as AgeGroupId)}
                      className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-xs"
                    >
                      {AGE_OPTIONS.map((a) => (
                        <option key={a.id} value={a.id}>
                          {a.label} ({a.grade})
                        </option>
                      ))}
                    </select>
                  </label>
                  <label className="text-xs font-bold text-slate-700 space-y-1">
                    <span>Günlük Hedef (dk)</span>
                    <input
                      type="number"
                      min={5}
                      max={120}
                      value={goalMinutes}
                      onChange={(e) => setGoalMinutes(Number(e.target.value))}
                      className="w-full px-3 py-2 rounded-xl border border-slate-300 font-mono text-xs"
                    />
                  </label>
                  <label className="text-xs font-bold text-slate-700 space-y-1">
                    <span>Günlük Süre Limiti (dk)</span>
                    <input
                      type="number"
                      min={10}
                      max={180}
                      value={limitMinutes}
                      onChange={(e) => setLimitMinutes(Number(e.target.value))}
                      className="w-full px-3 py-2 rounded-xl border border-slate-300 font-mono text-xs"
                    />
                  </label>
                </div>

                <div className="p-3 rounded-2xl bg-amber-50 border border-amber-200 text-xs text-amber-950">
                  <strong>Bugünkü Kullanım:</strong> {todayStudyMinutes} dk / {activeProfile.dailyScreenLimitMinutes} dk ·{' '}
                  <strong>Önerilen Seviye ({recommendation.recommended}):</strong> {recommendation.reason}
                </div>

                <form onSubmit={handleCreateProfile} className="pt-3 border-t border-slate-100 space-y-2.5">
                  <div className="text-xs font-bold text-slate-700">Yeni Çocuk Profili Ekle</div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                    <input
                      type="text"
                      value={newName}
                      onChange={(e) => setNewName(e.target.value)}
                      placeholder="Adı (Örn: Zeynep)"
                      className="px-3 py-2 rounded-xl border border-slate-300 text-xs"
                    />
                    <select
                      value={newAge}
                      onChange={(e) => setNewAge(e.target.value as AgeGroupId)}
                      className="px-3 py-2 rounded-xl border border-slate-300 text-xs bg-white"
                    >
                      {AGE_OPTIONS.map((a) => (
                        <option key={a.id} value={a.id}>
                          {a.label}
                        </option>
                      ))}
                    </select>
                    <button
                      type="submit"
                      className="tv-focusable inline-flex items-center justify-center gap-1 px-3 py-2 rounded-xl bg-sky-600 text-white text-xs font-bold hover:bg-sky-700"
                    >
                      <Plus className="w-4 h-4" />
                      <span>Profil Ekle</span>
                    </button>
                  </div>
                </form>
              </div>
            )}

            {activeTab === 'veri' && (
              <div className="space-y-4">
                <h2 className="font-display text-lg font-extrabold text-slate-900">
                  Veri Yönetimi ve Yapay Zekâ Öğretmen
                </h2>
                <div className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 text-xs sm:text-sm text-emerald-950">
                  Çevrimdışı-öncelikli güvenli saklama aktif: Reklam yok, kontrolsüz dış bağlantı yok, tüm ilerleme verileri cihaz içinde saklanır.
                </div>

                <form onSubmit={handleAskTutor} className="flex gap-2">
                  <input
                    type="text"
                    value={tutorQuestion}
                    onChange={(e) => setTutorQuestion(e.target.value)}
                    placeholder="Örn: 6 yaş çocuğuma hece birleştirmeyi nasıl sevdiririm?"
                    className="flex-1 px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                  />
                  <button
                    type="submit"
                    disabled={tutorLoading}
                    className="tv-focusable inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-sky-600 text-white text-xs sm:text-sm font-bold hover:bg-sky-700 min-h-[44px]"
                  >
                    <Bot className="w-4 h-4" />
                    <Send className="w-3.5 h-3.5" />
                  </button>
                </form>

                {tutorReply && (
                  <div className="p-4 rounded-2xl bg-sky-50 border border-sky-200 text-sm text-sky-950 whitespace-pre-line leading-relaxed">
                    {tutorReply}
                  </div>
                )}

                <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
                  <div className="text-xs text-slate-600">
                    <strong className="text-slate-800">{activeProfile.name}</strong> için kayıtlı etkinlik:{' '}
                    <span className="font-mono font-bold">{profileLogs.length}</span>
                  </div>

                  {!confirmReset ? (
                    <button
                      type="button"
                      onClick={() => setConfirmReset(true)}
                      className="tv-focusable inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-bold hover:bg-rose-100"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Profil Kayıtlarını Sıfırla</span>
                    </button>
                  ) : (
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          onResetProfileLogs();
                          setConfirmReset(false);
                          triggerSaveToast();
                        }}
                        className="tv-focusable px-3.5 py-2 rounded-xl bg-rose-600 text-white text-xs font-extrabold hover:bg-rose-700"
                      >
                        Evet, Sıfırla
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmReset(false)}
                        className="tv-focusable px-3 py-2 rounded-xl bg-slate-100 text-slate-700 text-xs font-bold hover:bg-slate-200"
                      >
                        Vazgeç
                      </button>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Green Kaydet Button matching Bottom-Right Reference */}
            <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-3">
              <span className="text-xs font-semibold text-emerald-700">
                {savedToast ? '✓ Ayarlar ve hedefler başarıyla kaydedildi!' : 'Değişiklikler anında uygulanır.'}
              </span>
              <button
                type="button"
                onClick={() => {
                  onUpdateProfileGoal(goalMinutes, limitMinutes, profileAge);
                  triggerSaveToast();
                }}
                className="tv-focusable kid-tile rounded-2xl px-6 py-2.5 bg-gradient-to-b from-emerald-400 to-emerald-600 text-white font-display font-extrabold text-sm inline-flex items-center gap-1.5 min-h-[44px]"
              >
                <Check className="w-4 h-4" />
                <span>Kaydet</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
