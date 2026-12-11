export type AgeGroupId = '3-4' | '5-6' | '6-7' | 'ileri';

export type DifficultyLevel = 'Kolay' | 'Orta' | 'Zor';

export type CategoryId =
  | 'okuma-turkce'
  | 'heceleme-sesli'
  | 'okuma-parcalari'
  | 'matematik'
  | 'bilsem'
  | 'okul-oncesi'
  | 'birinci-sinif'
  | 'bilim-kesif'
  | 'ingilizce'
  | 'islami-egitim'
  | 'egitici-oyunlar'
  | 'hikayeler-masallar'
  | 'gelisim-raporlari'
  | 'ebeveyn-paneli';

export type ReportSubjectKey =
  | 'turkce'
  | 'heceleme'
  | 'matematik'
  | 'okul-oncesi'
  | 'birinci-sinif'
  | 'bilsem'
  | 'dikkat-hafiza'
  | 'bilim'
  | 'ingilizce'
  | 'islami'
  | 'oyunlar';

export type ShapeKind =
  | 'circle'
  | 'square'
  | 'triangle'
  | 'star'
  | 'diamond'
  | 'hexagon'
  | 'heart'
  | 'pentagon'
  | 'moon'
  | 'sun';

export interface ShapeGlyph {
  shape: ShapeKind;
  color: string;
  size?: 'sm' | 'md' | 'lg';
  rotation?: number;
  count?: number;
  hollow?: boolean;
  innerDot?: boolean;
  label?: string;
}

export interface CubeCoord {
  x: number;
  y: number;
  z: number;
  color?: string;
}

export type SceneObjectKind =
  | 'rocket'
  | 'butterfly'
  | 'owl'
  | 'cat'
  | 'fox'
  | 'bunny'
  | 'elephant'
  | 'fish'
  | 'tree'
  | 'house'
  | 'apple'
  | 'umbrella'
  | 'car'
  | 'boat'
  | 'flower'
  | 'robot';

export type VisualSpec =
  | {
      type: 'matrix';
      gridSize: 2 | 3;
      cells: (ShapeGlyph | null)[];
    }
  | {
      type: 'analogy';
      a: ShapeGlyph;
      b: ShapeGlyph;
      c: ShapeGlyph;
    }
  | {
      type: 'sequence';
      items: (ShapeGlyph | { text: string; color?: string })[];
    }
  | {
      type: 'shadow';
      object: SceneObjectKind;
      objectColor: string;
    }
  | {
      type: 'cubes';
      cubes: CubeCoord[];
    }
  | {
      type: 'cipher';
      pairs: { glyph: ShapeGlyph; code: string }[];
      target: ShapeGlyph[];
    }
  | {
      type: 'odd-one-out';
      items: ShapeGlyph[];
    }
  | {
      type: 'math-counters';
      leftCount: number;
      rightCount: number;
      operator: '+' | '-';
      itemKind: 'apple' | 'star' | 'ball' | 'block';
    }
  | {
      type: 'clock';
      hour: number;
      minute: number;
    }
  | {
      type: 'number-line';
      max: number;
      start: number;
      jump: number;
    }
  | {
      type: 'scene-card';
      object: SceneObjectKind;
      objectColor: string;
      caption?: string;
      secondaryObject?: SceneObjectKind;
      secondaryScale?: number;
      badgeText?: string;
    }
  | {
      type: 'color-mix';
      colorA: string;
      nameA: string;
      colorB: string;
      nameB: string;
      resultColor?: string;
    }
  | {
      type: 'word-cards';
      promptWord: string;
      highlightSyllables?: string[];
      accentColor?: string;
    };

export type OptionVisual =
  | { kind: 'glyph'; glyph: ShapeGlyph }
  | { kind: 'shadow-choice'; object: SceneObjectKind; flip?: boolean; rotated?: number; wrongPart?: boolean }
  | { kind: 'color-swatch'; hex: string; label: string }
  | { kind: 'text'; text: string };

