import { useEffect, useState } from 'react'

const TRACE = [
  ['plan', 'decompose goal into sub-tasks'], ['retrieve', 'vector search over indexed context'], ['tool', 'call skill_gap(profile, target_role)'],
  ['reason', 'rank candidate learning paths'], ['verify', 'check answer against retrieved sources'], ['respond', 'stream final answer'],
]
export function AgentTrace() {
  const [n, setN] = useState(3)
  useEffect(() => { const id = setInterval(() => setN(v => v + 1), 900); return () => clearInterval(id) }, [])
  const rows = Array.from({ length: 5 }, (_, i) => TRACE[(n - 4 + i + 600) % TRACE.length])
  return (
    <div className="hud mono anim" aria-hidden="true">
      <header><i className="rec" /> agent.trace <em>simulated</em></header>
      {rows.map((r, i) => <p key={n - 4 + i} style={{ opacity: 0.35 + i * 0.16 }}><b>{r[0]}</b> {r[1]}</p>)}
    </div>
  )
}

export function LossCurve() {
  const [ep, setEp] = useState(1)
  useEffect(() => { const id = setInterval(() => setEp(e => (e % 40) + 1), 220); return () => clearInterval(id) }, [])
  const pts = Array.from({ length: 41 }, (_, i) => [i * 7, 84 - (8 + 70 * Math.exp(-i / 9) + Math.sin(i * 1.7) * 2.2 * Math.exp(-i / 25))])
  const d = pts.map(([x, y], i) => `${i ? 'L' : 'M'}${x},${y.toFixed(1)}`).join(' ')
  const k = pts[Math.min(40, ep)]
  return (
    <div className="hud anim" aria-hidden="true">
      <header><span>training loss</span> <em>simulated · epoch {String(ep).padStart(2, '0')}/40</em></header>
      <svg viewBox="0 0 280 90" preserveAspectRatio="none">
        <path d={d} fill="none" stroke="rgba(255,255,255,.2)" strokeWidth="1.5" />
        <path d={pts.slice(0, ep + 1).map(([x, y], i) => `${i ? 'L' : 'M'}${x},${y.toFixed(1)}`).join(' ')} fill="none" stroke="#8fe6ff" strokeWidth="2" />
        <circle cx={k[0]} cy={k[1]} r="3.5" fill="#ff9ec3" />
      </svg>
    </div>
  )
}

const STAGES = ['lint', 'sonarqube', 'veracode', 'terraform plan', 'deploy']
export function Pipeline() {
  const [n, setN] = useState(0)
  useEffect(() => { const id = setInterval(() => setN(v => (v + 1) % (STAGES.length + 2)), 800); return () => clearInterval(id) }, [])
  return (
    <div className="hud mono anim" aria-hidden="true">
      <header><i className="rec" /> pipeline <em>simulated</em></header>
      <div className="stages">{STAGES.map((s, i) => <span key={s} className={i < n ? 'ok' : i === n ? 'run' : ''}>{i < n ? '✓' : i === n ? '◌' : '·'} {s}</span>)}</div>
    </div>
  )
}
