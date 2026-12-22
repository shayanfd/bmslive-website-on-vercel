import type { UserAnswer } from './challengeScoring';

const STORAGE_KEY = 'bms-challenge-v1';
const COMPLETED_KEY = 'bms-challenge-completed';
const SEVEN_DAYS = 7 * 24 * 60 * 60 * 1000;

export interface SavedProgress {
  answers: Record<string, UserAnswer>;
  currentQuestionIndex: number;
  timestamp: number;
}

export function saveProgress(answers: Record<string, UserAnswer>, idx: number): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify({ answers, currentQuestionIndex: idx, timestamp: Date.now() }));
}

export function loadProgress(): SavedProgress | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const data = JSON.parse(raw) as SavedProgress;
    if (Date.now() - data.timestamp > SEVEN_DAYS) { localStorage.removeItem(STORAGE_KEY); return null; }
    return data;
  } catch { return null; }
}

export function clearProgress(): void {
  localStorage.removeItem(STORAGE_KEY);
}

export function markCompleted(): void {
  localStorage.setItem(COMPLETED_KEY, '1');
}

export function isCompleted(): boolean {
  return localStorage.getItem(COMPLETED_KEY) === '1';
}
