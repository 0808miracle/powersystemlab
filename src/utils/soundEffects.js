/**
 * Web Audio API & Web Vibration API Haptics Physics Feedback Utility
 * Compliant with browser autoplay policy (AudioContext unlocked on user interaction)
 */

import { useAudioStore } from '../store/useAudioStore.js';

let audioCtx = null;
let userHasInteracted = false;

// Unlock AudioContext on first user interaction per browser autoplay policies
if (typeof window !== 'undefined') {
  const unlockAudio = () => {
    userHasInteracted = true;
    if (audioCtx && audioCtx.state === 'suspended') {
      audioCtx.resume();
    }
  };
  window.addEventListener('click', unlockAudio, { capture: true, passive: true });
  window.addEventListener('touchstart', unlockAudio, { capture: true, passive: true });
  window.addEventListener('keydown', unlockAudio, { capture: true, passive: true });
}

function getAudioContext() {
  if (typeof window === 'undefined') return null;
  if (!audioCtx) {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (AudioContextClass) {
      audioCtx = new AudioContextClass();
    }
  }
  if (audioCtx && audioCtx.state === 'suspended' && userHasInteracted) {
    audioCtx.resume();
  }
  return audioCtx;
}

/**
 * Play Haptic Vibration based on physics result:
 * - Thermal Trip (Slow heating): navigator.vibrate([200, 100, 200])
 * - Magnetic Trip (Instant short-circuit): navigator.vibrate(50)
 * - Breaker Fail / Explosion: navigator.vibrate([100, 50, 100, 50, 400])
 * - Normal Operation (No Trip): navigator.vibrate(10)
 */
export function playHapticFeedback(type = 'normal') {
  if (typeof navigator === 'undefined' || !navigator.vibrate) return;
  try {
    switch (type) {
      case 'thermal':
        navigator.vibrate([200, 100, 200]);
        break;
      case 'magnetic':
      case 'instant':
      case 'relay':
        navigator.vibrate(50);
        break;
      case 'fail':
      case 'explosion':
        navigator.vibrate([100, 50, 100, 50, 400]);
        break;
      case 'normal':
      default:
        navigator.vibrate(10);
        break;
    }
  } catch (e) {
    // Ignore vibration errors on unsupported devices
  }
}

/**
 * Play Synthesized Web Audio Sound Effects:
 * - 'clack': Mechanical breaker tripping (MCB, MCCB, ACB, Relay, RCD)
 * - 'fuse_pop': High-voltage / low-voltage fuse link arc vaporization
 * - 'explosion': Breaker failure / arc blast
 */
export function playSoundEffect(soundType = 'clack') {
  const isMuted = useAudioStore.getState().isMuted;
  if (isMuted) return;

  const ctx = getAudioContext();
  if (!ctx || ctx.state !== 'running') return;

  const now = ctx.currentTime;

  if (soundType === 'fuse_pop') {
    // Fuse Pop: White noise transient burst + low-frequency pressure pop
    const bufferSize = Math.floor(ctx.sampleRate * 0.08); // 80ms
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.2));
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buffer;

    const noiseFilter = ctx.createBiquadFilter();
    noiseFilter.type = 'bandpass';
    noiseFilter.frequency.setValueAtTime(1200, now);
    noiseFilter.Q.setValueAtTime(1.5, now);

    const noiseGain = ctx.createGain();
    noiseGain.gain.setValueAtTime(0.45, now);
    noiseGain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);

    noise.connect(noiseFilter);
    noiseFilter.connect(noiseGain);
    noiseGain.connect(ctx.destination);

    // Low sub pop
    const subOsc = ctx.createOscillator();
    subOsc.type = 'sine';
    subOsc.frequency.setValueAtTime(180, now);
    subOsc.frequency.exponentialRampToValueAtTime(40, now + 0.07);

    const subGain = ctx.createGain();
    subGain.gain.setValueAtTime(0.5, now);
    subGain.gain.exponentialRampToValueAtTime(0.001, now + 0.07);

    subOsc.connect(subGain);
    subGain.connect(ctx.destination);

    noise.start(now);
    subOsc.start(now);
    subOsc.stop(now + 0.08);
  } else if (soundType === 'explosion' || soundType === 'fail') {
    // Explosion / Breaker Fail: Heavy noise shockwave + low rumble
    const bufferSize = Math.floor(ctx.sampleRate * 0.35);
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.3));
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(800, now);
    filter.frequency.exponentialRampToValueAtTime(80, now + 0.35);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.7, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.35);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);

    noise.start(now);
  } else {
    // Mechanical Clack: Crisp double click/clack (Spring release + main contact latch)
    const osc1 = ctx.createOscillator();
    osc1.type = 'triangle';
    osc1.frequency.setValueAtTime(800, now);
    osc1.frequency.exponentialRampToValueAtTime(150, now + 0.03);

    const gain1 = ctx.createGain();
    gain1.gain.setValueAtTime(0.35, now);
    gain1.gain.exponentialRampToValueAtTime(0.001, now + 0.03);

    osc1.connect(gain1);
    gain1.connect(ctx.destination);

    // 2nd delayed clack
    const osc2 = ctx.createOscillator();
    osc2.type = 'square';
    osc2.frequency.setValueAtTime(450, now + 0.012);
    osc2.frequency.exponentialRampToValueAtTime(80, now + 0.05);

    const filter2 = ctx.createBiquadFilter();
    filter2.type = 'lowpass';
    filter2.frequency.setValueAtTime(1400, now + 0.012);

    const gain2 = ctx.createGain();
    gain2.gain.setValueAtTime(0.4, now + 0.012);
    gain2.gain.exponentialRampToValueAtTime(0.001, now + 0.05);

    osc2.connect(filter2);
    filter2.connect(gain2);
    gain2.connect(ctx.destination);

    osc1.start(now);
    osc1.stop(now + 0.03);
    osc2.start(now + 0.012);
    osc2.stop(now + 0.05);
  }
}

/**
 * Combined Haptics & Sound Handler for Fault Injection
 */
export function triggerPhysicsFeedback(resultType = 'normal', labType = 'mcb') {
  playHapticFeedback(resultType);

  if (resultType === 'fail' || resultType === 'explosion') {
    playSoundEffect('explosion');
  } else if (labType === 'fuse' && (resultType === 'thermal' || resultType === 'magnetic' || resultType === 'fuse_pop')) {
    playSoundEffect('fuse_pop');
  } else if (resultType === 'thermal' || resultType === 'magnetic' || resultType === 'instant' || resultType === 'relay') {
    playSoundEffect('clack');
  }
}
