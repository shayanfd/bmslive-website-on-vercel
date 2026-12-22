import { create } from 'zustand';
import type { Scenario } from '../data/scenarios';
import { getWaveformMode } from '../data/scenarios';
import { calcPackVoltage, calcPackSOC, calcPackTemp, calcCellImbalance, averageVoltage } from '../utils/batteryMath';
import type { CellState } from '../utils/cellColorMap';
import { CELL_LIBRARY } from '../data/cellLibrary';
import { TOPOLOGY_PRESETS } from '../data/topologyPresets';
import { computeDefaultBmsConfig } from '../utils/packCalculations';

export type { CellState };

// ─── Calculator types ────────────────────────────────────────────────────────

export interface CalcInputs {
  // SOC OCV
  measuredVoltage: number;
  chemistry: 'NMC' | 'LFP' | 'NCA';
  restTimeMin: number;
  cellTemp: number;

  // SOC Coulomb
  startingSoc: number;
  nominalCapacityAh: number;
  soh: number;
  avgCurrent: number;
  elapsedSeconds: number;
  coulombicEfficiency: number;
  sensorErrorPct: number;

  // SOH Resistance
  voltageBeforePulse: number;
  voltageDuringPulse: number;
  pulseCurrent: number;
  refResistanceNew: number;
  refResistanceEol: number;
  pulseTemp: number;

  // SOH Capacity
  socStart: number;
  socEnd: number;
  measuredChargeAh: number;
  nominalCapAh: number;
  cycleCount: number;

  // SOE
  currentSoc: number;
  nominalEnergyKwh: number;
  packVoltageNow: number;
  dischargeCurrent: number;
  packResistanceMohm: number;
  packTempC: number;
}

export interface BatteryCell {
  id: string;
  voltage: number;
  temperature: number;
  soc: number;
  state: CellState;
  balancingActive: boolean;
}

export type FaultCode =
  | 'OVERCHARGE' | 'OVERDISCHARGE' | 'OVERCURRENT'
  | 'OVERTEMPERATURE' | 'CELL_IMBALANCE' | 'SHORT_CIRCUIT' | 'THERMAL_RUNAWAY'
  | 'CHARGE_INHIBIT' | 'THERMAL_DERATING';

export type Protection =
  | 'OVERCHARGE_PROT' | 'OVERDISCHARGE_PROT' | 'OVERCURRENT_PROT'
  | 'OVERTEMP_PROT' | 'CELL_BALANCE' | 'SHORT_CIRCUIT_PROT'
  | 'THERMAL_DERATING' | 'COOLING_REQUEST' | 'CHARGE_INHIBIT'
  | 'PRECONDITIONING_HEATER' | 'POWER_LIMIT_ACTIVE'
  | 'DEEP_DISCHARGE_ALERT' | 'SELF_DISCHARGE_WARNING';

export interface LogEntry {
  id: number;
  time: number;
  level: 'INFO' | 'WARN' | 'ERROR' | 'BMS';
  message: string;
}

export interface WaveformPoint {
  t: number;
  avg: number;
  high: number;
  low: number;
  soh?: number;
  sohOptimal?: number;
}

export interface ParkingAdvisor {
  show: boolean;
  recommendedSOC: number;
  estimatedLoss: number;
}

export interface PackState {
  cells: BatteryCell[];
  packVoltage: number;
  packCurrent: number;
  packTemperature: number;
  soc: number;
  soh: number;
  cellImbalance: number;
  faults: FaultCode[];
  protectionsActive: Protection[];
  eventLog: LogEntry[];
  waveformHistory: WaveformPoint[];
  currentCutoff: boolean;
  chargingDirection: 'charging' | 'discharging' | 'cutoff' | 'idle';
  // Extended fields
  internalResistance: number;    // mΩ
  chargePowerLimit: number;      // % 0-100
  dischargePowerLimit: number;   // % 0-100
  simulatedMonths: number;
  simulatedCycles: number;
  coolingStatus: 'nominal' | 'passive' | 'active' | 'requested';
  chargeRateLimit: number;       // % 0-100
  parkingAdvisor: ParkingAdvisor;
}

interface BmsStore {
  packState: PackState;
  activeScenario: Scenario;
  activeGroup: string;
  simulationRunning: boolean;
  tickCount: number;
  hasTriggeredScenario: boolean;
  simTimeMs: number;
  logIdCounter: number;
  // CCS Protocol Walkthrough
  ccsOpen: boolean;
  ccsStep: number;
  ccsRunning: boolean;
  ccsSpeed: number;
  ccsStepMode: boolean;
  ccsPaymentScenario: 'app_pre_auth' | 'rfid_tap' | 'card_swipe';
  // View
  activeView: 'simulator' | 'calculator' | 'pack_designer' | 'powertrain' | 'degradation_ref';
  // Calculator
  activeCalculator: 'soc_ocv' | 'soc_coulomb' | 'soh_resistance' | 'soh_capacity' | 'soe' | 'charge_time';
  calcInputs: CalcInputs;
  // Pack Designer
  packDesigner: {
    currentStep: number;
    selectedCellId: string;
    comparedCellIds: string[];
    cellFilter: { chemistry: string; format: string };
    seriesCount: number;
    parallelCount: number;
    topologyCompareEnabled: boolean;
    altSeriesCount: number;
    altParallelCount: number;
    bmsConfig: {
      overVoltageCutoff: number;
      underVoltageCutoff: number;
      packOverVoltageCutoff: number;
      packUnderVoltageCutoff: number;
      imbalanceWarningMv: number;
      imbalanceFaultMv: number;
      maxContinuousDischargeA: number;
      maxPulseDischargeA: number;
      maxContinuousChargeA: number;
      maxFastChargeA: number;
      overcurrentTripA: number;
      minChargeTempC: number;
      maxChargeTempC: number;
      minDischargeTempC: number;
      maxDischargeTempC: number;
      thermalDeratingStartC: number;
      emergencyShutdownTempC: number;
      balancingMethod: 'passive' | 'active';
      balancingStartMv: number;
      balancingCurrentA: number;
      socMethod: 'coulomb_only' | 'ocv_only' | 'coulomb_ocv_blend' | 'kalman';
      kalmanGain: number;
      bmsConfigUserModified: boolean;
    };
    selectedUseCase: string;
    customPackLoaded: boolean;
  };
  triggerScenario: (scenario: Scenario) => void;
  setActiveGroup: (group: string) => void;
  resetSimulation: () => void;
  tick: () => void;
  setCcsOpen: (open: boolean) => void;
  setCcsStep: (step: number) => void;
  setCcsRunning: (running: boolean) => void;
  setCcsSpeed: (speed: number) => void;
  setCcsStepMode: (stepMode: boolean) => void;
  advanceCcsStep: () => void;
  setCcsPaymentScenario: (s: 'app_pre_auth' | 'rfid_tap' | 'card_swipe') => void;
  setActiveView: (view: 'simulator' | 'calculator' | 'pack_designer' | 'powertrain' | 'degradation_ref') => void;
  setActiveCalculator: (id: string) => void;
  updateCalcInput: <K extends keyof CalcInputs>(key: K, value: CalcInputs[K]) => void;
  // Pack Designer actions
  pdSetStep: (step: number) => void;
  pdSelectCell: (cellId: string) => void;
  pdToggleCompareCell: (cellId: string) => void;
  pdSetFilter: (filter: { chemistry?: string; format?: string }) => void;
  pdSetSeries: (s: number) => void;
  pdSetParallel: (p: number) => void;
  pdApplyPreset: (presetId: string) => void;
  pdSetBmsConfig: (updates: Partial<BmsStore['packDesigner']['bmsConfig']>) => void;
  pdResetBmsConfig: () => void;
  pdSetUseCase: (useCase: string) => void;
  pdApplySuggestion: (cellId: string, s: number, p: number) => void;
  pdLoadIntoSimulator: () => void;
}

