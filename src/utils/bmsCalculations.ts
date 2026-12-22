import type { CalcInputs } from '../store/useBmsStore';
import { OCV_SOC_NMC, OCV_SOC_LFP, OCV_SOC_NCA } from '../data/ocvSocCurves';

// ─── Interpolation helpers ───────────────────────────────────────────────────

export function lerp(table: Array<[number, number]>, x: number): number {
  if (x <= table[0][0]) return table[0][1];
  if (x >= table[table.length - 1][0]) return table[table.length - 1][1];
  for (let i = 0; i < table.length - 1; i++) {
    const [x0, y0] = table[i];
    const [x1, y1] = table[i + 1];
    if (x >= x0 && x <= x1) {
      const t = (x - x0) / (x1 - x0);
      return y0 + t * (y1 - y0);
    }
  }
  return table[table.length - 1][1];
}

export function lerpInverse(table: Array<[number, number]>, y: number): number {
  // Inverse lookup: given SOC%, return voltage
  if (y <= table[0][1]) return table[0][0];
  if (y >= table[table.length - 1][1]) return table[table.length - 1][0];
  for (let i = 0; i < table.length - 1; i++) {
    const [x0, y0] = table[i];
    const [x1, y1] = table[i + 1];
    if (y >= y0 && y <= y1) {
      const t = (y - y0) / (y1 - y0);
      return x0 + t * (x1 - x0);
    }
  }
  return table[table.length - 1][0];
}

// Temperature correction for OCV (mV offset, relative to 25°C)
const TEMP_OCV_CORRECTION: Array<[number, number]> = [
  [-10, -45], [0, -22], [10, -8], [25, 0], [40, 5],
];

export function ocvTempCorrection(T: number): number {
  return lerp(TEMP_OCV_CORRECTION, T);
}

// Temperature factor for resistance (relative to 25°C)
const TEMP_RESISTANCE_FACTOR: Array<[number, number]> = [
  [-10, 2.5], [0, 1.5], [10, 1.2], [25, 1.0], [40, 0.85],
];

export function tempResistanceFactor(T: number): number {
  return lerp(TEMP_RESISTANCE_FACTOR, T);
}

// Thermal efficiency for SOE
const THERMAL_EFFICIENCY: Array<[number, number]> = [
  [-20, 0.55], [-10, 0.65], [0, 0.80], [10, 0.92], [25, 1.00], [40, 1.00],
];

export function thermalEfficiency(T: number): number {
  return lerp(THERMAL_EFFICIENCY, T);
}

// ─── Calculator 1: SOC via OCV ───────────────────────────────────────────────

export interface SocOcvResult {
  deltaVTempMv: number;
  vOcvCorrected: number;
  vLow: number;
  socLow: number;
  vHigh: number;
  socHigh: number;
  fraction: number;
  socFinal: number;
  confidence: number;
  isLfpFlatZone: boolean;
  restTimeValid: boolean;
  isFlatZone: boolean;
}

export function calcSocOcv(inputs: CalcInputs): SocOcvResult {
  const { measuredVoltage, chemistry, restTimeMin, cellTemp } = inputs;
  const table = chemistry === 'NMC' ? OCV_SOC_NMC : chemistry === 'LFP' ? OCV_SOC_LFP : OCV_SOC_NCA;

  const deltaVTempMv = ocvTempCorrection(cellTemp);
  const vOcvCorrected = measuredVoltage + deltaVTempMv / 1000;

  // Find bracketing points in table for interpolation display
  let vLow = table[0][0], socLow = table[0][1];
  let vHigh = table[table.length - 1][0], socHigh = table[table.length - 1][1];
  for (let i = 0; i < table.length - 1; i++) {
    if (vOcvCorrected >= table[i][0] && vOcvCorrected <= table[i + 1][0]) {
      [vLow, socLow] = table[i];
      [vHigh, socHigh] = table[i + 1];
      break;
    }
  }
  const fraction = vHigh !== vLow ? (vOcvCorrected - vLow) / (vHigh - vLow) : 0;
  const socFinal = Math.max(0, Math.min(100, lerp(table, vOcvCorrected)));

  // Confidence scoring
  const restTimeValid = restTimeMin >= 30;
  const restScore = restTimeMin >= 60 ? 40 : restTimeMin >= 30 ? 30 : 15;
  const tempScore = Math.abs(cellTemp - 25) < 5 ? 30 : Math.abs(cellTemp - 25) < 15 ? 20 : 10;

  // Flat zone detection
  const isLfpFlatZone = chemistry === 'LFP' && socFinal >= 20 && socFinal <= 80;
  const isNmcFlatZone = chemistry === 'NMC' && socFinal >= 30 && socFinal <= 75;
  const isFlatZone = isLfpFlatZone || isNmcFlatZone;
  const zoneScore = isFlatZone ? 10 : 30;

  const confidence = Math.min(100, restScore + tempScore + zoneScore);

  return {
    deltaVTempMv,
    vOcvCorrected,
    vLow,
    socLow,
    vHigh,
    socHigh,
    fraction,
    socFinal,
    confidence,
    isLfpFlatZone,
    restTimeValid,
    isFlatZone,
  };
}

