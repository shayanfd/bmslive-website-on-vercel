import React, { useState } from 'react';

interface CalculationWalkthroughProps {
  children: React.ReactNode;
  title?: string;
}

export const CalculationWalkthrough: React.FC<CalculationWalkthroughProps> = ({ children, title = 'Step-by-Step Walkthrough' }) => {
  const [showAll, setShowAll] = useState(true);

  return (
    <div style={{ flex: 1 }}>
      {/* Header */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: 16,
        paddingBottom: 10,
        borderBottom: '1px solid #1A2740',
      }}>
        <div style={{
          fontFamily: 'DM Sans',
          fontSize: 11,
          fontWeight: 600,
          color: 'var(--text-muted)',
          textTransform: 'uppercase',
          letterSpacing: '0.1em',
        }}>
          {title}
        </div>
        <button
          onClick={() => setShowAll(!showAll)}
          style={{
            padding: '3px 10px',
            borderRadius: 4,
            border: '1px solid #1E3A5F',
            background: showAll ? 'rgba(0,255,136,0.08)' : 'rgba(255,255,255,0.04)',
            color: showAll ? '#00FF88' : 'var(--text-muted)',
            fontFamily: 'JetBrains Mono',
            fontSize: 9,
            cursor: 'pointer',
          }}
        >
          {showAll ? 'SHOW ALL' : 'COLLAPSED'}
        </button>
      </div>

      {/* Steps */}
      {showAll && (
        <div>
          {children}
        </div>
      )}
    </div>
  );
};
