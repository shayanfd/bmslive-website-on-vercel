import React, { useEffect, useRef } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useChallengeStore } from '../../store/useChallengeStore';
import { LandingScreen } from './LandingScreen';
import { InstructionsScreen } from './InstructionsScreen';
import { QuestionScreen } from './QuestionScreen';
import { EmailGateScreen } from './EmailGateScreen';
import { ResultsScreen } from './ResultsScreen';

export const ChallengeView: React.FC = () => {
  const { isOpen, screen, closeChallenge } = useChallengeStore();
  const dialogRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isOpen) return;
    const opener = document.activeElement as HTMLElement | null;
    const pageOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    dialogRef.current?.focus();
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') closeChallenge(); };
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = pageOverflow;
      opener?.focus();
    };
  }, [isOpen, closeChallenge]);

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          key="challenge-overlay"
          ref={dialogRef}
          role="dialog"
          aria-modal="true"
          aria-label="BMS Engineer Challenge"
          tabIndex={-1}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
          style={{
            position: 'fixed', inset: 0, zIndex: 60, outline: 'none',
            background: '#080E1C',
            overflowY: 'auto',
            display: 'flex',
            flexDirection: 'column',
          }}
        >
          {/* Sticky header bar */}
          <div style={{
            position: 'sticky', top: 0, zIndex: 10,
            display: 'flex', justifyContent: 'space-between', alignItems: 'center',
            padding: '12px 20px',
            background: 'rgba(8,14,28,0.95)',
            borderBottom: '1px solid #1E3A5F',
            backdropFilter: 'blur(8px)',
          }}>
            <div style={{ fontFamily: 'JetBrains Mono', fontSize: 11, color: '#00E5FF', letterSpacing: '0.1em' }}>
              🏆 BMS ENGINEER CHALLENGE
            </div>
            {screen !== 'results' && (
              <button
                onClick={closeChallenge}
                style={{
                  background: 'transparent',
                  border: '1px solid #1E3A5F',
                  color: 'var(--text-muted)',
                  fontFamily: 'DM Sans',
                  fontSize: 11,
                  padding: '4px 12px',
                  borderRadius: 6,
                  cursor: 'pointer',
                }}
              >
                ✕ Exit Challenge
              </button>
            )}
          </div>

          {/* Screen content */}
          <div style={{ flex: 1 }}>
            <AnimatePresence mode="wait">
              {screen === 'landing' && <LandingScreen key="landing" />}
              {screen === 'instructions' && <InstructionsScreen key="instructions" />}
              {screen === 'question' && <QuestionScreen key="question" />}
              {screen === 'email_gate' && <EmailGateScreen key="email" />}
              {screen === 'results' && <ResultsScreen key="results" />}
            </AnimatePresence>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
