import React, { useState } from 'react';
import { useShallow } from 'zustand/react/shallow';
import { useBmsStore } from '../../store/useBmsStore';
import { CELL_LIBRARY } from '../../data/cellLibrary';
import { USE_CASES } from '../../data/useCaseRequirements';
import { computePackSpecs } from '../../utils/packCalculations';
import { validateDesign } from '../../utils/designValidation';
import { generateSuggestions } from '../../utils/designSuggestions';
import type { ValidationResult } from '../../utils/designValidation';

const STATUS_ICONS: Record<string, string> = {
  pass: '✅',
  warn: '⚠️',
  fail: '❌',
  na: '—',
};

const STATUS_COLORS: Record<string, string> = {
  pass: '#00FF88',
  warn: '#FFB800',
  fail: '#FF3B3B',
  na: '#4A6A8A',
};

function gradeLabel(passes: number, total: number): { label: string; color: string } {
  const ratio = passes / total;
  if (ratio >= 0.9) return { label: 'EXCELLENT', color: '#00FF88' };
  if (ratio >= 0.75) return { label: 'GOOD', color: '#00CC66' };
  if (ratio >= 0.55) return { label: 'NEEDS WORK', color: '#FFB800' };
  return { label: 'FAILS KEY REQUIREMENTS', color: '#FF3B3B' };
}

