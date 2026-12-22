import React from 'react';
import { CCS_MESSAGES, PHASE_COLORS, PHASE_LABELS } from '../../data/ccsProtocolData';
import { useBmsStore } from '../../store/useBmsStore';

interface MessageDetailPanelProps {
  stepIndex: number;
}

export const MessageDetailPanel: React.FC<MessageDetailPanelProps> = ({ stepIndex }) => {
  const packState = useBmsStore(s => s.packState);
  const ccsPaymentScenario = useBmsStore(s => s.ccsPaymentScenario);
  const setCcsPaymentScenario = useBmsStore(s => s.setCcsPaymentScenario);
  const msg = CCS_MESSAGES[stepIndex];
  if (!msg) return null;

  const dirColor = msg.direction === 'ev_to_evse' ? '#00FF88' : '#38BDF8';
  const phaseColor = PHASE_COLORS[msg.phase];
  const isLastStep = stepIndex === CCS_MESSAGES.length - 1;
  const isPaymentStep = stepIndex === 14 || stepIndex === 15;

  return (
    <div
      className="flex flex-col gap-3 overflow-y-auto p-4"
      style={{
        flex: 1,
        scrollbarWidth: 'thin',
        scrollbarColor: '#1E3A5F transparent',
      }}
    >
      {/* Header */}
      <div className="flex flex-wrap items-start gap-2">
        <div
          className="flex items-center gap-1 px-2 py-0.5 rounded"
          style={{
            fontFamily: 'JetBrains Mono',
            fontSize: 10,
            background: 'rgba(255,255,255,0.05)',
            color: '#5A7A9A',
          }}
        >
          STEP {msg.step}/{CCS_MESSAGES.length}
        </div>
        <div
          className="px-2 py-0.5 rounded text-xs font-semibold"
          style={{
            fontFamily: 'JetBrains Mono',
            color: phaseColor,
            background: `${phaseColor}18`,
            border: `1px solid ${phaseColor}40`,
          }}
        >
          {PHASE_LABELS[msg.phase]}
        </div>
        <div
          className="px-2 py-0.5 rounded text-xs"
          style={{
            fontFamily: 'JetBrains Mono',
            color: dirColor,
            background: `${dirColor}12`,
            border: `1px solid ${dirColor}40`,
          }}
        >
          {msg.direction === 'ev_to_evse' ? 'EV → EVSE' : 'EVSE → EV'}
        </div>
        <div
          className="px-2 py-0.5 rounded text-xs"
          style={{
            fontFamily: 'JetBrains Mono',
            fontSize: 9,
            color: '#5A7A9A',
            background: 'rgba(255,255,255,0.03)',
            border: '1px solid #1E3A5F',
          }}
        >
          {msg.protocol}
        </div>
        {msg.isLoopStart && (
          <div
            className="px-2 py-0.5 rounded text-xs"
            style={{
              fontFamily: 'JetBrains Mono',
              fontSize: 9,
              color: '#F39C12',
              background: 'rgba(243,156,18,0.1)',
              border: '1px solid rgba(243,156,18,0.4)',
            }}
          >
            ↺ LOOP START
          </div>
        )}
      </div>

      {/* Message name */}
      <h2
        style={{
          fontFamily: 'JetBrains Mono',
          fontSize: 18,
          fontWeight: 700,
          color: '#E8F4FF',
          lineHeight: 1.2,
          wordBreak: 'break-word',
        }}
      >
        {msg.name}
      </h2>

      {/* Live BMS chip */}
      <div
        className="flex flex-wrap items-center gap-3 p-2 rounded-lg"
        style={{
          background: 'rgba(0,255,136,0.06)',
          border: '1px solid rgba(0,255,136,0.2)',
        }}
      >
        <span
          style={{
            fontFamily: 'JetBrains Mono',
            fontSize: 9,
            color: '#00FF88',
            letterSpacing: '0.1em',
          }}
        >
          LIVE BMS
        </span>
        <div className="flex items-center gap-1">
          <div className="w-1.5 h-1.5 rounded-full animate-pulse" style={{ background: '#00FF88' }} />
        </div>
        <span style={{ fontFamily: 'JetBrains Mono', fontSize: 10, color: '#00FF88' }}>
          SOC: {packState.soc.toFixed(1)}%
        </span>
        <span style={{ fontFamily: 'JetBrains Mono', fontSize: 10, color: '#FFB800' }}>
          Temp: {packState.packTemperature.toFixed(1)}°C
        </span>
        <span style={{ fontFamily: 'JetBrains Mono', fontSize: 10, color: '#38BDF8' }}>
          Current: {Math.abs(packState.packCurrent).toFixed(0)}A
        </span>
      </div>

      {/* Payment scenario picker */}
      {isPaymentStep && (
        <div>
          <div className="flex gap-2 mt-3">
            {(['app_pre_auth', 'rfid_tap', 'card_swipe'] as const).map(scenario => {
              const labels: Record<string, string> = {
                app_pre_auth: '📱 App pre-auth',
                rfid_tap: '💳 RFID tap',
                card_swipe: '💵 Card swipe',
              };
              return (
                <button
                  key={scenario}
                  onClick={() => setCcsPaymentScenario(scenario)}
                  style={{
                    padding: '4px 10px',
                    borderRadius: 4,
                    fontSize: 10,
                    fontFamily: 'JetBrains Mono',
                    background: ccsPaymentScenario === scenario ? 'rgba(56,189,248,0.2)' : 'rgba(255,255,255,0.04)',
                    border: `1px solid ${ccsPaymentScenario === scenario ? '#38BDF8' : '#1E3A5F'}`,
                    color: ccsPaymentScenario === scenario ? '#38BDF8' : 'var(--text-muted)',
                    cursor: 'pointer',
                  }}
                >
                  {labels[scenario]}
                </button>
              );
            })}
          </div>
          <div style={{ marginTop: 8, padding: '8px 10px', background: 'rgba(56,189,248,0.06)', border: '1px solid #1E3A5F', borderRadius: 6 }}>
            <div style={{ fontFamily: 'JetBrains Mono', fontSize: 9, color: '#38BDF8' }}>
              ESTIMATED AUTH TIME:{' '}
              {ccsPaymentScenario === 'app_pre_auth'
                ? '~0.5s (pre-authorized via app)'
                : ccsPaymentScenario === 'rfid_tap'
                ? '~3s (RFID card tap + network lookup)'
                : '~7s (card swipe + payment processor)'}
            </div>
          </div>
        </div>
      )}

      {/* Thermal derating indicator */}
      {msg.isThermalDerating && (
        <div
          className="flex items-center gap-3 p-3 rounded-lg"
          style={{
            background: 'rgba(255,59,59,0.1)',
            border: '1px solid rgba(255,59,59,0.4)',
          }}
        >
          <div
            className="text-2xl"
            style={{ fontSize: 24 }}
          >
            🌡️
          </div>
          <div>
            <div
              style={{
                fontFamily: 'JetBrains Mono',
                fontSize: 11,
                color: '#FF3B3B',
                fontWeight: 700,
                letterSpacing: '0.08em',
              }}
            >
              THERMAL DERATING ACTIVE
            </div>
            <div
              style={{
                fontFamily: 'JetBrains Mono',
                fontSize: 10,
                color: '#FF6B6B',
                marginTop: 2,
              }}
            >
              43°C &gt; 42°C THRESHOLD — demand reduced 200A → 85A
            </div>
          </div>
        </div>
      )}

      {/* Fields table */}
      {msg.fields.length > 0 && (
        <div
          className="rounded-lg overflow-hidden"
          style={{ border: '1px solid #1E3A5F' }}
        >
          <div
            className="px-3 py-1.5 text-xs uppercase tracking-widest"
            style={{
              fontFamily: 'DM Sans',
              color: 'var(--text-muted)',
              background: 'rgba(14,26,46,0.8)',
              borderBottom: '1px solid #1E3A5F',
            }}
          >
            Message Fields
          </div>
          <div className="flex flex-col">
            {msg.fields.map((f, i) => (
              <div
                key={i}
                className="flex items-start gap-2 px-3 py-2"
                style={{
                  background: i % 2 === 0 ? 'rgba(14,26,46,0.5)' : 'transparent',
                  borderBottom: i < msg.fields.length - 1 ? '1px solid #0F2040' : 'none',
                }}
              >
                <span
                  style={{
                    fontFamily: 'JetBrains Mono',
                    fontSize: 10,
                    color: '#5A7A9A',
                    minWidth: 160,
                    flexShrink: 0,
                  }}
                >
                  {f.key}
                </span>
                <span
                  style={{
                    fontFamily: 'JetBrains Mono',
                    fontSize: 10,
                    color: '#00FF88',
                    wordBreak: 'break-all',
                  }}
                >
                  {f.value}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* BMS Action */}
      <div
        className="rounded-lg p-3"
        style={{
          background: 'rgba(0,255,136,0.06)',
          border: '1px solid rgba(0,255,136,0.25)',
        }}
      >
        <div
          className="text-xs uppercase tracking-widest mb-1.5"
          style={{ fontFamily: 'DM Sans', color: '#00FF8880' }}
        >
          BMS Action
        </div>
        <div
          style={{
            fontFamily: 'JetBrains Mono',
            fontSize: 11,
            color: '#00FF88',
            lineHeight: 1.5,
          }}
        >
          {msg.bmsAction}
        </div>
      </div>

      {/* Explanation */}
      <div
        className="rounded-lg p-3"
        style={{
          background: 'rgba(14,26,46,0.6)',
          border: '1px solid #1E3A5F',
        }}
      >
        <div
          className="text-xs uppercase tracking-widest mb-1.5"
          style={{ fontFamily: 'DM Sans', color: 'var(--text-muted)' }}
        >
          Explanation
        </div>
        <div
          style={{
            fontFamily: 'DM Sans',
            fontSize: 12,
            color: '#8899BB',
            lineHeight: 1.6,
          }}
        >
          {msg.explanation}
        </div>
      </div>

      {/* Amber callout */}
      {msg.callout && (
        <div
          className="rounded-lg p-3"
          style={{
            background: 'rgba(255,184,0,0.08)',
            border: '1px solid rgba(255,184,0,0.4)',
          }}
        >
          <div
            className="text-xs uppercase tracking-widest mb-1.5 flex items-center gap-1.5"
            style={{ fontFamily: 'DM Sans', color: '#FFB80099' }}
          >
            <span>⚡</span>
            <span>Key Insight</span>
          </div>
          <div
            style={{
              fontFamily: 'DM Sans',
              fontSize: 12,
              color: '#FFB800',
              lineHeight: 1.6,
            }}
          >
            {msg.callout}
          </div>
        </div>
      )}

      {/* Timing info */}
      <div
        className="flex items-center gap-3 text-xs px-2"
        style={{ fontFamily: 'JetBrains Mono', color: '#3A5A7A' }}
      >
        <span>⏱ Typical: {msg.durationMs >= 1000 ? `${(msg.durationMs / 1000).toFixed(1)}s` : `${msg.durationMs}ms`}</span>
        <span>Layer {msg.layer}</span>
      </div>

      {/* Last step CTA */}
      {isLastStep && (
        <div
          className="rounded-lg p-4 text-center mt-2"
          style={{
            background: 'linear-gradient(135deg, rgba(56,189,248,0.1), rgba(0,255,136,0.1))',
            border: '1px solid rgba(56,189,248,0.4)',
          }}
        >
          <div
            style={{
              fontFamily: 'DM Sans',
              fontSize: 13,
              color: '#E8F4FF',
              fontWeight: 600,
              marginBottom: 8,
            }}
          >
            Charging session complete — 22% → 80% SOC
          </div>
          <div
            style={{
              fontFamily: 'DM Sans',
              fontSize: 11,
              color: '#8899BB',
              marginBottom: 12,
            }}
          >
            You just walked through all 32 messages of a real CCS DC fast charge session.
          </div>
          <a
            href="https://shayanev.com"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold"
            style={{
              fontFamily: 'JetBrains Mono',
              background: 'rgba(56,189,248,0.15)',
              border: '1px solid #38BDF880',
              color: '#38BDF8',
              textDecoration: 'none',
            }}
          >
            📘 Want to go deeper? shayanev.com
          </a>
        </div>
      )}
    </div>
  );
};
