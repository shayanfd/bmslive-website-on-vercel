import { create } from 'zustand';
import { CHALLENGE_QUESTIONS } from '../data/challengeQuestions';
import {
  computeTotalScore,
  getTier,
  analyzeCategoryPerformance,
  type UserAnswer,
  type CategoryPerformance,
  type ScoreTier,
} from '../utils/challengeScoring';
import {
  saveProgress,
  loadProgress,
  clearProgress,
  markCompleted,
  type SavedProgress,
} from '../utils/challengePersistence';
import { submitChallengeEmail } from '../utils/challengeEmailIntegration';

// generateCertificateId is a tiny function — inline it here to keep
// certificateGenerator.ts fully dynamic-importable for jsPDF code-splitting.
function generateCertificateId(): { full: string; short: string } {
  const year = new Date().getFullYear();
  const bytes = new Uint8Array(4);
  crypto.getRandomValues(bytes);
  const hex = Array.from(bytes).map(b => b.toString(16).padStart(2, '0')).join('').toUpperCase();
  return { full: `BMS-${year}-${hex}`, short: hex };
}

export type ChallengeScreen = 'landing' | 'instructions' | 'question' | 'email_gate' | 'results';

interface StoredCertificate {
  id: string;
  shortId: string;
  recipientName: string;
  score: number;
  tier: string;
  issueDate: string;
  email: string;
  categoryBreakdown: CategoryPerformance[];
}

interface ChallengeStore {
  isOpen: boolean;
  screen: ChallengeScreen;
  currentQuestionIndex: number;
  answers: Record<string, UserAnswer>;
  hasSubmittedCurrentQuestion: boolean;

  // Post-submission data
  userEmail: string;
  userName: string;
  optedIn: boolean;
  finalScore: number;
  tier: ScoreTier | null;
  categoryPerformance: CategoryPerformance[];
  certificate: StoredCertificate | null;

  // Resume flow
  savedProgress: SavedProgress | null;

  // Loading state
  isSubmittingEmail: boolean;

  // Actions
  openChallenge: () => void;
  closeChallenge: () => void;
  startChallenge: () => void;
  beginQuestions: () => void;
  setAnswer: (questionId: string, answer: UserAnswer) => void;
  submitCurrentQuestion: () => void;
  goNext: () => void;
  goPrev: () => void;
  submitEmail: (email: string, name: string, optedIn: boolean) => Promise<void>;
  downloadCertificate: () => Promise<void>;
  shareOnLinkedIn: () => void;
  resetChallenge: () => void;
  resumeFromSaved: () => void;
  discardSaved: () => void;
}

export const useChallengeStore = create<ChallengeStore>((set, get) => ({
  isOpen: false,
  screen: 'landing',
  currentQuestionIndex: 0,
  answers: {},
  hasSubmittedCurrentQuestion: false,
  userEmail: '',
  userName: '',
  optedIn: false,
  finalScore: 0,
  tier: null,
  categoryPerformance: [],
  certificate: null,
  savedProgress: loadProgress(),
  isSubmittingEmail: false,

  openChallenge: () => set({ isOpen: true, screen: 'landing', savedProgress: loadProgress() }),
  closeChallenge: () => set({ isOpen: false }),

  startChallenge: () => set({ screen: 'instructions' }),
  beginQuestions: () => set({ screen: 'question', answers: {}, currentQuestionIndex: 0, hasSubmittedCurrentQuestion: false }),

  setAnswer: (questionId, answer) => {
    set(s => ({ answers: { ...s.answers, [questionId]: answer } }));
  },

  submitCurrentQuestion: () => {
    const { currentQuestionIndex, answers } = get();
    set({ hasSubmittedCurrentQuestion: true });
    saveProgress(answers, currentQuestionIndex);
  },

  goNext: () => {
    const { currentQuestionIndex } = get();
    if (currentQuestionIndex >= CHALLENGE_QUESTIONS.length - 1) {
      set({ screen: 'email_gate', hasSubmittedCurrentQuestion: false });
    } else {
      set({ currentQuestionIndex: currentQuestionIndex + 1, hasSubmittedCurrentQuestion: false });
    }
  },

  goPrev: () => {
    const { currentQuestionIndex } = get();
    if (currentQuestionIndex > 0) {
      set({ currentQuestionIndex: currentQuestionIndex - 1, hasSubmittedCurrentQuestion: true });
    }
  },

  submitEmail: async (email, name, optedIn) => {
    set({ isSubmittingEmail: true, userEmail: email, userName: name, optedIn });
    const { answers } = get();
    const score = computeTotalScore(CHALLENGE_QUESTIONS, answers);
    const tier = getTier(score);
    const catPerf = analyzeCategoryPerformance(answers);
    const { full: certId, short: shortId } = generateCertificateId();
    const issueDate = new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
    const displayName = name || email.split('@')[0];
    const cert: StoredCertificate = {
      id: certId,
      shortId,
      recipientName: displayName,
      score,
      tier: tier.tier,
      issueDate,
      email,
      categoryBreakdown: catPerf,
    };

    // Fire-and-forget email — don't block results
    submitChallengeEmail({
      email,
      name: displayName,
      score,
      tier: tier.tier,
      categoryPerformance: catPerf,
      certificateId: certId,
      optedIntoNewsletter: optedIn,
    });

    markCompleted();
    clearProgress();
    set({
      isSubmittingEmail: false,
      screen: 'results',
      finalScore: score,
      tier,
      categoryPerformance: catPerf,
      certificate: cert,
    });
  },

  downloadCertificate: async () => {
    const { certificate } = get();
    if (!certificate) return;
    const { generateCertificatePdf } = await import('../utils/certificateGenerator');
    await generateCertificatePdf({
      recipientName: certificate.recipientName,
      score: certificate.score,
      tier: certificate.tier,
      issueDate: certificate.issueDate,
      certificateId: certificate.id,
      shortId: certificate.shortId,
    });
  },

  shareOnLinkedIn: () => {
    const { finalScore, tier } = get();
    const text = `I scored ${finalScore}/100 on the BMS Engineer Challenge — ranking as ${tier?.tier || 'a BMS Engineer'}.\n\nA free 10-scenario diagnostic test for EV battery engineers. Genuinely educational.\n\nTake it yourself: https://bmslive.vercel.app\n\n#EV #BatteryManagement #ElectricVehicles #BMSEngineering`;
    const url = `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent('https://bmslive.vercel.app')}&summary=${encodeURIComponent(text)}`;
    window.open(url, '_blank', 'width=600,height=600');
  },

  resetChallenge: () => {
    clearProgress();
    set({
      screen: 'landing',
      currentQuestionIndex: 0,
      answers: {},
      hasSubmittedCurrentQuestion: false,
      finalScore: 0,
      tier: null,
      categoryPerformance: [],
      certificate: null,
      savedProgress: null,
    });
  },

  resumeFromSaved: () => {
    const { savedProgress } = get();
    if (!savedProgress) return;
    set({
      answers: savedProgress.answers,
      currentQuestionIndex: savedProgress.currentQuestionIndex,
      screen: 'question',
      // Progress is saved on submit, so the saved question is already answered
      hasSubmittedCurrentQuestion: true,
      savedProgress: null,
    });
  },

  discardSaved: () => {
    clearProgress();
    set({ savedProgress: null, screen: 'instructions' });
  },
}));
