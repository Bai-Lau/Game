
// Simple synthesizer for game sound effects using Web Audio API
// This avoids needing external MP3 files and ensures fast response times

let audioCtx: AudioContext | null = null;

const getContext = () => {
  if (!audioCtx) {
    audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
  }
  return audioCtx;
};

const playTone = (freq: number, type: OscillatorType, duration: number, startTime: number = 0, vol: number = 0.1) => {
  const ctx = getContext();
  if (ctx.state === 'suspended') ctx.resume();

  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.type = type;
  osc.frequency.setValueAtTime(freq, ctx.currentTime + startTime);
  
  gain.gain.setValueAtTime(vol, ctx.currentTime + startTime);
  gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + startTime + duration);

  osc.connect(gain);
  gain.connect(ctx.destination);

  osc.start(ctx.currentTime + startTime);
  osc.stop(ctx.currentTime + startTime + duration);
};

export const playClick = () => {
  // Short high pitched "pop"
  playTone(800, 'sine', 0.1, 0, 0.05);
};

export const playCorrect = () => {
  // A pleasant major third "Ding!"
  const ctx = getContext();
  if (ctx.state === 'suspended') ctx.resume();
  
  // Fundamental
  playTone(523.25, 'sine', 0.4, 0, 0.1); // C5
  playTone(659.25, 'sine', 0.4, 0.1, 0.1); // E5
  playTone(783.99, 'sine', 0.6, 0.2, 0.1); // G5 (Longer trail)
};

export const playStreakCorrect = () => {
  // A rapid ascending major 7th arpeggio for combo/streak
  const ctx = getContext();
  if (ctx.state === 'suspended') ctx.resume();
  
  const vol = 0.1;
  const dur = 0.1; // short notes

  playTone(523.25, 'triangle', dur, 0, vol);      // C5
  playTone(659.25, 'triangle', dur, 0.05, vol);   // E5
  playTone(783.99, 'triangle', dur, 0.10, vol);   // G5
  playTone(987.77, 'triangle', dur, 0.15, vol);   // B5
  playTone(1046.50, 'triangle', 0.5, 0.20, vol);  // C6 (longer hold)
};

export const playIncorrect = () => {
  // A low dissonant "Buzz"
  const ctx = getContext();
  if (ctx.state === 'suspended') ctx.resume();

  playTone(150, 'sawtooth', 0.3, 0, 0.08);
  playTone(140, 'sawtooth', 0.3, 0.05, 0.08);
};

export const playFanfare = () => {
  // Victory sequence
  const ctx = getContext();
  if (ctx.state === 'suspended') ctx.resume();

  playTone(523.25, 'square', 0.1, 0, 0.05); // C
  playTone(659.25, 'square', 0.1, 0.1, 0.05); // E
  playTone(783.99, 'square', 0.1, 0.2, 0.05); // G
  playTone(1046.50, 'square', 0.4, 0.3, 0.05); // C6
};

export const playGameStart = () => {
    // Swoosh up
    const ctx = getContext();
    if (ctx.state === 'suspended') ctx.resume();
    
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    
    osc.frequency.setValueAtTime(200, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(600, ctx.currentTime + 0.3);
    
    gain.gain.setValueAtTime(0.1, ctx.currentTime);
    gain.gain.linearRampToValueAtTime(0, ctx.currentTime + 0.3);
    
    osc.connect(gain);
    gain.connect(ctx.destination);
    
    osc.start();
    osc.stop(ctx.currentTime + 0.3);
}

export const playHint = () => {
  // Magical chime/sparkle sound for hint
  const ctx = getContext();
  if (ctx.state === 'suspended') ctx.resume();
  
  const now = ctx.currentTime;
  // High pitched sparkly notes
  playTone(1200, 'sine', 0.1, 0, 0.05);
  playTone(1500, 'sine', 0.1, 0.05, 0.05);
  playTone(1800, 'sine', 0.3, 0.1, 0.05);
};
