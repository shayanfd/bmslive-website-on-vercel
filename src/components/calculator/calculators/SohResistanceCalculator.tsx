import React from 'react';
import {
  LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, ReferenceLine, Legend,
} from 'recharts';
import { useBmsStore } from '../../../store/useBmsStore';
import { calcSohResistance } from '../../../utils/bmsCalculations';
import { InputsSidebar } from '../InputsSidebar';
import { CalculationWalkthrough } from '../CalculationWalkthrough';
import { CalculationStep } from '../CalculationStep';
import { ResultDisplay } from '../ResultDisplay';
import { WhyItMattersCallout } from '../WhyItMattersCallout';
import { CalcCourseCta } from '../CalcCourseCta';
import type { InputDef } from '../InputsSidebar';

const INPUTS: InputDef[] = [
  { label: 'Voltage Before Pulse', key: 'voltageBeforePulse', type: 'slider', min: 3.0, max: 4.2, step: 0.01, unit: 'V' },
  { label: 'Voltage During Pulse', key: 'voltageDuringPulse', type: 'slider', min: 2.8, max: 4.2, step: 0.01, unit: 'V' },
  { label: 'Pulse Current', key: 'pulseCurrent', type: 'slider', min: 10, max: 200, step: 5, unit: 'A' },
  { label: 'Ref R (New)', key: 'refResistanceNew', type: 'slider', min: 0.5, max: 3.0, step: 0.1, unit: 'mΩ' },
  { label: 'Ref R (EOL)', key: 'refResistanceEol', type: 'slider', min: 1.0, max: 6.0, step: 0.1, unit: 'mΩ' },
  { label: 'Pulse Temperature', key: 'pulseTemp', type: 'slider', min: -20, max: 60, step: 1, unit: '°C' },
];

function buildResistanceCurveData() {
  return Array.from({ length: 21 }, (_, i) => {
    const cycles = i * 100;
    return {
      cycles,
      ideal: 1.2 + cycles * 0.0006,
      typical: 1.2 + cycles * 0.001,
      worst: 1.2 + cycles * 0.0018,
    };
  });
}

const CURVE_DATA = buildResistanceCurveData();

function classifyColor(sohR: number) {
  if (sohR >= 90) return '#00FF88';
  if (sohR >= 80) return '#00FF88';
  if (sohR >= 65) return '#FFB800';
  if (sohR >= 50) return '#FF6B00';
  return '#FF3B3B';
}

// Estimate cycle count from resistance
function estimateCycles(rMohm: number, rNew: number) {
  const slope = 0.001; // typical growth per cycle
  return Math.max(0, Math.min(2000, (rMohm - rNew) / slope));
}