export interface QuestionItem {
  id: string;
  title: string;
  questionText: string;
  spokenText: string;
  speechLang?: string;
  isPastExamStyle?: boolean;
  difficulty: DifficultyLevel;
  ageGroups?: AgeGroupId[];
  reportSubject: ReportSubjectKey;
  visual: VisualSpec;
  options: {
    id: string;
    label: string;
    visual?: OptionVisual;
  }[];
  correctIndex: number;
  solutionSummary: string;
  solutionSteps: string[];
}

export type SandboxMode =
  | 'none'
  | 'counting-garden'
  | 'math-abacus'
  | 'color-lab'
  | 'syllable-lab'
  | 'animal-sounds'
  | 'clock-lab';

export interface LessonModule {
  id: string;
  category: CategoryId;
  reportSubject: ReportSubjectKey;
  title: string;
  subtitle: string;
  subjectTag: string;
  accentColor: 'blue' | 'emerald' | 'amber' | 'rose' | 'indigo' | 'cyan';
  iconName: string;
  ageGroups: AgeGroupId[];
  sandbox?: SandboxMode;
  questions: QuestionItem[];
}

export interface ReadingPassage {
  id: string;
  title: string;
  category:
    | 'İlk Okuma Metinleri'
    | 'Kısa ve Basit Cümleler'
    | 'Günlük Yaşam Hikâyeleri'
    | 'Aile ve Arkadaşlık'
    | 'Okul ve Öğretmen'
    | 'Hayvanlar ve Doğa'
    | 'Bilim ve Keşif'
    | 'Yardımlaşma ve Güzel Davranışlar'
    | 'Değerler Eğitimi'
    | 'Eğitici Masallar'
    | 'Orta Seviyeli Okuma'
    | 'İleri Seviyeli Okuma';
  level: DifficultyLevel;
  ageGroup: AgeGroupId;
  isStory?: boolean;
  paragraphs: string[];
  comprehension: {
    question: string;
    options: string[];
    correctIndex: number;
    explanation: string;
  }[];
}

export interface ChildProfile {
  id: string;
  name: string;
  ageGroup: AgeGroupId;
  gradeLabel: string;
  avatarColor: string;
  avatarSrc?: string;
  dailyGoalMinutes: number;
  dailyScreenLimitMinutes: number;
}

export interface ActivityLogEntry {
  id: string;
  profileId: string;
  timestamp: string; // ISO string
  dateKey: string; // YYYY-MM-DD
  subject: ReportSubjectKey;
  moduleId: string;
  moduleTitle: string;
  itemId: string;
  difficulty: DifficultyLevel;
  isCorrect: boolean;
  durationSec: number;
  kind: 'question' | 'game' | 'syllable' | 'writing';
}

export interface ReadingSessionLog {
  id: string;
  profileId: string;
  timestamp: string;
  dateKey: string;
  passageId: string;
  passageTitle: string;
  totalWords: number;
  correctWords: number;
  missedWords: string[];
  wrongWords: string[];
  durationSec: number;
  wpm: number;
  accuracyPct: number;
  comprehensionPct: number;
  usedColoredSyllables: boolean;
  usedAudio: boolean;
}

export type SyllablePaletteId = 'classic' | 'pastel' | 'contrast';
export type FontStyleId = 'modern' | 'reading-aid' | 'classic';

export interface ParentSettings {
  coloredSyllables: boolean;
  syllablePalette: SyllablePaletteId;
  syllableScale: number; // 1.2 to 1.65
  fontScale: number; // 0.9 to 1.25
  fontStyle: FontStyleId;
  highContrast: boolean;
  animationSpeedMs: number; // 180 to 500
  animationsEnabled: boolean;
  speechRate: number; // 0.65 (çok yavaş), 0.8 (yavaş), 0.95 (normal), 1.15 (hızlı)
  autoRead: boolean;
  soundEffects: boolean;
  tvMode: boolean;
  allowExternalLinks: boolean;
}

export interface LastVisitedItem {
  section: CategoryId;
  moduleId?: string;
  label: string;
  updatedAt: string;
}

export interface OkulumStore {
  profiles: ChildProfile[];
  activeProfileId: string;
  settings: ParentSettings;
  activityLogs: ActivityLogEntry[];
  readingLogs: ReadingSessionLog[];
  badges: string[];
  lastVisited?: LastVisitedItem;
}
