import React from 'react';
import { useShallow } from 'zustand/react/shallow';
import { useBmsStore } from '../../store/useBmsStore';
import { CELL_LIBRARY } from '../../data/cellLibrary';
import { computePackSpecs } from '../../utils/packCalculations';

export const Step5HandOff: React.FC = () => {
  const { packDesigner, pdLoadIntoSimulator, setActiveGroup, setCcsOpen, pdSetStep } = useBmsStore(useShallow(s => ({
    packDesigner: s.packDesigner,
    pdLoadIntoSimulator: s.pdLoadIntoSimulator,
    setActiveGroup: s.setActiveGroup,
    setCcsOpen: s.setCcsOpen,
    pdSetStep: s.pdSetStep,
  })));

  const { selectedCellId, seriesCount: s, parallelCount: p, bmsConfig, selectedUseCase } = packDesigner;
  const cell = CELL_LIBRARY.find(c => c.id === selectedCellId);
  if (!cell) return <div style={{ color: 'var(--text-muted)', padding: 16 }}>Select a cell first.</div>;

  const specs = computePackSpecs(cell, s, p);

  const summaryCards = [
    { label: 'Voltage', value: `${specs.voltageNominal.toFixed(1)}V`, sub: `max ${specs.voltageMax.toFixed(1)}V`, color: '#00FF88' },
    { label: 'Capacity', value: `${specs.capacityAh.toFixed(1)}Ah`, sub: `${specs.energyKwh.toFixed(2)}kWh`, color: '#38BDF8' },
    { label: 'Peak Power', value: `${(specs.maxPulsePowerW / 1000).toFixed(1)}kW`, sub: `cont: ${(specs.maxContinuousPowerW / 1000).toFixed(1)}kW`, color: '#FFB800' },
    { label: 'Total Cells', value: `${specs.totalCells}`, sub: `${s}s${p}p · ${cell.chemistry}`, color: '#9B59B6' },
    { label: 'Mass', value: `${specs.massKg.toFixed(1)}kg`, sub: `${specs.volumeL.toFixed(1)}L volume`, color: '#FF6B9D' },
    { label: 'Est. Cost', value: `$${specs.costUsd.toFixed(0)}`, sub: `$${(specs.costUsd / specs.energyKwh).toFixed(0)}/kWh`, color: '#00CCFF' },
  ];

  const handleExportJson = () => {
    const data = {
      cell: {
        id: cell.id,
        manufacturer: cell.manufacturer,
        model: cell.model,
        chemistry: cell.chemistry,
        format: cell.format,
      },
      topology: { s, p, totalCells: specs.totalCells },
      packSpecs: {
        voltageNominal: specs.voltageNominal,
        voltageMax: specs.voltageMax,
        voltageMin: specs.voltageMin,
        capacityAh: specs.capacityAh,
        energyKwh: specs.energyKwh,
        maxContinuousCurrentA: specs.maxContinuousCurrentA,
        maxPulsePowerW: specs.maxPulsePowerW,
        massKg: specs.massKg,
        volumeL: specs.volumeL,
        costUsd: specs.costUsd,
      },
      bmsConfig,
      selectedUseCase,
      exportedAt: new Date().toISOString(),
    };
    const json = JSON.stringify(data, null, 2);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `pack-design-${cell.model.replace(/\s+/g, '-').toLowerCase()}-${s}s${p}p.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleSaveUrl = () => {
    const params = new URLSearchParams({
      cell: selectedCellId,
      s: String(s),
      p: String(p),
      useCase: selectedUseCase,
    });
    const url = `${window.location.origin}${window.location.pathname}?${params}`;
    navigator.clipboard.writeText(url).catch(() => {});
    alert('Pack design URL copied to clipboard!');
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24, maxWidth: 800, margin: '0 auto' }}>
      {/* Heading */}
      <div style={{ textAlign: 'center' }}>
        <div style={{ fontFamily: 'JetBrains Mono', fontSize: 22, color: '#00FF88', fontWeight: 700, marginBottom: 6 }}>
          Ready to Test Your Design
        </div>
        <div style={{ fontFamily: 'DM Sans', fontSize: 14, color: 'var(--text-muted)' }}>
          {cell.manufacturer} {cell.model} · {s}s{p}p · {specs.energyKwh.toFixed(2)}kWh
        </div>
      </div>

      {/* Pack summary cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 12 }}>
        {summaryCards.map(card => (
          <div
            key={card.label}
            style={{
              padding: '16px',
              background: `${card.color}0D`,
              border: `1px solid ${card.color}33`,
              borderRadius: 10,
              textAlign: 'center',
            }}
          >
            <div style={{ fontFamily: 'DM Sans', fontSize: 11, color: 'var(--text-muted)', marginBottom: 4 }}>
              {card.label}
            </div>
            <div style={{ fontFamily: 'JetBrains Mono', fontSize: 22, color: card.color, fontWeight: 700, marginBottom: 2 }}>
              {card.value}
            </div>
            <div style={{ fontFamily: 'DM Sans', fontSize: 10, color: 'var(--text-muted)' }}>
              {card.sub}
            </div>
          </div>
        ))}
      </div>

      {/* Action buttons */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        <div style={{ fontFamily: 'DM Sans', fontSize: 11, color: 'var(--text-muted)', textAlign: 'center', textTransform: 'uppercase', letterSpacing: '0.1em' }}>
          Load into Simulator
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2,1fr)', gap: 10 }}>
          {[
            {
              label: 'Run Fault Protection Scenarios',
              icon: '⚡',
              color: '#FF3B3B',
              action: () => { pdLoadIntoSimulator(); setActiveGroup('fault'); },
            },
            {
              label: 'Run Charging Scenarios',
              icon: '🔋',
              color: '#00FF88',
              action: () => { pdLoadIntoSimulator(); setActiveGroup('charging'); },
            },
            {
              label: 'Open CCS Protocol Simulator',
              icon: '🔌',
              color: '#38BDF8',
              action: () => { pdLoadIntoSimulator(); setCcsOpen(true); },
            },
            {
              label: 'Run Aging Scenarios',
              icon: '⏳',
              color: '#FFB800',
              action: () => { pdLoadIntoSimulator(); setActiveGroup('calendar'); },
            },
          ].map(btn => (
            <button
              key={btn.label}
              onClick={btn.action}
              style={{
                padding: '16px',
                background: `${btn.color}0D`,
                border: `1px solid ${btn.color}44`,
                borderRadius: 10,
                color: btn.color,
                fontFamily: 'DM Sans',
                fontSize: 13,
                fontWeight: 600,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: 10,
                transition: 'all 0.15s ease',
              }}
              onMouseEnter={e => { (e.currentTarget as HTMLElement).style.background = `${btn.color}1A`; }}
              onMouseLeave={e => { (e.currentTarget as HTMLElement).style.background = `${btn.color}0D`; }}
            >
              <span style={{ fontSize: 20 }}>{btn.icon}</span>
              <span>{btn.label} →</span>
            </button>
          ))}
        </div>
      </div>

      {/* Export row */}
      <div style={{
        display: 'flex',
        gap: 12,
        justifyContent: 'center',
        padding: '14px 20px',
        background: 'var(--bg-card)',
        borderRadius: 8,
        border: '1px solid var(--border-dim)',
      }}>
        <button
          onClick={handleSaveUrl}
          style={{
            padding: '8px 18px',
            background: 'transparent',
            border: '1px solid var(--border-dim)',
            borderRadius: 6,
            color: 'var(--text-muted)',
            fontFamily: 'DM Sans',
            fontSize: 12,
            cursor: 'pointer',
          }}
        >
          🔗 Save as URL
        </button>
        <button
          onClick={handleExportJson}
          style={{
            padding: '8px 18px',
            background: 'transparent',
            border: '1px solid var(--border-dim)',
            borderRadius: 6,
            color: 'var(--text-muted)',
            fontFamily: 'DM Sans',
            fontSize: 12,
            cursor: 'pointer',
          }}
        >
          ⬇ Export JSON
        </button>
      </div>

      {/* Compare to default */}
      <div style={{
        padding: '12px 16px',
        background: 'rgba(0,255,136,0.04)',
        border: '1px solid rgba(0,255,136,0.1)',
        borderRadius: 8,
        fontFamily: 'DM Sans',
        fontSize: 11,
        color: 'var(--text-muted)',
        textAlign: 'center',
      }}>
        Default simulator pack: 24-cell NMC, single series group, 400V equivalent.
        Your custom pack has{' '}
        <span style={{ color: '#00FF88' }}>
          {specs.energyKwh > 1.0 ? `${((specs.energyKwh / 0.288) * 100 - 100).toFixed(0)}% more energy` : 'a custom configuration'}
        </span>
        {' '}and{' '}
        <span style={{ color: '#38BDF8' }}>
          {(specs.maxPulsePowerW / 1000).toFixed(1)}kW peak power
        </span>.
      </div>

      {/* Back */}
      <div style={{ display: 'flex', justifyContent: 'flex-start' }}>
        <button
          onClick={() => pdSetStep(4)}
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
          ← Validation
        </button>
      </div>
    </div>
  );
};
