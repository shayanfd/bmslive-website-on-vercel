import React, { memo, useRef, useState, useLayoutEffect } from 'react';
import { useBmsStore } from '../../store/useBmsStore';
import type { BatteryCell } from '../../store/useBmsStore';
import { stateToColor, stateToGlow } from '../../utils/cellColorMap';
import { fmtV, fmtTemp } from '../../utils/formatters';

interface CellBlockProps {
  cell: BatteryCell;
}

/** Reads the live cell itself, so it stays current while the memoized block around it does not re-render. */
const CellDetails: React.FC<{ id: string; color: string }> = ({ id, color }) => {
  const cell = useBmsStore(s => s.packState.cells.find(c => c.id === id));
  if (!cell) return null;
  return (
    <>
      <div style={{ color, fontWeight: 600, marginBottom: 4 }}>{cell.id}</div>
      <div style={{ color: '#6B8FAB' }}>Voltage: <span style={{ color: '#E8F4FF' }}>{fmtV(cell.voltage)}</span></div>
      <div style={{ color: '#6B8FAB' }}>Temp: <span style={{ color: '#E8F4FF' }}>{fmtTemp(cell.temperature)}</span></div>
      <div style={{ color: '#6B8FAB' }}>State: <span style={{ color }}>{cell.state}</span></div>
      <div style={{ color: '#6B8FAB' }}>Balance: <span style={{ color: '#E8F4FF' }}>{cell.balancingActive ? 'Active' : 'Not needed'}</span></div>
    </>
  );
};

/** Skip renders that would paint the same pixels: sensor noise changes every tick, the display rarely does. */
const looksTheSame = (a: CellBlockProps, b: CellBlockProps) =>
  a.cell.id === b.cell.id &&
  a.cell.state === b.cell.state &&
  a.cell.balancingActive === b.cell.balancingActive &&
  fmtV(a.cell.voltage) === fmtV(b.cell.voltage) &&
  stateToColor(a.cell.state, a.cell.temperature) === stateToColor(b.cell.state, b.cell.temperature);

export const CellBlock = memo<CellBlockProps>(({ cell }) => {
  const [hovered, setHovered] = useState(false);
  const cellRef = useRef<HTMLDivElement>(null);
  const [placeBelow, setPlaceBelow] = useState(false);

  const color = stateToColor(cell.state, cell.temperature);
  const glow = stateToGlow(cell.state);
  const fillPct = Math.max(0, Math.min(100, ((cell.voltage - 3.0) / 1.2) * 100));

  // Decide tooltip placement: if cell is near the top of the viewport, place tooltip below
  useLayoutEffect(() => {
    if (hovered && cellRef.current) {
      const rect = cellRef.current.getBoundingClientRect();
      setPlaceBelow(rect.top < 140);
    }
  }, [hovered]);

  return (
    <div
      ref={cellRef}
      className="relative flex flex-col items-center gap-0.5"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      {/* Cell body */}
      <div
        className="relative overflow-hidden rounded"
        style={{
          width: 38,
          height: 56,
          background: 'var(--bg-card)',
          border: `1.5px solid ${color}`,
          boxShadow: glow,
          transition: 'border-color 0.3s, box-shadow 0.3s',
        }}
      >
        {/* Tiny top-cap */}
        <div
          aria-hidden
          style={{
            position: 'absolute',
            top: -3,
            left: '32%',
            right: '32%',
            height: 3,
            borderRadius: 1,
            background: color,
            opacity: 0.5,
          }}
        />
        {/* Fill level */}
        <div
          className="absolute bottom-0 left-0 right-0"
          style={{
            height: `${fillPct}%`,
            transition: 'height 0.3s ease-out',
            background: `linear-gradient(to top, ${color}55, ${color}25)`,
            borderTop: `1px solid ${color}`,
          }}
        />
        {/* Balancing icon */}
        {cell.balancingActive && (
          <div
            className="absolute inset-0 flex items-center justify-center"
            style={{ color: '#38BDF8', fontSize: 16, textShadow: '0 0 6px rgba(56,189,248,0.8)', animation: 'spin 1.6s linear infinite' }}
          >
            ⟳
          </div>
        )}
      </div>
      {/* Cell ID */}
      <span style={{ fontFamily: 'JetBrains Mono', fontSize: 9, color: 'var(--text-muted)', letterSpacing: '0.02em' }}>
        {cell.id}
      </span>
      {/* Voltage */}
      <span style={{ fontFamily: 'JetBrains Mono', fontSize: 9, color, fontWeight: 600 }}>
        {fmtV(cell.voltage)}
      </span>

      {/* Hover tooltip */}
      {hovered && (
        <div
          className="absolute z-50 rounded-lg p-2.5 text-left pointer-events-none"
          style={{
            [placeBelow ? 'top' : 'bottom']: placeBelow ? 'calc(100% + 6px)' : 'calc(100% + 6px)',
            left: '50%',
            transform: 'translateX(-50%)',
            background: '#0C1120',
            border: `1px solid ${color}80`,
            minWidth: 140,
            boxShadow: '0 8px 32px rgba(0,0,0,0.8)',
            fontFamily: 'JetBrains Mono',
            fontSize: 11,
            whiteSpace: 'nowrap',
          }}
        >
          <CellDetails id={cell.id} color={color} />
        </div>
      )}
    </div>
  );
}, looksTheSame);
CellBlock.displayName = 'CellBlock';
