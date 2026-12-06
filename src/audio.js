// Beat clock + a tiny synthesized track (WebAudio, no files, nothing copyrighted).
export const BPM = 126, SPB = 60 / BPM
let ctx = null, timer = null, start = 0, next = 0, step = 0, master
export const soundOn = () => !!ctx
const t0 = performance.now() / 1000
export function beatPhase() { const now = ctx ? ctx.currentTime - start : performance.now() / 1000 - t0; return ((now / SPB) % 1 + 1) % 1 }

function noise(c) { const b = c.createBuffer(1, c.sampleRate * 0.5, c.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; return b }
export function toggleSound() {
  if (ctx) { clearInterval(timer); ctx.close(); ctx = null; return false }
  ctx = new (window.AudioContext || window.webkitAudioContext)()
  master = ctx.createGain(); master.gain.value = 0.42; const comp = ctx.createDynamicsCompressor(); master.connect(comp); comp.connect(ctx.destination)
  const nb = noise(ctx), c = ctx
  const env = (g, t, a, d, peak) => { g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(peak, t + a); g.gain.exponentialRampToValueAtTime(0.0001, t + a + d) }
  const kick = t => { const o = c.createOscillator(), g = c.createGain(); o.frequency.setValueAtTime(160, t); o.frequency.exponentialRampToValueAtTime(42, t + 0.14); env(g, t, 0.002, 0.32, 1); o.connect(g); g.connect(master); o.start(t); o.stop(t + 0.4) }
  const hat = (t, v = 0.16) => { const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(); s.buffer = nb; f.type = 'highpass'; f.frequency.value = 7500; env(g, t, 0.001, 0.05, v); s.connect(f); f.connect(g); g.connect(master); s.start(t); s.stop(t + 0.1) }
  const clap = t => { for (let i = 0; i < 3; i++) { const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(), tt = t + i * 0.012; s.buffer = nb; f.type = 'bandpass'; f.frequency.value = 1700; env(g, tt, 0.001, i === 2 ? 0.16 : 0.03, 0.4); s.connect(f); f.connect(g); g.connect(master); s.start(tt); s.stop(tt + 0.25) } }
  const bass = (t, fr) => { const o = c.createOscillator(), f = c.createBiquadFilter(), g = c.createGain(); o.type = 'sawtooth'; o.frequency.value = fr; f.type = 'lowpass'; f.frequency.setValueAtTime(900, t); f.frequency.exponentialRampToValueAtTime(160, t + 0.2); env(g, t, 0.005, 0.22, 0.32); o.connect(f); f.connect(g); g.connect(master); o.start(t); o.stop(t + 0.3) }
  const pluck = (t, fr) => { const o = c.createOscillator(), g = c.createGain(); o.type = 'triangle'; o.frequency.value = fr; env(g, t, 0.003, 0.3, 0.1); o.connect(g); g.connect(master); o.start(t); o.stop(t + 0.4) }
  const BASS = [55, 55, 82.4, 55, 65.4, 65.4, 98, 82.4], NOTES = [220, 261.6, 329.6, 392, 440, 523.3]
  start = c.currentTime + 0.06; next = start; step = 0
  timer = setInterval(() => {
    while (next < c.currentTime + 0.14) {
      const s = step % 8, bar = Math.floor(step / 8) % 4
      if (s % 2 === 0) kick(next); else hat(next)
      if (s === 2 || s === 6) clap(next)
      if (bar !== 3 || s < 6) bass(next, BASS[s] * (bar === 2 ? 1.5 : 1))
      if (bar > 0 && (s % 2 === 1 || bar === 3)) pluck(next, NOTES[(step * 3 + bar) % NOTES.length] * (bar === 3 ? 2 : 1))
      hat(next + SPB / 4, 0.07)
      next += SPB / 2; step++
    }
  }, 25)
  return true
}
