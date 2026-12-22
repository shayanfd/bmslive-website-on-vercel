import React from 'react';
import { useShallow } from 'zustand/react/shallow';
import { useBmsStore } from '../../store/useBmsStore';
import type { CalcInputs } from '../../store/useBmsStore';

export interface InputDef {
  label: string;
  key: keyof CalcInputs;
  type: 'slider' | 'number' | 'dropdown';
  min?: number;
  max?: number;
  step?: number;
  unit?: string;
  tooltip?: string;
  options?: Array<{ value: string; label: string }>;
}

interface InputsSidebarProps {
  inputs: InputDef[];
}

export const InputsSidebar: React.FC<InputsSidebarProps> = ({ inputs }) => {
  const { calcInputs, updateCalcInput } = useBmsStore(useShallow(s => ({
    calcInputs: s.calcInputs,
    updateCalcInput: s.updateCalcInput,
  })));

  return (
    <div style={{
      width: '35%',
      flexShrink: 0,
      background: '#080E1C',
      border: '1px solid #1A2740',
      borderRadius: 8,
      padding: 16,
      display: 'flex',
      flexDirection: 'column',
      gap: 14,
      overflowY: 'auto',
    }}>
      <div style={{
        fontFamily: 'DM Sans',
        fontSize: 10,
        fontWeight: 600,
        color: 'var(--text-muted)',
        textTransform: 'uppercase',
        letterSpacing: '0.1em',
        borderBottom: '1px solid #1A2740',
        paddingBottom: 8,
        marginBottom: 2,
      }}>
        Inputs
      </div>

      {inputs.map((inp) => {
        const val = calcInputs[inp.key];

        return (
          <div key={inp.key}>
            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: 4,
            }}>
              <label style={{
                fontFamily: 'DM Sans',
                fontSize: 11,
                color: '#8899BB',
                display: 'flex',
                alignItems: 'center',
                gap: 4,
              }}>
                {inp.label}
                {inp.tooltip && (
                  <span style={{ color: 'var(--text-muted)', fontSize: 10, cursor: 'help' }} title={inp.tooltip}>
                    ⓘ
                  </span>
                )}
              </label>
              <span style={{
                fontFamily: 'JetBrains Mono',
                fontSize: 11,
                color: '#00FF88',
              }}>
                {typeof val === 'number' ? val.toFixed(inp.step && inp.step < 1 ? 1 : 0) : String(val)}
                {inp.unit && ` ${inp.unit}`}
              </span>
            </div>

            {inp.type === 'slider' && (
              <input
                type="range"
                min={inp.min ?? 0}
                max={inp.max ?? 100}
                step={inp.step ?? 1}
                value={typeof val === 'number' ? val : 0}
                onChange={(e) => updateCalcInput(inp.key, parseFloat(e.target.value) as CalcInputs[typeof inp.key])}
                style={{
                  width: '100%',
                  height: 4,
                  borderRadius: 2,
                  appearance: 'none',
                  background: `linear-gradient(to right, #00FF88 0%, #00FF88 ${((typeof val === 'number' ? val : 0) - (inp.min ?? 0)) / ((inp.max ?? 100) - (inp.min ?? 0)) * 100}%, #1E3A5F ${((typeof val === 'number' ? val : 0) - (inp.min ?? 0)) / ((inp.max ?? 100) - (inp.min ?? 0)) * 100}%, #1E3A5F 100%)`,
                  cursor: 'pointer',
                  outline: 'none',
                  border: 'none',
                }}
              />
            )}

            {inp.type === 'number' && (
              <input
                type="number"
                min={inp.min}
                max={inp.max}
                step={inp.step ?? 1}
                value={typeof val === 'number' ? val : 0}
                onChange={(e) => updateCalcInput(inp.key, parseFloat(e.target.value) as CalcInputs[typeof inp.key])}
                style={{
                  width: '100%',
                  padding: '4px 8px',
                  background: '#0C1826',
                  border: '1px solid #1E3A5F',
                  borderRadius: 4,
                  color: '#00FF88',
                  fontFamily: 'JetBrains Mono',
                  fontSize: 12,
                  outline: 'none',
                }}
              />
            )}

            {inp.type === 'dropdown' && inp.options && (
              <select
                value={String(val)}
                onChange={(e) => updateCalcInput(inp.key, e.target.value as CalcInputs[typeof inp.key])}
                style={{
                  width: '100%',
                  padding: '4px 8px',
                  background: '#0C1826',
                  border: '1px solid #1E3A5F',
                  borderRadius: 4,
                  color: '#38BDF8',
                  fontFamily: 'JetBrains Mono',
                  fontSize: 12,
                  outline: 'none',
                  cursor: 'pointer',
                }}
              >
                {inp.options.map((opt) => (
                  <option key={opt.value} value={opt.value}>{opt.label}</option>
                ))}
              </select>
            )}
          </div>
        );
      })}
    </div>
  );
};
