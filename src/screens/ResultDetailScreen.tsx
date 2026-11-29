import React from 'react';
import { CheckInEntity, WeeklyTaskEntity } from '../types';
import { ScoreRing, getScoreColor } from '../components/ScoreRing';
import { LonelinessScaleBar } from '../components/LonelinessScaleBar';
import { WeeklyTaskCard } from '../components/WeeklyTaskCard';
import {
  ArrowLeft,
  Sparkles,
  Smartphone,
  Quote,
  Calendar,
  CheckCircle2,
  HeartHandshake,
} from 'lucide-react';

interface ResultDetailScreenProps {
  checkIn: CheckInEntity | null;
  weeklyTasks: WeeklyTaskEntity[];
  onBack: () => void;
  onNavigateToWeeklyPlan: () => void;
  onToggleWeeklyTask: (id: number, isCompleted: boolean) => void;
  onSaveWeeklyTaskReflection: (id: number, reflection: string) => void;
}

export const ResultDetailScreen: React.FC<ResultDetailScreenProps> = ({
  checkIn,
  weeklyTasks,
  onBack,
  onNavigateToWeeklyPlan,
  onToggleWeeklyTask,
  onSaveWeeklyTaskReflection,
}) => {
  if (!checkIn) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center p-6 text-center space-y-4">
        <p className="text-sm text-slate-500">Henüz bir değerlendirme kaydı bulunmuyor.</p>
        <button
          type="button"
          onClick={onBack}
          className="px-5 py-2.5 rounded-xl bg-emerald-600 text-white font-bold text-xs"
        >
          Ana Sayfaya Dön
        </button>
      </div>
    );
  }

  const scoreColor = getScoreColor(checkIn.score);

  return (
    <div className="space-y-6 pb-24 animate-in fade-in duration-200">
      {/* Top Bar */}
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onBack}
          className="w-10 h-10 rounded-2xl flex items-center justify-center bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-100"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div>
          <h2 className="text-base font-extrabold text-slate-900 dark:text-slate-100">
            Sosyal Denge Değerlendirme Sonucun
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {checkIn.weekString} Raporu
          </p>
        </div>
      </div>

      {/* Score & Gauge Card */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col items-center text-center space-y-4">
        <ScoreRing score={checkIn.score} size={150} strokeWidth={12} />

        <div className="space-y-1">
          <span
            className="inline-block text-xs font-extrabold px-3 py-1 rounded-full border"
            style={{
              color: scoreColor,
              backgroundColor: `${scoreColor}15`,
              borderColor: `${scoreColor}40`,
            }}
          >
            {checkIn.levelLabel}
          </span>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            0 = En yüksek sosyal doyum | 100 = Yoğun izolasyon
          </p>
        </div>

        <div className="w-full pt-2">
          <LonelinessScaleBar score={checkIn.score} />
        </div>
      </div>

      {/* AI Empathetic Analysis Card */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 shadow-sm space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-emerald-600 dark:text-emerald-400">
            <Sparkles className="w-5 h-5" />
            <h3 className="text-sm font-bold">Durum Analizi</h3>
          </div>
          {checkIn.analysisSource && (
            <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700">
              {checkIn.analysisSource === 'gemini' ? 'Gemini AI' : 'Yerel Akıllı Analiz'}
            </span>
          )}
        </div>
        <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
          {checkIn.aiSummary}
        </p>

        {/* Screen Time Impact */}
        <div className="mt-3 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs">
          <div className="flex items-center gap-2 text-slate-500">
            <Smartphone className="w-4 h-4 text-indigo-500" />
            <span>Kayıtlı Ekran Süresi:</span>
          </div>
          <span className="font-extrabold text-indigo-600 dark:text-indigo-400">
            {checkIn.screenHours} saat / gün
          </span>
        </div>
      </div>

      {/* Compassionate Support Guidance for Severe Loneliness */}
      {checkIn.score >= 76 && (
        <div className="bg-rose-50/80 dark:bg-rose-950/30 rounded-3xl p-5 border border-rose-200/80 dark:border-rose-900/50 space-y-2">
          <div className="flex items-center gap-2 text-rose-700 dark:text-rose-300">
            <HeartHandshake className="w-5 h-5 shrink-0" />
            <h3 className="text-xs sm:text-sm font-extrabold">Bu Duyguyu Tek Başına Taşımak Zorunda Değilsin</h3>
          </div>
          <p className="text-xs text-rose-800/90 dark:text-rose-200/90 leading-relaxed">
            Sonuçların bu dönemde yoğun bir yalnızlık hissettiğini gösteriyor. Güvendiğin bir yakınınla, okul rehberlik servisiyle (PDR) veya bir psikolojik danışmanla konuşmak önemli bir destek sağlar. Acil durumlarda <strong>112 Acil</strong> veya sosyal destek için <strong>Alo 183</strong> hatlarına ulaşabilirsin.
          </p>
        </div>
      )}

      {/* Motivation Quote */}
      <div className="relative overflow-hidden rounded-3xl p-5 bg-gradient-to-br from-emerald-50 via-teal-50 to-emerald-100/50 dark:from-emerald-950/30 dark:via-slate-900 dark:to-emerald-950/10 border border-emerald-200/80 dark:border-emerald-900/40">
        <Quote className="absolute right-3 top-3 w-10 h-10 text-emerald-600/10 dark:text-emerald-400/10 pointer-events-none" />
        <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-400 block mb-1">
          Haftanın İlhamı
        </span>
        <p className="text-xs sm:text-sm font-medium italic text-slate-800 dark:text-slate-200 mb-1">
          "{checkIn.motivationQuote}"
        </p>
        {checkIn.motivationAuthor && (
          <p className="text-xs font-bold text-emerald-700 dark:text-emerald-400 text-right">
            — {checkIn.motivationAuthor}
          </p>
        )}
      </div>

      {/* 7-Day Program Shortcut */}
      {weeklyTasks.length > 0 && (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-extrabold text-slate-900 dark:text-slate-100 flex items-center gap-2">
              <Calendar className="w-4 h-4 text-emerald-600" />
              Hazırlanan 7 Günlük Sosyal Program
            </h3>
            <button
              type="button"
              onClick={onNavigateToWeeklyPlan}
              className="text-xs font-bold text-emerald-600 dark:text-emerald-400 hover:underline"
            >
              Tümünü Aç
            </button>
          </div>

          <div className="space-y-3">
            {weeklyTasks.slice(0, 3).map((task) => (
              <WeeklyTaskCard
                key={task.id}
                task={task}
                onToggle={onToggleWeeklyTask}
                onSaveReflection={onSaveWeeklyTaskReflection}
              />
            ))}
          </div>
        </div>
      )}

      {/* Action Button */}
      <div className="pt-2">
        <button
          type="button"
          onClick={onNavigateToWeeklyPlan}
          className="w-full py-3.5 px-4 rounded-2xl font-bold text-sm bg-emerald-600 hover:bg-emerald-700 text-white shadow-md shadow-emerald-600/20 transition-all flex items-center justify-center gap-2"
        >
          Haftalık Programıma Başla
        </button>
      </div>
    </div>
  );
};
