import { create } from 'zustand';
import quizzesData from '../data/quizzes.json';
import { LAB_XP_CONFIG } from '../core/learning/progressConfig.js';
import { useLabStore } from './useLabStore.js';
import { trackGaEvent } from '../utils/analytics.js';

// Helper to shuffle and pick N random items
function getRandomQuestions(bank = [], count = 10) {
  if (!bank || bank.length === 0) return [];
  const shuffled = [...bank].sort(() => 0.5 - Math.random());
  return shuffled.slice(0, Math.min(count, shuffled.length));
}

export const useQuizStore = create((set, get) => {
  // Load saved certificates from localStorage
  const savedCerts = (() => {
    try {
      const raw = localStorage.getItem('power_lab_certificates');
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  })();

  const savedUser = (() => {
    try {
      return localStorage.getItem('power_lab_user_name') || 'Electrical Engineer';
    } catch {
      return 'Electrical Engineer';
    }
  })();

  return {
    isDrawerOpen: false,
    activeLabId: null,
    questions: [],
    currentIndex: 0,
    selectedAnswers: {}, // { [questionId]: optionIndex }
    isSubmitted: false,
    score: 0,
    scorePercent: 0,
    showCertModal: false,
    earnedCertificates: savedCerts,
    userName: savedUser,

    setUserName: (name) => {
      try {
        localStorage.setItem('power_lab_user_name', name);
      } catch (e) {
        console.error(e);
      }
      set({ userName: name });
    },

    openQuiz: (labId) => {
      const bank = quizzesData[labId] || quizzesData['fuse_lab'] || [];
      const selectedQuestions = getRandomQuestions(bank, 10);
      set({
        isDrawerOpen: true,
        activeLabId: labId,
        questions: selectedQuestions,
        currentIndex: 0,
        selectedAnswers: {},
        isSubmitted: false,
        score: 0,
        scorePercent: 0,
        showCertModal: false
      });
    },

    closeQuiz: () => {
      set({ isDrawerOpen: false });
    },

    selectAnswer: (questionId, optionIndex) => {
      const state = get();
      if (state.isSubmitted) return;
      set({
        selectedAnswers: {
          ...state.selectedAnswers,
          [questionId]: optionIndex
        }
      });
    },

    nextQuestion: () => {
      const state = get();
      if (state.currentIndex < state.questions.length - 1) {
        set({ currentIndex: state.currentIndex + 1 });
      }
    },

    prevQuestion: () => {
      const state = get();
      if (state.currentIndex > 0) {
        set({ currentIndex: state.currentIndex - 1 });
      }
    },

    goToQuestion: (index) => {
      set({ currentIndex: index });
    },

    submitQuiz: () => {
      const state = get();
      if (state.questions.length === 0) return;

      let correctCount = 0;
      state.questions.forEach((q) => {
        if (state.selectedAnswers[q.id] === q.correct) {
          correctCount++;
        }
      });

      const total = state.questions.length;
      const scorePct = Math.round((correctCount / total) * 100);
      const passed = scorePct >= 80;

      if (passed && state.activeLabId) {
        // Also ensure lab is completed in lab store
        useLabStore.getState().completeLab(state.activeLabId);
        trackGaEvent('quiz_passed', { lab_id: state.activeLabId, score_pct: scorePct });
      }
      trackGaEvent('quiz_submitted', { lab_id: state.activeLabId, score_pct: scorePct, passed });

      set({
        isSubmitted: true,
        score: correctCount,
        scorePercent: scorePct,
        showCertModal: passed
      });
    },

    restartQuiz: () => {
      const state = get();
      if (!state.activeLabId) return;
      const bank = quizzesData[state.activeLabId] || quizzesData['fuse_lab'] || [];
      set({
        questions: getRandomQuestions(bank, 10),
        currentIndex: 0,
        selectedAnswers: {},
        isSubmitted: false,
        score: 0,
        scorePercent: 0,
        showCertModal: false
      });
    },

    closeCertModal: () => {
      set({ showCertModal: false });
    },

    openCertModal: () => {
      set({ showCertModal: true });
    },

    saveCertificate: (certData) => {
      const state = get();
      const existingIdx = state.earnedCertificates.findIndex(
        (c) => c.labId === certData.labId
      );

      let updated;
      if (existingIdx >= 0) {
        updated = [...state.earnedCertificates];
        updated[existingIdx] = certData;
      } else {
        updated = [certData, ...state.earnedCertificates];
      }

      try {
        localStorage.setItem('power_lab_certificates', JSON.stringify(updated));
      } catch (e) {
        console.error(e);
      }

      set({ earnedCertificates: updated });
    }
  };
});
