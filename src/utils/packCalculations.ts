import type { CellSpec } from '../data/cellLibrary';

export interface PackSpecs {
  voltageNominal: number;
  voltageMax: number;
  voltageMin: number;
  capacityAh: number;
  energyWh: number;
  energyKwh: number;
  maxContinuousCurrentA: number;
  maxPulseCurrentA: number;
  maxContinuousChargeA: number;
  maxFastChargeA: number;
  maxContinuousPowerW: number;
  maxPulsePowerW: number;
  maxFastChargePowerW: number;
  internalResistanceMohm: number;
  massKg: number;
  volumeL: number;
  costUsd: number;
  totalCells: number;
  chargeTimeAt1CMinutes: number;
  chargeTimeAt3CMinutes: number;
  chargeTimeAtFastChargeMinutes: number;
}

export function computePackSpecs(cell: CellSpec, s: number, p: number): PackSpecs {
  const voltageNominal = s * cell.nominalVoltage;
  const voltageMax = s * cell.maxVoltage;
  const voltageMin = s * cell.minVoltage;
  const capacityAh = p * cell.capacity;
  const energyWh = capacityAh * voltageNominal;
  const maxContinuousCurrentA = p * cell.maxContinuousDischargeA;
  const maxPulseCurrentA = p * cell.maxPulseDischargeA;
  const maxContinuousChargeA = p * cell.maxContinuousChargeA;
  const maxFastChargeA = p * cell.maxFastChargeA;

  return {
    voltageNominal,
    voltageMax,
    voltageMin,
    capacityAh,
    energyWh,
    energyKwh: energyWh / 1000,
    maxContinuousCurrentA,
    maxPulseCurrentA,
    maxContinuousChargeA,
    maxFastChargeA,
    maxContinuousPowerW: voltageNominal * maxContinuousCurrentA,
    maxPulsePowerW: voltageMax * maxPulseCurrentA,
    maxFastChargePowerW: voltageMax * maxFastChargeA,
    internalResistanceMohm: (s / p) * cell.internalResistanceMohm,
    massKg: s * p * cell.massKg,
    volumeL: s * p * cell.volumeL,
    costUsd: s * p * cell.approxCostUSD,
    totalCells: s * p,
    chargeTimeAt1CMinutes: 60,
    chargeTimeAt3CMinutes: 20,
    chargeTimeAtFastChargeMinutes: Math.round((capacityAh / maxFastChargeA) * 60),
  };
}

export function computeDefaultBmsConfig(cell: CellSpec, s: number, p: number) {
  const pack = computePackSpecs(cell, s, p);
  return {
    overVoltageCutoff: cell.maxVoltage,
    underVoltageCutoff: cell.minVoltage,
    packOverVoltageCutoff: pack.voltageMax,
    packUnderVoltageCutoff: pack.voltageMin,
    imbalanceWarningMv: 30,
    imbalanceFaultMv: 80,
    maxContinuousDischargeA: pack.maxContinuousCurrentA,
    maxPulseDischargeA: pack.maxPulseCurrentA,
    maxContinuousChargeA: pack.maxContinuousChargeA,
    maxFastChargeA: pack.maxFastChargeA,
    overcurrentTripA: Math.round(pack.maxPulseCurrentA * 2),
    minChargeTempC: cell.chargeMinTempC,
    maxChargeTempC: cell.chargeMaxTempC,
    minDischargeTempC: cell.dischargeMinTempC,
    maxDischargeTempC: cell.dischargeMaxTempC,
    thermalDeratingStartC: Math.max(cell.optimalTempC.max, 40),
    emergencyShutdownTempC: 80,
    balancingMethod: 'passive' as const,
    balancingStartMv: 30,
    balancingCurrentA: 0.5,
    socMethod: 'coulomb_ocv_blend' as const,
    kalmanGain: 0.05,
    bmsConfigUserModified: false,
  };
}
