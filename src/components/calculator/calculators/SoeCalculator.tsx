import React from 'react';
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell, LabelList,
} from 'recharts';
import { useBmsStore } from '../../../store/useBmsStore';
import { calcSoe } from '../../../utils/bmsCalculations';
import { InputsSidebar } from '../InputsSidebar';
import { CalculationWalkthrough } from '../CalculationWalkthrough';
import { CalculationStep } from '../CalculationStep';
import { ResultDisplay } from '../ResultDisplay';
import { WhyItMattersCallout } from '../WhyItMattersCallout';
import { CalcCourseCta } from '../CalcCourseCta';
import type { InputDef } from '../InputsSidebar';

const INPUTS: InputDef[] = [
  { label: 'Current SOC', key: 'currentSoc', type: 'slider', min: 0, max: 100, step: 1, unit: '%' },
  { label: 'Nominal Energy', key: 'nominalEnergyKwh', type: 'slider', min: 20, max: 200, step: 5, unit: 'kWh' },
  { label: 'Pack Voltage Now', key: 'packVoltageNow', type: 'slider', min: 200, max: 900, step: 10, unit: 'V' },
  { label: 'Discharge Current', key: 'dischargeCurrent', type: 'slider', min: 10, max: 500, step: 10, unit: 'A' },
  { label: 'Pack Resistance', key: 'packResistanceMohm', type: 'slider', min: 20, max: 500, step: 10, unit: 'mΩ' },
  { label: 'Pack Temperature', key: 'packTempC', type: 'slider', min: -20, max: 50, step: 1, unit: '°C' },
  { label: 'SOH (for SOE)', key: 'soh', type: 'slider', min: 50, max: 100, step: 1, unit: '%' },
];

