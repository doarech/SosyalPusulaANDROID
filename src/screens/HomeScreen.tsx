import React, { useState, useEffect } from 'react';
import {
  CheckInEntity,
  WeeklyPlanEntity,
  WeeklyTaskEntity,
} from '../types';
import { ScoreRing, getScoreColor } from '../components/ScoreRing';
import { LonelinessScaleBar } from '../components/LonelinessScaleBar';
import { WeeklyTaskCard } from '../components/WeeklyTaskCard';
import {
  Settings,
  Sparkles,
  Quote,
  ArrowRight,
  Calendar,
  CheckCircle2,
  TrendingUp,
  Sun,
  Moon,
  Coffee,
  Check,
} from 'lucide-react';
import {
  getCurrentPlanDayNumber,
  getPlanDayShortLabel,
  getPlanDayFullLabel,
  getPlanDateRangeLabel,
} from '../services/storageService';

interface HomeScreenProps {
  latestCheckIn: CheckInEntity | null;
  activePlan: WeeklyPlanEntity | null;
  weeklyTasks: WeeklyTaskEntity[];
  showMotivationCard: boolean;
  selectedLogoId: number;
  isDarkMode: boolean;
  onToggleDarkMode: () => void;
  onStartCheckIn: () => void;
  onViewResult: () => void;
  onOpenSettings: () => void;
  onNavigateToWeeklyPlan: () => void;
  onToggleWeeklyTask: (id: number, isCompleted: boolean) => void;
  onSaveWeeklyTaskReflection: (id: number, reflection: string) => void;
}

