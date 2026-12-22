import React, { useState, useMemo } from 'react';
import { RadarChart, PolarGrid, PolarAngleAxis, Radar, ResponsiveContainer, Legend } from 'recharts';
import { useShallow } from 'zustand/react/shallow';
import { useBmsStore } from '../../store/useBmsStore';
import { CELL_LIBRARY } from '../../data/cellLibrary';
import type { CellSpec } from '../../data/cellLibrary';

const CHEMISTRY_COLORS: Record<string, string> = {
  NMC: '#38BDF8',
  NCA: '#00FF88',
  LFP: '#FFB800',
  LTO: '#9B59B6',
  'NCA-Si': '#00CCFF',
  'Solid-State': '#FF6B9D',
};

const CHEMISTRY_BLURBS: Record<string, string> = {
  NCA: 'High energy density with silicon anode additions. Used in premium EVs for maximum range. Requires careful thermal management and sophisticated BMS.',
  NMC: 'Balanced energy density, power, and cycle life. Industry workhorse for EVs and e-bikes. Good temperature performance and relatively safe.',
  LFP: 'Outstanding cycle life (4000+ cycles) and inherent thermal stability. Lower energy density but no thermal runaway risk. Ideal for longevity-critical applications.',
  LTO: 'Extreme cycle life (20,000+ cycles) and sub-zero charging capability. Very low energy density — used where longevity and fast charge matter more than range.',
  'NCA-Si': 'Next-gen NCA with silicon anode for 10%+ energy density improvement. Requires careful charge management to handle silicon expansion.',
  'Solid-State': 'Projected future technology. Theoretical maximum energy density and safety. Currently pre-commercial — treat specs as targets, not guarantees.',
};

// Normalize cell properties 0–100 relative to database maxima
function cellRadarScore(cell: CellSpec) {
  const maxEnergy = Math.max(...CELL_LIBRARY.map(c => c.energyDensityWhPerL));
  const maxPower = Math.max(...CELL_LIBRARY.map(c => c.maxPulseDischargeA / c.massKg));
  const maxCycles = Math.max(...CELL_LIBRARY.map(c => c.cycleLifeAt80SOH));
  const maxThermalRange = Math.max(...CELL_LIBRARY.map(c => c.dischargeMaxTempC - c.dischargeMinTempC));
  const minCost = Math.min(...CELL_LIBRARY.map(c => c.approxCostUSD / c.energyWh));
  const maxSafety = 20000; // LTO as benchmark

  const powerDensity = (cell.maxPulseDischargeA / cell.massKg) / maxPower * 100;
  const thermalRange = (cell.dischargeMaxTempC - cell.dischargeMinTempC) / maxThermalRange * 100;
  const costEfficiency = (1 - Math.min(1, (cell.approxCostUSD / cell.energyWh) / (minCost * 10))) * 100;
  const safetyScore = (cell.cycleLifeAt80SOH / maxSafety) * 60 + (cell.chemistry === 'LFP' || cell.chemistry === 'LTO' ? 40 : cell.chemistry === 'NCA-Si' ? 10 : 20);

  return {
    'Energy Density': Math.round(cell.energyDensityWhPerL / maxEnergy * 100),
    'Power Density': Math.round(powerDensity),
    'Cycle Life': Math.round(cell.cycleLifeAt80SOH / maxCycles * 100),
    'Cost Efficiency': Math.round(Math.min(100, costEfficiency)),
    'Thermal Range': Math.round(thermalRange),
    'Safety': Math.round(Math.min(100, safetyScore)),
  };
}

const FORMAT_LABELS: Record<string, string> = {
  cylindrical_18650: '18650',
  cylindrical_21700: '21700',
  cylindrical_4680: '4680',
  prismatic: 'Prismatic',
  pouch: 'Pouch',
};

