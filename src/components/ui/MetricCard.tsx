import React from 'react';
import { GlossaryTooltip } from './GlossaryTooltip';

interface MetricCardProps {
  label: string;
  value: string;
  unit?: string;
  color?: string;
  size?: 'lg' | 'md' | 'sm';
  glossaryTerm?: string;
  pulse?: boolean;
}

export const MetricCard: React.FC<MetricCardProps> = ({
  label, value, unit, color = '#00FF88', size = 'md', glossaryTerm, pulse,
}) => {
  const fontSize = size === 'lg' ? 36 : size === 'md' ? 26 : 20;
  return (
    <div
      className="flex flex-col gap-1 p-3 rounded-lg"
      style={{ background: 'var(--bg-card)', border: '1px solid var(--border-dim)' }}
    >
      <div className="flex items-center gap-1">
        <span className="text-xs uppercase tracking-widest" style={{ color: 'var(--text-secondary)', fontFamily: 'DM Sans' }}>
          {label}
        </span>
        {glossaryTerm && <GlossaryTooltip term={glossaryTerm} />}
      </div>
      <div className="flex items-end gap-1">
        <span
          className={pulse ? 'pulse-green' : ''}
          style={{ fontFamily: 'JetBrains Mono', fontSize, fontWeight: 600, color, lineHeight: 1 }}
        >
          {value}
        </span>
        {unit && <span style={{ fontFamily: 'JetBrains Mono', fontSize: 12, color: 'var(--text-muted)', marginBottom: 2 }}>{unit}</span>}
      </div>
    </div>
  );
};
