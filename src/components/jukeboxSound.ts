// Damped cabinet and key resonances. Times in seconds, frequencies in Hz.
function jukeboxSamples(rate: number, changeRecord: boolean) {
  const pcm = new Float32Array(Math.ceil(rate * (changeRecord ? .49 : .15)));
  const key = [
    [321, .21, .009], [682, .38, .005], [1138, .37, .004],
    [1894, .48, .003], [2771, .4, .002], [3870, .25, .0015],
    [2450, .22, .0028], [1533, .28, .0031], [3260, .17, .002],
  ];
  const cabinet = [
    [133, .52, .019], [207, .48, .012], [394, .41, .009],
    [743, .23, .007], [1206, .16, .004], [2120, .12, .002],
  ];
  function contact(at: number, strength: number, modes: number[][], pitch = 1) {
    const offset = Math.round(at * rate);
    for (const [hz, weight, decay] of modes) {
      const end = Math.min(pcm.length - offset, Math.ceil(7 * decay * rate));
      for (let i = 0; i < end; i++) {
        const t = i / rate;
        pcm[offset + i] += strength * weight * Math.sin(2 * Math.PI * hz * pitch * t)
          * Math.exp(-t / decay) * Math.min(1, t / .00035);
      }
    }
  }
  // Key catches, bottoms out against the felt, then rebounds.
  contact(0, .085, key);
  contact(.0023, -.025, key, 1.08);
  contact(.021, .082, cabinet);
  contact(.0227, .064, key, .84);
  contact(.0251, -.035, key, 1.13);
  contact(.029, .027, key, .91);
  if (changeRecord) {
    // The latch releases and the carriage seats inside the cabinet.
    contact(.174, .021, key, .79);
    contact(.181, .028, cabinet, 1.1);
    contact(.293, .062, cabinet, .95);
    contact(.296, .039, key, .72);
    contact(.301, -.019, key, 1.05);
    contact(.307, .029, cabinet);
  }
  return pcm;
}

export function soundKey(changeRecord: boolean) {
  if (!window.AudioContext) return;
  try {
    const ctx = new AudioContext();
    const samples = jukeboxSamples(ctx.sampleRate, changeRecord);
    const buffer = ctx.createBuffer(1, samples.length, ctx.sampleRate);
    buffer.copyToChannel(samples, 0);
    const source = ctx.createBufferSource();
    source.buffer = buffer;
    source.connect(ctx.destination);
    const close = () => { if (ctx.state !== "closed") void ctx.close(); };
    source.onended = close;
    void ctx.resume().catch(close);
    source.start();
  } catch { /* Menu navigation works without audio. */ }
}
