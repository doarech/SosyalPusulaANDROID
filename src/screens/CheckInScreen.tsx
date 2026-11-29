import React, { useState, useEffect } from 'react';
import {
  DynamicQuestion,
  QuestionResponse,
  CheckInEntity,
} from '../types';
import {
  fetchDynamicQuestions,
  evaluateLoneliness,
  generateWeeklyPlan,
} from '../services/aiService';
import {
  getWeekString,
  saveCheckIn,
} from '../services/storageService';
import {
  ArrowLeft,
  ArrowRight,
  Sparkles,
  Edit3,
  List,
  Smartphone,
  ShieldCheck,
  Check,
  RefreshCw,
  Radio,
} from 'lucide-react';
import {
  getAutoDeviceScreenHours,
  syncDeviceScreenTime,
} from '../services/deviceScreenTimeService';

interface CheckInScreenProps {
  onBack: () => void;
  onFinished: (checkIn: CheckInEntity) => void;
}

export const CheckInScreen: React.FC<CheckInScreenProps> = ({
  onBack,
  onFinished,
}) => {
  const [questions, setQuestions] = useState<DynamicQuestion[]>([]);
  const [currentStep, setCurrentStep] = useState<number>(0);
  const [selectedOptions, setSelectedOptions] = useState<{ [id: number]: number }>({});
  const [freeTextAnswers, setFreeTextAnswers] = useState<{ [id: number]: string }>({});
  const [answerModes, setAnswerModes] = useState<{ [id: number]: 'OPTIONS' | 'WRITING' }>({});
  const [screenHours, setScreenHours] = useState<number>(() => getAutoDeviceScreenHours());
  const [isAutoSyncing, setIsAutoSyncing] = useState<boolean>(false);
  const [syncNotice, setSyncNotice] = useState<string>('Oturum & günlük kullanım profilinden tahmin edildi');
  const [userFeelingNote, setUserFeelingNote] = useState<string>('');
  const [isLoadingQuestions, setIsLoadingQuestions] = useState<boolean>(true);
  const [isAnalyzing, setIsAnalyzing] = useState<boolean>(false);

  const handleSyncDevice = async () => {
    setIsAutoSyncing(true);
    try {
      const res = await syncDeviceScreenTime();
      setScreenHours(res.hours);
      setSyncNotice(`Tahmin güncellendi (${res.todayActiveMinutes} dk uygulama içi oturum)`);
    } catch {
      // ignore
    } finally {
      setIsAutoSyncing(false);
    }
  };

  useEffect(() => {
    let isMounted = true;
    fetchDynamicQuestions()
      .then((qs) => {
        if (isMounted) {
          setQuestions(qs);
          setIsLoadingQuestions(false);
        }
      })
      .catch(() => {
        if (isMounted) setIsLoadingQuestions(false);
      });
    return () => {
      isMounted = false;
    };
  }, []);

  const totalSteps = questions.length > 0 ? questions.length + 1 : 1;
  const isFinalStep = currentStep === questions.length;

  const currentQuestion = questions[currentStep];

  const handleSelectOption = (qId: number, optIndex: number) => {
    setSelectedOptions((prev) => ({ ...prev, [qId]: optIndex }));
  };

  const handleToggleMode = (qId: number) => {
    setAnswerModes((prev) => ({
      ...prev,
      [qId]: prev[qId] === 'WRITING' ? 'OPTIONS' : 'WRITING',
    }));
  };

  const handleSubmit = async () => {
    if (isAnalyzing) return;
    setIsAnalyzing(true);

    try {
      // Build responses array
      const responses: QuestionResponse[] = questions.map((q) => {
        const mode = answerModes[q.id] || 'OPTIONS';
        const optIndex = selectedOptions[q.id];
        const isOpt = mode === 'OPTIONS' && optIndex !== undefined;

        return {
          question: q,
          selectedOptionIndex: isOpt ? optIndex : null,
          answerText: isOpt
            ? q.options[optIndex] || ''
            : freeTextAnswers[q.id] || 'Cevap belirtilmedi',
          customNote: '',
        };
      });

      // AI evaluation
      const result = await evaluateLoneliness(responses, screenHours, userFeelingNote);

      const newCheckIn: CheckInEntity = {
        id: Date.now(),
        weekString: getWeekString(),
        timestamp: Date.now(),
        score: result.score,
        screenHours: screenHours,
        aiSummary: result.summary,
        levelLabel: result.levelLabel,
        motivationQuote: result.motivationQuote,
        motivationAuthor: result.motivationAuthor,
        analysisSource: result.analysisSource,
        isDemo: false,
      };

      // Save check-in
      saveCheckIn(newCheckIn);

      // Generate and save new active 7-day weekly plan tailored to this result starting from today (test day)
      const now = Date.now();
      const newPlanData = await generateWeeklyPlan(result.score, userFeelingNote, now);
      const sixDays = 6 * 24 * 60 * 60 * 1000;

      const planId = Date.now();
      const planEntity = {
        id: planId,
        weekString: getWeekString(new Date(now)),
        startDate: now,
        endDate: now + sixDays,
        mainGoal: newPlanData.mainGoal,
        focusArea: newPlanData.focusArea,
        status: 'ACTIVE' as const,
        isDemo: false,
        createdAt: now,
      };

      const tasksEntities = newPlanData.tasks.map((t, idx) => ({
        id: planId + idx + 1,
        planId: planId,
        dayNumber: t.dayNumber,
        dayLabel: t.dayLabel,
        title: t.title,
        description: t.description,
        category: t.category,
        isCompleted: false,
      }));

      // Store in localStorage
      const existingPlans = JSON.parse(localStorage.getItem('sp_weekly_plans') || '[]');
      // Mark old plans as completed
      const updatedPlans = [
        planEntity,
        ...existingPlans.map((p: any) => ({ ...p, status: 'COMPLETED' })),
      ];
      localStorage.setItem('sp_weekly_plans', JSON.stringify(updatedPlans));

      const existingTasks = JSON.parse(localStorage.getItem('sp_weekly_tasks') || '[]');
      localStorage.setItem(
        'sp_weekly_tasks',
        JSON.stringify([...tasksEntities, ...existingTasks])
      );

      onFinished(newCheckIn);
    } catch (err) {
      console.error('Check-in error', err);
      setIsAnalyzing(false);
    }
  };

  if (isAnalyzing) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center text-center p-6 space-y-6 animate-in fade-in">
        <div className="relative">
          <div className="w-20 h-20 rounded-full border-4 border-emerald-200 dark:border-emerald-900 border-t-emerald-600 animate-spin" />
          <div className="absolute inset-0 flex items-center justify-center text-emerald-600">
            <Sparkles className="w-8 h-8 animate-pulse" />
          </div>
        </div>

        <div className="space-y-2 max-w-sm">
          <h3 className="text-xl font-extrabold text-slate-900 dark:text-slate-100">
            Yapay Zeka Analiz Ediyor...
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
            Yanıtların, ekran süren ve yazdığın notlar şefkatli bir yapay zeka tarafından inceleniyor. Sosyal denge skorun ve 7 günlük kişisel programın oluşturuluyor.
          </p>
        </div>
      </div>
    );
  }

  if (isLoadingQuestions) {
    return (
      <div className="min-h-[50vh] flex flex-col items-center justify-center gap-3">
        <div className="w-8 h-8 border-3 border-emerald-600 border-t-transparent rounded-full animate-spin" />
        <span className="text-xs font-semibold text-slate-500">Sorular hazırlanıyor...</span>
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-24 animate-in fade-in duration-200">
      {/* Top Header & Step Progress Bar */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <button
            type="button"
            onClick={() => {
              if (currentStep > 0) setCurrentStep((prev) => prev - 1);
              else onBack();
            }}
            className="w-10 h-10 rounded-2xl flex items-center justify-center bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-100"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>

          <span className="text-xs font-bold text-slate-500 dark:text-slate-400">
            Adım {currentStep + 1} / {totalSteps}
          </span>

          <div className="w-10" />
        </div>

        {/* Step Indicator Dots */}
        <div className="flex gap-1.5 w-full">
          {Array.from({ length: totalSteps }).map((_, idx) => (
            <div
              key={idx}
              className={`h-1.5 rounded-full flex-1 transition-all duration-300 ${
                idx <= currentStep
                  ? 'bg-emerald-600'
                  : 'bg-slate-200 dark:bg-slate-800'
              }`}
            />
          ))}
        </div>
      </div>

      {/* QUESTION STEP */}
      {!isFinalStep && currentQuestion && (
        <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 shadow-sm space-y-6">
          {/* Question Tag */}
          <div className="flex items-center justify-between">
            <span
              className={`text-[11px] font-bold px-2.5 py-1 rounded-lg border ${
                currentQuestion.isPositive
                  ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800'
                  : 'bg-orange-50 dark:bg-orange-950/40 text-orange-700 dark:text-orange-300 border-orange-200 dark:border-orange-800'
              }`}
            >
              {currentQuestion.isPositive ? 'Sosyal Bağ & Aidiyet' : 'Yalnızlık & İzolasyon'}
            </span>

            {/* Answer Mode Toggle */}
            <button
              type="button"
              onClick={() => handleToggleMode(currentQuestion.id)}
              className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 hover:underline flex items-center gap-1"
            >
              {(answerModes[currentQuestion.id] || 'OPTIONS') === 'OPTIONS' ? (
                <>
                  <Edit3 className="w-3.5 h-3.5" />
                  Yazarak Yanıtla
                </>
              ) : (
                <>
                  <List className="w-3.5 h-3.5" />
                  Seçeneklere Dön
                </>
              )}
            </button>
          </div>

          {/* Question Text */}
          <h2 className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-slate-100 leading-snug">
            {currentQuestion.text}
          </h2>

          {/* Answer Area */}
          {(answerModes[currentQuestion.id] || 'OPTIONS') === 'OPTIONS' ? (
            <div className="space-y-2.5 pt-2">
              {currentQuestion.options.map((optionText, optIdx) => {
                const isSelected = selectedOptions[currentQuestion.id] === optIdx;

                return (
                  <button
                    key={optIdx}
                    type="button"
                    onClick={() => handleSelectOption(currentQuestion.id, optIdx)}
                    className={`w-full p-4 rounded-2xl text-left text-xs sm:text-sm font-semibold border transition-all flex items-center justify-between ${
                      isSelected
                        ? 'bg-emerald-600 text-white border-emerald-600 shadow-sm'
                        : 'bg-slate-50 dark:bg-slate-800/40 text-slate-800 dark:text-slate-200 border-slate-200 dark:border-slate-800 hover:border-emerald-400'
                    }`}
                  >
                    <span>{optionText}</span>
                    {isSelected && (
                      <Check className="w-4 h-4 stroke-[3] shrink-0 text-white" />
                    )}
                  </button>
                );
              })}
            </div>
          ) : (
            <div className="pt-2">
              <textarea
                value={freeTextAnswers[currentQuestion.id] || ''}
                onChange={(e) =>
                  setFreeTextAnswers((prev) => ({
                    ...prev,
                    [currentQuestion.id]: e.target.value,
                  }))
                }
                placeholder="Bu soruyla ilgili hissettiklerini ve deneyimlerini özgürce yaz..."
                rows={4}
                className="w-full text-xs sm:text-sm p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/40 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>
          )}
        </div>
      )}

      {/* FINAL STEP: SCREEN TIME & USER FEELING NOTE */}
      {isFinalStep && (
        <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 shadow-sm space-y-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-indigo-100 dark:bg-indigo-950 flex items-center justify-center text-indigo-600 dark:text-indigo-400">
              <Smartphone className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-extrabold text-slate-900 dark:text-slate-100">
                Dijital Kullanım & Son Hisler
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Ortalama telefon kullanımın ve duygusal notun
              </p>
            </div>
          </div>

          {/* Screen Time Card with Device Auto-Detection */}
          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800 space-y-3.5">
            <div className="flex items-center justify-between">
              <div>
                <span className="text-xs font-bold text-slate-700 dark:text-slate-300 block">
                  Günlük Ortalama Ekran Süresi:
                </span>
                <span className="text-[11px] font-semibold text-emerald-600 dark:text-emerald-400 flex items-center gap-1.5 pt-0.5">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                  {syncNotice}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleSyncDevice}
                  disabled={isAutoSyncing}
                  className="px-2.5 py-1 rounded-xl text-xs font-bold bg-white dark:bg-slate-700 text-indigo-600 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800 hover:bg-indigo-50 flex items-center gap-1.5 transition-all shadow-2xs disabled:opacity-50"
                  title="Cihaz sensörünü yeniden tara"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${isAutoSyncing ? 'animate-spin' : ''}`} />
                  {isAutoSyncing ? 'Ölçülüyor...' : 'Cihazdan Güncelle'}
                </button>
                <span className="text-sm font-extrabold text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-950 px-2.5 py-1 rounded-lg">
                  {screenHours.toFixed(1)} sa/gün
                </span>
              </div>
            </div>

            <input
              type="range"
              min="0.5"
              max="12"
              step="0.5"
              value={screenHours}
              onChange={(e) => {
                setScreenHours(parseFloat(e.target.value));
                setSyncNotice('Kullanıcı tarafından ince ayar yapıldı');
              }}
              className="w-full h-2 bg-slate-200 dark:bg-slate-700 rounded-lg appearance-none cursor-pointer accent-indigo-600"
            />

            <div className="flex justify-between text-[10px] font-semibold text-slate-400">
              <span>Hafif (&lt; 2 sa)</span>
              <span>Dengeli (3 - 5 sa)</span>
              <span>Yoğun (&gt; 6 sa)</span>
            </div>
            <p className="text-[10px] text-slate-400 dark:text-slate-500">
              Tarayıcı gizlilik kuralları gereği telefonunun sistem geneli ekran süresini kaydırıcıdan doğrulayabilirsin.
            </p>
          </div>

          {/* Final Reflection Textarea */}
          <div className="space-y-2">
            <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block">
              İçini dökmek veya eklemek istediğin bir duygu var mı?
            </label>
            <textarea
              value={userFeelingNote}
              onChange={(e) => setUserFeelingNote(e.target.value)}
              placeholder="Son günlerde seni en çok düşündüren bir olay, içsel bir duygu veya haftana dair bir not..."
              rows={3}
              className="w-full text-xs p-3.5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/40 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>

          {/* Privacy Note */}
          <div className="flex items-center gap-2 text-[11px] text-slate-500 dark:text-slate-400 bg-slate-50 dark:bg-slate-800/40 p-3 rounded-xl border border-slate-100 dark:border-slate-800">
            <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>Verilerin tamamen cihazında saklanır ve gizlilikle işlenir.</span>
          </div>
        </div>
      )}

      {/* Bottom Step Navigation Bar */}
      <div className="flex items-center justify-between gap-3 pt-2">
        <button
          type="button"
          onClick={() => {
            if (currentStep > 0) setCurrentStep((prev) => prev - 1);
            else onBack();
          }}
          className="py-3 px-5 rounded-2xl font-bold text-xs sm:text-sm bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 transition-colors"
        >
          {currentStep === 0 ? 'Vazgeç' : 'Önceki Soru'}
        </button>

        {!isFinalStep ? (
          <button
            type="button"
            onClick={() => setCurrentStep((prev) => prev + 1)}
            className="flex-1 py-3 px-5 rounded-2xl font-bold text-xs sm:text-sm bg-emerald-600 hover:bg-emerald-700 text-white flex items-center justify-center gap-2 shadow-md shadow-emerald-600/20 transition-all"
          >
            Sonraki Adım
            <ArrowRight className="w-4 h-4" />
          </button>
        ) : (
          <button
            type="button"
            onClick={handleSubmit}
            className="flex-1 py-3 px-5 rounded-2xl font-bold text-xs sm:text-sm bg-emerald-600 hover:bg-emerald-700 text-white flex items-center justify-center gap-2 shadow-md shadow-emerald-600/20 transition-all"
          >
            <Sparkles className="w-4 h-4" />
            Analizi Tamamla & Programı Başlat
          </button>
        )}
      </div>
    </div>
  );
};
