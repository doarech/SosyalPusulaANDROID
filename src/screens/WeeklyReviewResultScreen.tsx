import React from 'react';
import { WeeklyReviewEntity } from '../types';
import {
  CheckCircle2,
  Sparkles,
  Target,
  ArrowRight,
  Home,
  HeartHandshake,
} from 'lucide-react';

interface WeeklyReviewResultScreenProps {
  review: WeeklyReviewEntity | null;
  onViewNewPlan: () => void;
  onGoHome: () => void;
}

export const WeeklyReviewResultScreen: React.FC<WeeklyReviewResultScreenProps> = ({
  review,
  onViewNewPlan,
  onGoHome,
}) => {
  if (!review) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center p-6 text-center space-y-4">
        <p className="text-sm text-slate-500">Değerlendirme sonucu bulunamadı.</p>
        <button
          type="button"
          onClick={onGoHome}
          className="px-5 py-2.5 rounded-xl bg-emerald-600 text-white font-bold text-xs"
        >
          Ana Sayfaya Dön
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-24 animate-in fade-in duration-200">
      {/* Hero Header */}
      <div className="text-center space-y-3 pt-4">
        <div className="w-16 h-16 rounded-full bg-emerald-100 dark:bg-emerald-950 flex items-center justify-center text-emerald-600 dark:text-emerald-400 mx-auto shadow-sm">
          <CheckCircle2 className="w-8 h-8 stroke-[2.5]" />
        </div>
        <h1 className="text-lg sm:text-xl font-extrabold text-slate-900 dark:text-slate-100">
          Haftalık Değerlendirme Tamamlandı!
        </h1>
        <p className="text-xs text-slate-500 dark:text-slate-400 max-w-sm mx-auto leading-relaxed">
          Geri bildirimlerin doğrultusunda yeni haftanın 7 günlük programı şefkatle kişiselleştirildi.
        </p>
      </div>

      {/* AI Review Summary Card */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 shadow-sm space-y-3">
        <div className="flex items-center gap-2 text-emerald-600 dark:text-emerald-400">
          <Sparkles className="w-5 h-5" />
          <h2 className="text-sm font-bold">Yapay Zeka Değerlendirme Özeti</h2>
        </div>
        <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
          {review.aiReviewSummary}
        </p>
      </div>

      {/* Selected Next Goal */}
      <div className="p-5 rounded-3xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800 space-y-2">
        <div className="flex items-center gap-2 text-slate-600 dark:text-slate-300">
          <Target className="w-4 h-4 text-emerald-600" />
          <span className="text-xs font-bold uppercase tracking-wider">
            Gelecek Hafta Öncelikli Hedefin
          </span>
        </div>
        <p className="text-sm font-extrabold text-slate-900 dark:text-slate-100 pl-6">
          {review.nextWeekGoal}
        </p>
      </div>

      {/* Action Buttons */}
      <div className="space-y-3 pt-2">
        <button
          type="button"
          onClick={onViewNewPlan}
          className="w-full py-3.5 px-4 rounded-2xl font-bold text-sm bg-emerald-600 hover:bg-emerald-700 text-white shadow-md shadow-emerald-600/20 flex items-center justify-center gap-2 transition-all"
        >
          Yeni 7 Günlük Programı Gör
          <ArrowRight className="w-4 h-4" />
        </button>

        <button
          type="button"
          onClick={onGoHome}
          className="w-full py-3 px-4 rounded-2xl font-bold text-sm bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 flex items-center justify-center gap-2 transition-all border border-slate-200 dark:border-slate-700"
        >
          <Home className="w-4 h-4" />
          Ana Sayfaya Dön
        </button>
      </div>
    </div>
  );
};
