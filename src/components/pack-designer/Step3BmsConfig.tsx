import React, { useState } from 'react';
import { useShallow } from 'zustand/react/shallow';
import { useBmsStore } from '../../store/useBmsStore';
import { CELL_LIBRARY } from '../../data/cellLibrary';

type BmsConfig = {
  overVoltageCutoff: number;
  underVoltageCutoff: number;
  packOverVoltageCutoff: number;
  packUnderVoltageCutoff: number;
  imbalanceWarningMv: number;
  imbalanceFaultMv: number;
  maxContinuousDischargeA: number;
  maxPulseDischargeA: number;
  maxContinuousChargeA: number;
  maxFastChargeA: number;
  overcurrentTripA: number;
  minChargeTempC: number;
  maxChargeTempC: number;
  minDischargeTempC: number;
  maxDischargeTempC: number;
  thermalDeratingStartC: number;
  emergencyShutdownTempC: number;
  balancingMethod: 'passive' | 'active';
  balancingStartMv: number;
  balancingCurrentA: number;
  socMethod: 'coulomb_only' | 'ocv_only' | 'coulomb_ocv_blend' | 'kalman';
  kalmanGain: number;
  bmsConfigUserModified: boolean;
};
type ConfigKey = keyof BmsConfig;

interface FieldDef {
  key: ConfigKey;
  label: string;
  unit: string;
  min: number;
  max: number;
  step: number;
  tooltip: string;
}

const SECTIONS: { title: string; icon: string; fields: FieldDef[] }[] = [
  {
    title: 'Voltage Protection',
    icon: '⚡',
    fields: [
      { key: 'overVoltageCutoff', label: 'Cell OVP', unit: 'V', min: 3.5, max: 4.5, step: 0.01, tooltip: 'Cell-level overvoltage cutoff. Triggers disconnect if any cell exceeds this.' },
      { key: 'underVoltageCutoff', label: 'Cell UVP', unit: 'V', min: 1.5, max: 3.5, step: 0.01, tooltip: 'Cell-level undervoltage cutoff. Prevents deep discharge damage.' },
      { key: 'packOverVoltageCutoff', label: 'Pack OVP', unit: 'V', min: 10, max: 9999, step: 0.1, tooltip: 'Pack-level overvoltage cutoff = s × cell OVP.' },
      { key: 'packUnderVoltageCutoff', label: 'Pack UVP', unit: 'V', min: 5, max: 9999, step: 0.1, tooltip: 'Pack-level undervoltage cutoff = s × cell UVP.' },
      { key: 'imbalanceWarningMv', label: 'Imbalance Warning', unit: 'mV', min: 5, max: 200, step: 1, tooltip: 'Cell voltage delta (mV) that triggers a balancing warning.' },
      { key: 'imbalanceFaultMv', label: 'Imbalance Fault', unit: 'mV', min: 20, max: 500, step: 1, tooltip: 'Cell voltage delta (mV) that triggers a fault and disconnects load.' },
    ],
  },
  {
    title: 'Current Protection',
    icon: '⚡',
    fields: [
      { key: 'maxContinuousDischargeA', label: 'Max Discharge (cont.)', unit: 'A', min: 1, max: 99999, step: 1, tooltip: 'Maximum continuous discharge current. Sustained above this triggers thermal derating.' },
      { key: 'maxPulseDischargeA', label: 'Max Discharge (pulse)', unit: 'A', min: 1, max: 99999, step: 1, tooltip: '10-second pulse maximum. Beyond this causes voltage sag and heating.' },
      { key: 'maxContinuousChargeA', label: 'Max Charge (cont.)', unit: 'A', min: 1, max: 99999, step: 1, tooltip: 'Maximum sustained charging current.' },
      { key: 'maxFastChargeA', label: 'Max Fast Charge', unit: 'A', min: 1, max: 99999, step: 1, tooltip: 'Peak fast-charge current (DC fast / CCS). Limited by cell spec.' },
      { key: 'overcurrentTripA', label: 'Overcurrent Trip', unit: 'A', min: 1, max: 99999, step: 1, tooltip: 'Hardware trip threshold — triggers immediate disconnect (no ramp). Typically 2× pulse max.' },
    ],
  },
  {
    title: 'Temperature Protection',
    icon: '🌡',
    fields: [
      { key: 'minChargeTempC', label: 'Min Charge Temp', unit: '°C', min: -40, max: 25, step: 1, tooltip: 'Below this, charging is inhibited. Li plating risk below 0°C.' },
      { key: 'maxChargeTempC', label: 'Max Charge Temp', unit: '°C', min: 30, max: 80, step: 1, tooltip: 'Above this, charging stops to prevent thermal runaway.' },
      { key: 'minDischargeTempC', label: 'Min Discharge Temp', unit: '°C', min: -60, max: 10, step: 1, tooltip: 'Below this, discharge is cut. Electrolyte freezes and IR spikes.' },
      { key: 'maxDischargeTempC', label: 'Max Discharge Temp', unit: '°C', min: 40, max: 100, step: 1, tooltip: 'Above this, discharge is limited or cut.' },
      { key: 'thermalDeratingStartC', label: 'Derating Start Temp', unit: '°C', min: 30, max: 70, step: 1, tooltip: 'Temperature at which the BMS begins reducing power output linearly.' },
      { key: 'emergencyShutdownTempC', label: 'Emergency Shutdown', unit: '°C', min: 50, max: 120, step: 1, tooltip: 'Immediate full disconnect. Only crossed in runaway or extreme conditions.' },
    ],
  },
  {
    title: 'Balancing',
    icon: '⚖️',
    fields: [
      { key: 'balancingStartMv', label: 'Balance Start Delta', unit: 'mV', min: 5, max: 100, step: 1, tooltip: 'Cell voltage delta that triggers passive balancing.' },
      { key: 'balancingCurrentA', label: 'Balancing Current', unit: 'A', min: 0.05, max: 5, step: 0.05, tooltip: 'Passive balancing bleeds excess charge at this current through a resistor.' },
    ],
  },
  {
    title: 'SOC Calculation',
    icon: '📊',
    fields: [
      { key: 'kalmanGain', label: 'Kalman Gain', unit: '', min: 0.001, max: 0.5, step: 0.001, tooltip: 'Kalman filter gain for SOC estimation. Higher = trusts sensor more, lower = trusts model more.' },
    ],
  },
];