// ─── simulation clock ────────────────────────────────────────────────────────

/** Simulated time that one tick() advances. Timers may batch ticks, never stretch them. */
export const TICK_MS = 100;

/** SOC at which the L2 charging session is complete. */
const L2_TARGET_SOC = 95;

// ─── helpers ───────────────────────────────────────────────────────────────

function makeInitialCells(voltageBase = 3.72, tempBase = 25, socBase = 72): BatteryCell[] {
  return Array.from({ length: 24 }, (_, i) => ({
    id: `C${String(i + 1).padStart(2, '0')}`,
    voltage: voltageBase + (Math.random() - 0.5) * 0.02,
    temperature: tempBase + (Math.random() - 0.5) * 2,
    soc: socBase,
    state: 'normal' as CellState,
    balancingActive: false,
  }));
}

function makeInitialPack(cells: BatteryCell[], extraOverrides: Partial<PackState> = {}): PackState {
  return {
    cells,
    packVoltage: calcPackVoltage(cells),
    packCurrent: 0,
    packTemperature: calcPackTemp(cells),
    soc: calcPackSOC(cells),
    soh: 100,
    cellImbalance: calcCellImbalance(cells),
    faults: [],
    protectionsActive: [],
    eventLog: [{ id: 0, time: 0, level: 'INFO', message: 'System initialized' }],
    waveformHistory: [],
    currentCutoff: false,
    chargingDirection: 'idle',
    internalResistance: 0.8,
    chargePowerLimit: 100,
    dischargePowerLimit: 100,
    simulatedMonths: 0,
    simulatedCycles: 0,
    coolingStatus: 'nominal',
    chargeRateLimit: 100,
    parkingAdvisor: { show: false, recommendedSOC: 50, estimatedLoss: 0 },
    ...extraOverrides,
  };
}

function detectFaults(cells: BatteryCell[], packCurrent: number, scenario: Scenario): FaultCode[] {
  const faults: FaultCode[] = [];
  if (cells.some(c => c.voltage > 4.25)) faults.push('OVERCHARGE');
  if (cells.some(c => c.voltage < 3.0))  faults.push('OVERDISCHARGE');
  const ocThreshold = ['dc_fast_charging','aggressive_driving','normal_driving'].includes(scenario) ? 500 : 300;
  if (Math.abs(packCurrent) > ocThreshold) faults.push('OVERCURRENT');
  if (cells.some(c => c.temperature > 50)) faults.push('OVERTEMPERATURE');
  if (cells.some(c => c.temperature > 80)) faults.push('THERMAL_RUNAWAY');
  const dv = (Math.max(...cells.map(c => c.voltage)) - Math.min(...cells.map(c => c.voltage))) * 1000;
  if (dv > 50) faults.push('CELL_IMBALANCE');
  if (scenario === 'charging_frozen' && cells[0].temperature < -5) faults.push('CHARGE_INHIBIT');
  const thermalDeratingScenarios: Scenario[] = ['cold_pack_fast_charge','hot_pack_fast_charge','aggressive_driving','overtemperature'];
  if (thermalDeratingScenarios.includes(scenario) && (cells.some(c => c.temperature > 42) || cells.some(c => c.temperature < 12))) {
    faults.push('THERMAL_DERATING');
  }
  return faults;
}

function faultsToProtections(faults: FaultCode[], scenario: Scenario): Protection[] {
  const p: Protection[] = [];
  if (faults.includes('OVERCHARGE'))        p.push('OVERCHARGE_PROT');
  if (faults.includes('OVERDISCHARGE'))     p.push('OVERDISCHARGE_PROT');
  if (faults.includes('OVERCURRENT'))       p.push('OVERCURRENT_PROT');
  if (faults.includes('OVERTEMPERATURE') || faults.includes('THERMAL_RUNAWAY')) p.push('OVERTEMP_PROT');
  if (faults.includes('CELL_IMBALANCE'))    p.push('CELL_BALANCE');
  if (faults.includes('CHARGE_INHIBIT'))    p.push('CHARGE_INHIBIT');
  if (faults.includes('THERMAL_DERATING'))  p.push('THERMAL_DERATING');
  if (scenario === 'charging_frozen')       p.push('PRECONDITIONING_HEATER');
  if (['hot_pack_fast_charge','aggressive_driving'].includes(scenario)) p.push('COOLING_REQUEST');
  if (['aggressive_driving'].includes(scenario) && faults.includes('THERMAL_DERATING')) p.push('POWER_LIMIT_ACTIVE');
  return p;
}

function faultMessage(f: FaultCode, scenario: Scenario): string {
  if (f === 'OVERTEMPERATURE') {
    if (scenario === 'overtemperature') return 'Overtemperature — CHARGING HALTED';
    if (scenario === 'aggressive_driving') return 'Overtemperature — REDUCING DRIVE POWER';
    if (scenario === 'hot_pack_fast_charge') return 'Overtemperature — REDUCING CHARGE RATE';
  }
  const map: Record<FaultCode, string> = {
    OVERCHARGE: 'Overvoltage detected — CHARGER DISCONNECTED',
    OVERDISCHARGE: 'Deep discharge detected — LOAD DISCONNECTED',
    OVERCURRENT: 'Overcurrent detected — CIRCUIT OPEN',
    OVERTEMPERATURE: 'Overtemperature — cell above 50°C limit',
    CELL_IMBALANCE: 'Cell imbalance detected (ΔV>50mV) — BALANCING ACTIVE',
    SHORT_CIRCUIT: 'Short circuit detected — EMERGENCY DISCONNECT',
    THERMAL_RUNAWAY: 'THERMAL RUNAWAY — EMERGENCY SHUTDOWN',
    CHARGE_INHIBIT: 'CHARGE INHIBIT — temp below safe threshold',
    THERMAL_DERATING: 'Thermal derating active — power limited',
  };
  return map[f] || f;
}

