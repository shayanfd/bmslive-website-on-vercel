import React, { useEffect, useRef } from 'react';
import { CCS_MESSAGES, PHASE_COLORS, PHASE_LABELS } from '../../data/ccsProtocolData';

interface MessageTimelineProps {
  currentStep: number;
  onSelectStep: (step: number) => void;
}

export const MessageTimeline: React.FC<MessageTimelineProps> = ({ currentStep, onSelectStep }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const activeRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (activeRef.current && containerRef.current) {
      activeRef.current.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  }, [currentStep]);

  return (
    <div
      ref={containerRef}
      className="flex flex-col overflow-y-auto"
      style={{
        height: '100%',
        scrollbarWidth: 'thin',
        scrollbarColor: '#1E3A5F transparent',
      }}
    >
      {/* Loop bracket info */}
      <div
        className="mx-2 mb-1 px-2 py-1 rounded text-center"
        style={{
          fontFamily: 'JetBrains Mono',
          fontSize: 9,
          color: '#FFB800',
          background: 'rgba(255,184,0,0.06)',
          border: '1px solid rgba(255,184,0,0.2)',
        }}
      >
        Steps 21-26: CurrentDemand Loop × 50 shown / × 400 actual
      </div>

      {CCS_MESSAGES.map((msg, idx) => {
        const isCurrent = idx === currentStep;
        const isPast = idx < currentStep;
        const dirColor = msg.direction === 'ev_to_evse' ? '#00FF88' : '#38BDF8';
        const phaseColor = PHASE_COLORS[msg.phase];

        return (
          <div
            key={msg.step}
            ref={isCurrent ? activeRef : undefined}
            onClick={() => onSelectStep(idx)}
            className="relative flex items-center gap-2 px-2 py-1.5 cursor-pointer rounded mx-1 my-0.5 transition-all duration-200"
            style={{
              background: isCurrent
                ? `rgba(${msg.direction === 'ev_to_evse' ? '0,255,136' : '56,189,248'},0.08)`
                : 'transparent',
              border: isCurrent
                ? `1px solid ${dirColor}60`
                : '1px solid transparent',
              boxShadow: isCurrent ? `0 0 10px ${dirColor}20` : 'none',
              opacity: isPast ? 0.45 : isCurrent ? 1 : 0.7,
            }}
          >
            {/* Left loop bracket */}
            {(msg.isLoopStart || msg.isLoopEnd) && (
              <div
                className="absolute left-0 top-0 bottom-0 w-0.5 rounded"
                style={{
                  background: '#F39C12',
                  opacity: 0.6,
                }}
              />
            )}

            {/* Step number */}
            <span
              style={{
                fontFamily: 'JetBrains Mono',
                fontSize: 9,
                color: isCurrent ? dirColor : '#3A5A7A',
                minWidth: 20,
                textAlign: 'right',
              }}
            >
              {msg.step}
            </span>

            {/* Direction */}
            <span
              style={{
                fontFamily: 'JetBrains Mono',
                fontSize: 9,
                color: dirColor,
                minWidth: 48,
                opacity: isCurrent ? 1 : 0.7,
              }}
            >
              {msg.direction === 'ev_to_evse' ? 'EV →' : '← EVSE'}
            </span>

            {/* Message name */}
            <span
              className="flex-1 truncate"
              style={{
                fontFamily: 'JetBrains Mono',
                fontSize: 10,
                color: isCurrent ? '#E8F4FF' : isPast ? '#4A6A8A' : '#7A9ABF',
                fontWeight: isCurrent ? 700 : 400,
              }}
            >
              {msg.name}
            </span>

            {/* Phase tag */}
            <span
              className="flex-shrink-0 px-1 py-0.5 rounded"
              style={{
                fontFamily: 'DM Sans',
                fontSize: 8,
                color: phaseColor,
                background: `${phaseColor}18`,
                border: `1px solid ${phaseColor}40`,
                lineHeight: 1,
              }}
            >
              {PHASE_LABELS[msg.phase]}
            </span>

            {/* Thermal derating indicator */}
            {msg.isThermalDerating && (
              <span
                style={{
                  fontFamily: 'JetBrains Mono',
                  fontSize: 8,
                  color: '#FF3B3B',
                }}
              >
                🌡
              </span>
            )}

            {/* Loop markers */}
            {msg.isLoopStart && (
              <span style={{ fontFamily: 'JetBrains Mono', fontSize: 8, color: '#F39C12' }}>↺</span>
            )}

            {/* Current step pulse */}
            {isCurrent && (
              <div
                className="w-1.5 h-1.5 rounded-full animate-pulse flex-shrink-0"
                style={{ background: dirColor, boxShadow: `0 0 4px ${dirColor}` }}
              />
            )}
          </div>
        );
      })}
    </div>
  );
};
