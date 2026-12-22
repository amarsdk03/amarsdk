// The switch engages just before the key bottoms out. Reuse one sample for all skills.
function makeClick(context: AudioContext) {
  const rate = context.sampleRate;
  const buffer = context.createBuffer(1, Math.ceil(rate * 0.055), rate);
  const samples = buffer.getChannelData(0);
  const volume = 0.8;
  // Fixed seed for a consistent, softly filtered mechanical transient.
  let seed = 42;
  let noise = 0;
  const smoothing = 1 - Math.exp(-2 * Math.PI * 2300 / rate);
  for (let i = 0; i < samples.length; i++) {
    const t = i / rate;
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    noise += smoothing * (seed / 0x80000000 - 1 - noise);
    const tick = 0.035 * Math.sin(2 * Math.PI * 1120 * t) + 0.09 * noise;
    samples[i] = volume * tick * Math.exp(-480 * t);

    const hit = t - 0.011;
    if (hit < 0) continue;
    const body = 0.082 * Math.sin(2 * Math.PI * 305 * hit) * Math.exp(-145 * hit);
    const cap = 0.044 * Math.sin(2 * Math.PI * 635 * hit) * Math.exp(-260 * hit);
    const attack = 1 - Math.exp(-3800 * hit);
    samples[i] += volume * attack * (body + cap + 0.12 * noise * Math.exp(-400 * hit));
  }
  return buffer;
}

export function createSkillClick(signal: AbortSignal) {
  let context: AudioContext | undefined;
  let sample: AudioBuffer | undefined;

  function unlock() {
    if (context?.state === 'suspended') void context.resume().catch(() => {});
  }
  document.addEventListener('pointerdown', unlock, { signal });
  document.addEventListener('keydown', unlock, { signal });
  signal.addEventListener('abort', () => { void context?.close(); }, { once: true });

  return () => {
    if (!window.AudioContext || document.hidden) return;
    context ??= new AudioContext();
    // Never queue a sound for a hover that happened before audio was allowed.
    if (context.state !== 'running') return;
    sample ??= makeClick(context);
    const source = context.createBufferSource();
    source.buffer = sample;
    source.connect(context.destination);
    source.start();
  };
}