export const HomeScreen: React.FC<HomeScreenProps> = ({
  latestCheckIn,
  activePlan,
  weeklyTasks,
  showMotivationCard,
  selectedLogoId,
  isDarkMode,
  onToggleDarkMode,
  onStartCheckIn,
  onViewResult,
  onOpenSettings,
  onNavigateToWeeklyPlan,
  onToggleWeeklyTask,
  onSaveWeeklyTaskReflection,
}) => {
  const currentDayNum = getCurrentPlanDayNumber(activePlan?.startDate);
  const [selectedDay, setSelectedDay] = useState<number>(currentDayNum);

  useEffect(() => {
    setSelectedDay(getCurrentPlanDayNumber(activePlan?.startDate));
  }, [activePlan?.id, activePlan?.startDate]);

  const completedCount = weeklyTasks.filter((t) => t.isCompleted).length;
  const totalCount = weeklyTasks.length;
  const completionPercentage = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

  const selectedDayTasks = weeklyTasks.filter((t) => t.dayNumber === selectedDay);

  const getLogoSrc = () => {
    switch (selectedLogoId) {
      case 2:
        return '/ic_concept_2.png';
      case 3:
        return '/ic_concept_3.png';
      case 1:
      default:
        return isDarkMode ? '/ic_app_logo_dark.jpeg' : '/ic_concept_1.png';
    }
  };

  return (
    <div className="space-y-6 pb-24 animate-in fade-in duration-300">
      {/* Top Header */}
      <header className="flex items-center justify-between pt-2">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl overflow-hidden shadow-sm border border-slate-200 dark:border-slate-800 shrink-0">
            <img
              src={getLogoSrc()}
              alt="Sosyal Pusula Logo"
              className={`w-full h-full object-cover ${selectedLogoId === 1 ? 'scale-[1.18]' : ''}`}
            />
          </div>
          <div>
            <h1 className="text-xl font-extrabold text-slate-900 dark:text-slate-100 tracking-tight">
              Sosyal Pusula
            </h1>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Yapay Zeka Destekli Sosyal Denge
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {/* Quick Dark/Light Theme Toggle */}
          <button
            type="button"
            onClick={onToggleDarkMode}
            className="w-10 h-10 rounded-2xl flex items-center justify-center bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:text-amber-500 dark:hover:text-amber-400 hover:border-amber-300 dark:hover:border-amber-800 transition-colors shadow-xs"
            aria-label="Temayı Değiştir"
            title={isDarkMode ? 'Açık Temaya Geç' : 'Koyu Temaya Geç'}
          >
            {isDarkMode ? <Sun className="w-5 h-5 text-amber-400" /> : <Moon className="w-5 h-5 text-indigo-600" />}
          </button>

          <button
            type="button"
            onClick={onOpenSettings}
            className="w-10 h-10 rounded-2xl flex items-center justify-center bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:text-emerald-600 hover:border-emerald-300 transition-colors shadow-xs"
            aria-label="Ayarlar"
            title="Ayarlar"
          >
            <Settings className="w-5 h-5" />
          </button>
        </div>
      </header>

      {/* Motivation Card */}
      {showMotivationCard && latestCheckIn && (
        <div className="relative overflow-hidden rounded-3xl p-5 bg-gradient-to-br from-emerald-50 via-teal-50 to-emerald-100/50 dark:from-emerald-950/30 dark:via-slate-900 dark:to-emerald-950/10 border border-emerald-200/80 dark:border-emerald-900/40 shadow-xs">
          <Quote className="absolute right-4 top-4 w-12 h-12 text-emerald-600/10 dark:text-emerald-400/10 pointer-events-none" />
          <div className="flex items-center gap-2 mb-2 text-emerald-700 dark:text-emerald-400">
            <Sparkles className="w-4 h-4" />
            <span className="text-xs font-bold uppercase tracking-wider">Günün İlhamı</span>
          </div>
          <p className="text-sm font-medium italic text-slate-800 dark:text-slate-200 leading-relaxed mb-2">
            "{latestCheckIn.motivationQuote}"
          </p>
          {latestCheckIn.motivationAuthor && (
            <p className="text-xs font-bold text-emerald-700 dark:text-emerald-400 text-right">
              — {latestCheckIn.motivationAuthor}
            </p>
          )}
        </div>
      )}

      {/* Main Loneliness Score & Evaluation Card */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 shadow-sm space-y-5">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-base font-extrabold text-slate-900 dark:text-slate-100">
              Yalnızlık & Sosyal Denge
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {latestCheckIn ? `Son değerlendirme: ${latestCheckIn.weekString}` : 'Henüz değerlendirme yapılmadı'}
            </p>
          </div>
          {latestCheckIn && (
            <span
              className="text-xs font-bold px-3 py-1 rounded-full border"
              style={{
                color: getScoreColor(latestCheckIn.score),
                backgroundColor: `${getScoreColor(latestCheckIn.score)}15`,
                borderColor: `${getScoreColor(latestCheckIn.score)}40`,
              }}
            >
              {latestCheckIn.levelLabel}
            </span>
          )}
        </div>

        {latestCheckIn ? (
          <div className="flex flex-col sm:flex-row items-center gap-6 py-2">
            <ScoreRing score={latestCheckIn.score} size={130} strokeWidth={10} />
            <div className="flex-1 space-y-3 text-center sm:text-left">
              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                {latestCheckIn.aiSummary}
              </p>
              <div className="text-xs text-slate-500 dark:text-slate-400 flex items-center justify-center sm:justify-start gap-4">
                <span>Ekran: <strong className="text-indigo-600 dark:text-indigo-400">{latestCheckIn.screenHours} sa/gün</strong></span>
                <span>Skor: <strong style={{ color: getScoreColor(latestCheckIn.score) }}>{latestCheckIn.score}/100</strong></span>
              </div>
            </div>
          </div>
        ) : (
          <div className="py-6 text-center space-y-2">
            <p className="text-sm text-slate-500">
              Yapay zeka ile kişiselleştirilmiş yalnızlık düzeyini öğrenmek için testi tamamla.
            </p>
          </div>
        )}

        <LonelinessScaleBar score={latestCheckIn?.score} />

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row gap-3 pt-2">
          <button
            type="button"
            onClick={onStartCheckIn}
            className="flex-1 py-3 px-4 rounded-2xl font-bold text-sm bg-emerald-600 hover:bg-emerald-700 text-white shadow-md shadow-emerald-600/20 flex items-center justify-center gap-2 transition-all"
          >
            <Sparkles className="w-4 h-4" />
            {latestCheckIn ? 'Yeni Değerlendirme Yap' : 'İlk Değerlendirmeyi Başlat'}
          </button>

          {latestCheckIn && (
            <button
              type="button"
              onClick={onViewResult}
              className="py-3 px-4 rounded-2xl font-bold text-sm bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 flex items-center justify-center gap-2 transition-all border border-slate-200 dark:border-slate-700"
            >
              Raporu Gör
              <ArrowRight className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* 7-Day Weekly Program Section */}
      {activePlan && (
        <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 shadow-sm space-y-5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-emerald-100 dark:bg-emerald-950 flex items-center justify-center text-emerald-600 dark:text-emerald-400">
                <Calendar className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-base font-extrabold text-slate-900 dark:text-slate-100">
                  Haftalık Gelişim Programı
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {activePlan.focusArea} • {getPlanDateRangeLabel(activePlan.startDate)}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={onNavigateToWeeklyPlan}
              className="text-xs font-bold text-emerald-600 dark:text-emerald-400 hover:underline flex items-center gap-1"
            >
              Programı Gör
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Goal Statement */}
          <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800">
            <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400 block mb-1">
              Haftanın Ana Hedefi
            </span>
            <p className="text-xs font-medium text-slate-800 dark:text-slate-200">
              {activePlan.mainGoal}
            </p>
          </div>

          {/* Progress Indicator */}
          <div className="space-y-1.5">
            <div className="flex justify-between text-xs font-semibold text-slate-600 dark:text-slate-300">
              <span>Haftalık Tamamlanma</span>
              <span>
                {completedCount} / {totalCount} Görev (%{completionPercentage})
              </span>
            </div>
            <div className="w-full h-2.5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
              <div
                className="h-full bg-emerald-500 rounded-full transition-all duration-500"
                style={{ width: `${completionPercentage}%` }}
              />
            </div>
          </div>

          {/* Day Selector Pills */}
          <div className="flex gap-1.5 overflow-x-auto pb-1 pt-1 no-scrollbar">
            {[1, 2, 3, 4, 5, 6, 7].map((dayNum) => {
              const dayTasks = weeklyTasks.filter((t) => t.dayNumber === dayNum);
              const isSelected = selectedDay === dayNum;
              const hasTasks = dayTasks.length > 0;
              const isDone = hasTasks && dayTasks.every((t) => t.isCompleted);
              const isToday = currentDayNum === dayNum;

              return (
                <button
                  key={dayNum}
                  type="button"
                  onClick={() => setSelectedDay(dayNum)}
                  className={`flex-1 min-w-[42px] py-2 px-1 rounded-xl text-center border transition-all flex flex-col items-center justify-center gap-0.5 ${
                    isSelected
                      ? 'bg-emerald-600 text-white border-emerald-600 shadow-xs'
                      : isToday
                      ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border-emerald-300 dark:border-emerald-800 font-bold'
                      : 'bg-slate-50 dark:bg-slate-800/60 text-slate-600 dark:text-slate-400 border-slate-200 dark:border-slate-700'
                  }`}
                >
                  <span className="text-[10px] font-semibold">
                    {activePlan
                      ? getPlanDayShortLabel(activePlan.startDate, dayNum)
                      : ['Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt', 'Paz'][dayNum - 1]}
                  </span>
                  <div className="flex items-center justify-center h-4">
                    {isDone ? (
                      <CheckCircle2
                        className={`w-3.5 h-3.5 ${isSelected ? 'text-white' : 'text-emerald-500'}`}
                      />
                    ) : !hasTasks ? (
                      <span className={`text-[10px] font-bold ${isSelected ? 'text-white' : 'text-emerald-600 dark:text-emerald-400'}`}>
                        🌱
                      </span>
                    ) : (
                      <span className="text-xs font-bold">
                        {dayTasks.length > 1
                          ? `${dayTasks.filter((t) => t.isCompleted).length}/${dayTasks.length}`
                          : dayNum}
                      </span>
                    )}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Current Selected Tasks Area */}
          {selectedDayTasks.length > 0 ? (
            <div className="space-y-3">
              {selectedDayTasks.length > 1 && (
                <div className="flex items-center justify-between px-1 text-xs text-slate-500 dark:text-slate-400">
                  <span className="font-bold text-emerald-600 dark:text-emerald-400 flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5" />
                    Bugün İçin {selectedDayTasks.length} Mikro Görev
                  </span>
                  <span>
                    {selectedDayTasks.filter((t) => t.isCompleted).length} / {selectedDayTasks.length} tamamlandı
                  </span>
                </div>
              )}
              {selectedDayTasks.map((task) => {
                const syncedTask = activePlan
                  ? {
                      ...task,
                      dayLabel: `${task.dayNumber}. Gün - ${getPlanDayFullLabel(
                        activePlan.startDate,
                        task.dayNumber
                      )}`,
                    }
                  : task;
                return (
                  <WeeklyTaskCard
                    key={task.id}
                    task={syncedTask}
                    onToggle={onToggleWeeklyTask}
                    onSaveReflection={onSaveWeeklyTaskReflection}
                    isCurrentDay={currentDayNum === task.dayNumber}
                  />
                );
              })}
            </div>
          ) : (
            /* Rest / Mindfulness Day Card */
            <div className="p-5 rounded-2xl bg-emerald-50/70 dark:bg-emerald-950/20 border border-emerald-200/80 dark:border-emerald-800/60 text-center space-y-2.5">
              <div className="w-10 h-10 mx-auto rounded-2xl bg-emerald-100 dark:bg-emerald-900/60 flex items-center justify-center text-emerald-600 dark:text-emerald-400">
                <Coffee className="w-5 h-5" />
              </div>
              <div className="space-y-1">
                <h4 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                  Bugün Dinlenme & İçsel Denge Günü
                </h4>
                <p className="text-xs text-slate-600 dark:text-slate-400 max-w-sm mx-auto leading-relaxed">
                  Yapay zeka bu günü senin için dinlenme, nefes alma ve hislerini sindirme günü olarak belirledi. Bugün için zorunlu bir görev yok; kendine sakin bir an ayırabilirsin.
                </p>
              </div>
              <div className="text-[11px] font-semibold text-emerald-700 dark:text-emerald-300 bg-white/80 dark:bg-slate-900/80 py-1.5 px-3 rounded-xl inline-block border border-emerald-200 dark:border-emerald-800 shadow-xs">
                🌱 Zihnini dinlendir • Dijital molanın tadını çıkar
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
