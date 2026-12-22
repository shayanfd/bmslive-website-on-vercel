import React, { useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useShallow } from 'zustand/react/shallow';
import { useBmsStore } from '../../store/useBmsStore';
import { CCS_MESSAGES } from '../../data/ccsProtocolData';
import { ProtocolStackDiagram } from './ProtocolStackDiagram';
import { MessageTimeline } from './MessageTimeline';
import { MessageDetailPanel } from './MessageDetailPanel';
import { CcsControls } from './CcsControls';

export const CcsSimulatorPanel: React.FC = () => {
  const { ccsOpen, ccsStep, ccsRunning, ccsSpeed, ccsStepMode, setCcsOpen, setCcsStep, setCcsRunning, setCcsSpeed, setCcsStepMode, advanceCcsStep } = useBmsStore(useShallow(s => ({
    ccsOpen: s.ccsOpen,
    ccsStep: s.ccsStep,
    ccsRunning: s.ccsRunning,
    ccsSpeed: s.ccsSpeed,
    ccsStepMode: s.ccsStepMode,
    setCcsOpen: s.setCcsOpen,
    setCcsStep: s.setCcsStep,
    setCcsRunning: s.setCcsRunning,
    setCcsSpeed: s.setCcsSpeed,
    setCcsStepMode: s.setCcsStepMode,
    advanceCcsStep: s.advanceCcsStep,
  })));

  // Animation engine
  useEffect(() => {
    if (!ccsRunning || ccsStepMode) return;
    const currentMessage = CCS_MESSAGES[ccsStep];
    if (!currentMessage) return;
    const delay = currentMessage.durationMs / ccsSpeed;
    const timer = setTimeout(() => {
      advanceCcsStep();
    }, delay);
    return () => clearTimeout(timer);
  }, [ccsRunning, ccsStep, ccsSpeed, ccsStepMode, advanceCcsStep]);

  const currentMsg = CCS_MESSAGES[ccsStep];
  const activeLayer = currentMsg?.layer ?? 1;

  const handleReset = () => {
    setCcsStep(0);
    setCcsRunning(false);
  };

  const handleStepModeToggle = () => {
    setCcsStepMode(!ccsStepMode);
    if (ccsRunning) setCcsRunning(false);
  };

  return (
    <AnimatePresence>
      {ccsOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            key="ccs-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={() => setCcsOpen(false)}
            style={{
              position: 'fixed',
              inset: 0,
              background: 'rgba(4,8,16,0.75)',
              zIndex: 49,
              backdropFilter: 'blur(2px)',
            }}
          />

          {/* Panel */}
          <motion.div
            key="ccs-panel"
            className="ccs-panel"
            role="dialog"
            aria-label="CCS protocol walkthrough"
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 28, stiffness: 260 }}
            style={{
              position: 'fixed',
              top: 0,
              right: 0,
              bottom: 0,
              width: '90vw',
              maxWidth: 1200,
              zIndex: 50,
              background: '#0C1120',
              borderLeft: '1px solid #1E3A5F',
              display: 'flex',
              flexDirection: 'column',
              overflow: 'hidden',
            }}
          >
            {/* Top bar */}
            <div
              className="flex items-center gap-3 px-5 py-3 flex-shrink-0"
              style={{
                background: '#080E1C',
                borderBottom: '1px solid #1E3A5F',
              }}
            >
              <div
                className="w-2 h-2 rounded-full animate-pulse"
                style={{ background: '#38BDF8', boxShadow: '0 0 6px #38BDF8', flexShrink: 0 }}
              />
              <div className="flex flex-col min-w-0">
                <span
                  style={{
                    fontFamily: 'JetBrains Mono',
                    fontSize: 12,
                    fontWeight: 700,
                    color: '#E8F4FF',
                    letterSpacing: '0.08em',
                    lineHeight: 1.2,
                  }}
                >
                  CCS PROTOCOL WALKTHROUGH
                </span>
                <span
                  style={{
                    fontFamily: 'JetBrains Mono',
                    fontSize: 9,
                    color: '#38BDF8',
                    letterSpacing: '0.06em',
                  }}
                >
                  ISO 15118-2 / DIN 70121 — 32 message exchanges
                </span>
              </div>
              <div className="flex items-center gap-2 ml-auto flex-shrink-0">
                <span
                  style={{
                    fontFamily: 'JetBrains Mono',
                    fontSize: 9,
                    color: '#3A5A7A',
                  }}
                >
                  Step {ccsStep + 1}/{CCS_MESSAGES.length}
                </span>
                <button
                  onClick={() => setCcsOpen(false)}
                  aria-label="Close walkthrough"
                  className="flex items-center justify-center w-7 h-7 rounded-lg"
                  style={{
                    background: 'rgba(255,255,255,0.05)',
                    border: '1px solid #1E3A5F',
                    color: '#5A7A9A',
                    fontSize: 14,
                    cursor: 'pointer',
                    fontFamily: 'sans-serif',
                  }}
                >
                  ✕
                </button>
              </div>
            </div>

            {/* Main content area */}
            <div className="flex flex-1 min-h-0">
              {/* LEFT: Protocol stack diagram — 28% */}
              <div
                className="ccs-stack flex flex-col"
                style={{
                  width: '28%',
                  minWidth: 180,
                  borderRight: '1px solid #1E3A5F',
                  background: '#090F1D',
                  padding: '12px 10px',
                  overflow: 'hidden',
                }}
              >
                <ProtocolStackDiagram activeLayer={activeLayer} />
              </div>

              {/* RIGHT: Timeline + detail — 72% */}
              <div className="ccs-main flex flex-1 min-w-0 min-h-0">
                {/* Timeline — fixed width */}
                <div
                  className="ccs-timeline"
                  style={{
                    width: 260,
                    flexShrink: 0,
                    borderRight: '1px solid #1E3A5F',
                    overflow: 'hidden',
                    display: 'flex',
                    flexDirection: 'column',
                  }}
                >
                  <div
                    className="px-3 py-2 text-xs uppercase tracking-widest flex-shrink-0"
                    style={{
                      fontFamily: 'DM Sans',
                      color: 'var(--text-muted)',
                      background: '#090F1D',
                      borderBottom: '1px solid #1E3A5F',
                    }}
                  >
                    Message Sequence
                  </div>
                  <div style={{ flex: 1, overflow: 'hidden', paddingTop: 4, paddingBottom: 4 }}>
                    <MessageTimeline
                      currentStep={ccsStep}
                      onSelectStep={(step) => {
                        setCcsStep(step);
                        if (ccsRunning) setCcsRunning(false);
                      }}
                    />
                  </div>
                </div>

                {/* Detail panel */}
                <div
                  style={{
                    flex: 1,
                    minWidth: 0,
                    overflow: 'hidden',
                    display: 'flex',
                    flexDirection: 'column',
                  }}
                >
                  <div
                    className="px-3 py-2 text-xs uppercase tracking-widest flex-shrink-0"
                    style={{
                      fontFamily: 'DM Sans',
                      color: 'var(--text-muted)',
                      background: '#090F1D',
                      borderBottom: '1px solid #1E3A5F',
                    }}
                  >
                    Message Detail
                  </div>
                  <div style={{ flex: 1, overflow: 'hidden' }}>
                    <MessageDetailPanel stepIndex={ccsStep} />
                  </div>
                </div>
              </div>
            </div>

            {/* Controls bar */}
            <div className="flex-shrink-0">
              <CcsControls
                currentStep={ccsStep}
                running={ccsRunning}
                speed={ccsSpeed}
                stepMode={ccsStepMode}
                onPlay={() => {
                  if (ccsStep >= CCS_MESSAGES.length - 1) {
                    setCcsStep(0);
                  }
                  setCcsRunning(true);
                }}
                onPause={() => setCcsRunning(false)}
                onReset={handleReset}
                onSpeedChange={setCcsSpeed}
                onStepModeToggle={handleStepModeToggle}
                onNextStep={advanceCcsStep}
              />
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};
