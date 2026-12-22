import React from 'react';
import {
  LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, ReferenceLine, Legend,
} from 'recharts';
import { useBmsStore } from '../../../store/useBmsStore';
import { calcSocCoulomb } from '../../../utils/bmsCalculations';
import { InputsSidebar } from '../InputsSidebar';
import { CalculationWalkthrough } from '../CalculationWalkthrough';
import { CalculationStep } from '../CalculationStep';
import { ResultDisplay } from '../ResultDisplay';
import { WhyItMattersCallout } from '../WhyItMattersCallout';
import { CalcCourseCta } from '../CalcCourseCta';
import type { InputDef } from '../InputsSidebar';

const INPUTS: InputDef[] = [
  { label: 'Starting SOC', key: 'startingSoc', type: 'slider', min: 0, max: 100, step: 1, unit: '%' },
  { label: 'Nominal Capacity', key: 'nominalCapacityAh', type: 'slider', min: 20, max: 200, step: 5, unit: 'Ah' },
  { label: 'SOH', key: 'soh', type: 'slider', min: 50, max: 100, step: 1, unit: '%' },
  { label: 'Average Current', key: 'avgCurrent', type: 'slider', min: -300, max: 300, step: 5, unit: 'A', tooltip: 'Negative = discharge, positive = charge' },
  { label: 'Elapsed Time', key: 'elapsedSeconds', type: 'slider', min: 60, max: 7200, step: 60, unit: 's' },
  { label: 'Coulombic Efficiency', key: 'coulombicEfficiency', type: 'slider', min: 95, max: 100, step: 0.1, unit: '%' },
  { label: 'Sensor Error', key: 'sensorErrorPct', type: 'slider', min: 0.1, max: 5, step: 0.1, unit: '%' },
];

function buildErrorData(driftPerHour: number) {
  return Array.from({ length: 169 }, (_, h) => ({
    h,
    low: driftPerHour * 0.2 * h,
    mid: driftPerHour * h,
    high: driftPerHour * 3 * h,
  }));
}

