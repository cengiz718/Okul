import React, { useMemo, useState } from 'react';
import {
  BookOpen,
  Calendar,
  Home,
  Printer,
  Sparkles,
  Target,
  TrendingUp,
} from 'lucide-react';
import { ChildProfile, OkulumStore } from '../types/education';
import {
  buildOfflinePedagogicalAdvice,
  buildPeriodSummary,
  filterLogsByDays,
  getLocalDateKey,
} from '../utils/progressStore';

interface DevelopmentReportsViewProps {
  store: OkulumStore;
  activeProfile: ChildProfile;
  onOpenParentGoals: () => void;
  onBack: () => void;
}

type ReportTab = 'gunluk' | 'haftalik' | 'aylik' | 'donemlik' | 'okuma';

function formatDuration(seconds: number): string {
  if (seconds < 60) return `${seconds} sn`;
  const mins = Math.floor(seconds / 60);
  const rem = seconds % 60;
  return rem > 0 ? `${mins} dk ${rem} sn` : `${mins} dk`;
}

const BAR_COLORS = [
  'bg-sky-500',
  'bg-cyan-500',
  'bg-amber-400',
  'bg-emerald-500',
  'bg-teal-500',
  'bg-pink-500',
  'bg-blue-600',
];

export const DevelopmentReportsView: React.FC<DevelopmentReportsViewProps> = ({
  store,
  activeProfile,
  onOpenParentGoals,
  onBack,
}) => {
  const [tab, setTab] = useState<ReportTab>('haftalik');
  const [selectedDate, setSelectedDate] = useState<string>(getLocalDateKey());
  const [aiAnalysis, setAiAnalysis] = useState<string | null>(null);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);

  const currentData = useMemo(() => {
    if (tab === 'gunluk') {
      return filterLogsByDays(store.activityLogs, store.readingLogs, activeProfile.id, 0, 0, selectedDate);
    }
    if (tab === 'haftalik') {
      return filterLogsByDays(store.activityLogs, store.readingLogs, activeProfile.id, 6, 0);
    }
    if (tab === 'aylik') {
      return filterLogsByDays(store.activityLogs, store.readingLogs, activeProfile.id, 29, 0);
    }
    return filterLogsByDays(store.activityLogs, store.readingLogs, activeProfile.id, 179, 0);
  }, [store.activityLogs, store.readingLogs, activeProfile.id, tab, selectedDate]);

  const previousData = useMemo(() => {
    if (tab === 'haftalik') {
      return filterLogsByDays(store.activityLogs, store.readingLogs, activeProfile.id, 13, 7);
    }
    if (tab === 'aylik') {
      return filterLogsByDays(store.activityLogs, store.readingLogs, activeProfile.id, 59, 30);
    }
    return { acts: [], reads: [] };
  }, [store.activityLogs, store.readingLogs, activeProfile.id, tab]);

  const summary = useMemo(
    () => buildPeriodSummary(currentData.acts, currentData.reads),
    [currentData]
  );

  const prevSummary = useMemo(
    () => buildPeriodSummary(previousData.acts, previousData.reads),
    [previousData]
  );

  const offlineNotes = useMemo(() => buildOfflinePedagogicalAdvice(summary), [summary]);

  const profileReadings = useMemo(
    () => store.readingLogs.filter((r) => r.profileId === activeProfile.id).slice().reverse(),
    [store.readingLogs, activeProfile.id]
  );

  // Real Donut Breakdown (Türkçe/Heceleme, Matematik, BİLSEM/Dikkat, Diğer)
  const donutSegments = useMemo(() => {
    const findStat = (keys: string[]) => {
      const items = summary.subjectStats.filter((s) => keys.includes(s.subject) && s.total > 0);
      const total = items.reduce((a, b) => a + b.total, 0);
      const correct = items.reduce((a, b) => a + b.correct, 0);
      return { total, pct: total > 0 ? Math.round((correct / total) * 100) : 0 };
    };
    const tr = findStat(['turkce', 'heceleme']);
    const mat = findStat(['matematik']);
    const bil = findStat(['bilsem', 'dikkat-hafiza']);
    const other = findStat(['okul-oncesi', 'birinci-sinif', 'bilim', 'ingilizce', 'islami', 'oyunlar']);
    const rows = [
      { label: 'Türkçe & Heceleme', color: '#0EA5E9', ...tr },
      { label: 'Matematik', color: '#F59E0B', ...mat },
      { label: 'BİLSEM & Dikkat', color: '#8B5CF6', ...bil },
      { label: 'Diğer Dersler', color: '#10B981', ...other },
    ];
    const grandTotal = rows.reduce((s, r) => s + r.total, 0);
    return { rows, grandTotal };
  }, [summary.subjectStats]);

  const handleRequestAIAnalysis = async () => {
    if (summary.totalActivities < 3) {
      setAiError('Yapay zekâ değerlendirmesi için en az 3 gerçek etkinlik tamamlanmalıdır.');
      return;
    }
    setAiLoading(true);
    setAiError(null);
    try {
      const res = await fetch('/api/tutor', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mode: 'analyze',
          ageGroup: activeProfile.ageGroup,
          statsSummary: {
            totalAttempts: summary.totalActivities,
            accuracyPct: summary.accuracyPct,
            avgWpm: summary.avgWpm,
            weakAreas: summary.weakAreas,
            strongAreas: summary.strongAreas,
          },
        }),
      });
      const data = (await res.json()) as { answer?: string; error?: string };
      if (!res.ok || !data.answer) {
        setAiError(data.error || 'Çevrimdışı analiz gösteriliyor.');
      } else {
        setAiAnalysis(data.answer);
      }
    } catch {
      setAiError('Bağlantı yok; aşağıdaki yerel veri analizi günceldir.');
    } finally {
      setAiLoading(false);
    }
  };

  const maxDailyCount = Math.max(1, ...summary.dailySeries.map((d) => d.count));

  return (
    <div className="space-y-6 pb-20 md:pb-8 animate-pop-in print-container">
      {/* Glossy Blue Header matching Center Reference Screen */}
      <div className="rounded-3xl overflow-hidden border-2 border-white shadow-lg bg-white">
        <div className="kid-header-bar px-4 sm:px-6 py-3.5 text-white flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onBack}
              className="no-print tv-focusable w-11 h-11 rounded-full bg-white text-sky-700 flex items-center justify-center shadow-sm hover:bg-sky-50 shrink-0"
              aria-label="Ana Menü"
            >
              <Home className="w-5 h-5" />
            </button>
            <div>
              <h1 className="font-display text-xl sm:text-2xl font-extrabold">
                Gelişim Raporları ve Başarı Takibi
              </h1>
              <p className="text-xs text-sky-100 font-medium">
                Öğrenci: <strong>{activeProfile.name}</strong> · {activeProfile.gradeLabel} · %100 Gerçek Veriler
              </p>
            </div>
          </div>

          <div className="no-print flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => window.print()}
              className="tv-focusable inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-rose-500 text-white border-2 border-white text-xs sm:text-sm font-extrabold hover:bg-rose-600 min-h-[42px]"
            >
              <Printer className="w-4 h-4" />
              <span>PDF İndir</span>
            </button>
            <button
              type="button"
              onClick={onOpenParentGoals}
              className="tv-focusable inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-500 text-white border-2 border-white text-xs sm:text-sm font-extrabold hover:bg-emerald-600 min-h-[42px]"
            >
              <Target className="w-4 h-4" />
              <span>Hedef Belirle</span>
            </button>
          </div>
        </div>

        {/* 5 Clean Tabs */}
        <div className="no-print px-4 sm:px-6 py-3 bg-sky-50/70 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-1.5">
            {[
              { id: 'gunluk' as const, label: 'Günlük' },
              { id: 'haftalik' as const, label: 'Haftalık' },
              { id: 'aylik' as const, label: 'Aylık' },
              { id: 'donemlik' as const, label: 'Dönemlik' },
              { id: 'okuma' as const, label: 'Okuma Gelişimi' },
            ].map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id)}
                className={`tv-focusable px-4 py-2 rounded-xl text-xs sm:text-sm font-extrabold transition-colors min-h-[40px] ${
                  tab === t.id
                    ? 'bg-sky-600 text-white shadow-sm'
                    : 'bg-white text-slate-700 border border-sky-200 hover:bg-sky-100'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          {tab === 'gunluk' && (
            <label className="inline-flex items-center gap-2 text-xs font-bold text-slate-700">
              <Calendar className="w-4 h-4 text-sky-600" />
              <span>Tarih:</span>
              <input
                type="date"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                className="px-3 py-1.5 rounded-xl border border-sky-200 bg-white text-xs font-mono"
              />
            </label>
          )}
        </div>
      </div>

      {/* Reading Fluency Dedicated View */}
      {tab === 'okuma' ? (
        <div className="space-y-5">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div className="aero-panel rounded-2xl p-4">
              <div className="text-xs text-slate-500 font-semibold">Tamamlanan Okuma</div>
              <div className="mt-1 font-mono text-2xl font-extrabold text-slate-900 tabular-nums">
                {profileReadings.length}
              </div>
            </div>
            <div className="aero-panel rounded-2xl p-4">
              <div className="text-xs text-slate-500 font-semibold">Ort. Okuma Hızı</div>
              <div className="mt-1 font-mono text-2xl font-extrabold text-sky-700 tabular-nums">
                {profileReadings.length > 0
                  ? `${Math.round(profileReadings.reduce((s, r) => s + r.wpm, 0) / profileReadings.length)} klm/dk`
                  : 'Veri yok'}
              </div>
            </div>
            <div className="aero-panel rounded-2xl p-4">
              <div className="text-xs text-slate-500 font-semibold">Ort. Doğruluk</div>
              <div className="mt-1 font-mono text-2xl font-extrabold text-emerald-700 tabular-nums">
                {profileReadings.length > 0
                  ? `%${Math.round(profileReadings.reduce((s, r) => s + r.accuracyPct, 0) / profileReadings.length)}`
                  : 'Veri yok'}
              </div>
            </div>
            <div className="aero-panel rounded-2xl p-4">
              <div className="text-xs text-slate-500 font-semibold">Ort. Anlama Başarısı</div>
              <div className="mt-1 font-mono text-2xl font-extrabold text-amber-700 tabular-nums">
                {profileReadings.length > 0
                  ? `%${Math.round(profileReadings.reduce((s, r) => s + r.comprehensionPct, 0) / profileReadings.length)}`
                  : 'Veri yok'}
              </div>
            </div>
          </div>

          <div className="aero-panel rounded-3xl p-5 sm:p-6 space-y-4">
            <h2 className="font-display text-lg font-extrabold text-slate-900 flex items-center gap-2">
              <BookOpen className="w-5 h-5 text-sky-600" />
              <span>Kayıtlı Okuma Oturumları (Gerçek Kayıtlar)</span>
            </h2>

            {profileReadings.length === 0 ? (
              <p className="text-sm text-slate-600 py-6 text-center">
                Henüz kayıtlı okuma oturumu bulunmuyor. Okuma Atölyesi üzerinden “Zamanlı Okuma Başlat” ile ilk ölçümü yapabilirsiniz.
              </p>
            ) : (
              <div className="space-y-3">
                {profileReadings.map((r) => (
                  <div
                    key={r.id}
                    className="p-4 rounded-2xl bg-sky-50/60 border border-sky-200 flex flex-wrap items-center justify-between gap-3"
                  >
                    <div>
                      <div className="font-display font-bold text-base text-slate-900">
                        {r.passageTitle}
                      </div>
                      <div className="text-xs text-slate-500">
                        {new Date(r.timestamp).toLocaleString('tr-TR')} · Süre: {r.durationSec} sn ·{' '}
                        {r.usedColoredSyllables ? 'Renkli Heceleme Açık' : 'Normal Metin'}
                      </div>
                      {r.missedWords.length > 0 && (
                        <div className="mt-1 text-xs text-rose-700 font-semibold">
                          Zorlanılan kelimeler: {r.missedWords.join(', ')}
                        </div>
                      )}
                    </div>
                    <div className="flex items-center gap-4 text-xs sm:text-sm font-mono font-bold tabular-nums">
                      <span className="text-sky-700">{r.wpm} klm/dk</span>
                      <span className="text-emerald-700">Doğruluk %{r.accuracyPct}</span>
                      <span className="text-amber-700">Anlama %{r.comprehensionPct}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      ) : (
        <>
          {/* 4 KPI Strip */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="aero-panel rounded-2xl p-4">
              <div className="text-xs font-semibold text-slate-500">Çalışma Süresi</div>
              <div className="mt-1 font-mono text-2xl font-extrabold text-sky-700 tabular-nums">
                {formatDuration(summary.totalDurationSec)}
              </div>
              <div className="mt-1 text-xs text-slate-600 tabular-nums">
                {summary.gamesPlayed} Oyun · {summary.readingsCompleted} Okuma
              </div>
            </div>

            <div className="aero-panel rounded-2xl p-4">
              <div className="text-xs font-semibold text-slate-500">Başarı Oranı</div>
              <div className="mt-1 font-mono text-2xl font-extrabold text-emerald-700 tabular-nums">
                {summary.totalActivities > 0 ? `%${summary.accuracyPct}` : 'Veri yok'}
              </div>
              <div className="mt-1 text-xs text-slate-600 tabular-nums">
                {summary.correctCount} Doğru · {summary.wrongCount} Yanlış
                {tab !== 'gunluk' && prevSummary.totalActivities > 0
                  ? ` · Önceki %${prevSummary.accuracyPct}`
                  : ''}
              </div>
            </div>

            <div className="aero-panel rounded-2xl p-4">
              <div className="text-xs font-semibold text-slate-500">Okunan Kelime</div>
              <div className="mt-1 font-mono text-2xl font-extrabold text-slate-900 tabular-nums">
                {summary.totalWordsRead}
              </div>
              <div className="mt-1 text-xs text-slate-600 tabular-nums">
                Tamamlanan etkinlik: {summary.totalActivities}
              </div>
            </div>

            <div className="aero-panel rounded-2xl p-4">
              <div className="text-xs font-semibold text-slate-500">Kazanılan Yıldız</div>
              <div className="mt-1 font-mono text-2xl font-extrabold text-amber-600 tabular-nums">
                {summary.starsEarned} ★
              </div>
              <div className="mt-1 text-xs text-slate-600 tabular-nums">
                Ort. Okuma: {summary.avgWpm > 0 ? `${summary.avgWpm} klm/dk` : '—'}
              </div>
            </div>
          </div>

          {summary.totalActivities === 0 ? (
            <div className="aero-panel rounded-3xl p-8 text-center space-y-2">
              <TrendingUp className="w-10 h-10 text-sky-400 mx-auto" />
              <h2 className="font-display text-lg font-extrabold text-slate-900">
                Seçilen dönem için henüz kayıtlı veri bulunmuyor
              </h2>
              <p className="text-sm text-slate-600 max-w-lg mx-auto">
                Minik Ceylan asla sahte grafik veya örnek veri göstermez. Çocuğunuz ders, okuma veya oyun tamamladıkça tüm grafikler ve analizler gerçek kayıtlardan oluşturulacaktır.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              {/* Weekly Bar Chart + SVG Donut Chart matching Center Reference */}
              <div className="lg:col-span-6 space-y-5">
                <div className="aero-panel rounded-3xl p-5 sm:p-6 space-y-4">
                  <h2 className="font-display text-lg font-extrabold text-slate-900">
                    Son 7 Günlük Başarı & Etkinlik Grafiği
                  </h2>
                  <div className="flex items-end justify-between gap-2 h-40 pt-4">
                    {summary.dailySeries.map((day, idx) => {
                      const heightPct = Math.round((day.count / maxDailyCount) * 100);
                      return (
                        <div key={day.dateKey} className="flex-1 flex flex-col items-center gap-1.5 h-full justify-end">
                          <span className="text-[11px] font-mono font-bold text-slate-700 tabular-nums">
                            {day.count}
                          </span>
                          <div className="w-full max-w-[34px] bg-sky-50 rounded-t-xl h-28 flex items-end overflow-hidden border border-sky-100">
                            <div
                              className={`w-full rounded-t-xl transition-all duration-300 ${BAR_COLORS[idx % BAR_COLORS.length]}`}
                              style={{ height: `${day.count > 0 ? Math.max(12, heightPct) : 0}%` }}
                            />
                          </div>
                          <span className="text-[11px] font-mono text-slate-600">{day.label}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* SVG Donut Chart (Ders Bazında Başarı) */}
                <div className="aero-panel rounded-3xl p-5 sm:p-6 space-y-4">
                  <h2 className="font-display text-lg font-extrabold text-slate-900">
                    Ders Bazında Dağılım ve Başarı
                  </h2>
                  <div className="flex flex-wrap items-center justify-center sm:justify-start gap-6">
                    <svg width="132" height="132" viewBox="0 0 120 120" className="shrink-0">
                      <circle cx="60" cy="60" r="44" fill="none" stroke="#E2E8F0" strokeWidth="18" />
                      {(() => {
                        const circ = 2 * Math.PI * 44;
                        let offset = 0;
                        return donutSegments.rows.map((seg) => {
                          const share = donutSegments.grandTotal > 0 ? seg.total / donutSegments.grandTotal : 0;
                          const dash = share * circ;
                          const el = (
                            <circle
                              key={seg.label}
                              cx="60"
                              cy="60"
                              r="44"
                              fill="none"
                              stroke={seg.color}
                              strokeWidth="18"
                              strokeDasharray={`${dash} ${circ - dash}`}
                              strokeDashoffset={-offset}
                              transform="rotate(-90 60 60)"
                            />
                          );
                          offset += dash;
                          return el;
                        });
                      })()}
                      <text x="60" y="57" textAnchor="middle" className="fill-slate-900 font-mono font-bold text-[15px]">
                        %{summary.accuracyPct}
                      </text>
                      <text x="60" y="72" textAnchor="middle" className="fill-slate-500 text-[9px] font-bold">
                        Genel Başarı
                      </text>
                    </svg>

                    <div className="space-y-2 flex-1 min-w-[180px]">
                      {donutSegments.rows.map((r) => (
                        <div key={r.label} className="flex items-center justify-between text-xs sm:text-sm font-bold">
                          <span className="flex items-center gap-2 text-slate-800">
                            <span className="w-3 h-3 rounded-full shrink-0" style={{ backgroundColor: r.color }} />
                            <span>{r.label}</span>
                          </span>
                          <span className="font-mono text-slate-700 tabular-nums">
                            {r.total > 0 ? `%${r.pct}` : '—'}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              {/* All 11 Subject Breakdown Bars + Pedagogical Advice */}
              <div className="lg:col-span-6 space-y-5">
                <div className="aero-panel rounded-3xl p-5 sm:p-6 space-y-3.5">
                  <h2 className="font-display text-lg font-extrabold text-slate-900">
                    Tüm Ders ve Alan Performansı
                  </h2>
                  <div className="space-y-2.5">
                    {summary.subjectStats.map((s) => (
                      <div key={s.subject} className="space-y-1">
                        <div className="flex items-center justify-between text-xs sm:text-sm font-semibold">
                          <span className="text-slate-800">{s.label}</span>
                          <span className="font-mono text-slate-600 tabular-nums">
                            {s.total > 0 ? `%${s.accuracyPct} (${s.correct}/${s.total})` : 'Veri yok'}
                          </span>
                        </div>
                        <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
                          <div
                            className={`h-full transition-all duration-300 ${
                              s.accuracyPct >= 75
                                ? 'bg-emerald-500'
                                : s.accuracyPct >= 50
                                ? 'bg-amber-500'
                                : 'bg-rose-500'
                            }`}
                            style={{ width: `${s.total > 0 ? s.accuracyPct : 0}%` }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="aero-panel rounded-3xl p-5 sm:p-6 space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <h2 className="font-display text-lg font-extrabold text-slate-900 flex items-center gap-2">
                      <Sparkles className="w-5 h-5 text-amber-500" />
                      <span>Güçlü & Geliştirilecek Alanlar</span>
                    </h2>
                    <button
                      type="button"
                      onClick={handleRequestAIAnalysis}
                      disabled={aiLoading}
                      className="no-print tv-focusable px-3 py-1.5 rounded-xl bg-sky-50 text-sky-800 border border-sky-200 text-xs font-bold hover:bg-sky-100 disabled:opacity-50"
                    >
                      {aiLoading ? 'Analiz Ediliyor...' : 'YZ Önerisi Al'}
                    </button>
                  </div>

                  <ul className="space-y-2 text-sm text-slate-700">
                    {offlineNotes.map((note, idx) => (
                      <li key={idx} className="p-3 rounded-xl bg-sky-50/70 border border-sky-200 leading-relaxed">
                        {note}
                      </li>
                    ))}
                  </ul>

                  {aiError && <p className="text-xs font-semibold text-amber-700">{aiError}</p>}
                  {aiAnalysis && (
                    <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-sm text-emerald-950 whitespace-pre-line leading-relaxed">
                      {aiAnalysis}
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
};
