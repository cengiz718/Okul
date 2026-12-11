import React, { useState } from 'react';
import { Maximize2, Sparkles, Volume2, X } from 'lucide-react';

export type PictureCategory = 'tumu' | 'bebek' | 'ciftlik' | 'orman' | 'deniz';

export interface PictureCardItem {
  id: string;
  title: string;
  subtitle: string;
  speechText: string;
  src: string;
  category: Exclude<PictureCategory, 'tumu'>;
  accentGradient: string;
}

export const PICTURE_CARDS: PictureCardItem[] = [
  {
    id: 'baby-animal-friends',
    title: 'Bebek ve Minik Dostlar',
    subtitle: 'Tavşan, köpek yavrusu ve turuncu kediyle mutlu bebek',
    speechText:
      'Güler yüzlü bebek yeşil çayırda sevimli tavşan, yavru köpek ve turuncu kediyle oyun oynuyor.',
    src: '/src/assets/images/baby_animal_friends_1797032308566.jpg',
    category: 'bebek',
    accentGradient: 'from-pink-100 to-amber-50',
  },
  {
    id: 'happy-baby-blocks',
    title: 'Mutlu Bebek ve Oyuncak Ayıcık',
    subtitle: 'Renkli harf küpleri ve yumuşak ayıcıkla keşif',
    speechText:
      'Sevimli bebek halının üzerinde harf blokları ve yumuşak oyuncak ayıcıkla neşeyle öğreniyor.',
    src: '/src/assets/images/happy_baby_blocks_1797032310096.jpg',
    category: 'bebek',
    accentGradient: 'from-amber-100 to-sky-50',
  },
  {
    id: 'farm-meadow',
    title: 'Çiftlik Hayvanları Çayırı',
    subtitle: 'Kuzu, benekli inek, ördek yavruları, tay ve kedi',
    speechText:
      'Güneşli çiftlikte sevimli kuzu mee der, inek möö der, minik ördekler vak vak diye yürür.',
    src: '/src/assets/images/farm_animals_meadow_1797032309356.jpg',
    category: 'ciftlik',
    accentGradient: 'from-emerald-100 to-lime-50',
  },
  {
    id: 'forest-safari',
    title: 'Orman ve Safari Hayvanları',
    subtitle: 'Yavru fil, zürafa, aslan, tilki, baykuş ve tavşan',
    speechText:
      'Yavru fil, uzun boylu zürafa, minik aslan, turuncu tilki, mavi baykuş ve tavşan el sallıyor.',
    src: '/src/assets/images/forest_safari_animals_1797032310485.jpg',
    category: 'orman',
    accentGradient: 'from-lime-100 to-amber-50',
  },
  {
    id: 'sea-animals',
    title: 'Deniz ve Okyanus Canlıları',
    subtitle: 'Yunus, deniz kaplumbağası, balık ve sevimli ahtapot',
    speechText:
      'Mavi denizde neşeli yunus, deniz kaplumbağası, turuncu balık ve mor ahtapot birlikte yüzüyor.',
    src: '/src/assets/images/sea_animals_ocean_1797032310057.jpg',
    category: 'deniz',
    accentGradient: 'from-sky-100 to-cyan-50',
  },
  {
    id: 'preschool-kids-reading',
    title: 'Kitap Okuyan Çocuklar ve Kedi',
    subtitle: 'Kelebekler ve sevimli kedi eşliğinde okuma keyfi',
    speechText:
      'İki mutlu arkadaş çiçekli bahçede turuncu kedi ve kelebeklerle birlikte resimli kitap okuyor.',
    src: '/src/assets/images/preschool_kids_learning_1797032310083.jpg',
    category: 'bebek',
    accentGradient: 'from-violet-100 to-sky-50',
  },
  {
    id: 'preschool-garden',
    title: 'Okul Öncesi Doğa Bahçesi',
    subtitle: 'Renkler, şekiller ve doğadaki sevimli canlılar',
    speechText:
      'Okul öncesi doğa bahçesinde renkleri, sayıları ve sevimli hayvan dostlarımızı tanıyoruz.',
    src: '/src/assets/images/card_preschool_garden_1797028294413.jpg',
    category: 'ciftlik',
    accentGradient: 'from-emerald-100 to-teal-50',
  },
  {
    id: 'mascot-owl-friends',
    title: 'Bilge Baykuş ve Arkadaşları',
    subtitle: 'Bilgi ve merak yolculuğunun sevimli rehberi',
    speechText:
      'Bilge baykuşumuz derslerde, okuma çalışmalarında ve zekâ oyunlarında her zaman seninle.',
    src: '/src/assets/images/app_mascot_owl_1797028294491.jpg',
    category: 'orman',
    accentGradient: 'from-indigo-100 to-sky-50',
  },
];

interface ResilientImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackGradient?: string;
}

export const ResilientImage: React.FC<ResilientImageProps> = ({
  src,
  alt,
  className = 'w-full h-44 object-cover',
  fallbackGradient = 'from-sky-100 to-emerald-100',
}) => {
  const [hasError, setHasError] = useState(false);

  if (hasError) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`bg-gradient-to-br ${fallbackGradient} flex flex-col items-center justify-center p-4 text-center ${className}`}
      >
        <Sparkles className="w-8 h-8 text-sky-600 mb-1" />
        <span className="font-display font-bold text-xs text-slate-800">{alt}</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading="lazy"
      referrerPolicy="no-referrer"
      onError={() => setHasError(true)}
      className={className}
    />
  );
};

interface AnimalBabyGalleryProps {
  title?: string;
  subtitle?: string;
  initialFilter?: PictureCategory;
  maxItems?: number;
  showFilters?: boolean;
  onSpeak: (text: string) => void;
}

