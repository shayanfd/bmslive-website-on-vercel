import React from 'react';
import type { LogEntry } from '../../store/useBmsStore';

const levelColor: Record<string, string> = {
  INFO: '#38BDF8',
  WARN: '#FFB800',
  ERROR: '#FF3B3B',
  BMS: '#00FF88',
};

function formatTime(ms: number): string {
  const s = ms / 1000;
  const min = Math.floor(s / 60);
  const sec = (s % 60).toFixed(1).padStart(4, '0');
  return `${String(min).padStart(2, '0')}:${sec}`;
}

export const EventLog: React.FC<{ entries: LogEntry[] }> = ({ entries }) => (
  <div
    className="flex flex-col gap-0.5 overflow-y-auto"
    style={{ maxHeight: 180, fontFamily: 'JetBrains Mono', fontSize: 11 }}
  >
    {entries.map(e => (
      <div key={e.id} className="flex gap-2 leading-snug">
        <span style={{ color: 'var(--text-muted)', flexShrink: 0 }}>[{formatTime(e.time)}]</span>
        <span style={{ color: levelColor[e.level] || '#E8F4FF', flexShrink: 0 }}>{e.level}:</span>
        <span style={{ color: '#E8F4FF', wordBreak: 'break-word' }}>{e.message}</span>
      </div>
    ))}
  </div>
);
