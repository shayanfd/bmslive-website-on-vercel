import React, { useState, useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useChallengeStore } from '../../store/useChallengeStore';
import { CHALLENGE_QUESTIONS } from '../../data/challengeQuestions';
import { CATEGORY_LABELS, CATEGORY_COLORS } from '../../data/categoryLabels';
import { scoreQuestion } from '../../utils/challengeScoring';
import type { UserAnswer } from '../../utils/challengeScoring';

// ---- Multiple Choice ----
const MultipleChoiceAnswer: React.FC<{
  question: (typeof CHALLENGE_QUESTIONS)[0];
  selected: string | undefined;
  submitted: boolean;
  onChange: (id: string) => void;
}> = ({ question, selected, submitted, onChange }) => {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
      {question.options?.map(opt => {
        const isSelected = selected === opt.id;
        const showCorrect = submitted && opt.isCorrect;
        const showWrong = submitted && isSelected && !opt.isCorrect;

        return (
          <motion.button
            key={opt.id}
            onClick={() => !submitted && onChange(opt.id)}
            whileHover={!submitted ? { scale: 1.01 } : {}}
            whileTap={!submitted ? { scale: 0.99 } : {}}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 12,
              padding: '12px 16px',
              borderRadius: 8,
              cursor: submitted ? 'default' : 'pointer',
              border: showCorrect
                ? '1px solid #00FF88'
                : showWrong
                ? '1px solid #FF3B3B'
                : isSelected
                ? '1px solid #00E5FF'
                : '1px solid #1A2740',
              background: showCorrect
                ? 'rgba(0,255,136,0.08)'
                : showWrong
                ? 'rgba(255,59,59,0.08)'
                : isSelected
                ? 'rgba(0,229,255,0.08)'
                : '#0C1120',
              textAlign: 'left',
              width: '100%',
            }}
          >
            <span style={{
              fontFamily: 'JetBrains Mono',
              fontSize: 12,
              color: showCorrect ? '#00FF88' : showWrong ? '#FF3B3B' : isSelected ? '#00E5FF' : 'var(--text-muted)',
              flexShrink: 0,
              fontWeight: 700,
            }}>
              {opt.id.toUpperCase()}
            </span>
            <span style={{ fontFamily: 'DM Sans', fontSize: 14, color: '#E8F4FF', lineHeight: 1.5 }}>
              {opt.label}
            </span>
            {showCorrect && <span style={{ marginLeft: 'auto', color: '#00FF88', flexShrink: 0 }}>✓</span>}
            {showWrong && <span style={{ marginLeft: 'auto', color: '#FF3B3B', flexShrink: 0 }}>✗</span>}
          </motion.button>
        );
      })}
    </div>
  );
};

// ---- Numerical Answer ----
const NumericalAnswer: React.FC<{
  question: (typeof CHALLENGE_QUESTIONS)[0];
  value: string;
  submitted: boolean;
  onChange: (v: string) => void;
}> = ({ question, value, submitted, onChange }) => {
  const na = question.numericalAnswer!;
  const parsedVal = parseFloat(value);
  const isInRange = !isNaN(parsedVal) && parsedVal >= na.correctMin && parsedVal <= na.correctMax;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        <input
          type="number"
          value={value}
          onChange={e => !submitted && onChange(e.target.value)}
          placeholder={na.placeholder}
          disabled={submitted}
          style={{
            flex: 1,
            background: '#0C1120',
            border: submitted
              ? isInRange ? '1px solid #00FF88' : '1px solid #FF3B3B'
              : '1px solid #1E3A5F',
            borderRadius: 8,
            padding: '12px 16px',
            fontFamily: 'JetBrains Mono',
            fontSize: 18,
            color: '#E8F4FF',
            outline: 'none',
          }}
        />
        <span style={{ fontFamily: 'DM Sans', fontSize: 14, color: '#6B8FAB', flexShrink: 0 }}>{na.unit}</span>
      </div>
      {na.hint && (
        <div style={{
          fontFamily: 'DM Sans',
          fontSize: 12,
          color: 'var(--text-muted)',
          fontStyle: 'italic',
          background: '#0A1525',
          border: '1px dashed #1E3A5F',
          borderRadius: 6,
          padding: '8px 12px',
        }}>
          {na.hint}
        </div>
      )}
      {submitted && (
        <div style={{
          fontFamily: 'DM Sans',
          fontSize: 13,
          color: isInRange ? '#00FF88' : '#FF3B3B',
          display: 'flex',
          alignItems: 'center',
          gap: 8,
        }}>
          {isInRange ? '✓ Correct' : `✗ Correct range: ${na.correctMin}–${na.correctMax} ${na.unit}`}
        </div>
      )}
    </div>
  );
};

