import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { world, SCENES, clamp } from './world.js'
import { beatPhase } from './audio.js'

const NAMES = ['INTRO', 'AGENTS', 'MACHINE LEARNING', 'CLOUD · NETWORK', 'SELECTED WORK', 'JOURNEY', 'CONTACT']
const KANJI = ['始', '代理', '学習', '雲', '作品', '旅', '縁']
const STAMP = ['BOOT', 'AGENTS ONLINE', 'TRAINING', 'CONNECTED', 'SHIPPED', 'ASCEND', 'LET’S TALK']
const q = s => document.querySelector(s)

// One scene cut = hit-stop + strobe + wipe (4 styles, rotating) + slash lines + stamped title + zoom punch + character pop.
export function cut(idx) {
  const wipe = q('.wipe'), flash = q('.flash'), bg = q('.bg'), stamp = q('.stamp'), slashes = document.querySelectorAll('.slash i')
  if (!wipe) return
  q('.wipe b').textContent = NAMES[idx]; q('.wipe em').textContent = KANJI[idx]; q('.wipe small').textContent = String(idx + 1).padStart(2, '0') + ' / 0' + SCENES
  const v = idx % 4
  gsap.killTweensOf([wipe, flash, bg, stamp, ...slashes])
  gsap.set(wipe, { clearProps: 'all' }); wipe.className = 'wipe v' + v
  const done = () => gsap.set(wipe, { opacity: 0 })
  if (v === 0) gsap.fromTo(wipe, { xPercent: -110, opacity: 1 }, { xPercent: 110, duration: 0.8, ease: 'power3.inOut', onComplete: done })
  if (v === 1) gsap.fromTo(wipe, { xPercent: 110, opacity: 1 }, { xPercent: -110, duration: 0.8, ease: 'power3.inOut', onComplete: done })
  if (v === 2) gsap.fromTo(wipe, { yPercent: 110, opacity: 1 }, { yPercent: -110, duration: 0.75, ease: 'power4.inOut', onComplete: done })
  if (v === 3) gsap.fromTo(wipe, { clipPath: 'circle(0% at 50% 50%)', opacity: 1 }, { clipPath: 'circle(75% at 50% 50%)', duration: 0.42, ease: 'power3.in', onComplete: () => gsap.to(wipe, { opacity: 0, duration: 0.35, onComplete: done }) })
  // hit-stop: freeze the world for a beat, like a frame hold in anime
  world.freezeUntil = performance.now() + 110
  world.punch = 1; world.shake = 1; world.pop = 1
  // strobe: invert flicker over ~180 ms
  gsap.fromTo(flash, { opacity: 0.9 }, { opacity: 0, duration: 0.4, ease: 'power2.out' })
  if (bg) {
    ;[0, 70, 120, 160].forEach((ms, i) => setTimeout(() => bg.classList.toggle('impact', i % 2 === 0), ms))
    gsap.fromTo(bg, { x: 18, y: -10 }, { x: 0, y: 0, duration: 0.8, ease: 'elastic.out(1,.45)' })
  }
  // slash lines
  slashes.forEach((el, i) => gsap.fromTo(el, { scaleX: 0, opacity: 1 }, { scaleX: 1, duration: 0.16, delay: i * 0.045, ease: 'power4.out', onComplete: () => gsap.to(el, { opacity: 0, duration: 0.25 }) }))
  // stamped keyword
  stamp.textContent = STAMP[idx]
  gsap.fromTo(stamp, { opacity: 1, scale: 2.2, rotate: -6, skewX: -12 }, { scale: 1, rotate: -3, duration: 0.18, delay: 0.38, ease: 'power4.in', onStart: () => gsap.set(stamp, { opacity: 1 }), onComplete: () => gsap.to(stamp, { opacity: 0, duration: 0.2, delay: 0.5 }) })
  gsap.set(stamp, { opacity: 0 })
  // kinetic headline: words slam in
  const h = q(`.sc-${idx} h1, .sc-${idx} h2`)
  if (h) { h.classList.remove('glitch'); void h.offsetWidth; h.classList.add('glitch') }
  const words = document.querySelectorAll(`.sc-${idx} h2 .w`)
  if (words.length) gsap.fromTo(words, { opacity: 0, scale: 1.9, yPercent: 40, skewX: -18 }, { opacity: 1, scale: 1, yPercent: 0, skewX: 0, duration: 0.45, delay: 0.42, stagger: 0.07, ease: 'back.out(2.2)' })
}

