import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  CAR_DATABASE,
  calculateChargeTime,
  getTempDerating,
  type CalcInputs,
  type CalcResult,
  type CalcStep,
  type ComparisonRow,
  type ChargerType,
} from '../../../lib/calculations/chargeTimeCalc';

// ─── Helpers ──────────────────────────────────────────────────────────────────

function fmtTime(minutes: number): string {
  const h = Math.floor(minutes / 60);
  const m = Math.round(minutes % 60);
  if (h === 0) return `${m} min`;
  if (m === 0) return `${h} hr`;
  return `${h} hr ${m} min`;
}

function fmtNum(n: number, dec = 1): string {
  return n.toFixed(dec);
}

function clamp(v: number, lo: number, hi: number): number {
  return Math.max(lo, Math.min(hi, v));
}

function tempColor(t: number): { color: string; label: string } {
  if (t < 5)  return { color: '#FF3B3B', label: 'COLD — charging will be limited' };
  if (t < 15) return { color: '#FFB800', label: 'Cool — moderate limiting' };
  if (t <= 35) return { color: '#00FF88', label: 'Optimal range' };
  return { color: '#FFB800', label: 'Warm — possible thermal limiting' };
}

// ─── Sub-components ───────────────────────────────────────────────────────────

function Label({ children }: { children: React.ReactNode }) {
  return (
    <div style={{
      fontFamily: 'DM Sans',
      fontSize: 11,
      fontWeight: 600,
      color: '#6B8FAB',
      letterSpacing: '0.06em',
      textTransform: 'uppercase',
      marginBottom: 6,
    }}>
      {children}
    </div>
  );
}

function SectionHeader({ children }: { children: React.ReactNode }) {
  return (
    <div style={{
      display: 'flex',
      alignItems: 'center',
      gap: 10,
      marginBottom: 16,
    }}>
      <div style={{ width: 3, height: 14, background: '#FFD700', borderRadius: 2, flexShrink: 0 }} />
      <div style={{ fontFamily: 'Space Grotesk', fontSize: 13, fontWeight: 700, color: '#E8F4FF' }}>
        {children}
      </div>
    </div>
  );
}

function SliderInput({
  value, min, max, step, onChange, unit = '',
}: {
  value: number; min: number; max: number; step: number; onChange: (v: number) => void; unit?: string;
}) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={e => onChange(Number(e.target.value))}
        style={{
          flex: 1,
          accentColor: '#FFD700',
          height: 6,
          cursor: 'pointer',
          minWidth: 0,
        }}
      />
      <input
        type="number"
        value={value}
        min={min}
        max={max}
        step={step}
        onChange={e => onChange(clamp(Number(e.target.value), min, max))}
        style={{
          width: 62,
          background: '#0A1525',
          border: '1px solid #1A2D4A',
          borderRadius: 6,
          color: '#FFD700',
          fontFamily: 'JetBrains Mono',
          fontSize: 13,
          fontWeight: 600,
          padding: '4px 8px',
          textAlign: 'right',
        }}
      />
      {unit && <span style={{ color: '#6B8FAB', fontSize: 11, fontFamily: 'DM Sans', whiteSpace: 'nowrap' }}>{unit}</span>}
    </div>
  );
}

// ─── Step visual renders ──────────────────────────────────────────────────────

function BarVisual({ filled, label }: { filled: number; label: string }) {
  return (
    <div style={{ marginTop: 10 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
        <span style={{ fontFamily: 'JetBrains Mono', fontSize: 10, color: '#6B8FAB' }}>0%</span>
        <span style={{ fontFamily: 'JetBrains Mono', fontSize: 10, color: '#FFD700' }}>{label}</span>
        <span style={{ fontFamily: 'JetBrains Mono', fontSize: 10, color: '#6B8FAB' }}>100%</span>
      </div>
      <div style={{ height: 12, background: '#0A1525', borderRadius: 6, overflow: 'hidden', border: '1px solid #1A2D4A' }}>
        <div style={{
          height: '100%',
          width: `${filled * 100}%`,
          background: 'linear-gradient(90deg, #00FF88, #00CC66)',
          borderRadius: 6,
          transition: 'width 0.6s ease',
        }} />
      </div>
      <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 3 }}>
        <span style={{ fontFamily: 'JetBrains Mono', fontSize: 10, color: '#6B8FAB' }}>
          Lost to degradation: {((1 - filled) * 100).toFixed(1)}%
        </span>
      </div>
    </div>
  );
}

function BottleneckVisual({
  chargerKw, carMaxKw, actualRate, bottleneck,
}: {
  chargerKw: number; carMaxKw: number; actualRate: number; bottleneck: string;
}) {
  const isCarLimit = bottleneck === 'car';
  const isChargerLimit = bottleneck === 'charger';
  return (
    <div style={{ marginTop: 12, padding: '10px 12px', background: '#0A1525', borderRadius: 8, border: '1px solid #1A2D4A' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontFamily: 'JetBrains Mono', fontSize: 11 }}>
        <div style={{
          padding: '4px 10px',
          borderRadius: 6,
          background: isChargerLimit ? 'rgba(255,59,59,0.15)' : 'rgba(0,255,136,0.1)',
          border: `1px solid ${isChargerLimit ? '#FF3B3B' : '#1A2D4A'}`,
          color: isChargerLimit ? '#FF3B3B' : '#6B8FAB',
        }}>
          Charger: {fmtNum(chargerKw, 1)} kW
          {isChargerLimit && ' ⚠'}
        </div>
        <div style={{ color: '#6B8FAB' }}>→</div>
        <div style={{
          padding: '4px 10px',
          borderRadius: 6,
          background: isCarLimit ? 'rgba(255,59,59,0.15)' : 'rgba(0,255,136,0.1)',
          border: `1px solid ${isCarLimit ? '#FF3B3B' : '#1A2D4A'}`,
          color: isCarLimit ? '#FF3B3B' : '#6B8FAB',
        }}>
          Car max: {fmtNum(carMaxKw, 1)} kW
          {isCarLimit && ' ⚠'}
        </div>
        <div style={{ color: '#6B8FAB' }}>→</div>
        <div style={{
          padding: '4px 10px',
          borderRadius: 6,
          background: 'rgba(0,255,136,0.1)',
          border: '1px solid #00FF88',
          color: '#00FF88',
          fontWeight: 700,
        }}>
          Battery: {fmtNum(actualRate, 1)} kW
        </div>
      </div>
    </div>
  );
}