function scenarioCurrent(scenario: Scenario, tick: number, hasCutoff: boolean, avgSoc: number, cells: BatteryCell[]): number {
  if (hasCutoff) return 0;
  const n = () => (Math.random() - 0.5) * 4;
  const avgTemp = cells.reduce((s, c) => s + c.temperature, 0) / cells.length;

  switch (scenario) {
    case 'normal':          return -8 + n();
    case 'charging':        return avgSoc < L2_TARGET_SOC ? 32 + n() : 0;
    case 'overcharge':      return 38 + n();
    case 'dc_fast_charging': {
      if (avgSoc > 80) return Math.max(40, 350 - (avgSoc - 80) * 16) + n() * 8;
      return 350 + n() * 12;
    }
    case 'cell_imbalance':  return -12 + n();
    case 'overtemperature': {
      // Charging stops via hasCutoff once a cell passes the 50°C limit
      return tick < 60 ? 32 + n() : 14 + n();
    }
    case 'deep_discharge':  return -145 + n() * 8;
    case 'thermal_runaway': return tick < 8 ? -220 + n() * 20 : 0;
    case 'cold_pack_fast_charge': {
      if (avgTemp < 10) return 40 + n();
      if (avgTemp < 15) return 80 + n();
      if (avgTemp < 20) return 120 + n();
      return 150 + n();
    }
    case 'hot_pack_fast_charge': {
      if (avgTemp > 50) return 50 + n();
      if (avgTemp > 46) return 75 + n();
      if (avgTemp > 44) return 105 + n();
      return 150 + n();
    }
    case 'normal_driving': {
      // Regen pulses every 15 ticks
      if (tick % 15 === 0) return 40 + n() * 5; // regen
      if (avgSoc < 20) return -60 + n();
      if (tick % 5 < 2) return -80 + n() * 20;
      return -120 + n() * 10;
    }
    case 'aggressive_driving': {
      if (avgTemp > 50) return -120 + n();
      if (avgTemp > 46) return -180 + n();
      if (avgTemp > 42) return -280 + n();
      return -350 + n() * 15;
    }
    case 'cold_soak_overnight': return tick < 20 ? -40 + n() : -90 + n();
    case 'charging_frozen': {
      if (avgTemp < -5) return 0;
      if (avgTemp < 5)  return 2 + n() * 0.5;
      if (avgTemp < 10) return 5 + n();
      return 20 + n();
    }
    case 'heat_soak':       return 0;
    case 'parking_sun':     return 0;
    // Aging scenarios — small current
    default:                return 0;
  }
}

// ─── cell update per scenario ───────────────────────────────────────────────

/** Scenarios where a protection trip disconnects the source of the fault and holds the pack state. */
const LATCHING_CUTOFF: Scenario[] = ['overcharge', 'deep_discharge', 'overtemperature'];

