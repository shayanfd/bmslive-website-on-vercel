import React, { useState } from 'react';
import { GLOSSARY } from '../../data/glossary';

export const GlossaryTooltip: React.FC<{ term: string }> = ({ term }) => {
  const [open, setOpen] = useState(false);
  const content = GLOSSARY[term];
  if (!content) return null;
  return (
    <span className="relative inline-block ml-1">
      <button
        onMouseEnter={() => setOpen(true)}
        onMouseLeave={() => setOpen(false)}
        onFocus={() => setOpen(true)}
        onBlur={() => setOpen(false)}
        onClick={() => setOpen(true)}
        className="hit-area text-xs rounded-full w-4 h-4 inline-flex items-center justify-center cursor-help"
        style={{ background: 'rgba(56,189,248,0.15)', color: '#38BDF8', fontFamily: 'DM Sans', fontSize: 10 }}
        aria-label={`Info about ${term}`}
      >ℹ</button>
      {open && (
        <div
          role="tooltip"
          className="glossary-pop absolute z-50 bottom-6 left-0 w-64 p-3 rounded-lg text-xs leading-relaxed"
          style={{ background: '#111827', border: '1px solid #1E3A5F', color: '#E8F4FF', fontFamily: 'DM Sans', boxShadow: '0 8px 32px rgba(0,0,0,0.6)' }}
        >
          <strong style={{ color: '#38BDF8' }}>{term}</strong><br />
          {content}
        </div>
      )}
    </span>
  );
};
