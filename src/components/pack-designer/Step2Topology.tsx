import React from 'react';
import { useShallow } from 'zustand/react/shallow';
import { useBmsStore } from '../../store/useBmsStore';
import { CELL_LIBRARY } from '../../data/cellLibrary';
import { TOPOLOGY_PRESETS } from '../../data/topologyPresets';
import { computePackSpecs } from '../../utils/packCalculations';
import { TopologyVisualizer } from './TopologyVisualizer';

export const Step2Topology: React.FC = () => {
  const { packDesigner, pdSetSeries, pdSetParallel, pdApplyPreset, pdSetStep } = useBmsStore(useShallow(s => ({
    packDesigner: s.packDesigner,
    pdSetSeries: s.pdSetSeries,
    pdSetParallel: s.pdSetParallel,
    pdApplyPreset: s.pdApplyPreset,
    pdSetStep: s.pdSetStep,
  })));

  const {
    selectedCellId,
    seriesCount: s,
    parallelCount: p,
    topologyCompareEnabled,
    altSeriesCount: altS,
    altParallelCount: altP,
  } = packDesigner;

  const cell = CELL_LIBRARY.find(c => c.id === selectedCellId);
  if (!cell) return <div style={{ color: 'var(--text-muted)', padding: 16 }}>Select a cell first.</div>;

  const specs = computePackSpecs(cell, s, p);
  const altSpecs = topologyCompareEnabled ? computePackSpecs(cell, altS, altP) : null;

  const fmtV = (v: number) => v.toFixed(1);
  const fmtKw = (w: number) => (w / 1000).toFixed(1);
  const fmtCost = (c: number) => `$${c.toFixed(0)}`;

  // Topology warnings
  const warnings: string[] = [];
  if (s * p > 5000) warnings.push('Over 5000 cells — thermal management will be very complex.');
  if (specs.internalResistanceMohm > 200) warnings.push('High internal resistance — large voltage sag under load expected.');
  if (specs.costUsd > 50000) warnings.push('High pack cost — consider fewer cells or a lower-cost cell.');

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div className="stack-on-phone" style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 2fr) minmax(0, 3fr)', gap: 16 }}>

        {/* Left: Controls */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {/* Series */}
          <div style={{ padding: 14, background: 'var(--bg-card)', borderRadius: 8, border: '1px solid var(--border-dim)' }}>
            <div style={{ fontFamily: 'DM Sans', fontSize: 11, color: 'var(--text-muted)', marginBottom: 8, textTransform: 'uppercase', letterSpacing: '0.08em' }}>
              Series Cells (s)
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 }}>
              <input
                type="range"
                min={1}
                max={120}
                value={s}
                onChange={e => pdSetSeries(Number(e.target.value))}
                style={{ flex: 1, accentColor: '#00FF88' }}
              />
              <span style={{ fontFamily: 'JetBrains Mono', fontSize: 14, color: '#00FF88', minWidth: 40, textAlign: 'right' }}>
                {s}s
              </span>
            </div>
            <div style={{ fontFamily: 'DM Sans', fontSize: 11, color: '#6B8FAB' }}>
              Nominal voltage: {s} × {cell.nominalVoltage}V ={' '}
              <span style={{ color: '#00FF88', fontFamily: 'JetBrains Mono' }}>{fmtV(specs.voltageNominal)}V</span>
            </div>
          </div>

          {/* Parallel */}
          <div style={{ padding: 14, background: 'var(--bg-card)', borderRadius: 8, border: '1px solid var(--border-dim)' }}>
            <div style={{ fontFamily: 'DM Sans', fontSize: 11, color: 'var(--text-muted)', marginBottom: 8, textTransform: 'uppercase', letterSpacing: '0.08em' }}>
              Parallel Cells (p)
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 }}>
              <input
                type="range"
                min={1}
                max={20}
                value={p}
                onChange={e => pdSetParallel(Number(e.target.value))}
                style={{ flex: 1, accentColor: '#00FF88' }}
              />
              <span style={{ fontFamily: 'JetBrains Mono', fontSize: 14, color: '#00FF88', minWidth: 40, textAlign: 'right' }}>
                {p}p
              </span>
            </div>
            <div style={{ fontFamily: 'DM Sans', fontSize: 11, color: '#6B8FAB' }}>
              Pack capacity: {p} × {cell.capacity}Ah ={' '}
              <span style={{ color: '#00FF88', fontFamily: 'JetBrains Mono' }}>{specs.capacityAh.toFixed(1)}Ah</span>
            </div>
          </div>

          {/* Notation */}
          <div style={{
            padding: '8px 12px',
            background: 'rgba(0,0,0,0.3)',
            borderRadius: 6,
            fontFamily: 'JetBrains Mono',
            fontSize: 13,
            color: '#00FF88',
            textAlign: 'center',
          }}>
            {s}s{p}p · Total cells: {specs.totalCells}
          </div>

          {/* Quick presets */}
          <div>
            <div style={{ fontFamily: 'DM Sans', fontSize: 11, color: 'var(--text-muted)', marginBottom: 8, textTransform: 'uppercase', letterSpacing: '0.08em' }}>
              Quick Presets
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
              {TOPOLOGY_PRESETS.filter(pr => pr.cellId).map(preset => (
                <button
                  key={preset.id}
                  onClick={() => pdApplyPreset(preset.id)}
                  title={preset.note}
                  style={{
                    padding: '5px 10px',
                    background: 'var(--bg-card)',
                    border: '1px solid var(--border-dim)',
                    borderRadius: 6,
                    color: 'var(--text-muted)',
                    fontFamily: 'DM Sans',
                    fontSize: 10,
                    cursor: 'pointer',
                    transition: 'all 0.1s',
                  }}
                  onMouseEnter={e => { (e.target as HTMLElement).style.borderColor = '#00FF88'; (e.target as HTMLElement).style.color = '#00FF88'; }}
                  onMouseLeave={e => { (e.target as HTMLElement).style.borderColor = 'var(--border-dim)'; (e.target as HTMLElement).style.color = '#4A6A8A'; }}
                >
                  {preset.name}
                </button>
              ))}
            </div>
          </div>

          {/* Warnings */}
          {warnings.length > 0 && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              {warnings.map((w, i) => (
                <div key={i} style={{
                  padding: '6px 10px',
                  background: 'rgba(255,184,0,0.08)',
                  border: '1px solid rgba(255,184,0,0.25)',
                  borderRadius: 6,
                  fontFamily: 'DM Sans',
                  fontSize: 10,
                  color: '#FFB800',
                }}>
                  ⚠ {w}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Right: Visualizer + Math */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {/* Topology visualizer */}
          <div style={{
            padding: 14,
            background: 'var(--bg-card)',
            borderRadius: 8,
            border: '1px solid var(--border-dim)',
          }}>
            <div style={{ fontFamily: 'DM Sans', fontSize: 11, color: 'var(--text-muted)', marginBottom: 10, textTransform: 'uppercase', letterSpacing: '0.08em' }}>
              Pack Schematic
            </div>
            <TopologyVisualizer cell={cell} s={s} p={p} />
          </div>

          {/* Pack Math Panel */}
          <div style={{
            padding: 14,
            background: 'var(--bg-card)',
            borderRadius: 8,
            border: '1px solid var(--border-dim)',
            fontFamily: 'JetBrains Mono',
          }}>
            <div style={{ fontFamily: 'DM Sans', fontSize: 11, color: 'var(--text-muted)', marginBottom: 12, textTransform: 'uppercase', letterSpacing: '0.08em' }}>
              Pack Math
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 16 }}>
              {[
                {
                  title: 'VOLTAGE',
                  lines: [
                    { label: 'V_nom = s × V_cell', val: '' },
                    { label: `= ${s} × ${cell.nominalVoltage}V`, val: '' },
                    { label: `${fmtV(specs.voltageNominal)}V`, val: '', highlight: true },
                    { label: `(max: ${fmtV(specs.voltageMax)}V)`, val: '', muted: true },
                  ],
                },
                {
                  title: 'CURRENT',
                  lines: [
                    { label: 'I_max = p × I_cell', val: '' },
                    { label: `= ${p} × ${cell.maxContinuousDischargeA}A`, val: '' },
                    { label: `${specs.maxContinuousCurrentA.toFixed(0)}A`, val: '', highlight: true },
                    { label: `(pulse: ${specs.maxPulseCurrentA.toFixed(0)}A)`, val: '', muted: true },
                  ],
                },
                {
                  title: 'ENERGY',
                  lines: [
                    { label: 'E = s × p × C × V', val: '' },
                    { label: `= ${s}×${p}×${cell.capacity}×${cell.nominalVoltage}`, val: '' },
                    { label: `${specs.energyKwh.toFixed(2)}kWh`, val: '', highlight: true },
                    { label: `(${specs.energyWh.toFixed(0)}Wh)`, val: '', muted: true },
                  ],
                },
                {
                  title: 'INT. RESISTANCE',
                  lines: [
                    { label: 'R = (s/p) × R_cell', val: '' },
                    { label: `= (${s}/${p}) × ${cell.internalResistanceMohm}mΩ`, val: '' },
                    { label: `${specs.internalResistanceMohm.toFixed(0)}mΩ`, val: '', highlight: true },
                    { label: '', val: '', muted: true },
                  ],
                },
                {
                  title: 'PEAK POWER',
                  lines: [
                    { label: 'P = V_max × I_pulse', val: '' },
                    { label: `= ${fmtV(specs.voltageMax)}V × ${specs.maxPulseCurrentA.toFixed(0)}A`, val: '' },
                    { label: `${fmtKw(specs.maxPulsePowerW)}kW`, val: '', highlight: true },
                    { label: `(cont: ${fmtKw(specs.maxContinuousPowerW)}kW)`, val: '', muted: true },
                  ],
                },
                {
                  title: 'PACK COST',
                  lines: [
                    { label: '$ = s × p × cost', val: '' },
                    { label: `= ${s}×${p}×$${cell.approxCostUSD}`, val: '' },
                    { label: fmtCost(specs.costUsd), val: '', highlight: true },
                    { label: `${specs.totalCells} cells`, val: '', muted: true },
                  ],
                },
              ].map(block => (
                <div key={block.title}>
                  <div style={{ fontSize: 9, color: 'var(--text-muted)', marginBottom: 6, letterSpacing: '0.1em' }}>
                    {block.title}
                  </div>
                  {block.lines.map((line, i) => (
                    <div
                      key={i}
                      style={{
                        fontSize: line.highlight ? 13 : 10,
                        color: line.highlight ? '#00FF88' : line.muted ? '#2A4060' : 'var(--text-muted)',
                        lineHeight: 1.5,
                        fontWeight: line.highlight ? 700 : 400,
                      }}
                    >
                      {line.label}
                    </div>
                  ))}
                </div>
              ))}
            </div>

            {/* Compare topology (alt) */}
            {altSpecs && (
              <div style={{ marginTop: 16, paddingTop: 12, borderTop: '1px solid var(--border-dim)' }}>
                <div style={{ fontFamily: 'DM Sans', fontSize: 10, color: '#38BDF8', marginBottom: 8 }}>
                  ALT: {altS}s{altP}p — {altSpecs.totalCells} cells
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 8, fontSize: 10, color: '#38BDF8' }}>
                  <div>V: {fmtV(altSpecs.voltageNominal)}V</div>
                  <div>I: {altSpecs.maxContinuousCurrentA.toFixed(0)}A</div>
                  <div>E: {altSpecs.energyKwh.toFixed(2)}kWh</div>
                  <div>R: {altSpecs.internalResistanceMohm.toFixed(0)}mΩ</div>
                  <div>P: {fmtKw(altSpecs.maxPulsePowerW)}kW</div>
                  <div>$: {fmtCost(altSpecs.costUsd)}</div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Educational callout */}
      <div style={{
        padding: '12px 16px',
        background: 'rgba(56,189,248,0.05)',
        border: '1px solid rgba(56,189,248,0.15)',
        borderRadius: 8,
      }}>
        <div style={{ fontFamily: 'DM Sans', fontSize: 11, fontWeight: 600, color: '#38BDF8', marginBottom: 4 }}>
          Series vs Parallel — The Core Tradeoff
        </div>
        <div style={{ fontFamily: 'DM Sans', fontSize: 11, color: 'var(--text-muted)', lineHeight: 1.6 }}>
          Adding cells in <strong style={{ color: '#00FF88' }}>series</strong> increases pack voltage —
          which raises power output for a given current and reduces conductor losses. Adding cells in{' '}
          <strong style={{ color: '#38BDF8' }}>parallel</strong> increases capacity and current capability
          but voltage stays constant. EV packs typically use very high series counts (96–120s) to minimize
          current and copper mass.
        </div>
      </div>

      {/* Nav buttons */}
      <div style={{ display: 'flex', justifyContent: 'space-between' }}>
        <button
          onClick={() => pdSetStep(1)}
          style={{
            padding: '10px 20px',
            background: 'transparent',
            border: '1px solid var(--border-dim)',
            borderRadius: 8,
            color: 'var(--text-muted)',
            fontFamily: 'DM Sans',
            fontSize: 13,
            cursor: 'pointer',
          }}
        >
          ← Cell Selection
        </button>
        <button
          onClick={() => pdSetStep(3)}
          style={{
            padding: '10px 24px',
            background: 'rgba(0,255,136,0.1)',
            border: '1px solid rgba(0,255,136,0.4)',
            borderRadius: 8,
            color: '#00FF88',
            fontFamily: 'DM Sans',
            fontSize: 13,
            fontWeight: 600,
            cursor: 'pointer',
          }}
        >
          Next: BMS Config →
        </button>
      </div>
    </div>
  );
};
