import React from 'react';

interface WhyItMattersCalloutProps {
  title?: string;
  children: React.ReactNode;
}

export const WhyItMattersCallout: React.FC<WhyItMattersCalloutProps> = ({
  title = 'Why It Matters',
  children,
}) => {
  return (
    <div style={{
      background: 'rgba(255,184,0,0.06)',
      border: '1px solid rgba(255,184,0,0.3)',
      borderRadius: 8,
      padding: '14px 16px',
      marginBottom: 16,
    }}>
      <div style={{
        fontFamily: 'DM Sans',
        fontSize: 10,
        fontWeight: 700,
        color: '#FFB800',
        textTransform: 'uppercase',
        letterSpacing: '0.12em',
        marginBottom: 10,
        display: 'flex',
        alignItems: 'center',
        gap: 6,
      }}>
        <span>★</span>
        <span>{title}</span>
      </div>
      <div style={{
        fontFamily: 'JetBrains Mono',
        fontSize: 11,
        color: '#A89060',
        lineHeight: 1.7,
        whiteSpace: 'pre-line',
      }}>
        {children}
      </div>
    </div>
  );
};
