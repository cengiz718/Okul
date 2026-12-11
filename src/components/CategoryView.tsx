import React, { useEffect, useMemo, useState } from 'react';
import {
  Atom,
  Award,
  BookOpen,
  Box,
  Calculator,
  ChevronRight,
  Globe,
  Grid,
  Hash,
  Heart,
  Home,
  Leaf,
  Moon,
  Palette,
  Smile,
  Sparkles,
  Sun,
  User,
  Volume2,
} from 'lucide-react';
import { ActivityLogEntry, CategoryId, LessonModule, ReportSubjectKey } from '../types/education';
import { MosqueSunsetSvg, SolarSystemBannerSvg } from './KidIllustrations';
import { AnimalBabyGallery, PictureCategory, ResilientImage } from './AnimalBabyGallery';

interface CategoryViewProps {
  category: CategoryId;
  modules: LessonModule[];
  profileLogs: ActivityLogEntry[];
  onSelectModule: (mod: LessonModule) => void;
  onSpeak?: (text: string) => void;
  onBack: () => void;
}

const CATEGORY_TITLES: Partial<Record<CategoryId, { title: string; desc: string }>> = {
  'okuma-turkce': {
    title: 'Okuma ve Türkçe Akademisi',
    desc: 'Alfabe, sesler, heceleme, kelime tamamlama, kelime bulma, başlık seçme, eş/zıt anlam ve noktalama işaretleri.',
  },
  matematik: {
    title: 'Matematik Dünyası',
    desc: 'Animasyonlu 4 işlem, müzikli ileri-geri ritmik sayma, saatler, para ve günlük hayat problemleri.',
  },
  bilsem: {
    title: 'BİLSEM Hazırlık ve Zekâ Gelişimi',
    desc: 'Görsel düşünme, örüntü, gölge oyunları, farkları bulma, dikkat, hafıza ve uzamsal algı çalışmaları. (Resmî sınav veya kabul garantisi iddiası taşımaz.)',
  },
  'okul-oncesi': {
    title: 'Okul Öncesi Eğitim (3–6 Yaş)',
    desc: 'Renk karıştırma atölyesi, müzikli sayma bahçesi, animasyonlu şekiller, sevimli hayvanlar ve zıt kavramlar.',
  },
  'birinci-sinif': {
    title: 'İlkokul 1. Sınıf Tüm Dersler',
    desc: 'Türkçe, Matematik, Hayat Bilgisi (trafik, vatandaşlık, alışveriş) ve İngilizce derslerinin tamamı tek bölümde.',
  },
  'bilim-kesif': {
    title: 'Bilim ve Keşif',
    desc: 'Uzay ve güneş sistemi, hayvanlar, bitkiler, doğa, Dünya-evren ve insan vücudu hakkında keşifler.',
  },
  ingilizce: {
    title: 'İngilizce Eğitimi',
    desc: 'Renkler, sayılar, hayvanlar, aile bireyleri ve İngilizce sesli telaffuzlu eşleştirmeler.',
  },
  'islami-egitim': {
    title: 'İslami Eğitim ve Değerler',
    desc: 'Dualar, Peygamberimiz, ibadetler, yardımseverlik, hayvan sevgisi, büyüklere saygı, doğruluk ve güzel ahlak.',
  },
};

const FIRST_GRADE_TABS: { id: 'Tümü' | ReportSubjectKey; label: string }[] = [
  { id: 'Tümü', label: 'Tüm 1. Sınıf Dersleri' },
  { id: 'birinci-sinif', label: 'Hayat Bilgisi & Vatandaşlık' },
  { id: 'turkce', label: 'Türkçe' },
  { id: 'matematik', label: 'Matematik' },
  { id: 'ingilizce', label: 'İngilizce' },
];

interface TopicSpotlight {
  id: string;
  label: string;
  fact: string;
  moduleMatchKeyword: string;
  icon: React.ComponentType<{ className?: string }>;
}