export const SocCoulombCalculator: React.FC = () => {
  const calcInputs = useBmsStore(s => s.calcInputs);
  const result = calcSocCoulomb(calcInputs);

  const { cActualAh, eta, qCoulombs, qAh, deltaSocPct, socNew, socNewClamped, driftPerHourPct, cumulativeErrorPct, errorAfter24h, errorAfter1week } = result;

  const isCharging = calcInputs.avgCurrent > 0;
  const highDrift = driftPerHourPct > 5;

  const errorData = buildErrorData(driftPerHourPct);

  return (
    <div>
      <div className="calc-columns">
        <InputsSidebar inputs={INPUTS} />

        <div style={{ flex: 1, minWidth: 0 }}>
          <CalculationWalkthrough title="Coulomb Counting Walkthrough">
            <CalculationStep stepNumber={1} title="Equation" delay={0}>
              <div style={{ fontFamily: 'JetBrains Mono', fontSize: 12, lineHeight: 1.7 }}>
                <div>
                  <span style={{ color: 'var(--math-variable)' }}>SOC_new</span>
                  <span style={{ color: 'var(--math-operator)' }}> = </span>
                  <span style={{ color: 'var(--math-variable)' }}>SOC_old</span>
                  <span style={{ color: 'var(--math-operator)' }}> + </span>
                  <span style={{ color: '#8899BB' }}>(η × I × Δt) / (C_nominal × SOH)</span>
                </div>
                <div style={{ color: 'var(--math-comment)', fontSize: 10, marginTop: 4 }}>// Simple integration: charge in = SOC up, charge out = SOC down</div>
              </div>
            </CalculationStep>

            <CalculationStep stepNumber={2} title="Effective Capacity" delay={0.05}>
              <div style={{ fontFamily: 'JetBrains Mono', fontSize: 12, lineHeight: 1.8 }}>
                <div>
                  <span style={{ color: 'var(--math-variable)' }}>C_actual</span>
                  <span style={{ color: 'var(--math-operator)' }}> = </span>
                  <span style={{ color: 'var(--math-constant)' }}>{calcInputs.nominalCapacityAh}</span>
                  <span style={{ color: 'var(--math-operator)' }}> × </span>
                  <span style={{ color: 'var(--math-constant)' }}>{calcInputs.soh / 100}</span>
                  <span style={{ color: 'var(--math-operator)' }}> = </span>
                  <span style={{ color: 'var(--math-variable)' }}>{cActualAh.toFixed(2)} Ah</span>
                </div>
              </div>
            </CalculationStep>

            <CalculationStep stepNumber={3} title="Charge Transferred" delay={0.1}>
              <div style={{ fontFamily: 'JetBrains Mono', fontSize: 12, lineHeight: 1.8 }}>
                <div>
                  <span style={{ color: 'var(--text-muted)' }}>η = {eta.toFixed(4)} ({isCharging ? 'charging' : 'discharging'})</span>
                </div>
                <div>
                  <span style={{ color: 'var(--math-variable)' }}>Q</span>
                  <span style={{ color: 'var(--math-operator)' }}> = </span>
                  <span style={{ color: '#8899BB' }}>{eta.toFixed(4)} × {calcInputs.avgCurrent} × {calcInputs.elapsedSeconds}</span>
                  <span style={{ color: 'var(--math-operator)' }}> = </span>
                  <span style={{ color: 'var(--math-variable)' }}>{qCoulombs.toFixed(1)} C</span>
                </div>
                <div>
                  <span style={{ color: 'var(--math-variable)' }}>Q</span>
                  <span style={{ color: 'var(--math-operator)' }}> = </span>
                  <span style={{ color: '#8899BB' }}>{qCoulombs.toFixed(1)} / 3600</span>
                  <span style={{ color: 'var(--math-operator)' }}> = </span>
                  <span style={{ color: 'var(--math-variable)' }}>{qAh.toFixed(4)} Ah</span>
                </div>
              </div>
            </CalculationStep>

            <CalculationStep stepNumber={4} title="SOC Change" delay={0.15}>
              <div style={{ fontFamily: 'JetBrains Mono', fontSize: 12, lineHeight: 1.8 }}>
                <div>
                  <span style={{ color: 'var(--math-variable)' }}>ΔSOC</span>
                  <span style={{ color: 'var(--math-operator)' }}> = </span>
                  <span style={{ color: '#8899BB' }}>{qAh.toFixed(4)} / {cActualAh.toFixed(2)}</span>
                  <span style={{ color: 'var(--math-operator)' }}> × </span>
                  <span style={{ color: 'var(--math-constant)' }}>100</span>
                  <span style={{ color: 'var(--math-operator)' }}> = </span>
                  <span style={{ color: deltaSocPct >= 0 ? '#00FF88' : '#FF3B3B' }}>{deltaSocPct >= 0 ? '+' : ''}{deltaSocPct.toFixed(3)}%</span>
                </div>
              </div>
            </CalculationStep>

            <CalculationStep stepNumber={5} title="Result" delay={0.2}>
              <div style={{ fontFamily: 'JetBrains Mono', fontSize: 12, lineHeight: 1.8 }}>
                <div>
                  <span style={{ color: 'var(--math-variable)' }}>SOC_new</span>
                  <span style={{ color: 'var(--math-operator)' }}> = </span>
                  <span style={{ color: 'var(--math-constant)' }}>{calcInputs.startingSoc}</span>
                  <span style={{ color: 'var(--math-operator)' }}> + </span>
                  <span style={{ color: deltaSocPct >= 0 ? '#00FF88' : '#FF3B3B' }}>({deltaSocPct.toFixed(3)})</span>
                  <span style={{ color: 'var(--math-operator)' }}> = </span>
                  <span style={{ color: '#00FF88', fontWeight: 700 }}>{socNew.toFixed(2)}%</span>
                </div>
                {Math.abs(socNew - socNewClamped) > 0.01 && (
                  <div style={{ color: '#FFB800', fontSize: 10 }}>⚠ Clamped to {socNewClamped.toFixed(1)}% (0–100% limit)</div>
                )}
              </div>
            </CalculationStep>

            <CalculationStep stepNumber={6} title="Error Accumulation" delay={0.25}>
              <div style={{ fontFamily: 'JetBrains Mono', fontSize: 11, lineHeight: 1.8 }}>
                <div>
                  <span style={{ color: 'var(--text-muted)' }}>Sensor error: </span>
                  <span style={{ color: '#FFB800' }}>{calcInputs.sensorErrorPct}%</span>
                  <span style={{ color: 'var(--text-muted)' }}> → drift: </span>
                  <span style={{ color: highDrift ? '#FF3B3B' : '#FFB800' }}>{driftPerHourPct.toFixed(3)}%/hour</span>
                </div>
                <div>
                  <span style={{ color: 'var(--text-muted)' }}>After {(calcInputs.elapsedSeconds / 3600).toFixed(2)}h: </span>
                  <span style={{ color: '#38BDF8' }}>±{cumulativeErrorPct.toFixed(2)}% error</span>
                </div>
                <div>
                  <span style={{ color: 'var(--text-muted)' }}>After 24h: </span>
                  <span style={{ color: errorAfter24h > 5 ? '#FF3B3B' : '#FFB800' }}>±{errorAfter24h.toFixed(1)}%</span>
                </div>
                <div>
                  <span style={{ color: 'var(--text-muted)' }}>After 1 week: </span>
                  <span style={{ color: '#FF3B3B' }}>±{errorAfter1week.toFixed(1)}%</span>
                </div>
                {highDrift && (
                  <div style={{
                    marginTop: 6,
                    padding: '4px 8px',
                    background: 'rgba(255,59,59,0.1)',
                    border: '1px solid rgba(255,59,59,0.3)',
                    borderRadius: 4,
                    color: '#FF3B3B',
                    fontSize: 10,
                  }}>
                    ⚠ Drift &gt;5%/h — OCV recalibration required
                  </div>
                )}
              </div>
            </CalculationStep>
          </CalculationWalkthrough>
        </div>
      </div>

      <ResultDisplay
        label="State of Charge (Coulomb Counting)"
        value={socNewClamped}
        unit="%"
        color="#00FF88"
        secondaryMetrics={[
          { label: 'ΔSOC', value: `${deltaSocPct >= 0 ? '+' : ''}${deltaSocPct.toFixed(2)}%`, color: deltaSocPct >= 0 ? '#00FF88' : '#FF3B3B' },
          { label: 'Q transferred', value: `${qAh.toFixed(3)} Ah`, color: '#38BDF8' },
          { label: 'Drift/hour', value: `${driftPerHourPct.toFixed(2)}%`, color: highDrift ? '#FF3B3B' : '#FFB800' },
          { label: 'After 24h error', value: `±${errorAfter24h.toFixed(1)}%`, color: errorAfter24h > 5 ? '#FF3B3B' : '#FFB800' },
        ]}
      />

      {/* Error accumulation chart */}
      <div style={{
        background: '#080E1C',
        border: '1px solid #1A2740',
        borderRadius: 8,
        padding: 16,
        marginBottom: 16,
      }}>
        <div style={{ fontFamily: 'DM Sans', fontSize: 10, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: 12 }}>
          Error Accumulation Over Time (hours)
        </div>
        <ResponsiveContainer width="100%" height={200}>
          <LineChart data={errorData.filter((_, i) => i % 6 === 0)} margin={{ top: 4, right: 8, bottom: 4, left: 0 }}>
            <XAxis dataKey="h" tickFormatter={(v) => `${v}h`} tick={{ fontFamily: 'JetBrains Mono', fontSize: 9, fill: '#738CA6' }} stroke="#1E3A5F" />
            <YAxis tickFormatter={(v) => `${v.toFixed(0)}%`} tick={{ fontFamily: 'JetBrains Mono', fontSize: 9, fill: '#738CA6' }} stroke="#1E3A5F" width={36} />
            <Tooltip
              contentStyle={{ background: '#0C1120', border: '1px solid #1E3A5F', fontFamily: 'JetBrains Mono', fontSize: 10 }}
              formatter={(v, name) => [`±${Number(v).toFixed(2)}%`, String(name) === 'low' ? '0.2% sensor' : String(name) === 'mid' ? `${calcInputs.sensorErrorPct}% sensor` : '3× sensor']}
            />
            <Legend wrapperStyle={{ fontFamily: 'JetBrains Mono', fontSize: 9 }} />
            <ReferenceLine y={5} stroke="#FF3B3B" strokeDasharray="4 2" label={{ value: '5% reset threshold', fill: '#FF3B3B', fontSize: 8, fontFamily: 'JetBrains Mono' }} />
            <Line dataKey="low" stroke="#00FF88" dot={false} strokeWidth={1.5} name="0.2% sensor" />
            <Line dataKey="mid" stroke="#FFB800" dot={false} strokeWidth={2} name={`${calcInputs.sensorErrorPct}% sensor`} />
            <Line dataKey="high" stroke="#FF3B3B" dot={false} strokeWidth={1.5} name="3× sensor" />
          </LineChart>
        </ResponsiveContainer>
      </div>

      <WhyItMattersCallout title="Why Coulomb Counting drifts">
        {`• Every 1% sensor error becomes ~${driftPerHourPct.toFixed(1)}%/hour at this current level\n• After a week without OCV reset: ±${errorAfter1week.toFixed(0)}% error\n• This is why EVs recalibrate SOC during long parking stops\n• High current (DCFC) compounds error faster than slow AC charging\n\nReal BMS software uses sensor fusion: Coulomb counting between OCV calibration events.`}
      </WhyItMattersCallout>

      <CalcCourseCta
        topics={['Sensor error modeling', 'Kalman filter fusion', 'OCV reset scheduling', 'CC-CV accuracy tradeoffs']}
        moduleNumber={4}
        calculatorName="SOC via Coulomb Counting"
      />
    </div>
  );
};
