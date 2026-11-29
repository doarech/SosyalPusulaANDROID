import React, { useState, useEffect } from 'react';
import {
  CheckInEntity,
  WeeklyPlanEntity,
  WeeklyTaskEntity,
  WeeklyReviewEntity,
} from './types';
import {
  seedInitialDataIfEmpty,
  loadCheckIns,
  deleteCheckIn as removeCheckIn,
  loadWeeklyPlans,
  loadActiveWeeklyPlan,
  loadWeeklyTasks,
  toggleWeeklyTask as updateWeeklyTask,
  saveWeeklyTaskReflection as updateWeeklyTaskReflection,
  getPreferences,
  savePreferences,
  deleteDemoData as purgeDemoData,
} from './services/storageService';
import { HomeScreen } from './screens/HomeScreen';
import { CheckInScreen } from './screens/CheckInScreen';
import { ResultDetailScreen } from './screens/ResultDetailScreen';
import { WeeklyPlanScreen } from './screens/WeeklyPlanScreen';
import { WeeklyReviewScreen } from './screens/WeeklyReviewScreen';
import { WeeklyReviewResultScreen } from './screens/WeeklyReviewResultScreen';
import { StatsScreen } from './screens/StatsScreen';
import { SettingsScreen } from './screens/SettingsScreen';
import { HistoryScreen } from './screens/HistoryScreen';
import { DigitalBalanceScreen } from './screens/DigitalBalanceScreen';
import {
  Home,
  Calendar,
  BarChart3,
} from 'lucide-react';

import { initDeviceScreenTracker } from './services/deviceScreenTimeService';

export type ScreenType =
  | 'home'
  | 'weekly_plan'
  | 'weekly_review'
  | 'weekly_review_result'
  | 'stats'
  | 'settings'
  | 'history'
  | 'digital_balance'
  | 'checkin'
  | 'result';

