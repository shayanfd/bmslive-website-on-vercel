import React, { useEffect, useRef, useState } from 'react';
import { motion, useMotionValue, animate } from 'framer-motion';
import { useChallengeStore } from '../../store/useChallengeStore';
import { CHALLENGE_QUESTIONS } from '../../data/challengeQuestions';
import { CATEGORY_COLORS } from '../../data/categoryLabels';
import { scoreQuestion, getRecommendedModules } from '../../utils/challengeScoring';

// ---- Animated score counter ----
const AnimatedScore: React.FC<{ target: number }> = ({ target }) => {
  const motionVal = useMotionValue(0);
  const [display, setDisplay] = useState(0);
  const controlsRef = useRef<ReturnType<typeof animate> | null>(null);

  useEffect(() => {
    controlsRef.current = animate(motionVal, target, {
      duration: 1.5,
      ease: 'easeOut',
      onUpdate: v => setDisplay(Math.round(v)),
    });
    return () => controlsRef.current?.stop();
  }, [target, motionVal]);

  return (
    <span style={{
      fontFamily: 'Space Grotesk',
      fontSize: 72,
      fontWeight: 800,
      color: '#00FF88',
      lineHeight: 1,
    }}>
      {display}
    </span>
  );
};

// ---- Category performance bar ----
const CategoryBar: React.FC<{
  label: string;
  percentage: number;
  strength: 'strong' | 'moderate' | 'weak';
  color: string;
  delay: number;
}> = ({ label, percentage, strength, color, delay }) => {
  const strengthLabel = strength === 'strong' ? '↑ Strong' : strength === 'moderate' ? '→ Moderate' : '↓ Needs work';
  const strengthColor = strength === 'strong' ? '#00FF88' : strength === 'moderate' ? '#FFB800' : '#FF3B3B';

  return (
    <div style={{ marginBottom: 14 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 5 }}>
        <span style={{ fontFamily: 'DM Sans', fontSize: 13, color: '#E8F4FF' }}>{label}</span>
        <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
          <span style={{ fontFamily: 'JetBrains Mono', fontSize: 12, color: color }}>{percentage}%</span>
          <span style={{ fontFamily: 'DM Sans', fontSize: 11, color: strengthColor }}>{strengthLabel}</span>
        </div>
      </div>
      <div style={{ height: 6, background: '#0C1120', borderRadius: 3, overflow: 'hidden' }}>
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${percentage}%` }}
          transition={{ duration: 0.7, delay, ease: 'easeOut' }}
          style={{ height: '100%', background: color, borderRadius: 3 }}
        />
      </div>
    </div>
  );
};

// ---- Answer review row ----
const AnswerReviewRow: React.FC<{
  question: (typeof CHALLENGE_QUESTIONS)[0];
  answer: ReturnType<typeof useChallengeStore.getState>['answers'][string] | undefined;
}> = ({ question, answer }) => {
  const [expanded, setExpanded] = useState(false);
  const points = answer ? scoreQuestion(question, answer) : 0;
  const isCorrect = points === question.pointsMax;
  const isPartial = points > 0 && points < question.pointsMax;

  // Build answer summary text
  let answerText = 'Not answered';
  if (answer) {
    if (question.type === 'multiple_choice' && answer.optionId) {
      const opt = question.options?.find(o => o.id === answer.optionId);
      answerText = opt ? `${answer.optionId.toUpperCase()}) ${opt.label}` : answer.optionId;
    } else if (question.type === 'numerical' && answer.numericalValue) {
      answerText = `${answer.numericalValue} ${question.numericalAnswer?.unit ?? ''}`;
    } else if (question.type === 'multi_select' && answer.optionIds?.length) {
      answerText = answer.optionIds.map(id => id.toUpperCase()).join(', ');
    }
  }

  return (
    <div style={{
      border: '1px solid #1A2740',
      borderRadius: 8,
      marginBottom: 8,
      overflow: 'hidden',
    }}>
      {/* Collapsed row */}
      <button
        onClick={() => setExpanded(!expanded)}
        style={{
          width: '100%',
          display: 'flex',
          alignItems: 'center',
          gap: 12,
          padding: '11px 14px',
          background: '#0C1120',
          border: 'none',
          cursor: 'pointer',
          textAlign: 'left',
        }}
      >
        <span style={{ fontFamily: 'JetBrains Mono', fontSize: 11, color: 'var(--text-muted)', flexShrink: 0 }}>
          Q{question.number}
        </span>
        <span style={{ fontFamily: 'DM Sans', fontSize: 13, color: '#E8F4FF', flex: 1, overflow: 'hidden', whiteSpace: 'nowrap', textOverflow: 'ellipsis' }}>
          {question.questionText.slice(0, 60)}...
        </span>
        <span style={{
          fontFamily: 'JetBrains Mono',
          fontSize: 12,
          fontWeight: 700,
          color: isCorrect ? '#00FF88' : isPartial ? '#FFB800' : '#FF3B3B',
          flexShrink: 0,
        }}>
          {isCorrect ? '✓ +10' : isPartial ? `~ +${points}` : '✗ 0'}
        </span>
        <span style={{ color: 'var(--text-muted)', fontSize: 10 }}>{expanded ? '▲' : '▼'}</span>
      </button>

      {/* Expanded content */}
      {expanded && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          style={{ padding: '14px 16px', background: '#080E1C', borderTop: '1px solid #1A2740' }}
        >
          <div style={{ marginBottom: 8 }}>
            <span style={{ fontFamily: 'DM Sans', fontSize: 11, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.08em' }}>Question</span>
            <p style={{ fontFamily: 'DM Sans', fontSize: 13, color: '#B0C8DC', lineHeight: 1.6, marginTop: 4 }}>{question.questionText}</p>
          </div>
          <div style={{ marginBottom: 8 }}>
            <span style={{ fontFamily: 'DM Sans', fontSize: 11, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.08em' }}>Your Answer</span>
            <p style={{ fontFamily: 'DM Sans', fontSize: 13, color: isCorrect ? '#00FF88' : isPartial ? '#FFB800' : '#FF3B3B', marginTop: 4 }}>
              {answerText}
            </p>
          </div>
          <div>
            <span style={{ fontFamily: 'DM Sans', fontSize: 11, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.08em' }}>Explanation</span>
            <p style={{ fontFamily: 'DM Sans', fontSize: 13, color: '#B0C8DC', lineHeight: 1.6, marginTop: 4 }}>{question.explanation}</p>
          </div>
        </motion.div>
      )}
    </div>
  );
};

// ---- Main Results Screen ----
export const ResultsScreen: React.FC = () => {
  const {
    finalScore,
    tier,
    categoryPerformance,
    answers,
    certificate,
    downloadCertificate,
    shareOnLinkedIn,
    resetChallenge,
    closeChallenge,
  } = useChallengeStore();

  const recommendedModules = getRecommendedModules(categoryPerformance);

  const copyLink = () => {
    navigator.clipboard.writeText('https://bmslive.vercel.app');
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      style={{ maxWidth: 700, margin: '0 auto', padding: '32px 24px 60px' }}
    >
      {/* Score reveal */}
      <div style={{ textAlign: 'center', marginBottom: 32 }}>
        <div style={{ fontFamily: 'DM Sans', fontSize: 12, color: 'var(--text-muted)', letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: 8 }}>
          Your Score
        </div>
        <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'center', gap: 6 }}>
          <AnimatedScore target={finalScore} />
          <span style={{ fontFamily: 'Space Grotesk', fontSize: 32, color: 'var(--text-muted)', paddingBottom: 10 }}>/100</span>
        </div>

        {/* Tier badge */}
        {tier && (
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 1.2, duration: 0.4 }}
            style={{ marginTop: 16 }}
          >
            <div style={{
              display: 'inline-block',
              fontFamily: 'Space Grotesk',
              fontSize: 22,
              fontWeight: 700,
              color: tier.color,
              border: `1px solid ${tier.color}60`,
              borderRadius: 8,
              padding: '6px 20px',
              background: `${tier.color}10`,
            }}>
              {tier.tier}
            </div>
            <p style={{ fontFamily: 'DM Sans', fontSize: 14, color: '#6B8FAB', marginTop: 8 }}>
              {tier.description}
            </p>
          </motion.div>
        )}

        {certificate && (
          <p style={{ fontFamily: 'JetBrains Mono', fontSize: 11, color: 'var(--text-muted)', marginTop: 8 }}>
            Certificate ID: {certificate.id}
          </p>
        )}
      </div>

      {/* Category performance */}
      <div style={{
        background: '#0C1120',
        border: '1px solid #1E3A5F',
        borderRadius: 12,
        padding: '20px',
        marginBottom: 24,
      }}>
        <div style={{ fontFamily: 'DM Sans', fontSize: 12, color: 'var(--text-muted)', letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: 16 }}>
          Performance by Category
        </div>
        {categoryPerformance.map((cat, i) => (
          <CategoryBar
            key={cat.category}
            label={cat.label}
            percentage={cat.percentage}
            strength={cat.strength}
            color={CATEGORY_COLORS[cat.category]}
            delay={i * 0.15}
          />
        ))}
      </div>

      {/* Recommended modules */}
      {recommendedModules.length > 0 && (
        <div style={{ marginBottom: 24 }}>
          <div style={{ fontFamily: 'DM Sans', fontSize: 12, color: 'var(--text-muted)', letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: 12 }}>
            Recommended Modules for You
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {recommendedModules.map(mod => (
              <a
                key={mod.number}
                href="https://shayanev.com"
                target="_blank"
                rel="noopener noreferrer"
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 12,
                  padding: '12px 16px',
                  background: '#0C1120',
                  border: '1px solid #1A2740',
                  borderRadius: 8,
                  textDecoration: 'none',
                }}
              >
                <span style={{
                  fontFamily: 'JetBrains Mono',
                  fontSize: 11,
                  color: '#00E5FF',
                  background: 'rgba(0,229,255,0.1)',
                  border: '1px solid rgba(0,229,255,0.3)',
                  borderRadius: 4,
                  padding: '2px 7px',
                  flexShrink: 0,
                }}>
                  M{mod.number}
                </span>
                <span style={{ fontFamily: 'DM Sans', fontSize: 13, color: '#E8F4FF', flex: 1 }}>{mod.name}</span>
                <span style={{ color: 'var(--text-muted)', fontSize: 12 }}>→</span>
              </a>
            ))}
          </div>
        </div>
      )}

      {/* Action buttons */}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, marginBottom: 32 }}>
        <button
          onClick={downloadCertificate}
          style={{
            flex: '1 1 180px',
            background: 'rgba(255,215,0,0.08)',
            border: '1px solid rgba(255,215,0,0.5)',
            color: '#FFD700',
            fontFamily: 'DM Sans',
            fontSize: 13,
            fontWeight: 700,
            padding: '11px 16px',
            borderRadius: 8,
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 6,
          }}
        >
          📄 Download Certificate
        </button>
        <button
          onClick={shareOnLinkedIn}
          style={{
            flex: '1 1 180px',
            background: 'rgba(10,102,194,0.12)',
            border: '1px solid rgba(10,102,194,0.5)',
            color: '#5B9BD5',
            fontFamily: 'DM Sans',
            fontSize: 13,
            fontWeight: 700,
            padding: '11px 16px',
            borderRadius: 8,
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 6,
          }}
        >
          🔗 Share on LinkedIn
        </button>
        <button
          onClick={copyLink}
          style={{
            flex: '1 1 140px',
            background: 'transparent',
            border: '1px solid #1E3A5F',
            color: '#6B8FAB',
            fontFamily: 'DM Sans',
            fontSize: 13,
            padding: '11px 16px',
            borderRadius: 8,
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 6,
          }}
        >
          📋 Copy Link
        </button>
      </div>

      {/* Answer review */}
      <div style={{ marginBottom: 32 }}>
        <div style={{ fontFamily: 'DM Sans', fontSize: 12, color: 'var(--text-muted)', letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: 12 }}>
          Answer Review
        </div>
        {CHALLENGE_QUESTIONS.map(q => (
          <AnswerReviewRow key={q.id} question={q} answer={answers[q.id]} />
        ))}
      </div>

      {/* Course CTA */}
      <div style={{
        background: 'linear-gradient(135deg, rgba(0,255,136,0.06), rgba(0,229,255,0.06))',
        border: '1px solid rgba(0,229,255,0.3)',
        borderRadius: 12,
        padding: '24px',
        textAlign: 'center',
        marginBottom: 20,
      }}>
        <div style={{ fontFamily: 'Space Grotesk', fontSize: 18, fontWeight: 700, color: '#E8F4FF', marginBottom: 8 }}>
          Ready to go deeper?
        </div>
        <p style={{ fontFamily: 'DM Sans', fontSize: 13, color: '#6B8FAB', marginBottom: 16, lineHeight: 1.6 }}>
          The full BMS Engineering course covers every topic in this challenge — with real hardware, firmware labs, and live simulations.
        </p>
        <a
          href="https://shayanev.com"
          target="_blank"
          rel="noopener noreferrer"
          style={{
            display: 'inline-block',
            background: 'rgba(0,255,136,0.12)',
            border: '1px solid #00FF88',
            color: '#00FF88',
            fontFamily: 'Space Grotesk',
            fontSize: 14,
            fontWeight: 700,
            padding: '11px 28px',
            borderRadius: 8,
            textDecoration: 'none',
          }}
        >
          Explore the Course →
        </a>
      </div>

      {/* Retake / close */}
      <div style={{ display: 'flex', gap: 10, justifyContent: 'center', flexWrap: 'wrap' }}>
        <button
          onClick={() => { resetChallenge(); }}
          style={{
            background: 'transparent',
            border: '1px solid #1E3A5F',
            color: 'var(--text-muted)',
            fontFamily: 'DM Sans',
            fontSize: 13,
            padding: '9px 20px',
            borderRadius: 8,
            cursor: 'pointer',
          }}
        >
          Retake Challenge
        </button>
        <button
          onClick={closeChallenge}
          style={{
            background: 'transparent',
            border: '1px solid #1E3A5F',
            color: 'var(--text-muted)',
            fontFamily: 'DM Sans',
            fontSize: 13,
            padding: '9px 20px',
            borderRadius: 8,
            cursor: 'pointer',
          }}
        >
          Back to Simulator
        </button>
      </div>
    </motion.div>
  );
};