function TimelineVisual({
  currentSoc, targetSoc, cvThreshold, ccMinutes, cvMinutes,
}: {
  currentSoc: number; targetSoc: number; cvThreshold: number; ccMinutes: number; cvMinutes: number;
}) {
  const total = targetSoc - currentSoc;
  const ccRange = Math.max(0, Math.min(cvThreshold, targetSoc) - currentSoc);
  const cvRange = Math.max(0, targetSoc - cvThreshold);
  const ccPct = total > 0 ? (ccRange / total) * 100 : 100;
  const cvPct = total > 0 ? (cvRange / total) * 100 : 0;

  return (
    <div style={{ marginTop: 12 }}>
      <div style={{ display: 'flex', height: 20, borderRadius: 6, overflow: 'hidden', border: '1px solid #1A2D4A' }}>
        {ccPct > 0 && (
          <div style={{
            width: `${ccPct}%`,
            background: 'linear-gradient(90deg, #00FF88, #00CC66)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontFamily: 'JetBrains Mono', fontSize: 9, color: '#050810', fontWeight: 700,
          }}>
            CC {ccMinutes > 0 ? `${fmtNum(ccMinutes, 0)}m` : ''}
          </div>
        )}
        {cvPct > 0 && (
          <div style={{
            width: `${cvPct}%`,
            background: 'linear-gradient(90deg, #FFB800, #FF8800)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontFamily: 'JetBrains Mono', fontSize: 9, color: '#050810', fontWeight: 700,
          }}>
            CV {cvMinutes > 0 ? `${fmtNum(cvMinutes, 0)}m` : ''}
          </div>
        )}
      </div>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 4 }}>
        <span style={{ fontFamily: 'JetBrains Mono', fontSize: 9, color: '#6B8FAB' }}>{currentSoc}%</span>
        {currentSoc < cvThreshold && targetSoc > cvThreshold && (
          <span style={{ fontFamily: 'JetBrains Mono', fontSize: 9, color: '#FFB800' }}>80% ← taper starts</span>
        )}
        <span style={{ fontFamily: 'JetBrains Mono', fontSize: 9, color: '#6B8FAB' }}>{targetSoc}%</span>
      </div>
    </div>
  );
}

// ─── Single Step card ──────────────────────────────────────────────────────────

function StepCard({ step, index }: { step: CalcStep; index: number }) {
  return (
    <div
      style={{
        background: 'var(--bg-card)',
        border: '1px solid var(--border-dim)',
        borderRadius: 10,
        padding: '16px 18px',
        animation: `fadeUp 0.4s ease ${index * 0.08}s both`,
      }}
    >
      {/* Header row */}
      <div style={{ display: 'flex', alignItems: 'flex-start', gap: 12, marginBottom: 10 }}>
        <div style={{
          width: 26, height: 26, borderRadius: '50%',
          background: '#FFD700', color: '#050810',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontFamily: 'JetBrains Mono', fontSize: 11, fontWeight: 700,
          flexShrink: 0,
        }}>
          {step.step_number}
        </div>
        <div style={{ fontFamily: 'Space Grotesk', fontSize: 13, fontWeight: 700, color: '#E8F4FF', paddingTop: 2 }}>
          {step.title}
        </div>
      </div>

      {/* Formula block */}
      <div style={{
        background: '#0A1525',
        borderLeft: '3px solid #FFD700',
        borderRadius: 6,
        padding: '8px 12px',
        marginBottom: 10,
        overflowX: 'auto',
      }}>
        <pre style={{
          fontFamily: 'JetBrains Mono',
          fontSize: 11,
          color: '#E8F4FF',
          margin: 0,
          whiteSpace: 'pre-wrap',
          wordBreak: 'break-word',
          lineHeight: 1.6,
        }}>
          <span style={{ color: '#6B8FAB' }}>{step.formula}</span>
        </pre>
        <pre style={{
          fontFamily: 'JetBrains Mono',
          fontSize: 11,
          color: '#38BDF8',
          margin: '6px 0 0 0',
          whiteSpace: 'pre-wrap',
          wordBreak: 'break-word',
          lineHeight: 1.6,
        }}>
          {step.substituted}
        </pre>
      </div>

      {/* Result */}
      <div style={{ marginBottom: 8 }}>
        <span style={{ fontFamily: 'JetBrains Mono', fontSize: 11, color: '#6B8FAB' }}>
          {step.result_label}:{' '}
        </span>
        <span style={{ fontFamily: 'JetBrains Mono', fontSize: 16, fontWeight: 700, color: '#FFD700' }}>
          {step.step_number === (step.title.includes('Total') ? step.step_number : -1)
            ? step.result_label
            : `${fmtNum(step.result_value, step.result_unit === 'kW' ? 2 : 1)} ${step.result_unit}`}
        </span>
      </div>

      {/* Visual */}
      {step.visual?.type === 'bar' && (
        <BarVisual
          filled={(step.visual.data.filled as number) ?? 1}
          label={step.visual.data.label as string ?? ''}
        />
      )}
      {step.visual?.type === 'bottleneck' && (
        <BottleneckVisual
          chargerKw={step.visual.data.chargerKw as number}
          carMaxKw={step.visual.data.carMaxKw as number}
          actualRate={step.visual.data.actualRate as number}
          bottleneck={step.visual.data.bottleneck as string}
        />
      )}
      {step.visual?.type === 'timeline' && (
        <TimelineVisual
          currentSoc={step.visual.data.currentSoc as number}
          targetSoc={step.visual.data.targetSoc as number}
          cvThreshold={step.visual.data.cvThreshold as number}
          ccMinutes={step.visual.data.ccMinutes as number}
          cvMinutes={step.visual.data.cvMinutes as number}
        />
      )}

      {/* Warning */}
      {step.warning && (
        <div style={{
          marginTop: 8,
          padding: '6px 10px',
          background: 'rgba(255,59,59,0.08)',
          border: '1px solid rgba(255,59,59,0.3)',
          borderRadius: 6,
          fontFamily: 'DM Sans',
          fontSize: 11,
          color: '#FF7070',
          lineHeight: 1.5,
        }}>
          {step.warning}
        </div>
      )}

      {/* Success */}
      {step.success && (
        <div style={{
          marginTop: 8,
          padding: '6px 10px',
          background: 'rgba(0,255,136,0.06)',
          border: '1px solid rgba(0,255,136,0.2)',
          borderRadius: 6,
          fontFamily: 'DM Sans',
          fontSize: 11,
          color: '#00FF88',
          lineHeight: 1.5,
        }}>
          {step.success}
        </div>
      )}

      {/* Explanation */}
      {step.explanation && (
        <div style={{
          marginTop: 8,
          fontFamily: 'DM Sans',
          fontSize: 11,
          color: '#6B8FAB',
          lineHeight: 1.6,
          borderTop: '1px solid #1A2740',
          paddingTop: 8,
        }}>
          {step.explanation}
        </div>
      )}
    </div>
  );
}

