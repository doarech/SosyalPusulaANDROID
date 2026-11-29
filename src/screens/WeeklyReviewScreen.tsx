import React, { useState } from 'react';
import { WeeklyTaskEntity, WeeklyReviewEntity } from '../types';
import { evaluateWeeklyReview, generateWeeklyPlan } from '../services/aiService';
import { getWeekString, loadCheckIns } from '../services/storageService';
import {
  ArrowLeft,
  ArrowRight,
  Sparkles,
  Heart,
  Check,
  Smile,
  Frown,
  Meh,
  ThumbsUp,
  Target,
} from 'lucide-react';

interface WeeklyReviewScreenProps {
  planId: number;
  weeklyTasks: WeeklyTaskEntity[];
  onBack: () => void;
  onFinished: (review: WeeklyReviewEntity) => void;
}

const EMOTIONAL_LEVELS = [
  { value: 1, label: 'Çok Yalnız / Kopuk', emoji: '🌧️', desc: 'İletişim kurmakta çok zorlandım' },
  { value: 2, label: 'Biraz Yabancılaşmış', emoji: '⛅', desc: 'Bazen içime çekilme ihtiyacı hissettim' },
  { value: 3, label: 'Dengeli / Normal', emoji: '🌤️', desc: 'Hem yalnızlık hem temas dengedeydi' },
  { value: 4, label: 'İletişim Canlı', emoji: '☀️', desc: 'Sevdiklerimle güzel paylaşımlar yaşadım' },
  { value: 5, label: 'Çok İyi & Bağlı', emoji: '🌈', desc: 'Güçlü bir aidiyet ve huzur duydum' },
];

const CHALLENGE_REASONS = [
  'Zaman yetersizliği / yoğunluk',
  'Sosyal çekingenlik / anksiyete',
  'Enerji düşüklüğü',
  'Ekran alışkanlığını kıramama',
  'İlk adımı atmaktan çekinme',
  'Karşı tarafın meşgul olması',
];

const SOCIAL_CHANGES = [
  'Kendimi daha açık ve rahat hissettim',
  'Sevdiklerimle samimi temasım arttı',
  'Ekran sonrası boşluk hissim azaldı',
  'İçsel huzurum ve farkındalığım yükseldi',
  'Belirgin bir fark hissetmedim',
];

const NEXT_GOALS = [
  'Daha fazla yüz yüze görüşme ve sohbet',
  'Akşamları ekrandan uzak kalma süresini artırma',
  'Eski dostlarla bağları canlandırma',
  'Açık havada doğa ve yürüyüş molaları',
  'Günün hissini düzenli not alma',
];

