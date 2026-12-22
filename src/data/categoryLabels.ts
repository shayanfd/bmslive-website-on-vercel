import type { QuestionCategory } from './challengeQuestions';

export const CATEGORY_LABELS: Record<QuestionCategory, string> = {
  soc_soh: 'SOC / SOH',
  thermal: 'Thermal Management',
  charging: 'Charging',
  safety: 'Safety',
  pack_design: 'Pack Design',
};

export const CATEGORY_COLORS: Record<QuestionCategory, string> = {
  soc_soh: '#38BDF8',
  thermal: '#FFB800',
  charging: '#00FF88',
  safety: '#FF3B3B',
  pack_design: '#9B59B6',
};

export const COURSE_MODULES_BY_CATEGORY: Record<QuestionCategory, Array<{ number: number; name: string }>> = {
  soc_soh: [
    { number: 3, name: 'SOC & SOH Estimation Algorithms' },
    { number: 5, name: 'Battery Aging & Health Modeling' },
  ],
  thermal: [
    { number: 4, name: 'Thermal Management Strategies' },
  ],
  charging: [
    { number: 6, name: 'ISO 15118 & CCS Communication' },
    { number: 7, name: 'Fast Charging Algorithms' },
  ],
  safety: [
    { number: 8, name: 'BMS Safety & Fault Protection' },
  ],
  pack_design: [
    { number: 1, name: 'Pack Architecture & Topology' },
    { number: 2, name: 'Cell Selection & Chemistry' },
  ],
};
