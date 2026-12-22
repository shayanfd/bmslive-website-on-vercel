export type CellState = 'normal' | 'warning' | 'fault' | 'balancing' | 'disconnected' | 'cold' | 'hot' | 'aged' | 'compromised';

export function voltageToState(voltage: number): CellState {
  if (voltage > 4.25) return 'fault';
  if (voltage > 4.18) return 'warning';
  if (voltage < 3.0)  return 'fault';
  if (voltage < 3.2)  return 'warning';
  return 'normal';
}

export function stateToColor(state: CellState, temperature?: number): string {
  if (state === 'balancing')   return '#38BDF8';
  if (state === 'disconnected') return '#334E68';
  if (state === 'compromised') return '#FF3B3B';
  if (state === 'cold')        return '#38BDF8';
  if (state === 'hot')         return '#FF6B00';
  if (state === 'aged')        return '#6B8FAB';
  if (state === 'fault')       return '#FF3B3B';
  if (state === 'warning') {
    if (temperature && temperature > 45) return '#FF6B00';
    return '#FFB800';
  }
  if (temperature && temperature > 40) return '#FFB800';
  return '#00FF88';
}

export function stateToGlow(state: CellState): string {
  if (state === 'fault' || state === 'compromised') return '0 0 12px rgba(255,59,59,0.5)';
  if (state === 'warning' || state === 'hot') return '0 0 8px rgba(255,184,0,0.4)';
  if (state === 'balancing' || state === 'cold') return '0 0 8px rgba(56,189,248,0.4)';
  if (state === 'aged') return '0 0 4px rgba(107,143,171,0.2)';
  return '0 0 6px rgba(0,255,136,0.2)';
}
