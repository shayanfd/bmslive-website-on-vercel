import React from 'react';
import { useShallow } from 'zustand/react/shallow';
import { useBmsStore } from '../../store/useBmsStore';
import { useChallengeStore } from '../../store/useChallengeStore';
import { fmtPct, fmtTemp, fmtPackV } from '../../utils/formatters';
import { CELL_LIBRARY } from '../../data/cellLibrary';
import { computePackSpecs } from '../../utils/packCalculations';

export const Header: React.FC = () => {
  const { resetSimulation, activeView, setActiveView, packDesigner } = useBmsStore(useShallow(s => ({
    resetSimulation: s.resetSimulation,
    activeView: s.activeView,
    setActiveView: s.setActiveView,
    packDesigner: s.packDesigner,
  })));
  // Subscribe to the formatted values so the header only re-renders when the text changes
  const soc = useBmsStore(s => fmtPct(s.packState.soc));
  const packTemperature = useBmsStore(s => fmtTemp(s.packState.packTemperature));
  const packVoltage = useBmsStore(s => fmtPackV(s.packState.packVoltage));
  const hasFault = useBmsStore(s => s.packState.faults.length > 0);
  const openChallenge = useChallengeStore(s => s.openChallenge);

  // Derive pack designer specs for header chips
  const pdCell = CELL_LIBRARY.find(c => c.id === packDesigner.selectedCellId);
  const pdSpecs = pdCell
    ? computePackSpecs(pdCell, packDesigner.seriesCount, packDesigner.parallelCount)
    : null;

  const views = [
    { id: 'simulator', label: 'Live Simulator' },
    { id: 'calculator', label: 'BMS Calculator' },
    { id: 'pack_designer', label: 'Pack Designer' },
    { id: 'powertrain', label: 'Powertrain' },
    { id: 'degradation_ref', label: '📚 Degradation Ref' },
  ] as const;

  const headerReadouts = activeView === 'pack_designer' && pdSpecs
    ? [
        { label: 'VOLT', value: `${pdSpecs.voltageNominal.toFixed(1)}V` },
        { label: 'CAP', value: `${pdSpecs.capacityAh.toFixed(1)}Ah` },
        { label: 'kWh', value: pdSpecs.energyKwh.toFixed(1) },
      ]
    : [
        { label: 'SOC', value: soc },
        { label: 'TEMP', value: packTemperature },
        { label: 'VOLT', value: packVoltage },
      ];

  const statusLabel = activeView === 'pack_designer'
    ? (packDesigner.customPackLoaded ? 'CUSTOM PACK ACTIVE' : 'PACK DESIGNER')
    : activeView === 'degradation_ref' ? 'DEGRADATION REF'
    : activeView === 'powertrain' ? 'POWERTRAIN MAP'
    : activeView === 'calculator' ? 'BMS CALCULATOR'
    : hasFault ? '⚠ FAULT DETECTED' : 'SYSTEM NORMAL';

  return (
    <header className="sticky top-0 z-50" style={{
      background: 'rgba(3,6,15,0.97)',
      backdropFilter: 'blur(16px)',
      borderBottom: '1px solid var(--border-dim)',
    }}>
      {/* ── Top bar: logo + readouts + actions ── */}
      <div className="header-bar">
        {/* Logo */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexShrink: 0 }}>
          <div style={{
            width: 32, height: 32, borderRadius: 8,
            background: 'rgba(0,255,136,0.12)',
            border: '1px solid rgba(0,255,136,0.25)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}>
            <span style={{ fontSize: 16 }}>⚡</span>
          </div>
          <div>
            <h1 style={{ fontFamily: 'Space Grotesk, sans-serif', fontSize: 15, fontWeight: 700, color: '#00FF88', lineHeight: 1 }}>
              BMS Live
            </h1>
            <div className="header-tagline" style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 9, color: 'var(--text-muted)', letterSpacing: '0.08em', marginTop: 2 }}>
              BATTERY MANAGEMENT SIMULATOR
            </div>
          </div>
        </div>

        {/* Live readouts — centre */}
        <div className="header-readouts">
          {headerReadouts.map(r => (
            <div key={r.label} className="header-readout" style={{
              display: 'flex', flexDirection: 'column', alignItems: 'center',
              borderRadius: 8,
              background: 'var(--bg-card)', border: '1px solid var(--border-dim)',
            }}>
              <span style={{ fontFamily: 'DM Sans, sans-serif', fontSize: 9, color: 'var(--text-muted)', letterSpacing: '0.08em', textTransform: 'uppercase' }}>
                {r.label}
              </span>
              <span style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 14, fontWeight: 600, color: '#00FF88', lineHeight: 1.2 }}>
                {r.value}
              </span>
            </div>
          ))}

          {/* Status */}
          <div style={{
            display: 'flex', alignItems: 'center', gap: 7,
            borderRadius: 8,
            background: hasFault && activeView === 'simulator' ? 'rgba(255,59,59,0.08)' : 'rgba(0,255,136,0.06)',
            border: `1px solid ${hasFault && activeView === 'simulator' ? 'rgba(255,59,59,0.4)' : 'rgba(0,255,136,0.2)'}`,
          }}
            className={`header-status ${hasFault && activeView === 'simulator' ? 'pulse-red' : ''}`}
          >
            <span
              className={hasFault && activeView === 'simulator' ? 'pulse-red' : 'pulse-green'}
              style={{ fontSize: 7, color: hasFault && activeView === 'simulator' ? '#FF3B3B' : '#00FF88' }}
            >●</span>
            <span style={{
              fontFamily: 'JetBrains Mono, monospace', fontSize: 10, letterSpacing: '0.06em',
              color: hasFault && activeView === 'simulator' ? '#FF3B3B' : '#00FF88',
            }}>
              {statusLabel}
            </span>
          </div>
        </div>

        {/* Right: challenge + reset */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexShrink: 0 }}>
          <button
            onClick={openChallenge}
            className="pulse-cyan header-btn"
            style={{
              display: 'flex', alignItems: 'center', gap: 6,
              padding: '6px 14px', borderRadius: 8, cursor: 'pointer',
              border: '1px solid rgba(0,229,255,0.3)',
              background: 'rgba(0,229,255,0.08)',
              color: '#00E5FF',
              fontFamily: 'DM Sans, sans-serif', fontSize: 11, fontWeight: 700,
            }}
          >
            🏆 Challenge
          </button>
          {activeView !== 'pack_designer' && activeView !== 'powertrain' && activeView !== 'degradation_ref' && (
            <button onClick={resetSimulation} className="header-btn" style={{
              padding: '6px 14px', borderRadius: 8, cursor: 'pointer',
              background: 'transparent', border: '1px solid var(--border-bright)',
              color: 'var(--text-secondary)', fontFamily: 'DM Sans, sans-serif',
              fontSize: 11, fontWeight: 600, transition: 'all 0.15s',
            }}
              onMouseOver={e => { e.currentTarget.style.borderColor = 'rgba(0,255,136,0.4)'; e.currentTarget.style.color = '#00FF88'; }}
              onMouseOut={e => { e.currentTarget.style.borderColor = 'var(--border-bright)'; e.currentTarget.style.color = 'var(--text-secondary)'; }}
            >
              Reset
            </button>
          )}
        </div>
      </div>

      {/* ── Nav tabs ── */}
      <nav aria-label="Tools" className="header-nav">
        {views.map((v) => (
          <button
            key={v.id}
            onClick={() => setActiveView(v.id)}
            aria-current={activeView === v.id ? 'page' : undefined}
            className={`nav-tab ${activeView === v.id ? 'active' : ''}`}
          >
            {v.label}
          </button>
        ))}
      </nav>
    </header>
  );
};
