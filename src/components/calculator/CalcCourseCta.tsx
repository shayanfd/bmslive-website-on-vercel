import React from 'react';

interface CalcCourseCtaProps {
  topics: string[];
  moduleNumber: number;
  calculatorName: string;
}

export const CalcCourseCta: React.FC<CalcCourseCtaProps> = ({ topics, moduleNumber, calculatorName }) => {
  return (
    <div style={{
      background: 'linear-gradient(135deg, rgba(56,189,248,0.08), rgba(0,255,136,0.06))',
      border: '1px solid rgba(56,189,248,0.25)',
      borderRadius: 8,
      padding: '14px 16px',
    }}>
      <div style={{
        fontFamily: 'DM Sans',
        fontSize: 10,
        color: '#38BDF880',
        textTransform: 'uppercase',
        letterSpacing: '0.1em',
        marginBottom: 6,
      }}>
        Module {moduleNumber} · shayanev.com
      </div>
      <div style={{
        fontFamily: 'DM Sans',
        fontSize: 13,
        color: '#C8E8FF',
        fontWeight: 600,
        marginBottom: 6,
      }}>
        Go deeper: {calculatorName}
      </div>
      <div style={{
        fontFamily: 'DM Sans',
        fontSize: 11,
        color: '#5A7A9A',
        marginBottom: 10,
        lineHeight: 1.5,
      }}>
        {topics.join(' · ')}
      </div>
      <a
        href="https://shayanev.com"
        target="_blank"
        rel="noopener noreferrer"
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: 6,
          padding: '6px 14px',
          borderRadius: 6,
          background: 'rgba(56,189,248,0.12)',
          border: '1px solid rgba(56,189,248,0.4)',
          color: '#38BDF8',
          fontFamily: 'JetBrains Mono',
          fontSize: 10,
          fontWeight: 600,
          textDecoration: 'none',
          cursor: 'pointer',
        }}
      >
        View Full Course →
      </a>
    </div>
  );
};
