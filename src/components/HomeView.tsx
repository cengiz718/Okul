import React, { useEffect, useState } from 'react';
import {
  Atom,
  Award,
  BarChart3,
  BookOpen,
  BookText,
  Brain,
  Calculator,
  CheckCircle2,
  Clock,
  Gamepad2,
  Globe,
  GraduationCap,
  Heart,
  Palette,
  Play,
  RefreshCw,
  Settings,
  Sparkles,
  Star,
  Trophy,
  Volume2,
} from 'lucide-react';
import { AgeGroupId, CategoryId, ChildProfile, OkulumStore } from '../types/education';
import { getLocalDateKey } from '../utils/progressStore';
import { HeroBoyCatScene, SchoolHouseSvg } from './KidIllustrations';
import { MascotCompanion } from './MascotCompanion';
import { AnimalBabyGallery, ResilientImage } from './AnimalBabyGallery';

interface HomeViewProps {
  store: OkulumStore;
  activeProfile: ChildProfile;
  sessionSeconds: number;
  nowDate: Date;
  onSelectSection: (section: CategoryId) => void;
  onResumeLast: () => void;
  onSelectAgeGroup: (age: AgeGroupId) => void;
  onSpeakWelcome: () => void;
  onSpeakText: (text: string) => void;
}

const NASIHATLER: { title: string; text: string; lesson: string }[] = [
  {
    title: 'Doğruluk ve Güven',
    text: 'Her zaman doğruyu söyle; dürüst çocuk hem ailesinin hem arkadaşlarının en güvendiği kişi olur.',
    lesson: 'Yalan söylememek kalbi temiz tutar.',
  },
  {
    title: 'Büyüklere Saygı, Küçüklere Sevgi',
    text: 'Büyüklerine güler yüzle selam verip sözlerini dinle; küçük kardeşlerine ve arkadaşlarına şefkatle destek ol.',
    lesson: 'Saygı ve sevgi aileyi ve okulu güzelleştirir.',
  },
  {
    title: 'Hayvanlara Merhamet',
    text: 'Sokaktaki kuşlara, kedilere ve tüm canlılara su ve sevgi ver; hiçbir canlıyı incitme.',
    lesson: 'Merhamet kalbimizi zenginleştirir.',
  },
  {
    title: 'Yardımlaşma ve Paylaşma',
    text: 'Bir arkadaşının veya büyüğünün yardıma ihtiyacı olduğunda elini uzat; paylaştıkça mutluluk çoğalır.',
    lesson: 'Yardımsever eller dünyayı ısıtır.',
  },
  {
    title: 'İsraf Etmeme ve Şükür',
    text: 'Ekmek, su ve elektriği ihtiyacın kadar kullan; elindeki nimetlere teşekkür etmeyi unutma.',
    lesson: 'Tutumlu olan çocuk geleceğini korur.',
  },
  {
    title: 'Güzel Söz ve Sabır',
    text: 'Konuşurken "Lütfen", "Teşekkür ederim" ve "Özür dilerim" sözlerini kullan; zor anlarda sabırla gülümse.',
    lesson: 'Tatlı dil her kapıyı açar.',
  },
  {
    title: 'Çevre ve Doğa Sevgisi',
    text: 'Çöplerini her zaman çöp kutusuna at, fidanları ve çiçekleri koru; tertemiz bir dünya bırak.',
    lesson: 'Doğayı korumak geleceği korumaktır.',
  },
  {
    title: 'Trafik ve Güvenlik Kuralları',
    text: 'Karşıdan karşıya geçerken yaya geçidini kullan, önce sola sonra sağa bak ve emniyet kemerini tak.',
    lesson: 'Kurallara uyan çocuk güvende olur.',
  },
  {
    title: 'Anne ve Babaya Sevgi',
    text: 'Anneni, babanı ve aileni üzme; sabahları güler yüzle günaydın de ve odanı toplamaya yardım et.',
    lesson: 'Aile sevgisi en büyük hazinedir.',
  },
  {
    title: 'Emanete Sahip Çıkma',
    text: 'Ödünç aldığın bir kitabı ya da oyuncağı temiz tut ve zamanında sahibine geri ver.',
    lesson: 'Güvenilir insan sözünü tutar.',
  },
  {
    title: 'Bilgi ve Kitap Sevgisi',
    text: 'Her gün az da olsa kitap oku, merak et ve yeni bilgiler öğrenmekten asla vazgeçme.',
    lesson: 'Okuyan çocuk dünyayı keşfeder.',
  },
  {
    title: 'Sağlık ve Temizlik',
    text: 'Yemekten önce ve sonra ellerini yıka, dişlerini fırçala ve düzenli uykunu ihmal etme.',
    lesson: 'Temizlik sağlığın ilk adımıdır.',
  },
];

