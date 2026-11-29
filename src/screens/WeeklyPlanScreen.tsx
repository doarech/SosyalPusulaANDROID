import React, { useState } from 'react';
import { WeeklyPlanEntity, WeeklyTaskEntity } from '../types';
import { WeeklyTaskCard } from '../components/WeeklyTaskCard';
import {
  ArrowLeft,
  Calendar,
  Sparkles,
  History,
  X,
  CheckCircle2,
  ListTodo,
  Lock,
} from 'lucide-react';
import {
  getCurrentPlanDayNumber,
  getPlanDayFullLabel,
  getPlanDayShortDate,
  getPlanDateRangeLabel,
} from '../services/storageService';

interface WeeklyPlanScreenProps {
  activePlan: WeeklyPlanEntity | null;
  allPlans: WeeklyPlanEntity[];
  weeklyTasks: WeeklyTaskEntity[];
  onBack: () => void;
  onStartReview: (planId: number) => void;
  onToggleWeeklyTask: (id: number, isCompleted: boolean) => void;
  onSaveWeeklyTaskReflection: (id: number, reflection: string) => void;
}

export const WeeklyPlanScreen: React.FC<WeeklyPlanScreenProps> = ({
  activePlan,
  allPlans,
  weeklyTasks,
  onBack,
  onStartReview,
  onToggleWeeklyTask,
  onSaveWeeklyTaskReflection,
}) => {
  const [showHistoryModal, setShowHistoryModal] = useState<boolean>(false);
  const currentDayNum = getCurrentPlanDayNumber(activePlan?.startDate);

  const completedCount = weeklyTasks.filter((t) => t.isCompleted).length;
  const totalCount = weeklyTasks.length;
  const progressRatio = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;
  const allTasksCompleted = totalCount > 0 && completedCount === totalCount;

  return (
    <div className="space-y-6 pb-24 animate-in fade-in duration-200">
      {/* Top App Bar */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onBack}
            className="w-10 h-10 rounded-2xl flex items-center justify-center bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-100"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <h1 className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-slate-100">
              Haftalık Program
            </h1>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              7 Günlük Kişisel Sosyal Gelişim Eylemleri
            </p>
          </div>
        </div>

        {allPlans.length > 1 && (
          <button
            type="button"
            onClick={() => setShowHistoryModal(true)}
            className="w-10 h-10 rounded-2xl flex items-center justify-center bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:text-emerald-600"
            title="Önceki Programlar"
          >
            <History className="w-5 h-5" />
          </button>
        )}
      </div>

      {activePlan ? (
        <>
          {/* Active Plan Overview Card */}
          <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 shadow-sm space-y-5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/40 px-3 py-1 rounded-full border border-emerald-200 dark:border-emerald-800">
                {activePlan.focusArea}
              </span>
              <span className="text-xs font-semibold text-slate-400">
                {getPlanDateRangeLabel(activePlan.startDate)}
              </span>
            </div>

            <div className="space-y-1">
              <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                Haftalık Ana Amaç
              </h2>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed font-medium">
                {activePlan.mainGoal}
              </p>
            </div>

            {/* Progress */}
            <div className="space-y-1.5 pt-1">
              <div className="flex justify-between text-xs font-semibold text-slate-500">
                <span>Tamamlanan Eylemler</span>
                <span className="text-emerald-600 dark:text-emerald-400 font-bold">
                  {completedCount} / {totalCount} (%{progressRatio})
                </span>
              </div>
              <div className="w-full h-2.5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                <div
                  className="h-full bg-emerald-500 rounded-full transition-all duration-500"
                  style={{ width: `${progressRatio}%` }}
                />
              </div>
            </div>

            {/* Review CTA (unlocked only after all tasks are completed) */}
            <div className="pt-2 space-y-2">
              <button
                type="button"
                disabled={!allTasksCompleted}
                onClick={() => {
                  if (allTasksCompleted) onStartReview(activePlan.id);
                }}
                className={`w-full py-3 px-4 rounded-2xl font-bold text-xs sm:text-sm flex items-center justify-center gap-2 transition-all ${
                  allTasksCompleted
                    ? 'bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white shadow-md shadow-emerald-600/20'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-400 dark:text-slate-500 border border-slate-200 dark:border-slate-700 cursor-not-allowed'
                }`}
              >
                {allTasksCompleted ? (
                  <Sparkles className="w-4 h-4" />
                ) : (
                  <Lock className="w-4 h-4" />
                )}
                Haftalık Değerlendirmeyi Başlat (5 Adım)
              </button>

              {!allTasksCompleted && (
                <p className="text-[11px] text-center text-slate-500 dark:text-slate-400">
                  Değerlendirmeyi açmak için tüm haftalık görevleri tamamlamalısın ({completedCount} / {totalCount} tamamlandı).
                </p>
              )}
            </div>
          </div>

          {/* 7 Days Flexible Plan List */}
          <div className="space-y-4">
            <div className="flex items-center justify-between px-1">
              <h3 className="text-sm font-extrabold text-slate-900 dark:text-slate-100 flex items-center gap-2">
                <ListTodo className="w-4 h-4 text-emerald-600" />
                7 Günlük Kişisel Program
              </h3>
              <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                Toplam {weeklyTasks.length} Görev
              </span>
            </div>

            <div className="space-y-4">
              {[1, 2, 3, 4, 5, 6, 7].map((dayNum) => {
                const dayTasks = weeklyTasks.filter((t) => t.dayNumber === dayNum);
                const dayName = getPlanDayFullLabel(activePlan.startDate, dayNum);
                const shortDate = getPlanDayShortDate(activePlan.startDate, dayNum);
                const isCurrent = currentDayNum === dayNum;

                return (
                  <div key={dayNum} className="space-y-2">
                    <div className="flex items-center justify-between px-1">
                      <div className="flex items-center gap-2">
                        <span
                          className={`text-xs font-bold ${
                            isCurrent
                              ? 'text-emerald-600 dark:text-emerald-400 font-extrabold'
                              : 'text-slate-700 dark:text-slate-300'
                          }`}
                        >
                          {dayNum}. Gün - {dayName} ({shortDate})
                        </span>
                        {isCurrent && (
                          <span className="text-[9px] font-extrabold uppercase px-1.5 py-0.5 rounded-md bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300">
                            Bugün
                          </span>
                        )}
                      </div>
                      <span className="text-[10px] font-medium text-slate-400">
                        {dayTasks.length === 0
                          ? '🌱 Dinlenme & Gözlem'
                          : `${dayTasks.filter((t) => t.isCompleted).length}/${dayTasks.length} Eylem`}
                      </span>
                    </div>

                    {dayTasks.length > 0 ? (
                      <div className="space-y-2.5">
                        {dayTasks.map((task) => {
                          const syncedTask = {
                            ...task,
                            dayLabel: `${dayNum}. Gün - ${dayName}`,
                          };
                          return (
                            <WeeklyTaskCard
                              key={task.id}
                              task={syncedTask}
                              onToggle={onToggleWeeklyTask}
                              onSaveReflection={onSaveWeeklyTaskReflection}
                              isCurrentDay={isCurrent}
                            />
                          );
                        })}
                      </div>
                    ) : (
                      <div className="p-3.5 rounded-2xl bg-slate-50/80 dark:bg-slate-800/30 border border-dashed border-slate-200 dark:border-slate-800 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                        <span className="flex items-center gap-2 text-[11px]">
                          <span>🌱</span>
                          <span>Dinlenme ve İçsel Sindirme Günü (Görev planlanmadı)</span>
                        </span>
                        <span className="text-[10px] font-semibold text-emerald-600 dark:text-emerald-400">
                          Mola
                        </span>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </>
      ) : (
        <div className="bg-white dark:bg-slate-900 rounded-3xl p-8 text-center border border-slate-200 dark:border-slate-800 space-y-3">
          <p className="text-sm text-slate-500">Aktif bir haftalık program bulunamadı.</p>
        </div>
      )}

      {/* History Modal */}
      {showHistoryModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="bg-white dark:bg-slate-900 w-full max-w-md rounded-3xl p-6 border border-slate-200 dark:border-slate-800 shadow-xl space-y-4 max-h-[80vh] flex flex-col">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
              <h3 className="font-extrabold text-sm text-slate-900 dark:text-slate-100">
                Haftalık Program Geçmişi
              </h3>
              <button
                type="button"
                onClick={() => setShowHistoryModal(false)}
                className="w-8 h-8 rounded-full flex items-center justify-center text-slate-400 hover:text-slate-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="overflow-y-auto space-y-3 pr-1 flex-1">
              {allPlans.map((p) => (
                <div
                  key={p.id}
                  className="p-3.5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/40 space-y-1"
                >
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-emerald-600">{p.weekString}</span>
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded-md ${
                        p.status === 'ACTIVE'
                          ? 'bg-emerald-100 dark:bg-emerald-950 text-emerald-700'
                          : 'bg-slate-200 dark:bg-slate-700 text-slate-600'
                      }`}
                    >
                      {p.status === 'ACTIVE' ? 'Aktif' : 'Tamamlandı'}
                    </span>
                  </div>
                  <p className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                    {p.mainGoal}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
