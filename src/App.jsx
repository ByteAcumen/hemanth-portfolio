import { lazy, Suspense, useEffect, useMemo, useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { ScrollToPlugin } from 'gsap/ScrollToPlugin'
import { animate, stagger } from 'animejs'
import { profile, projects, experience, awards } from './data.js'
import { world, SIDES, SCENES, sstep, clamp } from './world.js'
import Fx, { cut } from './Fx.jsx'
import { toggleSound } from './audio.js'
import { AgentTrace, LossCurve, Pipeline } from './Hud.jsx'
const HUD = { 1: <AgentTrace />, 2: <LossCurve />, 3: <Pipeline /> }

gsap.registerPlugin(ScrollTrigger, ScrollToPlugin)
const Scene = lazy(() => import('./Scene.jsx'))
const webglOK = () => { try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')) } catch { return false } }

const NAV = ['Intro', 'Agents', 'ML', 'Cloud', 'Work', 'Journey', 'Contact']
const COPY = {
  1: { k: '01 · Agentic & generative AI', jp: 'エージェント', h: 'Agents that plan, retrieve and act.', p: 'I build multi-agent and retrieval-augmented systems: a career-planning platform on Google ADK and Gemini, a self-hosted resume-to-agent pipeline, and Bedrock agent workflows backed by OpenSearch Serverless.', chips: ['Google ADK', 'Gemini', 'Amazon Bedrock', 'RAG', 'OpenSearch Serverless', 'FastAPI', 'LLM tool use'] },
  2: { k: '02 · Machine learning & compute', jp: '機械学習', h: 'Models, from data to decision.', p: 'Computer vision for identity verification with OCR and face recognition, anomaly detection with Isolation Forest and an LSTM autoencoder, and graph analytics for spotting coordinated attacks.', chips: ['PyTorch', 'scikit-learn', 'OpenCV', 'LSTM autoencoder', 'Isolation Forest', 'Graph analytics', 'Python'] },
  3: { k: '03 · Cloud, networking & DevOps', jp: 'クラウド', h: 'The infrastructure that carries it.', p: 'CI/CD in Azure DevOps with SonarQube and Veracode gates, AWS on Lambda, Step Functions, EventBridge and ECS, environments in Terraform and Terragrunt, and network-level protection with AWS WAF.', chips: ['AWS', 'Terraform', 'Terragrunt', 'Azure DevOps', 'Docker', 'ECS', 'AWS WAF', 'Linux', 'GitHub Actions'] },
}

export default function App() {
  const reduced = useRef(matchMedia('(prefers-reduced-motion: reduce)').matches).current
  const mobile = useRef(innerWidth < 900).current
  const [use3d] = useState(() => !reduced && webglOK())
  const [ready, setReady] = useState(false)
  const [glb, setGlb] = useState(false)
  const [snd, setSnd] = useState(false)
  const [reel, setReel] = useState(false)
  const reelRef = useRef(null)
  const [active, setActive] = useState(0)
  const ghosts = useRef([]), scenes = useRef([]), letters = useRef([]), spacer = useRef(), root = useRef(), loadBar = useRef(), lastActive = useRef(-1)
  const org = o => (o === 'employer' ? (profile.showCurrentEmployer ? profile.employer : 'Current role') : o)

  // optional custom model: put a file at public/models/character.glb
  useEffect(() => { fetch('/models/character.glb', { method: 'HEAD' }).then(r => setGlb(r.ok && !(r.headers.get('content-type') || '').includes('html'))).catch(() => {}) }, [])

  useEffect(() => {
    document.fonts.ready.then(() => {
      if (loadBar.current) animate(loadBar.current, { scaleX: [0, 1], duration: 1100, ease: 'inOutQuad', onComplete: () => setReady(true) })
      else setReady(true)
    })
  }, [])

  useEffect(() => {
    if (!use3d || !ready) return
    // cold open: slam the name in with a flash
    world.punch = 1; world.shake = 1; world.pop = 1
    gsap.fromTo('.hero h1 .row', { opacity: 0, scale: 1.7, skewX: -22, yPercent: 30 }, { opacity: 1, scale: 1, skewX: 0, yPercent: 0, duration: 0.7, stagger: 0.16, delay: 0.15, ease: 'expo.out' })
    gsap.fromTo('.flash', { opacity: 1 }, { opacity: 0, duration: 0.6 })
    const apply = () => {
      const t = world.t
      scenes.current.forEach((el, i) => {
        if (!el) return
        const d = t - i, a = clamp(1 - Math.abs(d) * 2.4)
        el.style.opacity = a; el.style.visibility = a < 0.01 ? 'hidden' : 'visible'
        el.style.transform = `translate3d(0,${-d * 70}px,0)`; el.style.pointerEvents = a > 0.6 ? 'auto' : 'none'
      })
      const s = sstep(0.05, 0.85, t)
      letters.current.forEach((l, i) => { if (l) { l.style.transform = `translate3d(${(i % 3 - 1) * s * 40}px,${-s * (240 + (i % 5) * 70)}px,0) rotate(${(i % 2 ? 1 : -1) * s * 38}deg)`; l.style.opacity = 1 - s } })
      document.querySelectorAll('.gh').forEach((g, i) => { const d = i - t; g.style.transform = `translate3d(${-d * 55}vw,-50%,0)`; g.style.opacity = clamp(1 - Math.abs(d) * 1.5) * 0.2 })
      const idx = Math.round(t)
      if (idx !== lastActive.current) {
        if (lastActive.current !== -1) cut(idx)
        lastActive.current = idx; setActive(idx)
        animate(`.sc-${idx} .anim`, { opacity: [0, 1], translateY: [18, 0], delay: stagger(55), duration: 700, ease: 'outCubic' })
      }
    }
    const tick = (_, dt) => { const frozen = performance.now() < world.freezeUntil; if (!frozen) { world.v += (Math.abs(world.target - world.t) - world.v) * 0.18; world.t += (world.target - world.t) * (1 - Math.exp(-(dt / 1000) * 6.5)) } apply() }
    const st = ScrollTrigger.create({ trigger: spacer.current, start: 'top top', end: 'bottom bottom', snap: { snapTo: 1 / (SCENES - 1), duration: { min: 0.2, max: 0.7 }, delay: 0.12, ease: 'power3.inOut' }, onUpdate: s => { world.target = s.progress * (SCENES - 1) } })
    world.target = st.progress * (SCENES - 1); world.t = world.target
    gsap.ticker.add(tick)
    return () => { gsap.ticker.remove(tick); st.kill() }
  }, [use3d, ready])

  const go = i => {
    const max = document.documentElement.scrollHeight - innerHeight
    gsap.to(window, { scrollTo: (i / (SCENES - 1)) * max, duration: reelRef.current ? 1.1 : 1.6, ease: 'power3.inOut' })
  }
  const stopReel = () => { clearInterval(reelRef.current); reelRef.current = null; setReel(false) }
  const playReel = () => {
    if (reelRef.current) return stopReel()
    setReel(true); let i = Math.round(world.target) >= SCENES - 1 ? 0 : Math.round(world.target) + 1; go(i)
    reelRef.current = setInterval(() => { i = (i + 1) % SCENES; go(i) }, 3600)
  }
  useEffect(() => { const s = () => reelRef.current && stopReel(); addEventListener('wheel', s, { passive: true }); addEventListener('touchstart', s, { passive: true }); return () => { removeEventListener('wheel', s); removeEventListener('touchstart', s) } }, [])
  const side = i => (use3d ? (mobile ? 'M' : SIDES[i]) : 'S')
  const words = t => t.split(' ').map((w, i) => <span key={i} className="w">{w}</span>)
  const spans = (txt, off = 0) => txt.split('').map((c, i) => <span key={i} className="lt" ref={el => (letters.current[off + i] = el)}>{c}</span>)

  return (
    <div ref={root} className={use3d ? 'dyn' : 'static'}>
      {use3d && !ready && <div className="loader"><div><p>Entering the world</p><i><b ref={loadBar} /></i></div></div>}
      {use3d && <div className="bg"><Suspense fallback={null}><Scene mobile={mobile} glb={glb} /></Suspense></div>}
      {!use3d && <div className="bg static-bg" />}
      <div className="shade" />
      {use3d && <Fx mobile={mobile} active={active} />}

      <nav className="nav">
        <a href="#top" className="brand" onClick={e => { e.preventDefault(); use3d && go(0) }}>H·K</a>
        <div className="tools">
          {use3d && <button className={`pill btn ${reel ? 'on' : ''}`} onClick={playReel}>{reel ? '■ Stop' : '▶ Play reel'}</button>}
          {use3d && <button className={`pill btn ${snd ? 'on' : ''}`} onClick={() => setSnd(toggleSound())} aria-pressed={snd}>{snd ? '♪ Sound on' : '♪ Sound'}</button>}
        <a className="pill" href="#contact" onClick={e => { if (use3d) { e.preventDefault(); go(6) } }}><i /> Open to work</a>
        </div>
      </nav>
      {use3d && !mobile && <ul className="dots">{NAV.map((n, i) => <li key={n}><button className={active === i ? 'on' : ''} onClick={() => go(i)} aria-label={n}><span>{n}</span><i /></button></li>)}</ul>}

      <main className="stage">
        {/* 0 hero */}
        <section ref={el => (scenes.current[0] = el)} className={`scene side-${side(0)} sc-0`} id="top">
          <div className="copy hero">
            <p className="kicker anim">AI engineer · Cloud · DevOps</p>
            <h1 aria-label="Hemanth Kumar"><span className="row">{spans('HEMANTH')}</span><span className="row out">{spans('KUMAR', 7)}</span></h1>
            <p className="lead anim">I build agentic AI systems, ML pipelines and the cloud infrastructure that keeps them running.</p>
            <p className="meta anim"><span>{profile.location}</span><span>B.Tech CSE (IoT), Presidency University</span></p>
            {use3d && <p className="hint anim">Scroll to begin <span>↓</span></p>}
          </div>
        </section>

        {[1, 2, 3].map(i => (
          <section key={i} ref={el => (scenes.current[i] = el)} className={`scene side-${side(i)} sc-${i}`}>
            <div className="copy">
              <p className="kicker anim">{COPY[i].k} <em lang="ja">{COPY[i].jp}</em></p>
              <h2>{words(COPY[i].h)}</h2>
              <p className="lead anim">{COPY[i].p}</p>
              <ul className="chips anim">{COPY[i].chips.map(c => <li key={c}>{c}</li>)}</ul>
              {use3d && !mobile && HUD[i]}
            </div>
          </section>
        ))}

        {/* 4 work */}
        <section ref={el => (scenes.current[4] = el)} className={`scene side-${side(4)} sc-4`} id="projects">
          <div className="copy wide">
            <p className="kicker anim">04 · Selected work <em lang="ja">作品</em></p>
            <h2>{words('Things I have built.')}</h2>
            <div className="cards">{projects.map((p, n) => (
              <a key={p.id} className="card anim" href={p.url || undefined} target="_blank" rel="noreferrer">
                <span className="no">{String(n + 1).padStart(2, '0')}</span><small>{p.tag}</small><h3>{p.name}</h3><p>{p.blurb}</p><i>{p.url ? 'View on GitHub ↗' : 'Private'}</i>
              </a>))}</div>
          </div>
        </section>

        {/* 5 journey */}
        <section ref={el => (scenes.current[5] = el)} className={`scene side-${side(5)} sc-5`} id="experience">
          <div className="copy">
            <p className="kicker anim">05 · Journey <em lang="ja">旅路</em></p>
            <h2>{words('Five roles in two years.')}</h2>
            <ol className="xp">{experience.map(e => <li key={e.when + e.title} className="anim"><time>{e.when}</time><h3>{e.title}</h3><p>{org(e.org)}</p></li>)}</ol>
            <p className="awards anim">{awards.join('  ·  ')}</p>
          </div>
        </section>

        {/* 6 contact */}
        <section ref={el => (scenes.current[6] = el)} className={`scene side-${side(6)} sc-6`} id="contact">
          <div className="copy">
            <p className="kicker anim">06 · Contact <em lang="ja">連絡</em></p>
            <h2 className="big">{words('Let’s build something intelligent.')}</h2>
            <a className="mail anim" href={profile.links.Email}>{profile.email}</a>
            <div className="soc anim"><a href={profile.links.LinkedIn} target="_blank" rel="noreferrer">LinkedIn ↗</a><a href={profile.links.GitHub} target="_blank" rel="noreferrer">GitHub ↗</a></div>
            <p className="foot anim">© {new Date().getFullYear()} {profile.name}</p>
          </div>
        </section>
      </main>
      {use3d && <div className="spacer" ref={spacer} />}
    </div>
  )
}
