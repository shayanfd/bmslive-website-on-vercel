import type { BatteryCell } from '../store/useBmsStore';

export function calcPackVoltage(cells: BatteryCell[]): number {
  // 24 cells in series: sum of all voltages
  return cells.reduce((sum, c) => sum + c.voltage, 0);
}

export function calcPackSOC(cells: BatteryCell[]): number {
  return cells.reduce((sum, c) => sum + c.soc, 0) / cells.length;
}

export function calcPackTemp(cells: BatteryCell[]): number {
  return cells.reduce((sum, c) => sum + c.temperature, 0) / cells.length;
}

export function calcCellImbalance(cells: BatteryCell[]): number {
  const voltages = cells.map(c => c.voltage);
  return (Math.max(...voltages) - Math.min(...voltages)) * 1000; // mV
}

export function averageVoltage(cells: BatteryCell[]): number {
  return cells.reduce((s, c) => s + c.voltage, 0) / cells.length;
}

export function voltageToSOC(v: number): number {
  // Simplified linear map 3.0V=0% to 4.2V=100%
  return Math.max(0, Math.min(100, ((v - 3.0) / 1.2) * 100));
}