export default function Fx({ mobile, active }) {
  const cv = useRef(), pt = useRef(), tc = useRef(), grain = useRef()
  useEffect(() => {
    const c = cv.current, x = c.getContext('2d'), p = pt.current, px = p.getContext('2d')
    let w = 0, h = 0
    const size = () => { const d = Math.min(devicePixelRatio, 1.5); w = c.width = p.width = innerWidth * d; h = c.height = p.height = innerHeight * d }
    size(); addEventListener('resize', size)
    let frame = -1
    const rnd = (a, i) => { const v = Math.sin(a * 91.3 + i * 17.7) * 43758.5453; return v - Math.floor(v) }
    // falling petals
    const petals = Array.from({ length: mobile ? 18 : 40 }, (_, i) => ({ x: rnd(i, 1), y: rnd(i, 2), s: 0.5 + rnd(i, 3), r: rnd(i, 4) * 6.28, v: 0.04 + rnd(i, 5) * 0.06, ph: rnd(i, 6) * 6 }))
    const draw = (time, dt) => {
      // beat clock
      const bp = beatPhase(); world.beat = Math.exp(-bp * 4.2)
      document.documentElement.style.setProperty('--beat', world.beat.toFixed(3))
      world.shake *= 0.9
      // speed lines (redrawn "on twos")
      const v = Math.min(1, (world.v + world.shake * 0.8) * 1.8), f = Math.floor(performance.now() / 42)
      if (f !== frame) {
        frame = f; x.clearRect(0, 0, w, h)
        if (v > 0.04) {
          const cx = w * 0.5, cy = h * 0.5, R = Math.hypot(w, h) * 0.6, N = mobile ? 46 : 100
          for (let i = 0; i < N; i++) {
            const a = rnd(f, i) * 6.2832, r0 = R * (0.3 + rnd(f, i + 99) * 0.2 - v * 0.08), r1 = R * (0.75 + rnd(f, i + 7) * 0.5)
            x.strokeStyle = rnd(f, i + 5) > 0.88 ? `rgba(255,150,200,${0.45 * v})` : rnd(f, i + 6) > 0.8 ? `rgba(140,230,255,${0.4 * v})` : `rgba(255,255,255,${0.4 * v})`
            x.lineWidth = (0.6 + rnd(f, i + 3) * 2.8) * (w / 1440); x.beginPath(); x.moveTo(cx + Math.cos(a) * r0, cy + Math.sin(a) * r0); x.lineTo(cx + Math.cos(a) * r1, cy + Math.sin(a) * r1); x.stroke()
          }
        }
      }
      // petals, blown harder when you scroll fast
      px.clearRect(0, 0, w, h)
      const wind = 0.4 + world.v * 3, tt = time
      petals.forEach(q => {
        q.y += q.v * dt / 1000 * (1 + world.v * 4); q.x += (0.02 + Math.sin(tt + q.ph) * 0.01) * dt / 1000 * wind; q.r += dt / 400
        if (q.y > 1.1) { q.y = -0.1; q.x = Math.random() } if (q.x > 1.1) q.x = -0.1
        px.save(); px.translate(q.x * w, q.y * h); px.rotate(q.r); px.scale(1, 0.55 + 0.45 * Math.sin(q.r * 2))
        px.fillStyle = `rgba(255,${190 + q.s * 30},${215 + q.s * 20},${0.55 + world.beat * 0.2})`; px.beginPath(); px.ellipse(0, 0, 9 * q.s * (w / 1440 + 0.4), 5 * q.s * (w / 1440 + 0.4), 0, 0, 6.28); px.fill(); px.restore()
      })
    }
    gsap.ticker.add(draw)
    const g = document.createElement('canvas'); g.width = g.height = 160; const gx = g.getContext('2d'), im = gx.createImageData(160, 160)
    for (let i = 0; i < im.data.length; i += 4) { const n = Math.random() * 255; im.data[i] = im.data[i + 1] = im.data[i + 2] = n; im.data[i + 3] = 255 }
    gx.putImageData(im, 0, 0); grain.current.style.backgroundImage = `url(${g.toDataURL()})`
    const t0 = performance.now(), tcTick = () => {
      const s = (performance.now() - t0) / 1000, pp = n => String(Math.floor(n)).padStart(2, '0')
      if (tc.current) tc.current.textContent = `${pp(s / 3600)}:${pp((s / 60) % 60)}:${pp(s % 60)}:${pp((s * 24) % 24)}`
    }
    gsap.ticker.add(tcTick)
    return () => { gsap.ticker.remove(draw); gsap.ticker.remove(tcTick); removeEventListener('resize', size) }
  }, [mobile])
  return (
    <>
      <div className="ghosts" aria-hidden="true">{NAMES.map((n, i) => <span key={n} className={`gh gh-${i}`}>{n.split(' ')[0]}</span>)}</div>
      <canvas ref={pt} className="petals" aria-hidden="true" />
      <div className="leak" aria-hidden="true" />
      <canvas ref={cv} className="speed" aria-hidden="true" />
      <div ref={grain} className="grain" aria-hidden="true" />
      <div className="halftone" aria-hidden="true" />
      <div className="bar top" aria-hidden="true"><span>◤ PORTFOLIO / 2026</span></div>
      <div className="bar bot" aria-hidden="true">
        <span><i className="rec" /> REC</span>
        <span ref={tc}>00:00:00:00</span>
        <span className="sn">SCENE {String(active + 1).padStart(2, '0')} / 0{SCENES} · {NAMES[active]}</span>
        <span className="kj" lang="ja">{KANJI[active]}</span>
      </div>
      <div className="slash" aria-hidden="true"><i /><i /><i /></div>
      <div className="wipe v0" aria-hidden="true"><small /><b /><em lang="ja" /></div>
      <div className="stamp" aria-hidden="true" />
      <div className="flash" aria-hidden="true" />
    </>
  )
}
