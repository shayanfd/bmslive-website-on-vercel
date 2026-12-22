import React from 'react';
import { CCS_MESSAGES, PHASE_COLORS, PHASE_LABELS } from '../../data/ccsProtocolData';
import type { CcsPhase } from '../../data/ccsProtocolData';

interface CcsControlsProps {
  currentStep: number;
  running: boolean;
  speed: number;
  stepMode: boolean;
  onPlay: () => void;
  onPause: () => void;
  onReset: () => void;
  onSpeedChange: (speed: number) => void;
  onStepModeToggle: () => void;
  onNextStep: () => void;
}

const SPEEDS = [0.5, 1, 2, 5];

// Phase transition points for progress bar labels
const PHASE_STARTS: { step: number; phase: CcsPhase }[] = [];
let lastPhase: CcsPhase | null = null;
CCS_MESSAGES.forEach((msg, idx) => {
  if (msg.phase !== lastPhase) {
    PHASE_STARTS.push({ step: idx, phase: msg.phase });
    lastPhase = msg.phase;
  }
});

export const CcsControls: React.FC<CcsControlsProps> = ({
  currentStep,
  running,
  speed,
  stepMode,
  onPlay,
  onPause,
  onReset,
  onSpeedChange,
  onStepModeToggle,
  onNextStep,
}) => {
  const currentMsg = CCS_MESSAGES[currentStep];
  const currentPhase = currentMsg?.phase;
  const phaseColor = currentPhase ? PHASE_COLORS[currentPhase] : '#38BDF8';
  const progressPct = ((currentStep + 1) / CCS_MESSAGES.length) * 100;

  return (
    <div
      className="flex flex-col gap-2 px-4 py-3"
      style={{
        background: '#080E1C',
        borderTop: '1px solid #1E3A5F',
      }}
    >
      {/* Progress bar */}
      <div className="relative h-4 rounded-full overflow-hidden" style={{ background: '#0A1432' }}>
        <div
          className="absolute left-0 top-0 h-full rounded-full transition-all duration-300"
          style={{
            width: `${progressPct}%`,
            background: `linear-gradient(90deg, ${phaseColor}99, ${phaseColor})`,
            boxShadow: `0 0 8px ${phaseColor}60`,
          }}
        />
        {/* Phase transition markers */}
        {PHASE_STARTS.map(({ step, phase }) => {
          if (step === 0) return null;
          const pct = (step / CCS_MESSAGES.length) * 100;
          return (
            <div
              key={phase}
              className="absolute top-0 bottom-0 w-px"
              style={{
                left: `${pct}%`,
                background: '#0A1432',
                opacity: 0.8,
              }}
            />
          );
        })}
        {/* Step counter overlay */}
        <div
          className="absolute inset-0 flex items-center justify-center"
          style={{
            fontFamily: 'JetBrains Mono',
            fontSize: 9,
            color: 'rgba(255,255,255,0.7)',
            pointerEvents: 'none',
          }}
        >
          {currentStep + 1} / {CCS_MESSAGES.length} — {currentMsg ? PHASE_LABELS[currentMsg.phase] : ''}
        </div>
      </div>

      {/* Phase labels */}
      <div className="flex relative h-4">
        {PHASE_STARTS.map(({ step, phase }) => {
          const pct = (step / CCS_MESSAGES.length) * 100;
          return (
            <div
              key={phase}
              className="absolute text-center"
              style={{
                left: `${pct}%`,
                transform: 'translateX(-50%)',
                fontFamily: 'DM Sans',
                fontSize: 8,
                color: currentPhase === phase ? PHASE_COLORS[phase] : '#2A4A6A',
                fontWeight: currentPhase === phase ? 700 : 400,
                whiteSpace: 'nowrap',
              }}
            >
              {PHASE_LABELS[phase]}
            </div>
          );
        })}
      </div>

      {/* Controls row */}
      <div className="flex flex-wrap items-center gap-2">
        {/* Speed buttons */}
        <div className="flex items-center gap-1">
          <span style={{ fontFamily: 'DM Sans', fontSize: 9, color: '#3A5A7A', marginRight: 2 }}>
            SPEED
          </span>
          {SPEEDS.map((s) => (
            <button
              key={s}
              onClick={() => onSpeedChange(s)}
              className="px-2 py-1 rounded text-xs font-semibold"
              style={{
                fontFamily: 'JetBrains Mono',
                fontSize: 10,
                background: speed === s ? 'rgba(56,189,248,0.2)' : 'rgba(255,255,255,0.04)',
                border: `1px solid ${speed === s ? '#38BDF8' : '#1E3A5F'}`,
                color: speed === s ? '#38BDF8' : 'var(--text-muted)',
                cursor: 'pointer',
              }}
            >
              {s}×
            </button>
          ))}
        </div>

        {/* Divider */}
        <div style={{ width: 1, height: 24, background: '#1E3A5F' }} />

        {/* Step mode toggle */}
        <button
          onClick={onStepModeToggle}
          className="px-3 py-1 rounded text-xs font-semibold"
          style={{
            fontFamily: 'JetBrains Mono',
            fontSize: 10,
            background: stepMode ? 'rgba(255,184,0,0.15)' : 'rgba(255,255,255,0.04)',
            border: `1px solid ${stepMode ? '#FFB800' : '#1E3A5F'}`,
            color: stepMode ? '#FFB800' : 'var(--text-muted)',
            cursor: 'pointer',
          }}
        >
          STEP
        </button>

        {/* Next step (only in step mode) */}
        {stepMode && (
          <button
            onClick={onNextStep}
            disabled={currentStep >= CCS_MESSAGES.length - 1}
            className="px-3 py-1 rounded text-xs font-semibold"
            style={{
              fontFamily: 'JetBrains Mono',
              fontSize: 10,
              background: 'rgba(56,189,248,0.12)',
              border: '1px solid #38BDF860',
              color: currentStep >= CCS_MESSAGES.length - 1 ? '#3A5A7A' : '#38BDF8',
              cursor: currentStep >= CCS_MESSAGES.length - 1 ? 'not-allowed' : 'pointer',
            }}
          >
            NEXT →
          </button>
        )}

        {/* Play / Pause */}
        <button
          onClick={running ? onPause : onPlay}
          disabled={stepMode}
          className="px-4 py-1 rounded text-xs font-bold"
          style={{
            fontFamily: 'JetBrains Mono',
            fontSize: 11,
            background: stepMode
              ? 'rgba(255,255,255,0.03)'
              : running
              ? 'rgba(255,59,59,0.15)'
              : 'rgba(0,255,136,0.15)',
            border: `1px solid ${stepMode ? '#1E3A5F' : running ? '#FF3B3B80' : '#00FF8880'}`,
            color: stepMode ? '#2A4A6A' : running ? '#FF3B3B' : '#00FF88',
            cursor: stepMode ? 'not-allowed' : 'pointer',
          }}
        >
          {running ? '⏸ PAUSE' : currentStep >= CCS_MESSAGES.length - 1 ? '✓ DONE' : '▶ PLAY'}
        </button>

        {/* Reset */}
        <button
          onClick={onReset}
          className="px-3 py-1 rounded text-xs font-semibold ml-auto"
          style={{
            fontFamily: 'JetBrains Mono',
            fontSize: 10,
            background: 'rgba(255,255,255,0.03)',
            border: '1px solid #1E3A5F',
            color: '#3A5A7A',
            cursor: 'pointer',
          }}
        >
          ↺ RESET
        </button>
      </div>
    </div>
  );
};
