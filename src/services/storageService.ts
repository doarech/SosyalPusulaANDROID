import {
  CheckInEntity,
  DailyTaskEntity,
  WeeklyPlanEntity,
  WeeklyTaskEntity,
  WeeklyReviewEntity,
  QuestionResponse,
} from '../types';
import {
  evaluateLoneliness,
  generateWeeklyPlan,
  evaluateWeeklyReview,
} from './aiService';

const KEY_CHECK_INS = 'sp_check_ins';
const KEY_WEEKLY_PLANS = 'sp_weekly_plans';
const KEY_WEEKLY_TASKS = 'sp_weekly_tasks';
const KEY_WEEKLY_REVIEWS = 'sp_weekly_reviews';
const KEY_DARK_MODE = 'sp_dark_mode';
const KEY_SHOW_MOTIVATION = 'sp_show_motivation';
const KEY_SELECTED_LOGO = 'sp_selected_logo';
const KEY_DEMO_DELETED = 'sp_demo_deleted';

export function getWeekString(date = new Date()): string {
  const d = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
  const dayNum = d.getUTCDay() || 7;
  d.setUTCDate(d.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
  const weekNo = Math.ceil((((d.getTime() - yearStart.getTime()) / 86400000) + 1) / 7);
  return `${d.getUTCFullYear()}-W${weekNo}`;
}

export function formatWeekLabel(weekStr: string): string {
  try {
    const parts = weekStr.split('-W');
    if (parts.length === 2) {
      return `${parts[1]}. Hafta`;
    }
    return weekStr;
  } catch {
    return weekStr;
  }
}

const TURKISH_WEEKDAYS_FULL = [
  'Pazar',
  'Pazartesi',
  'Salı',
  'Çarşamba',
  'Perşembe',
  'Cuma',
  'Cumartesi',
];

const TURKISH_WEEKDAYS_SHORT = [
  'Paz',
  'Pzt',
  'Sal',
  'Çar',
  'Per',
  'Cum',
  'Cmt',
];

const TURKISH_MONTHS_SHORT = [
  'Oca',
  'Şub',
  'Mar',
  'Nis',
  'May',
  'Haz',
  'Tem',
  'Ağu',
  'Eyl',
  'Eki',
  'Kas',
  'Ara',
];

export function getPlanDayDate(startDateMs: number, dayNumber: number): Date {
  const d = new Date(startDateMs);
  d.setHours(0, 0, 0, 0);
  d.setDate(d.getDate() + (dayNumber - 1));
  return d;
}

export function getPlanDayShortLabel(startDateMs: number, dayNumber: number): string {
  const d = getPlanDayDate(startDateMs, dayNumber);
  return TURKISH_WEEKDAYS_SHORT[d.getDay()];
}

export function getPlanDayFullLabel(startDateMs: number, dayNumber: number): string {
  const d = getPlanDayDate(startDateMs, dayNumber);
  return TURKISH_WEEKDAYS_FULL[d.getDay()];
}

export function getPlanDayShortDate(startDateMs: number, dayNumber: number): string {
  const d = getPlanDayDate(startDateMs, dayNumber);
  return `${d.getDate()} ${TURKISH_MONTHS_SHORT[d.getMonth()]}`;
}

export function getPlanDateRangeLabel(startDateMs: number): string {
  return `${getPlanDayShortDate(startDateMs, 1)} - ${getPlanDayShortDate(startDateMs, 7)}`;
}

export function getCurrentPlanDayNumber(startDateMs?: number): number {
  if (!startDateMs) return 1;
  const start = new Date(startDateMs);
  start.setHours(0, 0, 0, 0);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const diffDays = Math.floor((today.getTime() - start.getTime()) / (24 * 60 * 60 * 1000)) + 1;
  return Math.max(1, Math.min(7, diffDays));
}

export function getCurrentDayNumber(): number {
  const day = new Date().getDay(); // 0 is Sunday, 1 is Monday...
  return day === 0 ? 7 : day;
}

export function calculateCorrelation(checkIns: CheckInEntity[]): number | null {
  if (checkIns.length < 5) return null;

  const n = checkIns.length;
  const x = checkIns.map((c) => c.screenHours);
  const y = checkIns.map((c) => c.score);

  const sumX = x.reduce((a, b) => a + b, 0);
  const sumY = y.reduce((a, b) => a + b, 0);

  const sumXSquare = x.reduce((a, b) => a + b * b, 0);
  const sumYSquare = y.reduce((a, b) => a + b * b, 0);

  let sumXY = 0;
  for (let i = 0; i < n; i++) {
    sumXY += x[i] * y[i];
  }

  const numerator = n * sumXY - sumX * sumY;
  const denominatorPart1 = n * sumXSquare - sumX * sumX;
  const denominatorPart2 = n * sumYSquare - sumY * sumY;

  const denominator = Math.sqrt(denominatorPart1 * denominatorPart2);
  if (denominator === 0) return 0;
  const res = numerator / denominator;
  return Math.max(-1, Math.min(1, res));
}

// Initial Seed Data
export function seedInitialDataIfEmpty() {
  const demoDeleted = localStorage.getItem(KEY_DEMO_DELETED) === 'true';
  if (demoDeleted) return;

  const existingCheckIns = localStorage.getItem(KEY_CHECK_INS);
  if (!existingCheckIns || JSON.parse(existingCheckIns).length === 0) {
    const now = Date.now();
    const oneWeek = 7 * 24 * 60 * 60 * 1000;

    const sampleCheckIns: CheckInEntity[] = [
      {
        id: 5,
        weekString: '2026-W44',
        timestamp: now,
        score: 28,
        screenHours: 3.5,
        aiSummary: 'Sosyal hayatında dengeli bir dönemdesin. Sevdiklerinle yapacağın küçük paylaşımlar sana çok iyi gelecektir.',
        levelLabel: 'Orta Seviye',
        motivationQuote: 'Yalnız kalma cesaretini gösteremeyen insan, başkalarıyla da sahici bir bağ kuramaz.',
        motivationAuthor: 'Erich Fromm',
        isDemo: true,
      },
      {
        id: 4,
        weekString: '2026-W43',
        timestamp: now - 3 * 24 * 60 * 60 * 1000,
        score: 22,
        screenHours: 2.9,
        aiSummary: 'Harika bir sosyal bağ gücün var! Kendini ait hissettiğin ve huzur bulduğun bir hafta geride kaldı.',
        levelLabel: 'Düşük Yalnızlık (İyi)',
        motivationQuote: 'Dostluk, iki bedende yaşayan tek bir ruhtur.',
        motivationAuthor: 'Aristoteles',
        isDemo: true,
      },
      {
        id: 3,
        weekString: '2026-W42',
        timestamp: now - oneWeek,
        score: 35,
        screenHours: 3.8,
        aiSummary: 'Düzenli açık hava yürüyüşleri ve derin sohbetlerle yalnızlık hissin belirgin bir düşüş kaydetti.',
        levelLabel: 'Orta Seviye',
        motivationQuote: 'Bir insanı sevmekle başlar her şey.',
        motivationAuthor: 'Sait Faik Abasıyanık',
        isDemo: true,
      },
      {
        id: 2,
        weekString: '2026-W41',
        timestamp: now - oneWeek * 2,
        score: 48,
        screenHours: 4.8,
        aiSummary: 'Arkadaşlarınla kurduğun kısa sohbetler ve ekran molaları sosyal dengene belirgin bir ferahlık kattı.',
        levelLabel: 'Orta Seviye',
        motivationQuote: 'Karanlığa küfredeceğine bir mum yak.',
        motivationAuthor: 'Konfüçyüs',
        isDemo: true,
      },
      {
        id: 1,
        weekString: '2026-W40',
        timestamp: now - oneWeek * 3,
        score: 62,
        screenHours: 6.5,
        aiSummary: 'Hafta boyunca yoğun ekran kullanımı ve azalan yüz yüze temas nedeniyle yalnızlık skoru biraz yüksek seyretti.',
        levelLabel: 'Yüksek Yalnızlık',
        motivationQuote: 'İnsan, insanın kurdu değil; insan, insanın sığınağıdır.',
        motivationAuthor: 'Cemil Meriç',
        isDemo: true,
      },
    ];

    localStorage.setItem(KEY_CHECK_INS, JSON.stringify(sampleCheckIns));

    // Seed Active Demo Weekly Plan starting 2 days ago (so Day 3 is today)
    const demoStart = now - 2 * 24 * 60 * 60 * 1000;
    const demoPlan: WeeklyPlanEntity = {
      id: 101,
      weekString: getWeekString(new Date(demoStart)),
      startDate: demoStart,
      endDate: demoStart + 6 * 24 * 60 * 60 * 1000,
      mainGoal: 'Bu hafta sevdiklerinle daha derin ve anlamlı bağlar inşa et.',
      focusArea: 'Sosyal Bağlar & İletişim',
      status: 'ACTIVE',
      isDemo: true,
      createdAt: demoStart,
    };
    localStorage.setItem(KEY_WEEKLY_PLANS, JSON.stringify([demoPlan]));

    const demoWeeklyTasks: WeeklyTaskEntity[] = [
      {
        id: 1,
        planId: 101,
        dayNumber: 1,
        dayLabel: `1. Gün - ${getPlanDayFullLabel(demoStart, 1)}`,
        title: 'Günün hissini tek bir cümleye dök.',
        description: 'Günün sonunda seni en çok düşündüren duyguyu not alarak farkındalık oluştur.',
        category: 'İlk Adım',
        isCompleted: true,
        completedAt: demoStart + 4 * 60 * 60 * 1000,
      },
      {
        id: 2,
        planId: 101,
        dayNumber: 2,
        dayLabel: `2. Gün - ${getPlanDayFullLabel(demoStart, 2)}`,
        title: 'Eski bir dosta kısa bir mesaj at.',
        description: "Sadece 'Nasılsın, aklıma geldin' demek bile aranızdaki bağı canlandırır.",
        category: 'Sosyal',
        isCompleted: true,
        completedAt: now - 1 * 24 * 60 * 60 * 1000,
      },
      {
        id: 3,
        planId: 101,
        dayNumber: 3,
        dayLabel: `3. Gün - ${getPlanDayFullLabel(demoStart, 3)}`,
        title: 'Akşam yemeğinde telefonu masadan uzak tut.',
        description: 'Yemek yerken ekran yerine anın tadına ve çevrendekilere odaklan.',
        category: 'Dijital Detoks',
        isCompleted: false,
      },
      {
        id: 4,
        planId: 101,
        dayNumber: 4,
        dayLabel: `4. Gün - ${getPlanDayFullLabel(demoStart, 4)}`,
        title: 'Günün içinde birine içten teşekkür et.',
        description: 'Çalışma arkadaşına, ailene veya bir esnafa samimi bir tebessümle teşekkür et.',
        category: 'Sosyal',
        isCompleted: false,
      },
      {
        id: 5,
        planId: 101,
        dayNumber: 5,
        dayLabel: `5. Gün - ${getPlanDayFullLabel(demoStart, 5)}`,
        title: 'İlgi duyduğun bir konuyu biriyle paylaş.',
        description: 'Okuduğun bir yazıyı ya da sevdiğin bir müziği bir yakınına öner.',
        category: 'Aktivite',
        isCompleted: false,
      },
      {
        id: 6,
        planId: 101,
        dayNumber: 6,
        dayLabel: `6. Gün - ${getPlanDayFullLabel(demoStart, 6)}`,
        title: 'Açık havada ekransız 20 dakika geçir.',
        description: 'Sakin bir parkta yürüyerek etraftaki sesleri ve ortamı fark et.',
        category: 'Aktivite',
        isCompleted: false,
      },
      {
        id: 7,
        planId: 101,
        dayNumber: 7,
        dayLabel: `7. Gün - ${getPlanDayFullLabel(demoStart, 7)}`,
        title: 'Haftalık değerlendirmeni tamamla.',
        description: 'Bu hafta sana nelerin iyi geldiğini 5 adımlı rehberle gözden geçir.',
        category: 'İlk Adım',
        isCompleted: false,
      },
    ];
    localStorage.setItem(KEY_WEEKLY_TASKS, JSON.stringify(demoWeeklyTasks));
  }
}

export function loadCheckIns(): CheckInEntity[] {
  const data = localStorage.getItem(KEY_CHECK_INS);
  const parsed: CheckInEntity[] = data ? JSON.parse(data) : [];
  return parsed.sort((a, b) => b.timestamp - a.timestamp);
}

export function saveCheckIn(checkIn: CheckInEntity): void {
  const current = loadCheckIns();
  const updated = [checkIn, ...current.filter((c) => c.id !== checkIn.id)];
  localStorage.setItem(KEY_CHECK_INS, JSON.stringify(updated));
}

export function deleteCheckIn(id: number): void {
  const current = loadCheckIns();
  const updated = current.filter((c) => c.id !== id);
  localStorage.setItem(KEY_CHECK_INS, JSON.stringify(updated));
}

export function loadWeeklyPlans(): WeeklyPlanEntity[] {
  const data = localStorage.getItem(KEY_WEEKLY_PLANS);
  return data ? JSON.parse(data) : [];
}

export function loadActiveWeeklyPlan(): WeeklyPlanEntity | null {
  const plans = loadWeeklyPlans();
  return plans.find((p) => p.status === 'ACTIVE') || plans[0] || null;
}

export function loadWeeklyTasks(planId?: number): WeeklyTaskEntity[] {
  const data = localStorage.getItem(KEY_WEEKLY_TASKS);
  const tasks: WeeklyTaskEntity[] = data ? JSON.parse(data) : [];
  if (planId !== undefined) {
    return tasks.filter((t) => t.planId === planId);
  }
  return tasks;
}

export function toggleWeeklyTask(taskId: number, isCompleted: boolean): void {
  const tasks = loadWeeklyTasks();
  const updated = tasks.map((t) =>
    t.id === taskId
      ? { ...t, isCompleted, completedAt: isCompleted ? Date.now() : null }
      : t
  );
  localStorage.setItem(KEY_WEEKLY_TASKS, JSON.stringify(updated));
}

export function saveWeeklyTaskReflection(taskId: number, reflection: string): void {
  const tasks = loadWeeklyTasks();
  const updated = tasks.map((t) =>
    t.id === taskId ? { ...t, userReflection: reflection } : t
  );
  localStorage.setItem(KEY_WEEKLY_TASKS, JSON.stringify(updated));
}

export function loadWeeklyReviews(): WeeklyReviewEntity[] {
  const data = localStorage.getItem(KEY_WEEKLY_REVIEWS);
  return data ? JSON.parse(data) : [];
}

export function deleteDemoData(): void {
  localStorage.removeItem(KEY_CHECK_INS);
  localStorage.removeItem(KEY_WEEKLY_PLANS);
  localStorage.removeItem(KEY_WEEKLY_TASKS);
  localStorage.removeItem(KEY_WEEKLY_REVIEWS);
  localStorage.setItem(KEY_DEMO_DELETED, 'true');
}

export function getPreferences() {
  const darkVal = localStorage.getItem(KEY_DARK_MODE);
  const isDark = darkVal !== null ? darkVal === 'true' : null;
  const showMotivation = localStorage.getItem(KEY_SHOW_MOTIVATION) !== 'false';
  const logoId = Number(localStorage.getItem(KEY_SELECTED_LOGO) || '1');

  return { isDark, showMotivation, logoId };
}

export function savePreferences(prefs: {
  isDark?: boolean | null;
  showMotivation?: boolean;
  logoId?: number;
}) {
  if (prefs.isDark !== undefined) {
    if (prefs.isDark === null) {
      localStorage.removeItem(KEY_DARK_MODE);
    } else {
      localStorage.setItem(KEY_DARK_MODE, String(prefs.isDark));
    }
  }
  if (prefs.showMotivation !== undefined) {
    localStorage.setItem(KEY_SHOW_MOTIVATION, String(prefs.showMotivation));
  }
  if (prefs.logoId !== undefined) {
    localStorage.setItem(KEY_SELECTED_LOGO, String(prefs.logoId));
  }
}
