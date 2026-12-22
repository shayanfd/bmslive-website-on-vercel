import React from 'react';
import { LineChart, Line, XAxis, YAxis, Tooltip, ReferenceLine, ResponsiveContainer } from 'recharts';
import { useBmsStore } from '../../store/useBmsStore';
import { getWaveformMode } from '../../data/scenarios';

const SERIES_NAMES: Record<string, string> = { avg: 'Avg', high: 'High', low: 'Low', soh: 'SOH actual', sohOptimal: 'Optimal' };

export const WaveformChart: React.FC = () => {
  const activeScenario = useBmsStore(s => s.activeScenario);
  // Redraw every third tick: the chart is by far the most expensive thing on the page
  useBmsStore(s => Math.floor(s.tickCount / 3));
  const packState = useBmsStore.getState().packState;
  const mode = getWaveformMode(activeScenario);
  const isSoh = mode === 'soh_months' || mode === 'soh_cycles';

  const data = packState.waveformHistory.map((p) => ({
    t: isSoh ? p.t : p.t / 1000,
    avg: parseFloat(p.avg.toFixed(3)),
    high: parseFloat(p.high.toFixed(3)),
    low: parseFloat(p.low.toFixed(3)),
    soh: p.soh !== undefined ? parseFloat(p.soh.toFixed(2)) : undefined,
    sohOptimal: p.sohOptimal !== undefined ? parseFloat(p.sohOptimal.toFixed(2)) : undefined,
  }));

  const xLabel = mode === 'soh_months' ? 'Months' : mode === 'soh_cycles' ? 'Cycles' : 'Time';
  const { simulatedMonths, simulatedCycles } = packState;

  return (
    <div className="bms-panel bms-panel-blue" style={{ padding: '18px 20px' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16, flexWrap: 'wrap', gap: 10 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <span style={{
            fontFamily: 'JetBrains Mono, monospace', fontSize: 10, fontWeight: 600,
            letterSpacing: '0.1em', textTransform: 'uppercase', color: 'var(--text-secondary)',
          }}>
            {isSoh ? 'Battery Health Over Time' : 'Cell Voltage Waveform'}
          </span>
          {mode === 'soh_months' && (
            <span style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 11, color: '#38BDF8',
              padding: '2px 8px', borderRadius: 4, background: 'rgba(56,189,248,0.08)', border: '1px solid rgba(56,189,248,0.2)' }}>
              {simulatedMonths} months
            </span>
          )}
          {mode === 'soh_cycles' && (
            <span style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 11, color: '#38BDF8',
              padding: '2px 8px', borderRadius: 4, background: 'rgba(56,189,248,0.08)', border: '1px solid rgba(56,189,248,0.2)' }}>
              {simulatedCycles} cycles
            </span>
          )}
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 16, fontFamily: 'JetBrains Mono, monospace', fontSize: 11 }}>
          {isSoh ? (
            <>
              <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <span style={{ display: 'inline-block', width: 20, height: 2, background: '#00FF88', borderRadius: 1 }} />
                <span style={{ color: '#00FF88' }}>SOH actual</span>
              </span>
              <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <span style={{ display: 'inline-block', width: 20, height: 2, background: '#38BDF8', borderRadius: 1, opacity: 0.5 }} />
                <span style={{ color: '#38BDF8', opacity: 0.6 }}>Optimal</span>
              </span>
            </>
          ) : (
            <>
              {[{ color: '#00FF88', label: 'Avg' }, { color: '#FFB800', label: 'High' }, { color: '#38BDF8', label: 'Low' }].map(({ color, label }) => (
                <span key={label} style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <span style={{ display: 'inline-block', width: 20, height: 2, background: color, borderRadius: 1 }} />
                  <span style={{ color }}>{label}</span>
                </span>
              ))}
            </>
          )}
        </div>
      </div>
      <ResponsiveContainer width="100%" height={200}>
        <LineChart data={data} margin={{ top: 4, right: 12, bottom: 14, left: 0 }}>
          <XAxis
            dataKey="t"
            type="number"
            domain={['dataMin', 'dataMax']}
            allowDecimals={false}
            minTickGap={28}
            tick={{ fill: '#738CA6', fontSize: 10, fontFamily: 'JetBrains Mono' }}
            tickFormatter={v => isSoh ? `${Math.round(v)}` : `${Number(v).toFixed(0)}s`}
            label={{ value: xLabel, position: 'insideBottom', offset: -4, fill: '#738CA6', fontSize: 10, fontFamily: 'JetBrains Mono' }}
            stroke="#1A2740"
          />
          <YAxis
            domain={isSoh ? [packState.soh < 70 ? 50 : 70, 100] : [2.5, 4.5]}
            tick={{ fill: '#738CA6', fontSize: 10, fontFamily: 'JetBrains Mono' }}
            width={40}
            tickFormatter={v => isSoh ? `${v}%` : `${v}V`}
          />
          <Tooltip
            contentStyle={{ background: '#080D1A', border: '1px solid #1E3A5F', borderRadius: 10, fontFamily: 'JetBrains Mono, monospace', fontSize: 11, boxShadow: '0 4px 20px rgba(0,0,0,0.4)' }}
            labelStyle={{ color: '#6B8FAB' }}
            labelFormatter={v => mode === 'soh_months' ? `Month ${v}` : mode === 'soh_cycles' ? `Cycle ${v}` : `${Number(v).toFixed(1)}s`}
            formatter={(v: unknown, name: unknown) => {
              const n = typeof v === 'number' ? v : Number(v);
              return [isSoh ? `${n.toFixed(1)}%` : `${n.toFixed(3)}V`, SERIES_NAMES[String(name)] ?? String(name)];
            }}
          />
          {!isSoh && (
            <>
              <ReferenceLine y={4.25} stroke="#FF3B3B" strokeDasharray="4 4" strokeOpacity={0.6} label={{ value: '4.25V', fill: '#FF3B3B', fontSize: 10, fontFamily: 'JetBrains Mono' }} />
              <ReferenceLine y={3.0}  stroke="#FF3B3B" strokeDasharray="4 4" strokeOpacity={0.6} label={{ value: '3.0V',  fill: '#FF3B3B', fontSize: 10, fontFamily: 'JetBrains Mono' }} />
              <Line type="monotone" dataKey="avg"  stroke="#00FF88" strokeWidth={1.5} dot={false} isAnimationActive={false} />
              <Line type="monotone" dataKey="high" stroke="#FFB800" strokeWidth={1}   dot={false} isAnimationActive={false} />
              <Line type="monotone" dataKey="low"  stroke="#38BDF8" strokeWidth={1}   dot={false} isAnimationActive={false} />
            </>
          )}
          {isSoh && (
            <>
              <ReferenceLine y={80} stroke="#FFB800" strokeDasharray="4 4" strokeOpacity={0.7} label={{ value: '80% threshold', fill: '#FFB800', fontSize: 9, fontFamily: 'JetBrains Mono' }} />
              <Line type="monotone" dataKey="soh"        stroke="#00FF88" strokeWidth={2}   dot={false} isAnimationActive={false} />
              <Line type="monotone" dataKey="sohOptimal" stroke="#38BDF8" strokeWidth={1}   dot={false} strokeDasharray="6 3" isAnimationActive={false} opacity={0.5} />
            </>
          )}
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
};
