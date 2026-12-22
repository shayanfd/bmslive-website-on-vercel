import React from 'react';

/** Keeps one failing tool (or a failed download) from blanking the whole site. */
export class ErrorBoundary extends React.Component<{ children: React.ReactNode }, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <div role="alert" style={{ minHeight: '50vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 16, fontFamily: 'DM Sans, sans-serif', color: 'var(--text-secondary)' }}>
        <p>This tool could not be loaded.</p>
        <button onClick={() => window.location.reload()} style={{ padding: '10px 20px', borderRadius: 8, border: '1px solid #00FF88', color: '#00FF88', fontWeight: 600 }}>
          Reload the page
        </button>
      </div>
    );
  }
}