export const Step1CellSelection: React.FC = () => {
  const { packDesigner, pdSelectCell, pdToggleCompareCell, pdSetFilter, pdSetStep } = useBmsStore(useShallow(s => ({
    packDesigner: s.packDesigner,
    pdSelectCell: s.pdSelectCell,
    pdToggleCompareCell: s.pdToggleCompareCell,
    pdSetFilter: s.pdSetFilter,
    pdSetStep: s.pdSetStep,
  })));
  const { selectedCellId, comparedCellIds, cellFilter } = packDesigner;

  const [compareMode, setCompareMode] = useState(false);
  const [sort, setSort] = useState<'energyDensity' | 'cycleLife' | 'cost' | 'capacity'>('energyDensity');

  const chemistries = ['all', ...Array.from(new Set(CELL_LIBRARY.map(c => c.chemistry)))];
  const formats = ['all', ...Array.from(new Set(CELL_LIBRARY.map(c => c.format)))];

  const filtered = useMemo(() => {
    return CELL_LIBRARY
      .filter(c => cellFilter.chemistry === 'all' || c.chemistry === cellFilter.chemistry)
      .filter(c => cellFilter.format === 'all' || c.format === cellFilter.format)
      .sort((a, b) => {
        switch (sort) {
          case 'energyDensity': return b.energyDensityWhPerL - a.energyDensityWhPerL;
          case 'cycleLife': return b.cycleLifeAt80SOH - a.cycleLifeAt80SOH;
          case 'cost': return a.approxCostUSD - b.approxCostUSD;
          case 'capacity': return b.capacity - a.capacity;
          default: return 0;
        }
      });
  }, [cellFilter, sort]);

  const selectedCell = CELL_LIBRARY.find(c => c.id === selectedCellId);

  // Cells to show in radar
  const radarCells: CellSpec[] = compareMode && comparedCellIds.length > 0
    ? CELL_LIBRARY.filter(c => comparedCellIds.includes(c.id))
    : selectedCell ? [selectedCell] : [];

  const radarColors = ['#00FF88', '#38BDF8', '#FFB800', '#FF6B9D'];

  const radarData = radarCells.length > 0
    ? Object.keys(cellRadarScore(radarCells[0])).map(key => {
        const entry: Record<string, unknown> = { subject: key };
        radarCells.forEach(cell => {
          const scores = cellRadarScore(cell);
          entry[cell.model] = scores[key as keyof typeof scores];
        });
        return entry;
      })
    : [];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div className="stack-on-phone" style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) minmax(0, 1fr)', gap: 16 }}>
        {/* Left: Cell library */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {/* Filter bar */}
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
            <select
              value={cellFilter.chemistry}
              onChange={e => pdSetFilter({ chemistry: e.target.value })}
              style={{
                padding: '5px 10px',
                background: 'var(--bg-card)',
                border: '1px solid var(--border-dim)',
                borderRadius: 6,
                color: 'var(--text-secondary)',
                fontFamily: 'DM Sans',
                fontSize: 11,
                cursor: 'pointer',
              }}
            >
              {chemistries.map(c => (
                <option key={c} value={c}>{c === 'all' ? 'All Chemistry' : c}</option>
              ))}
            </select>
            <select
              value={cellFilter.format}
              onChange={e => pdSetFilter({ format: e.target.value })}
              style={{
                padding: '5px 10px',
                background: 'var(--bg-card)',
                border: '1px solid var(--border-dim)',
                borderRadius: 6,
                color: 'var(--text-secondary)',
                fontFamily: 'DM Sans',
                fontSize: 11,
                cursor: 'pointer',
              }}
            >
              {formats.map(f => (
                <option key={f} value={f}>{f === 'all' ? 'All Format' : FORMAT_LABELS[f] || f}</option>
              ))}
            </select>
            <select
              value={sort}
              onChange={e => setSort(e.target.value as typeof sort)}
              style={{
                padding: '5px 10px',
                background: 'var(--bg-card)',
                border: '1px solid var(--border-dim)',
                borderRadius: 6,
                color: 'var(--text-secondary)',
                fontFamily: 'DM Sans',
                fontSize: 11,
                cursor: 'pointer',
              }}
            >
              <option value="energyDensity">Sort: Energy Density</option>
              <option value="cycleLife">Sort: Cycle Life</option>
              <option value="cost">Sort: Cost</option>
              <option value="capacity">Sort: Capacity</option>
            </select>
            <button
              onClick={() => setCompareMode(!compareMode)}
              style={{
                padding: '5px 10px',
                background: compareMode ? 'rgba(56,189,248,0.15)' : 'var(--bg-card)',
                border: `1px solid ${compareMode ? '#38BDF8' : 'var(--border-dim)'}`,
                borderRadius: 6,
                color: compareMode ? '#38BDF8' : 'var(--text-secondary)',
                fontFamily: 'DM Sans',
                fontSize: 11,
                cursor: 'pointer',
              }}
            >
              Compare (up to 3)
            </button>
          </div>

          {/* Cell cards */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8, maxHeight: 500, overflowY: 'auto' }}>
            {filtered.map(cell => {
              const isSelected = cell.id === selectedCellId;
              const isCompared = comparedCellIds.includes(cell.id);
              const chemColor = CHEMISTRY_COLORS[cell.chemistry] || '#00FF88';

              return (
                <div
                  key={cell.id}
                  onClick={() => {
                    if (compareMode) {
                      pdToggleCompareCell(cell.id);
                    } else {
                      pdSelectCell(cell.id);
                    }
                  }}
                  style={{
                    padding: '10px 12px',
                    borderRadius: 8,
                    border: `1px solid ${isSelected && !compareMode ? chemColor : isCompared ? '#38BDF8' : 'var(--border-dim)'}`,
                    background: isSelected && !compareMode ? `${chemColor}0D` : isCompared ? 'rgba(56,189,248,0.05)' : 'var(--bg-card)',
                    cursor: 'pointer',
                    transition: 'all 0.15s ease',
                    boxShadow: isSelected && !compareMode ? `0 0 12px ${chemColor}22` : 'none',
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 6 }}>
                    <div>
                      <div style={{ fontFamily: 'DM Sans', fontSize: 12, fontWeight: 600, color: 'var(--text-primary)' }}>
                        {cell.manufacturer}
                      </div>
                      <div style={{ fontFamily: 'JetBrains Mono', fontSize: 11, color: chemColor }}>
                        {cell.model}
                      </div>
                    </div>
                    <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap', justifyContent: 'flex-end' }}>
                      <span style={{
                        padding: '2px 6px',
                        borderRadius: 4,
                        background: `${chemColor}22`,
                        border: `1px solid ${chemColor}44`,
                        fontFamily: 'DM Sans',
                        fontSize: 9,
                        color: chemColor,
                        fontWeight: 600,
                      }}>
                        {cell.chemistry}
                      </span>
                      <span style={{
                        padding: '2px 6px',
                        borderRadius: 4,
                        background: 'rgba(107,143,171,0.1)',
                        border: '1px solid rgba(107,143,171,0.2)',
                        fontFamily: 'DM Sans',
                        fontSize: 9,
                        color: 'var(--text-muted)',
                      }}>
                        {FORMAT_LABELS[cell.format] || cell.format}
                      </span>
                    </div>
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 4 }}>
                    {[
                      { label: 'Cap', value: `${cell.capacity}Ah` },
                      { label: 'Voltage', value: `${cell.nominalVoltage}V` },
                      { label: 'Energy', value: `${cell.energyWh}Wh` },
                      { label: 'Max I', value: `${cell.maxContinuousDischargeA}A` },
                      { label: 'Mass', value: `${(cell.massKg * 1000).toFixed(0)}g` },
                      { label: 'Cycles', value: `${cell.cycleLifeAt80SOH.toLocaleString()}` },
                    ].map(s => (
                      <div key={s.label} style={{ display: 'flex', gap: 3 }}>
                        <span style={{ fontFamily: 'DM Sans', fontSize: 9, color: 'var(--text-muted)' }}>{s.label}:</span>
                        <span style={{ fontFamily: 'JetBrains Mono', fontSize: 9, color: '#6B8FAB' }}>{s.value}</span>
                      </div>
                    ))}
                  </div>
                  {cell.commonUses.length > 0 && (
                    <div style={{ marginTop: 4, fontFamily: 'DM Sans', fontSize: 9, color: 'var(--text-muted)' }}>
                      {cell.commonUses.slice(0, 2).join(' · ')}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Right: Spec table + Radar */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {selectedCell && (
            <>
              {/* Full spec table */}
              <div style={{
                padding: 16,
                background: 'var(--bg-card)',
                borderRadius: 8,
                border: '1px solid var(--border-dim)',
              }}>
                <div style={{ fontFamily: 'DM Sans', fontSize: 11, color: 'var(--text-muted)', marginBottom: 10, textTransform: 'uppercase', letterSpacing: '0.08em' }}>
                  {selectedCell.manufacturer} {selectedCell.model}
                </div>

                {[
                  {
                    heading: 'Electrical',
                    rows: [
                      ['Nominal V', `${selectedCell.nominalVoltage}V`],
                      ['Voltage Range', `${selectedCell.minVoltage}V – ${selectedCell.maxVoltage}V`],
                      ['Capacity', `${selectedCell.capacity}Ah`],
                      ['Energy', `${selectedCell.energyWh}Wh`],
                      ['Max Discharge', `${selectedCell.maxContinuousDischargeA}A (${selectedCell.maxPulseDischargeA}A pulse)`],
                      ['Max Charge', `${selectedCell.maxContinuousChargeA}A (${selectedCell.maxFastChargeA}A fast)`],
                      ['Int. Resistance', `${selectedCell.internalResistanceMohm}mΩ`],
                    ],
                  },
                  {
                    heading: 'Thermal',
                    rows: [
                      ['Optimal Range', `${selectedCell.optimalTempC.min}–${selectedCell.optimalTempC.max}°C`],
                      ['Charge Range', `${selectedCell.chargeMinTempC}–${selectedCell.chargeMaxTempC}°C`],
                      ['Discharge Range', `${selectedCell.dischargeMinTempC}–${selectedCell.dischargeMaxTempC}°C`],
                    ],
                  },
                  {
                    heading: 'Physical',
                    rows: [
                      ['Mass', `${(selectedCell.massKg * 1000).toFixed(0)}g`],
                      ['Volume', `${(selectedCell.volumeL * 1000).toFixed(0)}mL`],
                      ['Specific Energy', `${selectedCell.specificEnergyWhPerKg}Wh/kg`],
                      ['Energy Density', `${selectedCell.energyDensityWhPerL}Wh/L`],
                    ],
                  },
                  {
                    heading: 'Lifecycle & Cost',
                    rows: [
                      ['Cycle Life', `${selectedCell.cycleLifeAt80SOH.toLocaleString()} cycles @ 80% SOH`],
                      ['Calendar Life', `~${selectedCell.calendarLifeYears}yr`],
                      ['Cost', `~$${selectedCell.approxCostUSD}/cell`],
                      ['Released', `${selectedCell.releaseYear}`],
                    ],
                  },
                ].map(section => (
                  <div key={section.heading} style={{ marginBottom: 10 }}>
                    <div style={{ fontFamily: 'DM Sans', fontSize: 9, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: 4 }}>
                      {section.heading}
                    </div>
                    {section.rows.map(([label, value]) => (
                      <div key={label} style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 2 }}>
                        <span style={{ fontFamily: 'DM Sans', fontSize: 10, color: 'var(--text-muted)' }}>{label}</span>
                        <span style={{ fontFamily: 'JetBrains Mono', fontSize: 10, color: '#6B8FAB' }}>{value}</span>
                      </div>
                    ))}
                  </div>
                ))}
              </div>

              {/* Radar chart */}
              <div style={{
                padding: 12,
                background: 'var(--bg-card)',
                borderRadius: 8,
                border: '1px solid var(--border-dim)',
              }}>
                <div style={{ fontFamily: 'DM Sans', fontSize: 11, color: 'var(--text-muted)', marginBottom: 6 }}>
                  Performance Profile
                </div>
                {radarData.length > 0 && (
                  <ResponsiveContainer width="100%" height={200}>
                    <RadarChart data={radarData}>
                      <PolarGrid stroke="#1E3A5F" />
                      <PolarAngleAxis dataKey="subject" tick={{ fill: 'var(--text-muted)', fontSize: 9, fontFamily: 'DM Sans' }} />
                      {radarCells.map((c, i) => (
                        <Radar
                          key={c.id}
                          name={c.model}
                          dataKey={c.model}
                          stroke={radarColors[i % radarColors.length]}
                          fill={radarColors[i % radarColors.length]}
                          fillOpacity={0.15}
                        />
                      ))}
                      {radarCells.length > 1 && <Legend wrapperStyle={{ fontSize: 9, fontFamily: 'DM Sans' }} />}
                    </RadarChart>
                  </ResponsiveContainer>
                )}
                {/* Chemistry blurb */}
                <div style={{
                  marginTop: 8,
                  padding: '8px 10px',
                  background: 'rgba(0,0,0,0.2)',
                  borderRadius: 6,
                  borderLeft: `3px solid ${CHEMISTRY_COLORS[selectedCell.chemistry] || '#00FF88'}`,
                  fontFamily: 'DM Sans',
                  fontSize: 11,
                  color: '#6B8FAB',
                  lineHeight: 1.5,
                }}>
                  <strong style={{ color: CHEMISTRY_COLORS[selectedCell.chemistry] }}>{selectedCell.chemistry}:</strong>{' '}
                  {CHEMISTRY_BLURBS[selectedCell.chemistry] || ''}
                </div>
              </div>
            </>
          )}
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
          Cell Chemistry Tradeoffs
        </div>
        <div style={{ fontFamily: 'DM Sans', fontSize: 11, color: 'var(--text-muted)', lineHeight: 1.6 }}>
          No single chemistry wins on all metrics. NCA/NMC maximize energy density for range-limited EVs. LFP trades density
          for safety and longevity — perfect for stationary storage. LTO is the indestructible option when cost and density
          don't matter. Solid-state is the future but not here yet.
        </div>
      </div>

      {/* Next step button */}
      <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
        <button
          onClick={() => pdSetStep(2)}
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
          Next: Topology →
        </button>
      </div>
    </div>
  );
};
