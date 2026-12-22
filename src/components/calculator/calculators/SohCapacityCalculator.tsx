import React from 'react';
import {
  LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, ReferenceLine, Legend,
} from 'recharts';
import { useBmsStore } from '../../../store/useBmsStore';
import { calcSohCapacity } from '../../../utils/bmsCalculations';
import { InputsSidebar } from '../InputsSidebar';
import { CalculationWalkthrough } from '../CalculationWalkthrough';
import { CalculationStep } from '../CalculationStep';
import { ResultDisplay } from '../ResultDisplay';
import { WhyItMattersCallout } from '../WhyItMattersCallout';
import { CalcCourseCta } from '../CalcCourseCta';
import type { InputDef } from '../InputsSidebar';

const INPUTS: InputDef[] = [
  { label: 'SOC Start', key: 'socStart', type: 'slider', min: 50, max: 100, step: 1, unit: '%' },
  { label: 'SOC End', key: 'socEnd', type: 'slider', min: 0, max: 49, step: 1, unit: '%' },
  { label: 'Measured Charge (Ah)', key: 'measuredChargeAh', type: 'slider', min: 10, max: 200, step: 0.5, unit: 'Ah' },
  { label: 'Nominal Capacity', key: 'nominalCapAh', type: 'slider', min: 20, max: 200, step: 5, unit: 'Ah' },
  { label: 'Cycle Count', key: 'cycleCount', type: 'slider', min: 0, max: 2000, step: 10, unit: '' },
];

// Capacity fade curves (% of nominal capacity remaining)
function buildCapacityFadeData() {
  return Array.from({ length: 21 }, (_, i) => {
    const cycles = i * 100;
    // Typical NMC: starts degrading, accelerates after knee
    const typical = Math.max(50, 100 - cycles * 0.01 - (cycles > 800 ? (cycles - 800) * 0.02 : 0));
    const aggressive = Math.max(50, 100 - cycles * 0.025);
    const gentle = Math.max(50, 100 - cycles * 0.005);
    return { cycles, typical, aggressive, gentle };
  });
}

const FADE_DATA = buildCapacityFadeData();

function sohColor(sohC: number) {
  if (sohC >= 90) return '#00FF88';
  if (sohC >= 80) return '#00FF88';
  if (sohC >= 70) return '#FFB800';
  if (sohC >= 60) return '#FF6B00';
  return '#FF3B3B';
}