// ---- Multi-Select Answer ----
const MultiSelectAnswer: React.FC<{
  question: (typeof CHALLENGE_QUESTIONS)[0];
  selected: string[];
  submitted: boolean;
  onChange: (ids: string[]) => void;
}> = ({ question, selected, submitted, onChange }) => {
  const toggle = (id: string) => {
    if (submitted) return;
    onChange(selected.includes(id) ? selected.filter(s => s !== id) : [...selected, id]);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
      {question.options?.map(opt => {
        const isSelected = selected.includes(opt.id);
        const showCorrect = submitted && opt.isCorrect;
        const showWrong = submitted && isSelected && !opt.isCorrect;
        const showMissed = submitted && !isSelected && opt.isCorrect;

        return (
          <motion.button
            key={opt.id}
            onClick={() => toggle(opt.id)}
            whileHover={!submitted ? { scale: 1.01 } : {}}
            style={{
              display: 'flex',
              alignItems: 'flex-start',
              gap: 12,
              padding: '12px 16px',
              borderRadius: 8,
              cursor: submitted ? 'default' : 'pointer',
              border: showCorrect
                ? '1px solid #00FF88'
                : showWrong
                ? '1px solid #FF3B3B'
                : showMissed
                ? '1px solid rgba(0,255,136,0.3)'
                : isSelected
                ? '1px solid #00E5FF'
                : '1px solid #1A2740',
              background: showCorrect
                ? 'rgba(0,255,136,0.08)'
                : showWrong
                ? 'rgba(255,59,59,0.08)'
                : showMissed
                ? 'rgba(0,255,136,0.04)'
                : isSelected
                ? 'rgba(0,229,255,0.08)'
                : '#0C1120',
              textAlign: 'left',
              width: '100%',
            }}
          >
            {/* Checkbox indicator */}
            <div style={{
              width: 16,
              height: 16,
              flexShrink: 0,
              marginTop: 2,
              borderRadius: 4,
              border: isSelected ? 'none' : '1px solid #334E68',
              background: isSelected
                ? (submitted && !opt.isCorrect ? '#FF3B3B' : '#00E5FF')
                : 'transparent',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}>
              {isSelected && <span style={{ color: '#080E1C', fontSize: 11, fontWeight: 900 }}>✓</span>}
            </div>
            <span style={{ fontFamily: 'DM Sans', fontSize: 14, color: '#E8F4FF', lineHeight: 1.5 }}>
              {opt.label}
            </span>
            {showMissed && (
              <span style={{ marginLeft: 'auto', fontFamily: 'DM Sans', fontSize: 11, color: 'rgba(0,255,136,0.6)', flexShrink: 0 }}>
                (should select)
              </span>
            )}
          </motion.button>
        );
      })}
      <div style={{ fontFamily: 'DM Sans', fontSize: 11, color: 'var(--text-muted)', fontStyle: 'italic', paddingTop: 4 }}>
        Select all that apply
      </div>
    </div>
  );
};

// ---- Main Question Screen ----
export const QuestionScreen: React.FC = () => {
  const {
    currentQuestionIndex,
    answers,
    hasSubmittedCurrentQuestion,
    setAnswer,
    submitCurrentQuestion,
    goNext,
    goPrev,
  } = useChallengeStore();

  const question = CHALLENGE_QUESTIONS[currentQuestionIndex];

  // Local answer state before committing to store
  const [localOptionId, setLocalOptionId] = useState<string | undefined>(undefined);
  const [localOptionIds, setLocalOptionIds] = useState<string[]>([]);
  const [localNumerical, setLocalNumerical] = useState<string>('');

  // On question change, restore from store if already answered
  useEffect(() => {
    const stored = answers[question.id];
    if (stored) {
      setLocalOptionId(stored.optionId);
      setLocalOptionIds(stored.optionIds ?? []);
      setLocalNumerical(stored.numericalValue ?? '');
    } else {
      setLocalOptionId(undefined);
      setLocalOptionIds([]);
      setLocalNumerical('');
    }
  }, [question.id, answers]);

  const hasAnswer = question.type === 'multiple_choice'
    ? !!localOptionId
    : question.type === 'numerical'
    ? localNumerical.trim() !== '' && !isNaN(parseFloat(localNumerical))
    : localOptionIds.length > 0;

  const currentAnswer: UserAnswer = {
    questionId: question.id,
    optionId: localOptionId,
    optionIds: localOptionIds,
    numericalValue: localNumerical,
  };

  const pointsEarned = hasSubmittedCurrentQuestion
    ? scoreQuestion(question, answers[question.id] ?? currentAnswer)
    : null;

  const catColor = CATEGORY_COLORS[question.category];
  const progress = (currentQuestionIndex / CHALLENGE_QUESTIONS.length) * 100;

  const handleSubmit = () => {
    setAnswer(question.id, currentAnswer);
    submitCurrentQuestion();
  };

  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={question.id}
        initial={{ opacity: 0, x: 40 }}
        animate={{ opacity: 1, x: 0 }}
        exit={{ opacity: 0, x: -40 }}
        transition={{ duration: 0.25 }}
        style={{ maxWidth: 680, margin: '0 auto', padding: '24px 24px 40px' }}
      >
        {/* Progress bar */}
        <div style={{ marginBottom: 20 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
            <span style={{ fontFamily: 'DM Sans', fontSize: 11, color: 'var(--text-muted)' }}>
              Question {currentQuestionIndex + 1} of {CHALLENGE_QUESTIONS.length}
            </span>
            <span style={{ fontFamily: 'JetBrains Mono', fontSize: 11, color: '#00E5FF' }}>
              {Math.round(progress)}% complete
            </span>
          </div>
          <div style={{ height: 4, background: '#0C1120', borderRadius: 2, overflow: 'hidden' }}>
            <div style={{
              height: '100%',
              width: `${progress}%`,
              background: '#00E5FF',
              borderRadius: 2,
              transition: 'width 0.4s ease',
            }} />
          </div>
        </div>

        {/* Category badge + difficulty */}
        <div style={{ display: 'flex', gap: 8, alignItems: 'center', marginBottom: 16 }}>
          <span style={{
            fontFamily: 'DM Sans',
            fontSize: 11,
            fontWeight: 700,
            color: catColor,
            background: `${catColor}18`,
            border: `1px solid ${catColor}50`,
            borderRadius: 4,
            padding: '2px 8px',
          }}>
            {CATEGORY_LABELS[question.category]}
          </span>
          <span style={{
            fontFamily: 'DM Sans',
            fontSize: 11,
            color: 'var(--text-muted)',
            textTransform: 'capitalize',
          }}>
            {question.difficulty}
          </span>
          <span style={{ fontFamily: 'DM Sans', fontSize: 11, color: 'var(--text-muted)', marginLeft: 'auto' }}>
            Module {question.courseModuleNumber}: {question.courseModuleName}
          </span>
        </div>

        {/* Context note */}
        {question.contextNote && (
          <div style={{
            background: 'rgba(56,189,248,0.06)',
            border: '1px solid rgba(56,189,248,0.2)',
            borderRadius: 6,
            padding: '10px 14px',
            marginBottom: 14,
            fontFamily: 'DM Sans',
            fontSize: 12,
            color: '#6B8FAB',
            fontStyle: 'italic',
            lineHeight: 1.5,
          }}>
            {question.contextNote}
          </div>
        )}

        {/* Question text */}
        <div style={{
          fontFamily: 'DM Sans',
          fontSize: 17,
          fontWeight: 600,
          color: '#E8F4FF',
          lineHeight: 1.6,
          marginBottom: 24,
        }}>
          {question.questionText}
        </div>

        {/* Answer interface */}
        {question.type === 'multiple_choice' && (
          <MultipleChoiceAnswer
            question={question}
            selected={localOptionId}
            submitted={hasSubmittedCurrentQuestion}
            onChange={setLocalOptionId}
          />
        )}
        {question.type === 'numerical' && (
          <NumericalAnswer
            question={question}
            value={localNumerical}
            submitted={hasSubmittedCurrentQuestion}
            onChange={setLocalNumerical}
          />
        )}
        {question.type === 'multi_select' && (
          <MultiSelectAnswer
            question={question}
            selected={localOptionIds}
            submitted={hasSubmittedCurrentQuestion}
            onChange={setLocalOptionIds}
          />
        )}

        {/* Explanation (shown after submit) */}
        {hasSubmittedCurrentQuestion && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            style={{
              marginTop: 20,
              background: '#0A1525',
              border: '1px solid #1E3A5F',
              borderRadius: 8,
              padding: '14px 16px',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
              <span style={{ fontFamily: 'DM Sans', fontSize: 11, fontWeight: 700, color: '#00E5FF', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
                Explanation
              </span>
              {pointsEarned !== null && (
                <span style={{
                  fontFamily: 'JetBrains Mono',
                  fontSize: 13,
                  color: pointsEarned === 10 ? '#00FF88' : pointsEarned > 0 ? '#FFB800' : '#FF3B3B',
                  fontWeight: 700,
                }}>
                  +{pointsEarned} pts
                </span>
              )}
            </div>
            <p style={{ fontFamily: 'DM Sans', fontSize: 13, color: '#B0C8DC', lineHeight: 1.7, margin: 0 }}>
              {question.explanation}
            </p>
          </motion.div>
        )}

        {/* Navigation */}
        <div style={{ display: 'flex', gap: 10, marginTop: 24, alignItems: 'center' }}>
          <button
            onClick={goPrev}
            disabled={currentQuestionIndex === 0}
            style={{
              background: 'transparent',
              border: '1px solid #1E3A5F',
              color: currentQuestionIndex === 0 ? '#1E3A5F' : '#6B8FAB',
              fontFamily: 'DM Sans',
              fontSize: 13,
              padding: '10px 18px',
              borderRadius: 8,
              cursor: currentQuestionIndex === 0 ? 'not-allowed' : 'pointer',
            }}
          >
            ← Back
          </button>

          <div style={{ flex: 1 }} />

          {!hasSubmittedCurrentQuestion ? (
            <button
              onClick={handleSubmit}
              disabled={!hasAnswer}
              style={{
                background: hasAnswer ? 'rgba(0,255,136,0.12)' : 'transparent',
                border: `1px solid ${hasAnswer ? '#00FF88' : '#1E3A5F'}`,
                color: hasAnswer ? '#00FF88' : '#1E3A5F',
                fontFamily: 'Space Grotesk',
                fontSize: 14,
                fontWeight: 700,
                padding: '10px 24px',
                borderRadius: 8,
                cursor: hasAnswer ? 'pointer' : 'not-allowed',
              }}
            >
              Submit Answer
            </button>
          ) : (
            <button
              onClick={goNext}
              style={{
                background: 'rgba(0,229,255,0.1)',
                border: '1px solid #00E5FF',
                color: '#00E5FF',
                fontFamily: 'Space Grotesk',
                fontSize: 14,
                fontWeight: 700,
                padding: '10px 24px',
                borderRadius: 8,
                cursor: 'pointer',
              }}
            >
              {currentQuestionIndex === CHALLENGE_QUESTIONS.length - 1 ? 'See Results →' : 'Next →'}
            </button>
          )}
        </div>
      </motion.div>
    </AnimatePresence>
  );
};
