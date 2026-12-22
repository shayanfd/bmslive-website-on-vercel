import React, { useState } from 'react';
import { useShallow } from 'zustand/react/shallow';
import { useBmsStore } from '../../store/useBmsStore';
import { SCENARIOS, SCENARIO_GROUPS } from '../../data/scenarios';
import type { Scenario, ScenarioGroup } from '../../data/scenarios';

const colorMap = {
  green:    { border: '#00FF88', bg: 'rgba(0,255,136,0.1)',  text: '#00FF88' },
  blue:     { border: '#38BDF8', bg: 'rgba(56,189,248,0.1)', text: '#38BDF8' },
  red:      { border: '#FF3B3B', bg: 'rgba(255,59,59,0.1)',  text: '#FF3B3B' },
  amber:    { border: '#FFB800', bg: 'rgba(255,184,0,0.1)',  text: '#FFB800' },
  critical: { border: '#FF3B3B', bg: 'rgba(255,0,0,0.15)',   text: '#FF3B3B' },
};

export const ScenarioPanel: React.FC = () => {
  const { activeScenario, activeGroup, triggerScenario, setActiveGroup, setCcsOpen } = useBmsStore(useShallow(s => ({
    activeScenario: s.activeScenario,
    activeGroup: s.activeGroup,
    triggerScenario: s.triggerScenario,
    setActiveGroup: s.setActiveGroup,
    setCcsOpen: s.setCcsOpen,
  })));
  const [tooltip, setTooltip] = useState<string | null>(null);

  const groupScenarios = SCENARIOS.filter(s => s.group === (activeGroup as ScenarioGroup));

  return (
    <div className="flex flex-col gap-3">
      {/* Tab row */}
      <div className="flex gap-1 overflow-x-auto border-b pb-0" style={{ borderColor: 'var(--border-dim)' }}>
        {SCENARIO_GROUPS.map(g => {
          const isActive = activeGroup === g.id;
          return (
            <button
              key={g.id}
              onClick={() => setActiveGroup(g.id)}
              className="flex items-center gap-1.5 px-3 py-2 text-xs font-semibold whitespace-nowrap transition-all duration-200 relative flex-shrink-0 cursor-pointer"
              style={{
                fontFamily: 'DM Sans',
                color: isActive ? '#00FF88' : 'var(--text-muted)',
                background: 'transparent',
                border: 'none',
              }}
            >
              <span>{g.icon}</span>
              <span>{g.label}</span>
              {isActive && (
                <span className="absolute bottom-0 left-0 right-0 h-0.5" style={{ background: '#00FF88', boxShadow: '0 0 6px rgba(0,255,136,0.5)' }} />
              )}
            </button>
          );
        })}
      </div>

      {/* Scenario buttons */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-4 2xl:grid-cols-8 gap-2" id="scenario-grid">
        {groupScenarios.map(s => {
          const active = activeScenario === s.id;
          const colors = colorMap[s.color];
          return (
            <div key={s.id} className="relative">
              <button
                onClick={() => triggerScenario(s.id as Scenario)}
                onMouseEnter={() => setTooltip(s.id)}
                onMouseLeave={() => setTooltip(null)}
                className="w-full flex flex-col items-start gap-1.5 p-3 rounded-lg cursor-pointer text-left group"
                style={{
                  background: active ? colors.bg : 'var(--bg-card)',
                  border: `1px solid ${active ? colors.border : 'var(--border-dim)'}`,
                  boxShadow: active ? `0 0 14px ${colors.border}40` : 'none',
                  minHeight: 88,
                  transition: 'background 0.2s, border-color 0.2s, box-shadow 0.2s, transform 0.15s',
                }}
                onFocus={(e) => (e.currentTarget.style.outline = `2px solid ${colors.border}`)}
                onBlur={(e) => (e.currentTarget.style.outline = 'none')}
              >
                <div className="flex items-center gap-1.5 w-full">
                  <span style={{ fontSize: 18, lineHeight: 1, color: colors.text }}>{s.icon}</span>
                  {s.sublabel && (
                    <span
                      className="ml-auto px-1.5 py-0.5 rounded"
                      style={{
                        fontFamily: 'JetBrains Mono',
                        fontSize: 9,
                        color: colors.text,
                        background: `${colors.border}18`,
                        border: `1px solid ${colors.border}40`,
                        lineHeight: 1,
                      }}
                    >
                      {s.sublabel}
                    </span>
                  )}
                </div>
                <div style={{ fontFamily: 'DM Sans', fontSize: 11, fontWeight: 600, color: active ? colors.text : 'var(--text-primary)', lineHeight: 1.25 }}>
                  {s.label}
                </div>
                <div style={{ width: '100%', height: 1, background: active ? colors.border : 'var(--border-dim)', opacity: 0.3 }} />
                <div style={{ fontFamily: 'DM Sans', fontSize: 10, color: 'var(--text-muted)', lineHeight: 1.3 }}>{s.teaser}</div>
              </button>
              {tooltip === s.id && (
                <div
                  className="scenario-tip absolute z-50 p-3 rounded-lg text-xs leading-relaxed pointer-events-none"
                  style={{
                    background: '#0C1120',
                    border: `1px solid ${colors.border}`,
                    color: '#E8F4FF',
                    fontFamily: 'DM Sans',
                    boxShadow: '0 8px 32px rgba(0,0,0,0.8)',
                    minWidth: 220,
                    maxWidth: 280,
                    bottom: 'calc(100% + 6px)',
                    left: '50%',
                    transform: 'translateX(-50%)',
                  }}
                >
                  {s.tooltip}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* CCS Protocol Walkthrough button — only in charging group */}
      {activeGroup === 'charging' && (
        <button
          onClick={() => setCcsOpen(true)}
          className="w-full flex items-center justify-center gap-2 py-2.5 rounded-lg text-xs font-semibold mt-1"
          style={{
            border: '1px solid #38BDF880',
            background: 'rgba(56,189,248,0.08)',
            color: '#38BDF8',
            fontFamily: 'JetBrains Mono',
            cursor: 'pointer',
            letterSpacing: '0.04em',
          }}
        >
          ⚡ CCS PROTOCOL WALKTHROUGH — ISO 15118-2 / DIN 70121
        </button>
      )}
    </div>
  );
};
