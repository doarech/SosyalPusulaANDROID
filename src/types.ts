export interface CheckInEntity {
  id: number;
  weekString: string;       // e.g. "2026-W42"
  timestamp: number;
  score: number;            // 0 - 100 scale (0 = minimum loneliness/best connection, 100 = extreme isolation)
  screenHours: number;      // Daily average screen hours
  aiSummary: string;        // Empathetic personal summary
  levelLabel: string;       // "Düşük Yalnızlık (İyi)", "Orta Seviye", "Yüksek Yalnızlık", "Şiddetli Yalnızlık"
  motivationQuote: string;  // Inspirational quote
  motivationAuthor: string; // Author of the quote
  analysisSource?: 'gemini' | 'local';
  isDemo?: boolean;
}

export interface DailyTaskEntity {
  id: number;
  checkInId: number;
  title: string;
  category: 'Sosyal' | 'Dijital Detoks' | 'Aktivite' | 'İlk Adım';
  isCompleted: boolean;
  dateString: string;
  userReflection?: string;
}

export interface WeeklyPlanEntity {
  id: number;
  weekString: string;       // e.g. "2026-W44"
  startDate: number;        // Epoch ms
  endDate: number;          // Epoch ms
  mainGoal: string;         // Central objective for the week
  focusArea: string;        // e.g. "Sosyal Bağlar", "Dijital Farkındalık", "İçten Sohbetler"
  status: 'ACTIVE' | 'COMPLETED';
  isDemo?: boolean;
  createdAt: number;
}

export interface WeeklyTaskEntity {
  id: number;
  planId: number;
  dayNumber: number;        // 1 to 7
  dayLabel: string;         // e.g. "1. Gün - Pazartesi"
  title: string;
  description: string;
  category: 'Sosyal' | 'Dijital Detoks' | 'Aktivite' | 'İlk Adım';
  isCompleted: boolean;
  completedAt?: number | null;
  userReflection?: string;
}

export interface WeeklyReviewEntity {
  id: number;
  planId: number;
  weekString: string;
  emotionalRating: number;           // 1 to 5 (1 = Çok Yalnız/Kopuk, 5 = Çok İyi/Bağlı)
  helpfulTasksSummary: string;       // Summary or list of helpful tasks
  challengingTasksSummary: string;   // Summary of challenging tasks
  challengeReasons: string;          // Selected challenge reasons
  socialChangeLabel: string;         // "Belirgin güçlendi", "Daha açık hissettim", etc.
  socialChangeNote: string;          // User free text note
  nextWeekGoal: string;              // Selected priority goal for next week
  aiReviewSummary: string;           // Empathetic AI evaluation of this review
  isDemo?: boolean;
  createdAt: number;
}

export interface DynamicQuestion {
  id: number;
  text: string;
  isPositive: boolean; // true = social connection; false = isolation/loneliness
  options: string[];
}

export interface QuestionResponse {
  question: DynamicQuestion;
  selectedOptionIndex: number | null; // 0 to 4, or null if custom free text
  answerText: string;
  customNote: string;
}

export interface GeneratedTask {
  title: string;
  category: 'Sosyal' | 'Dijital Detoks' | 'Aktivite' | 'İlk Adım';
}

export interface AiAnalysisResult {
  score: number;
  levelLabel: string;
  summary: string;
  motivationQuote: string;
  motivationAuthor: string;
  tasks: GeneratedTask[];
  analysisSource?: 'gemini' | 'local';
}

export interface GeneratedWeeklyTask {
  dayNumber: number;
  dayLabel: string;
  title: string;
  description: string;
  category: 'Sosyal' | 'Dijital Detoks' | 'Aktivite' | 'İlk Adım';
}

export interface GeneratedWeeklyPlan {
  mainGoal: string;
  focusArea: string;
  tasks: GeneratedWeeklyTask[];
}

export interface GeneratedReviewSummary {
  summary: string;
  adviceForNextWeek: string;
  encouragement: string;
}

export interface LogoConcept {
  id: number;
  title: string;
  subtitle: string;
  description: string;
  tags: string[];
  imageSrc: string;
}