export const Step4Validation: React.FC = () => {
  const { packDesigner, pdSetUseCase, pdApplySuggestion, pdSetStep } = useBmsStore(useShallow(s => ({
    packDesigner: s.packDesigner,
    pdSetUseCase: s.pdSetUseCase,
    pdApplySuggestion: s.pdApplySuggestion,
    pdSetStep: s.pdSetStep,
  })));
  const { selectedCellId, seriesCount: s, parallelCount: p, selectedUseCase } = packDesigner;

  const [expandedIds, setExpandedIds] = useState<Set<string>>(new Set());
  const [showSuggestions, setShowSuggestions] = useState(true);

  const cell = CELL_LIBRARY.find(c => c.id === selectedCellId);
  const useCase = USE_CASES.find(uc => uc.id === selectedUseCase) ?? USE_CASES[0];

  if (!cell) return <div style={{ color: 'var(--text-muted)', padding: 16 }}>Select a cell first.</div>;

  const pack = computePackSpecs(cell, s, p);
  const results = validateDesign(pack, cell, useCase);
  const suggestions = generateSuggestions(selectedCellId, s, p, useCase);

  const passes = results.filter(r => r.status === 'pass').length;
  const warns = results.filter(r => r.status === 'warn').length;
  const fails = results.filter(r => r.status === 'fail').length;
  const { label: gradeStr, color: gradeColor } = gradeLabel(passes, results.length);

  const toggleExpand = (id: string) => setExpandedIds(prev => {
    const next = new Set(prev);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    return next;
  });

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div className="stack-on-phone" style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) minmax(0, 2fr)', gap: 16 }}>

        {/* Left: Use case selector */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          <div style={{ fontFamily: 'DM Sans', fontSize: 11, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
            Use Case
          </div>
          {USE_CASES.map(uc => (
            <label
              key={uc.id}
              style={{
                display: 'flex',
                alignItems: 'flex-start',
                gap: 10,
                padding: '10px 12px',
                borderRadius: 8,
                border: `1px solid ${selectedUseCase === uc.id ? 'rgba(0,255,136,0.4)' : 'var(--border-dim)'}`,
                background: selectedUseCase === uc.id ? 'rgba(0,255,136,0.07)' : 'var(--bg-card)',
                cursor: 'pointer',
              }}
            >
              <input
                type="radio"
                checked={selectedUseCase === uc.id}
                onChange={() => pdSetUseCase(uc.id)}
                style={{ accentColor: '#00FF88', marginTop: 1 }}
              />
              <div>
                <div style={{ fontFamily: 'DM Sans', fontSize: 12, color: selectedUseCase === uc.id ? '#00FF88' : 'var(--text-primary)', fontWeight: selectedUseCase === uc.id ? 600 : 400 }}>
                  {uc.icon} {uc.label}
                </div>
                {selectedUseCase === uc.id && (
                  <div style={{ fontFamily: 'DM Sans', fontSize: 10, color: 'var(--text-muted)', marginTop: 3, lineHeight: 1.4 }}>
                    {uc.description}
                  </div>
                )}
              </div>
            </label>
          ))}
        </div>

        {/* Right: Report card */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {/* Overall grade */}
          <div style={{
            padding: '14px 18px',
            background: `${gradeColor}0D`,
            border: `1px solid ${gradeColor}44`,
            borderRadius: 10,
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
          }}>
            <div>
              <div style={{ fontFamily: 'JetBrains Mono', fontSize: 18, color: gradeColor, fontWeight: 700 }}>
                {gradeStr}
              </div>
              <div style={{ fontFamily: 'DM Sans', fontSize: 12, color: '#6B8FAB', marginTop: 2 }}>
                {passes}/{results.length} pass · {warns} warn · {fails} fail
              </div>
            </div>
            <div style={{ fontFamily: 'DM Sans', fontSize: 11, color: 'var(--text-muted)', textAlign: 'right' }}>
              <div>{cell.model}</div>
              <div style={{ color: '#6B8FAB' }}>{s}s{p}p · {pack.energyKwh.toFixed(1)}kWh</div>
            </div>
          </div>

          {/* Validation results */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            {results.map((result: ValidationResult) => {
              const isExpanded = expandedIds.has(result.id);
              const hasDetail = result.explanation || result.fix;
              return (
                <div
                  key={result.id}
                  style={{
                    padding: '8px 12px',
                    background: 'var(--bg-card)',
                    border: `1px solid ${result.status === 'fail' ? 'rgba(255,59,59,0.2)' : result.status === 'warn' ? 'rgba(255,184,0,0.15)' : 'var(--border-dim)'}`,
                    borderRadius: 6,
                    cursor: hasDetail ? 'pointer' : 'default',
                  }}
                  onClick={() => hasDetail && toggleExpand(result.id)}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <span style={{ fontSize: 14 }}>{STATUS_ICONS[result.status]}</span>
                      <span style={{ fontFamily: 'DM Sans', fontSize: 12, color: STATUS_COLORS[result.status], fontWeight: 600 }}>
                        {result.label}
                      </span>
                    </div>
                    <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
                      <span style={{ fontFamily: 'JetBrains Mono', fontSize: 11, color: STATUS_COLORS[result.status] }}>
                        {result.actual}
                      </span>
                      <span style={{ fontFamily: 'DM Sans', fontSize: 10, color: 'var(--text-muted)' }}>
                        {result.target}
                      </span>
                      {hasDetail && (
                        <span style={{ color: 'var(--text-muted)', fontSize: 10 }}>{isExpanded ? '▲' : '▼'}</span>
                      )}
                    </div>
                  </div>
                  {isExpanded && hasDetail && (
                    <div style={{ marginTop: 8, paddingTop: 8, borderTop: '1px solid var(--border-dim)' }}>
                      {result.explanation && (
                        <div style={{ fontFamily: 'DM Sans', fontSize: 11, color: '#6B8FAB', marginBottom: 4 }}>
                          {result.explanation}
                        </div>
                      )}
                      {result.fix && (
                        <div style={{
                          padding: '4px 8px',
                          background: 'rgba(0,255,136,0.05)',
                          border: '1px solid rgba(0,255,136,0.15)',
                          borderRadius: 4,
                          fontFamily: 'DM Sans',
                          fontSize: 10,
                          color: '#00CC66',
                        }}>
                          Fix: {result.fix}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Suggestions */}
          {suggestions.length > 0 && (
            <div>
              <button
                onClick={() => setShowSuggestions(!showSuggestions)}
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  width: '100%',
                  padding: '8px 12px',
                  background: 'rgba(56,189,248,0.05)',
                  border: '1px solid rgba(56,189,248,0.2)',
                  borderRadius: 6,
                  cursor: 'pointer',
                  color: '#38BDF8',
                  fontFamily: 'DM Sans',
                  fontSize: 11,
                  fontWeight: 600,
                }}
              >
                <span>Smart Suggestions ({suggestions.length})</span>
                <span>{showSuggestions ? '▲' : '▼'}</span>
              </button>

              {showSuggestions && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginTop: 8 }}>
                  {suggestions.map(sug => (
                    <div key={sug.id} style={{
                      padding: '12px 14px',
                      background: 'var(--bg-card)',
                      border: '1px solid var(--border-dim)',
                      borderRadius: 8,
                    }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                        <div style={{ fontFamily: 'DM Sans', fontSize: 12, fontWeight: 600, color: 'var(--text-primary)' }}>
                          {sug.title}
                        </div>
                        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                          <span style={{ fontFamily: 'DM Sans', fontSize: 10, color: 'var(--text-muted)' }}>{sug.summary}</span>
                          <button
                            onClick={() => pdApplySuggestion(sug.cellId, sug.s, sug.p)}
                            style={{
                              padding: '4px 10px',
                              background: 'rgba(0,255,136,0.1)',
                              border: '1px solid rgba(0,255,136,0.3)',
                              borderRadius: 4,
                              color: '#00FF88',
                              fontFamily: 'DM Sans',
                              fontSize: 10,
                              fontWeight: 600,
                              cursor: 'pointer',
                            }}
                          >
                            Apply
                          </button>
                        </div>
                      </div>
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                        {sug.tradeoffs.map((t, i) => (
                          <span key={i} style={{
                            padding: '2px 6px',
                            background: 'rgba(107,143,171,0.08)',
                            borderRadius: 3,
                            fontFamily: 'DM Sans',
                            fontSize: 9,
                            color: 'var(--text-muted)',
                          }}>
                            {t}
                          </span>
                        ))}
                      </div>
                      {sug.fixes.length > 0 && (
                        <div style={{ marginTop: 4, fontFamily: 'DM Sans', fontSize: 10, color: '#00CC66' }}>
                          → {sug.fixes.join(' · ')}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Educational callout */}
      <div style={{
        padding: '12px 16px',
        background: 'rgba(56,189,248,0.05)',
        border: '1px solid rgba(56,189,248,0.15)',
        borderRadius: 8,
      }}>
        <div style={{ fontFamily: 'DM Sans', fontSize: 11, fontWeight: 600, color: '#38BDF8', marginBottom: 4 }}>
          Real Engineering is Iterative
        </div>
        <div style={{ fontFamily: 'DM Sans', fontSize: 11, color: 'var(--text-muted)', lineHeight: 1.6 }}>
          Real pack design never gets it right on the first pass. Use the validation results to identify the weakest
          constraints, then go back and adjust topology or cell choice. The "apply suggestion" buttons let you try
          alternative configurations instantly. Notice how trade-offs between cost, weight, and performance emerge.
        </div>
      </div>

      {/* Nav */}
      <div style={{ display: 'flex', justifyContent: 'space-between' }}>
        <button
          onClick={() => pdSetStep(3)}
          style={{
            padding: '10px 20px',
            background: 'transparent',
            border: '1px solid var(--border-dim)',
            borderRadius: 8,
            color: 'var(--text-muted)',
            fontFamily: 'DM Sans',
            fontSize: 13,
            cursor: 'pointer',
          }}
        >
          ← BMS Config
        </button>
        <button
          onClick={() => pdSetStep(5)}
          style={{
            padding: '10px 24px',
            background: 'rgba(0,255,136,0.1)',
            border: '1px solid rgba(0,255,136,0.4)',
            borderRadius: 8,
            color: '#00FF88',
            fontFamily: 'DM Sans',
            fontSize: 13,
            fontWeight: 600,
            cursor: 'pointer',
          }}
        >
          Run Scenarios →
        </button>
      </div>
    </div>
  );
};
