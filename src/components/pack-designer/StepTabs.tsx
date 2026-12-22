import React from 'react';
import { useShallow } from 'zustand/react/shallow';
import { useBmsStore } from '../../store/useBmsStore';

const STEPS = [
  { id: 1, label: 'Cell Selection', short: 'Cells' },
  { id: 2, label: 'Topology', short: 'Topology' },
  { id: 3, label: 'BMS Config', short: 'BMS' },
  { id: 4, label: 'Validation', short: 'Validate' },
  { id: 5, label: 'Run Scenarios', short: 'Run' },
];

export const StepTabs: React.FC = () => {
  const { packDesigner, pdSetStep } = useBmsStore(useShallow(s => ({
    packDesigner: s.packDesigner,
    pdSetStep: s.pdSetStep,
  })));
  const { currentStep } = packDesigner;

  return (
    <div
      style={{
        display: 'flex',
        gap: 2,
        padding: '10px 16px',
        background: 'var(--bg-panel)',
        borderBottom: '1px solid var(--border-dim)',
        overflowX: 'auto',
      }}
    >
      {STEPS.map((step) => {
        const isDone = step.id < currentStep;
        const isActive = step.id === currentStep;
        const isLocked = step.id > currentStep;

        return (
          <button
            key={step.id}
            onClick={() => !isLocked && pdSetStep(step.id)}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 8,
              padding: '8px 14px',
              borderRadius: 8,
              border: `1px solid ${isActive ? 'rgba(0,255,136,0.4)' : isDone ? 'rgba(0,255,136,0.15)' : '#1E3A5F'}`,
              background: isActive ? 'rgba(0,255,136,0.1)' : isDone ? 'rgba(0,255,136,0.04)' : 'transparent',
              color: isActive ? '#00FF88' : isDone ? '#00CC66' : isLocked ? '#2A4060' : 'var(--text-muted)',
              fontFamily: 'DM Sans',
              fontSize: 12,
              fontWeight: isActive ? 600 : 400,
              cursor: isLocked ? 'not-allowed' : 'pointer',
              whiteSpace: 'nowrap',
              transition: 'all 0.15s ease',
              flexShrink: 0,
            }}
          >
            {/* Step number / checkmark */}
            <span
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                width: 20,
                height: 20,
                borderRadius: '50%',
                background: isActive ? '#00FF88' : isDone ? '#00994D' : '#1A2A40',
                color: isActive || isDone ? '#000' : 'var(--text-muted)',
                fontFamily: 'JetBrains Mono',
                fontSize: 10,
                fontWeight: 700,
                flexShrink: 0,
              }}
            >
              {isDone ? '✓' : step.id}
            </span>
            <span className="hidden sm:inline">{step.label}</span>
            <span className="sm:hidden">{step.short}</span>
            {step.id === 5 && !isLocked && (
              <span style={{ color: '#00FF88', fontSize: 10 }}>→</span>
            )}
          </button>
        );
      })}
    </div>
  );
};