function updateCellsForScenario(cells: BatteryCell[], scenario: Scenario, tick: number, isolated: boolean): BatteryCell[] {
  const noise = () => (Math.random() - 0.5) * 0.008;
  const avgSoc = cells.reduce((s, c) => s + c.soc, 0) / cells.length;

  // Once the BMS has opened the contactors, no external current can push these packs any further.
  if (isolated && LATCHING_CUTOFF.includes(scenario)) return cells;

  switch (scenario) {
    case 'normal':
      return cells.map(c => ({
        ...c,
        voltage: Math.max(3.5, Math.min(4.2, 3.72 + noise())),
        temperature: 25 + (Math.random() - 0.5) * 1,
        soc: 72,
        state: 'normal' as CellState,
        balancingActive: false,
      }));

    case 'charging':
      return cells.map(c => ({
        ...c,
        voltage: Math.min(4.2, c.voltage + (avgSoc < L2_TARGET_SOC ? 0.003 : 0)),
        temperature: avgSoc < L2_TARGET_SOC ? Math.min(35, c.temperature + 0.03) : c.temperature,
        soc: Math.min(100, c.soc + (avgSoc < L2_TARGET_SOC ? 0.15 : 0)),
        state: (c.voltage > 4.18 ? 'warning' : 'normal') as CellState,
        balancingActive: false,
      }));

    case 'dc_fast_charging': {
      const inCV = avgSoc > 80;
      return cells.map((c, i) => {
        const variation = (i % 3 === 0) ? 1.02 : (i % 3 === 1) ? 0.98 : 1.0;
        const vRate = inCV ? 0.0004 : 0.0025;
        const vCap = inCV ? 4.20 : 4.19;
        const sRate = inCV ? 0.06 : 0.25;
        const hRate = inCV ? 0.04 : 0.10;
        const v = Math.min(vCap, c.voltage + vRate * variation + noise() * 0.001);
        const t = Math.min(44, c.temperature + hRate * variation);
        return { ...c, voltage: v, temperature: t, soc: Math.min(100, c.soc + sRate), state: (inCV ? 'warning' : t > 40 ? 'warning' : 'normal') as CellState, balancingActive: false };
      });
    }

    case 'overcharge':
      return cells.map((c, i) => {
        if (i === 7) { const v = Math.min(4.35, c.voltage + 0.006); return { ...c, voltage: v, soc: Math.min(100, c.soc + 0.3), state: (v > 4.25 ? 'fault' : 'warning') as CellState, balancingActive: false }; }
        return { ...c, voltage: Math.min(4.22, c.voltage + 0.002), soc: Math.min(100, c.soc + 0.3), state: 'normal' as CellState, balancingActive: false };
      });

    case 'cell_imbalance': {
      const highIdx = [2, 5, 11, 17];
      const avg = averageVoltage(cells);
      if (tick < 40) {
        return cells.map((c, i) => ({ ...c, voltage: highIdx.includes(i) ? Math.min(4.19, c.voltage + 0.004) : c.voltage + noise() * 0.3, state: (highIdx.includes(i) ? 'warning' : 'normal') as CellState, balancingActive: false }));
      }
      return cells.map((c, i) => ({ ...c, voltage: highIdx.includes(i) ? Math.max(c.voltage - 0.003, avg + 0.001) : c.voltage + noise() * 0.1, balancingActive: highIdx.includes(i) && c.voltage > avg + 0.005, state: (highIdx.includes(i) ? (c.voltage > avg + 0.01 ? 'balancing' : 'normal') : 'normal') as CellState }));
    }

    case 'overtemperature': {
      const tRate = tick < 60 ? 0.25 : tick < 100 ? 0.4 : 0;
      return cells.map(c => { const t = Math.min(55, c.temperature + tRate + noise()); return { ...c, temperature: t, state: (t > 50 ? 'fault' : t > 40 ? 'warning' : 'normal') as CellState, balancingActive: false }; });
    }

    case 'deep_discharge':
      return cells.map(c => { const v = Math.max(2.8, c.voltage - 0.004); return { ...c, voltage: v, soc: Math.max(0, c.soc - 0.4), state: (v < 3.0 ? 'fault' : v < 3.2 ? 'warning' : 'normal') as CellState, balancingActive: false }; });

    case 'thermal_runaway': {
      const hot = 11;
      return cells.map((c, i) => {
        const dist = Math.abs(i - hot);
        const hf = Math.max(0, 1 - dist * 0.18);
        const t = Math.min(150, 25 + Math.min(tick * 1.5 * hf, 130) + noise() * 2);
        const v = tick > 15 ? Math.max(2.5, c.voltage - 0.015 * hf) : c.voltage;
        return { ...c, temperature: t, voltage: v, state: (t > 80 ? 'fault' : t > 45 ? 'warning' : 'normal') as CellState, balancingActive: false };
      });
    }

    // ── CHARGING GROUP ──────────────────────────────────────────────────────

    case 'cold_pack_fast_charge': {
      // Pack starts at 8°C and warms gradually from charging current
      const warmupRate = 0.15; // °C/tick
      return cells.map((c, i) => {
        const distFromCenter = Math.abs(i - 11.5);
        const heatFactor = Math.max(0.5, 1 - distFromCenter * 0.03);
        const t = Math.min(35, c.temperature + warmupRate * heatFactor);
        const currentAllowed = t < 10 ? 0.3 : t < 15 ? 0.45 : t < 20 ? 0.6 : 1.0;
        const vRate = 0.001 * currentAllowed;
        const v = Math.min(4.15, c.voltage + vRate + noise() * 0.001);
        const s = Math.min(100, c.soc + 0.08 * currentAllowed);
        return { ...c, voltage: v, temperature: t, soc: s, state: (t < 10 ? 'cold' : t < 15 ? 'warning' : 'normal') as CellState, balancingActive: false };
      });
    }

    case 'hot_pack_fast_charge': {
      return cells.map((c, i) => {
        const distCenter = Math.abs(i - 11.5);
        const hotFactor = 1 - distCenter * 0.04;
        const tIncrease = c.temperature < 50 ? 0.15 * hotFactor : -0.08; // cooling kicks in
        const t = Math.max(35, Math.min(52, c.temperature + tIncrease));
        const currentAllowed = t > 50 ? 0.25 : t > 46 ? 0.5 : t > 44 ? 0.7 : 1.0;
        const v = Math.min(4.18, c.voltage + 0.002 * currentAllowed + noise() * 0.001);
        const s = Math.min(100, c.soc + 0.12 * currentAllowed);
        return { ...c, voltage: v, temperature: t, soc: s, state: (t > 50 ? 'fault' : t > 44 ? 'hot' : 'warning') as CellState, balancingActive: false };
      });
    }

    // ── DRIVING GROUP ──────────────────────────────────────────────────────

    case 'normal_driving': {
      const isRegen = tick % 15 === 0;
      return cells.map((c, i) => {
        const variation = 1 + (i % 3 - 1) * 0.02;
        const dischargeRate = c.soc > 20 ? 0.004 * variation : 0.002 * variation;
        const socChange = isRegen ? 0.3 : -dischargeRate * 30;
        const v = Math.min(4.15, Math.max(3.0, c.voltage + (isRegen ? 0.002 : -0.003 * variation)));
        const t = Math.min(36, c.temperature + 0.02);
        const soc = Math.max(0, Math.min(100, c.soc + socChange));
        const st: CellState = v < 3.0 ? 'fault' : v < 3.2 ? 'warning' : 'normal';
        return { ...c, voltage: v, temperature: t, soc, state: st, balancingActive: false };
      });
    }

    case 'aggressive_driving': {
      const avgTemp = cells.reduce((s, c) => s + c.temperature, 0) / cells.length;
      const powerFactor = avgTemp > 50 ? 0.35 : avgTemp > 46 ? 0.5 : avgTemp > 42 ? 0.8 : 1.0;
      return cells.map((c, i) => {
        const variation = 1 + (i % 4 - 1.5) * 0.03;
        const heatRate = 0.22 * powerFactor * variation;
        const dischargeRate = 0.007 * powerFactor * variation;
        const t = Math.min(55, c.temperature + heatRate);
        const v = Math.max(3.0, c.voltage - dischargeRate + noise() * 0.002);
        const soc = Math.max(0, c.soc - dischargeRate * 10);
        const st: CellState = t > 50 ? 'fault' : t > 44 ? 'hot' : v < 3.2 ? 'warning' : 'normal';
        return { ...c, voltage: v, temperature: t, soc, state: st, balancingActive: false };
      });
    }

    // ── TEMPERATURE GROUP ────────────────────────────────────────────────────

    case 'cold_soak_overnight': {
      // Show warm-up from -10°C as user "starts driving"
      const warmRate = tick > 20 ? 0.3 : 0;
      return cells.map(c => {
        const t = Math.min(25, c.temperature + warmRate + (Math.random() - 0.5) * 0.1);
        const v = c.voltage + (t - (-10)) * 0.003; // voltage recovers as temp rises
        return { ...c, temperature: t, voltage: Math.min(4.0, Math.max(3.4, v)), state: (t < 0 ? 'cold' : t < 10 ? 'warning' : 'normal') as CellState, balancingActive: false };
      });
    }

    case 'charging_frozen': {
      // BMS blocks charging, runs heater, slowly warms
      const heaterRate = 0.12; // °C/tick from heater
      return cells.map(c => {
        const t = Math.min(15, c.temperature + heaterRate + (Math.random() - 0.5) * 0.05);
        const v = c.voltage + (t > 5 ? 0.001 : 0); // tiny trickle charge above 5°C
        const soc = t > 5 ? Math.min(50, c.soc + 0.01) : c.soc;
        return { ...c, temperature: t, voltage: v, soc, state: (t < -5 ? 'cold' : t < 5 ? 'warning' : 'normal') as CellState, balancingActive: false };
      });
    }

    case 'heat_soak': {
      // Residual heat from driving soaks in, then passive cooling brings it down
      return cells.map((c, i) => {
        const phase = tick < 20 ? 1 : tick < 30 ? -0.5 : -0.8; // heat up then cool
        const distCenter = Math.abs(i - 11.5);
        const factor = 1 - distCenter * 0.03;
        const t = Math.max(26, Math.min(44, c.temperature + phase * factor * 0.15));
        return { ...c, temperature: t, state: (t > 42 ? 'hot' : t > 38 ? 'warning' : 'normal') as CellState, balancingActive: false };
      });
    }

    case 'parking_sun': {
      // Gradual heat buildup, BMS cooling fights it
      return cells.map((c, i) => {
        const ambientHeat = tick < 40 ? 0.18 : tick < 60 ? 0.08 : -0.05; // peak then plateau
        const distCenter = Math.abs(i - 11.5);
        const factor = 1 - distCenter * 0.02;
        const t = Math.max(28, Math.min(47, c.temperature + ambientHeat * factor));
        return { ...c, temperature: t, state: (t > 44 ? 'hot' : t > 38 ? 'warning' : 'normal') as CellState, balancingActive: false };
      });
    }

    // ── CALENDAR AGING (1 tick = 1 simulated month) ─────────────────────────

    case 'high_soc_storage': {
      // Cells stored at 95% SOC — very gradual degradation shown via SOH
      return cells.map(c => ({
        ...c,
        voltage: Math.max(3.9, c.voltage - 0.0005 + noise() * 0.0002),
        temperature: 22 + (Math.random() - 0.5) * 1,
        state: 'normal' as CellState,
        balancingActive: false,
      }));
    }

    case 'low_soc_storage': {
      // Self-discharge brings SOC down; compromised cells appear after month 3
      const compromisedIdx = tick > 3 ? [6, 18] : [];
      return cells.map((c, i) => ({
        ...c,
        voltage: Math.max(2.5, c.voltage - (compromisedIdx.includes(i) ? 0.008 : 0.002)),
        soc: Math.max(0, c.soc - (compromisedIdx.includes(i) ? 0.4 : 0.15)),
        state: (compromisedIdx.includes(i) ? 'compromised' : c.voltage < 3.0 ? 'fault' : c.voltage < 3.2 ? 'warning' : 'normal') as CellState,
        balancingActive: false,
      }));
    }

    case 'high_temp_storage': {
      return cells.map(c => ({
        ...c,
        temperature: 35 + (Math.random() - 0.5) * 2,
        voltage: Math.max(3.7, c.voltage - 0.0003 + noise() * 0.0001),
        state: 'normal' as CellState,
        balancingActive: false,
      }));
    }

    case 'long_term_parking': {
      // Self-discharge over 3 weeks (ticks = weeks)
      return cells.map(c => ({
        ...c,
        soc: Math.max(50, c.soc - 0.8),
        voltage: Math.max(3.7, c.voltage - 0.001),
        temperature: 28 + (Math.random() - 0.5) * 3,
        state: 'normal' as CellState,
        balancingActive: false,
      }));
    }

    // ── CYCLE AGING (20 ticks = 1 cycle: discharge then charge) ─────────────

    case 'deep_cycles': {
      const phase = tick % 20 < 10 ? 'discharge' : 'charge';
      return cells.map((c, i) => {
        const variation = 1 + (i % 5 - 2) * 0.02;
        if (phase === 'discharge') {
          const v = Math.max(2.9, c.voltage - 0.065 * variation);
          const t = Math.min(35, c.temperature + 0.15);
          return { ...c, voltage: v, soc: Math.max(0, c.soc - 5), temperature: t, state: (v < 3.0 ? 'warning' : 'normal') as CellState, balancingActive: false };
        }
        const v = Math.min(4.2, c.voltage + 0.065 * variation);
        const t = Math.min(38, c.temperature + 0.12);
        return { ...c, voltage: v, soc: Math.min(100, c.soc + 5), temperature: t, state: (v > 4.18 ? 'warning' : 'normal') as CellState, balancingActive: false };
      });
    }

    case 'shallow_cycles': {
      const phase = tick % 20 < 10 ? 'discharge' : 'charge';
      return cells.map(c => {
        if (phase === 'discharge') return { ...c, voltage: Math.max(3.55, c.voltage - 0.012), soc: Math.max(40, c.soc - 2), temperature: Math.min(27, c.temperature + 0.01), state: 'normal' as CellState, balancingActive: false };
        return { ...c, voltage: Math.min(3.98, c.voltage + 0.012), soc: Math.min(80, c.soc + 2), state: 'normal' as CellState, balancingActive: false };
      });
    }

    case 'high_crate_cycles': {
      const phase = tick % 20 < 12 ? 'discharge' : 'charge';
      return cells.map((c, i) => {
        const variation = 1 + (i % 3 - 1) * 0.04;
        if (phase === 'discharge') {
          const v = Math.max(3.0, c.voltage - 0.09 * variation);
          const t = Math.min(45, c.temperature + 0.35 * variation);
          return { ...c, voltage: v, soc: Math.max(20, c.soc - 6), temperature: t, state: (t > 40 ? 'hot' : 'normal') as CellState, balancingActive: false };
        }
        const t = Math.max(26, c.temperature - 0.15);
        return { ...c, voltage: Math.min(4.18, c.voltage + 0.05), soc: Math.min(100, c.soc + 5), temperature: t, state: 'normal' as CellState, balancingActive: false };
      });
    }

    case 'frequent_fast_charging': {
      const phase = tick % 20 < 8 ? 'fast_charge' : 'discharge';
      return cells.map((c, i) => {
        const variation = 1 + (i % 3 - 1) * 0.02;
        if (phase === 'fast_charge') {
          const v = Math.min(4.18, c.voltage + 0.05 * variation);
          const t = Math.min(45, c.temperature + 0.4 * variation);
          return { ...c, voltage: v, soc: Math.min(100, c.soc + 6), temperature: t, state: (t > 42 ? 'hot' : 'warning') as CellState, balancingActive: false };
        }
        const t = Math.max(28, c.temperature - 0.1);
        return { ...c, voltage: Math.max(3.3, c.voltage - 0.06), soc: Math.max(20, c.soc - 6), temperature: t, state: 'normal' as CellState, balancingActive: false };
      });
    }

    case 'partial_soc_cycling': {
      const phase = tick % 20 < 10 ? 'discharge' : 'charge';
      return cells.map(c => {
        if (phase === 'discharge') return { ...c, voltage: Math.max(3.71, c.voltage - 0.004), soc: Math.max(45, c.soc - 0.5), temperature: 25 + (Math.random() - 0.5) * 0.5, state: 'normal' as CellState, balancingActive: false };
        return { ...c, voltage: Math.min(3.82, c.voltage + 0.004), soc: Math.min(55, c.soc + 0.5), state: 'normal' as CellState, balancingActive: false };
      });
    }

    default:
      return cells;
  }
}

