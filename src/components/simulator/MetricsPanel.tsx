import React from 'react';
import { useBmsStore } from '../../store/useBmsStore';
import { MetricCard } from '../ui/MetricCard';
import { GaugeArc } from '../ui/GaugeArc';
import { GlossaryTooltip } from '../ui/GlossaryTooltip';
import { fmtA, fmtTemp, fmtMv, fmtPackV } from '../../utils/formatters';

export const MetricsPanel: React.FC = () => {
  const packState = useBmsStore(s => s.packState);
  const { soc, soh, packVoltage, packCurrent, packTemperature, cellImbalance, chargingDirection } = packState;

  const tempColor = packTemperature > 50 ? '#FF3B3B' : packTemperature > 40 ? '#FFB800' : '#00FF88';
  const imbalanceColor = cellImbalance > 50 ? '#FF3B3B' : cellImbalance > 20 ? '#FFB800' : '#00FF88';

  const directionIcon = chargingDirection === 'cutoff' ? '✗' : chargingDirection === 'charging' ? '→' : chargingDirection === 'discharging' ? '←' : '—';
  const directionColor = chargingDirection === 'cutoff' ? '#FF3B3B' : chargingDirection === 'charging' ? '#00FF88' : chargingDirection === 'discharging' ? '#38BDF8' : '#738CA6';
  const directionLabel = chargingDirection === 'cutoff' ? 'BMS CUTOFF' : chargingDirection === 'charging' ? 'CHARGING' : chargingDirection === 'discharging' ? 'DISCHARGING' : 'IDLE';

  return (
    <div className="flex flex-col gap-4">
      {/* SOC Gauge */}
      <div className="flex justify-center">
        <GaugeArc value={soc} size={160} label="SOC" />
      </div>

      {/* Metric grid */}
      <div className="grid grid-cols-2 gap-2">
        <MetricCard label="SOC" value={`${Math.round(soc)}`} unit="%" color="#00FF88" size="lg" glossaryTerm="SOC" pulse={soc < 10} />
        <MetricCard label="SOH" value={`${Math.round(soh)}`} unit="%" color={soh < 80 ? '#FF3B3B' : '#00FF88'} size="lg" glossaryTerm="SOH" />
        <MetricCard label="VOLT" value={fmtPackV(packVoltage)} color="#38BDF8" size="md" />
        <MetricCard label="CURR" value={fmtA(packCurrent)} color="#38BDF8" size="md" />
        <MetricCard label="TEMP" value={fmtTemp(packTemperature)} color={tempColor} size="md" />
        <MetricCard label="ΔV" value={fmtMv(cellImbalance)} color={imbalanceColor} size="sm" glossaryTerm="ΔV" />
      </div>

      {/* SOH bar */}
      <div className="flex flex-col gap-1">
        <div className="flex justify-between items-center">
          <span className="text-xs uppercase tracking-widest flex items-center gap-1" style={{ color: 'var(--text-secondary)', fontFamily: 'DM Sans' }}>
            Battery Health <GlossaryTooltip term="SOH" />
          </span>
          <span style={{ fontFamily: 'JetBrains Mono', fontSize: 12, color: soh < 80 ? '#FF3B3B' : '#00FF88' }}>{Math.round(soh)}%</span>
        </div>
        <div style={{ height: 8, background: '#1A2740', borderRadius: 4, overflow: 'hidden' }}>
          <div
            style={{
              height: '100%',
              width: `${soh}%`,
              background: soh < 80 ? '#FF3B3B' : '#00FF88',
              borderRadius: 4,
              transition: 'width 0.5s ease, background 0.3s',
              boxShadow: `0 0 8px ${soh < 80 ? 'rgba(255,59,59,0.4)' : 'rgba(0,255,136,0.3)'}`,
            }}
          />
        </div>
      </div>

      {/* Context metrics */}
      {packState.internalResistance > 1.0 && (
        <div className="flex justify-between items-center px-3 py-2 rounded-lg text-xs" style={{ background: 'var(--bg-card)', border: '1px solid var(--border-dim)' }}>
          <span style={{ color: 'var(--text-secondary)', fontFamily: 'DM Sans' }}>INT. RESISTANCE</span>
          <span style={{ fontFamily: 'JetBrains Mono', color: packState.internalResistance > 2 ? '#FF3B3B' : '#FFB800' }}>{packState.internalResistance.toFixed(1)}mΩ</span>
        </div>
      )}
      {packState.chargeRateLimit < 100 && (
        <div className="flex justify-between items-center px-3 py-2 rounded-lg text-xs" style={{ background: 'var(--bg-card)', border: '1px solid rgba(56,189,248,0.2)' }}>
          <span style={{ color: 'var(--text-secondary)', fontFamily: 'DM Sans' }}>CHARGE RATE LIMIT</span>
          <span style={{ fontFamily: 'JetBrains Mono', color: '#38BDF8' }}>{packState.chargeRateLimit}%</span>
        </div>
      )}
      {packState.dischargePowerLimit < 100 && (
        <div className="flex justify-between items-center px-3 py-2 rounded-lg text-xs" style={{ background: 'var(--bg-card)', border: '1px solid rgba(255,184,0,0.2)' }}>
          <span style={{ color: 'var(--text-secondary)', fontFamily: 'DM Sans' }}>POWER OUTPUT</span>
          <span style={{ fontFamily: 'JetBrains Mono', color: '#FFB800' }}>{packState.dischargePowerLimit}% of max</span>
        </div>
      )}
      {packState.simulatedMonths > 0 && (
        <div className="flex justify-between items-center px-3 py-2 rounded-lg text-xs" style={{ background: 'rgba(56,189,248,0.06)', border: '1px solid rgba(56,189,248,0.2)' }}>
          <span style={{ color: '#38BDF8', fontFamily: 'DM Sans' }}>SIMULATED TIME</span>
          <span style={{ fontFamily: 'JetBrains Mono', color: '#38BDF8' }}>{packState.simulatedMonths} months</span>
        </div>
      )}
      {packState.simulatedCycles > 0 && (
        <div className="flex justify-between items-center px-3 py-2 rounded-lg text-xs" style={{ background: 'rgba(0,255,136,0.05)', border: '1px solid rgba(0,255,136,0.15)' }}>
          <span style={{ color: '#00FF88', fontFamily: 'DM Sans' }}>CYCLE COUNT</span>
          <span style={{ fontFamily: 'JetBrains Mono', color: '#00FF88' }}>{packState.simulatedCycles}</span>
        </div>
      )}
      {packState.parkingAdvisor.show && (
        <div className="flex flex-col gap-1 px-3 py-2 rounded-lg text-xs" style={{ background: 'rgba(255,184,0,0.07)', border: '1px solid rgba(255,184,0,0.2)' }}>
          <span style={{ color: '#FFB800', fontFamily: 'DM Sans', fontWeight: 600 }}>PARKING ADVISOR</span>
          <div className="flex justify-between"><span style={{ color: 'var(--text-muted)' }}>Current SOC</span><span style={{ fontFamily: 'JetBrains Mono', color: '#FF3B3B' }}>{Math.round(packState.soc)}% ← too high</span></div>
          <div className="flex justify-between"><span style={{ color: 'var(--text-muted)' }}>Recommended</span><span style={{ fontFamily: 'JetBrains Mono', color: '#00FF88' }}>50% ← ideal</span></div>
        </div>
      )}

      {/* Current direction */}
      <div
        className="flex items-center justify-between px-3 py-2 rounded-lg"
        style={{ background: 'var(--bg-card)', border: `1px solid ${directionColor}40` }}
      >
        <span className="text-xs uppercase tracking-widest" style={{ color: 'var(--text-secondary)', fontFamily: 'DM Sans' }}>Current Flow</span>
        <div className="flex items-center gap-2">
          <span style={{ fontFamily: 'JetBrains Mono', fontSize: 18, color: directionColor }}>{directionIcon}</span>
          <span style={{ fontFamily: 'JetBrains Mono', fontSize: 10, color: directionColor }}>{directionLabel}</span>
        </div>
      </div>
    </div>
  );
};
