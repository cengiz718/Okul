import { DifficultyLevel, ReportSubjectKey, SceneObjectKind, ShapeKind } from '../types/education';

export type GameCategoryFilter =
  | 'Tümü'
  | 'Gölge & Dikkat'
  | 'Türkçe & Okuma'
  | 'Matematik & Ritmik'
  | 'Zeka & Hafıza'
  | 'Sanat, Müzik & Keşif';

export type GameEngineKind =
  | 'memory-scene'
  | 'memory-pairs'
  | 'simon-colors'
  | 'simon-notes'
  | 'syllable-builder'
  | 'word-anagram'
  | 'word-complete'
  | 'sentence-order'
  | 'bubble-pop'
  | 'shadow-hunter'
  | 'spot-diff-shapes'
  | 'spot-diff-grid'
  | 'timed-quiz'
  | 'scale-compare'
  | 'clock-setter'
  | 'coin-counter'
  | 'base10-builder'
  | 'maze-runner'
  | 'sudoku-3x3'
  | 'hanoi-towers'
  | 'symmetry-mirror'
  | 'cipher-break'
  | 'canvas-draw'
  | 'pixel-painter'
  | 'color-lab-challenge'
  | 'piano-play'
  | 'sorting-game'
  | 'rhythmic-tap'
  | 'shape-catch';

export interface QuizItem {
  prompt: string;
  choices: string[];
  correct: number;
  speak?: string;
  lang?: string;
}

export interface EducationalGameDef {
  id: string;
  num: number;
  title: string;
  category: Exclude<GameCategoryFilter, 'Tümü'>;
  desc: string;
  difficulty: DifficultyLevel;
  reportSubject: ReportSubjectKey;
  engine: GameEngineKind;
  accent: string;
  // Engine-specific payloads
  memoryPairs?: { id: string; a: string; b: string; color?: string; scene?: SceneObjectKind }[];
  bubbles?: { label: string; isTarget: boolean }[];
  bubbleRule?: string;
  quizItems?: QuizItem[];
  shadowPool?: { object: SceneObjectKind; color: string; name: string }[];
  mazeGrid?: number[][];
  mazeGoalLabel?: string;
  wordBank?: { target: string; hint: string; tiles: string[] }[];
  completeBank?: { masked: string; answer: string; options: string[]; hint: string }[];
  scaleRounds?: { leftExpr: string; leftVal: number; rightExpr: string; rightVal: number }[];
  sortConfig?: {
    leftBin: string;
    rightBin: string;
    items: { label: string; bin: 'left' | 'right' }[];
  };
  canvasMode?: 'letters' | 'numbers' | 'free';
  rhythmConfig?: { step: number; reverse: boolean; count: number };
  shapeTarget?: ShapeKind;
}