// ── SOH degradation per scenario (applied each tick to packState.soh) ──────
function computeSohDelta(scenario: Scenario, tick: number): number {
  const calendarAging: Scenario[] = ['high_soc_storage','low_soc_storage','high_temp_storage','long_term_parking'];
  const cycleAging: Scenario[] = ['deep_cycles','shallow_cycles','high_crate_cycles','frequent_fast_charging','partial_soc_cycling'];

  if (calendarAging.includes(scenario)) {
    const rates: Partial<Record<Scenario, number>> = {
      high_soc_storage: 0.14,
      low_soc_storage: 0.08,
      high_temp_storage: 0.11,
      long_term_parking: 0.03,
    };
    return rates[scenario] ?? 0;
  }
  if (cycleAging.includes(scenario)) {
    // Apply per-cycle (every 20 ticks)
    if (tick % 20 !== 0) return 0;
    const rates: Partial<Record<Scenario, number>> = {
      deep_cycles: 0.025,
      shallow_cycles: 0.0065,
      high_crate_cycles: 0.032,
      frequent_fast_charging: 0.027,
      partial_soc_cycling: 0.002,
    };
    return rates[scenario] ?? 0;
  }
  if (scenario === 'thermal_runaway' && tick === 1) return 5;
  return 0;
}

function getOptimalSohAtPoint(scenario: Scenario, idx: number): number {
  // Reference: optimal conditions (shallow cycles 40-80, 22°C storage)
  const calendarAging: Scenario[] = ['high_soc_storage','low_soc_storage','high_temp_storage','long_term_parking'];
  const cycleAging: Scenario[] = ['deep_cycles','shallow_cycles','high_crate_cycles','frequent_fast_charging','partial_soc_cycling'];
  if (calendarAging.includes(scenario)) return Math.max(70, 100 - idx * 0.03);
  if (cycleAging.includes(scenario)) return Math.max(70, 100 - (idx / 20) * 0.0065);
  return 100;
}

// ─── initial state ──────────────────────────────────────────────────────────

const INITIAL_CELLS = makeInitialCells();

function getInitialPackForScenario(scenario: Scenario): PackState {
  switch (scenario) {
    case 'cold_pack_fast_charge':
      return makeInitialPack(makeInitialCells(3.52, 8, 22), { internalResistance: 2.8, chargeRateLimit: 27 });
    case 'hot_pack_fast_charge':
      return makeInitialPack(makeInitialCells(3.48, 44, 18), { internalResistance: 0.7, chargeRateLimit: 70, coolingStatus: 'passive' });
    case 'normal_driving':
      return makeInitialPack(makeInitialCells(4.05, 26, 85), { chargingDirection: 'discharging' });
    case 'aggressive_driving':
      return makeInitialPack(makeInitialCells(4.14, 32, 90), { chargingDirection: 'discharging' });
    case 'cold_soak_overnight':
      return makeInitialPack(makeInitialCells(3.58, -10, 65), { internalResistance: 3.2 });
    case 'charging_frozen':
      return makeInitialPack(makeInitialCells(3.45, -15, 28), { internalResistance: 4.1 });
    case 'heat_soak':
      return makeInitialPack(makeInitialCells(3.71, 38, 40));
    case 'parking_sun':
      return makeInitialPack(makeInitialCells(3.9, 28, 80));
    case 'high_soc_storage':
      return makeInitialPack(makeInitialCells(4.1, 22, 95));
    case 'low_soc_storage':
      return makeInitialPack(makeInitialCells(3.35, 22, 8));
    case 'high_temp_storage':
      return makeInitialPack(makeInitialCells(3.85, 35, 50));
    case 'long_term_parking':
      return makeInitialPack(makeInitialCells(4.05, 28, 85), { parkingAdvisor: { show: true, recommendedSOC: 50, estimatedLoss: 0.8 } });
    case 'deep_cycles':
    case 'high_crate_cycles':
    case 'frequent_fast_charging':
      return makeInitialPack(makeInitialCells(4.2, 26, 100));
    case 'shallow_cycles':
      return makeInitialPack(makeInitialCells(3.85, 25, 80));
    case 'partial_soc_cycling':
      return makeInitialPack(makeInitialCells(3.77, 24, 55));
    default:
      return makeInitialPack(INITIAL_CELLS);
  }
}