const MENU_TILES: {
  id: CategoryId;
  title: string;
  desc: string;
  icon: React.ComponentType<{ className?: string }>;
  tileGradient: string;
  iconTint: string;
}[] = [
  {
    id: 'okuma-turkce',
    title: 'Okuma ve Türkçe',
    desc: 'Alfabe, kelime tamamlama, başlık bulma',
    icon: BookOpen,
    tileGradient: 'bg-gradient-to-b from-sky-400 to-blue-600',
    iconTint: 'text-blue-700',
  },
  {
    id: 'heceleme-sesli',
    title: 'Heceleme ve Sesli Okuma',
    desc: 'Hece büyütme, sesli okuma atölyesi',
    icon: Sparkles,
    tileGradient: 'bg-gradient-to-b from-pink-400 to-rose-600',
    iconTint: 'text-rose-600',
  },
  {
    id: 'okuma-parcalari',
    title: 'Okuma Parçaları',
    desc: '26 metin, hız ve anlama testi',
    icon: BookText,
    tileGradient: 'bg-gradient-to-b from-lime-400 to-emerald-600',
    iconTint: 'text-emerald-700',
  },
  {
    id: 'matematik',
    title: 'Matematik',
    desc: 'Animasyonlu 4 işlem, ritmik sayma',
    icon: Calculator,
    tileGradient: 'bg-gradient-to-b from-blue-400 to-indigo-600',
    iconTint: 'text-indigo-700',
  },
  {
    id: 'bilsem',
    title: 'BİLSEM Zihin Gelişimi',
    desc: 'Matris, gölge, dikkat ve hafıza',
    icon: Brain,
    tileGradient: 'bg-gradient-to-b from-amber-400 to-orange-600',
    iconTint: 'text-orange-600',
  },
  {
    id: 'okul-oncesi',
    title: 'Okul Öncesi',
    desc: 'Renkler, şekiller, hayvanlar',
    icon: Palette,
    tileGradient: 'bg-gradient-to-b from-emerald-400 to-teal-600',
    iconTint: 'text-teal-700',
  },
  {
    id: 'birinci-sinif',
    title: 'İlkokul 1. Sınıf',
    desc: 'Türkçe, Mat, Hayat Bilgisi, İng.',
    icon: GraduationCap,
    tileGradient: 'bg-gradient-to-b from-cyan-400 to-sky-600',
    iconTint: 'text-sky-700',
  },
  {
    id: 'bilim-kesif',
    title: 'Bilim ve Keşif',
    desc: 'Uzay, Dünya, doğa ve vücudumuz',
    icon: Atom,
    tileGradient: 'bg-gradient-to-b from-violet-400 to-purple-600',
    iconTint: 'text-purple-700',
  },
  {
    id: 'ingilizce',
    title: 'İngilizce',
    desc: 'Kelimeler, sayılar, telaffuz',
    icon: Globe,
    tileGradient: 'bg-gradient-to-b from-teal-400 to-cyan-700',
    iconTint: 'text-cyan-700',
  },
  {
    id: 'islami-egitim',
    title: 'İslami Eğitim',
    desc: 'Değerler, nasihatler, güzel ahlak',
    icon: Heart,
    tileGradient: 'bg-gradient-to-b from-yellow-400 to-amber-600',
    iconTint: 'text-amber-700',
  },
  {
    id: 'egitici-oyunlar',
    title: 'Eğitici Oyunlar',
    desc: '50 çeşit gerçek oyun ve zekâ',
    icon: Gamepad2,
    tileGradient: 'bg-gradient-to-b from-indigo-400 to-blue-700',
    iconTint: 'text-blue-700',
  },
  {
    id: 'hikayeler-masallar',
    title: 'Hikâyeler ve Masallar',
    desc: 'Sesli masallar ve değerler',
    icon: Award,
    tileGradient: 'bg-gradient-to-b from-rose-400 to-pink-600',
    iconTint: 'text-pink-700',
  },
  {
    id: 'gelisim-raporlari',
    title: 'Gelişim Raporları',
    desc: 'Gerçek grafikler ve PDF indir',
    icon: BarChart3,
    tileGradient: 'bg-gradient-to-b from-green-400 to-emerald-600',
    iconTint: 'text-emerald-700',
  },
  {
    id: 'ebeveyn-paneli',
    title: 'Ebeveyn Paneli',
    desc: 'Profiller, ayarlar, YZ öğretmen',
    icon: Settings,
    tileGradient: 'bg-gradient-to-b from-purple-400 to-violet-700',
    iconTint: 'text-violet-700',
  },
];