// ─── Comparison table ──────────────────────────────────────────────────────────

function ComparisonTable({ rows, currentCarName }: { rows: ComparisonRow[]; currentCarName: string }) {
  return (
    <div style={{ overflowX: 'auto' }}>
      <table style={{ width: '100%', borderCollapse: 'separate', borderSpacing: 0 }}>
        <thead>
          <tr>
            {['Charger Type', 'Power', 'Capped at', 'Est. Time', 'Note'].map(h => (
              <th key={h} style={{
                padding: '8px 10px',
                fontFamily: 'DM Sans', fontSize: 10, fontWeight: 600,
                color: '#6B8FAB', textAlign: 'left',
                borderBottom: '1px solid #1A2740',
                whiteSpace: 'nowrap',
              }}>
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, i) => (
            <tr key={i} style={{ background: i % 2 === 0 ? 'transparent' : 'rgba(255,255,255,0.015)' }}>
              <td style={{ padding: '8px 10px', fontFamily: 'DM Sans', fontSize: 12, color: '#E8F4FF' }}>
                {row.type}
              </td>
              <td style={{ padding: '8px 10px', fontFamily: 'JetBrains Mono', fontSize: 11, color: '#38BDF8' }}>
                {fmtNum(row.power, 1)} kW
              </td>
              <td style={{ padding: '8px 10px', fontFamily: 'JetBrains Mono', fontSize: 11, color: '#FFD700' }}>
                {fmtNum(row.capped_power, 1)} kW
              </td>
              <td style={{ padding: '8px 10px', fontFamily: 'JetBrains Mono', fontSize: 11, color: '#00FF88', whiteSpace: 'nowrap' }}>
                {fmtTime(row.time_min)}
              </td>
              <td style={{ padding: '8px 10px', fontFamily: 'DM Sans', fontSize: 10, color: '#6B8FAB' }}>
                {row.bottleneck === 'car' ? `⚠ ${currentCarName.split('(')[0].trim()} is bottleneck` :
                  row.bottleneck === 'charger' ? 'Charger is bottleneck' : '✓ Balanced'}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

// ─── BMS Insight Panel ────────────────────────────────────────────────────────

function InsightCard({
  icon, title, body,
}: { icon: string; title: string; body: string }) {
  return (
    <div style={{
      background: '#0A1525',
      border: '1px solid #1A2D4A',
      borderRadius: 8,
      padding: '12px 14px',
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
        <span style={{ fontSize: 16 }}>{icon}</span>
        <div style={{ fontFamily: 'Space Grotesk', fontSize: 12, fontWeight: 700, color: '#FFD700' }}>
          {title}
        </div>
      </div>
      <div style={{ fontFamily: 'DM Sans', fontSize: 11, color: '#6B8FAB', lineHeight: 1.6 }}>
        {body}
      </div>
    </div>
  );
}

// ─── Main component ───────────────────────────────────────────────────────────

function SocBar({ current, target }: { current: number; target: number }) {
  return (
    <div style={{ position: 'relative', height: 20, background: '#0A1525', borderRadius: 6, overflow: 'hidden', border: '1px solid #1A2D4A' }}>
      {/* Already charged (grey) */}
      <div style={{
        position: 'absolute', left: 0, top: 0, bottom: 0,
        width: `${current}%`,
        background: '#1A2D4A',
      }} />
      {/* Added charge (green) */}
      <div style={{
        position: 'absolute', left: `${current}%`, top: 0, bottom: 0,
        width: `${target - current}%`,
        background: 'linear-gradient(90deg, #00FF88, #00CC66)',
      }} />
      {/* Labels */}
      <div style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 6px' }}>
        <span style={{ fontFamily: 'JetBrains Mono', fontSize: 9, color: '#E8F4FF', fontWeight: 700 }}>0%</span>
        <span style={{ fontFamily: 'JetBrains Mono', fontSize: 9, color: '#E8F4FF', fontWeight: 700 }}>{current}%</span>
        <span style={{ fontFamily: 'JetBrains Mono', fontSize: 9, color: '#E8F4FF', fontWeight: 700 }}>{target}%</span>
        <span style={{ fontFamily: 'JetBrains Mono', fontSize: 9, color: '#E8F4FF', fontWeight: 700 }}>100%</span>
      </div>
    </div>
  );
}

export const ChargeTimeEstimator: React.FC = () => {
  // ── Input state ─────────────────────────────────────────────────────────────
  const [carName, setCarName] = useState('Kia EV6 (77.4 kWh)');
  const [customUsableKwh, setCustomUsableKwh] = useState(67);
  const [customMaxAcKw, setCustomMaxAcKw] = useState(11);
  const [customMaxDcKw, setCustomMaxDcKw] = useState(150);
  const [soh, setSoh] = useState(100);
  const [currentSoc, setCurrentSoc] = useState(20);
  const [targetSoc, setTargetSoc] = useState(80);
  const [chargerType, setChargerType] = useState<ChargerType>('level2');
  const [chargerKw, setChargerKw] = useState(7.4);
  const [efficiency, setEfficiency] = useState(0.90);
  const [temperature, setTemperature] = useState(20);
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [cableLoss, setCableLoss] = useState(0.02);
  const [bmsMargin, setBmsMargin] = useState(0.02);

  // ── Result state ─────────────────────────────────────────────────────────────
  const [result, setResult] = useState<CalcResult | null>(null);
  const [visibleSteps, setVisibleSteps] = useState(0);
  const [showComparison, setShowComparison] = useState(false);
  const resultRef = useRef<HTMLDivElement>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // ── Derived values ───────────────────────────────────────────────────────────
  const carSpec = React.useMemo(() => {
    const spec = { ...CAR_DATABASE[carName] };
    if (carName === 'Custom') {
      spec.usable_kwh = customUsableKwh;
      spec.max_ac_kw = customMaxAcKw;
      spec.max_dc_kw = customMaxDcKw;
    }
    return spec;
  }, [carName, customUsableKwh, customMaxAcKw, customMaxDcKw]);

  const socError = targetSoc <= currentSoc;

  // ── Charger type change → update defaults ────────────────────────────────────
  useEffect(() => {
    if (chargerType === 'level1') {
      setChargerKw(1.4);
      setEfficiency(0.85);
    } else if (chargerType === 'level2') {
      setEfficiency(0.90);
    } else {
      setEfficiency(0.92);
    }
  }, [chargerType]);

  // ── Animate steps in sequence ────────────────────────────────────────────────
  const animateSteps = useCallback((total: number) => {
    setVisibleSteps(0);
    let count = 0;
    const tick = () => {
      count++;
      setVisibleSteps(count);
      if (count < total) {
        timerRef.current = setTimeout(tick, 300);
      }
    };
    timerRef.current = setTimeout(tick, 100);
  }, []);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  // ── Calculate ─────────────────────────────────────────────────────────────────
  const handleCalculate = () => {
    if (socError) return;
    if (timerRef.current) clearTimeout(timerRef.current);

    const inputs: CalcInputs = {
      carName,
      carSpec,
      soh,
      currentSoc,
      targetSoc,
      chargerType,
      chargerKw,
      efficiency,
      cableLoss,
      temperature,
      bmsMargin,
    };

    const r = calculateChargeTime(inputs);
    setResult(r);
    setVisibleSteps(0);
    setShowComparison(false);

    setTimeout(() => {
      resultRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 100);

    animateSteps(r.steps.length);
  };

  // ── Temp indicator ────────────────────────────────────────────────────────────
  const { color: tempCol, label: tempLbl } = tempColor(temperature);
  const { factor: deratingFactor } = getTempDerating(temperature);

  // ── SOC bar for result card ───────────────────────────────────────────────────
  // ─── Thermal insight text ─────────────────────────────────────────────────────
  function thermalInsight(t: number): string {
    if (t < 10) return `Your battery is currently at ${t}°C. The BMS is actively limiting current to prevent lithium plating.`;
    if (t <= 35) return `Your battery is currently at ${t}°C. Optimal range. Thermal management is maintaining this window.`;
    return `Your battery is currently at ${t}°C. Cooling system is active. BMS may reduce rate if temp rises further.`;
  }

  // ─── Render ───────────────────────────────────────────────────────────────────
  return (
    <div style={{ maxWidth: 800, margin: '0 auto' }}>
      <style>{`
        @keyframes fadeUp {
          from { opacity: 0; transform: translateY(14px); }
          to   { opacity: 1; transform: translateY(0); }
        }
      `}</style>

      {/* ── Section 1: Header ─────────────────────────────────────────────── */}
      <div style={{ marginBottom: 24 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 6, flexWrap: 'wrap' }}>
          <div style={{
            fontFamily: 'Space Grotesk', fontSize: 24, fontWeight: 800, color: '#FFD700',
          }}>
            Charge Time Estimator
          </div>
          <div style={{
            padding: '3px 10px',
            background: 'rgba(255,59,59,0.12)',
            border: '1px solid rgba(255,59,59,0.4)',
            borderRadius: 20,
            fontFamily: 'DM Sans', fontSize: 10, fontWeight: 700,
            color: '#FF7070', letterSpacing: '0.04em',
          }}>
            Real Physics. No Shortcuts.
          </div>
        </div>
        <div style={{ fontFamily: 'DM Sans', fontSize: 13, color: '#6B8FAB' }}>
          Every calculation step explained — the way a BMS engineer would.
        </div>
      </div>

      {/* ── Section 2: Inputs ──────────────────────────────────────────────── */}
      <div style={{
        background: 'var(--bg-panel)',
        border: '1px solid var(--border-dim)',
        borderRadius: 12,
        padding: '20px 20px',
        marginBottom: 16,
      }}>

        {/* Sub-section A — Your Car */}
        <div style={{ marginBottom: 24 }}>
          <SectionHeader>Your Car</SectionHeader>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>

            {/* Car model */}
            <div>
              <Label>Select your EV</Label>
              <select
                value={carName}
                onChange={e => setCarName(e.target.value)}
                style={{
                  width: '100%',
                  background: '#0A1525',
                  border: '1px solid #1A2D4A',
                  borderRadius: 8,
                  color: '#E8F4FF',
                  fontFamily: 'DM Sans',
                  fontSize: 13,
                  padding: '10px 12px',
                  cursor: 'pointer',
                }}
              >
                {Object.keys(CAR_DATABASE).map(name => (
                  <option key={name} value={name}>{name}</option>
                ))}
              </select>
              {carName !== 'Custom' && (
                <div style={{ marginTop: 8, padding: '8px 10px', background: '#0A1525', borderRadius: 6, border: '1px solid #1A2D4A' }}>
                  <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap' }}>
                    <span style={{ fontFamily: 'JetBrains Mono', fontSize: 10, color: '#6B8FAB' }}>
                      Usable: <span style={{ color: '#FFD700' }}>{carSpec.usable_kwh} kWh</span>
                    </span>
                    <span style={{ fontFamily: 'JetBrains Mono', fontSize: 10, color: '#6B8FAB' }}>
                      Max AC: <span style={{ color: '#38BDF8' }}>{carSpec.max_ac_kw} kW</span>
                    </span>
                    <span style={{ fontFamily: 'JetBrains Mono', fontSize: 10, color: '#6B8FAB' }}>
                      Max DC: <span style={{ color: '#38BDF8' }}>{carSpec.max_dc_kw} kW</span>
                    </span>
                    <span style={{ fontFamily: 'JetBrains Mono', fontSize: 10, color: '#6B8FAB' }}>
                      Chemistry: <span style={{ color: '#00FF88' }}>{carSpec.chemistry}</span>
                    </span>
                    <span style={{ fontFamily: 'JetBrains Mono', fontSize: 10, color: '#6B8FAB' }}>
                      Arch: <span style={{ color: '#00FF88' }}>{carSpec.voltage_nominal}V</span>
                    </span>
                  </div>
                  <div style={{ marginTop: 4, fontFamily: 'DM Sans', fontSize: 10, color: 'var(--text-muted)' }}>
                    Usable capacity is pre-set — the BMS reserves top and bottom buffers from rated capacity.
                  </div>
                </div>
              )}
            </div>

            {/* Custom fields */}
            {carName === 'Custom' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                <div>
                  <Label>Usable Battery Capacity (kWh)</Label>
                  <SliderInput value={customUsableKwh} min={20} max={130} step={0.5} onChange={setCustomUsableKwh} unit="kWh" />
                </div>
                <div>
                  <Label>Max AC Charge Rate (kW)</Label>
                  <SliderInput value={customMaxAcKw} min={1} max={22} step={0.5} onChange={setCustomMaxAcKw} unit="kW" />
                </div>
                <div>
                  <Label>Max DC Charge Rate (kW)</Label>
                  <SliderInput value={customMaxDcKw} min={25} max={400} step={5} onChange={setCustomMaxDcKw} unit="kW" />
                </div>
              </div>
            )}

            {/* SOH */}
            <div>
              <Label>Current Battery State of Health (SOH %)</Label>
              <SliderInput value={soh} min={60} max={100} step={1} onChange={setSoh} unit="%" />
              <div style={{ marginTop: 4, fontFamily: 'DM Sans', fontSize: 10, color: 'var(--text-muted)' }}>
                Don't know your SOH?{' '}
                <a href="https://ev-battery-health.vercel.app" target="_blank" rel="noopener noreferrer"
                  style={{ color: '#00FF88', textDecoration: 'none' }}>
                  Use the OBD2 guide to find out →
                </a>
              </div>
            </div>

            {/* Current SOC */}
            <div>
              <Label>Current charge level (SOC %)</Label>
              <SliderInput value={currentSoc} min={0} max={99} step={1} onChange={v => setCurrentSoc(Math.min(v, targetSoc - 1))} unit="%" />
            </div>

            {/* Target SOC */}
            <div>
              <Label>Target charge level (SOC %)</Label>
              <SliderInput value={targetSoc} min={1} max={100} step={1} onChange={v => setTargetSoc(Math.max(v, currentSoc + 1))} unit="%" />
              {socError && (
                <div style={{ marginTop: 4, fontFamily: 'DM Sans', fontSize: 11, color: '#FF7070' }}>
                  Target must be higher than current charge level.
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Sub-section B — Your Charger */}
        <div style={{ marginBottom: 24 }}>
          <SectionHeader>Your Charger</SectionHeader>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>

            {/* Charger type toggle */}
            <div>
              <Label>Charger type</Label>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                {([
                  { id: 'level1' as ChargerType, label: 'Level 1 — 120V AC' },
                  { id: 'level2' as ChargerType, label: 'Level 2 — AC' },
                  { id: 'dc' as ChargerType, label: 'DC Fast Charge' },
                ] as { id: ChargerType; label: string }[]).map(opt => (
                  <button
                    key={opt.id}
                    onClick={() => setChargerType(opt.id)}
                    style={{
                      padding: '9px 14px',
                      borderRadius: 8,
                      border: `1px solid ${chargerType === opt.id ? 'rgba(255,215,0,0.5)' : '#1A2D4A'}`,
                      background: chargerType === opt.id ? 'rgba(255,215,0,0.1)' : '#0A1525',
                      color: chargerType === opt.id ? '#FFD700' : '#6B8FAB',
                      fontFamily: 'DM Sans', fontSize: 12, fontWeight: chargerType === opt.id ? 700 : 400,
                      cursor: 'pointer',
                      transition: 'all 0.15s',
                    }}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
              {chargerType === 'level1' && (
                <div style={{ marginTop: 6, fontFamily: 'DM Sans', fontSize: 11, color: '#6B8FAB' }}>
                  Level 1 is the slowest option. Standard wall outlet — fixed at 1.4 kW.
                </div>
              )}
            </div>

            {/* Charger power (L2 or DC) */}
            {chargerType !== 'level1' && (
              <div>
                <Label>
                  {chargerType === 'level2' ? 'Charger power output (kW)' : 'DC Fast Charger power (kW)'}
                </Label>
                <SliderInput
                  value={chargerKw}
                  min={chargerType === 'level2' ? 3.0 : 25}
                  max={chargerType === 'level2' ? 22.0 : 350}
                  step={chargerType === 'level2' ? 0.5 : 5}
                  onChange={setChargerKw}
                  unit="kW"
                />
                {/* Presets */}
                <div style={{ display: 'flex', gap: 6, marginTop: 8, flexWrap: 'wrap' }}>
                  {(chargerType === 'level2'
                    ? [3.7, 7.4, 11, 22]
                    : [50, 100, 150, 250, 350]
                  ).map(p => (
                    <button
                      key={p}
                      onClick={() => setChargerKw(p)}
                      style={{
                        padding: '4px 10px',
                        borderRadius: 6,
                        border: `1px solid ${chargerKw === p ? '#FFD700' : '#1A2D4A'}`,
                        background: chargerKw === p ? 'rgba(255,215,0,0.1)' : 'transparent',
                        color: chargerKw === p ? '#FFD700' : '#6B8FAB',
                        fontFamily: 'JetBrains Mono', fontSize: 10,
                        cursor: 'pointer',
                      }}
                    >
                      {p} kW
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Efficiency */}
            <div>
              <Label>Charger efficiency</Label>
              <SliderInput value={Math.round(efficiency * 100)} min={80} max={98} step={1} onChange={v => setEfficiency(v / 100)} unit="%" />
              <div style={{ marginTop: 4, fontFamily: 'DM Sans', fontSize: 10, color: 'var(--text-muted)' }}>
                Energy lost as heat during AC→DC conversion inside the car.
              </div>
            </div>
          </div>
        </div>

        {/* Sub-section C — Conditions */}
        <div>
          <SectionHeader>Conditions</SectionHeader>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>

            {/* Temperature */}
            <div>
              <Label>Battery temperature at start of charging</Label>
              <SliderInput value={temperature} min={-20} max={45} step={1} onChange={setTemperature} unit="°C" />
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 6 }}>
                <div style={{ width: 8, height: 8, borderRadius: '50%', background: tempCol }} />
                <span style={{ fontFamily: 'DM Sans', fontSize: 11, color: tempCol }}>{tempLbl}</span>
                {deratingFactor < 1.0 && (
                  <span style={{ fontFamily: 'JetBrains Mono', fontSize: 10, color: '#6B8FAB', marginLeft: 6 }}>
                    ({Math.round((1 - deratingFactor) * 100)}% power reduction)
                  </span>
                )}
              </div>
            </div>

            {/* Advanced toggle */}
            <div>
              <button
                onClick={() => setShowAdvanced(v => !v)}
                style={{
                  display: 'flex', alignItems: 'center', gap: 6,
                  background: 'transparent', border: 'none', cursor: 'pointer',
                  fontFamily: 'DM Sans', fontSize: 12, color: '#6B8FAB',
                  padding: 0,
                }}
              >
                <span style={{ fontSize: 10 }}>{showAdvanced ? '▼' : '▶'}</span>
                Advanced Options
              </button>
              {showAdvanced && (
                <div style={{ marginTop: 12, display: 'flex', flexDirection: 'column', gap: 12 }}>
                  <div>
                    <Label>Cable loss factor</Label>
                    <SliderInput value={Math.round(cableLoss * 100)} min={0} max={5} step={1} onChange={v => setCableLoss(v / 100)} unit="%" />
                    <div style={{ marginTop: 4, fontFamily: 'DM Sans', fontSize: 10, color: 'var(--text-muted)' }}>
                      Resistance losses in the cable
                    </div>
                  </div>
                  <div>
                    <Label>BMS safety margin</Label>
                    <SliderInput value={Math.round(bmsMargin * 100)} min={0} max={5} step={1} onChange={v => setBmsMargin(v / 100)} unit="%" />
                    <div style={{ marginTop: 4, fontFamily: 'DM Sans', fontSize: 10, color: 'var(--text-muted)' }}>
                      BMS conservative cutoff buffer
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* ── Section 3: Calculate button ────────────────────────────────────── */}
      <button
        onClick={handleCalculate}
        disabled={socError}
        style={{
          width: '100%',
          padding: '16px 0',
          background: socError ? '#1A2D4A' : '#FFD700',
          border: 'none',
          borderRadius: 10,
          color: socError ? '#334E68' : '#050810',
          fontFamily: 'Space Grotesk',
          fontSize: 18,
          fontWeight: 800,
          cursor: socError ? 'not-allowed' : 'pointer',
          letterSpacing: '0.02em',
          marginBottom: 24,
          transition: 'all 0.15s',
        }}
      >
        Calculate Charge Time →
      </button>

      {/* ── Sections 4–7: Results ──────────────────────────────────────────── */}
      {result && (
        <div ref={resultRef}>
          {/* ── Section 4: Steps ───────────────────────────────────────────── */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginBottom: 24 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 4 }}>
              <div style={{ width: 3, height: 16, background: '#FFD700', borderRadius: 2 }} />
              <div style={{ fontFamily: 'Space Grotesk', fontSize: 15, fontWeight: 700, color: '#E8F4FF' }}>
                Step-by-Step Calculation
              </div>
            </div>
            {result.steps.slice(0, visibleSteps).map((step, idx) => (
              <StepCard key={step.step_number} step={step} index={idx} />
            ))}
          </div>

          {/* ── Section 5: Final result card ────────────────────────────────── */}
          {visibleSteps >= result.steps.length && (
            <div style={{
              background: 'var(--bg-card)',
              border: '2px solid #FFD700',
              borderRadius: 12,
              padding: '20px 20px',
              marginBottom: 24,
              animation: 'fadeUp 0.4s ease both',
            }}>
              {/* Big time */}
              <div style={{ textAlign: 'center', marginBottom: 16 }}>
                <div style={{ fontFamily: 'Space Grotesk', fontSize: 42, fontWeight: 800, color: '#FFD700', lineHeight: 1 }}>
                  ⚡ {fmtTime(result.result.total_minutes)}
                </div>
                <div style={{ fontFamily: 'DM Sans', fontSize: 13, color: '#6B8FAB', marginTop: 6 }}>
                  From {result.inputs.currentSoc}% → {result.inputs.targetSoc}% &nbsp;•&nbsp; Adding {fmtNum(result.result.energy_kwh)} kWh to your {result.inputs.carName.split('(')[0].trim()}
                </div>
              </div>

              {/* Stats row */}
              <div style={{ display: 'flex', gap: 10, marginBottom: 14, flexWrap: 'wrap' }}>
                {[
                  { label: 'Avg Rate', value: `${fmtNum(result.result.avg_rate_kw)} kW` },
                  { label: 'Peak Rate', value: `${fmtNum(result.result.peak_rate_kw)} kW` },
                  { label: 'Bottleneck', value: result.result.bottleneck === 'car' ? '🚗 Car' : result.result.bottleneck === 'charger' ? '🔌 Charger' : '✓ Balanced' },
                  { label: 'Efficiency', value: `${Math.round(result.inputs.efficiency * 100)}%` },
                ].map(s => (
                  <div key={s.label} style={{
                    flex: '1 1 100px',
                    background: '#0A1525',
                    border: '1px solid #1A2D4A',
                    borderRadius: 8,
                    padding: '8px 10px',
                    textAlign: 'center',
                  }}>
                    <div style={{ fontFamily: 'DM Sans', fontSize: 10, color: '#6B8FAB', marginBottom: 2 }}>{s.label}</div>
                    <div style={{ fontFamily: 'JetBrains Mono', fontSize: 13, color: '#E8F4FF', fontWeight: 700 }}>{s.value}</div>
                  </div>
                ))}
              </div>

              {/* Range estimate */}
              <div style={{
                padding: '8px 12px',
                background: 'rgba(0,255,136,0.06)',
                border: '1px solid rgba(0,255,136,0.15)',
                borderRadius: 8,
                marginBottom: 14,
                fontFamily: 'DM Sans', fontSize: 12, color: '#6B8FAB',
              }}>
                <span style={{ color: '#00FF88', fontWeight: 700 }}>≈ {fmtNum(result.result.range_km, 0)} km</span>
                {' '}of real-world range added
                <span style={{ fontSize: 10, marginLeft: 8, color: 'var(--text-muted)' }}>
                  (based on 6 km/kWh mixed driving — actual range varies)
                </span>
              </div>

              {/* SOC bar */}
              <SocBar current={result.inputs.currentSoc} target={result.inputs.targetSoc} />

              {/* Completion time */}
              <div style={{ marginTop: 10, fontFamily: 'DM Sans', fontSize: 11, color: '#6B8FAB', textAlign: 'right' }}>
                Estimated completion:{' '}
                <span style={{ color: '#FFD700', fontFamily: 'JetBrains Mono', fontSize: 11 }}>
                  {(() => {
                    const d = new Date(Date.now() + result.result.total_minutes * 60000);
                    return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
                  })()}
                </span>
              </div>
            </div>
          )}

          {/* ── Section 6: BMS Insight Panel ────────────────────────────────── */}
          {visibleSteps >= result.steps.length && (
            <div style={{ marginBottom: 24, animation: 'fadeUp 0.4s ease 0.1s both' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12 }}>
                <div style={{ width: 3, height: 16, background: '#FFD700', borderRadius: 2 }} />
                <div>
                  <div style={{ fontFamily: 'Space Grotesk', fontSize: 15, fontWeight: 700, color: '#E8F4FF' }}>
                    What Your BMS Is Doing Right Now
                  </div>
                  <div style={{ fontFamily: 'DM Sans', fontSize: 11, color: '#6B8FAB' }}>
                    Behind every charge session, the BMS is managing these systems simultaneously
                  </div>
                </div>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 10 }}>
                <InsightCard
                  icon="⬛"
                  title="Cell Balancing"
                  body="The BMS monitors every cell voltage during charging. If any cell reaches maximum voltage before others, balancing current is applied — this briefly slows overall charge speed. Healthy cell spread: <10mV. Poor spread: >30mV."
                />
                <InsightCard
                  icon="🌡️"
                  title="Thermal Management"
                  body={thermalInsight(result.inputs.temperature)}
                />
                <InsightCard
                  icon="🔋"
                  title="State of Charge Tracking"
                  body="The BMS calculates SOC using coulomb counting — tracking every amp going in and out. It periodically recalibrates against cell voltage curves to maintain accuracy. Your dashboard SOC may differ by 1–3% from the true BMS value."
                />
                {result.inputs.chargerType === 'dc' && (
                  <InsightCard
                    icon="⚡"
                    title="Charge Rate Negotiation"
                    body="During DC fast charging, your car and the charger communicate using CCS or CHAdeMO protocol. The BMS tells the charger exactly how much current to supply — second by second. The charger follows the BMS's instructions, not the other way around. You are always limited by the car, not the charger."
                  />
                )}
              </div>
            </div>
          )}

          {/* ── Section 7: Comparison table ─────────────────────────────────── */}
          {visibleSteps >= result.steps.length && (
            <div style={{ marginBottom: 24, animation: 'fadeUp 0.4s ease 0.15s both' }}>
              <button
                onClick={() => setShowComparison(v => !v)}
                style={{
                  width: '100%',
                  padding: '12px 16px',
                  background: 'var(--bg-card)',
                  border: '1px solid var(--border-dim)',
                  borderRadius: 10,
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                }}
              >
                <span style={{ fontFamily: 'Space Grotesk', fontSize: 13, fontWeight: 700, color: '#E8F4FF' }}>
                  Compare all charging options for {result.inputs.carName.split('(')[0].trim()}
                </span>
                <span style={{ fontFamily: 'JetBrains Mono', fontSize: 12, color: '#6B8FAB' }}>
                  {showComparison ? '▲ collapse' : '▼ expand'}
                </span>
              </button>
              {showComparison && (
                <div style={{
                  background: 'var(--bg-card)',
                  border: '1px solid var(--border-dim)',
                  borderRadius: '0 0 10px 10px',
                  padding: '12px 16px',
                }}>
                  <ComparisonTable rows={result.comparison} currentCarName={result.inputs.carName} />
                </div>
              )}
            </div>
          )}

          {/* ── Section 8: CTA ───────────────────────────────────────────────── */}
          {visibleSteps >= result.steps.length && (
            <div style={{
              borderLeft: '4px solid #FFD700',
              background: 'var(--bg-card)',
              border: '1px solid var(--border-dim)',
              borderRadius: 10,
              padding: '16px 18px',
              marginBottom: 24,
              animation: 'fadeUp 0.4s ease 0.2s both',
            }}>
              <div style={{ fontFamily: 'Space Grotesk', fontSize: 13, fontWeight: 700, color: '#E8F4FF', marginBottom: 8 }}>
                Want to know your real SOH to use in this calculator?
              </div>
              <div style={{ fontFamily: 'DM Sans', fontSize: 12, color: '#6B8FAB', marginBottom: 12, lineHeight: 1.6 }}>
                Connect a $30 OBD2 adapter and read the actual number your BMS is logging.
              </div>
              <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                <a
                  href="https://ev-battery-health.vercel.app"
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{
                    padding: '8px 16px',
                    background: 'rgba(255,215,0,0.12)',
                    border: '1px solid rgba(255,215,0,0.4)',
                    borderRadius: 8,
                    fontFamily: 'DM Sans', fontSize: 12, fontWeight: 600,
                    color: '#FFD700', textDecoration: 'none',
                  }}
                >
                  → Download Free OBD2 Compatibility Guide
                </a>
                <a
                  href="https://ev-battery-health.vercel.app"
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{
                    padding: '8px 16px',
                    background: 'rgba(0,255,136,0.08)',
                    border: '1px solid rgba(0,255,136,0.2)',
                    borderRadius: 8,
                    fontFamily: 'DM Sans', fontSize: 12, fontWeight: 600,
                    color: '#00FF88', textDecoration: 'none',
                  }}
                >
                  Track battery health over time →
                </a>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ── Disclaimer (always visible, not collapsible) ─────────────────── */}
      <div style={{
        padding: '12px 14px',
        background: '#0A1525',
        border: '1px solid #1A2740',
        borderRadius: 8,
        fontFamily: 'DM Sans',
        fontSize: 10,
        color: 'var(--text-muted)',
        lineHeight: 1.6,
      }}>
        <span style={{ color: '#FFB800' }}>⚠</span>{' '}
        This calculator provides educational estimates based on real EV charging physics. Actual charge times vary based on real-time BMS decisions, charger infrastructure, cable quality, ambient conditions, and individual vehicle behaviour. Results are for educational purposes — not a guarantee of actual charge time. <span style={{ color: '#6B8FAB' }}>shayan_ev / BMS Engineer.</span>
      </div>
    </div>
  );
};