const SCIENCE_TOPICS: TopicSpotlight[] = [
  {
    id: 'uzay',
    label: 'Uzay ve Evren',
    fact: 'Güneş sistemi, Güneş ve onu çevreleyen sekiz gezegenden oluşur. Dünya üzerinde yaşam olan mavi gezegenimizdir.',
    moduleMatchKeyword: 'Uzay',
    icon: Sparkles,
  },
  {
    id: 'hayvanlar',
    label: 'Hayvanlar',
    fact: 'Doğada karada, suda ve havada yaşayan binlerce canlı türü vardır; hepsi doğanın dengesini korur.',
    moduleMatchKeyword: 'Canlı',
    icon: Smile,
  },
  {
    id: 'bitkiler',
    label: 'Bitkiler',
    fact: 'Bitkiler kökleriyle su alır, yapraklarıyla güneş ışığını kullanarak kendi besinini üretir ve bize oksijen verir.',
    moduleMatchKeyword: 'Bitki',
    icon: Leaf,
  },
  {
    id: 'doga',
    label: 'Doğa ve Çevre',
    fact: 'Su döngüsü, mevsimler, geri dönüşüm ve temiz hava Dünya gezegenimizi koruyan temel doğa olaylarıdır.',
    moduleMatchKeyword: 'Doğa',
    icon: Globe,
  },
  {
    id: 'vucut',
    label: 'İnsan Vücudu',
    fact: 'Beş duyu organımız (göz, kulak, burun, dil, deri) ve kalbimiz sağlıklı yaşam için birlikte çalışır.',
    moduleMatchKeyword: 'Duyu',
    icon: User,
  },
];

const ISLAMIC_TOPICS: TopicSpotlight[] = [
  {
    id: 'dualar',
    label: 'Dualar',
    fact: 'Yemeğe başlarken Bismillah, bitirince Elhamdülillah demek Allah’a şükretmenin güzel bir yoludur.',
    moduleMatchKeyword: 'Dua',
    icon: Moon,
  },
  {
    id: 'peygamber',
    label: 'Peygamberimiz',
    fact: 'Peygamber Efendimiz (s.a.v.) doğru sözlü, güvenilir, çocuklara şefkatli ve tüm canlılara merhametliydi.',
    moduleMatchKeyword: 'Peygamber',
    icon: Sun,
  },
  {
    id: 'ibadetler',
    label: 'İbadetler',
    fact: 'Temizlik, namaz, oruç ve iyilik yapmak kalbimizi huzurla dolduran temel güzelliklerdendir.',
    moduleMatchKeyword: 'İbadet',
    icon: Sparkles,
  },
  {
    id: 'ahlak',
    label: 'Güzel Ahlak',
    fact: 'Büyüklere saygı, küçüklere sevgi, hayvanları koruma, yardımseverlik ve yalan söylememek güzel ahlakın temelidir.',
    moduleMatchKeyword: 'Ahlak',
    icon: Heart,
  },
  {
    id: 'kissalar',
    label: 'Kıssalar & Nasihat',
    fact: 'Allah, dünyayı ve insanları yarattı; bize doğruluk, sabır ve paylaşma gibi güzel öğütler verdi.',
    moduleMatchKeyword: 'Değerler',
    icon: BookOpen,
  },
];

function renderIcon(name: string) {
  switch (name) {
    case 'Award':
      return <Award className="w-6 h-6" />;
    case 'Grid':
      return <Grid className="w-6 h-6" />;
    case 'Sparkles':
      return <Sparkles className="w-6 h-6" />;
    case 'Box':
      return <Box className="w-6 h-6" />;
    case 'Calculator':
      return <Calculator className="w-6 h-6" />;
    case 'BookOpen':
      return <BookOpen className="w-6 h-6" />;
    case 'Sun':
      return <Sun className="w-6 h-6" />;
    case 'Globe':
      return <Globe className="w-6 h-6" />;
    case 'Palette':
      return <Palette className="w-6 h-6" />;
    case 'Hash':
      return <Hash className="w-6 h-6" />;
    case 'Heart':
      return <Heart className="w-6 h-6" />;
    default:
      return <Atom className="w-6 h-6" />;
  }
}