const AGE_TABS: { id: AgeGroupId; label: string }[] = [
  { id: '3-4', label: '3–4 Yaş' },
  { id: '5-6', label: '5–6 Yaş' },
  { id: '6-7', label: '1. Sınıf' },
  { id: 'ileri', label: 'İleri / BİLSEM' },
];

const LAST_NASIHAT_KEY = 'okulum_last_nasihat_idx';
let startupNasihatSpoken = false;
let sessionNasihatIndex: number | null = null;

function pickStartupNasihatIndex(total: number): number {
  if (sessionNasihatIndex !== null) return sessionNasihatIndex;
  let nextIdx = Math.floor(Math.random() * total);
  try {
    const raw = window.localStorage.getItem(LAST_NASIHAT_KEY);
    if (raw !== null) {
      const prev = Number(raw);
      if (Number.isInteger(prev) && prev >= 0 && prev < total) {
        nextIdx = (prev + 1) % total;
      }
    }
    window.localStorage.setItem(LAST_NASIHAT_KEY, String(nextIdx));
  } catch {
    // Fallback to random index if localStorage is unavailable
  }
  sessionNasihatIndex = nextIdx;
  return nextIdx;
}

export const HomeView: React.FC<HomeViewProps> = ({
  store,
  activeProfile,
  sessionSeconds,
  nowDate,
  onSelectSection,
  onResumeLast,
  onSelectAgeGroup,
  onSpeakWelcome,
  onSpeakText,
}) => {
  const [nasihatIndex, setNasihatIndex] = useState(() =>
    pickStartupNasihatIndex(NASIHATLER.length)
  );
  const currentNasihat = NASIHATLER[nasihatIndex % NASIHATLER.length];

  useEffect(() => {
    if (startupNasihatSpoken || !store.settings.autoRead) return undefined;
    const timer = window.setTimeout(() => {
      startupNasihatSpoken = true;
      onSpeakText(
        `Günün nasihati: ${currentNasihat.title}. ${currentNasihat.text} ${currentNasihat.lesson}`
      );
    }, 650);
    return () => window.clearTimeout(timer);
  }, [currentNasihat, onSpeakText, store.settings.autoRead]);
  const todayKey = getLocalDateKey(nowDate);
  const profileActs = store.activityLogs.filter((l) => l.profileId === activeProfile.id);
  const profileReads = store.readingLogs.filter((r) => r.profileId === activeProfile.id);
  const todayCount =
    profileActs.filter((a) => a.dateKey === todayKey).length +
    profileReads.filter((r) => r.dateKey === todayKey).length;
  const totalStars =
    profileActs.filter((a) => a.isCorrect).length * 10 + profileReads.length * 15;

  const unlockedBadges = [
    { title: 'İlk Adım', earned: profileActs.length + profileReads.length >= 1 },
    { title: 'Kitap Dostu', earned: profileReads.length >= 1 },
    { title: 'BİLSEM Kaşifi', earned: profileActs.some((a) => a.subject === 'bilsem' && a.isCorrect) },
    { title: 'Oyun Şampiyonu', earned: profileActs.some((a) => a.kind === 'game' && a.isCorrect) },
    { title: 'Güzel Ahlak', earned: profileActs.some((a) => a.subject === 'islami' && a.isCorrect) },
  ];

  const dateText = nowDate.toLocaleDateString('tr-TR', {
    day: 'numeric',
    month: 'long',
    weekday: 'long',
  });
  const timeText = nowDate.toLocaleTimeString('tr-TR', {
    hour: '2-digit',
    minute: '2-digit',
  });
  const timerMins = Math.floor(sessionSeconds / 60);
  const timerSecs = sessionSeconds % 60;

  const todayActs = profileActs.filter((a) => a.dateKey === todayKey);
  const todayReads = profileReads.filter((r) => r.dateKey === todayKey);
  const todayQuestionsDone = todayActs.filter((a) => a.kind === 'question').length;
  const todayGamesDone = todayActs.filter((a) => a.kind === 'game').length;
  const todayStars =
    todayActs.filter((a) => a.isCorrect).length * 10 + todayReads.length * 15;

  const dailyMissions: {
    id: string;
    label: string;
    current: number;
    target: number;
    done: boolean;
    action: CategoryId;
  }[] = [
    {
      id: 'read',
      label: '1 Okuma Parçası Oku veya Hecele',
      current: Math.min(1, todayReads.length),
      target: 1,
      done: todayReads.length >= 1,
      action: 'heceleme-sesli',
    },
    {
      id: 'questions',
      label: '5 Ders Sorusu Çöz',
      current: Math.min(5, todayQuestionsDone),
      target: 5,
      done: todayQuestionsDone >= 5,
      action: 'okul-oncesi',
    },
    {
      id: 'game',
      label: '1 Eğitici Oyun Tamamla',
      current: Math.min(1, todayGamesDone),
      target: 1,
      done: todayGamesDone >= 1,
      action: 'egitici-oyunlar',
    },
  ];
  const completedMissionsCount = dailyMissions.filter((m) => m.done).length;
  const dailyProgressPct = Math.round((completedMissionsCount / dailyMissions.length) * 100);
  const nextMissionTarget =
    dailyMissions.find((m) => !m.done)?.action || 'egitici-oyunlar';

  return (
    <div className="space-y-6 pb-20 md:pb-10 animate-pop-in">
      {/* Main Illustrated Sky-to-Meadow Showcase Hero + 14 Glossy Tiles */}
      <section className="meadow-stage rounded-[2rem] border-4 border-white shadow-[0_18px_40px_-14px_rgba(2,132,199,0.28)] p-4 sm:p-6 space-y-5 relative overflow-hidden">
        <SchoolHouseSvg className="hidden lg:block pointer-events-none absolute right-6 bottom-24 w-32 h-32 opacity-85" />
        {/* Top Showcase Strip: OKULUM Wordmark + Stars + Profile + Settings + Clock */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          {/* Brand Logo + Wordmark + Ribbon */}
          <div className="flex items-center gap-3">
            <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl overflow-hidden border-4 border-white shadow-md shrink-0 bg-sky-400">
              <ResilientImage
                src="/src/assets/images/okulum_app_logo_1797066034032.jpg"
                alt="Minik Ceylan Uygulama Logosu"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="flex flex-col items-start">
              <div className="font-display text-2xl sm:text-4xl font-black tracking-tight flex items-center drop-shadow-[0_3px_0_rgba(15,23,42,0.25)]">
                <span className="text-sky-600 bg-white px-3 py-0.5 rounded-2xl border-2 border-sky-200">
                  <span className="text-sky-600">M</span>
                  <span className="text-amber-500">i</span>
                  <span className="text-emerald-600">n</span>
                  <span className="text-violet-600">i</span>
                  <span className="text-rose-500">k</span>
                  <span> </span>
                  <span className="text-blue-600">C</span>
                  <span className="text-emerald-600">e</span>
                  <span className="text-amber-500">y</span>
                  <span className="text-violet-600">l</span>
                  <span className="text-rose-500">a</span>
                  <span className="text-sky-600">n</span>
                </span>
              </div>
              <span className="okulum-ribbon mt-1 px-3 py-0.5 rounded-full text-[11px] sm:text-xs font-extrabold text-white tracking-wide">
                Oyna – Öğren – Geliş
              </span>
            </div>
          </div>

          {/* Right Status Badges (Real User Metrics) */}
          <div className="flex flex-wrap items-center gap-2 sm:gap-2.5">
            <div className="bg-white/95 border-2 border-white rounded-2xl px-3 py-1.5 shadow-sm flex items-center gap-1.5 tabular-nums">
              <Star className="w-5 h-5 fill-amber-400 text-amber-500" />
              <div className="leading-tight">
                <div className="font-display font-extrabold text-sm sm:text-base text-slate-900">
                  {totalStars}
                </div>
                <div className="text-[10px] font-bold text-slate-500">Yıldız</div>
              </div>
            </div>

            <div className="bg-white/95 border-2 border-white rounded-2xl px-3 py-1.5 shadow-sm flex items-center gap-2">
              <div
                className="w-9 h-9 rounded-full overflow-hidden border-2 border-sky-200 text-white font-display font-extrabold text-sm flex items-center justify-center shrink-0"
                style={{ backgroundColor: activeProfile.avatarColor || '#0284C7' }}
              >
                <ResilientImage
                  src={
                    activeProfile.avatarSrc ||
                    '/src/assets/images/baby_animal_friends_1797032308566.jpg'
                  }
                  alt={activeProfile.name}
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="leading-tight">
                <div className="font-display font-extrabold text-xs sm:text-sm text-slate-900">
                  {activeProfile.name}
                </div>
                <div className="text-[10px] font-bold text-sky-700">{activeProfile.gradeLabel}</div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => onSelectSection('ebeveyn-paneli')}
              className="tv-focusable aero-btn bg-white/95 border-2 border-white rounded-2xl px-3 py-2 shadow-sm flex items-center gap-1.5 text-xs font-extrabold text-slate-800 hover:bg-sky-50 min-h-[42px]"
            >
              <Settings className="w-4 h-4 text-sky-600" />
              <span>Ayarlar</span>
            </button>

            <div className="hidden sm:flex bg-white/95 border-2 border-white rounded-2xl px-3 py-1.5 shadow-sm items-center gap-2 tabular-nums">
              <Clock className="w-4 h-4 text-sky-600 shrink-0" />
              <div className="leading-tight">
                <div className="font-mono font-extrabold text-xs sm:text-sm text-slate-900">
                  {timeText}
                </div>
                <div className="text-[10px] font-semibold text-slate-500">
                  {dateText} · {String(timerMins).padStart(2, '0')}:{String(timerSecs).padStart(2, '0')}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Center Workspace: Friendly 3D Character Left + 14 Glossy Rounded Category Cards Right */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 lg:gap-5 items-center">
          {/* Left Character, Level Switcher & Continue Card */}
          <div className="md:col-span-3 flex flex-col items-center gap-3">
            <div className="w-44 sm:w-48 lg:w-full max-w-[200px]">
              <HeroBoyCatScene
                className={`w-full h-auto drop-shadow-md ${
                  store.settings.animationsEnabled ? 'animate-float-slow' : ''
                }`}
              />
            </div>

            <div className="w-full bg-white/92 backdrop-blur-sm rounded-2xl border-2 border-white p-3 space-y-2 shadow-sm">
              <div className="text-[11px] font-extrabold text-sky-800 text-center">
                Seviye Seçimi ({activeProfile.ageGroup})
              </div>
              <div className="grid grid-cols-2 gap-1.5">
                {AGE_TABS.map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => onSelectAgeGroup(t.id)}
                    className={`tv-focusable py-1.5 px-2 rounded-xl text-[11px] font-extrabold border transition-colors ${
                      activeProfile.ageGroup === t.id
                        ? 'bg-sky-600 text-white border-sky-700'
                        : 'bg-sky-50/70 text-slate-700 border-sky-200 hover:bg-sky-100'
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={onSpeakWelcome}
                className="tv-focusable w-full py-2 rounded-xl bg-amber-100 border border-amber-300 text-amber-950 text-xs font-extrabold flex items-center justify-center gap-1.5 hover:bg-amber-200"
              >
                <Volume2 className="w-3.5 h-3.5 text-amber-700" />
                <span>Sesli Karşılama</span>
              </button>
            </div>
          </div>

          {/* Right: 14 Glossy Colorful Category Tiles */}
          <div className="md:col-span-9 space-y-4">
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-2.5 lg:gap-3">
              {MENU_TILES.map((item) => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onSelectSection(item.id)}
                    className={`tv-focusable kid-tile rounded-3xl p-3 sm:p-3.5 text-center flex flex-col items-center justify-center gap-2 min-h-[116px] text-white ${item.tileGradient}`}
                  >
                    <div className="w-11 h-11 rounded-2xl bg-white/95 shadow-sm flex items-center justify-center shrink-0">
                      <Icon className={`w-6 h-6 ${item.iconTint}`} />
                    </div>
                    <div className="font-display text-xs sm:text-sm font-extrabold leading-tight drop-shadow-sm">
                      {item.title}
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Bottom Meadow Row: Continue Where Left Off + Wooden Daily Mission Sign + Hemen Başla */}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              {/* Continue Where Left Off */}
              <button
                type="button"
                onClick={onResumeLast}
                className="tv-focusable aero-btn bg-white/95 border-2 border-white rounded-2xl px-4 py-2.5 shadow-sm flex items-center gap-2.5 text-left hover:bg-sky-50 min-h-[52px]"
              >
                <div className="w-9 h-9 rounded-xl bg-sky-100 text-sky-700 flex items-center justify-center shrink-0">
                  <Play className="w-4 h-4 fill-current" />
                </div>
                <div>
                  <div className="text-[11px] font-bold text-sky-700">Kaldığın Yerden Devam Et</div>
                  <div className="text-xs sm:text-sm font-extrabold text-slate-900">
                    {store.lastVisited ? store.lastVisited.label : 'Renkli Heceleme & Okuma'}
                  </div>
                </div>
              </button>

              {/* Wooden Mission Progress + Hemen Başla */}
              <div className="flex flex-wrap items-center gap-3 ml-auto">
                <div className="wood-sign rounded-2xl px-4 py-2 min-w-[200px]">
                  <div className="text-xs font-extrabold text-amber-950">
                    Bugünün Görevi · {completedMissionsCount}/{dailyMissions.length} Tamamlandı
                  </div>
                  <div className="mt-1.5 h-2.5 rounded-full bg-amber-950/20 overflow-hidden">
                    <div
                      className="h-full bg-emerald-500 transition-all duration-300"
                      style={{ width: `${dailyProgressPct}%` }}
                    />
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => onSelectSection(nextMissionTarget)}
                  className="tv-focusable kid-tile rounded-2xl px-5 py-3 bg-gradient-to-b from-yellow-300 to-amber-500 text-slate-900 font-display font-black text-sm sm:text-base inline-flex items-center gap-2 min-h-[52px]"
                >
                  <span>Hemen Başla</span>
                  <Play className="w-4 h-4 fill-current" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Mascot Greeting & Daily Tasks Details */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-7 aero-panel rounded-3xl p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-display text-lg sm:text-xl font-extrabold text-slate-900">
              Bugünün Öğrenme Görevleri · +{todayStars} ★
            </h2>
            <span className="text-xs font-bold text-sky-700 tabular-nums">
              Günlük Hedef: {activeProfile.dailyGoalMinutes} dk
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {dailyMissions.map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => onSelectSection(m.action)}
                className={`tv-focusable aero-card text-left rounded-2xl border p-3.5 flex items-center justify-between gap-2 ${
                  m.done
                    ? 'bg-emerald-50 border-emerald-300'
                    : 'bg-white border-sky-200 hover:border-sky-400'
                }`}
              >
                <div>
                  <div className="text-xs sm:text-sm font-extrabold text-slate-900">{m.label}</div>
                  <div className="text-[11px] font-semibold text-slate-600 tabular-nums mt-0.5">
                    {m.current} / {m.target}
                  </div>
                </div>
                <CheckCircle2
                  className={`w-6 h-6 shrink-0 ${m.done ? 'text-emerald-600' : 'text-slate-300'}`}
                />
              </button>
            ))}
          </div>

          <MascotCompanion
            compact
            character="owl"
            animationsEnabled={store.settings.animationsEnabled}
            mood={completedMissionsCount === dailyMissions.length ? 'celebrate' : 'welcome'}
            message={
              completedMissionsCount === dailyMissions.length
                ? `Harika ${activeProfile.name}! Bugünkü tüm görevleri başarıyla tamamladın!`
                : `Merhaba ${activeProfile.name}! Yukarıdan bir ders veya oyun seç, her doğru cevapla yıldız topla!`
            }
            onSpeak={(msg) => onSpeakText(msg)}
          />
        </div>

        {/* Günün Nasihati + Ödül Rozetleri */}
        <div className="lg:col-span-5 space-y-4">
          <div className="aero-panel rounded-3xl p-5 space-y-3 bg-gradient-to-br from-emerald-50/90 to-white">
            <div className="flex items-center justify-between gap-2">
              <div className="text-xs font-extrabold text-emerald-800 flex items-center gap-1.5">
                <Heart className="w-4 h-4 fill-emerald-600 text-emerald-600" />
                <span>Günün Nasihati · {currentNasihat.title}</span>
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() =>
                    onSpeakText(`${currentNasihat.title}. ${currentNasihat.text} ${currentNasihat.lesson}`)
                  }
                  className="tv-focusable px-2.5 py-1.5 rounded-xl bg-emerald-600 text-white text-xs font-bold inline-flex items-center gap-1"
                >
                  <Volume2 className="w-3.5 h-3.5" />
                  <span>Dinle</span>
                </button>
                <button
                  type="button"
                  onClick={() => setNasihatIndex((idx) => (idx + 1) % NASIHATLER.length)}
                  aria-label="Sonraki Nasihat"
                  className="tv-focusable p-1.5 rounded-xl bg-white border border-emerald-300 text-emerald-800 hover:bg-emerald-100"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
            <p className="text-sm font-bold text-slate-900 leading-snug">
              "{currentNasihat.text}"
            </p>
            <div className="text-xs font-semibold text-emerald-800">{currentNasihat.lesson}</div>
          </div>

          <div className="aero-panel rounded-3xl p-4 space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="font-display font-bold text-sm text-slate-900 flex items-center gap-1.5">
                <Trophy className="w-4 h-4 text-amber-500" />
                <span>Rozetler ({unlockedBadges.filter((b) => b.earned).length}/5)</span>
              </span>
              <span className="text-xs font-semibold text-slate-500 tabular-nums">
                Bugün {todayCount} etkinlik
              </span>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {unlockedBadges.map((b) => (
                <div
                  key={b.title}
                  className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-xl border text-[11px] font-bold ${
                    b.earned
                      ? 'bg-amber-50 border-amber-300 text-amber-900'
                      : 'bg-slate-50 border-slate-200 text-slate-400'
                  }`}
                >
                  <Star className={`w-3 h-3 ${b.earned ? 'fill-amber-400 text-amber-500' : ''}`} />
                  <span>{b.title}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Illustrated Animal & Baby Picture Showcase */}
      <AnimalBabyGallery
        title="Hayvanlar ve Bebek Dünyası Resim Köşesi"
        subtitle="Bebek, çiftlik, orman ve deniz hayvanlarının resimlerine dokun, büyüt ve hikâyesini dinle"
        onSpeak={onSpeakText}
      />
    </div>
  );
};