export const SohCapacityCalculator: React.FC = () => {
  const calcInputs = useBmsStore(s => s.calcInputs);
  const result = calcSohCapacity(calcInputs);

  const { deltaSoc, cFullAh, sohC, capacityLostAh, capacityLostPct, interpretation } = result;
  const color = sohColor(sohC);

  // Cross-check with SOH_R proxy
  const sohRProxy = calcInputs.soh;
  const mismatch = Math.abs(sohC - sohRProxy);

  return (
    <div>
      <div className="calc-columns">
        <InputsSidebar inputs={INPUTS} />

        <div style={{ flex: 1, minWidth: 0 }}>
          <CalculationWalkthrough title="Capacity → SOH Walkthrough">
            <CalculationStep stepNumber={1} title="Equation" delay={0}>
              <div style={{ fontFamily: 'JetBrains Mono', fontSize: 12, lineHeight: 1.7 }}>
                <div>
                  <span style={{ color: 'var(--math-variable)' }}>SOH_C</span>
                  <span style={{ color: 'var(--math-operator)' }}> = </span>
                  <span style={{ color: 'var(--math-variable)' }}>C_measured</span>
                  <span style={{ color: 'var(--math-operator)' }}> / </span>
                  <span style={{ color: 'var(--math-variable)' }}>C_nominal</span>
                  <span style={{ color: 'var(--math-operator)' }}> × </span>
                  <span style={{ color: 'var(--math-constant)' }}>100%</span>
                </div>
                <div style={{ color: 'var(--math-comment)', fontSize: 10, marginTop: 4 }}>// Requires full cycle from SOC_start to SOC_end</div>
              </div>
            </CalculationStep>

            <CalculationStep stepNumber={2} title="SOC Range" delay={0.05}>
              <div style={{ fontFamily: 'JetBrains Mono', fontSize: 12, lineHeight: 1.8 }}>
                <div>
                  <span style={{ color: 'var(--math-variable)' }}>ΔSOC</span>
                  <span style={{ color: 'var(--math-operator)' }}> = </span>
                  <span style={{ color: 'var(--math-constant)' }}>{calcInputs.socStart}</span>
                  <span style={{ color: 'var(--math-operator)' }}> - </span>
                  <span style={{ color: 'var(--math-constant)' }}>{calcInputs.socEnd}</span>
                  <span style={{ color: 'var(--math-operator)' }}> = </span>
                  <span style={{ color: 'var(--math-variable)' }}>{deltaSoc}%</span>
                </div>
              </div>
            </CalculationStep>

            <CalculationStep stepNumber={3} title="Normalize to Full Discharge" delay={0.1}>
              <div style={{ fontFamily: 'JetBrains Mono', fontSize: 12, lineHeight: 1.8 }}>
                <div>
                  <span style={{ color: 'var(--math-variable)' }}>C_full</span>
                  <span style={{ color: 'var(--math-operator)' }}> = </span>
                  <span style={{ color: 'var(--math-constant)' }}>{calcInputs.measuredChargeAh.toFixed(2)}</span>
                  <span style={{ color: 'var(--math-operator)' }}> × </span>
                  <span style={{ color: '#8899BB' }}>(100 / {deltaSoc})</span>
                  <span style={{ color: 'var(--math-operator)' }}> = </span>
                  <span style={{ color: 'var(--math-variable)' }}>{cFullAh.toFixed(2)} Ah</span>
                </div>
                <div style={{ color: 'var(--text-muted)', fontSize: 10 }}>// Scale partial discharge to equivalent full discharge</div>
              </div>
            </CalculationStep>

            <CalculationStep stepNumber={4} title="SOH_C Result" delay={0.15}>
              <div style={{ fontFamily: 'JetBrains Mono', fontSize: 12, lineHeight: 1.8 }}>
                <div>
                  <span style={{ color: 'var(--math-variable)' }}>SOH_C</span>
                  <span style={{ color: 'var(--math-operator)' }}> = </span>
                  <span style={{ color: '#8899BB' }}>{cFullAh.toFixed(2)} / {calcInputs.nominalCapAh}</span>
                  <span style={{ color: 'var(--math-operator)' }}> × </span>
                  <span style={{ color: 'var(--math-constant)' }}>100</span>
                  <span style={{ color: 'var(--math-operator)' }}> = </span>
                  <span style={{ color, fontWeight: 700 }}>{sohC.toFixed(1)}%</span>
                </div>
              </div>
            </CalculationStep>

            <CalculationStep stepNumber={5} title="Capacity Loss" delay={0.2}>
              <div style={{ fontFamily: 'JetBrains Mono', fontSize: 12, lineHeight: 1.8 }}>
                <div>
                  <span style={{ color: 'var(--text-muted)' }}>Lost: </span>
                  <span style={{ color: '#FF6B6B' }}>
                    {capacityLostAh > 0 ? capacityLostAh.toFixed(2) : '0.00'} Ah
                  </span>
                  <span style={{ color: 'var(--text-muted)' }}> ({capacityLostPct.toFixed(1)}%)</span>
                </div>
                <div>
                  <span style={{ color: color, fontWeight: 600 }}>{interpretation}</span>
                </div>
              </div>
            </CalculationStep>

            <CalculationStep stepNumber={6} title="Cross-check vs SOH_R" delay={0.25}>
              <div style={{ fontFamily: 'JetBrains Mono', fontSize: 11, lineHeight: 1.8 }}>
                <div>
                  <span style={{ color: 'var(--text-muted)' }}>SOH_C (capacity): </span>
                  <span style={{ color }}>{sohC.toFixed(1)}%</span>
                </div>
                <div>
                  <span style={{ color: 'var(--text-muted)' }}>SOH_R proxy (soh input): </span>
                  <span style={{ color: '#38BDF8' }}>{sohRProxy}%</span>
                </div>
                <div>
                  <span style={{ color: 'var(--text-muted)' }}>Mismatch: </span>
                  <span style={{ color: mismatch > 10 ? '#FF3B3B' : mismatch > 5 ? '#FFB800' : '#00FF88' }}>
                    {mismatch.toFixed(1)}%
                  </span>
                </div>
                {mismatch > 10 && (
                  <div style={{ color: '#FF3B3B', fontSize: 10, marginTop: 4 }}>
                    ⚠ Large mismatch — different degradation modes
                  </div>
                )}
              </div>
            </CalculationStep>
          </CalculationWalkthrough>
        </div>
      </div>

      <ResultDisplay
        label="SOH via Capacity Measurement"
        value={sohC}
        unit="%"
        color={color}
        secondaryMetrics={[
          { label: 'C_full', value: `${cFullAh.toFixed(2)} Ah`, color: '#38BDF8' },
          { label: 'Capacity lost', value: `${capacityLostAh.toFixed(2)} Ah`, color: '#FF6B6B' },
          { label: 'ΔSOC used', value: `${deltaSoc}%`, color: '#9B59B6' },
          { label: 'Status', value: interpretation.split(' — ')[0], color },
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
          Capacity Fade vs Cycle Count
        </div>
        <ResponsiveContainer width="100%" height={200}>
          <LineChart data={FADE_DATA} margin={{ top: 4, right: 8, bottom: 4, left: 0 }}>
            <XAxis dataKey="cycles" tick={{ fontFamily: 'JetBrains Mono', fontSize: 9, fill: '#738CA6' }} stroke="#1E3A5F" />
            <YAxis domain={[50, 102]} tickFormatter={(v) => `${v}%`} tick={{ fontFamily: 'JetBrains Mono', fontSize: 9, fill: '#738CA6' }} stroke="#1E3A5F" width={36} />
            <Tooltip
              contentStyle={{ background: '#0C1120', border: '1px solid #1E3A5F', fontFamily: 'JetBrains Mono', fontSize: 10 }}
              formatter={(v, name) => [`${Number(v).toFixed(1)}%`, String(name)]}
            />
            <Legend wrapperStyle={{ fontFamily: 'JetBrains Mono', fontSize: 9 }} />
            <ReferenceLine y={80} stroke="#FFB800" strokeDasharray="4 2"
              label={{ value: '80% EOW', fill: '#FFB800', fontSize: 8, fontFamily: 'JetBrains Mono', position: 'right' }} />
            <ReferenceLine x={calcInputs.cycleCount} stroke={color} strokeDasharray="4 2"
              label={{ value: `${calcInputs.cycleCount} cyc`, fill: color, fontSize: 8, fontFamily: 'JetBrains Mono', position: 'top' }} />
            <ReferenceLine y={sohC} stroke={color} strokeDasharray="2 2" />
            <Line dataKey="gentle" stroke="#00FF88" dot={false} strokeWidth={1.5} name="gentle cycling" />
            <Line dataKey="typical" stroke="#38BDF8" dot={false} strokeWidth={2} name="typical" />
            <Line dataKey="aggressive" stroke="#FF3B3B" dot={false} strokeWidth={1.5} name="aggressive" />
          </LineChart>
        </ResponsiveContainer>
      </div>

      <WhyItMattersCallout title="Capacity testing is the gold standard">
        {`• SOH_C is the most accurate method — it directly measures usable capacity\n• Requires a full cycle (full charge then full discharge) — takes hours\n• Must correct for partial cycles using the normalization formula above\n• SOH_C vs SOH_R mismatch signals: ${mismatch > 10 ? 'different degradation mechanisms (lithium plating vs SEI growth)' : 'consistent degradation — good sign'}\n\nEV manufacturers use this method for warranty claims and resale value assessments.`}
      </WhyItMattersCallout>

      <CalcCourseCta
        topics={['Capacity fade mechanisms', 'Knee-point detection', 'SOH_C vs SOH_R comparison', 'Warranty criteria']}
        moduleNumber={6}
        calculatorName="SOH via Capacity Measurement"
      />
    </div>
  );
};