export const WeeklyReviewScreen: React.FC<WeeklyReviewScreenProps> = ({
  planId,
  weeklyTasks,
  onBack,
  onFinished,
}) => {
  const [step, setStep] = useState<number>(1); // 1 to 5
  const [emotionalRating, setEmotionalRating] = useState<number>(3);
  const [selectedHelpful, setSelectedHelpful] = useState<string[]>([]);
  const [selectedChallenges, setSelectedChallenges] = useState<string[]>([]);
  const [selectedReasons, setSelectedReasons] = useState<string[]>([]);
  const [socialChangeLabel, setSocialChangeLabel] = useState<string>(SOCIAL_CHANGES[0]);
  const [socialChangeNote, setSocialChangeNote] = useState<string>('');
  const [nextGoal, setNextGoal] = useState<string>(NEXT_GOALS[0]);
  const [customGoal, setCustomGoal] = useState<string>('');
  const [isEvaluating, setIsEvaluating] = useState<boolean>(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const allTasksCompleted = weeklyTasks.length > 0 && weeklyTasks.every((t) => t.isCompleted);

  const toggleItem = (list: string[], setList: (v: string[]) => void, item: string) => {
    if (list.includes(item)) {
      setList(list.filter((i) => i !== item));
    } else {
      setList([...list, item]);
    }
  };

  const handleSubmit = async () => {
    if (isEvaluating || !allTasksCompleted) return;
    setIsEvaluating(true);
    setSubmitError(null);

    try {
      const finalGoal = customGoal.trim() ? customGoal.trim() : nextGoal;
      const now = Date.now();
      const latestCheckIn = loadCheckIns()[0];
      const baseScore = latestCheckIn ? latestCheckIn.score : Math.max(15, 100 - emotionalRating * 15);

      const [aiReview, newPlanData] = await Promise.all([
        evaluateWeeklyReview(
          emotionalRating,
          selectedHelpful,
          selectedChallenges,
          selectedReasons,
          socialChangeLabel,
          finalGoal
        ),
        generateWeeklyPlan(baseScore, finalGoal, now),
      ]);

      const reviewEntity: WeeklyReviewEntity = {
        id: now,
        planId,
        weekString: getWeekString(),
        emotionalRating,
        helpfulTasksSummary: selectedHelpful.join(', '),
        challengingTasksSummary: selectedChallenges.join(', '),
        challengeReasons: selectedReasons.join(', '),
        socialChangeLabel,
        socialChangeNote,
        nextWeekGoal: finalGoal,
        aiReviewSummary: aiReview.summary + ' ' + aiReview.adviceForNextWeek,
        isDemo: false,
        createdAt: now,
      };

      const existingReviews = JSON.parse(
        localStorage.getItem('sp_weekly_reviews') || '[]'
      );
      localStorage.setItem(
        'sp_weekly_reviews',
        JSON.stringify([reviewEntity, ...existingReviews])
      );

      const newPlanId = now + 1;
      const newPlanEntity = {
        id: newPlanId,
        weekString: getWeekString(new Date(now)),
        startDate: now,
        endDate: now + 6 * 24 * 60 * 60 * 1000,
        mainGoal: newPlanData.mainGoal,
        focusArea: newPlanData.focusArea,
        status: 'ACTIVE' as const,
        isDemo: false,
        createdAt: now,
      };

      const newTasksEntities = newPlanData.tasks.map((t, idx) => ({
        id: newPlanId + idx + 1,
        planId: newPlanId,
        dayNumber: t.dayNumber,
        dayLabel: t.dayLabel,
        title: t.title,
        description: t.description,
        category: t.category,
        isCompleted: false,
      }));

      const existingPlans = JSON.parse(localStorage.getItem('sp_weekly_plans') || '[]');
      const updatedPlans = [
        newPlanEntity,
        ...existingPlans.map((p: any) => ({ ...p, status: 'COMPLETED' })),
      ];
      localStorage.setItem('sp_weekly_plans', JSON.stringify(updatedPlans));

      const existingTasks = JSON.parse(localStorage.getItem('sp_weekly_tasks') || '[]');
      localStorage.setItem(
        'sp_weekly_tasks',
        JSON.stringify([...newTasksEntities, ...existingTasks])
      );

      onFinished(reviewEntity);
    } catch (e) {
      console.error('Weekly review error:', e);
      setSubmitError('Değerlendirme kaydedilirken bir sorun oluştu. Lütfen tekrar dene.');
      setIsEvaluating(false);
    }
  };

  if (!allTasksCompleted) {
    const done = weeklyTasks.filter((t) => t.isCompleted).length;
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center text-center p-6 space-y-4">
        <div className="w-14 h-14 rounded-2xl bg-amber-100 dark:bg-amber-950 flex items-center justify-center text-amber-600 dark:text-amber-400">
          <Target className="w-7 h-7" />
        </div>
        <div className="space-y-1.5 max-w-sm">
          <h2 className="text-base font-extrabold text-slate-900 dark:text-slate-100">
            Önce Haftalık Görevleri Tamamla
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
            Haftalık değerlendirmeyi başlatabilmek için aktif programdaki tüm görevlerin tamamlanmış olması gerekiyor ({done} / {weeklyTasks.length}).
          </p>
        </div>
        <button
          type="button"
          onClick={onBack}
          className="px-5 py-2.5 rounded-xl bg-emerald-600 text-white font-bold text-xs hover:bg-emerald-700"
        >
          Programa Dön
        </button>
      </div>
    );
  }

  if (isEvaluating) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center text-center p-6 space-y-6">
        <div className="w-16 h-16 rounded-full border-4 border-emerald-200 dark:border-emerald-900 border-t-emerald-600 animate-spin" />
        <div className="space-y-2 max-w-sm">
          <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100">
            Haftalık Değerlendirmen Analiz Ediliyor...
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Deneyimlerin, fayda gördüğün adımlar ve zorlandığın noktalar yapay zeka tarafından inceleniyor.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-24 animate-in fade-in duration-200">
      {/* Header */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <button
            type="button"
            onClick={() => {
              if (step > 1) setStep((s) => s - 1);
              else onBack();
            }}
            className="w-10 h-10 rounded-2xl flex items-center justify-center bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-100"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>

          <span className="text-xs font-bold text-slate-500">
            5 Adımlı Değerlendirme • {step} / 5
          </span>

          <div className="w-10" />
        </div>

        {/* 5 Dots Indicator */}
        <div className="flex gap-2">
          {[1, 2, 3, 4, 5].map((s) => (
            <div
              key={s}
              className={`h-1.5 rounded-full flex-1 transition-all ${
                s <= step ? 'bg-emerald-600' : 'bg-slate-200 dark:bg-slate-800'
              }`}
            />
          ))}
        </div>
      </div>

      {/* STEP 1: Emotional Rating */}
      {step === 1 && (
        <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 shadow-sm space-y-5">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-600">
              1. Adım: Duygusal Durum
            </span>
            <h2 className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-slate-100">
              Bu hafta genel olarak kendini nasıl hissettin?
            </h2>
            <p className="text-xs text-slate-500">
              Sosyal bağların, yalnızlık hissin ve gün içi ruh halin.
            </p>
          </div>

          <div className="space-y-2.5">
            {EMOTIONAL_LEVELS.map((lvl) => {
              const isSelected = emotionalRating === lvl.value;
              return (
                <button
                  key={lvl.value}
                  type="button"
                  onClick={() => setEmotionalRating(lvl.value)}
                  className={`w-full p-4 rounded-2xl text-left border transition-all flex items-center justify-between ${
                    isSelected
                      ? 'bg-emerald-600 text-white border-emerald-600 shadow-sm'
                      : 'bg-slate-50 dark:bg-slate-800/40 text-slate-800 dark:text-slate-200 border-slate-200 dark:border-slate-800 hover:border-emerald-400'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <span className="text-2xl">{lvl.emoji}</span>
                    <div>
                      <div className="text-xs sm:text-sm font-bold">{lvl.label}</div>
                      <div
                        className={`text-[11px] ${
                          isSelected ? 'text-emerald-100' : 'text-slate-500 dark:text-slate-400'
                        }`}
                      >
                        {lvl.desc}
                      </div>
                    </div>
                  </div>
                  {isSelected && <Check className="w-5 h-5 stroke-[3] text-white" />}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* STEP 2: Helpful Tasks */}
      {step === 2 && (
        <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 shadow-sm space-y-5">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-600">
              2. Adım: Fayda Sağlayan Adımlar
            </span>
            <h2 className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-slate-100">
              Bu haftaki görevlerden sana en iyi gelenler hangileriydi?
            </h2>
            <p className="text-xs text-slate-500">
              Birden fazla seçenek belirleyebilirsin.
            </p>
          </div>

          <div className="space-y-2">
            {weeklyTasks.map((task) => {
              const isSelected = selectedHelpful.includes(task.title);
              return (
                <button
                  key={task.id}
                  type="button"
                  onClick={() => toggleItem(selectedHelpful, setSelectedHelpful, task.title)}
                  className={`w-full p-3.5 rounded-2xl text-left text-xs sm:text-sm font-semibold border transition-all flex items-center justify-between ${
                    isSelected
                      ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-500 text-emerald-900 dark:text-emerald-200'
                      : 'bg-slate-50 dark:bg-slate-800/40 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300'
                  }`}
                >
                  <span>{task.dayLabel}: {task.title}</span>
                  <div
                    className={`w-5 h-5 rounded-md flex items-center justify-center border ${
                      isSelected
                        ? 'bg-emerald-600 border-emerald-600 text-white'
                        : 'border-slate-300 dark:border-slate-600'
                    }`}
                  >
                    {isSelected && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* STEP 3: Challenges & Reasons */}
      {step === 3 && (
        <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 shadow-sm space-y-5">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-orange-600">
              3. Adım: Zorlanılan Noktalar
            </span>
            <h2 className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-slate-100">
              Zorlandığın görevler veya durumlar oldu mu?
            </h2>
            <p className="text-xs text-slate-500">
              Zorlanmak başarısızlık değil; ihtiyaçlarını tanımanın en doğal yoludur.
            </p>
          </div>

          {/* Reasons Multi-Select */}
          <div className="space-y-2">
            <span className="text-xs font-bold text-slate-700 dark:text-slate-300 block">
              Zorlanma Nedenleri:
            </span>
            <div className="flex flex-wrap gap-2">
              {CHALLENGE_REASONS.map((reason) => {
                const isSelected = selectedReasons.includes(reason);
                return (
                  <button
                    key={reason}
                    type="button"
                    onClick={() => toggleItem(selectedReasons, setSelectedReasons, reason)}
                    className={`text-xs font-semibold px-3 py-2 rounded-xl border transition-all ${
                      isSelected
                        ? 'bg-orange-500 text-white border-orange-500 shadow-xs'
                        : 'bg-slate-50 dark:bg-slate-800/50 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700'
                    }`}
                  >
                    {reason}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* STEP 4: Observed Social Change */}
      {step === 4 && (
        <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 shadow-sm space-y-5">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-600">
              4. Adım: Sosyal Değişim
            </span>
            <h2 className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-slate-100">
              Hafta boyunca çevrenle olan ilişkinde ne fark ettin?
            </h2>
          </div>

          <div className="space-y-2">
            {SOCIAL_CHANGES.map((chg) => {
              const isSelected = socialChangeLabel === chg;
              return (
                <button
                  key={chg}
                  type="button"
                  onClick={() => setSocialChangeLabel(chg)}
                  className={`w-full p-3.5 rounded-2xl text-left text-xs sm:text-sm font-semibold border transition-all flex items-center justify-between ${
                    isSelected
                      ? 'bg-emerald-600 text-white border-emerald-600 shadow-sm'
                      : 'bg-slate-50 dark:bg-slate-800/40 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-800'
                  }`}
                >
                  <span>{chg}</span>
                  {isSelected && <Check className="w-4 h-4 stroke-[3] text-white" />}
                </button>
              );
            })}
          </div>

          <div className="space-y-1.5 pt-2">
            <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
              Kendine dair küçük bir not eklemek ister misin?
            </label>
            <textarea
              value={socialChangeNote}
              onChange={(e) => setSocialChangeNote(e.target.value)}
              placeholder="Örn: Arkadaşımla kahve içmek günümü aydınlattı..."
              rows={2}
              className="w-full text-xs p-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/40 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>
        </div>
      )}

      {/* STEP 5: Next Week Goal */}
      {step === 5 && (
        <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 shadow-sm space-y-5">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-600">
              5. Adım: Gelecek Hafta Hedefi
            </span>
            <h2 className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-slate-100">
              Yeni haftanın 7 günlük programı hangi hedefe odaklansın?
            </h2>
          </div>

          <div className="space-y-2">
            {NEXT_GOALS.map((goal) => {
              const isSelected = nextGoal === goal;
              return (
                <button
                  key={goal}
                  type="button"
                  onClick={() => setNextGoal(goal)}
                  className={`w-full p-3.5 rounded-2xl text-left text-xs sm:text-sm font-semibold border transition-all flex items-center justify-between ${
                    isSelected
                      ? 'bg-emerald-600 text-white border-emerald-600 shadow-sm'
                      : 'bg-slate-50 dark:bg-slate-800/40 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-800'
                  }`}
                >
                  <span>{goal}</span>
                  {isSelected && <Check className="w-4 h-4 stroke-[3] text-white" />}
                </button>
              );
            })}
          </div>

          <div className="space-y-1.5 pt-2">
            <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
              Veya kendi özel hedefini yaz:
            </label>
            <input
              type="text"
              value={customGoal}
              onChange={(e) => setCustomGoal(e.target.value)}
              placeholder="Özel haftalık niyet veya hedefin..."
              className="w-full text-xs p-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/40 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>
        </div>
      )}

      {submitError && (
        <div className="p-3 rounded-2xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900 text-xs font-semibold text-rose-700 dark:text-rose-300">
          {submitError}
        </div>
      )}

      {/* Navigation Buttons */}
      <div className="flex items-center justify-between gap-3 pt-2">
        <button
          type="button"
          onClick={() => {
            if (step > 1) setStep((s) => s - 1);
            else onBack();
          }}
          className="py-3 px-5 rounded-2xl font-bold text-xs sm:text-sm bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200"
        >
          {step === 1 ? 'Vazgeç' : 'Önceki Adım'}
        </button>

        {step < 5 ? (
          <button
            type="button"
            onClick={() => setStep((s) => s + 1)}
            className="flex-1 py-3 px-5 rounded-2xl font-bold text-xs sm:text-sm bg-emerald-600 hover:bg-emerald-700 text-white flex items-center justify-center gap-2 shadow-md shadow-emerald-600/20"
          >
            Sonraki Adım
            <ArrowRight className="w-4 h-4" />
          </button>
        ) : (
          <button
            type="button"
            onClick={handleSubmit}
            className="flex-1 py-3 px-5 rounded-2xl font-bold text-xs sm:text-sm bg-emerald-600 hover:bg-emerald-700 text-white flex items-center justify-center gap-2 shadow-md shadow-emerald-600/20"
          >
            <Sparkles className="w-4 h-4" />
            Değerlendirmeyi Tamamla & Yeni Programı Al
          </button>
        )}
      </div>
    </div>
  );
};
