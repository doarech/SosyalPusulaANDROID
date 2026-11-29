import type { QuestionResponse } from '../types';

const HIGH_LONELINESS_TERMS = [
  'kimsem yok',
  'hiç kimse',
  'hic kimse',
  'arkadaşım yok',
  'arkadasim yok',
  'çok yalnız',
  'cok yalniz',
  'yalnızım',
  'yalnizim',
  'yalnız',
  'yalniz',
  'izole',
  'kopuk',
  'boşluk',
  'bosluk',
  'dışlanmış',
  'dislanmis',
  'yabancılaş',
  'yabancilas',
  'anlaşılmıyor',
  'anlasilmiyor',
  'umutsuz',
  'çaresiz',
  'caresiz',
  'bunaldım',
  'bunaldim',
  'üzgün',
  'uzgun',
  'mutsuz',
  'terk edil',
  'kimse anlamıyor',
  'kimse anlamiyor',
  'konuşacak kimse',
  'konusacak kimse',
  'görüşmüyorum',
  'gorusmuyorum',
  'kötü hissediyorum',
  'kotu hissediyorum',
];

const LOW_LONELINESS_TERMS = [
  'yalnız değilim',
  'yalniz degilim',
  'çok iyi',
  'cok iyi',
  'anlaşıldım',
  'anlasildim',
  'dinlendi',
  'güvendeyim',
  'guvendeyim',
  'destek',
  'samimi',
  'dostlarım',
  'dostlarim',
  'arkadaşlarım',
  'arkadaslarim',
  'mutluyum',
  'huzurlu',
  'aidiyet',
  'paylaşıyorum',
  'paylasiyorum',
  'seviliyorum',
  'yanımda',
  'yanimda',
  'keyifli',
];

const DISTRESS_TERMS = [
  'umutsuz',
  'çaresiz',
  'caresiz',
  'dayanamıyorum',
  'dayanamiyorum',
  'yaşamak istem',
  'yasamak istem',
  'zarar ver',
  'kimsem yok',
  'çok kötüyüm',
  'cok kotuyum',
];

function normalizeTr(text: string): string {
  return text.toLocaleLowerCase('tr-TR').trim();
}

/**
 * Evaluates a free-text Turkish answer on a 0..4 loneliness point scale
 * (0 = strong connection, 4 = severe loneliness). Returns null if empty/meaningless.
 */
export function scoreFreeTextLoneliness(rawText: string): number | null {
  const text = normalizeTr(rawText);
  if (!text || text === 'cevap belirtilmedi' || text.length < 3) {
    return null;
  }

  let highHits = 0;
  let lowHits = 0;

  for (const term of LOW_LONELINESS_TERMS) {
    if (text.includes(term)) {
      lowHits += 1;
    }
  }

  for (const term of HIGH_LONELINESS_TERMS) {
    if (text.includes(term)) {
      // Avoid double-counting "yalnız" inside "yalnız değilim"
      if ((term === 'yalnız' || term === 'yalniz') && (text.includes('yalnız değil') || text.includes('yalniz degil'))) {
        continue;
      }
      highHits += 1;
    }
  }

  if (highHits === 0 && lowHits === 0) {
    return 2.0; // Neutral informative text
  }

  const net = highHits * 1.4 - lowHits * 1.3;
  // Center at 2.0, scale cleanly to [0, 4]
  const points = Math.min(4, Math.max(0, 2.0 + net));
  return Math.round(points * 10) / 10;
}

/**
 * Calibrated loneliness score calculation (0 - 100)
 * 0: Best social connection / lowest loneliness
 * 100: Maximum loneliness / isolation
 */
export function calculateHeuristicScore(
  responses: QuestionResponse[],
  screenHours: number = 0,
  userNotes: string = ''
): number {
  let rawSum = 0;
  let itemCount = 0;

  for (const r of responses) {
    if (
      r.selectedOptionIndex !== null &&
      r.selectedOptionIndex >= 0 &&
      r.selectedOptionIndex <= 4
    ) {
      const idx = r.selectedOptionIndex;
      // Positive question: index 4 (Her zaman) = 0 loneliness, index 0 = 4 loneliness
      // Negative question: index 0 (Hiç) = 0 loneliness, index 4 = 4 loneliness
      const basePoints = r.question.isPositive ? 4 - idx : idx;
      const notePoints = scoreFreeTextLoneliness(r.customNote || '');
      const combined = notePoints !== null ? basePoints * 0.8 + notePoints * 0.2 : basePoints;
      rawSum += combined;
      itemCount += 1;
    } else {
      const combinedText = [r.answerText, r.customNote].filter(Boolean).join(' ');
      const freePoints = scoreFreeTextLoneliness(combinedText);
      if (freePoints !== null) {
        rawSum += freePoints;
        itemCount += 1;
      }
    }
  }

  const noteLevel = scoreFreeTextLoneliness(userNotes);
  if (noteLevel !== null) {
    rawSum += noteLevel;
    itemCount += 1;
  }

  if (itemCount === 0) {
    return 25;
  }

  const maxPossible = itemCount * 4;
  const ratio = rawSum / maxPossible; // 0.0 to 1.0

  // Base score 0 to 88
  const baseScore = Math.round(ratio * 88);

  // Screen time modifier: > 4 hours gently adds 3-12 pts, < 2 hours subtracts 4 pts
  let screenMod = 0;
  if (screenHours > 7.5) {
    screenMod = 12;
  } else if (screenHours > 5.5) {
    screenMod = 7;
  } else if (screenHours > 4.0) {
    screenMod = 3;
  } else if (screenHours < 2.0 && screenHours > 0) {
    screenMod = -4;
  }

  return Math.min(100, Math.max(0, baseScore + screenMod));
}

export function getScoreLevelLabel(score: number): string {
  if (score <= 25) return 'Düşük Yalnızlık (İyi)';
  if (score <= 50) return 'Orta Seviye';
  if (score <= 75) return 'Yüksek Yalnızlık';
  return 'Şiddetli Yalnızlık';
}

export function hasDistressSignals(
  score: number,
  userNotes: string = '',
  responses: QuestionResponse[] = []
): boolean {
  if (score >= 76) return true;
  const allText = normalizeTr(
    [userNotes, ...responses.map((r) => `${r.answerText || ''} ${r.customNote || ''}`)].join(' ')
  );
  return DISTRESS_TERMS.some((term) => allText.includes(term));
}
