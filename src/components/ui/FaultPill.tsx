import React from 'react';
import type { Protection } from '../../store/useBmsStore';

const PROTECTION_LABELS: Record<Protection, string> = {
  OVERCHARGE_PROT: 'OVERCHARGE PROT',
  OVERDISCHARGE_PROT: 'OVERDISCHARGE PROT',
  OVERCURRENT_PROT: 'OVERCURRENT PROT',
  OVERTEMP_PROT: 'OVERTEMP PROT',
  CELL_BALANCE: 'CELL BALANCE',
  SHORT_CIRCUIT_PROT: 'SHORT CIRCUIT PROT',
  CHARGE_INHIBIT: 'CHARGE INHIBIT',
  THERMAL_DERATING: 'THERMAL DERATING',
  COOLING_REQUEST: 'COOLING REQUEST',
  PRECONDITIONING_HEATER: 'PRECONDITIONING',
  POWER_LIMIT_ACTIVE: 'POWER LIMITED',
  DEEP_DISCHARGE_ALERT: 'DEEP DISCHARGE',
  SELF_DISCHARGE_WARNING: 'SELF DISCHARGE',
};

// Categorize: 'critical' = red fault, 'warn' = amber throttling, 'info' = blue informational
const PROTECTION_TONE: Record<Protection, 'critical' | 'warn' | 'info'> = {
  OVERCHARGE_PROT: 'critical',
  OVERDISCHARGE_PROT: 'critical',
  OVERCURRENT_PROT: 'critical',
  OVERTEMP_PROT: 'critical',
  SHORT_CIRCUIT_PROT: 'critical',
  CHARGE_INHIBIT: 'warn',
  THERMAL_DERATING: 'warn',
  POWER_LIMIT_ACTIVE: 'warn',
  DEEP_DISCHARGE_ALERT: 'warn',
  CELL_BALANCE: 'info',
  COOLING_REQUEST: 'info',
  PRECONDITIONING_HEATER: 'info',
  SELF_DISCHARGE_WARNING: 'info',
};

const TONE_STYLES = {
  critical: { color: '#FF3B3B', border: '#FF3B3B', bg: 'rgba(255,59,59,0.15)', pulse: 'pulse-red' },
  warn:     { color: '#FFB800', border: '#FFB800', bg: 'rgba(255,184,0,0.13)', pulse: '' },
  info:     { color: '#38BDF8', border: '#38BDF8', bg: 'rgba(56,189,248,0.12)', pulse: '' },
};

const ALL_PROTECTIONS: Protection[] = [
  'OVERCHARGE_PROT', 'OVERDISCHARGE_PROT', 'OVERCURRENT_PROT',
  'OVERTEMP_PROT', 'CELL_BALANCE', 'SHORT_CIRCUIT_PROT',
  'CHARGE_INHIBIT', 'THERMAL_DERATING', 'COOLING_REQUEST',
  'PRECONDITIONING_HEATER', 'POWER_LIMIT_ACTIVE',
  'DEEP_DISCHARGE_ALERT', 'SELF_DISCHARGE_WARNING',
];

export const ProtectionBadges: React.FC<{ active: Protection[] }> = ({ active }) => (
  <div className="flex flex-wrap gap-1.5">
    {ALL_PROTECTIONS.map(p => {
      const isActive = active.includes(p);
      const tone = TONE_STYLES[PROTECTION_TONE[p]];
      return (
        <span
          key={p}
          className={isActive ? tone.pulse : ''}
          style={{
            fontFamily: 'JetBrains Mono',
            fontSize: 9,
            padding: '3px 8px',
            borderRadius: 4,
            border: `1px solid ${isActive ? tone.border : '#1A2740'}`,
            background: isActive ? tone.bg : 'rgba(26,39,64,0.4)',
            color: isActive ? tone.color : 'var(--text-muted)',
            letterSpacing: '0.05em',
            transition: 'all 0.3s',
          }}
        >
          {PROTECTION_LABELS[p]}
        </span>
      );
    })}
  </div>
);
