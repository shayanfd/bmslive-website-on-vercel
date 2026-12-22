import React from 'react';
import { motion } from 'framer-motion';
import { useChallengeStore } from '../../store/useChallengeStore';

const formats = [
  {
    type: 'Multiple Choice',
    icon: '◉',
    color: '#38BDF8',
    desc: 'Select one correct answer from four options. One click to select, then Submit.',
  },
  {
    type: 'Numerical',
    icon: '#',
    color: '#00FF88',
    desc: 'Enter a number. A range is accepted — show your work mentally first.',
  },
  {
    type: 'Multi-Select',
    icon: '☑',
    color: '#FFB800',
    desc: 'Select all that apply. Correct selections earn points; wrong selections deduct half.',
  },
];

const rules = [
  'Each question is worth 10 points (100 total).',
  'You can go back to any previous question.',
  'Progress is saved automatically — close and resume anytime within 7 days.',
  'Explanations appear after you submit each answer.',
  'Your score and certificate are revealed after entering your email at the end.',
];

export const InstructionsScreen: React.FC = () => {
  const { beginQuestions } = useChallengeStore();

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      transition={{ duration: 0.3 }}
      style={{
        maxWidth: 600,
        margin: '0 auto',
        padding: '40px 24px',
      }}
    >
      <h2 style={{
        fontFamily: 'Space Grotesk',
        fontSize: 24,
        fontWeight: 700,
        color: '#E8F4FF',
        marginBottom: 8,
        textAlign: 'center',
      }}>
        How It Works
      </h2>
      <p style={{ fontFamily: 'DM Sans', fontSize: 13, color: '#6B8FAB', textAlign: 'center', marginBottom: 28 }}>
        Three question formats. Ten scenarios. Instant feedback.
      </p>

      {/* Question formats */}
      <div style={{ marginBottom: 28 }}>
        <div style={{ fontFamily: 'DM Sans', fontSize: 11, color: 'var(--text-muted)', letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: 12 }}>
          Question Formats
        </div>
        {formats.map((f, i) => (
          <div
            key={i}
            style={{
              display: 'flex', gap: 14, alignItems: 'flex-start',
              background: '#0C1120',
              border: '1px solid #1A2740',
              borderRadius: 8,
              padding: '12px 16px',
              marginBottom: 8,
            }}
          >
            <span style={{ fontFamily: 'JetBrains Mono', fontSize: 18, color: f.color, flexShrink: 0, lineHeight: 1.4 }}>{f.icon}</span>
            <div>
              <div style={{ fontFamily: 'DM Sans', fontSize: 13, fontWeight: 700, color: '#E8F4FF', marginBottom: 3 }}>{f.type}</div>
              <div style={{ fontFamily: 'DM Sans', fontSize: 12, color: '#6B8FAB', lineHeight: 1.5 }}>{f.desc}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Rules */}
      <div style={{ marginBottom: 32 }}>
        <div style={{ fontFamily: 'DM Sans', fontSize: 11, color: 'var(--text-muted)', letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: 12 }}>
          Rules
        </div>
        {rules.map((rule, i) => (
          <div key={i} style={{ display: 'flex', gap: 10, marginBottom: 8, alignItems: 'flex-start' }}>
            <span style={{ fontFamily: 'JetBrains Mono', fontSize: 11, color: '#00E5FF', flexShrink: 0, marginTop: 2 }}>→</span>
            <span style={{ fontFamily: 'DM Sans', fontSize: 13, color: '#B0C8DC', lineHeight: 1.5 }}>{rule}</span>
          </div>
        ))}
      </div>

      <button
        onClick={beginQuestions}
        style={{
          width: '100%',
          background: 'linear-gradient(135deg, rgba(0,255,136,0.15), rgba(0,229,255,0.1))',
          border: '1px solid #00FF88',
          color: '#00FF88',
          fontFamily: 'Space Grotesk',
          fontSize: 15,
          fontWeight: 700,
          padding: '13px 24px',
          borderRadius: 10,
          cursor: 'pointer',
          letterSpacing: '0.02em',
        }}
      >
        Begin Question 1 →
      </button>
    </motion.div>
  );
};
