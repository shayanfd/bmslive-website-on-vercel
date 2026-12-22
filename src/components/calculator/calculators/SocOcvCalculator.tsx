import React from 'react';
import {
  LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, ReferenceLine, Legend,
} from 'recharts';
import { useBmsStore } from '../../../store/useBmsStore';
import { calcSocOcv } from '../../../utils/bmsCalculations';
import { OCV_SOC_NMC, OCV_SOC_LFP, OCV_SOC_NCA } from '../../../data/ocvSocCurves';
import { InputsSidebar } from '../InputsSidebar';
import { CalculationWalkthrough } from '../CalculationWalkthrough';
import { CalculationStep } from '../CalculationStep';
import { ResultDisplay } from '../ResultDisplay';
import { WhyItMattersCallout } from '../WhyItMattersCallout';
import { CalcCourseCta } from '../CalcCourseCta';
import type { InputDef } from '../InputsSidebar';

const INPUTS: InputDef[] = [
  { label: 'Measured Voltage', key: 'measuredVoltage', type: 'slider', min: 2.5, max: 4.25, step: 0.01, unit: 'V', tooltip: 'Open-circuit voltage measured at cell terminals' },
  { label: 'Chemistry', key: 'chemistry', type: 'dropdown', options: [{ value: 'NMC', label: 'NMC (Lithium NMC)' }, { value: 'LFP', label: 'LFP (LiFePO4)' }, { value: 'NCA', label: 'NCA (Tesla-style)' }] },
  { label: 'Rest Time', key: 'restTimeMin', type: 'slider', min: 0, max: 120, step: 5, unit: 'min', tooltip: 'How long the cell has been at rest (no current)' },
  { label: 'Cell Temperature', key: 'cellTemp', type: 'slider', min: -20, max: 50, step: 1, unit: '°C', tooltip: 'Cell temperature affects OCV reading' },
];

// Build chart data with all 3 chemistry curves
function buildChartData() {
  const socs = Array.from({ length: 21 }, (_, i) => i * 5);
  return socs.map(soc => ({
    soc,
    NMC: (() => {
      const t = OCV_SOC_NMC;
      if (soc <= t[0][1]) return t[0][0];
      if (soc >= t[t.length - 1][1]) return t[t.length - 1][0];
      for (let i = 0; i < t.length - 1; i++) {
        if (soc >= t[i][1] && soc <= t[i + 1][1]) {
          const frac = (soc - t[i][1]) / (t[i + 1][1] - t[i][1]);
          return t[i][0] + frac * (t[i + 1][0] - t[i][0]);
        }
      }
      return t[t.length - 1][0];
    })(),
    LFP: (() => {
      const t = OCV_SOC_LFP;
      if (soc <= t[0][1]) return t[0][0];
      if (soc >= t[t.length - 1][1]) return t[t.length - 1][0];
      for (let i = 0; i < t.length - 1; i++) {
        if (soc >= t[i][1] && soc <= t[i + 1][1]) {
          const frac = (soc - t[i][1]) / (t[i + 1][1] - t[i][1]);
          return t[i][0] + frac * (t[i + 1][0] - t[i][0]);
        }
      }
      return t[t.length - 1][0];
    })(),
    NCA: (() => {
      const t = OCV_SOC_NCA;
      if (soc <= t[0][1]) return t[0][0];
      if (soc >= t[t.length - 1][1]) return t[t.length - 1][0];
      for (let i = 0; i < t.length - 1; i++) {
        if (soc >= t[i][1] && soc <= t[i + 1][1]) {
          const frac = (soc - t[i][1]) / (t[i + 1][1] - t[i][1]);
          return t[i][0] + frac * (t[i + 1][0] - t[i][0]);
        }
      }
      return t[t.length - 1][0];
    })(),
  }));
}

const CHART_DATA = buildChartData();

const MV = ({ v, color }: { v: string | number; color: string }) => (
  <span style={{ fontFamily: 'JetBrains Mono', fontSize: 12, color }}>{v}</span>
);

