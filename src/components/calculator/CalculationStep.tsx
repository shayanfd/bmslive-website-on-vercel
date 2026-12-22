import React from 'react';
import { motion } from 'framer-motion';

interface CalculationStepProps {
  stepNumber: number;
  title: string;
  children: React.ReactNode;
  delay?: number;
}

export const CalculationStep: React.FC<CalculationStepProps> = ({ stepNumber, title, children, delay = 0 }) => {
  return (
    <motion.div
      initial={{ opacity: 0, x: -12 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.3, delay }}
      style={{
        display: 'flex',
        gap: 12,
        marginBottom: 16,
      }}
    >
      {/* Step number badge */}
      <div style={{
        flexShrink: 0,
        width: 24,
        height: 24,
        borderRadius: '50%',
        background: 'rgba(0,255,136,0.12)',
        border: '1px solid rgba(0,255,136,0.3)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontFamily: 'JetBrains Mono',
        fontSize: 10,
        fontWeight: 700,
        color: '#00FF88',
        marginTop: 2,
      }}>
        {stepNumber}
      </div>

      {/* Content */}
      <div style={{ flex: 1 }}>
        <div style={{
          fontFamily: 'DM Sans',
          fontSize: 11,
          fontWeight: 600,
          color: '#6B8FAB',
          textTransform: 'uppercase',
          letterSpacing: '0.08em',
          marginBottom: 6,
        }}>
          {title}
        </div>
        <div style={{
          background: 'var(--math-bg)',
          border: '1px solid var(--math-border)',
          borderRadius: 6,
          padding: '10px 12px',
        }}>
          {children}
        </div>
      </div>
    </motion.div>
  );
};
