import type { ChallengeQuestion, QuestionCategory } from '../data/challengeQuestions';
import { CATEGORY_LABELS, COURSE_MODULES_BY_CATEGORY } from '../data/categoryLabels';
import { CHALLENGE_QUESTIONS } from '../data/challengeQuestions';

export interface UserAnswer {
  questionId: string;
  optionId?: string;
  optionIds?: string[];
  numericalValue?: string;
}

export interface CategoryPerformance {
  category: QuestionCategory;
  label: string;
  score: number;
  maxScore: number;
  percentage: number;
  strength: 'strong' | 'moderate' | 'weak';
  recommendedModules: Array<{ number: number; name: string }>;
}

export interface ScoreTier {
  tier: string;
  description: string;
  color: string;
}

export function scoreQuestion(question: ChallengeQuestion, answer: UserAnswer): number {
  if (!answer) return 0;

  switch (question.type) {
    case 'multiple_choice': {
      const correctOption = question.options?.find(o => o.isCorrect);
      return answer.optionId === correctOption?.id ? 10 : 0;
    }
    case 'numerical': {
      const val = parseFloat(answer.numericalValue || '');
      if (isNaN(val)) return 0;
      const { correctMin, correctMax } = question.numericalAnswer!;
      return val >= correctMin && val <= correctMax ? 10 : 0;
    }
    case 'multi_select': {
      const correctIds = question.options?.filter(o => o.isCorrect).map(o => o.id) ?? [];
      const incorrectIds = question.options?.filter(o => !o.isCorrect).map(o => o.id) ?? [];
      const selected = answer.optionIds ?? [];
      const correctSelected = selected.filter(id => correctIds.includes(id)).length;
      const incorrectSelected = selected.filter(id => incorrectIds.includes(id)).length;
      const pointsPerCorrect = 10 / correctIds.length;
      const raw = correctSelected * pointsPerCorrect - incorrectSelected * (pointsPerCorrect * 0.5);
      return Math.max(0, Math.min(10, Math.round(raw * 10) / 10));
    }
    default:
      return 0;
  }
}

export function computeTotalScore(questions: ChallengeQuestion[], answers: Record<string, UserAnswer>): number {
  return questions.reduce((sum, q) => {
    const ans = answers[q.id];
    return sum + (ans ? scoreQuestion(q, ans) : 0);
  }, 0);
}

export function getTier(score: number): ScoreTier {
  if (score >= 90) return { tier: 'BMS Master', description: "You're operating at a senior engineer level. Exceptional depth.", color: '#FFD700' };
  if (score >= 75) return { tier: 'BMS Pro', description: "Strong working knowledge — ready for advanced topics.", color: '#00FF88' };
  if (score >= 55) return { tier: 'BMS Practitioner', description: "Solid foundation — gaps are filling in.", color: '#00E5FF' };
  if (score >= 35) return { tier: 'BMS Apprentice', description: "You're learning — the course will accelerate you.", color: '#38BDF8' };
  return { tier: 'BMS Curious', description: "Great that you took the challenge — let's build your foundation.", color: '#FFB800' };
}

export function analyzeCategoryPerformance(
  answers: Record<string, UserAnswer>
): CategoryPerformance[] {
  const categories: QuestionCategory[] = ['soc_soh', 'thermal', 'charging', 'safety', 'pack_design'];
  return categories.map(cat => {
    const catQs = CHALLENGE_QUESTIONS.filter(q => q.category === cat);
    const score = catQs.reduce((s, q) => s + (answers[q.id] ? scoreQuestion(q, answers[q.id]) : 0), 0);
    const maxScore = catQs.length * 10;
    const pct = maxScore > 0 ? (score / maxScore) * 100 : 0;
    return {
      category: cat,
      label: CATEGORY_LABELS[cat],
      score,
      maxScore,
      percentage: Math.round(pct),
      strength: pct >= 75 ? 'strong' : pct >= 50 ? 'moderate' : 'weak',
      recommendedModules: COURSE_MODULES_BY_CATEGORY[cat],
    };
  });
}

export function getRecommendedModules(perf: CategoryPerformance[]): Array<{ number: number; name: string }> {
  return [...perf]
    .sort((a, b) => a.percentage - b.percentage)
    .slice(0, 3)
    .flatMap(p => p.recommendedModules)
    .slice(0, 3);
}
