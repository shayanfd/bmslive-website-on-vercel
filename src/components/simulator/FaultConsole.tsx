import React from 'react';
import { useShallow } from 'zustand/react/shallow';
import { useBmsStore } from '../../store/useBmsStore';
import { ProtectionBadges } from '../ui/FaultPill';
import { EventLog } from '../ui/EventLog';

export const FaultConsole: React.FC = () => {
  const faults = useBmsStore(useShallow(s => s.packState.faults));
  const protectionsActive = useBmsStore(useShallow(s => s.packState.protectionsActive));
  const eventLog = useBmsStore(s => s.packState.eventLog);
  const hasFault = faults.length > 0;

  return (
    <div className="flex flex-col gap-4 flex-1 min-h-0">
      {/* Fault status */}
      <div
        className={`p-3 rounded-lg ${hasFault ? 'pulse-red' : ''}`}
        style={{
          border: `2px solid ${hasFault ? '#FF3B3B' : '#00994D'}`,
          background: hasFault ? 'rgba(255,59,59,0.07)' : 'rgba(0,153,77,0.07)',
        }}
      >
        {hasFault ? (
          <>
            <div className="flex items-center gap-2 mb-1">
              <span style={{ color: '#FF3B3B', fontFamily: 'JetBrains Mono', fontSize: 13, fontWeight: 600 }}>⚠ FAULT ACTIVE</span>
            </div>
            {faults.map(f => (
              <div key={f} style={{ fontFamily: 'JetBrains Mono', fontSize: 11, color: '#FF3B3B' }}>{f}</div>
            ))}
            <div style={{ fontFamily: 'JetBrains Mono', fontSize: 11, color: '#FFB800', marginTop: 4 }}>Protection: ON</div>
            <div style={{ fontFamily: 'JetBrains Mono', fontSize: 11, color: '#FF3B3B' }}>BMS: DISCONNECT</div>
          </>
        ) : (
          <>
            <div className="flex items-center gap-2">
              <span className="pulse-green" style={{ color: '#00FF88', fontSize: 10 }}>●</span>
              <span style={{ color: '#00FF88', fontFamily: 'JetBrains Mono', fontSize: 13, fontWeight: 600 }}>SYSTEM NORMAL</span>
            </div>
            <div style={{ fontFamily: 'DM Sans', fontSize: 12, color: 'var(--text-secondary)', marginTop: 4 }}>All parameters within limits</div>
          </>
        )}
      </div>

      {/* Protection badges */}
      <div className="flex flex-col gap-2">
        <span className="text-xs uppercase tracking-widest" style={{ color: 'var(--text-muted)', fontFamily: 'DM Sans' }}>Protection Circuits</span>
        <ProtectionBadges active={protectionsActive} />
      </div>

      {/* Event log */}
      <div className="flex flex-col gap-2 flex-1">
        <span className="text-xs uppercase tracking-widest" style={{ color: 'var(--text-muted)', fontFamily: 'DM Sans' }}>Event Log</span>
        <div
          className="flex-1 p-2 rounded-lg"
          style={{ background: 'rgba(0,0,0,0.3)', border: '1px solid var(--border-dim)' }}
        >
          <EventLog entries={eventLog} />
        </div>
      </div>
    </div>
  );
};
