import {
  ActivityLogEntry,
  AgeGroupId,
  ChildProfile,
  DifficultyLevel,
  OkulumStore,
  ParentSettings,
  ReadingSessionLog,
  ReportSubjectKey,
} from '../types/education';

const STORE_KEY = 'okulum_platform_store_v2';

export const SUBJECT_LABELS: Record<ReportSubjectKey, string> = {
  turkce: 'Türkçe ve Okuma-Yazma',
  heceleme: 'Heceleme ve Sesli Okuma',
  matematik: 'Matematik',
  'okul-oncesi': 'Okul Öncesi Eğitim',
  'birinci-sinif': 'İlkokul 1. Sınıf',
  bilsem: 'BİLSEM Zihinsel Gelişim',
  'dikkat-hafiza': 'Dikkat ve Hafıza',
  bilim: 'Bilim ve Keşif',
  ingilizce: 'İngilizce',
  islami: 'İslami Eğitim ve Ahlak',
  oyunlar: 'Eğitici Oyunlar',
};

export function getLocalDateKey(date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export const DEFAULT_SETTINGS: ParentSettings = {
  coloredSyllables: true,
  syllablePalette: 'classic',
  syllableScale: 1.35,
  fontScale: 1,
  fontStyle: 'modern',
  highContrast: false,
  animationSpeedMs: 240,
  animationsEnabled: true,
  speechRate: 0.95,
  autoRead: true,
  soundEffects: true,
  tvMode: false,
  allowExternalLinks: false,
};

export const DEFAULT_PROFILE: ChildProfile = {
  id: 'child-1',
  name: 'Öğrenci 1',
  ageGroup: '6-7',
  gradeLabel: 'İlkokul 1. Sınıf',
  avatarColor: '#2563EB',
  dailyGoalMinutes: 20,
  dailyScreenLimitMinutes: 45,
};

export function createInitialStore(): OkulumStore {
  return {
    profiles: [DEFAULT_PROFILE],
    activeProfileId: DEFAULT_PROFILE.id,
    settings: DEFAULT_SETTINGS,
    activityLogs: [],
    readingLogs: [],
    badges: [],
  };
}

export function loadOkulumStore(): OkulumStore {
  try {
    const raw = localStorage.getItem(STORE_KEY);
    if (!raw) return createInitialStore();
    const parsed = JSON.parse(raw) as Partial<OkulumStore>;
    return {
      profiles: parsed.profiles && parsed.profiles.length > 0 ? parsed.profiles : [DEFAULT_PROFILE],
      activeProfileId: parsed.activeProfileId || DEFAULT_PROFILE.id,
      settings: { ...DEFAULT_SETTINGS, ...(parsed.settings || {}) },
      activityLogs: Array.isArray(parsed.activityLogs) ? parsed.activityLogs : [],
      readingLogs: Array.isArray(parsed.readingLogs) ? parsed.readingLogs : [],
      badges: Array.isArray(parsed.badges) ? parsed.badges : [],
      lastVisited: parsed.lastVisited,
    };
  } catch {
    return createInitialStore();
  }
}

export function saveOkulumStore(store: OkulumStore): void {
  try {
    localStorage.setItem(STORE_KEY, JSON.stringify(store));
  } catch {
    // Ignore storage quota issues
  }
}

export interface PeriodSummary {
  totalActivities: number;
  correctCount: number;
  wrongCount: number;
  accuracyPct: number;
  totalDurationSec: number;
  gamesPlayed: number;
  readingsCompleted: number;
  totalWordsRead: number;
  avgWpm: number;
  avgReadingAccuracy: number;
  avgComprehension: number;
  starsEarned: number;
  subjectStats: {
    subject: ReportSubjectKey;
    label: string;
    total: number;
    correct: number;
    accuracyPct: number;
    durationSec: number;
  }[];
  strongAreas: string[];
  weakAreas: string[];
  dailySeries: { dateKey: string; label: string; count: number; accuracyPct: number }[];
}

export function filterLogsByDays(
  activityLogs: ActivityLogEntry[],
  readingLogs: ReadingSessionLog[],
  profileId: string,
  daysBackStart: number,
  daysBackEnd = 0,
  specificDateKey?: string
) {
  const now = new Date();
  const startMs = new Date(now.getFullYear(), now.getMonth(), now.getDate() - daysBackStart).getTime();
  const endMs =
    new Date(now.getFullYear(), now.getMonth(), now.getDate() - daysBackEnd).getTime() +
    24 * 60 * 60 * 1000 -
    1;

  const acts = activityLogs.filter((l) => {
    if (l.profileId !== profileId) return false;
    if (specificDateKey) return l.dateKey === specificDateKey;
    const t = new Date(l.timestamp).getTime();
    return t >= startMs && t <= endMs;
  });

  const reads = readingLogs.filter((r) => {
    if (r.profileId !== profileId) return false;
    if (specificDateKey) return r.dateKey === specificDateKey;
    const t = new Date(r.timestamp).getTime();
    return t >= startMs && t <= endMs;
  });

  return { acts, reads };
}

export function buildPeriodSummary(
  acts: ActivityLogEntry[],
  reads: ReadingSessionLog[]
): PeriodSummary {
  const totalActivities = acts.length + reads.length;
  const correctCount = acts.filter((a) => a.isCorrect).length;
  const wrongCount = acts.filter((a) => !a.isCorrect).length;
  const accuracyPct = acts.length > 0 ? Math.round((correctCount / acts.length) * 100) : 0;

  const actSec = acts.reduce((sum, a) => sum + (a.durationSec || 0), 0);
  const readSec = reads.reduce((sum, r) => sum + (r.durationSec || 0), 0);
  const totalDurationSec = actSec + readSec;

  const gamesPlayed = acts.filter((a) => a.kind === 'game').length;
  const readingsCompleted = reads.length;
  const totalWordsRead = reads.reduce((sum, r) => sum + r.totalWords, 0);
  const avgWpm =
    reads.length > 0
      ? Math.round(reads.reduce((sum, r) => sum + r.wpm, 0) / reads.length)
      : 0;
  const avgReadingAccuracy =
    reads.length > 0
      ? Math.round(reads.reduce((sum, r) => sum + r.accuracyPct, 0) / reads.length)
      : 0;
  const avgComprehension =
    reads.length > 0
      ? Math.round(reads.reduce((sum, r) => sum + r.comprehensionPct, 0) / reads.length)
      : 0;

  const starsEarned = correctCount * 10 + reads.length * 15;

  const bySubject = new Map<ReportSubjectKey, { total: number; correct: number; durationSec: number }>();
  for (const a of acts) {
    const cur = bySubject.get(a.subject) || { total: 0, correct: 0, durationSec: 0 };
    cur.total += 1;
    if (a.isCorrect) cur.correct += 1;
    cur.durationSec += a.durationSec || 0;
    bySubject.set(a.subject, cur);
  }
  for (const r of reads) {
    const cur = bySubject.get('turkce') || { total: 0, correct: 0, durationSec: 0 };
    cur.total += 1;
    if (r.comprehensionPct >= 60) cur.correct += 1;
    cur.durationSec += r.durationSec || 0;
    bySubject.set('turkce', cur);
  }

  const subjectStats = (Object.keys(SUBJECT_LABELS) as ReportSubjectKey[]).map((subject) => {
    const data = bySubject.get(subject) || { total: 0, correct: 0, durationSec: 0 };
    return {
      subject,
      label: SUBJECT_LABELS[subject],
      total: data.total,
      correct: data.correct,
      accuracyPct: data.total > 0 ? Math.round((data.correct / data.total) * 100) : 0,
      durationSec: data.durationSec,
    };
  });

  const activeSubjects = subjectStats.filter((s) => s.total > 0);
  const strongAreas = activeSubjects
    .filter((s) => s.accuracyPct >= 75)
    .map((s) => s.label);
  const weakAreas = activeSubjects
    .filter((s) => s.accuracyPct < 70)
    .map((s) => s.label);

  // Build last 7 days series for visual bar charts
  const dailySeries: { dateKey: string; label: string; count: number; accuracyPct: number }[] = [];
  for (let i = 6; i >= 0; i--) {
    const dt = new Date();
    dt.setDate(dt.getDate() - i);
    const key = getLocalDateKey(dt);
    const dayActs = acts.filter((a) => a.dateKey === key);
    const dayReads = reads.filter((r) => r.dateKey === key);
    const count = dayActs.length + dayReads.length;
    const dayCorrect = dayActs.filter((a) => a.isCorrect).length;
    dailySeries.push({
      dateKey: key,
      label: `${dt.getDate()}.${dt.getMonth() + 1}`,
      count,
      accuracyPct: dayActs.length > 0 ? Math.round((dayCorrect / dayActs.length) * 100) : 0,
    });
  }

  return {
    totalActivities,
    correctCount,
    wrongCount,
    accuracyPct,
    totalDurationSec,
    gamesPlayed,
    readingsCompleted,
    totalWordsRead,
    avgWpm,
    avgReadingAccuracy,
    avgComprehension,
    starsEarned,
    subjectStats,
    strongAreas,
    weakAreas,
    dailySeries,
  };
}

export function recommendDifficultyFromLogs(
  acts: ActivityLogEntry[],
  ageGroup: AgeGroupId
): { recommended: DifficultyLevel; reason: string } {
  if (acts.length < 3) {
    const defaultDiff: DifficultyLevel =
      ageGroup === '3-4' ? 'Kolay' : ageGroup === 'ileri' ? 'Orta' : 'Kolay';
    return {
      recommended: defaultDiff,
      reason: 'Henüz yeterli etkinlik verisi yok; yaş grubuna uygun başlangıç seviyesi öneriliyor.',
    };
  }
  const recent = acts.slice(-10);
  const acc = Math.round((recent.filter((a) => a.isCorrect).length / recent.length) * 100);
  if (acc >= 85) {
    return {
      recommended: 'Zor',
      reason: `Son ${recent.length} etkinlikte %${acc} başarı elde edildi; bir üst zorluk seviyesine geçilebilir.`,
    };
  }
  if (acc >= 60) {
    return {
      recommended: 'Orta',
      reason: `Son ${recent.length} etkinlikte %${acc} başarı ile dengeli ilerleme görülüyor.`,
    };
  }
  return {
    recommended: 'Kolay',
    reason: `Son ${recent.length} etkinlikte %${acc} başarı var; temel pekiştirme için Kolay seviye öneriliyor.`,
  };
}

export function buildOfflinePedagogicalAdvice(summary: PeriodSummary): string[] {
  if (summary.totalActivities < 3) {
    return [
      'Gerçek veriye dayalı değerlendirme için çocuğunuzun en az 3 etkinlik veya okuma çalışması tamamlaması gerekmektedir.',
    ];
  }
  const notes: string[] = [];
  if (summary.strongAreas.length > 0) {
    notes.push(`Güçlü olduğu alanlar: ${summary.strongAreas.join(', ')}. Bu alanlarda orta/zor seviye etkinliklerle devam edilebilir.`);
  }
  if (summary.weakAreas.length > 0) {
    notes.push(`Tekrar önerilen alanlar: ${summary.weakAreas.join(', ')}. Kısa ve sesli anlatımlı tekrarlar faydalı olacaktır.`);
  }
  if (summary.readingsCompleted > 0) {
    if (summary.avgWpm >= 45 && summary.avgComprehension < 70) {
      notes.push(`Okuma hızı iyi (${summary.avgWpm} kelime/dk), ancak okuduğunu anlama (%${summary.avgComprehension}) çalışmalarının yavaş okuma ile desteklenmesi önerilir.`);
    } else {
      notes.push(`Okuma çalışmalarında ortalama ${summary.avgWpm} kelime/dk hız ve %${summary.avgReadingAccuracy} doğruluk ölçüldü.`);
    }
  }
  if (notes.length === 0) {
    notes.push(`Toplam ${summary.totalActivities} etkinlikte %${summary.accuracyPct} başarı oranı elde edildi.`);
  }
  return notes;
}
