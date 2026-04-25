/**
 * Sound Manager — Web Audio API based
 * Generates sounds programmatically (no audio files needed)
 */

let audioCtx = null;
let ambientSource = null;
let ambientGain = null;

function getAudioContext() {
  if (!audioCtx) {
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  }
  return audioCtx;
}

/**
 * Play a short "plant" click sound — a soft organic pop
 */
export function playPlantSound() {
  try {
    const ctx = getAudioContext();
    if (ctx.state === 'suspended') ctx.resume();

    // Create a short tonal pop
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(600, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(200, ctx.currentTime + 0.15);

    gain.gain.setValueAtTime(0.15, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.2);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(ctx.currentTime);
    osc.stop(ctx.currentTime + 0.2);

    // Add a subtle "rustle" noise layer
    const bufferSize = ctx.sampleRate * 0.1;
    const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = noiseBuffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * 0.03;
    }
    const noiseSource = ctx.createBufferSource();
    const noiseGain = ctx.createGain();
    noiseSource.buffer = noiseBuffer;
    noiseGain.gain.setValueAtTime(0.1, ctx.currentTime);
    noiseGain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.15);
    noiseSource.connect(noiseGain);
    noiseGain.connect(ctx.destination);
    noiseSource.start(ctx.currentTime);
  } catch (e) {
    // Silently fail — sound is non-essential
  }
}

/**
 * Play a "cannot plant" error sound — short low buzz
 */
export function playErrorSound() {
  try {
    const ctx = getAudioContext();
    if (ctx.state === 'suspended') ctx.resume();

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'square';
    osc.frequency.setValueAtTime(150, ctx.currentTime);

    gain.gain.setValueAtTime(0.06, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.15);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(ctx.currentTime);
    osc.stop(ctx.currentTime + 0.15);
  } catch (e) {
    // Silently fail
  }
}

/**
 * Start ambient nature-like background atmosphere
 * Uses filtered noise to simulate a gentle breeze/forest ambience
 */
export function startAmbient() {
  try {
    const ctx = getAudioContext();
    if (ctx.state === 'suspended') ctx.resume();

    // Stop existing ambient if running
    stopAmbient();

    // Create a long looping noise buffer (2 seconds)
    const duration = 2;
    const bufferSize = ctx.sampleRate * duration;
    const noiseBuffer = ctx.createBuffer(2, bufferSize, ctx.sampleRate);

    for (let channel = 0; channel < 2; channel++) {
      const data = noiseBuffer.getChannelData(channel);
      for (let i = 0; i < bufferSize; i++) {
        // Brownian-ish noise for a smoother, wind-like texture
        data[i] = (Math.random() * 2 - 1);
      }
    }

    ambientSource = ctx.createBufferSource();
    ambientSource.buffer = noiseBuffer;
    ambientSource.loop = true;

    // Low-pass filter to make it sound like wind
    const lpFilter = ctx.createBiquadFilter();
    lpFilter.type = 'lowpass';
    lpFilter.frequency.setValueAtTime(400, ctx.currentTime);
    lpFilter.Q.setValueAtTime(0.7, ctx.currentTime);

    // Band-pass for some mid-frequency "rustling"
    const bpFilter = ctx.createBiquadFilter();
    bpFilter.type = 'bandpass';
    bpFilter.frequency.setValueAtTime(800, ctx.currentTime);
    bpFilter.Q.setValueAtTime(1.5, ctx.currentTime);

    ambientGain = ctx.createGain();
    ambientGain.gain.setValueAtTime(0, ctx.currentTime);
    ambientGain.gain.linearRampToValueAtTime(0.025, ctx.currentTime + 2); // Fade in

    // Mix: mostly low-pass, a little band-pass
    const merger = ctx.createGain();
    merger.gain.setValueAtTime(1, ctx.currentTime);

    ambientSource.connect(lpFilter);
    lpFilter.connect(merger);

    const bpGain = ctx.createGain();
    bpGain.gain.setValueAtTime(0.3, ctx.currentTime);
    ambientSource.connect(bpFilter);
    bpFilter.connect(bpGain);
    bpGain.connect(merger);

    merger.connect(ambientGain);
    ambientGain.connect(ctx.destination);

    ambientSource.start();
  } catch (e) {
    // Silently fail
  }
}

/**
 * Stop ambient sounds with a fade-out
 */
export function stopAmbient() {
  try {
    if (ambientGain && audioCtx) {
      ambientGain.gain.linearRampToValueAtTime(0, audioCtx.currentTime + 1);
      const src = ambientSource;
      setTimeout(() => {
        try { src?.stop(); } catch (e) { /* already stopped */ }
      }, 1200);
    }
    ambientSource = null;
    ambientGain = null;
  } catch (e) {
    // Silently fail
  }
}

/**
 * Play a victory chime
 */
export function playWinSound() {
  try {
    const ctx = getAudioContext();
    if (ctx.state === 'suspended') ctx.resume();

    const notes = [523.25, 659.25, 783.99, 1046.5]; // C5, E5, G5, C6
    notes.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, ctx.currentTime + i * 0.15);
      gain.gain.setValueAtTime(0.1, ctx.currentTime + i * 0.15);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + i * 0.15 + 0.4);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(ctx.currentTime + i * 0.15);
      osc.stop(ctx.currentTime + i * 0.15 + 0.4);
    });
  } catch (e) {
    // Silently fail
  }
}

/**
 * Play a lose/fail sound — descending tones
 */
export function playLoseSound() {
  try {
    const ctx = getAudioContext();
    if (ctx.state === 'suspended') ctx.resume();

    const notes = [440, 370, 311, 261]; // A4, F#4, Eb4, C4
    notes.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, ctx.currentTime + i * 0.2);
      gain.gain.setValueAtTime(0.08, ctx.currentTime + i * 0.2);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + i * 0.2 + 0.5);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(ctx.currentTime + i * 0.2);
      osc.stop(ctx.currentTime + i * 0.2 + 0.5);
    });
  } catch (e) {
    // Silently fail
  }
}
