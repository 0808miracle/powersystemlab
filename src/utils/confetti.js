import confetti from 'canvas-confetti';

export function fireLabCompletionConfetti(labName = 'Lab') {
  try {
    // Primary burst from center
    confetti({
      particleCount: 80,
      spread: 70,
      origin: { y: 0.6 },
      colors: ['#10B981', '#3B82F6', '#F59E0B', '#EF4444', '#8B5CF6', '#EC4899'],
      disableForReducedMotion: true
    });

    // Secondary cannons from left & right corners
    setTimeout(() => {
      confetti({
        particleCount: 50,
        angle: 60,
        spread: 55,
        origin: { x: 0, y: 0.7 },
        colors: ['#F59E0B', '#10B981', '#60A5FA']
      });
      confetti({
        particleCount: 50,
        angle: 120,
        spread: 55,
        origin: { x: 1, y: 0.7 },
        colors: ['#EC4899', '#8B5CF6', '#34D399']
      });
    }, 200);
  } catch (err) {
    console.warn('Confetti effect failed to fire:', err);
  }
}
