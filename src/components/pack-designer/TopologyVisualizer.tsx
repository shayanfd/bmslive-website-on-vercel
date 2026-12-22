import React, { useMemo } from 'react';
import type { CellSpec } from '../../data/cellLibrary';

interface TopologyVisualizerProps {
  cell: CellSpec;
  s: number;
  p: number;
}

const CHEMISTRY_COLORS: Record<string, string> = {
  NMC: '#38BDF8',
  NCA: '#00FF88',
  LFP: '#FFB800',
  LTO: '#9B59B6',
  'NCA-Si': '#00CCFF',
  'Solid-State': '#FF6B9D',
};

const CELL_W = 14;
const CELL_H = 22;
const CELL_GAP = 3;
const GROUP_GAP = 10;

export const TopologyVisualizer: React.FC<TopologyVisualizerProps> = ({ cell, s, p }) => {
  const totalCells = s * p;
  const chemColor = CHEMISTRY_COLORS[cell.chemistry] || '#00FF88';

  const mode: 'full' | 'compact' | 'schematic' = useMemo(() => {
    if (totalCells <= 48) return 'full';
    if (totalCells <= 300) return 'compact';
    return 'schematic';
  }, [totalCells]);

  if (mode === 'full') {
    // Limit s to 12 visible groups, show ellipsis if more
    const visibleS = Math.min(s, 12);
    const showEllipsis = s > 12;
    const leftGroups = showEllipsis ? 6 : visibleS;
    const rightGroups = showEllipsis ? Math.min(6, s - 6) : 0;

    const svgWidth = showEllipsis
      ? (leftGroups + rightGroups) * (CELL_W + GROUP_GAP) + 40
      : visibleS * (CELL_W + GROUP_GAP) + 40;
    const svgHeight = Math.min(280, p * (CELL_H + CELL_GAP) + 60);

    const renderGroup = (sIdx: number, offsetX: number) => {
      const x = offsetX + sIdx * (CELL_W + GROUP_GAP) + 20;
      const elements: React.ReactNode[] = [];

      for (let pIdx = 0; pIdx < p; pIdx++) {
        const y = 30 + pIdx * (CELL_H + CELL_GAP);
        const isCylindrical = cell.format.startsWith('cylindrical');
        const rx = isCylindrical ? 4 : 2;

        elements.push(
          <rect
            key={`cell-${sIdx}-${pIdx}`}
            x={x}
            y={y}
            width={CELL_W}
            height={CELL_H}
            rx={rx}
            fill={`${chemColor}33`}
            stroke={chemColor}
            strokeWidth={1}
          />
        );
      }

      // Bus bars
      const busY1 = 30 - 4;
      const busY2 = 30 + p * (CELL_H + CELL_GAP) - CELL_GAP + 4;
      elements.push(
        <line key={`bus-top-${sIdx}`} x1={x} y1={busY1} x2={x + CELL_W} y2={busY1} stroke="#FFD700" strokeWidth={2} />,
        <line key={`bus-bot-${sIdx}`} x1={x} y1={busY2} x2={x + CELL_W} y2={busY2} stroke="#FFD700" strokeWidth={2} />
      );

      // Series connection (arrow to next)
      if (sIdx < visibleS - 1) {
        const nextX = x + CELL_W + GROUP_GAP;
        const midY = busY1;
        elements.push(
          <line
            key={`series-${sIdx}`}
            x1={x + CELL_W}
            y1={midY}
            x2={nextX}
            y2={midY}
            stroke="#6B8FAB"
            strokeWidth={1.5}
            strokeDasharray="3,2"
          />
        );
      }

      return elements;
    };

    const terminalY = 30 - 4;

    return (
      <div style={{ overflowX: 'auto' }}>
        <svg
          width={svgWidth}
          height={svgHeight}
          style={{ display: 'block', minWidth: svgWidth }}
        >
          {/* Groups */}
          {Array.from({ length: leftGroups }, (_, i) => renderGroup(i, 0))}

          {/* Ellipsis */}
          {showEllipsis && (
            <text
              x={20 + leftGroups * (CELL_W + GROUP_GAP) + 4}
              y={terminalY + 6}
              fill="#738CA6"
              fontFamily="JetBrains Mono"
              fontSize={12}
            >
              …
            </text>
          )}

          {/* Right groups */}
          {showEllipsis && Array.from({ length: rightGroups }, (_, i) =>
            renderGroup(leftGroups + i, 24)
          )}

          {/* Pack+ terminal */}
          <circle cx={14} cy={terminalY} r={5} fill="#FF3B3B" opacity={0.9} />
          <text x={3} y={terminalY - 8} fill="#FF3B3B" fontFamily="JetBrains Mono" fontSize={8}>+</text>

          {/* Pack- terminal */}
          <circle
            cx={showEllipsis
              ? 20 + (leftGroups + rightGroups) * (CELL_W + GROUP_GAP) + 8
              : 20 + visibleS * (CELL_W + GROUP_GAP) - GROUP_GAP + CELL_W + 5}
            cy={terminalY}
            r={5}
            fill="#38BDF8"
            opacity={0.9}
          />

          {/* Labels */}
          <text x={4} y={svgHeight - 6} fill="#738CA6" fontFamily="DM Sans" fontSize={9}>
            {s}s{p}p · {totalCells} cells · {cell.chemistry}
          </text>
        </svg>
      </div>
    );
  }

  if (mode === 'compact') {
    // Show parallel groups as bars
    const BAR_H = 28;
    const BAR_GAP = 6;
    const svgH = s * (BAR_H + BAR_GAP) + 40;
    const svgW = 320;

    return (
      <div style={{ overflowY: 'auto', maxHeight: 280 }}>
        <svg width={svgW} height={svgH} style={{ display: 'block' }}>
          {Array.from({ length: s }, (_, i) => {
            const y = 10 + i * (BAR_H + BAR_GAP);
            return (
              <g key={i}>
                <rect
                  x={20}
                  y={y}
                  width={260}
                  height={BAR_H}
                  rx={4}
                  fill={`${chemColor}22`}
                  stroke={chemColor}
                  strokeWidth={1}
                />
                <text
                  x={150}
                  y={y + BAR_H / 2 + 4}
                  textAnchor="middle"
                  fill={chemColor}
                  fontFamily="JetBrains Mono"
                  fontSize={10}
                >
                  S{i + 1} — {p}× {cell.model}
                </text>
                {i < s - 1 && (
                  <line
                    x1={150}
                    y1={y + BAR_H}
                    x2={150}
                    y2={y + BAR_H + BAR_GAP}
                    stroke="#6B8FAB"
                    strokeWidth={1.5}
                    strokeDasharray="2,2"
                  />
                )}
              </g>
            );
          })}
          {/* Terminals */}
          <circle cx={14} cy={10 + BAR_H / 2} r={5} fill="#FF3B3B" />
          <circle cx={svgW - 10} cy={10 + (s - 1) * (BAR_H + BAR_GAP) + BAR_H / 2} r={5} fill="#38BDF8" />
          <text x={4} y={svgH - 4} fill="#738CA6" fontFamily="DM Sans" fontSize={9}>
            {s}s{p}p · {totalCells} cells
          </text>
        </svg>
      </div>
    );
  }

  // Schematic mode (>300 cells) — text only block diagram
  return (
    <div
      style={{
        padding: 16,
        background: 'rgba(0,0,0,0.3)',
        borderRadius: 8,
        border: '1px solid var(--border-dim)',
      }}
    >
      <div style={{ fontFamily: 'JetBrains Mono', fontSize: 11, color: 'var(--text-muted)', marginBottom: 8 }}>
        SCHEMATIC VIEW ({totalCells} cells — compact mode)
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
        <div
          style={{
            padding: '6px 12px',
            background: 'rgba(255,59,59,0.1)',
            border: '1px solid #FF3B3B',
            borderRadius: 4,
            fontFamily: 'JetBrains Mono',
            fontSize: 10,
            color: '#FF3B3B',
          }}
        >
          PACK+
        </div>
        <span style={{ color: 'var(--text-muted)', fontSize: 12 }}>——</span>
        <div
          style={{
            padding: '6px 12px',
            background: `${chemColor}1A`,
            border: `1px solid ${chemColor}`,
            borderRadius: 4,
            fontFamily: 'JetBrains Mono',
            fontSize: 10,
            color: chemColor,
          }}
        >
          {s}S × [ {p}P — {cell.model} ]
        </div>
        <span style={{ color: 'var(--text-muted)', fontSize: 12 }}>——</span>
        <div
          style={{
            padding: '6px 12px',
            background: 'rgba(56,189,248,0.1)',
            border: '1px solid #38BDF8',
            borderRadius: 4,
            fontFamily: 'JetBrains Mono',
            fontSize: 10,
            color: '#38BDF8',
          }}
        >
          PACK−
        </div>
      </div>
      <div style={{ marginTop: 10, fontFamily: 'DM Sans', fontSize: 11, color: 'var(--text-muted)' }}>
        {s}s{p}p · {totalCells.toLocaleString()} total cells · {cell.chemistry} {cell.format.replace(/_/g, ' ')}
      </div>
    </div>
  );
};