export const CategoryView: React.FC<CategoryViewProps> = ({
  category,
  modules,
  profileLogs,
  onSelectModule,
  onSpeak,
  onBack,
}) => {
  const [subjectFilter, setSubjectFilter] = useState<'Tümü' | ReportSubjectKey>('Tümü');
  const [selectedTopicIdx, setSelectedTopicIdx] = useState(0);

  useEffect(() => {
    setSubjectFilter('Tümü');
    setSelectedTopicIdx(0);
  }, [category]);

  const filteredModules = useMemo(() => {
    if (category !== 'birinci-sinif' || subjectFilter === 'Tümü') {
      return modules;
    }
    return modules.filter((m) => m.reportSubject === subjectFilter);
  }, [category, modules, subjectFilter]);

  const totalStats = useMemo(() => {
    const totalQuestions = filteredModules.reduce((acc, m) => acc + m.questions.length, 0);
    const solvedTotal = filteredModules.reduce((acc, mod) => {
      const solvedIds = new Set(
        profileLogs.filter((l) => l.moduleId === mod.id && l.isCorrect).map((l) => l.itemId)
      );
      return acc + mod.questions.filter((q) => solvedIds.has(q.id)).length;
    }, 0);
    return { totalQuestions, solvedTotal };
  }, [filteredModules, profileLogs]);

  const meta = CATEGORY_TITLES[category] || {
    title: 'Eğitim Bölümü',
    desc: 'Etkileşimli ve sesli çözümlü dersler',
  };

  const spotlightTopics: TopicSpotlight[] | null =
    category === 'bilim-kesif'
      ? SCIENCE_TOPICS
      : category === 'islami-egitim'
      ? ISLAMIC_TOPICS
      : null;

  const activeTopic = spotlightTopics ? spotlightTopics[selectedTopicIdx % spotlightTopics.length] : null;

  const openSpotlightModule = () => {
    if (!activeTopic || filteredModules.length === 0) return;
    const found =
      filteredModules.find(
        (m) =>
          m.title.toLocaleLowerCase('tr-TR').includes(activeTopic.moduleMatchKeyword.toLocaleLowerCase('tr-TR')) ||
          m.subtitle.toLocaleLowerCase('tr-TR').includes(activeTopic.moduleMatchKeyword.toLocaleLowerCase('tr-TR'))
      ) || filteredModules[0];
    onSelectModule(found);
  };

  return (
    <div className="space-y-6 pb-20 md:pb-8 animate-pop-in">
      {/* Glossy Blue Header matching Reference */}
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
              <h1 className="font-display text-xl sm:text-2xl font-extrabold">{meta.title}</h1>
              <p className="text-xs text-sky-100 font-medium">{meta.desc}</p>
            </div>
          </div>

          <div className="bg-white/95 text-sky-900 rounded-2xl px-3.5 py-1.5 font-display font-extrabold text-xs sm:text-sm tabular-nums shadow-sm">
            {totalStats.solvedTotal} / {totalStats.totalQuestions} Çözüldü
          </div>
        </div>

        {/* Interactive Sidebar + Illustrated Spotlight for Bilim & İslami Eğitim (Reference Bottom-Left & Bottom-Center) */}
        {spotlightTopics && activeTopic && (
          <div className="p-4 sm:p-6 bg-sky-50/50 grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
            <div className="lg:col-span-4 space-y-2">
              {spotlightTopics.map((topic, idx) => {
                const Icon = topic.icon;
                const isSelected = idx === selectedTopicIdx;
                return (
                  <button
                    key={topic.id}
                    type="button"
                    onClick={() => {
                      setSelectedTopicIdx(idx);
                      onSpeak?.(topic.fact);
                    }}
                    className={`tv-focusable w-full px-4 py-3 rounded-2xl border-2 flex items-center justify-between gap-2 text-left transition-colors ${
                      isSelected
                        ? 'bg-sky-600 text-white border-white shadow-sm'
                        : 'bg-white text-slate-800 border-sky-100 hover:bg-sky-50'
                    }`}
                  >
                    <span className="flex items-center gap-2.5 font-display font-extrabold text-sm">
                      <Icon className="w-5 h-5 shrink-0" />
                      <span>{topic.label}</span>
                    </span>
                    <ChevronRight className="w-4 h-4 shrink-0" />
                  </button>
                );
              })}
            </div>

            <div className="lg:col-span-8 rounded-3xl overflow-hidden border-2 border-white shadow-sm bg-white flex flex-col justify-between">
              <div className="p-3 sm:p-4">
                {category === 'bilim-kesif' ? (
                  activeTopic.id === 'hayvanlar' ? (
                    <ResilientImage
                      src="/src/assets/images/forest_safari_animals_1797032310485.jpg"
                      alt="Orman ve Safari Hayvanları"
                      className="w-full h-44 sm:h-52 object-cover rounded-2xl"
                    />
                  ) : activeTopic.id === 'doga' || activeTopic.id === 'bitkiler' ? (
                    <ResilientImage
                      src="/src/assets/images/farm_animals_meadow_1797032309356.jpg"
                      alt="Doğa ve Çiftlik Hayvanları"
                      className="w-full h-44 sm:h-52 object-cover rounded-2xl"
                    />
                  ) : (
                    <SolarSystemBannerSvg className="w-full h-44 sm:h-48" />
                  )
                ) : (
                  <MosqueSunsetSvg className="w-full h-44 sm:h-48" />
                )}
              </div>

              <div className="px-5 pb-5 space-y-4 text-center">
                <div className="text-xs font-extrabold text-sky-700 uppercase tracking-wide">
                  {activeTopic.label}
                </div>
                <p className="font-display text-base sm:text-lg font-extrabold text-slate-900 max-w-2xl mx-auto">
                  {activeTopic.fact}
                </p>

                <div className="flex flex-wrap items-center justify-center gap-3">
                  {onSpeak && (
                    <button
                      type="button"
                      onClick={() => onSpeak(`${activeTopic.label}. ${activeTopic.fact}`)}
                      className="tv-focusable kid-tile rounded-2xl px-5 py-2.5 bg-gradient-to-b from-violet-500 to-purple-700 text-white font-display font-extrabold text-sm inline-flex items-center gap-2"
                    >
                      <Volume2 className="w-4 h-4" />
                      <span>Dinle</span>
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={openSpotlightModule}
                    className="tv-focusable kid-tile rounded-2xl px-5 py-2.5 bg-gradient-to-b from-amber-300 to-amber-500 text-slate-900 font-display font-extrabold text-sm inline-flex items-center gap-2"
                  >
                    <span>Devam Et</span>
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {category === 'birinci-sinif' && (
          <div className="px-4 sm:px-6 py-3 bg-sky-50/70 border-t border-sky-100 flex flex-wrap gap-2">
            {FIRST_GRADE_TABS.map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setSubjectFilter(tab.id)}
                className={`tv-focusable aero-btn px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold border min-h-[40px] ${
                  subjectFilter === tab.id
                    ? 'bg-emerald-600 text-white border-emerald-700'
                    : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* All Modules Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {filteredModules.map((mod) => {
          const solvedIds = new Set(
            profileLogs.filter((l) => l.moduleId === mod.id && l.isCorrect).map((l) => l.itemId)
          );
          const done = mod.questions.filter((q) => solvedIds.has(q.id)).length;

          const iconColorMap: Record<LessonModule['accentColor'], string> = {
            blue: 'bg-sky-50 text-sky-700 border-sky-200',
            emerald: 'bg-emerald-50 text-emerald-700 border-emerald-200',
            amber: 'bg-amber-50 text-amber-700 border-amber-200',
            rose: 'bg-rose-50 text-rose-700 border-rose-200',
            indigo: 'bg-indigo-50 text-indigo-700 border-indigo-200',
            cyan: 'bg-cyan-50 text-cyan-700 border-cyan-200',
          };

          return (
            <button
              key={mod.id}
              type="button"
              onClick={() => onSelectModule(mod)}
              className="tv-focusable aero-card group text-left rounded-3xl border border-sky-100 p-5 sm:p-6 hover:border-sky-400 flex flex-col justify-between gap-4"
            >
              <div className="flex items-start gap-4">
                <div
                  className={`w-14 h-14 rounded-2xl border flex items-center justify-center shrink-0 ${iconColorMap[mod.accentColor]}`}
                >
                  {renderIcon(mod.iconName)}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="text-xs font-semibold text-slate-500">{mod.subjectTag}</div>
                  <h2 className="mt-0.5 font-display text-xl font-extrabold text-slate-900">
                    {mod.title}
                  </h2>
                  <p className="mt-1 text-sm text-slate-600">{mod.subtitle}</p>
                </div>
              </div>

              <div className="flex items-center justify-between gap-4 pt-3 border-t border-slate-100">
                <div className="flex-1 flex items-center gap-3">
                  <div className="flex-1 h-2.5 bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-emerald-500 transition-all duration-300"
                      style={{
                        width: `${Math.round((done / Math.max(1, mod.questions.length)) * 100)}%`,
                      }}
                    />
                  </div>
                  <span className="text-xs font-mono font-bold text-slate-600 tabular-nums shrink-0">
                    {done}/{mod.questions.length}
                  </span>
                </div>
                <span className="inline-flex items-center gap-1 text-sm font-bold text-sky-700 shrink-0">
                  <span>Başla</span>
                  <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </span>
              </div>
            </button>
          );
        })}
      </div>

      {(category === 'okul-oncesi' ||
        category === 'bilim-kesif' ||
        category === 'ingilizce' ||
        category === 'okuma-turkce') && (
        <AnimalBabyGallery
          title={
            category === 'okul-oncesi'
              ? 'Bebekler ve Sevimli Hayvan Arkadaşlarımız'
              : category === 'ingilizce'
              ? 'Resimlerle Hayvanları ve Çocukları Tanı'
              : 'Doğa, Hayvanlar ve Çocuklar Resim Köşesi'
          }
          subtitle="Resimlere dokunarak büyüt ve sesli anlatımı dinle"
          initialFilter={
            (category === 'okul-oncesi'
              ? 'bebek'
              : category === 'bilim-kesif'
              ? 'orman'
              : category === 'ingilizce'
              ? 'ciftlik'
              : 'tumu') as PictureCategory
          }
          maxItems={4}
          onSpeak={(text) => onSpeak?.(text)}
        />
      )}
    </div>
  );
};