export const EDUCATIONAL_GAMES: EducationalGameDef[] = [
  // ========================
  // 1. GÖLGE & DİKKAT (8 Oyun)
  // ========================
  {
    id: 'game-01-animal-shadows',
    num: 1,
    title: 'Hayvanlar Gölge Avı',
    category: 'Gölge & Dikkat',
    desc: 'Kedi, fil, tavşan, baykuş ve kelebeğin doğru gölgesini seç',
    difficulty: 'Kolay',
    reportSubject: 'dikkat-hafiza',
    engine: 'shadow-hunter',
    accent: 'bg-amber-50 text-amber-800 border-amber-200',
    shadowPool: [
      { object: 'cat', color: '#F59E0B', name: 'Kedi' },
      { object: 'elephant', color: '#0284C7', name: 'Fil' },
      { object: 'bunny', color: '#EC4899', name: 'Tavşan' },
      { object: 'owl', color: '#1D4ED8', name: 'Baykuş' },
      { object: 'butterfly', color: '#8B5CF6', name: 'Kelebek' },
      { object: 'fox', color: '#EA580C', name: 'Tilki' },
    ],
  },
  {
    id: 'game-02-vehicle-shadows',
    num: 2,
    title: 'Araçlar ve Evler Gölge Oyunu',
    category: 'Gölge & Dikkat',
    desc: 'Roket, araba, tekne, ev ve robot gölgelerini hızla eşleştir',
    difficulty: 'Orta',
    reportSubject: 'dikkat-hafiza',
    engine: 'shadow-hunter',
    accent: 'bg-blue-50 text-blue-800 border-blue-200',
    shadowPool: [
      { object: 'rocket', color: '#2563EB', name: 'Roket' },
      { object: 'car', color: '#DC2626', name: 'Araba' },
      { object: 'boat', color: '#0891B2', name: 'Tekne' },
      { object: 'house', color: '#D97706', name: 'Ev' },
      { object: 'robot', color: '#4F46E5', name: 'Robot' },
    ],
  },
  {
    id: 'game-03-nature-shadows',
    num: 3,
    title: 'Doğa ve Meyve Gölgesi',
    category: 'Gölge & Dikkat',
    desc: 'Ağaç, çiçek, elma, balık ve şemsiyenin eksiksiz gölgesini bul',
    difficulty: 'Kolay',
    reportSubject: 'dikkat-hafiza',
    engine: 'shadow-hunter',
    accent: 'bg-emerald-50 text-emerald-800 border-emerald-200',
    shadowPool: [
      { object: 'tree', color: '#16A34A', name: 'Ağaç' },
      { object: 'flower', color: '#EC4899', name: 'Çiçek' },
      { object: 'apple', color: '#DC2626', name: 'Elma' },
      { object: 'fish', color: '#0284C7', name: 'Balık' },
      { object: 'umbrella', color: '#7C3AED', name: 'Şemsiye' },
    ],
  },
  {
    id: 'game-04-spot-diff-shapes',
    num: 4,
    title: 'Farklı Şekli Yakala',
    category: 'Gölge & Dikkat',
    desc: 'Şekiller arasındaki gizli yön, renk veya nokta farkını bul',
    difficulty: 'Kolay',
    reportSubject: 'dikkat-hafiza',
    engine: 'spot-diff-shapes',
    accent: 'bg-violet-50 text-violet-800 border-violet-200',
  },
  {
    id: 'game-05-letter-scanner',
    num: 5,
    title: 'Harf Tarama Dikkat Avı',
    category: 'Gölge & Dikkat',
    desc: 'Benzer harfler (B/D, M/N, P/R) arasında saklanan tek farklı harfi bul',
    difficulty: 'Orta',
    reportSubject: 'dikkat-hafiza',
    engine: 'spot-diff-grid',
    accent: 'bg-rose-50 text-rose-800 border-rose-200',
    quizItems: [
      { prompt: 'B harfleri arasında D’yi bul', choices: ['B', 'D'], correct: 1 },
      { prompt: 'M harfleri arasında N’yi bul', choices: ['M', 'N'], correct: 1 },
      { prompt: 'E harfleri arasında F’yi bul', choices: ['E', 'F'], correct: 1 },
      { prompt: 'O harfleri arasında Ö’yü bul', choices: ['O', 'Ö'], correct: 1 },
      { prompt: 'C harfleri arasında Ç’yi bul', choices: ['C', 'Ç'], correct: 1 },
    ],
  },
  {
    id: 'game-06-number-scanner',
    num: 6,
    title: 'Rakam Dikkat Dedektifi',
    category: 'Gölge & Dikkat',
    desc: 'Kalabalık tabloda saklanan farklı rakamı (6/9, 3/8, 2/5) saniyeler içinde yakala',
    difficulty: 'Orta',
    reportSubject: 'dikkat-hafiza',
    engine: 'spot-diff-grid',
    accent: 'bg-cyan-50 text-cyan-800 border-cyan-200',
    quizItems: [
      { prompt: '6’lar arasında 9’u bul', choices: ['6', '9'], correct: 1 },
      { prompt: '8’ler arasında 3’ü bul', choices: ['8', '3'], correct: 1 },
      { prompt: '5’ler arasında 2’yi bul', choices: ['5', '2'], correct: 1 },
      { prompt: '7’ler arasında 1’i bul', choices: ['7', '1'], correct: 1 },
    ],
  },
  {
    id: 'game-07-symmetry-mirror',
    num: 7,
    title: 'Ayna Simetri Çizim Atölyesi',
    category: 'Gölge & Dikkat',
    desc: 'Sol taraftaki desenin sağ tarafa ayna yansımasını kare kare çiz',
    difficulty: 'Orta',
    reportSubject: 'dikkat-hafiza',
    engine: 'symmetry-mirror',
    accent: 'bg-indigo-50 text-indigo-800 border-indigo-200',
  },
  {
    id: 'game-08-simon-colors',
    num: 8,
    title: 'Renk Sırası Dikkat & Hafıza',
    category: 'Gölge & Dikkat',
    desc: 'Yanan renk sırasını aklında tut ve aynı sırayla tekrar dokun',
    difficulty: 'Orta',
    reportSubject: 'dikkat-hafiza',
    engine: 'simon-colors',
    accent: 'bg-orange-50 text-orange-800 border-orange-200',
  },

  // ========================
  // 2. TÜRKÇE & OKUMA (10 Oyun)
  // ========================
  {
    id: 'game-09-word-complete',
    num: 9,
    title: 'Kelime Tamamlama Ustası',
    category: 'Türkçe & Okuma',
    desc: 'Eksik harfi bularak Türkçe kelimeleri doğru tamamla',
    difficulty: 'Kolay',
    reportSubject: 'turkce',
    engine: 'word-complete',
    accent: 'bg-rose-50 text-rose-800 border-rose-200',
    completeBank: [
      { masked: 'K _ T A P', answer: 'İ', options: ['İ', 'A', 'U', 'E'], hint: 'Okuduğumuz bilgi hazinesi' },
      { masked: 'O K _ L', answer: 'U', options: ['İ', 'U', 'A', 'E'], hint: 'Eğitim gördüğümüz yer' },
      { masked: 'G Ü N _ Ş', answer: 'E', options: ['A', 'İ', 'E', 'O'], hint: 'Dünyamızı ısıtıp aydınlatır' },
      { masked: 'K E L E _ E K', answer: 'B', options: ['P', 'B', 'K', 'T'], hint: 'Renkli kanatlı böcek' },
      { masked: 'B A H _ E', answer: 'Ç', options: ['C', 'Ç', 'Ş', 'S'], hint: 'Çiçeklerin açtığı yer' },
      { masked: 'Ö Ğ R E T _ E N', answer: 'M', options: ['N', 'M', 'K', 'L'], hint: 'Sınıfta bize ders anlatan' },
    ],
  },
  {
    id: 'game-10-anagram-find',
    num: 10,
    title: 'Karışık Harflerden Kelime Bulma',
    category: 'Türkçe & Okuma',
    desc: 'Dağınık harf taşlarına doğru sırayla dokunup gizli kelimeyi bul',
    difficulty: 'Kolay',
    reportSubject: 'turkce',
    engine: 'word-anagram',
    accent: 'bg-pink-50 text-pink-800 border-pink-200',
    wordBank: [
      { target: 'ELMA', hint: 'Kırmızı veya yeşil lezzetli meyve', tiles: ['M', 'E', 'L', 'A'] },
      { target: 'KALEM', hint: 'Yazı yazmaya yarayan araç', tiles: ['L', 'K', 'A', 'M', 'E'] },
      { target: 'ÇİÇEK', hint: 'Güzel kokulu bahar bitkisi', tiles: ['Ç', 'İ', 'K', 'Ç', 'E'] },
      { target: 'BULUT', hint: 'Gökyüzünde yağmur taşır', tiles: ['U', 'B', 'T', 'L', 'U'] },
      { target: 'KİTAP', hint: 'Sayfalarını okuruz', tiles: ['T', 'İ', 'K', 'P', 'A'] },
    ],
  },
  {
    id: 'game-11-title-finder',
    num: 11,
    title: 'Parçanın Başlığı Ne Olmalı?',
    category: 'Türkçe & Okuma',
    desc: 'Kısa okuma parçasını dinle ve en uygun başlığı seç',
    difficulty: 'Orta',
    reportSubject: 'turkce',
    engine: 'timed-quiz',
    accent: 'bg-indigo-50 text-indigo-800 border-indigo-200',
    quizItems: [
      {
        prompt: '“Her sabah ellerimi yıkar, dişlerimi fırçalarım. Temiz olmak beni mikroplardan korur.” En uygun başlık hangisi?',
        choices: ['Kişisel Temizlik', 'Deniz Tatili', 'Kış Sporları', 'Uzay Gemisi'],
        correct: 0,
      },
      {
        prompt: '“Kırmızı ışıkta durur, sarı ışıkta hazırlanır, yeşil ışıkta karşıya geçeriz.” En uygun başlık hangisi?',
        choices: ['Meyve Sepeti', 'Trafik Kuralları', 'Orman Şarkısı', 'Oyuncak Kutusu'],
        correct: 1,
      },
      {
        prompt: '“Ağaçlar bize temiz hava verir, kuşlara yuva olur. Her yıl fidan dikmeliyiz.” En uygun başlık hangisi?',
        choices: ['Ormanlarımızı Koruyalım', 'Mutfak Masası', 'Araba Yarışı', 'Yaz Yağmuru'],
        correct: 0,
      },
      {
        prompt: '“Ece sokaktaki kediye her gün taze su ve mama verir. Hayvanları çok sever.” En uygun başlık hangisi?',
        choices: ['Hayvan Sevgisi', 'Bilgisayar Oyunu', 'Sınıf Sırası', 'Saat Kaç?'],
        correct: 0,
      },
    ],
  },
  {
    id: 'game-12-sentence-train',
    num: 12,
    title: 'Cümle Treni Sıralama',
    category: 'Türkçe & Okuma',
    desc: 'Karışık kelimeleri sıraya koyarak anlamlı ve kurallı cümle kur',
    difficulty: 'Orta',
    reportSubject: 'turkce',
    engine: 'sentence-order',
    accent: 'bg-sky-50 text-sky-800 border-sky-200',
    wordBank: [
      { target: 'ALİ OKULA GİTTİ', hint: 'Kurallı cümle kur (Eylem sonda!)', tiles: ['GİTTİ', 'ALİ', 'OKULA'] },
      { target: 'ZEYNEP KİTAP OKUDU', hint: 'Özneyi başa, eylemi sona koy', tiles: ['OKUDU', 'KİTAP', 'ZEYNEP'] },
      { target: 'KUŞLAR AĞAÇTA ÖTTÜ', hint: 'Kuşlar ne yaptı?', tiles: ['ÖTTÜ', 'AĞAÇTA', 'KUŞLAR'] },
      { target: 'ANNEM GÜZEL KEK YAPTI', hint: 'Eylem cümlenin sonunda olur', tiles: ['YAPTI', 'ANNEM', 'KEK', 'GÜZEL'] },
    ],
  },
  {
    id: 'game-13-syllable-builder',
    num: 13,
    title: 'Hece Sürükle-Bırak Ustası',
    category: 'Türkçe & Okuma',
    desc: 'Renkli heceleri birleştirerek doğru kelimeleri oluştur',
    difficulty: 'Kolay',
    reportSubject: 'heceleme',
    engine: 'syllable-builder',
    accent: 'bg-amber-50 text-amber-800 border-amber-200',
    wordBank: [
      { target: 'OKUL', hint: 'Eğitim gördüğümüz yer', tiles: ['O', 'KUL'] },
      { target: 'KELEBEK', hint: 'Renkli kanatlı böcek', tiles: ['KE', 'LE', 'BEK'] },
      { target: 'ÖĞRETMEN', hint: 'Okuma yazma öğreten', tiles: ['ÖĞ', 'RET', 'MEN'] },
      { target: 'BİLGİSAYAR', hint: 'Akıllı teknoloji aracı', tiles: ['BİL', 'Gİ', 'SA', 'YAR'] },
      { target: 'ARKADAŞ', hint: 'Birlikte oynadığımız kişi', tiles: ['AR', 'KA', 'DAŞ'] },
    ],
  },
  {
    id: 'game-14-vowel-bubbles',
    num: 14,
    title: 'Ünlü (Sesli) Harf Balon Avı',
    category: 'Türkçe & Okuma',
    desc: 'Sadece ünlü harf (A, E, I, İ, O, Ö, U, Ü) yazan balonları patlat',
    difficulty: 'Kolay',
    reportSubject: 'turkce',
    engine: 'bubble-pop',
    accent: 'bg-blue-50 text-blue-800 border-blue-200',
    bubbleRule: 'Sadece ÜNLÜ (Sesli) harfleri patlat!',
    bubbles: [
      { label: 'A', isTarget: true },
      { label: 'K', isTarget: false },
      { label: 'E', isTarget: true },
      { label: 'M', isTarget: false },
      { label: 'İ', isTarget: true },
      { label: 'T', isTarget: false },
      { label: 'Ö', isTarget: true },
      { label: 'R', isTarget: false },
      { label: 'Ü', isTarget: true },
      { label: 'S', isTarget: false },
    ],
  },
  {
    id: 'game-15-consonant-bubbles',
    num: 15,
    title: 'Ünsüz (Sessiz) Harf Avcısı',
    category: 'Türkçe & Okuma',
    desc: 'Ünlü harflere dokunmadan sadece ünsüz harf balonlarını yakala',
    difficulty: 'Orta',
    reportSubject: 'turkce',
    engine: 'bubble-pop',
    accent: 'bg-teal-50 text-teal-800 border-teal-200',
    bubbleRule: 'Sadece ÜNSÜZ (Sessiz) harflere dokun!',
    bubbles: [
      { label: 'B', isTarget: true },
      { label: 'A', isTarget: false },
      { label: 'L', isTarget: true },
      { label: 'O', isTarget: false },
      { label: 'K', isTarget: true },
      { label: 'E', isTarget: false },
      { label: 'Z', isTarget: true },
      { label: 'U', isTarget: false },
      { label: 'Ç', isTarget: true },
      { label: 'İ', isTarget: false },
    ],
  },
  {
    id: 'game-16-synonyms-match',
    num: 16,
    title: 'Eş Anlamlı Kelimeler Köprüsü',
    category: 'Türkçe & Okuma',
    desc: 'Yazılışı farklı anlamı aynı kelimeleri (Siyah-Kara, Okul-Mektep) eşleştir',
    difficulty: 'Orta',
    reportSubject: 'turkce',
    engine: 'memory-pairs',
    accent: 'bg-emerald-50 text-emerald-800 border-emerald-200',
    memoryPairs: [
      { id: 'syn1', a: 'Okul', b: 'Mektep' },
      { id: 'syn2', a: 'Al', b: 'Kırmızı' },
      { id: 'syn3', a: 'Ak', b: 'Beyaz' },
      { id: 'syn4', a: 'Konut', b: 'Ev' },
      { id: 'syn5', a: 'Hekim', b: 'Doktor' },
    ],
  },
  {
    id: 'game-17-antonyms-match',
    num: 17,
    title: 'Zıt Anlamlı Kelimeler Oyunu',
    category: 'Türkçe & Okuma',
    desc: 'Birbirinin tam zıttı kavramları (Gece-Gündüz, Sıcak-Soğuk) eşleştir',
    difficulty: 'Kolay',
    reportSubject: 'turkce',
    engine: 'memory-pairs',
    accent: 'bg-orange-50 text-orange-800 border-orange-200',
    memoryPairs: [
      { id: 'ant1', a: 'Gece', b: 'Gündüz' },
      { id: 'ant2', a: 'Büyük', b: 'Küçük' },
      { id: 'ant3', a: 'Sıcak', b: 'Soğuk' },
      { id: 'ant4', a: 'Uzun', b: 'Kısa' },
      { id: 'ant5', a: 'Mutlu', b: 'Üzgün' },
    ],
  },
  {
    id: 'game-18-punctuation-fix',
    num: 18,
    title: 'Noktalama İşaretleri Tamircisi',
    category: 'Türkçe & Okuma',
    desc: 'Cümle sonuna Nokta (.), Soru İşareti (?) veya Ünlem (!) yerleştir',
    difficulty: 'Orta',
    reportSubject: 'turkce',
    engine: 'timed-quiz',
    accent: 'bg-violet-50 text-violet-800 border-violet-200',
    quizItems: [
      { prompt: '“Sabah okula saat kaçta gideceksin ( )” hangi işaret gelmeli?', choices: ['.', '?', '!', ','], correct: 1 },
      { prompt: '“Eyvah, kalemim yere düştü ( )” hangi işaret gelmeli?', choices: ['.', '?', '!', ':'], correct: 2 },
      { prompt: '“Bahçede renkli çiçekler açtı ( )” hangi işaret gelmeli?', choices: ['.', '?', '!', ','], correct: 0 },
      { prompt: '“Senin en sevdiğin meyve hangisi ( )” hangi işaret gelmeli?', choices: ['.', '?', '!', ';'], correct: 1 },
    ],
  },

  // ========================
  // 3. MATEMATİK & RİTMİK (10 Oyun)
  // ========================
  {
    id: 'game-19-rhythm-2-forward',
    num: 19,
    title: 'Müzikli İkişer İleri Sayma',
    category: 'Matematik & Ritmik',
    desc: 'Notalarla birlikte 2, 4, 6... sırasını doğru dokunarak tamamla',
    difficulty: 'Kolay',
    reportSubject: 'matematik',
    engine: 'rhythmic-tap',
    accent: 'bg-sky-50 text-sky-800 border-sky-200',
    rhythmConfig: { step: 2, reverse: false, count: 8 },
  },
  {
    id: 'game-20-rhythm-5-forward',
    num: 20,
    title: 'Müzikli Beşer İleri Sayma',
    category: 'Matematik & Ritmik',
    desc: '5, 10, 15, 20... ritmini müzik eşliğinde sırayla yakala',
    difficulty: 'Kolay',
    reportSubject: 'matematik',
    engine: 'rhythmic-tap',
    accent: 'bg-emerald-50 text-emerald-800 border-emerald-200',
    rhythmConfig: { step: 5, reverse: false, count: 8 },
  },
  {
    id: 'game-21-rhythm-backward',
    num: 21,
    title: 'Geriye Doğru İkişer Roket Sayma',
    category: 'Matematik & Ritmik',
    desc: '16, 14, 12... geriye doğru ikişer ritmik sayarak roketi ateşle',
    difficulty: 'Orta',
    reportSubject: 'matematik',
    engine: 'rhythmic-tap',
    accent: 'bg-rose-50 text-rose-800 border-rose-200',
    rhythmConfig: { step: 2, reverse: true, count: 8 },
  },
  {
    id: 'game-22-addition-race',
    num: 22,
    title: 'Hızlı Toplama Şampiyonası',
    category: 'Matematik & Ritmik',
    desc: 'Toplama işlemlerinin sonucunu hızlı ve doğru işaretle',
    difficulty: 'Kolay',
    reportSubject: 'matematik',
    engine: 'timed-quiz',
    accent: 'bg-blue-50 text-blue-800 border-blue-200',
    quizItems: [
      { prompt: '6 + 5 = ?', choices: ['10', '11', '12', '9'], correct: 1 },
      { prompt: '8 + 7 = ?', choices: ['14', '15', '16', '13'], correct: 1 },
      { prompt: '9 + 4 = ?', choices: ['12', '13', '14', '15'], correct: 1 },
      { prompt: '7 + 7 = ?', choices: ['13', '14', '15', '16'], correct: 1 },
      { prompt: '11 + 6 = ?', choices: ['16', '17', '18', '15'], correct: 1 },
    ],
  },
  {
    id: 'game-23-subtraction-race',
    num: 23,
    title: 'Çıkarma İşlemi Uzay Yarışı',
    category: 'Matematik & Ritmik',
    desc: 'Geriye doğru sayarak çıkarma sorularının cevabını bul',
    difficulty: 'Orta',
    reportSubject: 'matematik',
    engine: 'timed-quiz',
    accent: 'bg-amber-50 text-amber-800 border-amber-200',
    quizItems: [
      { prompt: '14 − 5 = ?', choices: ['8', '9', '10', '7'], correct: 1 },
      { prompt: '18 − 6 = ?', choices: ['11', '12', '13', '10'], correct: 1 },
      { prompt: '15 − 8 = ?', choices: ['6', '7', '8', '9'], correct: 1 },
      { prompt: '20 − 9 = ?', choices: ['10', '11', '12', '9'], correct: 1 },
    ],
  },
  {
    id: 'game-24-multiplication-bubbles',
    num: 24,
    title: 'Çarpma Tablosu Balonları',
    category: 'Matematik & Ritmik',
    desc: '2’nin ve 3’ün katı olan doğru çarpım sonuçlarını patlat',
    difficulty: 'Orta',
    reportSubject: 'matematik',
    engine: 'bubble-pop',
    accent: 'bg-violet-50 text-violet-800 border-violet-200',
    bubbleRule: 'Sadece 3’ün KATI olan sayıları (3×1, 3×2, 3×3...) patlat!',
    bubbles: [
      { label: '6', isTarget: true },
      { label: '7', isTarget: false },
      { label: '9', isTarget: true },
      { label: '11', isTarget: false },
      { label: '12', isTarget: true },
      { label: '14', isTarget: false },
      { label: '15', isTarget: true },
      { label: '19', isTarget: false },
      { label: '18', isTarget: true },
      { label: '22', isTarget: false },
    ],
  },
  {
    id: 'game-25-division-sharing',
    num: 25,
    title: 'Eşit Paylaştırma Bölme Oyunu',
    category: 'Matematik & Ritmik',
    desc: 'Elmaları ve şekerleri arkadaşlara eşit paylaştırarak bölmeyi öğren',
    difficulty: 'Zor',
    reportSubject: 'matematik',
    engine: 'timed-quiz',
    accent: 'bg-emerald-50 text-emerald-800 border-emerald-200',
    quizItems: [
      { prompt: '12 şeker ÷ 3 arkadaş = kişi başı kaç şeker?', choices: ['3', '4', '5', '6'], correct: 1 },
      { prompt: '10 kalem ÷ 2 kutu = her kutuda kaç kalem?', choices: ['4', '5', '6', '3'], correct: 1 },
      { prompt: '15 ceviz ÷ 5 sincap = kişi başı kaç ceviz?', choices: ['2', '3', '4', '5'], correct: 1 },
      { prompt: '16 balon ÷ 4 çocuk = her çocuğa kaç balon?', choices: ['3', '4', '5', '2'], correct: 1 },
    ],
  },
  {
    id: 'game-26-scale-compare',
    num: 26,
    title: 'Büyüktür / Küçüktür Terazisi',
    category: 'Matematik & Ritmik',
    desc: 'İki sayı veya işlem arasına doğru işareti (<, >, =) yerleştir',
    difficulty: 'Orta',
    reportSubject: 'matematik',
    engine: 'scale-compare',
    accent: 'bg-cyan-50 text-cyan-800 border-cyan-200',
    scaleRounds: [
      { leftExpr: '18', leftVal: 18, rightExpr: '12', rightVal: 12 },
      { leftExpr: '4 + 5', leftVal: 9, rightExpr: '11', rightVal: 11 },
      { leftExpr: '7 + 8', leftVal: 15, rightExpr: '10 + 5', rightVal: 15 },
      { leftExpr: '20 − 4', leftVal: 16, rightExpr: '19', rightVal: 19 },
      { leftExpr: '3 × 4', leftVal: 12, rightExpr: '9 + 2', rightVal: 11 },
    ],
  },
  {
    id: 'game-27-base10-blocks',
    num: 27,
    title: 'Onluk ve Birlik Blok Kurucu',
    category: 'Matematik & Ritmik',
    desc: 'İstenen iki basamaklı sayıyı onluk çubuklar ve birlik küplerle oluştur',
    difficulty: 'Orta',
    reportSubject: 'matematik',
    engine: 'base10-builder',
    accent: 'bg-indigo-50 text-indigo-800 border-indigo-200',
  },
  {
    id: 'game-28-clock-setter',
    num: 28,
    title: 'Saat Ayarlama ve Market Kasası',
    category: 'Matematik & Ritmik',
    desc: 'İstenen tam veya buçuk saati analog saat üzerinde doğru ayarla',
    difficulty: 'Orta',
    reportSubject: 'matematik',
    engine: 'clock-setter',
    accent: 'bg-teal-50 text-teal-800 border-teal-200',
  },

  // ========================
  // 4. ZEKA & HAFIZA (10 Oyun)
  // ========================
  {
    id: 'game-29-memory-animals',
    num: 29,
    title: 'Hayvan Dostları Hafıza Oyunu',
    category: 'Zeka & Hafıza',
    desc: 'Kartları açıp sevimli hayvan çiftlerini hafızandan eşleştir',
    difficulty: 'Kolay',
    reportSubject: 'dikkat-hafiza',
    engine: 'memory-scene',
    accent: 'bg-amber-50 text-amber-800 border-amber-200',
    memoryPairs: [
      { id: 'cat', a: 'Kedi', b: 'Kedi', color: '#F59E0B', scene: 'cat' },
      { id: 'owl', a: 'Baykuş', b: 'Baykuş', color: '#1D4ED8', scene: 'owl' },
      { id: 'bunny', a: 'Tavşan', b: 'Tavşan', color: '#EC4899', scene: 'bunny' },
      { id: 'fox', a: 'Tilki', b: 'Tilki', color: '#EA580C', scene: 'fox' },
      { id: 'elephant', a: 'Fil', b: 'Fil', color: '#0284C7', scene: 'elephant' },
      { id: 'fish', a: 'Balık', b: 'Balık', color: '#0891B2', scene: 'fish' },
    ],
  },
  {
    id: 'game-30-memory-space',
    num: 30,
    title: 'Uzay & Nesneler Hafıza Kartları',
    category: 'Zeka & Hafıza',
    desc: 'Roket, robot, araba, tekne ve çiçek kartlarını en az hamlede eşleştir',
    difficulty: 'Orta',
    reportSubject: 'dikkat-hafiza',
    engine: 'memory-scene',
    accent: 'bg-blue-50 text-blue-800 border-blue-200',
    memoryPairs: [
      { id: 'rocket', a: 'Roket', b: 'Roket', color: '#2563EB', scene: 'rocket' },
      { id: 'robot', a: 'Robot', b: 'Robot', color: '#4F46E5', scene: 'robot' },
      { id: 'car', a: 'Araba', b: 'Araba', color: '#DC2626', scene: 'car' },
      { id: 'boat', a: 'Tekne', b: 'Tekne', color: '#0891B2', scene: 'boat' },
      { id: 'flower', a: 'Çiçek', b: 'Çiçek', color: '#EC4899', scene: 'flower' },
      { id: 'apple', a: 'Elma', b: 'Elma', color: '#DC2626', scene: 'apple' },
    ],
  },
  {
    id: 'game-31-memory-english',
    num: 31,
    title: 'İngilizce ↔ Türkçe Kart Eşleştirme',
    category: 'Zeka & Hafıza',
    desc: 'İngilizce kelimeleri Türkçe karşılıklarıyla eşleştir',
    difficulty: 'Orta',
    reportSubject: 'ingilizce',
    engine: 'memory-pairs',
    accent: 'bg-teal-50 text-teal-800 border-teal-200',
    memoryPairs: [
      { id: 'en1', a: 'Red', b: 'Kırmızı' },
      { id: 'en2', a: 'Blue', b: 'Mavi' },
      { id: 'en3', a: 'Cat', b: 'Kedi' },
      { id: 'en4', a: 'Apple', b: 'Elma' },
      { id: 'en5', a: 'Sun', b: 'Güneş' },
    ],
  },
  {
    id: 'game-32-memory-numbers',
    num: 32,
    title: 'Toplama ↔ Sonuç Hafıza Oyunu',
    category: 'Zeka & Hafıza',
    desc: 'İşlemleri (3+4) doğru sonuç kartlarıyla (7) eşleştir',
    difficulty: 'Orta',
    reportSubject: 'matematik',
    engine: 'memory-pairs',
    accent: 'bg-sky-50 text-sky-800 border-sky-200',
    memoryPairs: [
      { id: 'm1', a: '3 + 4', b: '7' },
      { id: 'm2', a: '5 + 5', b: '10' },
      { id: 'm3', a: '8 + 4', b: '12' },
      { id: 'm4', a: '9 − 3', b: '6' },
      { id: 'm5', a: '2 × 4', b: '8' },
    ],
  },
  {
    id: 'game-33-sudoku-shapes',
    num: 33,
    title: '3×3 Şekil Sudoku (BİLSEM)',
    category: 'Zeka & Hafıza',
    desc: 'Her satır ve sütunda daire, kare, üçgen birer kez olacak şekilde tamamla',
    difficulty: 'Zor',
    reportSubject: 'bilsem',
    engine: 'sudoku-3x3',
    accent: 'bg-violet-50 text-violet-800 border-violet-200',
  },
  {
    id: 'game-34-hanoi-towers',
    num: 34,
    title: 'Hanoi Kuleleri Zeka Oyunu',
    category: 'Zeka & Hafıza',
    desc: 'Büyük diski küçüğün üstüne koymadan renkli kuleyi sağ direğe taşı',
    difficulty: 'Zor',
    reportSubject: 'bilsem',
    engine: 'hanoi-towers',
    accent: 'bg-indigo-50 text-indigo-800 border-indigo-200',
  },
  {
    id: 'game-35-cipher-breaker',
    num: 35,
    title: 'BİLSEM Sembol Şifre Kırıcı',
    category: 'Zeka & Hafıza',
    desc: 'Şekillerin rakam karşılıklarını çöz ve gizli şifreyi oluştur',
    difficulty: 'Orta',
    reportSubject: 'bilsem',
    engine: 'cipher-break',
    accent: 'bg-rose-50 text-rose-800 border-rose-200',
  },
  {
    id: 'game-36-coin-market',
    num: 36,
    title: 'Market Kasası Para Ödeme',
    category: 'Zeka & Hafıza',
    desc: '1 TL, 5 TL ve 10 TL paralara dokunarak ürünün fiyatını tam öde',
    difficulty: 'Orta',
    reportSubject: 'matematik',
    engine: 'coin-counter',
    accent: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  },
  {
    id: 'game-37-english-listen',
    num: 37,
    title: 'İngilizce Dinle ve Yakala',
    category: 'Zeka & Hafıza',
    desc: 'İngilizce okunan kelimeyi veya sayıyı seçeneklerden bul',
    difficulty: 'Kolay',
    reportSubject: 'ingilizce',
    engine: 'timed-quiz',
    accent: 'bg-cyan-50 text-cyan-800 border-cyan-200',
    quizItems: [
      { prompt: '“Green” hangi renktir?', speak: 'Green', lang: 'en-US', choices: ['Mavi', 'Yeşil', 'Sarı', 'Kırmızı'], correct: 1 },
      { prompt: '“Elephant” hangi hayvandır?', speak: 'Elephant', lang: 'en-US', choices: ['Kedi', 'Aslan', 'Fil', 'Kuş'], correct: 2 },
      { prompt: '“Seven” kaç sayısıdır?', speak: 'Seven', lang: 'en-US', choices: ['5', '6', '7', '8'], correct: 2 },
      { prompt: '“Book” ne demektir?', speak: 'Book', lang: 'en-US', choices: ['Kalem', 'Kitap', 'Okul', 'Çanta'], correct: 1 },
    ],
  },
  {
    id: 'game-38-even-bubbles',
    num: 38,
    title: 'Çift Sayı Balon Avcısı',
    category: 'Zeka & Hafıza',
    desc: 'Tek sayılara dokunmadan yalnızca ÇİFT sayı balonlarını patlat',
    difficulty: 'Kolay',
    reportSubject: 'matematik',
    engine: 'bubble-pop',
    accent: 'bg-amber-50 text-amber-800 border-amber-200',
    bubbleRule: 'Sadece ÇİFT sayıları (0, 2, 4, 6, 8 ile bitenleri) patlat!',
    bubbles: [
      { label: '2', isTarget: true },
      { label: '5', isTarget: false },
      { label: '8', isTarget: true },
      { label: '9', isTarget: false },
      { label: '12', isTarget: true },
      { label: '15', isTarget: false },
      { label: '16', isTarget: true },
      { label: '19', isTarget: false },
      { label: '20', isTarget: true },
      { label: '23', isTarget: false },
    ],
  },

  // ========================
  // 5. SANAT, MÜZİK & KEŞİF (12 Oyun)
  // ========================
  {
    id: 'game-39-maze-classic',
    num: 39,
    title: 'Akıllı Yıldız Labirenti',
    category: 'Sanat, Müzik & Keşif',
    desc: 'Duvarlara çarpmadan yön tuşlarıyla çıkış yıldızına ulaş',
    difficulty: 'Kolay',
    reportSubject: 'oyunlar',
    engine: 'maze-runner',
    accent: 'bg-blue-50 text-blue-800 border-blue-200',
    mazeGoalLabel: 'Yıldız Çıkışı',
    mazeGrid: [
      [0, 0, 1, 0, 0, 0],
      [1, 0, 1, 0, 1, 0],
      [0, 0, 0, 0, 1, 0],
      [0, 1, 1, 0, 1, 0],
      [0, 0, 0, 1, 0, 0],
      [1, 1, 0, 0, 0, 2],
    ],
  },
  {
    id: 'game-40-maze-space',
    num: 40,
    title: 'Uzay Roketi Galaksi Labirenti',
    category: 'Sanat, Müzik & Keşif',
    desc: 'Asteroit duvarlarını aşarak uzay istasyonuna iniş yap',
    difficulty: 'Orta',
    reportSubject: 'bilim',
    engine: 'maze-runner',
    accent: 'bg-indigo-50 text-indigo-800 border-indigo-200',
    mazeGoalLabel: 'Uzay Üssü',
    mazeGrid: [
      [0, 1, 0, 0, 0, 0],
      [0, 1, 0, 1, 1, 0],
      [0, 0, 0, 1, 0, 0],
      [1, 1, 0, 1, 0, 1],
      [0, 0, 0, 0, 0, 1],
      [0, 1, 1, 1, 0, 2],
    ],
  },
  {
    id: 'game-41-maze-treasure',
    num: 41,
    title: 'Orman Hazine Yolu Labirenti',
    category: 'Sanat, Müzik & Keşif',
    desc: 'Zorlu patikalardan doğru rotayı planlayarak ödüle ulaş',
    difficulty: 'Zor',
    reportSubject: 'bilsem',
    engine: 'maze-runner',
    accent: 'bg-emerald-50 text-emerald-800 border-emerald-200',
    mazeGoalLabel: 'Hazine Sandığı',
    mazeGrid: [
      [0, 0, 0, 1, 0, 0],
      [1, 1, 0, 1, 0, 1],
      [0, 0, 0, 0, 0, 1],
      [0, 1, 1, 1, 0, 0],
      [0, 0, 0, 1, 1, 0],
      [1, 1, 0, 0, 0, 2],
    ],
  },
  {
    id: 'game-42-letter-tracing',
    num: 42,
    title: 'El Yazısı Harf Çizim Tahtası',
    category: 'Sanat, Müzik & Keşif',
    desc: 'Alfabenin harflerinin üzerinden parmağınla veya fareyle çiz',
    difficulty: 'Kolay',
    reportSubject: 'turkce',
    engine: 'canvas-draw',
    accent: 'bg-rose-50 text-rose-800 border-rose-200',
    canvasMode: 'letters',
  },
  {
    id: 'game-43-number-tracing',
    num: 43,
    title: 'Rakam Yazma Atölyesi (0–9)',
    category: 'Sanat, Müzik & Keşif',
    desc: 'Rakamları renkli kalemlerle üzerinden giderek güzel yazmayı öğren',
    difficulty: 'Kolay',
    reportSubject: 'matematik',
    engine: 'canvas-draw',
    accent: 'bg-sky-50 text-sky-800 border-sky-200',
    canvasMode: 'numbers',
  },
  {
    id: 'game-44-free-painting',
    num: 44,
    title: 'Serbest Resim ve Hayal Tuvali',
    category: 'Sanat, Müzik & Keşif',
    desc: 'Renkli fırçalarla hayalindeki resmi çiz ve portfolyona kaydet',
    difficulty: 'Kolay',
    reportSubject: 'oyunlar',
    engine: 'canvas-draw',
    accent: 'bg-amber-50 text-amber-800 border-amber-200',
    canvasMode: 'free',
  },
  {
    id: 'game-45-pixel-art',
    num: 45,
    title: '8×8 Piksel Mozaik Boyama',
    category: 'Sanat, Müzik & Keşif',
    desc: 'Karelere dokunarak renkli piksel resim ve şekiller tasarla',
    difficulty: 'Kolay',
    reportSubject: 'oyunlar',
    engine: 'pixel-painter',
    accent: 'bg-pink-50 text-pink-800 border-pink-200',
  },
  {
    id: 'game-46-color-mix',
    num: 46,
    title: 'Ana & Ara Renk Karıştırma Labı',
    category: 'Sanat, Müzik & Keşif',
    desc: 'Sarı + Mavi ne olur? Doğru karışım rengini bularak puan topla',
    difficulty: 'Kolay',
    reportSubject: 'okul-oncesi',
    engine: 'color-lab-challenge',
    accent: 'bg-orange-50 text-orange-800 border-orange-200',
  },
  {
    id: 'game-47-piano-xylo',
    num: 47,
    title: 'Do-Re-Mi Renkli Ksilofon Piyano',
    category: 'Sanat, Müzik & Keşif',
    desc: '8 renkli tuşa basarak müzik çal ve kulaktan melodi tekrarla',
    difficulty: 'Kolay',
    reportSubject: 'oyunlar',
    engine: 'piano-play',
    accent: 'bg-violet-50 text-violet-800 border-violet-200',
  },
  {
    id: 'game-48-shape-recognizer',
    num: 48,
    title: 'Animasyonlu Şekilleri Tanı ve Yakala',
    category: 'Sanat, Müzik & Keşif',
    desc: 'Zıplayan ve dönen geometrik şekilleri özelliklerine göre yakala',
    difficulty: 'Kolay',
    reportSubject: 'okul-oncesi',
    engine: 'shape-catch',
    accent: 'bg-cyan-50 text-cyan-800 border-cyan-200',
  },
  {
    id: 'game-49-recycling-sort',
    num: 49,
    title: 'Geri Dönüşüm ve Doğa Koruyucusu',
    category: 'Sanat, Müzik & Keşif',
    desc: 'Atıkları doğru geri dönüşüm veya organik doğa kutusuna ayır',
    difficulty: 'Orta',
    reportSubject: 'bilim',
    engine: 'sorting-game',
    accent: 'bg-emerald-50 text-emerald-800 border-emerald-200',
    sortConfig: {
      leftBin: 'Geri Dönüşüm ♻️',
      rightBin: 'Organik / Doğa 🌱',
      items: [
        { label: 'Boş Cam Şişe', bin: 'left' },
        { label: 'Eski Defter Kâğıdı', bin: 'left' },
        { label: 'Muz Kabuğu', bin: 'right' },
        { label: 'Plastik Su Şişesi', bin: 'left' },
        { label: 'Elma Çekirdeği & Kabuğu', bin: 'right' },
        { label: 'Karton Kutu', bin: 'left' },
      ],
    },
  },
  {
    id: 'game-50-values-good-deeds',
    num: 50,
    title: 'Değerler Eğitimi: Güzel Ahlak Seçimi',
    category: 'Sanat, Müzik & Keşif',
    desc: 'Yardımseverlik, hayvan sevgisi, büyüklere saygı ve dürüstlük davranışını seç',
    difficulty: 'Kolay',
    reportSubject: 'islami',
    engine: 'sorting-game',
    accent: 'bg-teal-50 text-teal-800 border-teal-200',
    sortConfig: {
      leftBin: 'Güzel Davranış 🌟',
      rightBin: 'Uzak Durulmalı ⚠️',
      items: [
        { label: 'Yaşlıya otobüste yer vermek', bin: 'left' },
        { label: 'Yalan söylemek', bin: 'right' },
        { label: 'Sokaktaki kediye su koymak', bin: 'left' },
        { label: 'Küçük kardeşe sevgiyle yardım etmek', bin: 'left' },
        { label: 'Suyu ve ekmeği israf etmek', bin: 'right' },
        { label: 'Düşen arkadaşın kalemini toplamak', bin: 'left' },
      ],
    },
  },
];