export const SoeCalculator: React.FC = () => {
  const calcInputs = useBmsStore(s => s.calcInputs);
  const result = calcSoe(calcInputs);

  const {
    cActualAh, vAvg, etaThermal, pLossW, pTotalW, etaLoad,
    soeKwh, naiveKwh, rangeMiles, rangeKm,
    sohReductionKwh, tempReductionKwh, loadReductionKwh,
  } = result;

  // Waterfall chart data
  const nominalAtSoc = naiveKwh;
  const afterSoh = nominalAtSoc - sohReductionKwh;
  const afterTemp = afterSoh - tempReductionKwh;
  const afterLoad = afterTemp - loadReductionKwh;

  const waterfallData = [
    { name: 'Nominal×SOC', value: nominalAtSoc, color: '#38BDF8' },
    { name: 'After SOH', value: afterSoh, color: '#9B59B6' },
    { name: 'After Temp', value: afterTemp, color: '#FFB800' },
    { name: 'SOE (usable)', value: afterLoad, color: '#00FF88' },
  ];

  return (
    <div>
      <div className="calc-columns">
        <InputsSidebar inputs={INPUTS} />

        <div style={{ flex: 1, minWidth: 0 }}>
          <CalculationWalkthrough title="SOE Walkthrough">
            <CalculationStep stepNumber={1} title="Equation" delay={0}>
              <div style={{ fontFamily: 'JetBrains Mono', fontSize: 12, lineHeight: 1.7 }}>
                <div>
                  <span style={{ color: 'var(--math-variable)' }}>SOE</span>
                  <span style={{ color: 'var(--math-operator)' }}> = </span>
                  <span style={{ color: '#8899BB' }}>SOC × C_actual × V_avg × η_thermal × η_load</span>
                </div>
                <div style={{ color: 'var(--math-comment)', fontSize: 10, marginTop: 4 }}>// True usable energy accounting for all efficiency losses</div>
              </div>
            </CalculationStep>

            <CalculationStep stepNumber={2} title="Effective Capacity" delay={0.05}>
              <div style={{ fontFamily: 'JetBrains Mono', fontSize: 12, lineHeight: 1.8 }}>
                <div>
                  <span style={{ color: 'var(--math-variable)' }}>C_actual</span>
                  <span style={{ color: 'var(--math-operator)' }}> = </span>
                  <span style={{ color: '#8899BB' }}>{calcInputs.nominalEnergyKwh} kWh × 1000 / {calcInputs.packVoltageNow}V × ({calcInputs.soh}% SOH)</span>
                  <span style={{ color: 'var(--math-operator)' }}> = </span>
                  <span style={{ color: 'var(--math-variable)' }}>{cActualAh.toFixed(2)} Ah</span>
                </div>
              </div>
            </CalculationStep>

            <CalculationStep stepNumber={3} title="Average Voltage" delay={0.1}>
              <div style={{ fontFamily: 'JetBrains Mono', fontSize: 12, lineHeight: 1.8 }}>
                <div>
                  <span style={{ color: 'var(--text-muted)' }}>V_min ≈ V_now × 0.8 = </span>
                  <span style={{ color: 'var(--math-constant)' }}>{(calcInputs.packVoltageNow * 0.8).toFixed(0)} V</span>
                </div>
                <div>
                  <span style={{ color: 'var(--math-variable)' }}>V_avg</span>
                  <span style={{ color: 'var(--math-operator)' }}> = </span>
                  <span style={{ color: '#8899BB' }}>({calcInputs.packVoltageNow} + {(calcInputs.packVoltageNow * 0.8).toFixed(0)}) / 2</span>
                  <span style={{ color: 'var(--math-operator)' }}> = </span>
                  <span style={{ color: 'var(--math-variable)' }}>{vAvg.toFixed(1)} V</span>
                </div>
              </div>
            </CalculationStep>

            <CalculationStep stepNumber={4} title="Thermal Efficiency" delay={0.15}>
              <div style={{ fontFamily: 'JetBrains Mono', fontSize: 12, lineHeight: 1.8 }}>
                <div>
                  <span style={{ color: 'var(--text-muted)' }}>Lookup: T = {calcInputs.packTempC}°C</span>
                </div>
                <div>
                  <span style={{ color: 'var(--math-variable)' }}>η_thermal</span>
                  <span style={{ color: 'var(--math-operator)' }}> = </span>
                  <span style={{ color: etaThermal < 0.8 ? '#FF3B3B' : etaThermal < 0.95 ? '#FFB800' : '#00FF88', fontWeight: 600 }}>
                    {(etaThermal * 100).toFixed(1)}%
                  </span>
                  {calcInputs.packTempC < 10 && (
                    <span style={{ color: '#FF3B3B', marginLeft: 8, fontSize: 10 }}>⚠ Cold battery</span>
                  )}
                </div>
              </div>
            </CalculationStep>

            <CalculationStep stepNumber={5} title="Load Efficiency" delay={0.2}>
              <div style={{ fontFamily: 'JetBrains Mono', fontSize: 12, lineHeight: 1.8 }}>
                <div>
                  <span style={{ color: 'var(--math-variable)' }}>P_loss</span>
                  <span style={{ color: 'var(--math-operator)' }}> = </span>
                  <span style={{ color: '#8899BB' }}>{calcInputs.dischargeCurrent}² × {(calcInputs.packResistanceMohm / 1000).toFixed(3)} Ω</span>
                  <span style={{ color: 'var(--math-operator)' }}> = </span>
                  <span style={{ color: 'var(--math-variable)' }}>{pLossW.toFixed(0)} W</span>
                </div>
                <div>
                  <span style={{ color: 'var(--math-variable)' }}>P_total</span>
                  <span style={{ color: 'var(--math-operator)' }}> = </span>
                  <span style={{ color: '#8899BB' }}>{calcInputs.dischargeCurrent}A × {calcInputs.packVoltageNow}V</span>
                  <span style={{ color: 'var(--math-operator)' }}> = </span>
                  <span style={{ color: 'var(--math-variable)' }}>{(pTotalW / 1000).toFixed(1)} kW</span>
                </div>
                <div>
                  <span style={{ color: 'var(--math-variable)' }}>η_load</span>
                  <span style={{ color: 'var(--math-operator)' }}> = </span>
                  <span style={{ color: '#8899BB' }}>({(pTotalW / 1000).toFixed(1)} - {(pLossW / 1000).toFixed(2)}) / {(pTotalW / 1000).toFixed(1)}</span>
                  <span style={{ color: 'var(--math-operator)' }}> = </span>
                  <span style={{ color: '#38BDF8', fontWeight: 600 }}>{(etaLoad * 100).toFixed(1)}%</span>
                </div>
              </div>
            </CalculationStep>

            <CalculationStep stepNumber={6} title="Final SOE" delay={0.25}>
              <div style={{ fontFamily: 'JetBrains Mono', fontSize: 12, lineHeight: 1.8 }}>
                <div>
                  <span style={{ color: 'var(--math-variable)' }}>SOE</span>
                  <span style={{ color: 'var(--math-operator)' }}> = </span>
                  <span style={{ color: '#8899BB' }}>
                    {calcInputs.currentSoc / 100} × {cActualAh.toFixed(1)} × {vAvg.toFixed(0)} × {etaThermal.toFixed(3)} × {etaLoad.toFixed(3)}
                  </span>
                  <span style={{ color: 'var(--math-operator)' }}> = </span>
                  <span style={{ color: '#00FF88', fontWeight: 700 }}>{soeKwh.toFixed(2)} kWh</span>
                </div>
              </div>
            </CalculationStep>

            <CalculationStep stepNumber={7} title="SOC vs SOE Comparison" delay={0.3}>
              <div style={{ fontFamily: 'JetBrains Mono', fontSize: 11, lineHeight: 1.8 }}>
                <div>
                  <span style={{ color: 'var(--text-muted)' }}>Naive (SOC only): </span>
                  <span style={{ color: '#FFB800' }}>{naiveKwh.toFixed(2)} kWh</span>
                </div>
                <div>
                  <span style={{ color: 'var(--text-muted)' }}>SOH loss: </span>
                  <span style={{ color: '#9B59B6' }}>-{sohReductionKwh.toFixed(2)} kWh</span>
                </div>
                <div>
                  <span style={{ color: 'var(--text-muted)' }}>Temp loss: </span>
                  <span style={{ color: '#FFB800' }}>-{tempReductionKwh.toFixed(2)} kWh</span>
                </div>
                <div>
                  <span style={{ color: 'var(--text-muted)' }}>Load loss: </span>
                  <span style={{ color: '#FF6B6B' }}>-{loadReductionKwh.toFixed(2)} kWh</span>
                </div>
                <div style={{ borderTop: '1px solid #1A2740', marginTop: 4, paddingTop: 4 }}>
                  <span style={{ color: 'var(--text-muted)' }}>True SOE: </span>
                  <span style={{ color: '#00FF88', fontWeight: 700 }}>{soeKwh.toFixed(2)} kWh</span>
                  <span style={{ color: 'var(--text-muted)' }}> ({(soeKwh / calcInputs.nominalEnergyKwh * 100).toFixed(1)}% of nominal)</span>
                </div>
              </div>
            </CalculationStep>
          </CalculationWalkthrough>
        </div>
      </div>

      <ResultDisplay
        label="State of Energy (usable)"
        value={soeKwh}
        unit="kWh"
        color="#00FF88"
        secondaryMetrics={[
          { label: 'Range (est)', value: `${rangeMiles.toFixed(0)} mi / ${rangeKm.toFixed(0)} km`, color: '#38BDF8' },
          { label: 'Naive (SOC)', value: `${naiveKwh.toFixed(2)} kWh`, color: '#FFB800' },
          { label: 'η thermal', value: `${(etaThermal * 100).toFixed(1)}%`, color: etaThermal < 0.85 ? '#FF3B3B' : '#00FF88' },
          { label: 'η load', value: `${(etaLoad * 100).toFixed(1)}%`, color: '#38BDF8' },
        ]}
      />

      {/* Waterfall bar chart */}
      <div style={{
        background: '#080E1C',
        border: '1px solid #1A2740',
        borderRadius: 8,
        padding: 16,
        marginBottom: 16,
      }}>
        <div style={{ fontFamily: 'DM Sans', fontSize: 10, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: 12 }}>
          Energy Deduction Waterfall
        </div>
        <ResponsiveContainer width="100%" height={200}>
          <BarChart data={waterfallData} layout="vertical" margin={{ top: 4, right: 40, bottom: 4, left: 80 }}>
            <XAxis type="number" tickFormatter={(v) => `${v.toFixed(0)} kWh`} tick={{ fontFamily: 'JetBrains Mono', fontSize: 9, fill: '#738CA6' }} stroke="#1E3A5F" />
            <YAxis type="category" dataKey="name" tick={{ fontFamily: 'JetBrains Mono', fontSize: 9, fill: '#8899BB' }} stroke="#1E3A5F" width={80} />
            <Tooltip
              contentStyle={{ background: '#0C1120', border: '1px solid #1E3A5F', fontFamily: 'JetBrains Mono', fontSize: 10 }}
              formatter={(v) => [`${Number(v).toFixed(2)} kWh`]}
            />
            <Bar dataKey="value" radius={[0, 4, 4, 0]}>
              {waterfallData.map((entry, index) => (
                <Cell key={index} fill={entry.color} />
              ))}
              <LabelList dataKey="value" position="right" formatter={(v: unknown) => `${Number(v).toFixed(2)}`}
                style={{ fontFamily: 'JetBrains Mono', fontSize: 9, fill: '#8899BB' }} />
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      <WhyItMattersCallout title="SOC vs SOE: why they differ">
        {`• SOC tells you % of charge remaining — but not how much energy you can extract\n• SOE accounts for: degradation (${(100 - calcInputs.soh).toFixed(0)}% SOH loss), temperature (${((1 - etaThermal) * 100).toFixed(1)}% thermal loss), and resistive losses\n• At ${calcInputs.packTempC}°C: thermal efficiency = ${(etaThermal * 100).toFixed(1)}% — ${calcInputs.packTempC < 0 ? 'freezing temperatures severely cut usable range' : calcInputs.packTempC > 35 ? 'high temp has minimal effect on energy' : 'near-optimal temperature'}\n\nRange anxiety often stems from drivers trusting SOC%, not understanding true SOE.`}
      </WhyItMattersCallout>

      <CalcCourseCta
        topics={['SOC vs SOE differences', 'Thermal efficiency modeling', 'Range prediction algorithms', 'Resistive loss budgeting']}
        moduleNumber={7}
        calculatorName="State of Energy (SOE)"
      />
    </div>
  );
};