// ─── store ───────────────────────────────────────────────────────────────────

const INITIAL_CALC_INPUTS: CalcInputs = {
  // SOC OCV
  measuredVoltage: 3.72,
  chemistry: 'NMC',
  restTimeMin: 30,
  cellTemp: 25,
  // SOC Coulomb
  startingSoc: 50,
  nominalCapacityAh: 75,
  soh: 95,
  avgCurrent: -50,
  elapsedSeconds: 600,
  coulombicEfficiency: 99.5,
  sensorErrorPct: 1.0,
  // SOH Resistance
  voltageBeforePulse: 3.72,
  voltageDuringPulse: 3.61,
  pulseCurrent: 50,
  refResistanceNew: 1.2,
  refResistanceEol: 2.4,
  pulseTemp: 25,
  // SOH Capacity
  socStart: 95,
  socEnd: 10,
  measuredChargeAh: 63.75,
  nominalCapAh: 75,
  cycleCount: 500,
  // SOE
  currentSoc: 60,
  nominalEnergyKwh: 75,
  packVoltageNow: 380,
  dischargeCurrent: 100,
  packResistanceMohm: 120,
  packTempC: 22,
};

export const useBmsStore = create<BmsStore>((set, get) => ({
  packState: makeInitialPack(INITIAL_CELLS),
  activeScenario: 'normal',
  activeGroup: 'fault',
  simulationRunning: true,
  tickCount: 0,
  hasTriggeredScenario: false,
  simTimeMs: 0,
  logIdCounter: 1,
  // CCS initial state
  ccsOpen: false,
  ccsStep: 0,
  ccsRunning: false,
  ccsSpeed: 1,
  ccsStepMode: false,
  ccsPaymentScenario: 'app_pre_auth',
  // View
  activeView: 'simulator',
  // Calculator
  activeCalculator: 'soc_ocv',
  calcInputs: INITIAL_CALC_INPUTS,
  // Pack Designer
  packDesigner: {
    currentStep: 1,
    selectedCellId: 'panasonic-ncr21700a',
    comparedCellIds: [],
    cellFilter: { chemistry: 'all', format: 'all' },
    seriesCount: 16,
    parallelCount: 4,
    topologyCompareEnabled: false,
    altSeriesCount: 8,
    altParallelCount: 8,
    bmsConfig: { ...computeDefaultBmsConfig(CELL_LIBRARY[1], 16, 4) },
    selectedUseCase: 'passenger_ev',
    customPackLoaded: false,
  },

  setCcsOpen: (open) => set(open
    ? { ccsOpen: true }
    : { ccsOpen: false, ccsStep: 0, ccsRunning: false }
  ),
  setCcsStep: (step) => set({ ccsStep: step }),
  setCcsRunning: (running) => set({ ccsRunning: running }),
  setCcsSpeed: (speed) => set({ ccsSpeed: speed }),
  setCcsStepMode: (stepMode) => set({ ccsStepMode: stepMode }),
  advanceCcsStep: () => {
    const { ccsStep } = get();
    const next = ccsStep + 1;
    if (next >= 32) {
      set({ ccsStep: 31, ccsRunning: false });
    } else {
      set({ ccsStep: next });
    }
  },
  setCcsPaymentScenario: (s) => set({ ccsPaymentScenario: s }),
  setActiveView: (view) => set({ activeView: view }),
  setActiveCalculator: (id) => set({ activeCalculator: id as BmsStore['activeCalculator'] }),
  updateCalcInput: (key, value) => set(s => ({ calcInputs: { ...s.calcInputs, [key]: value } })),

  // Pack Designer actions
  pdSetStep: (step) => set(s => ({ packDesigner: { ...s.packDesigner, currentStep: step } })),
  pdSelectCell: (cellId) => {
    const cell = CELL_LIBRARY.find(c => c.id === cellId);
    set(s => {
      const pd = s.packDesigner;
      const newConfig = cell
        ? { ...computeDefaultBmsConfig(cell, pd.seriesCount, pd.parallelCount) }
        : pd.bmsConfig;
      return {
        packDesigner: {
          ...pd,
          selectedCellId: cellId,
          bmsConfig: newConfig,
        },
      };
    });
  },
  pdToggleCompareCell: (cellId) => set(s => {
    const current = s.packDesigner.comparedCellIds;
    const next = current.includes(cellId)
      ? current.filter(id => id !== cellId)
      : current.length < 3 ? [...current, cellId] : current;
    return { packDesigner: { ...s.packDesigner, comparedCellIds: next } };
  }),
  pdSetFilter: (filter) => set(s => ({
    packDesigner: {
      ...s.packDesigner,
      cellFilter: { ...s.packDesigner.cellFilter, ...filter },
    },
  })),
  pdSetSeries: (seriesCount) => set(s => {
    const pd = s.packDesigner;
    const cell = CELL_LIBRARY.find(c => c.id === pd.selectedCellId);
    const newConfig = cell
      ? { ...computeDefaultBmsConfig(cell, seriesCount, pd.parallelCount) }
      : pd.bmsConfig;
    return { packDesigner: { ...pd, seriesCount, bmsConfig: { ...newConfig, bmsConfigUserModified: pd.bmsConfig.bmsConfigUserModified } } };
  }),
  pdSetParallel: (parallelCount) => set(s => {
    const pd = s.packDesigner;
    const cell = CELL_LIBRARY.find(c => c.id === pd.selectedCellId);
    const newConfig = cell
      ? { ...computeDefaultBmsConfig(cell, pd.seriesCount, parallelCount) }
      : pd.bmsConfig;
    return { packDesigner: { ...pd, parallelCount, bmsConfig: { ...newConfig, bmsConfigUserModified: pd.bmsConfig.bmsConfigUserModified } } };
  }),
  pdApplyPreset: (presetId) => {
    const preset = TOPOLOGY_PRESETS.find(p => p.id === presetId);
    if (!preset || !preset.cellId) return;
    const cell = CELL_LIBRARY.find(c => c.id === preset.cellId);
    if (!cell) return;
    set(s => ({
      packDesigner: {
        ...s.packDesigner,
        selectedCellId: preset.cellId,
        seriesCount: preset.s,
        parallelCount: preset.p,
        selectedUseCase: preset.useCase,
        bmsConfig: { ...computeDefaultBmsConfig(cell, preset.s, preset.p) },
      },
    }));
  },
  pdSetBmsConfig: (updates) => set(s => ({
    packDesigner: {
      ...s.packDesigner,
      bmsConfig: { ...s.packDesigner.bmsConfig, ...updates, bmsConfigUserModified: true },
    },
  })),
  pdResetBmsConfig: () => set(s => {
    const pd = s.packDesigner;
    const cell = CELL_LIBRARY.find(c => c.id === pd.selectedCellId);
    if (!cell) return s;
    return {
      packDesigner: {
        ...pd,
        bmsConfig: { ...computeDefaultBmsConfig(cell, pd.seriesCount, pd.parallelCount) },
      },
    };
  }),
  pdSetUseCase: (useCase) => set(s => ({
    packDesigner: { ...s.packDesigner, selectedUseCase: useCase },
  })),
  pdApplySuggestion: (cellId, seriesCount, parallelCount) => {
    const cell = CELL_LIBRARY.find(c => c.id === cellId);
    set(s => ({
      packDesigner: {
        ...s.packDesigner,
        selectedCellId: cellId,
        seriesCount,
        parallelCount,
        bmsConfig: cell
          ? { ...computeDefaultBmsConfig(cell, seriesCount, parallelCount) }
          : s.packDesigner.bmsConfig,
      },
    }));
  },
  pdLoadIntoSimulator: () => set({ activeView: 'simulator', packDesigner: { ...get().packDesigner, customPackLoaded: true } }),

  setActiveGroup: (group) => set({ activeGroup: group }),

  triggerScenario: (scenario) => {
    const pack = getInitialPackForScenario(scenario);
    const elapsed = 0;
    set({
      activeScenario: scenario,
      tickCount: 0,
      simTimeMs: 0,
      logIdCounter: 2,
      hasTriggeredScenario: scenario !== 'normal',
      packState: {
        ...pack,
        eventLog: [
          { id: 1, time: elapsed, level: 'BMS', message: `Scenario activated: ${scenario.replace(/_/g, ' ').toUpperCase()}` },
          { id: 0, time: elapsed, level: 'INFO', message: 'System initialized' },
        ],
      },
    });
  },

  resetSimulation: () => {
    set({
      packState: makeInitialPack(makeInitialCells()),
      activeScenario: 'normal',
      activeGroup: 'fault',
      tickCount: 0,
      simTimeMs: 0,
      logIdCounter: 1,
      hasTriggeredScenario: false,
    });
  },

  tick: () => {
    const state = get();
    if (!state.simulationRunning) return;

    const tick = state.tickCount;
    const scenario = state.activeScenario;
    const ps = state.packState;
    const elapsed = state.simTimeMs + TICK_MS;
    const waveMode = getWaveformMode(scenario);

    // Auto-reset thermal runaway
    if (scenario === 'thermal_runaway' && tick > 50) {
      const newSoh = Math.max(85, ps.soh - 0.1);
      const resetCells = makeInitialCells().map(c => ({ ...c, soc: 60 }));
      const newPack = makeInitialPack(resetCells);
      set(s => ({
        ...s,
        activeScenario: 'normal' as Scenario,
        tickCount: 0,
        simTimeMs: elapsed,
        packState: {
          ...newPack,
          soh: newSoh,
          eventLog: [
            { id: s.logIdCounter + 1, time: elapsed, level: 'BMS' as const, message: 'Emergency shutdown complete. SOH permanently reduced.' },
            { id: s.logIdCounter, time: elapsed, level: 'ERROR' as const, message: 'CRITICAL: THERMAL RUNAWAY — EMERGENCY SHUTDOWN' },
            ...ps.eventLog,
          ].slice(0, 100),
        },
        logIdCounter: s.logIdCounter + 2,
      }));
      return;
    }

    const newCells = updateCellsForScenario(ps.cells, scenario, tick, ps.currentCutoff);
    const newPackV = calcPackVoltage(newCells);
    const newPackTemp = calcPackTemp(newCells);
    const newSoc = calcPackSOC(newCells);
    const newImbalance = calcCellImbalance(newCells);
    const newFaults = detectFaults(newCells, ps.packCurrent, scenario);
    const newProtections = faultsToProtections(newFaults, scenario);
    const hasCutoff = newFaults.some(f => ['OVERCHARGE','OVERDISCHARGE','OVERCURRENT','THERMAL_RUNAWAY','CHARGE_INHIBIT'].includes(f))
      || (scenario === 'overtemperature' && newFaults.includes('OVERTEMPERATURE'));
    const avgSoc = newSoc;

    // Internal resistance (cold/aged)
    const avgTemp = newPackTemp;
    const irBase = 0.8 + (ps.soh < 90 ? (100 - ps.soh) * 0.04 : 0);
    const irTemp = avgTemp < 0 ? irBase * 4 : avgTemp < 10 ? irBase * 2.5 : avgTemp < 20 ? irBase * 1.5 : irBase;
    const newIR = parseFloat(irTemp.toFixed(2));

    // Charge rate limit
    let newChargeRateLimit = 100;
    if (scenario === 'cold_pack_fast_charge') {
      newChargeRateLimit = avgTemp < 10 ? 27 : avgTemp < 15 ? 45 : avgTemp < 20 ? 60 : 100;
    } else if (scenario === 'hot_pack_fast_charge') {
      newChargeRateLimit = avgTemp > 50 ? 25 : avgTemp > 46 ? 50 : avgTemp > 44 ? 70 : 100;
    }

    // Cooling status
    let newCoolingStatus = ps.coolingStatus;
    if (['hot_pack_fast_charge','aggressive_driving','heat_soak','parking_sun'].includes(scenario)) {
      newCoolingStatus = avgTemp > 44 ? 'active' : avgTemp > 40 ? 'passive' : 'nominal';
    }

    // Discharge power limit
    let newDischargePowerLimit = 100;
    if (scenario === 'aggressive_driving') {
      newDischargePowerLimit = avgTemp > 50 ? 34 : avgTemp > 46 ? 51 : avgTemp > 42 ? 80 : 100;
    }

    // SOH degradation
    const sohDelta = computeSohDelta(scenario, tick);
    const newSoh = Math.max(50, ps.soh - Math.abs(sohDelta));

    // Simulated time
    const calendarAging = ['high_soc_storage','low_soc_storage','high_temp_storage','long_term_parking'].includes(scenario);
    const cycleAging = ['deep_cycles','shallow_cycles','high_crate_cycles','frequent_fast_charging','partial_soc_cycling'].includes(scenario);
    const newSimulatedMonths = calendarAging ? tick : ps.simulatedMonths;
    const newSimulatedCycles = cycleAging ? Math.floor(tick / 20) : ps.simulatedCycles;

    // Pack current
    const newPackCurrent = scenarioCurrent(scenario, tick, hasCutoff, avgSoc, newCells);

    // Direction follows the current that is actually flowing
    const direction: PackState['chargingDirection'] =
      hasCutoff ? 'cutoff'
      : newPackCurrent > 0.5 ? 'charging'
      : newPackCurrent < -0.5 ? 'discharging'
      : 'idle';

    // Event log
    const addedFaults = newFaults.filter(f => !ps.faults.includes(f));
    const newLogEntries: LogEntry[] = addedFaults.map((f, i) => ({
      id: state.logIdCounter + i, time: elapsed, level: 'ERROR', message: faultMessage(f, scenario),
    }));
    const lid = state.logIdCounter + addedFaults.length;

    // True on the single tick where a rising value passes a threshold
    const rose = (prev: number, next: number, limit: number) => prev < limit && next >= limit;
    const tempRose = (limit: number) => rose(ps.packTemperature, newPackTemp, limit);

    // Scenario-specific log entries
    if (scenario === 'charging' && tick === 1) newLogEntries.push({ id: lid, time: elapsed, level: 'INFO', message: 'Charging started (6.6kW AC L2)' });
    if (scenario === 'charging' && rose(ps.soc, newSoc, L2_TARGET_SOC)) newLogEntries.push({ id: lid, time: elapsed, level: 'BMS', message: 'CHARGE COMPLETE — BMS STOPS CHARGER' });
    if (scenario === 'dc_fast_charging' && tick === 1) newLogEntries.push({ id: lid, time: elapsed, level: 'INFO', message: 'DC fast charging started — 350A CC phase' }, { id: lid + 1, time: elapsed, level: 'WARN', message: 'High current detected — monitoring cell temperatures' });
    if (scenario === 'dc_fast_charging' && ps.soc <= 80 && newSoc > 80) newLogEntries.push({ id: lid, time: elapsed, level: 'BMS', message: 'CC→CV transition — tapering current to protect cells' });
    if (scenario === 'cell_imbalance' && tick === 40) newLogEntries.push({ id: lid, time: elapsed, level: 'BMS', message: 'Balancing circuit activated (C03, C06, C12, C18)' });
    if (scenario === 'overtemperature' && tick === 60) newLogEntries.push({ id: lid, time: elapsed, level: 'WARN', message: 'HIGH TEMPERATURE — REDUCING CHARGE RATE' });
    if (scenario === 'deep_discharge' && tick === 1) newLogEntries.push({ id: lid, time: elapsed, level: 'INFO', message: 'Discharge load applied' });
    if (scenario === 'cold_pack_fast_charge' && tick === 1) newLogEntries.push({ id: lid, time: elapsed, level: 'INFO', message: 'DC fast charger connected (150kW requested)' }, { id: lid + 1, time: elapsed, level: 'BMS', message: `Low temp detected (${avgTemp.toFixed(0)}°C) — charge rate limited to 27%` });
    if (scenario === 'cold_pack_fast_charge' && tempRose(10)) newLogEntries.push({ id: lid, time: elapsed, level: 'BMS', message: 'Pack above 10°C — charge rate increasing to 45%' });
    if (scenario === 'cold_pack_fast_charge' && tempRose(15)) newLogEntries.push({ id: lid, time: elapsed, level: 'BMS', message: 'Pack above 15°C — charge rate increasing to 60%' });
    if (scenario === 'cold_pack_fast_charge' && tempRose(20)) newLogEntries.push({ id: lid, time: elapsed, level: 'BMS', message: 'Optimal temp zone reached — charge rate 100%' });
    if (scenario === 'hot_pack_fast_charge' && tick === 1) newLogEntries.push({ id: lid, time: elapsed, level: 'WARN', message: `High pack temp (${avgTemp.toFixed(0)}°C) — charge rate limited to 70%` });
    if (scenario === 'hot_pack_fast_charge' && tick === 30) newLogEntries.push({ id: lid, time: elapsed, level: 'BMS', message: 'Cooling request active — waiting for temp drop' });
    if (scenario === 'charging_frozen' && tick === 1) newLogEntries.push({ id: lid, time: elapsed, level: 'BMS', message: `CHARGE INHIBIT — pack temp ${ps.packTemperature.toFixed(0)}°C (below -5°C minimum)` }, { id: lid + 1, time: elapsed, level: 'BMS', message: 'Pre-conditioning heater activated' });
    if (scenario === 'charging_frozen' && tempRose(5)) newLogEntries.push({ id: lid, time: elapsed, level: 'BMS', message: 'Temp threshold reached (5°C) — trickle charge enabled (5A)' });
    if (scenario === 'normal_driving' && tick === 1) newLogEntries.push({ id: lid, time: elapsed, level: 'INFO', message: 'Drive mode active — highway cruise (-120A)' });
    if (scenario === 'aggressive_driving' && tempRose(42)) newLogEntries.push({ id: lid, time: elapsed, level: 'WARN', message: 'Thermal derating — power output limited' });
    if (scenario === 'heat_soak' && tick === 20) newLogEntries.push({ id: lid, time: elapsed, level: 'WARN', message: `Pack temp rising post-drive (${avgTemp.toFixed(0)}°C)` });
    if (scenario === 'parking_sun' && tick === 30) newLogEntries.push({ id: lid, time: elapsed, level: 'BMS', message: 'Active cooling engaged — high ambient detected' });
    if (scenario === 'high_soc_storage' && tick === 1) newLogEntries.push({ id: lid, time: elapsed, level: 'WARN', message: 'High SOC storage detected (95%) — accelerated aging active' });
    if (scenario === 'low_soc_storage' && tick === 3) newLogEntries.push({ id: lid, time: elapsed, level: 'WARN', message: `SOC ${newSoc.toFixed(0)}% — copper dissolution risk zone entered` });
    if (scenario === 'low_soc_storage' && tick === 4) newLogEntries.push({ id: lid, time: elapsed, level: 'ERROR', message: 'Cell C07, C19: Deep discharge during storage — internal short risk' });
    if (scenario === 'long_term_parking' && tick === 1) newLogEntries.push({ id: lid, time: elapsed, level: 'WARN', message: 'High SOC for long-term parking (85%) — recommend 50%' });
    if (calendarAging && tick > 0 && tick % 6 === 0) newLogEntries.push({ id: lid, time: elapsed, level: 'INFO', message: `Calendar aging: ${tick} months elapsed — SOH ${newSoh.toFixed(1)}%` });
    if (cycleAging && tick % 20 === 0 && tick > 0) newLogEntries.push({ id: lid, time: elapsed, level: 'INFO', message: `Cycle ${newSimulatedCycles} complete — SOH ${newSoh.toFixed(1)}%` });
    if (scenario === 'high_crate_cycles' && newSoh < 80 && ps.soh >= 80) newLogEntries.push({ id: lid, time: elapsed, level: 'WARN', message: `Below 80% SOH threshold at cycle ${newSimulatedCycles}` });

    // Waveform
    const voltages = newCells.map(c => c.voltage);
    const wavePoint: WaveformPoint = {
      t: waveMode === 'soh_months' ? newSimulatedMonths : waveMode === 'soh_cycles' ? newSimulatedCycles : elapsed,
      avg: newPackV / newCells.length,
      high: Math.max(...voltages),
      low: Math.min(...voltages),
      soh: newSoh,
      sohOptimal: getOptimalSohAtPoint(scenario, tick),
    };
    const newWaveform = [...ps.waveformHistory, wavePoint].slice(-80);

    set(s => ({
      tickCount: tick + 1,
      simTimeMs: elapsed,
      logIdCounter: s.logIdCounter + newLogEntries.length,
      packState: {
        ...ps,
        cells: newCells,
        packVoltage: newPackV,
        packCurrent: newPackCurrent,
        packTemperature: newPackTemp,
        soc: newSoc,
        soh: newSoh,
        cellImbalance: newImbalance,
        faults: newFaults,
        protectionsActive: newProtections,
        currentCutoff: hasCutoff,
        chargingDirection: direction,
        internalResistance: newIR,
        chargePowerLimit: newChargeRateLimit,
        dischargePowerLimit: newDischargePowerLimit,
        simulatedMonths: newSimulatedMonths,
        simulatedCycles: newSimulatedCycles,
        coolingStatus: newCoolingStatus,
        chargeRateLimit: newChargeRateLimit,
        eventLog: newLogEntries.length > 0 ? [...newLogEntries, ...ps.eventLog].slice(0, 100) : ps.eventLog,
        waveformHistory: newWaveform,
      },
    }));
  },
}));
