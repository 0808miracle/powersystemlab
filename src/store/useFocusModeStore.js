/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { create } from 'zustand';
import confetti from 'canvas-confetti';

export function fireTripConfetti() {
  try {
    confetti({
      particleCount: 65,
      spread: 60,
      origin: { y: 0.45 },
      colors: ['#EF4444', '#F59E0B', '#3B82F6', '#10B981', '#FBBF24', '#A855F7'],
      disableForReducedMotion: true
    });
  } catch (e) {
    // Canvas confetti silent fallback
  }
}

export const useFocusModeStore = create((set, get) => ({
  isFocusActive: false,
  focusLabId: '',
  faultText: 'Injecting 120A...',
  phase: 'idle', // 'idle' | 'injecting' | 'tripped' | 'cleared'
  tripTitle: 'TRIPPED in 0.42s - MAGNETIC',
  tripMechanism: 'MAGNETIC',
  tripSubtitle: 'Instantaneous Solenoid Clearing',
  badges: [],
  subtransientText: '',
  peakText: '',
  shakeActive: false,
  replayFn: null,
  timerId: null,

  // Start focus mode injection
  startFocusInjection: ({
    labId = '',
    faultText = 'Injecting Fault Current...',
    tripTitle = 'TRIPPED',
    tripMechanism = 'MAGNETIC',
    tripSubtitle = '',
    badges = [],
    subtransientText = '',
    peakText = '',
    replayFn = null,
    autoTripAfterMs = null, // if specified, auto transitions to tripped after this time
    onAutoExpand = null
  }) => {
    // Clear any previous timer
    const prevTimer = get().timerId;
    if (prevTimer) clearTimeout(prevTimer);

    set({
      isFocusActive: true,
      focusLabId: labId,
      faultText,
      phase: 'injecting',
      tripTitle,
      tripMechanism,
      tripSubtitle,
      badges,
      subtransientText,
      peakText,
      replayFn,
      shakeActive: false,
      timerId: null
    });

    // Optional automated transition from injection to tripped state
    if (autoTripAfterMs && autoTripAfterMs > 0) {
      setTimeout(() => {
        get().markTripped({
          tripTitle,
          tripMechanism,
          tripSubtitle,
          badges,
          subtransientText,
          peakText,
          autoExpandAfterMs: 2500,
          onAutoExpand
        });
      }, autoTripAfterMs);
    }
  },

  // Mark tripped / cleared with shake, confetti, and 2.5s auto-expand
  markTripped: ({
    tripTitle,
    tripMechanism,
    tripSubtitle,
    badges,
    subtransientText,
    peakText,
    autoExpandAfterMs = 2500,
    onAutoExpand = null
  } = {}) => {
    // Trigger 100ms breaker trip shake
    set((s) => ({
      phase: 'tripped',
      shakeActive: true,
      tripTitle: tripTitle || s.tripTitle,
      tripMechanism: tripMechanism || s.tripMechanism,
      tripSubtitle: tripSubtitle || s.tripSubtitle,
      badges: badges || s.badges,
      subtransientText: subtransientText || s.subtransientText,
      peakText: peakText || s.peakText
    }));

    setTimeout(() => {
      set({ shakeActive: false });
    }, 150);

    // Fire celebratory / trip electrical confetti
    fireTripConfetti();

    // Auto-expand timer for 2.5s
    const prevTimer = get().timerId;
    if (prevTimer) clearTimeout(prevTimer);

    const timer = setTimeout(() => {
      if (typeof onAutoExpand === 'function') {
        onAutoExpand();
      }
      set({ isFocusActive: false, phase: 'idle', timerId: null });
    }, autoExpandAfterMs);

    set({ timerId: timer });
  },

  // Dismiss focus mode immediately and open Results
  dismissFocus: (onDismiss) => {
    const prevTimer = get().timerId;
    if (prevTimer) clearTimeout(prevTimer);
    if (typeof onDismiss === 'function') {
      onDismiss();
    }
    set({ isFocusActive: false, phase: 'idle', timerId: null });
  },

  // Replay animation
  replay: () => {
    const fn = get().replayFn;
    if (typeof fn === 'function') {
      fn();
    }
  }
}));
