import React from 'react';
import { PROTOCOL_LAYERS } from '../../data/ccsProtocolData';

interface ProtocolStackDiagramProps {
  activeLayer: number;
}

export const ProtocolStackDiagram: React.FC<ProtocolStackDiagramProps> = ({ activeLayer }) => {
  return (
    <div className="flex flex-col gap-1.5 h-full justify-end py-2">
      <div
        className="text-xs font-semibold uppercase tracking-widest mb-2"
        style={{ fontFamily: 'DM Sans', color: 'var(--text-secondary, #8899AA)' }}
      >
        Protocol Stack
      </div>
      {[...PROTOCOL_LAYERS].reverse().map((l) => {
        const isActive = l.layer === activeLayer;
        const height = 44 + l.layer * 6;
        return (
          <div
            key={l.layer}
            className="flex flex-col justify-center px-3 rounded-lg transition-all duration-300"
            style={{
              minHeight: height,
              background: isActive ? 'rgba(56,189,248,0.12)' : 'rgba(14,26,46,0.7)',
              border: `1px solid ${isActive ? '#38BDF8' : '#1E3A5F'}`,
              boxShadow: isActive ? '0 0 16px rgba(56,189,248,0.3), inset 0 0 12px rgba(56,189,248,0.05)' : 'none',
              transition: 'all 0.3s ease',
            }}
          >
            <div className="flex items-center gap-2">
              <span
                className="flex-shrink-0 rounded px-1.5 py-0.5 text-xs font-bold"
                style={{
                  fontFamily: 'JetBrains Mono',
                  background: isActive ? 'rgba(56,189,248,0.2)' : 'rgba(255,255,255,0.05)',
                  color: isActive ? '#38BDF8' : 'var(--text-muted)',
                  fontSize: 10,
                }}
              >
                L{l.layer}
              </span>
              <div className="flex flex-col min-w-0">
                <span
                  className="font-semibold truncate"
                  style={{
                    fontFamily: 'DM Sans',
                    fontSize: 11,
                    color: isActive ? '#E8F4FF' : '#5A7A9A',
                    lineHeight: 1.3,
                  }}
                >
                  {l.name}
                </span>
                <span
                  className="truncate"
                  style={{
                    fontFamily: 'JetBrains Mono',
                    fontSize: 9,
                    color: isActive ? '#38BDF8' : '#3A5A7A',
                    lineHeight: 1.3,
                  }}
                >
                  {l.protocol}
                </span>
              </div>
            </div>
            {isActive && (
              <div className="flex items-center gap-1 mt-1">
                <div
                  className="w-1.5 h-1.5 rounded-full animate-pulse"
                  style={{ background: '#38BDF8', boxShadow: '0 0 4px #38BDF8' }}
                />
                <span style={{ fontFamily: 'JetBrains Mono', fontSize: 9, color: '#38BDF880' }}>
                  ACTIVE
                </span>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
};
