// OCV-SOC lookup tables for 3 chemistries
// Each entry: [voltage (V), SOC (%)]

export const OCV_SOC_NMC: Array<[number, number]> = [
  [3.00, 0], [3.20, 5], [3.40, 10], [3.50, 15], [3.55, 20], [3.60, 25], [3.63, 30],
  [3.66, 35], [3.68, 40], [3.70, 45], [3.72, 50], [3.75, 55], [3.79, 60], [3.84, 65],
  [3.89, 70], [3.94, 75], [3.99, 80], [4.04, 85], [4.10, 90], [4.15, 95], [4.20, 100],
];

export const OCV_SOC_LFP: Array<[number, number]> = [
  [2.50, 0], [2.90, 5], [3.15, 10], [3.22, 20], [3.25, 30], [3.27, 40], [3.28, 50],
  [3.29, 60], [3.30, 70], [3.32, 80], [3.35, 90], [3.45, 95], [3.60, 100],
];

export const OCV_SOC_NCA: Array<[number, number]> = [
  [3.00, 0], [3.25, 5], [3.45, 10], [3.55, 20], [3.62, 30], [3.68, 40], [3.74, 50],
  [3.80, 60], [3.86, 70], [3.95, 80], [4.05, 90], [4.15, 95], [4.20, 100],
];

export type ChemistryKey = 'NMC' | 'LFP' | 'NCA';

export const OCV_TABLES: Record<ChemistryKey, Array<[number, number]>> = {
  NMC: OCV_SOC_NMC,
  LFP: OCV_SOC_LFP,
  NCA: OCV_SOC_NCA,
};
