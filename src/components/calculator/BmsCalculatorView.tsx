import React from 'react';
import { useShallow } from 'zustand/react/shallow';
import { useBmsStore } from '../../store/useBmsStore';
import { SocOcvCalculator } from './calculators/SocOcvCalculator';
import { SocCoulombCalculator } from './calculators/SocCoulombCalculator';
import { SohResistanceCalculator } from './calculators/SohResistanceCalculator';
import { SohCapacityCalculator } from './calculators/SohCapacityCalculator';
import { SoeCalculator } from './calculators/SoeCalculator';
import { ChargeTimeEstimator } from './calculators/ChargeTimeEstimator';

const CALC_TABS = [
  { id: 'soc_ocv', label: 'SOC: Voltage', icon: '📈' },
  { id: 'soc_coulomb', label: 'SOC: Coulomb', icon: '⚡' },
  { id: 'soh_resistance', label: 'SOH: Resistance', icon: '🔬' },
  { id: 'soh_capacity', label: 'SOH: Capacity', icon: '🔋' },
  { id: 'soe', label: 'SOE: Energy', icon: '⚡' },
  { id: 'charge_time', label: 'Charge Time', icon: '🔌' },
];

export const BmsCalculatorView: React.FC = () => {
  const { activeCalculator, setActiveCalculator, setActiveView } = useBmsStore(useShallow(s => ({
    activeCalculator: s.activeCalculator,
    setActiveCalculator: s.setActiveCalculator,
    setActiveView: s.setActiveView,
  })));

  function renderCalculator() {
    switch (activeCalculator) {
      case 'soc_ocv': return <SocOcvCalculator />;
      case 'soc_coulomb': return <SocCoulombCalculator />;
      case 'soh_resistance': return <SohResistanceCalculator />;
      case 'soh_capacity': return <SohCapacityCalculator />;
      case 'soe': return <SoeCalculator />;
      case 'charge_time': return <ChargeTimeEstimator />;
      default: return <SocOcvCalculator />;
    }
  }

  return (
    <div className="max-w-screen-xl mx-auto px-4 py-4">
      {/* Back + title row */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 16 }}>
        <button
          onClick={() => setActiveView('simulator')}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 6,
            padding: '5px 12px',
            borderRadius: 6,
            background: 'rgba(255,255,255,0.04)',
            border: '1px solid #1E3A5F',
            color: 'var(--text-muted)',
            fontFamily: 'JetBrains Mono',
            fontSize: 10,
            cursor: 'pointer',
          }}
        >
          ← Live Simulator
        </button>
        <div style={{ fontFamily: 'Space Grotesk', fontSize: 16, fontWeight: 700, color: '#E8F4FF' }}>
          BMS Calculator
        </div>
        <div style={{
          fontFamily: 'DM Sans',
          fontSize: 11,
          color: 'var(--text-muted)',
        }}>
          Interactive calculations for SOC, SOH, and SOE
        </div>
      </div>

      {/* Calculator tabs */}
      <div style={{
        display: 'flex',
        gap: 4,
        marginBottom: 20,
        overflowX: 'auto',
        paddingBottom: 4,
      }}>
        {CALC_TABS.map((tab) => {
          const isActive = activeCalculator === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveCalculator(tab.id)}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 6,
                padding: '8px 14px',
                borderRadius: 8,
                border: `1px solid ${isActive ? 'rgba(0,255,136,0.4)' : '#1E3A5F'}`,
                background: isActive ? 'rgba(0,255,136,0.1)' : 'rgba(255,255,255,0.02)',
                color: isActive ? '#00FF88' : 'var(--text-muted)',
                fontFamily: 'DM Sans',
                fontSize: 12,
                fontWeight: isActive ? 600 : 400,
                cursor: 'pointer',
                whiteSpace: 'nowrap',
                transition: 'all 0.15s ease',
              }}
            >
              <span style={{ fontSize: 14 }}>{tab.icon}</span>
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Calculator content */}
      <div style={{
        background: 'var(--bg-panel)',
        border: '1px solid var(--border-dim)',
        borderRadius: 12,
        padding: 20,
      }}>
        {renderCalculator()}
      </div>
    </div>
  );
};
