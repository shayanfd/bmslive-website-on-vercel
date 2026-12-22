import React from 'react';
import { useBmsStore } from '../../store/useBmsStore';
import { CellBlock } from './CellBlock';

export const CellGrid: React.FC = () => {
  const cells = useBmsStore(s => s.packState.cells);
  const activeScenario = useBmsStore(s => s.activeScenario);
  const isBalancing = activeScenario === 'cell_imbalance' && cells.some(c => c.balancingActive);

  return (
    <div className="flex flex-col gap-3">
      {isBalancing && (
        <div
          className="text-center py-1 text-xs tracking-widest pulse-amber"
          style={{ fontFamily: 'JetBrains Mono', color: '#38BDF8', background: 'rgba(56,189,248,0.08)', borderRadius: 6 }}
        >
          ⟳ BALANCING ACTIVE
        </div>
      )}
      <div
        className="grid gap-2"
        style={{ gridTemplateColumns: 'repeat(6, 1fr)' }}
      >
        {cells.map(cell => (
          <CellBlock key={cell.id} cell={cell} />
        ))}
      </div>
    </div>
  );
};