// ─── Calculator 2: SOC via Coulomb Counting ──────────────────────────────────

export interface SocCoulombResult {
  cActualAh: number;
  eta: number;
  qCoulombs: number;
  qAh: number;
  deltaSocPct: number;
  socNew: number;
  socNewClamped: number;
  driftPerHourPct: number;
  cumulativeErrorPct: number;
  errorAfter24h: number;
  errorAfter1week: number;
}

export function calcSocCoulomb(inputs: CalcInputs): SocCoulombResult {
  const { startingSoc, nominalCapacityAh, soh, avgCurrent, elapsedSeconds, coulombicEfficiency, sensorErrorPct } = inputs;

  const cActualAh = nominalCapacityAh * (soh / 100);
  const eta = coulombicEfficiency / 100;
  // charging: eta applies, discharging: eta = 1 (energy goes out fully)
  const etaApplied = avgCurrent > 0 ? eta : 1.0;
  const qCoulombs = etaApplied * avgCurrent * elapsedSeconds;
  const qAh = qCoulombs / 3600;
  const deltaSocPct = (qAh / cActualAh) * 100;
  const socNew = startingSoc + deltaSocPct;
  const socNewClamped = Math.max(0, Math.min(100, socNew));

  // Error accumulation: sensor error contributes drift per hour
  const driftPerHourPct = (sensorErrorPct / 100) * (Math.abs(avgCurrent) / cActualAh) * 100 * 3600;
  const cumulativeErrorPct = driftPerHourPct * (elapsedSeconds / 3600);
  const errorAfter24h = driftPerHourPct * 24;
  const errorAfter1week = driftPerHourPct * 24 * 7;

  return {
    cActualAh,
    eta: etaApplied,
    qCoulombs,
    qAh,
    deltaSocPct,
    socNew,
    socNewClamped,
    driftPerHourPct,
    cumulativeErrorPct,
    errorAfter24h,
    errorAfter1week,
  };
}

// ─── Calculator 3: SOH via Resistance ────────────────────────────────────────

export interface SohResistanceResult {
  deltaV: number;
  rNowOhm: number;
  rNowMohm: number;
  tempFactor: number;
  rCorrectedMohm: number;
  sohR: number;
  classification: string;
  resistanceGrowthPct: number;
}

export function calcSohResistance(inputs: CalcInputs): SohResistanceResult {
  const { voltageBeforePulse, voltageDuringPulse, pulseCurrent, refResistanceNew, refResistanceEol, pulseTemp } = inputs;

  const deltaV = voltageBeforePulse - voltageDuringPulse;
  const rNowOhm = Math.abs(pulseCurrent) > 0 ? deltaV / Math.abs(pulseCurrent) : 0;
  const rNowMohm = rNowOhm * 1000;

  const tempFactor = tempResistanceFactor(pulseTemp);
  const rCorrectedMohm = rNowMohm / tempFactor;

  // SOH_R = (R_EOL - R_now) / (R_EOL - R_new) * 100%
  const rRange = refResistanceEol - refResistanceNew;
  const sohR = rRange > 0
    ? Math.max(0, Math.min(100, ((refResistanceEol - rCorrectedMohm) / rRange) * 100))
    : 100;

  const resistanceGrowthPct = refResistanceNew > 0 ? ((rCorrectedMohm - refResistanceNew) / refResistanceNew) * 100 : 0;

  let classification: string;
  if (sohR >= 90) classification = 'Excellent';
  else if (sohR >= 80) classification = 'Good';
  else if (sohR >= 65) classification = 'Aged';
  else if (sohR >= 50) classification = 'Significant Degradation';
  else classification = 'End of Life';

  return {
    deltaV,
    rNowOhm,
    rNowMohm,
    tempFactor,
    rCorrectedMohm,
    sohR,
    classification,
    resistanceGrowthPct,
  };
}

