import { sequence } from "./venues";

export function startSoundtrack(crowd: number) {
  if (!window.AudioContext) return;
  let ctx: AudioContext;
  try { ctx = new AudioContext(); } catch { return; }
  const time = (shot: typeof sequence[number][0]) =>
    sequence.slice(0, sequence.findIndex(([name]) => name === shot))
      .reduce((sum, [, ms]) => sum + ms / 1000, 0);
  const now = ctx.currentTime;
  const noise = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
  const data = noise.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;

  function voice(hz: number, start: number, rise: number, duration: number, volume: number, texture = false) {
    const gain = ctx.createGain();
    gain.connect(ctx.destination);
    const t = now + start;
    gain.gain.setValueAtTime(0, t);
    gain.gain.linearRampToValueAtTime(volume, t + rise);
    gain.gain.exponentialRampToValueAtTime(.0001, t + duration);
    if (texture) {
      const source = ctx.createBufferSource();
      source.buffer = noise;
      source.loop = true;
      const filter = ctx.createBiquadFilter();
      filter.type = "bandpass";
      filter.frequency.value = hz;
      source.connect(filter).connect(gain);
      source.start(t, start % 2);
      source.stop(t + duration);
    } else {
      const osc = ctx.createOscillator();
      osc.type = "triangle";
      osc.frequency.value = hz;
      osc.connect(gain);
      osc.start(t);
      osc.stop(t + duration);
    }
  }

  voice(145, 0, 4, 14, .24, true);
  voice(510, time("approach"), 5, 11, .2 * crowd, true);
  // Plucked open chord and a swell as the board comes on.
  [146.83, 220, 293.66, 369.99, 440].forEach((hz, i) =>
    voice(hz, time("billing") - .35 + i * .085, .012, 3.6, .043));
  voice(1150, time("billing"), 1.8, 7, .19 * crowd, true);
  for (let i = 0; i < 18; i++) {
    voice(360 + (i * 137 % 600), time("crowd") + i * .18, .22, 1.2, .065 * crowd, true);
  }
  const bus = time("bus");
  voice(56, bus, 1.5, 3.1, .08);
  voice(105, bus, 1.7, 3, .07);
  voice(290, bus, 1.6, 3, .24, true);
  voice(1800, bus + 2.2, .05, .7, .065, true);
  return () => { void ctx.close(); };
}
