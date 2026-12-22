import { CELL_LIBRARY } from '../data/cellLibrary';
import { computePackSpecs } from './packCalculations';
import { validateDesign } from './designValidation';
import type { UseCaseRequirements } from '../data/useCaseRequirements';

export interface DesignSuggestion {
  id: string;
  title: string;
  cellId: string;
  s: number;
  p: number;
  summary: string;
  tradeoffs: string[];
  fixes: string[];
}

export function generateSuggestions(
  currentCellId: string,
  currentS: number,
  currentP: number,
  useCase: UseCaseRequirements
): DesignSuggestion[] {
  const suggestions: DesignSuggestion[] = [];
  const currentCell = CELL_LIBRARY.find(c => c.id === currentCellId);
  if (!currentCell) return [];

  // Suggestion 1: Increase parallel count on same cell
  const newP = Math.min(20, currentP * 3);
  const s1Pack = computePackSpecs(currentCell, currentS, newP);
  const s1Results = validateDesign(s1Pack, currentCell, useCase);
  const s1Passes = s1Results.filter(r => r.status === 'pass').length;
  suggestions.push({
    id: 'increase_parallel',
    title: `${currentS}s${newP}p with ${currentCell.model}`,
    cellId: currentCellId,
    s: currentS,
    p: newP,
    summary: `${s1Passes}/${s1Results.length} criteria met`,
    tradeoffs: [
      `Total cells: ${currentS * currentP} → ${currentS * newP} (${newP / currentP}× more)`,
      `Mass: ${(currentS * currentP * currentCell.massKg).toFixed(0)} → ${s1Pack.massKg.toFixed(0)} kg`,
      `Cost: $${(currentS * currentP * currentCell.approxCostUSD).toFixed(0)} → $${s1Pack.costUsd.toFixed(0)}`,
    ],
    fixes: ['Significantly higher current capability', `Peak power: ${(s1Pack.maxPulsePowerW / 1000).toFixed(1)} kW`],
  });

  // Suggestion 2: Switch to Tesla 4680
  if (currentCellId !== 'tesla-4680') {
    const cell4680 = CELL_LIBRARY.find(c => c.id === 'tesla-4680');
    if (cell4680) {
      const targetEnergy = computePackSpecs(currentCell, currentS, currentP).energyKwh;
      const sGuess = currentS;
      const pGuess = Math.max(1, Math.round(targetEnergy * 1000 / (sGuess * cell4680.capacity * cell4680.nominalVoltage)));
      const s2Pack = computePackSpecs(cell4680, sGuess, pGuess);
      const s2Results = validateDesign(s2Pack, cell4680, useCase);
      const s2Passes = s2Results.filter(r => r.status === 'pass').length;
      suggestions.push({
        id: 'switch_4680',
        title: `${sGuess}s${pGuess}p with Tesla 4680`,
        cellId: 'tesla-4680',
        s: sGuess,
        p: pGuess,
        summary: `${s2Passes}/${s2Results.length} criteria met`,
        tradeoffs: [
          `Total cells: ${currentS * currentP} → ${sGuess * pGuess}`,
          `Mass: → ${s2Pack.massKg.toFixed(0)} kg`,
          `Higher per-cell cost, but fewer cells`,
        ],
        fixes: ['4680 has 5× the capacity of 21700', `Energy: ${s2Pack.energyKwh.toFixed(1)} kWh`],
      });
    }
  }

  // Suggestion 3: LFP for longevity-focused use cases
  if (!['LFP'].includes(currentCell.chemistry) && ['home_storage', 'commercial', 'marine'].includes(useCase.id)) {
    const lfpCell = CELL_LIBRARY.find(c => c.id === 'catl-lfp-280ah');
    if (lfpCell) {
      const lfpS = Math.max(8, Math.round(useCase.voltageMin / lfpCell.nominalVoltage));
      const lfpP = Math.max(1, Math.round(useCase.energyKwhMin * 1000 / (lfpS * lfpCell.capacity * lfpCell.nominalVoltage)));
      const s3Pack = computePackSpecs(lfpCell, lfpS, lfpP);
      const s3Results = validateDesign(s3Pack, lfpCell, useCase);
      const s3Passes = s3Results.filter(r => r.status === 'pass').length;
      suggestions.push({
        id: 'switch_lfp',
        title: `${lfpS}s${lfpP}p with CATL LFP 280Ah`,
        cellId: 'catl-lfp-280ah',
        s: lfpS,
        p: lfpP,
        summary: `${s3Passes}/${s3Results.length} criteria met`,
        tradeoffs: [
          `Cycle life: ${lfpCell.cycleLifeAt80SOH.toLocaleString()} cycles (vs ${currentCell.cycleLifeAt80SOH.toLocaleString()})`,
          `Lower energy density, but much longer life`,
          `Safer chemistry (no thermal runaway at normal operating conditions)`,
        ],
        fixes: [`4000+ cycles — ideal for ${useCase.label}`],
      });
    }
  }

  return suggestions;
}