// ─── Calculator 4: SOH via Capacity ──────────────────────────────────────────

export interface SohCapacityResult {
  deltaSoc: number;
  cFullAh: number;
  sohC: number;
  capacityLostAh: number;
  capacityLostPct: number;
  interpretation: string;
}

export function calcSohCapacity(inputs: CalcInputs): SohCapacityResult {
  const { socStart, socEnd, measuredChargeAh, nominalCapAh } = inputs;

  const deltaSoc = Math.abs(socStart - socEnd);
  const cFullAh = deltaSoc > 0 ? measuredChargeAh * (100 / deltaSoc) : 0;
  const sohC = nominalCapAh > 0 ? Math.max(0, Math.min(100, (cFullAh / nominalCapAh) * 100)) : 0;
  const capacityLostAh = nominalCapAh - cFullAh;
  const capacityLostPct = nominalCapAh > 0 ? (capacityLostAh / nominalCapAh) * 100 : 0;

  let interpretation: string;
  if (sohC >= 90) interpretation = 'Like new — minimal degradation';
  else if (sohC >= 80) interpretation = 'Good — standard EV warranty threshold';
  else if (sohC >= 70) interpretation = 'Noticeable range loss — consider replacement';
  else if (sohC >= 60) interpretation = 'Significant degradation — replacement recommended';
  else interpretation = 'End of useful life';

  return { deltaSoc, cFullAh, sohC, capacityLostAh, capacityLostPct, interpretation };
}

// ─── Calculator 5: SOE ───────────────────────────────────────────────────────

export interface SoeResult {
  cActualAh: number;
  vAvg: number;
  etaThermal: number;
  pLossW: number;
  pTotalW: number;
  etaLoad: number;
  soeWh: number;
  soeKwh: number;
  naiveKwh: number;
  rangeMiles: number;
  rangeKm: number;
  sohReductionKwh: number;
  tempReductionKwh: number;
  loadReductionKwh: number;
}

export function calcSoe(inputs: CalcInputs): SoeResult {
  const {
    currentSoc, nominalEnergyKwh, packVoltageNow, dischargeCurrent,
    packResistanceMohm, packTempC, soh,
  } = inputs;

  // Effective capacity from SOH
  const cActualAh = (nominalEnergyKwh * 1000 / packVoltageNow) * (soh / 100);

  // Average voltage (approx midpoint between now and min ~300V for typical pack)
  const vMin = packVoltageNow * 0.8; // approximate min voltage
  const vAvg = (packVoltageNow + vMin) / 2;

  // Thermal efficiency
  const etaThermal = thermalEfficiency(packTempC);

  // Load efficiency
  const rOhm = packResistanceMohm / 1000;
  const pLossW = dischargeCurrent * dischargeCurrent * rOhm;
  const pTotalW = dischargeCurrent * packVoltageNow;
  const etaLoad = pTotalW > 0 ? Math.max(0.5, (pTotalW - pLossW) / pTotalW) : 1.0;

  // SOE = SOC × C_actual × V_avg × η_thermal × η_load
  const socFraction = currentSoc / 100;
  const soeWh = socFraction * cActualAh * vAvg * etaThermal * etaLoad;
  const soeKwh = soeWh / 1000;

  // Naive SOE (SOC × nominal, no corrections)
  const naiveKwh = (currentSoc / 100) * nominalEnergyKwh;

  // Breakdown of reductions
  const nominalAtSoc = naiveKwh;
  const afterSoh = nominalAtSoc * (soh / 100);
  const afterTemp = afterSoh * etaThermal;
  const afterLoad = afterTemp * etaLoad;

  const sohReductionKwh = nominalAtSoc - afterSoh;
  const tempReductionKwh = afterSoh - afterTemp;
  const loadReductionKwh = afterTemp - afterLoad;

  // Range estimate: 3.5 miles/kWh average EV efficiency
  const rangeMiles = soeKwh * 3.5;
  const rangeKm = rangeMiles * 1.609;

  return {
    cActualAh,
    vAvg,
    etaThermal,
    pLossW,
    pTotalW,
    etaLoad,
    soeWh,
    soeKwh,
    naiveKwh,
    rangeMiles,
    rangeKm,
    sohReductionKwh,
    tempReductionKwh,
    loadReductionKwh,
  };
}
