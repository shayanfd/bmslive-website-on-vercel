import type { PackSpecs } from './packCalculations';
import type { CellSpec } from '../data/cellLibrary';
import type { UseCaseRequirements } from '../data/useCaseRequirements';

export type ValidationStatus = 'pass' | 'warn' | 'fail' | 'na';

export interface ValidationResult {
  id: string;
  label: string;
  status: ValidationStatus;
  actual: string;
  target: string;
  explanation?: string;
  fix?: string;
}

export function validateDesign(
  pack: PackSpecs,
  cell: CellSpec,
  useCase: UseCaseRequirements
): ValidationResult[] {
  const results: ValidationResult[] = [];

  // Energy
  const energyOk = pack.energyKwh >= useCase.energyKwhMin && pack.energyKwh <= useCase.energyKwhMax;
  const energyWarn = pack.energyKwh >= useCase.energyKwhMin * 0.9 && pack.energyKwh <= useCase.energyKwhMax * 1.1;
  results.push({
    id: 'energy',
    label: 'Total Energy',
    status: energyOk ? 'pass' : energyWarn ? 'warn' : 'fail',
    actual: `${pack.energyKwh.toFixed(1)} kWh`,
    target: `${useCase.energyKwhMin}–${useCase.energyKwhMax} kWh`,
    explanation: !energyOk ? `Pack energy of ${pack.energyKwh.toFixed(1)} kWh is ${pack.energyKwh < useCase.energyKwhMin ? 'below' : 'above'} target range.` : undefined,
    fix: pack.energyKwh < useCase.energyKwhMin ? 'Increase series and/or parallel count, or select a higher-capacity cell.' : undefined,
  });

  // Voltage
  const voltOk = pack.voltageNominal >= useCase.voltageMin && pack.voltageMax <= useCase.voltageMax;
  const voltWarn = pack.voltageNominal >= useCase.voltageMin * 0.9;
  results.push({
    id: 'voltage',
    label: 'Pack Voltage',
    status: voltOk ? 'pass' : voltWarn ? 'warn' : 'fail',
    actual: `${pack.voltageNominal.toFixed(1)}V nominal / ${pack.voltageMax.toFixed(1)}V max`,
    target: `${useCase.voltageMin}–${useCase.voltageMax}V`,
    explanation: !voltOk ? `Pack voltage outside target range for this use case.` : undefined,
  });

  // Continuous power
  const contPowerKw = pack.maxContinuousPowerW / 1000;
  results.push({
    id: 'continuous_power',
    label: 'Continuous Power',
    status: contPowerKw >= useCase.continuousPowerKwIdeal ? 'pass' : contPowerKw >= useCase.continuousPowerKwMin ? 'warn' : 'fail',
    actual: `${contPowerKw.toFixed(1)} kW`,
    target: `≥${useCase.continuousPowerKwMin} kW (ideal: ${useCase.continuousPowerKwIdeal} kW)`,
    explanation: contPowerKw < useCase.continuousPowerKwMin ? `Continuous power of ${contPowerKw.toFixed(1)} kW is below the ${useCase.continuousPowerKwMin} kW minimum for ${useCase.label}.` : undefined,
    fix: `Increase parallel count to raise max current (currently ${pack.maxContinuousCurrentA}A).`,
  });

  // Peak power
  const peakPowerKw = pack.maxPulsePowerW / 1000;
  results.push({
    id: 'peak_power',
    label: 'Peak Power',
    status: peakPowerKw >= useCase.peakPowerKwIdeal ? 'pass' : peakPowerKw >= useCase.peakPowerKwMin ? 'warn' : 'fail',
    actual: `${peakPowerKw.toFixed(1)} kW`,
    target: `≥${useCase.peakPowerKwMin} kW (ideal: ${useCase.peakPowerKwIdeal} kW)`,
    explanation: peakPowerKw < useCase.peakPowerKwMin ? `Peak power is too low. The cell's pulse current × pack voltage determines this.` : undefined,
    fix: `To reach ${useCase.peakPowerKwMin} kW at ${pack.voltageNominal.toFixed(0)}V, you need ${Math.ceil(useCase.peakPowerKwMin * 1000 / pack.voltageNominal / cell.maxPulseDischargeA)}p minimum.`,
  });

  // Fast charge
  const fastChargeKw = pack.maxFastChargePowerW / 1000;
  results.push({
    id: 'fast_charge',
    label: 'DC Fast Charging',
    status: fastChargeKw >= useCase.fastChargeKwIdeal ? 'pass' : fastChargeKw >= useCase.fastChargeKwMin ? 'warn' : 'fail',
    actual: `${fastChargeKw.toFixed(1)} kW`,
    target: `≥${useCase.fastChargeKwMin} kW (ideal: ${useCase.fastChargeKwIdeal} kW)`,
  });

  // Cycle life
  const cycleOk = cell.cycleLifeAt80SOH >= useCase.cycleLifeMin;
  results.push({
    id: 'cycle_life',
    label: 'Cycle Life',
    status: cycleOk ? 'pass' : cell.cycleLifeAt80SOH >= useCase.cycleLifeMin * 0.8 ? 'warn' : 'fail',
    actual: `${cell.cycleLifeAt80SOH.toLocaleString()} cycles`,
    target: `≥${useCase.cycleLifeMin.toLocaleString()} cycles`,
  });

  // Chemistry
  const chemOk = useCase.acceptableChemistries.includes(cell.chemistry);
  results.push({
    id: 'chemistry',
    label: 'Cell Chemistry',
    status: chemOk ? 'pass' : 'warn',
    actual: cell.chemistry,
    target: useCase.acceptableChemistries.join(', '),
    explanation: !chemOk ? `${cell.chemistry} is not typically used for ${useCase.label} — not necessarily wrong, but uncommon.` : undefined,
  });

  // Mass
  const massOk = pack.massKg <= useCase.weightKgMax;
  results.push({
    id: 'mass',
    label: 'Pack Mass',
    status: massOk ? 'pass' : pack.massKg <= useCase.weightKgMax * 1.2 ? 'warn' : 'fail',
    actual: `${pack.massKg.toFixed(0)} kg`,
    target: `≤${useCase.weightKgMax} kg`,
  });

  // Volume
  const volOk = pack.volumeL <= useCase.volumeLMax;
  results.push({
    id: 'volume',
    label: 'Pack Volume',
    status: volOk ? 'pass' : pack.volumeL <= useCase.volumeLMax * 1.2 ? 'warn' : 'fail',
    actual: `${pack.volumeL.toFixed(1)} L`,
    target: `≤${useCase.volumeLMax} L`,
  });

  return results;
}
