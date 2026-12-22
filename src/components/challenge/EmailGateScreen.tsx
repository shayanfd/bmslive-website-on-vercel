import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { useChallengeStore } from '../../store/useChallengeStore';

export const EmailGateScreen: React.FC = () => {
  const { submitEmail, isSubmittingEmail } = useChallengeStore();
  const [email, setEmail] = useState('');
  const [name, setName] = useState('');
  const [optedIn, setOptedIn] = useState(true);
  const [error, setError] = useState('');

  const isValidEmail = (e: string) => e.includes('@') && e.includes('.');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isValidEmail(email)) {
      setError('Please enter a valid email address.');
      return;
    }
    setError('');
    await submitEmail(email, name, optedIn);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      transition={{ duration: 0.3 }}
      style={{
        maxWidth: 480,
        margin: '0 auto',
        padding: '48px 24px',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
      }}
    >
      {/* Trophy icon + text */}
      <div style={{ fontSize: 48, marginBottom: 16 }}>🎯</div>
      <h2 style={{
        fontFamily: 'Space Grotesk',
        fontSize: 26,
        fontWeight: 700,
        color: '#E8F4FF',
        marginBottom: 8,
        textAlign: 'center',
      }}>
        Almost there!
      </h2>
      <p style={{
        fontFamily: 'DM Sans',
        fontSize: 14,
        color: '#6B8FAB',
        textAlign: 'center',
        marginBottom: 32,
        lineHeight: 1.6,
      }}>
        Enter your email to reveal your score, tier, and download your certificate.
      </p>

      {/* Form card */}
      <form
        onSubmit={handleSubmit}
        style={{
          width: '100%',
          background: '#0C1120',
          border: '1px solid #1E3A5F',
          borderRadius: 12,
          padding: '24px',
          display: 'flex',
          flexDirection: 'column',
          gap: 16,
        }}
      >
        {/* Name */}
        <div>
          <label htmlFor="challenge-name" style={{ fontFamily: 'DM Sans', fontSize: 12, color: '#6B8FAB', display: 'block', marginBottom: 6 }}>
            Name <span style={{ color: 'var(--text-muted)' }}>(optional)</span>
          </label>
          <input
            id="challenge-name"
            type="text"
            autoComplete="name"
            value={name}
            onChange={e => setName(e.target.value)}
            placeholder="Your name"
            style={{
              width: '100%',
              background: '#080E1C',
              border: '1px solid #1A2740',
              borderRadius: 8,
              padding: '10px 14px',
              fontFamily: 'DM Sans',
              fontSize: 14,
              color: '#E8F4FF',
              outline: 'none',
            }}
          />
        </div>

        {/* Email */}
        <div>
          <label htmlFor="challenge-email" style={{ fontFamily: 'DM Sans', fontSize: 12, color: '#6B8FAB', display: 'block', marginBottom: 6 }}>
            Email <span style={{ color: '#FF3B3B' }}>*</span>
          </label>
          <input
            id="challenge-email"
            type="email"
            autoComplete="email"
            value={email}
            onChange={e => { setEmail(e.target.value); setError(''); }}
            placeholder="you@company.com"
            required
            style={{
              width: '100%',
              background: '#080E1C',
              border: `1px solid ${error ? '#FF3B3B' : '#1A2740'}`,
              borderRadius: 8,
              padding: '10px 14px',
              fontFamily: 'DM Sans',
              fontSize: 14,
              color: '#E8F4FF',
              outline: 'none',
            }}
          />
          {error && (
            <div style={{ fontFamily: 'DM Sans', fontSize: 12, color: '#FF3B3B', marginTop: 4 }}>{error}</div>
          )}
        </div>

        {/* Newsletter opt-in */}
        <label style={{
          display: 'flex',
          alignItems: 'flex-start',
          gap: 10,
          cursor: 'pointer',
        }}>
          <input
            type="checkbox"
            checked={optedIn}
            onChange={e => setOptedIn(e.target.checked)}
            style={{ width: 16, height: 16, flexShrink: 0, marginTop: 2, accentColor: '#00E5FF', cursor: 'pointer' }}
          />
          <span style={{ fontFamily: 'DM Sans', fontSize: 12, color: '#6B8FAB', lineHeight: 1.5 }}>
            Send me BMS engineering tips and course updates (unsubscribe anytime)
          </span>
        </label>

        {/* Submit */}
        <button
          type="submit"
          disabled={isSubmittingEmail}
          style={{
            background: isSubmittingEmail ? 'rgba(0,229,255,0.06)' : 'rgba(0,229,255,0.12)',
            border: '1px solid #00E5FF',
            color: '#00E5FF',
            fontFamily: 'Space Grotesk',
            fontSize: 15,
            fontWeight: 700,
            padding: '13px 24px',
            borderRadius: 8,
            cursor: isSubmittingEmail ? 'wait' : 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 8,
          }}
        >
          {isSubmittingEmail ? (
            <>
              <span style={{
                width: 14, height: 14,
                border: '2px solid #00E5FF',
                borderTopColor: 'transparent',
                borderRadius: '50%',
                display: 'inline-block',
                animation: 'spin 0.8s linear infinite',
              }} />
              Calculating your score...
            </>
          ) : (
            'Reveal My Results →'
          )}
        </button>
      </form>

      <p style={{
        fontFamily: 'DM Sans',
        fontSize: 11,
        color: 'var(--text-muted)',
        textAlign: 'center',
        marginTop: 16,
        lineHeight: 1.5,
      }}>
        Your email is used only to send your results and, if opted in, occasional engineering content.
        No spam. No selling. Unsubscribe anytime.
      </p>
    </motion.div>
  );
};