export const SocOcvCalculator: React.FC = () => {
  const calcInputs = useBmsStore(s => s.calcInputs);
  const result = calcSocOcv(calcInputs);

  const { deltaVTempMv, vOcvCorrected, vLow, socLow, vHigh, socHigh, fraction, socFinal, confidence, isLfpFlatZone, restTimeValid, isFlatZone } = result;
  const chemistry = calcInputs.chemistry;

  return (
    <div>
      {/* Two-column top */}
      <div className="calc-columns">
        <InputsSidebar inputs={INPUTS} />

        {/* Walkthrough */}
        <div style={{ flex: 1, minWidth: 0 }}>
          <CalculationWalkthrough title="OCV → SOC Walkthrough">
            <CalculationStep stepNumber={1} title="Equation" delay={0}>
              <div style={{ fontFamily: 'JetBrains Mono', fontSize: 12, lineHeight: 1.7 }}>
                <span style={{ color: 'var(--math-variable)' }}>SOC</span>
                <span style={{ color: 'var(--math-operator)' }}> = </span>
                <span style={{ color: 'var(--math-constant)' }}>f</span>
                <span style={{ color: '#8899BB' }}>_chemistry(</span>
                <span style={{ color: 'var(--math-variable)' }}>V_OCV</span>
                <span style={{ color: '#8899BB' }}>, </span>
                <span style={{ color: 'var(--math-variable)' }}>T</span>
                <span style={{ color: '#8899BB' }}>)</span>
                <br />
                <span style={{ color: 'var(--math-comment)', fontSize: 10 }}>// Lookup V_OCV in chemistry table, interpolate SOC%</span>
              </div>
            </CalculationStep>

            <CalculationStep stepNumber={2} title="Input Validation" delay={0.05}>
              <div style={{ fontFamily: 'JetBrains Mono', fontSize: 11, lineHeight: 1.8 }}>
                <div>
                  <span style={{ color: restTimeValid ? '#00FF88' : '#FFB800' }}>
                    {restTimeValid ? '✓' : '⚠'}
                  </span>
                  {' '}
                  <span style={{ color: '#8899BB' }}>Rest time: </span>
                  <span style={{ color: restTimeValid ? '#00FF88' : '#FFB800' }}>{calcInputs.restTimeMin} min</span>
                  <span style={{ color: 'var(--text-muted)' }}> (min 30 min required)</span>
                </div>
                <div>
                  <span style={{ color: isFlatZone ? '#FFB800' : '#00FF88' }}>
                    {isFlatZone ? '⚠' : '✓'}
                  </span>
                  {' '}
                  <span style={{ color: '#8899BB' }}>Voltage zone: </span>
                  <span style={{ color: isFlatZone ? '#FFB800' : '#00FF88' }}>
                    {isFlatZone ? 'FLAT ZONE — low confidence' : 'Good slope zone'}
                  </span>
                </div>
              </div>
            </CalculationStep>

            <CalculationStep stepNumber={3} title="Temperature Correction" delay={0.1}>
              <div style={{ fontFamily: 'JetBrains Mono', fontSize: 12, lineHeight: 1.8 }}>
                <div>
                  <span style={{ color: 'var(--math-variable)' }}>ΔV_temp</span>
                  <span style={{ color: 'var(--math-operator)' }}> = </span>
                  <MV v={deltaVTempMv.toFixed(1)} color="var(--math-constant)" />
                  <span style={{ color: '#8899BB' }}> mV (at {calcInputs.cellTemp}°C)</span>
                </div>
                <div>
                  <span style={{ color: 'var(--math-variable)' }}>V_corrected</span>
                  <span style={{ color: 'var(--math-operator)' }}> = </span>
                  <MV v={calcInputs.measuredVoltage.toFixed(3)} color="var(--math-constant)" />
                  <span style={{ color: 'var(--math-operator)' }}> + </span>
                  <MV v={(deltaVTempMv / 1000).toFixed(4)} color="var(--math-constant)" />
                  <span style={{ color: 'var(--math-operator)' }}> = </span>
                  <span style={{ color: 'var(--math-variable)' }}>{vOcvCorrected.toFixed(4)} V</span>
                </div>
              </div>
            </CalculationStep>

            <CalculationStep stepNumber={4} title="OCV Table Lookup" delay={0.15}>
              <div style={{ fontFamily: 'JetBrains Mono', fontSize: 12, lineHeight: 1.8 }}>
                <div>
                  <span style={{ color: 'var(--text-muted)' }}>Table: </span>
                  <span style={{ color: 'var(--math-constant)' }}>{chemistry}</span>
                </div>
                <div>
                  <span style={{ color: 'var(--text-muted)' }}>Bracket: </span>
                  <span style={{ color: '#38BDF8' }}>{vLow.toFixed(3)}V → {socLow}%</span>
                  <span style={{ color: 'var(--text-muted)' }}> to </span>
                  <span style={{ color: '#38BDF8' }}>{vHigh.toFixed(3)}V → {socHigh}%</span>
                </div>
                <div>
                  <span style={{ color: 'var(--math-variable)' }}>t</span>
                  <span style={{ color: 'var(--math-operator)' }}> = </span>
                  <span style={{ color: '#8899BB' }}>({vOcvCorrected.toFixed(3)} - {vLow.toFixed(3)}) / ({vHigh.toFixed(3)} - {vLow.toFixed(3)})</span>
                  <span style={{ color: 'var(--math-operator)' }}> = </span>
                  <span style={{ color: 'var(--math-variable)' }}>{fraction.toFixed(3)}</span>
                </div>
                <div>
                  <span style={{ color: 'var(--math-variable)' }}>SOC</span>
                  <span style={{ color: 'var(--math-operator)' }}> = </span>
                  <span style={{ color: '#8899BB' }}>{socLow} + {fraction.toFixed(3)} × ({socHigh} - {socLow})</span>
                  <span style={{ color: 'var(--math-operator)' }}> = </span>
                  <span style={{ color: '#00FF88', fontWeight: 700 }}>{socFinal.toFixed(1)}%</span>
                </div>
              </div>
            </CalculationStep>

            <CalculationStep stepNumber={5} title="Confidence Score" delay={0.2}>
              <div style={{ fontFamily: 'JetBrains Mono', fontSize: 11, lineHeight: 1.8 }}>
                <div>
                  <span style={{ color: 'var(--text-muted)' }}>Rest time: </span>
                  <span style={{ color: restTimeValid ? '#00FF88' : '#FFB800' }}>{calcInputs.restTimeMin >= 60 ? '40' : calcInputs.restTimeMin >= 30 ? '30' : '15'}/40 pts</span>
                </div>
                <div>
                  <span style={{ color: 'var(--text-muted)' }}>Temperature: </span>
                  <span style={{ color: '#38BDF8' }}>{Math.abs(calcInputs.cellTemp - 25) < 5 ? '30' : Math.abs(calcInputs.cellTemp - 25) < 15 ? '20' : '10'}/30 pts</span>
                </div>
                <div>
                  <span style={{ color: 'var(--text-muted)' }}>Voltage zone: </span>
                  <span style={{ color: isFlatZone ? '#FFB800' : '#00FF88' }}>{isFlatZone ? '10' : '30'}/30 pts</span>
                </div>
                <div style={{ borderTop: '1px solid #1A2740', marginTop: 6, paddingTop: 6 }}>
                  <span style={{ color: 'var(--text-muted)' }}>Overall: </span>
                  <span style={{ color: confidence >= 70 ? '#00FF88' : confidence >= 50 ? '#FFB800' : '#FF3B3B', fontWeight: 700 }}>
                    {confidence}% confidence
                  </span>
                  {isLfpFlatZone && (
                    <span style={{ color: '#FF3B3B', marginLeft: 8 }}>⚠ LFP flat zone</span>
                  )}
                </div>
              </div>
            </CalculationStep>
          </CalculationWalkthrough>
        </div>
      </div>

      {/* Result */}
      <ResultDisplay
        label="State of Charge (OCV Method)"
        value={socFinal}
        unit="%"
        color={confidence >= 70 ? '#00FF88' : '#FFB800'}
        secondaryMetrics={[
          { label: 'Corrected V', value: `${vOcvCorrected.toFixed(4)} V`, color: '#38BDF8' },
          { label: 'Chemistry', value: chemistry, color: '#9B59B6' },
          { label: 'Confidence', value: `${confidence}%`, color: confidence >= 70 ? '#00FF88' : '#FFB800' },
          { label: 'Rest Time', value: `${calcInputs.restTimeMin} min`, color: restTimeValid ? '#00FF88' : '#FF3B3B' },
        ]}
      />

      {/* Chart */}
      <div style={{
        background: '#080E1C',
        border: '1px solid #1A2740',
        borderRadius: 8,
        padding: 16,
        marginBottom: 16,
      }}>
        <div style={{ fontFamily: 'DM Sans', fontSize: 10, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: 12 }}>
          OCV-SOC Curves — All 3 Chemistries
        </div>
        <ResponsiveContainer width="100%" height={220}>
          <LineChart data={CHART_DATA} margin={{ top: 4, right: 8, bottom: 4, left: 0 }}>
            <XAxis dataKey="soc" tickFormatter={(v) => `${v}%`} tick={{ fontFamily: 'JetBrains Mono', fontSize: 9, fill: '#738CA6' }} stroke="#1E3A5F" />
            <YAxis domain={[2.4, 4.3]} tickFormatter={(v) => `${v.toFixed(1)}V`} tick={{ fontFamily: 'JetBrains Mono', fontSize: 9, fill: '#738CA6' }} stroke="#1E3A5F" width={44} />
            <Tooltip
              contentStyle={{ background: '#0C1120', border: '1px solid #1E3A5F', fontFamily: 'JetBrains Mono', fontSize: 10 }}
              labelFormatter={(v) => `SOC: ${v}%`}
              formatter={(v, name) => [`${Number(v).toFixed(3)} V`, String(name)]}
            />
            <Legend wrapperStyle={{ fontFamily: 'JetBrains Mono', fontSize: 10 }} />
            <Line dataKey="NMC" stroke={chemistry === 'NMC' ? '#00FF88' : '#00FF8840'} dot={false} strokeWidth={chemistry === 'NMC' ? 2.5 : 1} />
            <Line dataKey="LFP" stroke={chemistry === 'LFP' ? '#38BDF8' : '#38BDF840'} dot={false} strokeWidth={chemistry === 'LFP' ? 2.5 : 1} />
            <Line dataKey="NCA" stroke={chemistry === 'NCA' ? '#FFB800' : '#FFB80040'} dot={false} strokeWidth={chemistry === 'NCA' ? 2.5 : 1} />
            <ReferenceLine
              x={socFinal}
              stroke="#FF3B3B"
              strokeDasharray="4 2"
              label={{ value: `${socFinal.toFixed(0)}%`, fill: '#FF3B3B', fontSize: 9, fontFamily: 'JetBrains Mono', position: 'top' }}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>

      {/* Why It Matters */}
      <WhyItMattersCallout title="Why OCV-based SOC is hard">
        {`• Requires the battery to be at REST (no current for 30+ min)\n• LFP cells have a flat voltage curve — tiny voltage changes represent huge SOC differences\n• Temperature shifts the curve, requiring compensation\n• Cell-to-cell variation means each cell can read differently\n\nThe BMS uses OCV during long parking events to "calibrate" the Coulomb Counting method.`}
      </WhyItMattersCallout>

      {/* CTA */}
      <CalcCourseCta
        topics={['OCV-SOC lookup tables', 'Temperature compensation', 'Chemistry comparison', 'Confidence scoring']}
        moduleNumber={3}
        calculatorName="SOC via Open Circuit Voltage"
      />
    </div>
  );
};