export const SohResistanceCalculator: React.FC = () => {
  const calcInputs = useBmsStore(s => s.calcInputs);
  const result = calcSohResistance(calcInputs);

  const { deltaV, rNowOhm, rNowMohm, tempFactor, rCorrectedMohm, sohR, classification, resistanceGrowthPct } = result;
  const color = classifyColor(sohR);
  const estimatedCycles = estimateCycles(rCorrectedMohm, calcInputs.refResistanceNew);

  return (
    <div>
      <div className="calc-columns">
        <InputsSidebar inputs={INPUTS} />

        <div style={{ flex: 1, minWidth: 0 }}>
          <CalculationWalkthrough title="Resistance → SOH Walkthrough">
            <CalculationStep stepNumber={1} title="Equations" delay={0}>
              <div style={{ fontFamily: 'JetBrains Mono', fontSize: 12, lineHeight: 1.7 }}>
                <div>
                  <span style={{ color: 'var(--math-variable)' }}>R</span>
                  <span style={{ color: 'var(--math-operator)' }}> = </span>
                  <span style={{ color: '#8899BB' }}>ΔV / I</span>
                </div>
                <div>
                  <span style={{ color: 'var(--math-variable)' }}>SOH_R</span>
                  <span style={{ color: 'var(--math-operator)' }}> = </span>
                  <span style={{ color: '#8899BB' }}>(R_EOL - R_now) / (R_EOL - R_new)</span>
                  <span style={{ color: 'var(--math-operator)' }}> × </span>
                  <span style={{ color: 'var(--math-constant)' }}>100%</span>
                </div>
              </div>
            </CalculationStep>

            <CalculationStep stepNumber={2} title="Voltage Drop" delay={0.05}>
              <div style={{ fontFamily: 'JetBrains Mono', fontSize: 12, lineHeight: 1.8 }}>
                <div>
                  <span style={{ color: 'var(--math-variable)' }}>ΔV</span>
                  <span style={{ color: 'var(--math-operator)' }}> = </span>
                  <span style={{ color: 'var(--math-constant)' }}>{calcInputs.voltageBeforePulse.toFixed(3)}</span>
                  <span style={{ color: 'var(--math-operator)' }}> - </span>
                  <span style={{ color: 'var(--math-constant)' }}>{calcInputs.voltageDuringPulse.toFixed(3)}</span>
                  <span style={{ color: 'var(--math-operator)' }}> = </span>
                  <span style={{ color: 'var(--math-variable)' }}>{deltaV.toFixed(4)} V</span>
                  <span style={{ color: 'var(--text-muted)' }}> = {(deltaV * 1000).toFixed(2)} mV</span>
                </div>
              </div>
            </CalculationStep>

            <CalculationStep stepNumber={3} title="Internal Resistance" delay={0.1}>
              <div style={{ fontFamily: 'JetBrains Mono', fontSize: 12, lineHeight: 1.8 }}>
                <div>
                  <span style={{ color: 'var(--math-variable)' }}>R</span>
                  <span style={{ color: 'var(--math-operator)' }}> = </span>
                  <span style={{ color: '#8899BB' }}>{deltaV.toFixed(4)} / {calcInputs.pulseCurrent}</span>
                  <span style={{ color: 'var(--math-operator)' }}> = </span>
                  <span style={{ color: 'var(--math-variable)' }}>{rNowOhm.toFixed(6)} Ω</span>
                  <span style={{ color: 'var(--text-muted)' }}> = {rNowMohm.toFixed(3)} mΩ</span>
                </div>
              </div>
            </CalculationStep>

            <CalculationStep stepNumber={4} title="Temperature Correction" delay={0.15}>
              <div style={{ fontFamily: 'JetBrains Mono', fontSize: 12, lineHeight: 1.8 }}>
                <div>
                  <span style={{ color: 'var(--text-muted)' }}>Temp factor at {calcInputs.pulseTemp}°C: </span>
                  <span style={{ color: 'var(--math-constant)' }}>{tempFactor.toFixed(3)}</span>
                </div>
                <div>
                  <span style={{ color: 'var(--math-variable)' }}>R_corrected</span>
                  <span style={{ color: 'var(--math-operator)' }}> = </span>
                  <span style={{ color: '#8899BB' }}>{rNowMohm.toFixed(3)} / {tempFactor.toFixed(3)}</span>
                  <span style={{ color: 'var(--math-operator)' }}> = </span>
                  <span style={{ color: 'var(--math-variable)' }}>{rCorrectedMohm.toFixed(3)} mΩ</span>
                  <span style={{ color: 'var(--text-muted)' }}> (@ 25°C ref)</span>
                </div>
              </div>
            </CalculationStep>

            <CalculationStep stepNumber={5} title="SOH_R Calculation" delay={0.2}>
              <div style={{ fontFamily: 'JetBrains Mono', fontSize: 12, lineHeight: 1.8 }}>
                <div>
                  <span style={{ color: 'var(--math-variable)' }}>SOH_R</span>
                  <span style={{ color: 'var(--math-operator)' }}> = </span>
                  <span style={{ color: '#8899BB' }}>({calcInputs.refResistanceEol} - {rCorrectedMohm.toFixed(3)}) / ({calcInputs.refResistanceEol} - {calcInputs.refResistanceNew})</span>
                  <span style={{ color: 'var(--math-operator)' }}> × </span>
                  <span style={{ color: 'var(--math-constant)' }}>100</span>
                </div>
                <div>
                  <span style={{ color: 'var(--math-operator)' }}>     = </span>
                  <span style={{ color, fontWeight: 700 }}>{sohR.toFixed(1)}%</span>
                </div>
              </div>
            </CalculationStep>

            <CalculationStep stepNumber={6} title="Classification" delay={0.25}>
              <div style={{ fontFamily: 'JetBrains Mono', fontSize: 12, lineHeight: 1.8 }}>
                <div>
                  <span style={{ color, fontWeight: 700, fontSize: 14 }}>{classification}</span>
                </div>
                <div>
                  <span style={{ color: 'var(--text-muted)' }}>Resistance growth: </span>
                  <span style={{ color: resistanceGrowthPct > 50 ? '#FF3B3B' : '#FFB800' }}>+{resistanceGrowthPct.toFixed(1)}% vs new</span>
                </div>
                <div>
                  <span style={{ color: 'var(--text-muted)' }}>Est. cycle age: </span>
                  <span style={{ color: '#38BDF8' }}>~{estimatedCycles.toFixed(0)} cycles</span>
                </div>
              </div>
            </CalculationStep>
          </CalculationWalkthrough>
        </div>
      </div>

      <ResultDisplay
        label="SOH via Internal Resistance"
        value={sohR}
        unit="%"
        color={color}
        secondaryMetrics={[
          { label: 'R measured', value: `${rNowMohm.toFixed(2)} mΩ`, color: '#38BDF8' },
          { label: 'R corrected (25°C)', value: `${rCorrectedMohm.toFixed(2)} mΩ`, color: '#38BDF8' },
          { label: 'R growth', value: `+${resistanceGrowthPct.toFixed(1)}%`, color: resistanceGrowthPct > 50 ? '#FF3B3B' : '#FFB800' },
          { label: 'Classification', value: classification, color },
        ]}
      />

      <div style={{
        background: '#080E1C',
        border: '1px solid #1A2740',
        borderRadius: 8,
        padding: 16,
        marginBottom: 16,
      }}>
        <div style={{ fontFamily: 'DM Sans', fontSize: 10, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: 12 }}>
          Resistance Growth vs Cycle Count
        </div>
        <ResponsiveContainer width="100%" height={200}>
          <LineChart data={CURVE_DATA} margin={{ top: 4, right: 8, bottom: 4, left: 0 }}>
            <XAxis dataKey="cycles" tickFormatter={(v) => `${v}`} tick={{ fontFamily: 'JetBrains Mono', fontSize: 9, fill: '#738CA6' }} stroke="#1E3A5F" label={{ value: 'cycles', position: 'insideBottom', offset: -2, fill: '#738CA6', fontSize: 9 }} />
            <YAxis tickFormatter={(v) => `${v.toFixed(1)}mΩ`} tick={{ fontFamily: 'JetBrains Mono', fontSize: 9, fill: '#738CA6' }} stroke="#1E3A5F" width={48} />
            <Tooltip
              contentStyle={{ background: '#0C1120', border: '1px solid #1E3A5F', fontFamily: 'JetBrains Mono', fontSize: 10 }}
              formatter={(v, name) => [`${Number(v).toFixed(3)} mΩ`, String(name)]}
            />
            <Legend wrapperStyle={{ fontFamily: 'JetBrains Mono', fontSize: 9 }} />
            <ReferenceLine y={calcInputs.refResistanceEol} stroke="#FF3B3B" strokeDasharray="4 2"
              label={{ value: 'EOL', fill: '#FF3B3B', fontSize: 8, fontFamily: 'JetBrains Mono' }} />
            <ReferenceLine x={estimatedCycles} stroke={color} strokeDasharray="4 2"
              label={{ value: `~${estimatedCycles.toFixed(0)} cyc`, fill: color, fontSize: 8, fontFamily: 'JetBrains Mono', position: 'top' }} />
            <Line dataKey="ideal" stroke="#00FF88" dot={false} strokeWidth={1.5} name="ideal" />
            <Line dataKey="typical" stroke="#38BDF8" dot={false} strokeWidth={2} name="typical" />
            <Line dataKey="worst" stroke="#FF3B3B" dot={false} strokeWidth={1.5} name="worst-case" />
          </LineChart>
        </ResponsiveContainer>
      </div>

      <WhyItMattersCallout title="Why Internal Resistance = SOH">
        {`• Fresh cells: ~1-2 mΩ. At EOL: ~2-4 mΩ (chemistry-dependent)\n• Higher R = more voltage sag under load = less usable power\n• Temperature fools the measurement: cold cells read 2-3× higher R\n• This is why BMS always corrects to a 25°C reference before comparing\n\nResistance-based SOH is fast (pulse test takes <1 second) but less accurate than capacity testing.`}
      </WhyItMattersCallout>

      <CalcCourseCta
        topics={['HPPC pulse testing', 'EIS (impedance spectroscopy)', 'Temperature derating', 'EOL criteria']}
        moduleNumber={5}
        calculatorName="SOH via Internal Resistance"
      />
    </div>
  );
};
