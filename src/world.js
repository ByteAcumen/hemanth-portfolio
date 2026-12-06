import * as THREE from 'three'

// Shared scroll state. t runs 0..6 (one unit per scene) and is smoothed in App.
export const world = { t: 0, target: 0, v: 0, punch: 0, shake: 0, pop: 0, beat: 0, freezeUntil: 0 }
export const SCENES = 7
export const SPACING = 30
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x))
export const sstep = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t) }
export const lerp = (a, b, t) => a + (b - a) * t
// The camera holds still near each scene, then glides to the next one.
export function phase(t) { const k = Math.min(SCENES - 1, Math.floor(t)); return { k, e: k >= SCENES - 1 ? 0 : sstep(0.25, 0.75, t - k) } }
// Which side the copy sits on, per scene. The character takes the other side.
export const SIDES = ['L', 'R', 'L', 'R', 'R', 'L', 'L']

export const PAL = [
  ['#2a2f7a', '#8d6ee0', '#ffc6a1'], // 0 dawn
  ['#1a3f94', '#3b78d0', '#8cc4f4'], // 1 agents: clear sky
  ['#2b1b66', '#9b4fc4', '#ff9aa8'], // 2 ml: dusk
  ['#070b2a', '#1c2f7a', '#4aa4e0'], // 3 network: night
  ['#0f3b6b', '#3b8bb8', '#bfeee0'], // 4 projects: teal morning
  ['#3a2a6b', '#d9748f', '#ffd9a0'], // 5 journey: golden hour
  ['#1a1d5e', '#b05cd0', '#ffd3b0'], // 6 contact: sunrise
].map(p => p.map(c => new THREE.Color(c)))

// HDR colours (>1) so only these bloom
export const GLOW = {
  cyan: new THREE.Color(0.3, 1.0, 1.25), pink: new THREE.Color(1.35, 0.45, 0.8),
  peach: new THREE.Color(1.25, 0.9, 0.6), violet: new THREE.Color(0.8, 0.55, 1.4), white: new THREE.Color(1.3, 1.3, 1.4),
}