const FILTER_TABS: { id: PictureCategory; label: string }[] = [
  { id: 'tumu', label: 'Tümü' },
  { id: 'bebek', label: 'Bebek & Çocuklar' },
  { id: 'ciftlik', label: 'Çiftlik Hayvanları' },
  { id: 'orman', label: 'Orman & Safari' },
  { id: 'deniz', label: 'Deniz Canlıları' },
];

export const AnimalBabyGallery: React.FC<AnimalBabyGalleryProps> = ({
  title = 'Hayvanlar, Bebekler ve Doğa Resim Albümü',
  subtitle = 'Resimlere dokunarak büyüt ve hayvan dostlarımızın hikâyelerini sesli dinle',
  initialFilter = 'tumu',
  maxItems,
  showFilters = true,
  onSpeak,
}) => {
  const [filter, setFilter] = useState<PictureCategory>(initialFilter);
  const [previewItem, setPreviewItem] = useState<PictureCardItem | null>(null);

  const visibleItems = PICTURE_CARDS.filter((item) =>
    filter === 'tumu' ? true : item.category === filter
  );
  const itemsToShow = maxItems ? visibleItems.slice(0, maxItems) : visibleItems;

  return (
    <section className="aero-panel rounded-3xl p-4 sm:p-6 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-lg sm:text-xl font-extrabold text-slate-900">
            {title}
          </h2>
          <p className="text-xs sm:text-sm text-slate-600">{subtitle}</p>
        </div>

        {showFilters && (
          <div className="flex flex-wrap gap-1.5">
            {FILTER_TABS.map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFilter(tab.id)}
                className={`tv-focusable px-3 py-1.5 rounded-xl text-xs font-extrabold border transition-colors min-h-[36px] ${
                  filter === tab.id
                    ? 'bg-sky-600 text-white border-sky-700'
                    : 'bg-white text-slate-700 border-sky-200 hover:bg-sky-50'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {itemsToShow.map((card) => (
          <div
            key={card.id}
            className="aero-card rounded-3xl overflow-hidden border-2 border-white bg-white shadow-sm flex flex-col justify-between group"
          >
            <button
              type="button"
              onClick={() => {
                setPreviewItem(card);
                onSpeak(`${card.title}. ${card.speechText}`);
              }}
              className="tv-focusable relative w-full text-left overflow-hidden focus:outline-none"
              aria-label={`${card.title} resmini büyüt ve dinle`}
            >
              <ResilientImage
                src={card.src}
                alt={card.title}
                fallbackGradient={card.accentGradient}
                className="w-full h-44 object-cover transition-transform duration-300 group-hover:scale-105"
              />
              <span className="absolute top-2.5 right-2.5 w-8 h-8 rounded-full bg-white/90 text-sky-700 flex items-center justify-center shadow-sm">
                <Maximize2 className="w-4 h-4" />
              </span>
            </button>

            <div className="p-3.5 space-y-2.5 flex-1 flex flex-col justify-between">
              <div>
                <h3 className="font-display font-extrabold text-sm sm:text-base text-slate-900">
                  {card.title}
                </h3>
                <p className="text-xs text-slate-600 mt-0.5 leading-snug">{card.subtitle}</p>
              </div>

              <button
                type="button"
                onClick={() => onSpeak(`${card.title}. ${card.speechText}`)}
                className="tv-focusable w-full py-2 px-3 rounded-xl bg-sky-50 border border-sky-200 text-sky-900 text-xs font-extrabold inline-flex items-center justify-center gap-1.5 hover:bg-sky-100 min-h-[38px]"
              >
                <Volume2 className="w-4 h-4 text-sky-700" />
                <span>Sesli Dinle</span>
              </button>
            </div>
          </div>
        ))}
      </div>

      {previewItem && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label={previewItem.title}
        >
          <div className="bg-white rounded-3xl border-4 border-white shadow-2xl max-w-2xl w-full overflow-hidden animate-pop-in">
            <div className="kid-header-bar px-5 py-3 text-white flex items-center justify-between">
              <h3 className="font-display text-lg font-extrabold">{previewItem.title}</h3>
              <button
                type="button"
                onClick={() => setPreviewItem(null)}
                aria-label="Kapat"
                className="tv-focusable w-9 h-9 rounded-full bg-white text-slate-900 flex items-center justify-center hover:bg-sky-50"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-4 sm:p-6 space-y-4">
              <div className="rounded-2xl overflow-hidden border border-sky-100 bg-sky-50/40">
                <ResilientImage
                  src={previewItem.src}
                  alt={previewItem.title}
                  fallbackGradient={previewItem.accentGradient}
                  className="w-full max-h-[55vh] object-contain mx-auto"
                />
              </div>

              <p className="text-sm sm:text-base font-bold text-slate-800 text-center">
                {previewItem.speechText}
              </p>

              <div className="flex flex-wrap items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={() => onSpeak(`${previewItem.title}. ${previewItem.speechText}`)}
                  className="tv-focusable kid-tile rounded-2xl px-5 py-2.5 bg-gradient-to-b from-sky-400 to-blue-600 text-white font-display font-extrabold text-sm inline-flex items-center gap-2"
                >
                  <Volume2 className="w-4 h-4" />
                  <span>Tekrar Dinle</span>
                </button>
                <button
                  type="button"
                  onClick={() => setPreviewItem(null)}
                  className="tv-focusable px-5 py-2.5 rounded-2xl bg-slate-100 text-slate-800 font-display font-extrabold text-sm hover:bg-slate-200"
                >
                  Kapat
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
