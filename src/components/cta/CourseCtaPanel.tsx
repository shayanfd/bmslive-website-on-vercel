import React from 'react';
import { useBmsStore } from '../../store/useBmsStore';

export const CourseCtaPanel: React.FC = () => {
  const hasTriggeredScenario = useBmsStore(s => s.hasTriggeredScenario);
  if (!hasTriggeredScenario) return null;

  return (
    <div
      className="p-8 rounded-xl"
      style={{ background: 'var(--bg-panel)', border: '1px solid var(--border-bright)', boxShadow: '0 0 40px rgba(0,255,136,0.06)' }}
    >
      <div className="max-w-2xl mx-auto text-center flex flex-col gap-6">
        <div>
          <div className="text-xs uppercase tracking-widest mb-2" style={{ color: '#00FF88', fontFamily: 'JetBrains Mono' }}>
            You just learned what engineers study for years
          </div>
          <h2 style={{ fontFamily: 'Space Grotesk', fontSize: 28, fontWeight: 700, color: 'var(--text-primary)', lineHeight: 1.2 }}>
            Go deeper with the<br />
            <span style={{ color: '#00FF88' }}>BMS Mastery Course</span>
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-left">
          {[
            'How to read real BMS diagnostic data from any EV',
            'Cell balancing algorithms (passive vs active)',
            'How to design a BMS for a custom battery pack',
            'Thermal management strategies used by Tesla & BYD',
            'SOC and SOH estimation algorithms',
          ].map((item, i) => (
            <div key={i} className="flex items-start gap-2">
              <span style={{ color: '#00FF88', fontFamily: 'JetBrains Mono', fontSize: 12, marginTop: 2, flexShrink: 0 }}>✓</span>
              <span style={{ fontFamily: 'DM Sans', fontSize: 14, color: 'var(--text-secondary)' }}>{item}</span>
            </div>
          ))}
        </div>

        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <a
            href="https://shayanev.gumroad.com/l/rbwrqa"
            target="_blank"
            rel="noopener noreferrer"
            className="px-8 py-3 rounded-lg font-semibold text-sm transition-all duration-200 hover:shadow-lg"
            style={{
              background: 'linear-gradient(135deg, #00FF88, #00994D)',
              color: '#050810',
              fontFamily: 'Space Grotesk',
              fontWeight: 700,
              textDecoration: 'none',
              boxShadow: '0 0 20px rgba(0,255,136,0.3)',
            }}
          >
            Get the BMS Mastery Course →
          </a>
          <a
            href="https://shayanev.com"
            target="_blank"
            rel="noopener noreferrer"
            className="px-6 py-3 rounded-lg text-sm transition-all duration-200"
            style={{
              border: '1px solid var(--border-bright)',
              color: 'var(--text-secondary)',
              fontFamily: 'DM Sans',
              textDecoration: 'none',
            }}
          >
            Download Battery Health Guide (PDF)
          </a>
        </div>
      </div>
    </div>
  );
};
