import React, { useState } from 'react';
import { CheckInEntity, WeeklyTaskEntity } from '../types';
import { DualChart } from '../components/DualChart';
import { calculateCorrelation, formatWeekLabel } from '../services/storageService';
import { getScoreColor } from '../components/ScoreRing';
import {
  BarChart3,
  Table,
  TrendingUp,
  Smartphone,
  CheckCircle2,
  HelpCircle,
} from 'lucide-react';

interface StatsScreenProps {
  checkIns: CheckInEntity[];
  weeklyTasks: WeeklyTaskEntity[];
}

export const StatsScreen: React.FC<StatsScreenProps> = ({
  checkIns,
  weeklyTasks,
}) => {
  const [activeTab, setActiveTab] = useState<'chart' | 'table'>('chart');

  const avgScore =
    checkIns.length > 0
      ? Math.round(checkIns.reduce((sum, c) => sum + c.score, 0) / checkIns.length)
      : 0;

  const avgScreen =
    checkIns.length > 0
      ? (checkIns.reduce((sum, c) => sum + c.screenHours, 0) / checkIns.length).toFixed(1)
      : '0.0';

  const bestScore =
    checkIns.length > 0 ? Math.min(...checkIns.map((c) => c.score)) : null;

  const totalTasks = weeklyTasks.length;
  const completedTasks = weeklyTasks.filter((t) => t.isCompleted).length;
  const taskRate = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

  const correlation = calculateCorrelation(checkIns);

  const getCorrelationAnalysis = (corr: number | null) => {
    if (corr === null) {
      return {
        label: 'Veri Birikimi Bekleniyor',
        desc: 'Pearson korelasyonu için en az 5 haftalık ölçüm kaydı gereklidir.',
        badgeColor: 'text-slate-500 bg-slate-100 dark:bg-slate-800',
      };
    }
    if (corr > 0.4) {
      return {
        label: `+${corr.toFixed(2)} (Pozitif İlişki)`,
        desc: 'Telefon başında geçirilen süre arttıkça yalnızlık hissinin yükselme eğiliminde olduğu görülüyor.',
        badgeColor: 'text-orange-700 bg-orange-100 dark:bg-orange-950 dark:text-orange-300',
      };
    }
    if (corr < -0.4) {
      return {
        label: `${corr.toFixed(2)} (Ters İlişki)`,
        desc: 'Ekran kullanımınla yalnızlık hissin arasında ters orantılı bir ilişki izleniyor.',
        badgeColor: 'text-teal-700 bg-teal-100 dark:bg-teal-950 dark:text-teal-300',
      };
    }
    return {
      label: `${corr.toFixed(2)} (Nötr / Bağımsız)`,
      desc: 'Ekran süren ile yalnızlık düzeyin arasında doğrudan belirgin bir doğrusal bağlantı bulunmuyor.',
      badgeColor: 'text-emerald-700 bg-emerald-100 dark:bg-emerald-950 dark:text-emerald-300',
    };
  };

  const corrAnalysis = getCorrelationAnalysis(correlation);

  return (
    <div className="space-y-6 pb-24 animate-in fade-in duration-200">
      {/* Header */}
      <div className="flex items-center gap-3 pt-2">
        <div className="w-10 h-10 rounded-2xl bg-emerald-100 dark:bg-emerald-950 flex items-center justify-center text-emerald-600 dark:text-emerald-400">
          <BarChart3 className="w-5 h-5" />
        </div>
        <div>
          <h1 className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-slate-100">
            İstatistik Tabloları
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Sosyal refah, yalnızlık ve ekran kullanımının haftalık dökümü
          </p>
        </div>
      </div>

      {/* 2x2 Metric Grid */}
      <div className="grid grid-cols-2 gap-3">
        <div className="bg-white dark:bg-slate-900 p-4 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-xs space-y-1">
          <span className="text-[11px] font-semibold text-slate-500">Ortalama Skor</span>
          <div className="text-xl font-extrabold text-slate-900 dark:text-slate-100">
            {checkIns.length > 0 ? `${avgScore} / 100` : '—'}
          </div>
          <span className="text-[10px] text-slate-400">Genel yalnızlık puanı</span>
        </div>

        <div className="bg-white dark:bg-slate-900 p-4 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-xs space-y-1">
          <span className="text-[11px] font-semibold text-slate-500">Ort. Ekran Süresi</span>
          <div className="text-xl font-extrabold text-indigo-600 dark:text-indigo-400">
            {checkIns.length > 0 ? `${avgScreen} sa` : '—'}
          </div>
          <span className="text-[10px] text-slate-400">Günlük telefon ortalaması</span>
        </div>

        <div className="bg-white dark:bg-slate-900 p-4 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-xs space-y-1">
          <span className="text-[11px] font-semibold text-slate-500">En İyi (Düşük) Skor</span>
          <div className="text-xl font-extrabold text-emerald-600 dark:text-emerald-400">
            {bestScore !== null ? `${bestScore} Puan` : '—'}
          </div>
          <span className="text-[10px] text-slate-400">En yüksek sosyal doyum</span>
        </div>

        <div className="bg-white dark:bg-slate-900 p-4 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-xs space-y-1">
          <span className="text-[11px] font-semibold text-slate-500">Görev Başarısı</span>
          <div className="text-xl font-extrabold text-teal-600 dark:text-teal-400">
            %{taskRate}
          </div>
          <span className="text-[10px] text-slate-400">{completedTasks} / {totalTasks} görev</span>
        </div>
      </div>

      {/* Pearson Correlation Card */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl p-5 border border-slate-200 dark:border-slate-800 shadow-xs space-y-2">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-xs font-extrabold text-slate-800 dark:text-slate-200">
            <TrendingUp className="w-4 h-4 text-emerald-600" />
            <span>Ekran Süresi - Yalnızlık Korelasyonu</span>
          </div>
          <span className={`text-[10px] font-bold px-2 py-0.5 rounded-md ${corrAnalysis.badgeColor}`}>
            {corrAnalysis.label}
          </span>
        </div>
        <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
          {corrAnalysis.desc}
        </p>
      </div>

      {/* Chart vs Table Tabs */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl p-5 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
        <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
          <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100">
            Haftalık Karşılaştırma
          </h2>
          <div className="flex gap-1 bg-slate-100 dark:bg-slate-800 p-1 rounded-xl">
            <button
              type="button"
              onClick={() => setActiveTab('chart')}
              className={`text-xs font-bold px-3 py-1 rounded-lg flex items-center gap-1.5 transition-all ${
                activeTab === 'chart'
                  ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-slate-100 shadow-xs'
                  : 'text-slate-500 hover:text-slate-700'
              }`}
            >
              <BarChart3 className="w-3.5 h-3.5" />
              Grafik
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('table')}
              className={`text-xs font-bold px-3 py-1 rounded-lg flex items-center gap-1.5 transition-all ${
                activeTab === 'table'
                  ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-slate-100 shadow-xs'
                  : 'text-slate-500 hover:text-slate-700'
              }`}
            >
              <Table className="w-3.5 h-3.5" />
              Tablo
            </button>
          </div>
        </div>

        {activeTab === 'chart' ? (
          <DualChart checkIns={checkIns} />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-400 font-semibold">
                  <th className="pb-2">Hafta</th>
                  <th className="pb-2">Skor</th>
                  <th className="pb-2">Düzey</th>
                  <th className="pb-2 text-right">Ekran (sa)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60">
                {checkIns.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30">
                    <td className="py-2.5 font-bold text-slate-700 dark:text-slate-300">
                      {formatWeekLabel(item.weekString)}
                    </td>
                    <td className="py-2.5">
                      <span
                        className="font-extrabold"
                        style={{ color: getScoreColor(item.score) }}
                      >
                        {item.score}
                      </span>
                    </td>
                    <td className="py-2.5 text-slate-600 dark:text-slate-400">
                      {item.levelLabel}
                    </td>
                    <td className="py-2.5 text-right font-semibold text-indigo-600 dark:text-indigo-400">
                      {item.screenHours} sa
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
