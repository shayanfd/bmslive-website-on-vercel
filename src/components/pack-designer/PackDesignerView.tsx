import React from 'react';
import { useBmsStore } from '../../store/useBmsStore';
import { StepTabs } from './StepTabs';
import { Step1CellSelection } from './Step1CellSelection';
import { Step2Topology } from './Step2Topology';
import { Step3BmsConfig } from './Step3BmsConfig';
import { Step4Validation } from './Step4Validation';
import { Step5HandOff } from './Step5HandOff';
import { ComputedSpecsBar } from './ComputedSpecsBar';

function renderStep(step: number) {
  switch (step) {
    case 1: return <Step1CellSelection />;
    case 2: return <Step2Topology />;
    case 3: return <Step3BmsConfig />;
    case 4: return <Step4Validation />;
    case 5: return <Step5HandOff />;
    default: return <Step1CellSelection />;
  }
}

export const PackDesignerView: React.FC = () => {
  const packDesigner = useBmsStore(s => s.packDesigner);
  const { currentStep } = packDesigner;

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        minHeight: 'calc(100vh - 48px)',
        background: 'var(--bg-deep)',
      }}
    >
      {/* Step tabs */}
      <StepTabs />

      {/* Step content */}
      <div style={{ flex: 1, overflowY: 'auto', padding: '20px 24px 80px' }}>
        <div style={{ maxWidth: 1200, margin: '0 auto' }}>
          {renderStep(currentStep)}
        </div>
      </div>

      {/* Pinned specs bar */}
      <ComputedSpecsBar />
    </div>
  );
};
