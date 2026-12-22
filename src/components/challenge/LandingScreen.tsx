import React from 'react';
import { motion } from 'framer-motion';
import { useChallengeStore } from '../../store/useChallengeStore';

const ResumePrompt: React.FC = () => {
  const { savedProgress, resumeFromSaved, discardSaved } = useChallengeStore();
  if (!savedProgress) return null;
  const questionNum = savedProgress.currentQuestionIndex + 1;

  return (
    <motion.div
      initial={{ opacity: 0, y: -8 }}
      animate={{ opacity: 1, y: 0 }}
      style={{
        background: 'rgba(0,229,255,0.06)',
        border: '1px solid rgba(0,229,255,0.3)',
        borderRadius: 10,
        padding: '14px 18px',
        marginBottom: 20,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: 12,
        flexWrap: 'wrap',
      }}
    >
      <div style={{ fontFamily: 'DM Sans', fontSize: 13, color: '#E8F4FF' }}>
        📋 You have a challenge in progress (Q{questionNum}/10).
      </div>
      <div style={{ display: 'flex', gap: 8 }}>
        <button
          onClick={resumeFromSaved}
          style={{
            background: 'rgba(0,229,255,0.15)',
            border: '1px solid #00E5FF',
            color: '#00E5FF',
            fontFamily: 'DM Sans',
            fontSize: 12,
            fontWeight: 700,
            padding: '6px 14px',
            borderRadius: 6,
            cursor: 'pointer',
          }}
        >
          Resume →
        </button>
        <button
          onClick={discardSaved}
          style={{
            background: 'transparent',
            border: '1px solid #1E3A5F',
            color: 'var(--text-muted)',
            fontFamily: 'DM Sans',
            fontSize: 12,
            padding: '6px 14px',
            borderRadius: 6,
            cursor: 'pointer',
          }}
        >
          Start Over
        </button>
      </div>
    </motion.div>
  );
};

export const LandingScreen: React.FC = () => {
  const { startChallenge, savedProgress } = useChallengeStore();

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      transition={{ duration: 0.3 }}
      style={{
        maxWidth: 640,
        margin: '0 auto',
        padding: '48px 24px',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        textAlign: 'center',
      }}
    >
      {/* Trophy icon */}
      <div style={{ fontSize: 56, marginBottom: 16 }}>🏆</div>

      {/* Title */}
      <h1 style={{
        fontFamily: 'Space Grotesk',
        fontSize: 32,
        fontWeight: 700,
        color: '#E8F4FF',
        marginBottom: 8,
        lineHeight: 1.2,
      }}>
        BMS Engineer Challenge
      </h1>

      <p style={{
        fontFamily: 'DM Sans',
        fontSize: 15,
        color: '#6B8FAB',
        marginBottom: 28,
        lineHeight: 1.6,
      }}>
        10 real-world battery engineering scenarios. Find out where you stand.
      </p>

      {/* Feature bullets */}
      <div style={{
        background: '#0C1120',
        border: '1px solid #1E3A5F',
        borderRadius: 12,
        padding: '20px 24px',
        marginBottom: 24,
        width: '100%',
        textAlign: 'left',
      }}>
        {[
          { icon: '⚡', text: '10 diagnostic scenarios — SOC, thermal, safety, charging, pack design' },
          { icon: '🎯', text: 'Scored 0–100 with instant explanations after each question' },
          { icon: '📄', text: 'Downloadable PDF certificate based on your result tier' },
          { icon: '🔗', text: 'LinkedIn share card to show your engineer rank' },
          { icon: '⏱', text: 'Takes about 15 minutes. No time limit.' },
        ].map((item, i) => (
          <div key={i} style={{ display: 'flex', gap: 12, alignItems: 'flex-start', marginBottom: i < 4 ? 12 : 0 }}>
            <span style={{ fontSize: 16, flexShrink: 0 }}>{item.icon}</span>
            <span style={{ fontFamily: 'DM Sans', fontSize: 13, color: '#B0C8DC', lineHeight: 1.5 }}>{item.text}</span>
          </div>
        ))}
      </div>

      {/* Resume prompt (if saved progress) */}
      {savedProgress && <div style={{ width: '100%' }}><ResumePrompt /></div>}

      {/* CTA */}
      <button
        onClick={startChallenge}
        style={{
          background: 'linear-gradient(135deg, rgba(0,255,136,0.15), rgba(0,229,255,0.15))',
          border: '1px solid #00FF88',
          color: '#00FF88',
          fontFamily: 'Space Grotesk',
          fontSize: 16,
          fontWeight: 700,
          padding: '14px 40px',
          borderRadius: 10,
          cursor: 'pointer',
          marginBottom: 12,
          width: '100%',
          letterSpacing: '0.02em',
        }}
      >
        Start the Challenge →
      </button>

      <p style={{ fontFamily: 'DM Sans', fontSize: 11, color: 'var(--text-muted)' }}>
        No signup required to take it.
      </p>
    </motion.div>
  );
};
