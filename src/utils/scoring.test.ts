import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateHeuristicScore,
  getScoreLevelLabel,
  hasDistressSignals,
  scoreFreeTextLoneliness,
} from './scoring';
import type { DynamicQuestion, QuestionResponse } from '../types';

const samplePositiveQ: DynamicQuestion = {
  id: 1,
  text: 'Bu hafta sevdiklerinle konuşurken anlaşıldığını hissettin mi?',
  isPositive: true,
  options: ['Hiç', 'Pek değil', 'Kısmen', 'Çoğunlukla', 'Tamamen'],
};

const sampleNegativeQ: DynamicQuestion = {
  id: 2,
  text: 'Günün sonunda kendini kopuk hissettiğin oldu mu?',
  isPositive: false,
  options: ['Hiç', 'Nadir', 'Ara sıra', 'Sık sık', 'Her gün'],
};

test('option-based scoring accurately distinguishes low vs high loneliness', () => {
  const lowResponses: QuestionResponse[] = [
    { question: samplePositiveQ, selectedOptionIndex: 4, answerText: 'Tamamen', customNote: '' },
    { question: sampleNegativeQ, selectedOptionIndex: 0, answerText: 'Hiç', customNote: '' },
  ];
  const highResponses: QuestionResponse[] = [
    { question: samplePositiveQ, selectedOptionIndex: 0, answerText: 'Hiç', customNote: '' },
    { question: sampleNegativeQ, selectedOptionIndex: 4, answerText: 'Her gün', customNote: '' },
  ];

  const lowScore = calculateHeuristicScore(lowResponses, 1.5);
  const highScore = calculateHeuristicScore(highResponses, 8.0);

  assert.equal(lowScore, 0);
  assert.equal(highScore, 100);
  assert.equal(getScoreLevelLabel(lowScore), 'Düşük Yalnızlık (İyi)');
  assert.equal(getScoreLevelLabel(highScore), 'Şiddetli Yalnızlık');
});

test('free-text response indicating loneliness is scored high instead of defaulting to 25', () => {
  const freeTextResponses: QuestionResponse[] = [
    {
      question: samplePositiveQ,
      selectedOptionIndex: null,
      answerText: 'Kendimi çok yalnız ve izole hissediyorum, kimsem yok.',
      customNote: '',
    },
  ];

  const score = calculateHeuristicScore(freeTextResponses, 5.0);
  assert.ok(score >= 70, `Expected high loneliness score >= 70, got ${score}`);
});

test('free-text response indicating strong support scores low', () => {
  const pts = scoreFreeTextLoneliness('Yalnız değilim, dostlarım yanımda ve çok huzurluyum.');
  assert.ok(pts !== null && pts <= 1.0, `Expected low loneliness points <= 1.0, got ${pts}`);
});

test('distress signals trigger support guidance at severe scores or distress keywords', () => {
  assert.equal(hasDistressSignals(78, ''), true);
  assert.equal(hasDistressSignals(45, 'Çok çaresiz ve umutsuz hissediyorum'), true);
  assert.equal(hasDistressSignals(30, 'Bugün arkadaşımla kahve içtim'), false);
});
