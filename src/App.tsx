import { lazy, Suspense, useEffect, useState } from 'react';
import './index.css';
import { Header } from './components/layout/Header';
import { CellGrid } from './components/simulator/CellGrid';
import { MetricsPanel } from './components/simulator/MetricsPanel';
import { FaultConsole } from './components/simulator/FaultConsole';
import { ScenarioPanel } from './components/simulator/ScenarioPanel';
import { CourseCtaPanel } from './components/cta/CourseCtaPanel';
import { ErrorBoundary } from './components/layout/ErrorBoundary';
import { TICK_MS, useBmsStore } from './store/useBmsStore';
import { useChallengeStore } from './store/useChallengeStore';

// Everything outside the live simulator is downloaded only when it is opened
const WaveformChart = lazy(() => import('./components/simulator/WaveformChart').then(m => ({ default: m.WaveformChart })));
const BmsCalculatorView = lazy(() => import('./components/calculator/BmsCalculatorView').then(m => ({ default: m.BmsCalculatorView })));
const PackDesignerView = lazy(() => import('./components/pack-designer/PackDesignerView').then(m => ({ default: m.PackDesignerView })));
const PowertrainView = lazy(() => import('./components/powertrain/PowertrainView').then(m => ({ default: m.PowertrainView })));
const DegradationReference = lazy(() => import('./components/reference/DegradationReference').then(m => ({ default: m.DegradationReference })));
const CcsSimulatorPanel = lazy(() => import('./components/ccs/CcsSimulatorPanel').then(m => ({ default: m.CcsSimulatorPanel })));
const ChallengeView = lazy(() => import('./components/challenge/ChallengeView').then(m => ({ default: m.ChallengeView })));

const Loading = ({ height }: { height: number | string }) => (
  <div role="status" style={{ minHeight: height, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)', fontFamily: 'JetBrains Mono, monospace', fontSize: 12 }}>
    Loading…
  </div>
);

/** True from the first time `open` is true, so an overlay stays mounted for its exit animation. */
function useHasOpened(open: boolean): boolean {
  const [opened, setOpened] = useState(open);
  if (open && !opened) setOpened(true);
  return opened || open;
}

function App() {
  const tick = useBmsStore(s => s.tick);
  const activeView = useBmsStore(s => s.activeView);
  const showCcs = useHasOpened(useBmsStore(s => s.ccsOpen));
  const showChallenge = useHasOpened(useChallengeStore(s => s.isOpen));

  useEffect(() => {
    // Phones repaint less often but run the same number of steps, so scenarios play at the same speed
    const ticksPerFrame = window.innerWidth < 768 ? 2 : 1;
    const id = setInterval(() => {
      // The Challenge covers the whole page, so there is nothing to simulate behind it
      if (useChallengeStore.getState().isOpen) return;
      for (let i = 0; i < ticksPerFrame; i++) tick();
    }, TICK_MS * ticksPerFrame);
    return () => clearInterval(id);
  }, [tick]);

  return (
    <div style={{ background: 'var(--bg-deep)', minHeight: '100vh' }}>
      {/* Scan line effect */}
      <div className="scanline" />

      <Header />

      <ErrorBoundary key={activeView}>
      <Suspense fallback={<Loading height="70vh" />}>
      {activeView === 'degradation_ref' ? (
        <DegradationReference />
      ) : activeView === 'pack_designer' ? (
        <PackDesignerView />
      ) : activeView === 'calculator' ? (
        <BmsCalculatorView />
      ) : activeView === 'powertrain' ? (
        <PowertrainView />
      ) : (
        <div className="max-w-screen-xl mx-auto px-5 py-5 flex flex-col gap-0">

          {/* ── Section: Live Monitor ── */}
          <div className="section-divider"><h2>Live Monitor</h2></div>

          <div className="grid grid-cols-1 lg:grid-cols-[1fr_1fr_280px] gap-4">
            {/* Cell Array */}
            <div className="bms-panel bms-panel-green p-5">
              <div style={{
                display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                marginBottom: 16,
              }}>
                <span style={{
                  fontFamily: 'JetBrains Mono, monospace', fontSize: 10, fontWeight: 600,
                  letterSpacing: '0.1em', textTransform: 'uppercase', color: 'var(--text-secondary)',
                }}>Cell Array</span>
                <span style={{
                  fontFamily: 'JetBrains Mono, monospace', fontSize: 10,
                  color: 'var(--text-muted)',
                  padding: '2px 8px', borderRadius: 4,
                  background: 'var(--bg-card)', border: '1px solid var(--border-dim)',
                }}>4×6 · 24 cells</span>
              </div>
              <CellGrid />
            </div>

            {/* Metrics */}
            <div className="bms-panel bms-panel-blue p-5">
              <div style={{
                fontFamily: 'JetBrains Mono, monospace', fontSize: 10, fontWeight: 600,
                letterSpacing: '0.1em', textTransform: 'uppercase', color: 'var(--text-secondary)',
                marginBottom: 16,
              }}>Live Metrics</div>
              <MetricsPanel />
            </div>

            {/* Fault Console */}
            <div className="bms-panel bms-panel-red p-5 flex flex-col">
              <div style={{
                fontFamily: 'JetBrains Mono, monospace', fontSize: 10, fontWeight: 600,
                letterSpacing: '0.1em', textTransform: 'uppercase', color: 'var(--text-secondary)',
                marginBottom: 16,
              }}>Fault Console</div>
              <FaultConsole />
            </div>
          </div>

          {/* ── Section: Scenarios ── */}
          <div className="section-divider" style={{ marginTop: 28 }}><h2>Fault Scenarios</h2></div>

          <div className="bms-panel bms-panel-amber p-5">
            <ScenarioPanel />
          </div>

          {/* ── Section: Waveform ── */}
          <div className="section-divider" style={{ marginTop: 28 }}><h2>Waveform</h2></div>

          <Suspense fallback={<Loading height={271} />}>
            <WaveformChart />
          </Suspense>

          {/* CTA */}
          <div style={{ marginTop: 32 }}>
            <CourseCtaPanel />
          </div>
        </div>
      )}
      </Suspense>
      </ErrorBoundary>

      <footer className="border-t mt-8 py-4 text-center text-xs" style={{ borderColor: 'var(--border-dim)', color: 'var(--text-muted)', fontFamily: 'DM Sans' }}>
        BMS Live · Interactive Battery Management System Simulator · shayanev.com
      </footer>

      {/* CCS Protocol Walkthrough overlay */}
      {showCcs && <Suspense fallback={null}><CcsSimulatorPanel /></Suspense>}

      {/* BMS Engineer Challenge overlay */}
      {showChallenge && <Suspense fallback={null}><ChallengeView /></Suspense>}
    </div>
  );
}

export default App;
