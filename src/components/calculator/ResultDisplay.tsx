import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';

interface SecondaryMetric {
  label: string;
  value: string;
  color?: string;
}

interface ResultDisplayProps {
  label: string;
  value: string | number;
  unit: string;
  secondaryMetrics?: SecondaryMetric[];
  color?: string;
  glowColor?: string;
}

export const ResultDisplay: React.FC<ResultDisplayProps> = ({
  label,
  value,
  unit,
  secondaryMetrics = [],
  color = '#00FF88',
  glowColor,
}) => {
  const glow = glowColor || color;
  const displayValue = typeof value === 'number' ? value.toFixed(1) : value;

  return (
    <div style={{
      background: '#080E1C',
      border: `1px solid ${color}30`,
      borderRadius: 10,
      padding: '16px 20px',
      marginBottom: 16,
    }}>
      <div style={{
        fontFamily: 'DM Sans',
        fontSize: 10,
        fontWeight: 600,
        color: 'var(--text-muted)',
        textTransform: 'uppercase',
        letterSpacing: '0.12em',
        marginBottom: 8,
      }}>
        {label}
      </div>

      <div style={{ display: 'flex', alignItems: 'baseline', gap: 8, marginBottom: secondaryMetrics.length > 0 ? 12 : 0 }}>
        <AnimatePresence mode="wait">
          <motion.span
            key={displayValue}
            initial={{ opacity: 0, y: -4 }}
            animate={{
              opacity: 1,
              y: 0,
              boxShadow: [`0 0 20px ${glow}40`, `0 0 4px ${glow}20`],
            }}
            transition={{ duration: 0.25 }}
            style={{
              fontFamily: 'JetBrains Mono',
              fontSize: 40,
              fontWeight: 700,
              color: color,
              lineHeight: 1,
              display: 'inline-block',
            }}
          >
            {displayValue}
          </motion.span>
        </AnimatePresence>
        <span style={{
          fontFamily: 'JetBrains Mono',
          fontSize: 16,
          color: `${color}80`,
        }}>
          {unit}
        </span>
      </div>

      {secondaryMetrics.length > 0 && (
        <div style={{
          display: 'flex',
          flexWrap: 'wrap',
          gap: 12,
          paddingTop: 10,
          borderTop: '1px solid #1A2740',
        }}>
          {secondaryMetrics.map((m, i) => (
            <div key={i} style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
              <span style={{ fontFamily: 'DM Sans', fontSize: 9, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
                {m.label}
              </span>
              <span style={{ fontFamily: 'JetBrains Mono', fontSize: 13, color: m.color || '#38BDF8' }}>
                {m.value}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