export const App: React.FC = () => {
  // Seed demo data synchronously once before initial state reads
  const [initialized] = useState<boolean>(() => {
    seedInitialDataIfEmpty();
    return true;
  });

  useEffect(() => {
    if (initialized) {
      initDeviceScreenTracker();
    }
  }, [initialized]);

  const [currentScreen, setCurrentScreen] = useState<ScreenType>('home');
  const [checkIns, setCheckIns] = useState<CheckInEntity[]>(() => loadCheckIns());
  const [weeklyPlans, setWeeklyPlans] = useState<WeeklyPlanEntity[]>(() => loadWeeklyPlans());
  const [weeklyTasks, setWeeklyTasks] = useState<WeeklyTaskEntity[]>(() => loadWeeklyTasks());
  const [activeReviewPlanId, setActiveReviewPlanId] = useState<number>(0);
  const [latestReviewResult, setLatestReviewResult] = useState<WeeklyReviewEntity | null>(null);
  const [selectedCheckInId, setSelectedCheckInId] = useState<number | null>(null);

  // Preferences
  const [isDarkMode, setIsDarkMode] = useState<boolean>(() => {
    const prefs = getPreferences();
    if (prefs.isDark !== null) return prefs.isDark;
    return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
  });

  const [showMotivationCard, setShowMotivationCard] = useState<boolean>(() => {
    return getPreferences().showMotivation;
  });

  const [selectedLogoId, setSelectedLogoId] = useState<number>(() => {
    return getPreferences().logoId;
  });

  // Sync dark mode class & favicon
  useEffect(() => {
    const root = document.documentElement;
    if (isDarkMode) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    const iconLink = document.querySelector<HTMLLinkElement>('link[rel="icon"]');
    if (iconLink) {
      iconLink.href = isDarkMode ? '/ic_app_logo_dark.jpeg' : '/ic_app_logo.png';
    }
  }, [isDarkMode]);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [currentScreen]);

  const refreshData = () => {
    setCheckIns(loadCheckIns());
    setWeeklyPlans(loadWeeklyPlans());
    setWeeklyTasks(loadWeeklyTasks());
  };

  const handleToggleDarkMode = () => {
    const newVal = !isDarkMode;
    setIsDarkMode(newVal);
    savePreferences({ isDark: newVal });
  };

  const handleToggleMotivation = (show: boolean) => {
    setShowMotivationCard(show);
    savePreferences({ showMotivation: show });
  };

  const handleSelectLogo = (id: number) => {
    setSelectedLogoId(id);
    savePreferences({ logoId: id });
  };

  const handleDeleteDemo = () => {
    purgeDemoData();
    refreshData();
  };

  const handleToggleWeeklyTask = (id: number, isCompleted: boolean) => {
    updateWeeklyTask(id, isCompleted);
    setWeeklyTasks(loadWeeklyTasks());
  };

  const handleSaveWeeklyTaskReflection = (id: number, reflection: string) => {
    updateWeeklyTaskReflection(id, reflection);
    setWeeklyTasks(loadWeeklyTasks());
  };

  const handleDeleteCheckIn = (id: number) => {
    removeCheckIn(id);
    setCheckIns(loadCheckIns());
  };

  const latestCheckIn = checkIns[0] || null;
  const viewedCheckIn =
    (selectedCheckInId !== null ? checkIns.find((c) => c.id === selectedCheckInId) : null) ||
    latestCheckIn;
  const activePlan = weeklyPlans.find((p) => p.status === 'ACTIVE') || weeklyPlans[0] || null;
  const currentPlanTasks = activePlan ? weeklyTasks.filter((t) => t.planId === activePlan.id) : weeklyTasks;

  const showBottomNav =
    currentScreen === 'home' ||
    currentScreen === 'weekly_plan' ||
    currentScreen === 'stats';

  return (
    <div className="min-h-screen bg-slate-100 dark:bg-[#070A0F] flex justify-center text-slate-900 dark:text-slate-100 selection:bg-emerald-500 selection:text-white transition-colors duration-200">
      {/* Mobile-centric Frame */}
      <div className="w-full max-w-lg min-h-screen bg-slate-50 dark:bg-[#0B0F17] flex flex-col shadow-2xl relative border-x border-slate-200/60 dark:border-slate-800/60">
        {/* Main Content Area */}
        <main className="flex-1 px-4 sm:px-6 pt-4">
          {currentScreen === 'home' && (
            <HomeScreen
              latestCheckIn={latestCheckIn}
              activePlan={activePlan}
              weeklyTasks={currentPlanTasks}
              showMotivationCard={showMotivationCard}
              selectedLogoId={selectedLogoId}
              isDarkMode={isDarkMode}
              onToggleDarkMode={handleToggleDarkMode}
              onStartCheckIn={() => setCurrentScreen('checkin')}
              onViewResult={() => {
                setSelectedCheckInId(null);
                setCurrentScreen('result');
              }}
              onOpenSettings={() => setCurrentScreen('settings')}
              onNavigateToWeeklyPlan={() => setCurrentScreen('weekly_plan')}
              onToggleWeeklyTask={handleToggleWeeklyTask}
              onSaveWeeklyTaskReflection={handleSaveWeeklyTaskReflection}
            />
          )}

          {currentScreen === 'weekly_plan' && (
            <WeeklyPlanScreen
              activePlan={activePlan}
              allPlans={weeklyPlans}
              weeklyTasks={currentPlanTasks}
              onBack={() => setCurrentScreen('home')}
              onStartReview={(planId) => {
                const allDone =
                  currentPlanTasks.length > 0 && currentPlanTasks.every((t) => t.isCompleted);
                if (!allDone) return;
                setActiveReviewPlanId(planId);
                setCurrentScreen('weekly_review');
              }}
              onToggleWeeklyTask={handleToggleWeeklyTask}
              onSaveWeeklyTaskReflection={handleSaveWeeklyTaskReflection}
            />
          )}

          {currentScreen === 'weekly_review' && (
            <WeeklyReviewScreen
              planId={activeReviewPlanId}
              weeklyTasks={currentPlanTasks}
              onBack={() => setCurrentScreen('weekly_plan')}
              onFinished={(review) => {
                setLatestReviewResult(review);
                refreshData();
                setCurrentScreen('weekly_review_result');
              }}
            />
          )}

          {currentScreen === 'weekly_review_result' && (
            <WeeklyReviewResultScreen
              review={latestReviewResult}
              onViewNewPlan={() => setCurrentScreen('weekly_plan')}
              onGoHome={() => setCurrentScreen('home')}
            />
          )}

          {currentScreen === 'stats' && (
            <StatsScreen
              checkIns={checkIns}
              weeklyTasks={weeklyTasks}
            />
          )}

          {currentScreen === 'settings' && (
            <SettingsScreen
              onBack={() => setCurrentScreen('home')}
              onNavigateToHistory={() => setCurrentScreen('history')}
              onNavigateToDigitalBalance={() => setCurrentScreen('digital_balance')}
              isDarkTheme={isDarkMode}
              onToggleDarkMode={handleToggleDarkMode}
              showMotivationCard={showMotivationCard}
              onToggleMotivationCard={handleToggleMotivation}
              selectedLogoId={selectedLogoId}
              onSelectLogo={handleSelectLogo}
              onDeleteDemoData={handleDeleteDemo}
            />
          )}

          {currentScreen === 'history' && (
            <HistoryScreen
              checkIns={checkIns}
              onBack={() => setCurrentScreen('settings')}
              onSelectCheckIn={(c) => {
                setSelectedCheckInId(c.id);
                setCurrentScreen('result');
              }}
              onDeleteCheckIn={handleDeleteCheckIn}
            />
          )}

          {currentScreen === 'digital_balance' && (
            <DigitalBalanceScreen
              checkIns={checkIns}
              onBack={() => setCurrentScreen('settings')}
            />
          )}

          {currentScreen === 'checkin' && (
            <CheckInScreen
              onBack={() => setCurrentScreen('home')}
              onFinished={(newCheckIn) => {
                refreshData();
                setSelectedCheckInId(newCheckIn.id);
                setCurrentScreen('result');
              }}
            />
          )}

          {currentScreen === 'result' && (
            <ResultDetailScreen
              checkIn={viewedCheckIn}
              weeklyTasks={currentPlanTasks}
              onBack={() => {
                setSelectedCheckInId(null);
                setCurrentScreen('home');
              }}
              onNavigateToWeeklyPlan={() => setCurrentScreen('weekly_plan')}
              onToggleWeeklyTask={handleToggleWeeklyTask}
              onSaveWeeklyTaskReflection={handleSaveWeeklyTaskReflection}
            />
          )}
        </main>

        {/* Bottom Navigation Bar */}
        {showBottomNav && (
          <nav className="fixed bottom-0 max-w-lg w-full bg-white/90 dark:bg-slate-900/90 backdrop-blur-md border-t border-slate-200/80 dark:border-slate-800/80 px-6 py-2.5 z-40 flex items-center justify-around shadow-lg">
            <button
              type="button"
              onClick={() => setCurrentScreen('home')}
              className={`flex flex-col items-center gap-1 transition-all ${
                currentScreen === 'home'
                  ? 'text-emerald-600 dark:text-emerald-400 font-extrabold'
                  : 'text-slate-400 hover:text-slate-600 dark:hover:text-slate-200'
              }`}
            >
              <div
                className={`w-10 h-7 rounded-full flex items-center justify-center transition-all ${
                  currentScreen === 'home'
                    ? 'bg-emerald-100 dark:bg-emerald-950/80'
                    : 'bg-transparent'
                }`}
              >
                <Home className="w-5 h-5 stroke-[2.2]" />
              </div>
              <span className="text-[10px] tracking-tight">Ana Sayfa</span>
            </button>

            <button
              type="button"
              onClick={() => setCurrentScreen('weekly_plan')}
              className={`flex flex-col items-center gap-1 transition-all ${
                currentScreen === 'weekly_plan'
                  ? 'text-emerald-600 dark:text-emerald-400 font-extrabold'
                  : 'text-slate-400 hover:text-slate-600 dark:hover:text-slate-200'
              }`}
            >
              <div
                className={`w-10 h-7 rounded-full flex items-center justify-center transition-all ${
                  currentScreen === 'weekly_plan'
                    ? 'bg-emerald-100 dark:bg-emerald-950/80'
                    : 'bg-transparent'
                }`}
              >
                <Calendar className="w-5 h-5 stroke-[2.2]" />
              </div>
              <span className="text-[10px] tracking-tight">Haftalık Plan</span>
            </button>

            <button
              type="button"
              onClick={() => setCurrentScreen('stats')}
              className={`flex flex-col items-center gap-1 transition-all ${
                currentScreen === 'stats'
                  ? 'text-emerald-600 dark:text-emerald-400 font-extrabold'
                  : 'text-slate-400 hover:text-slate-600 dark:hover:text-slate-200'
              }`}
            >
              <div
                className={`w-10 h-7 rounded-full flex items-center justify-center transition-all ${
                  currentScreen === 'stats'
                    ? 'bg-emerald-100 dark:bg-emerald-950/80'
                    : 'bg-transparent'
                }`}
              >
                <BarChart3 className="w-5 h-5 stroke-[2.2]" />
              </div>
              <span className="text-[10px] tracking-tight">İstatistikler</span>
            </button>
          </nav>
        )}
      </div>
    </div>
  );
};
export default App;