export const Step3BmsConfig: React.FC = () => {
  const { packDesigner, pdSetBmsConfig, pdResetBmsConfig, pdSetStep } = useBmsStore(useShallow(s => ({
    packDesigner: s.packDesigner,
    pdSetBmsConfig: s.pdSetBmsConfig,
    pdResetBmsConfig: s.pdResetBmsConfig,
    pdSetStep: s.pdSetStep,
  })));
  const { bmsConfig: bmsConfigRaw, selectedCellId } = packDesigner;
  const bmsConfig = bmsConfigRaw as BmsConfig;
  const cell = CELL_LIBRARY.find(c => c.id === selectedCellId);

  const [collapsed, setCollapsed] = useState<Record<string, boolean>>({});

  if (!cell) return <div style={{ color: 'var(--text-muted)', padding: 16 }}>Select a cell first.</div>;

  const toggleSection = (title: string) => setCollapsed(prev => ({ ...prev, [title]: !prev[title] }));

  // Voltage bar visualization
  const voltMin = cell.minVoltage;
  const voltMax = cell.maxVoltage;
  const voltRange = voltMax - voltMin;
  const ovp = bmsConfig.overVoltageCutoff;
  const uvp = bmsConfig.underVoltageCutoff;

  const pct = (v: number) => Math.max(0, Math.min(100, (v - voltMin) / voltRange * 100));

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div className="stack-on-phone" style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 2fr) minmax(0, 3fr)', gap: 16 }}>

        {/* Left: Config form */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div style={{ fontFamily: 'DM Sans', fontSize: 12, color: 'var(--text-muted)' }}>
              {bmsConfig.bmsConfigUserModified && (
                <span style={{
                  padding: '2px 8px',
                  background: 'rgba(255,184,0,0.1)',
                  border: '1px solid rgba(255,184,0,0.3)',
                  borderRadius: 4,
                  fontSize: 10,
                  color: '#FFB800',
                }}>
                  ⚙ Customized
                </span>
              )}
            </div>
            <button
              onClick={pdResetBmsConfig}
              style={{
                padding: '4px 10px',
                background: 'transparent',
                border: '1px solid var(--border-dim)',
                borderRadius: 6,
                color: 'var(--text-muted)',
                fontFamily: 'DM Sans',
                fontSize: 10,
                cursor: 'pointer',
              }}
            >
              Reset to Defaults
            </button>
          </div>

          {/* SOC method selector */}
          <div style={{ padding: '10px 12px', background: 'var(--bg-card)', border: '1px solid var(--border-dim)', borderRadius: 8 }}>
            <div style={{ fontFamily: 'DM Sans', fontSize: 10, color: 'var(--text-muted)', marginBottom: 6 }}>SOC Estimation Method</div>
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
              {(['coulomb_only', 'ocv_only', 'coulomb_ocv_blend', 'kalman'] as const).map(method => (
                <button
                  key={method}
                  onClick={() => pdSetBmsConfig({ socMethod: method })}
                  style={{
                    padding: '3px 8px',
                    borderRadius: 4,
                    border: `1px solid ${bmsConfig.socMethod === method ? 'rgba(0,255,136,0.4)' : 'var(--border-dim)'}`,
                    background: bmsConfig.socMethod === method ? 'rgba(0,255,136,0.1)' : 'transparent',
                    color: bmsConfig.socMethod === method ? '#00FF88' : 'var(--text-muted)',
                    fontFamily: 'JetBrains Mono',
                    fontSize: 9,
                    cursor: 'pointer',
                  }}
                >
                  {method}
                </button>
              ))}
            </div>
          </div>

          {/* Balancing method */}
          <div style={{ padding: '10px 12px', background: 'var(--bg-card)', border: '1px solid var(--border-dim)', borderRadius: 8 }}>
            <div style={{ fontFamily: 'DM Sans', fontSize: 10, color: 'var(--text-muted)', marginBottom: 6 }}>Balancing Method</div>
            <div style={{ display: 'flex', gap: 6 }}>
              {(['passive', 'active'] as const).map(method => (
                <button
                  key={method}
                  onClick={() => pdSetBmsConfig({ balancingMethod: method })}
                  style={{
                    padding: '3px 10px',
                    borderRadius: 4,
                    border: `1px solid ${bmsConfig.balancingMethod === method ? 'rgba(0,255,136,0.4)' : 'var(--border-dim)'}`,
                    background: bmsConfig.balancingMethod === method ? 'rgba(0,255,136,0.1)' : 'transparent',
                    color: bmsConfig.balancingMethod === method ? '#00FF88' : 'var(--text-muted)',
                    fontFamily: 'DM Sans',
                    fontSize: 10,
                    cursor: 'pointer',
                  }}
                >
                  {method}
                </button>
              ))}
            </div>
          </div>

          {/* Sections */}
          {SECTIONS.map(section => (
            <div key={section.title} style={{ background: 'var(--bg-card)', border: '1px solid var(--border-dim)', borderRadius: 8, overflow: 'hidden' }}>
              <button
                onClick={() => toggleSection(section.title)}
                style={{
                  width: '100%',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  padding: '8px 12px',
                  background: 'transparent',
                  border: 'none',
                  cursor: 'pointer',
                  color: 'var(--text-muted)',
                }}
              >
                <span style={{ fontFamily: 'DM Sans', fontSize: 11, fontWeight: 600 }}>
                  {section.icon} {section.title}
                </span>
                <span style={{ fontSize: 10 }}>{collapsed[section.title] ? '▶' : '▼'}</span>
              </button>

              {!collapsed[section.title] && (
                <div style={{ padding: '0 12px 12px', display: 'flex', flexDirection: 'column', gap: 8 }}>
                  {section.fields.map(field => {
                    const val = bmsConfig[field.key] as number;
                    return (
                      <div key={String(field.key)} style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <span style={{ fontFamily: 'DM Sans', fontSize: 10, color: '#6B8FAB' }} title={field.tooltip}>
                            {field.label} {field.tooltip && '?'}
                          </span>
                          <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                            <input
                              type="number"
                              value={val}
                              min={field.min}
                              max={field.max}
                              step={field.step}
                              onChange={e => pdSetBmsConfig({ [field.key]: Number(e.target.value) } as Parameters<typeof pdSetBmsConfig>[0])}
                              style={{
                                width: 70,
                                padding: '2px 6px',
                                background: 'var(--bg-deep)',
                                border: '1px solid var(--border-dim)',
                                borderRadius: 4,
                                color: '#00FF88',
                                fontFamily: 'JetBrains Mono',
                                fontSize: 11,
                                textAlign: 'right',
                              }}
                            />
                            <span style={{ fontFamily: 'DM Sans', fontSize: 9, color: 'var(--text-muted)', minWidth: 20 }}>{field.unit}</span>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          ))}
        </div>

        {/* Right: Visualization */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {/* Voltage protection zones */}
          <div style={{ padding: 16, background: 'var(--bg-card)', borderRadius: 8, border: '1px solid var(--border-dim)' }}>
            <div style={{ fontFamily: 'DM Sans', fontSize: 11, color: 'var(--text-muted)', marginBottom: 12, textTransform: 'uppercase', letterSpacing: '0.08em' }}>
              Cell Voltage Protection Zones
            </div>
            <div style={{ position: 'relative', height: 40, borderRadius: 4, overflow: 'hidden', marginBottom: 8 }}>
              {/* Full range background */}
              <div style={{ position: 'absolute', inset: 0, background: 'rgba(255,59,59,0.2)' }} />
              {/* Operating zone */}
              <div style={{
                position: 'absolute',
                top: 0,
                bottom: 0,
                left: `${pct(uvp)}%`,
                width: `${pct(ovp) - pct(uvp)}%`,
                background: 'rgba(0,255,136,0.3)',
                borderLeft: '2px solid rgba(0,255,136,0.6)',
                borderRight: '2px solid rgba(0,255,136,0.6)',
              }} />
              {/* UVP marker */}
              <div style={{
                position: 'absolute',
                top: 0,
                bottom: 0,
                left: `${pct(uvp)}%`,
                width: 2,
                background: '#38BDF8',
              }} />
              {/* OVP marker */}
              <div style={{
                position: 'absolute',
                top: 0,
                bottom: 0,
                left: `${pct(ovp)}%`,
                width: 2,
                background: '#FF3B3B',
              }} />
            </div>
            {/* Labels */}
            <div style={{ display: 'flex', justifyContent: 'space-between', fontFamily: 'JetBrains Mono', fontSize: 9, color: 'var(--text-muted)' }}>
              <span style={{ color: '#38BDF8' }}>UVP: {uvp}V</span>
              <span style={{ color: '#00FF88' }}>Operating: {uvp}V – {ovp}V</span>
              <span style={{ color: '#FF3B3B' }}>OVP: {ovp}V</span>
            </div>
            <div style={{ marginTop: 6, fontFamily: 'DM Sans', fontSize: 10, color: 'var(--text-muted)' }}>
              Window: {(ovp - uvp).toFixed(2)}V ({((ovp - uvp) / voltRange * 100).toFixed(0)}% of cell range)
            </div>

            {/* Pack voltage */}
            <div style={{ marginTop: 12, paddingTop: 12, borderTop: '1px solid var(--border-dim)' }}>
              <div style={{ fontFamily: 'DM Sans', fontSize: 10, color: 'var(--text-muted)', marginBottom: 6 }}>Pack Voltage Range</div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                {[
                  { label: 'Pack UVP', value: `${bmsConfig.packUnderVoltageCutoff.toFixed(1)}V`, color: '#38BDF8' },
                  { label: 'Pack OVP', value: `${bmsConfig.packOverVoltageCutoff.toFixed(1)}V`, color: '#FF3B3B' },
                ].map(item => (
                  <div key={item.label} style={{
                    padding: '6px 10px',
                    background: 'rgba(0,0,0,0.2)',
                    borderRadius: 4,
                    display: 'flex',
                    justifyContent: 'space-between',
                  }}>
                    <span style={{ fontFamily: 'DM Sans', fontSize: 10, color: 'var(--text-muted)' }}>{item.label}</span>
                    <span style={{ fontFamily: 'JetBrains Mono', fontSize: 11, color: item.color }}>{item.value}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Current limits bar */}
          <div style={{ padding: 16, background: 'var(--bg-card)', borderRadius: 8, border: '1px solid var(--border-dim)' }}>
            <div style={{ fontFamily: 'DM Sans', fontSize: 11, color: 'var(--text-muted)', marginBottom: 12, textTransform: 'uppercase', letterSpacing: '0.08em' }}>
              Current Limits
            </div>
            {[
              { label: 'Discharge (cont)', value: bmsConfig.maxContinuousDischargeA, max: bmsConfig.overcurrentTripA, color: '#FF3B3B' },
              { label: 'Discharge (pulse)', value: bmsConfig.maxPulseDischargeA, max: bmsConfig.overcurrentTripA, color: '#FFB800' },
              { label: 'Charge (cont)', value: bmsConfig.maxContinuousChargeA, max: bmsConfig.maxFastChargeA, color: '#38BDF8' },
              { label: 'Charge (fast)', value: bmsConfig.maxFastChargeA, max: bmsConfig.maxFastChargeA * 1.2, color: '#00FF88' },
              { label: 'OC Trip', value: bmsConfig.overcurrentTripA, max: bmsConfig.overcurrentTripA, color: '#FF3B3B' },
            ].map(item => (
              <div key={item.label} style={{ marginBottom: 8 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 2 }}>
                  <span style={{ fontFamily: 'DM Sans', fontSize: 10, color: 'var(--text-muted)' }}>{item.label}</span>
                  <span style={{ fontFamily: 'JetBrains Mono', fontSize: 10, color: item.color }}>{item.value.toFixed(0)}A</span>
                </div>
                <div style={{ height: 6, background: 'rgba(255,255,255,0.05)', borderRadius: 3, overflow: 'hidden' }}>
                  <div style={{
                    height: '100%',
                    width: `${Math.min(100, item.value / item.max * 100)}%`,
                    background: item.color,
                    borderRadius: 3,
                    opacity: 0.7,
                  }} />
                </div>
              </div>
            ))}
          </div>

          {/* Pack voltage summary */}
          <div style={{ padding: 14, background: 'var(--bg-card)', borderRadius: 8, border: '1px solid var(--border-dim)' }}>
            <div style={{ fontFamily: 'DM Sans', fontSize: 11, color: 'var(--text-muted)', marginBottom: 8 }}>Temperature Windows</div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
              {[
                { label: 'Charge Min', value: `${bmsConfig.minChargeTempC}°C`, color: '#38BDF8' },
                { label: 'Charge Max', value: `${bmsConfig.maxChargeTempC}°C`, color: '#FF3B3B' },
                { label: 'Discharge Min', value: `${bmsConfig.minDischargeTempC}°C`, color: '#38BDF8' },
                { label: 'Discharge Max', value: `${bmsConfig.maxDischargeTempC}°C`, color: '#FF3B3B' },
                { label: 'Derating Start', value: `${bmsConfig.thermalDeratingStartC}°C`, color: '#FFB800' },
                { label: 'Emergency Off', value: `${bmsConfig.emergencyShutdownTempC}°C`, color: '#FF3B3B' },
              ].map(item => (
                <div key={item.label} style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ fontFamily: 'DM Sans', fontSize: 10, color: 'var(--text-muted)' }}>{item.label}</span>
                  <span style={{ fontFamily: 'JetBrains Mono', fontSize: 10, color: item.color }}>{item.value}</span>
                </div>
              ))}
            </div>
          </div>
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
          Every Threshold is a Tradeoff
        </div>
        <div style={{ fontFamily: 'DM Sans', fontSize: 11, color: 'var(--text-muted)', lineHeight: 1.6 }}>
          Tighter voltage thresholds protect cells but reduce usable range. A narrower operating window (e.g., 10–90% SOC)
          dramatically extends cycle life. The BMS must balance protection, performance, and longevity — and the optimal
          set of thresholds varies by chemistry, temperature, and application.
        </div>
      </div>

      {/* Nav */}
      <div style={{ display: 'flex', justifyContent: 'space-between' }}>
        <button
          onClick={() => pdSetStep(2)}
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
          ← Topology
        </button>
        <button
          onClick={() => pdSetStep(4)}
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
          Next: Validation →
        </button>
      </div>
    </div>
  );
};
