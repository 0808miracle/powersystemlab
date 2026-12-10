/**
 * Synthesized Web Audio API Acoustics for Industrial Motor Control:
 * - Contactor mechanical clack on energization / Star-Delta switchover
 * - Subtle pitch-ramping induction motor hum proportional to RPM
 * - Fault trip alarm buzzer
 */

let audioCtx = null;
let humOsc = null;
let humGain = null;

function ensureCtx() {
  if (typeof window === 'undefined') return null;
  if (!audioCtx) {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return null;
    audioCtx = new Ctx();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

export function playContactorClack(isMuted = false) {
  if (isMuted) return;
  const ctx = ensureCtx();
  if (!ctx) return;
  try {
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(160, now);
    osc.frequency.exponentialRampToValueAtTime(55, now + 0.045);
    gain.gain.setValueAtTime(0.18, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.05);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.055);
  } catch {}
}

export function playTripBuzzer(isMuted = false) {
  if (isMuted) return;
  const ctx = ensureCtx();
  if (!ctx) return;
  try {
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(420, now);
    osc.frequency.setValueAtTime(340, now + 0.12);
    gain.gain.setValueAtTime(0.1, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.28);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.3);
  } catch {}
}

export function updateMotorHum(rpm = 0, isRunning = false, isMuted = false) {
  if (isMuted || !isRunning || rpm <= 10) {
    if (humGain && audioCtx) {
      humGain.gain.setTargetAtTime(0, audioCtx.currentTime, 0.06);
    }
    return;
  }
  const ctx = ensureCtx();
  if (!ctx) return;
  try {
    if (!humOsc) {
      humOsc = ctx.createOscillator();
      humGain = ctx.createGain();
      humOsc.type = 'sine';
      humGain.gain.value = 0;
      humOsc.connect(humGain);
      humGain.connect(ctx.destination);
      humOsc.start();
    }
    const targetFreq = 50 + (rpm / 1500) * 110;
    humOsc.frequency.setTargetAtTime(targetFreq, ctx.currentTime, 0.08);
    humGain.gain.setTargetAtTime(0.025, ctx.currentTime, 0.08);
  } catch {}
}
