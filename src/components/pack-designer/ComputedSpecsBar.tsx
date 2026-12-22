import React from 'react';
import { useBmsStore } from '../../store/useBmsStore';
import { CELL_LIBRARY } from '../../data/cellLibrary';
import { computePackSpecs } from '../../utils/packCalculations';

export const ComputedSpecsBar: React.FC = () => {
  const packDesigner = useBmsStore(s => s.packDesigner);
  const { selectedCellId, seriesCount, parallelCount } = packDesigner;

  const cell = CELL_LIBRARY.find(c => c.id === selectedCellId);
  if (!cell) return null;

  const specs = computePackSpecs(cell, seriesCount, parallelCount);

  const items = [
    { label: 'V nominal', value: `${specs.voltageNominal.toFixed(1)}V` },
    { label: 'V max', value: `${specs.voltageMax.toFixed(1)}V` },
    { label: 'Capacity', value: `${specs.capacityAh.toFixed(1)}Ah` },
    { label: 'Energy', value: `${specs.energyKwh.toFixed(2)}kWh` },
    { label: 'Max Current', value: `${specs.maxContinuousCurrentA.toFixed(0)}A` },
    { label: 'Peak Power', value: `${(specs.maxPulsePowerW / 1000).toFixed(1)}kW` },
    { label: 'Cells', value: `${specs.totalCells}` },
    { label: 'Mass', value: `${specs.massKg.toFixed(1)}kg` },
    { label: 'Cost', value: `$${specs.costUsd.toFixed(0)}` },
  ];

  return (
    <div
      style={{
        position: 'sticky',
        bottom: 0,
        zIndex: 40,
        background: 'rgba(6,10,20,0.97)',
        backdropFilter: 'blur(12px)',
        borderTop: '1px solid var(--border-dim)',
        padding: '8px 16px',
        display: 'flex',
        gap: 4,
        flexWrap: 'wrap',
        alignItems: 'center',
      }}
    >
      <span style={{ fontFamily: 'DM Sans', fontSize: 10, color: 'var(--text-muted)', marginRight: 8, flexShrink: 0 }}>
        PACK SPECS
      </span>
      {items.map((item, i) => (
        <React.Fragment key={item.label}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
            <span style={{ fontFamily: 'DM Sans', fontSize: 10, color: 'var(--text-muted)' }}>{item.label}:</span>
            <span style={{ fontFamily: 'JetBrains Mono', fontSize: 11, color: '#00FF88', letterSpacing: '0.04em' }}>
              {item.value}
            </span>
          </div>
          {i < items.length - 1 && (
            <span style={{ color: '#1E3A5F', fontSize: 10, margin: '0 2px' }}>|</span>
          )}
        </React.Fragment>
      ))}
    </div>
  );
};
