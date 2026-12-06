import { useMemo, useRef } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { Line } from '@react-three/drei'
import { EffectComposer, Bloom, ChromaticAberration, Noise, Vignette } from '@react-three/postprocessing'
import * as THREE from 'three'
import { T, G } from './toon.jsx'
import Character from './Character.jsx'
import { world, phase, lerp, clamp, PAL, GLOW, SPACING, SIDES, sstep } from './world.js'

const ZS = i => -SPACING * i          // camera z when dwelling on scene i
const FRONT = 15                       // set pieces sit this far ahead of the camera

/* ---------------- sky ---------------- */
function Sky() {
  const m = useRef()
  const uni = useMemo(() => ({ uTop: { value: new THREE.Color() }, uMid: { value: new THREE.Color() }, uLow: { value: new THREE.Color() }, uSun: { value: 0 } }), [])
  useFrame(({ camera }) => {
    const { k, e } = phase(world.t), a = PAL[k], b = PAL[Math.min(6, k + 1)]
    uni.uTop.value.lerpColors(a[0], b[0], e); uni.uMid.value.lerpColors(a[1], b[1], e); uni.uLow.value.lerpColors(a[2], b[2], e)
    uni.uSun.value = Math.max(clamp(1 - world.t / 1.3), clamp(1 - Math.abs(world.t - 6) / 1.3), 0)
    m.current.position.copy(camera.position)
  })
  return (
    <mesh ref={m} renderOrder={-10} frustumCulled={false}>
      <sphereGeometry args={[300, 32, 16]} />
      <shaderMaterial side={THREE.BackSide} depthWrite={false} fog={false} uniforms={uni}
        vertexShader={`varying vec3 vP; void main(){ vP=normalize(position); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`}
        fragmentShader={`
          uniform vec3 uTop; uniform vec3 uMid; uniform vec3 uLow; uniform float uSun; varying vec3 vP;
          float h21(vec2 p){ return fract(sin(dot(p, vec2(12.9898,78.233)))*43758.5453); }
          void main(){
            float h = vP.y;
            vec3 c = mix(uLow, uMid, smoothstep(-0.15, 0.3, h));
            c = mix(c, uTop, smoothstep(0.2, 0.85, h));
            vec3 sd = normalize(vec3(0.35, 0.06, -1.0));
            float s = max(dot(vP, sd), 0.0);
            c += vec3(1.0,0.72,0.5) * (pow(s, 12.0)*0.55 + pow(s, 120.0)*1.2) * uSun;
            c += (h21(gl_FragCoord.xy) - 0.5) * 0.012;
            gl_FragColor = vec4(c, 1.0);
          }`} />
    </mesh>
  )
}

/* ---------------- clouds, stars, sparkles ---------------- */
function cloudTexture() {
  const c = document.createElement('canvas'); c.width = 512; c.height = 256
  const x = c.getContext('2d')
  const blobs = [[256, 150, 110], [170, 160, 80], [350, 160, 85], [110, 175, 55], [410, 175, 55], [250, 110, 70], [320, 120, 60], [190, 120, 60]]
  blobs.forEach(([cx, cy, r]) => { const g = x.createRadialGradient(cx, cy, 0, cx, cy, r); g.addColorStop(0, 'rgba(255,255,255,.95)'); g.addColorStop(0.55, 'rgba(255,255,255,.55)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.beginPath(); x.arc(cx, cy, r, 0, 7); x.fill() })
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t
}
function Clouds({ count }) {
  const g = useRef(), tex = useMemo(cloudTexture, [])
  const items = useMemo(() => Array.from({ length: count }, (_, i) => {
    const r = n => { const v = Math.sin((i + 1) * 91.7 + n * 13.3) * 43758.5453; return v - Math.floor(v) }
    const sea = r(1) > 0.28
    return { x: (r(2) - 0.5) * 120, y: sea ? -14 + r(3) * 7 : 9 + r(4) * 7, z: 14 - r(5) * 215, w: 18 + r(6) * 30, o: sea ? 0.55 + r(7) * 0.3 : 0.28, v: 0.15 + r(8) * 0.35 }
  }), [count])
  useFrame((_, d) => g.current.children.forEach((m, i) => { m.position.x += items[i].v * d; if (m.position.x > 70) m.position.x = -70 }))
  return (
    <group ref={g}>{items.map((c, i) => (
      <mesh key={i} position={[c.x, c.y, c.z]} scale={[c.w, c.w * 0.5, 1]}><planeGeometry /><meshBasicMaterial map={tex} transparent opacity={c.o} depthWrite={false} /></mesh>
    ))}</group>
  )
}
function Stars() {
  const ref = useRef()
  const pos = useMemo(() => { const a = new Float32Array(1100 * 3); for (let i = 0; i < 1100; i++) { const u = Math.random() * 2 - 1, th = Math.random() * 6.283, s = Math.sqrt(1 - u * u), r = 220; a.set([r * s * Math.cos(th), Math.abs(r * u) * 0.9 + 10, r * s * Math.sin(th)], i * 3) } return a }, [])
  useFrame(({ camera }) => { ref.current.position.copy(camera.position); ref.current.material.opacity = Math.max(clamp(1 - Math.abs(world.t - 3) * 1.1), clamp(1 - Math.abs(world.t - 2) * 2) * 0.5, clamp(1 - Math.abs(world.t - 6) * 2) * 0.35) })
  return <points ref={ref} frustumCulled={false}><bufferGeometry><bufferAttribute attach="attributes-position" args={[pos, 3]} /></bufferGeometry><pointsMaterial size={1.8} sizeAttenuation={false} color="#ffffff" transparent opacity={0} depthWrite={false} fog={false} /></points>
}
function Sparkles({ count }) {
  const ref = useRef()
  const pos = useMemo(() => { const a = new Float32Array(count * 3); for (let i = 0; i < count; i++) a.set([(Math.random() - 0.5) * 30, (Math.random() - 0.5) * 16, 10 - Math.random() * 200], i * 3); return a }, [count])
  useFrame((s, d) => { const a = ref.current.geometry.attributes.position; for (let i = 0; i < count; i++) { let y = a.getY(i) + d * 0.25; if (y > 8) y = -8; a.setY(i, y); a.setX(i, a.getX(i) + Math.sin(s.clock.elapsedTime * 0.4 + i) * d * 0.15) } a.needsUpdate = true })
  return <points ref={ref} frustumCulled={false}><bufferGeometry><bufferAttribute attach="attributes-position" args={[pos, 3]} /></bufferGeometry><pointsMaterial size={0.09} color="#ffffff" transparent opacity={0.7} depthWrite={false} /></points>
}

/* ---------------- floating islands ---------------- */
function Island({ p = [0, 0, 0], r = 2, rot = 0, trees = 2, children }) {
  return (
    <group position={p} rotation-y={rot}>
      <T g="cyl" c="#8fe3c1" s={[r, 0.3, r]} />
      <T g="cone" c="#6b70b8" p={[0, -r * 0.8 - 0.15, 0]} r={[Math.PI, 0, 0]} s={[r * 0.96, r * 1.6, r * 0.96]} />
      {Array.from({ length: trees }, (_, i) => { const a = i * 2.4 + 0.7, d = r * 0.55; return <group key={i} position={[Math.cos(a) * d, 0.15, Math.sin(a) * d]}><T g="cyl" c="#8b6a8f" p={[0, 0.12, 0]} s={[0.05, 0.12, 0.05]} o={1.1} /><T g="cone" c={i % 2 ? '#52c7a1' : '#6fdcb8'} p={[0, 0.5, 0]} s={[0.26, 0.6, 0.26]} /></group> })}
      <group position={[0, 0.15, 0]}>{children}</group>
    </group>
  )
}
function Floating({ p, amp = 0.15, speed = 0.8, ph = 0, children }) {
  const ref = useRef()
  useFrame((st) => { ref.current.position.y = p[1] + Math.sin(st.clock.elapsedTime * speed + ph) * amp })
  return <group ref={ref} position={p}>{children}</group>
}

function Gate({ i, children }) {
  const g = useRef()
  useFrame(() => { g.current.visible = Math.abs(world.t - i) < 0.72 })
  return <group ref={g}>{children}</group>
}

/* ---------------- scene 0: tower island ---------------- */
function TowerIsland({ x, y = -2.4 }) {
  const blink = useRef()
  useFrame((s) => { blink.current.scale.setScalar(0.06 + (Math.sin(s.clock.elapsedTime * 3) > 0.3 ? 0.03 : 0)) })
  return (
    <Floating p={[x, y, ZS(0) - FRONT]} amp={0.18} speed={0.6}>
      <Island r={3.2} trees={3}>
        {[0, 1, 2, 3].map(i => <group key={i} position={[0, 0.25 + i * 0.5, 0]}><T g="box" c="#eceeff" s={[1.1, 0.44, 0.85]} /><mesh position={[0, 0, 0.43]} scale={[0.75, 0.05, 0.01]}><boxGeometry /><meshBasicMaterial color={GLOW.cyan} toneMapped={false} /></mesh></group>)}
        <T g="cyl" c="#c9ceff" p={[0, 2.5, 0]} s={[0.03, 0.5, 0.03]} o={1.3} />
        <mesh ref={blink} position={[0, 3.05, 0]}><sphereGeometry /><meshBasicMaterial color={GLOW.pink} toneMapped={false} /></mesh>
      </Island>
    </Floating>
  )
}

/* ---------------- scene 1: agents ---------------- */
function Agents({ x }) {
  const orbit = useRef(), core = useRef()
  const N = 5
  useFrame((s) => { orbit.current.rotation.y = s.clock.elapsedTime * 0.32; core.current.rotation.y = s.clock.elapsedTime * 0.5; core.current.rotation.x = s.clock.elapsedTime * 0.25 })
  const cols = ['#ffffff', '#ffd9e6', '#d6f3ff', '#e5dcff', '#fff1c9']
  return (
    <group position={[x, 0.3, ZS(1) - FRONT]}>
      <group ref={core}><T g="oct" c="#b8a2ff" s={1.1} /><T g="oct" glow={GLOW.violet} s={0.55} /></group>
      <group ref={orbit} rotation-x={0.35}>
        {Array.from({ length: N }, (_, i) => {
          const a = (i / N) * Math.PI * 2, R = 3.0, px = Math.cos(a) * R, pz = Math.sin(a) * R
          return (
            <group key={i}>
              <Line points={[[0, 0, 0], [px, 0, pz]]} color="#cfe9ff" transparent opacity={0.55} lineWidth={1.4} />
              <group position={[px, Math.sin(i * 2) * 0.5, pz]} rotation={[0, Math.PI / 2 - a, 0]}>
                <T g="sph" c={cols[i]} s={0.5} />
                <mesh position={[-0.17, 0.05, 0.47]} scale={[0.07, 0.09, 1]} geometry={G.circ}><meshBasicMaterial color="#171436" /></mesh>
                <mesh position={[0.17, 0.05, 0.47]} scale={[0.07, 0.09, 1]} geometry={G.circ}><meshBasicMaterial color="#171436" /></mesh>
                <T g="cyl" c="#c9ceff" p={[0, 0.62, 0]} s={[0.025, 0.14, 0.025]} o={1.3} />
                <T g="sph" glow={i % 2 ? GLOW.pink : GLOW.cyan} p={[0, 0.8, 0]} s={0.07} />
              </group>
            </group>
          )
        })}
      </group>
    </group>
  )
}

/* ---------------- scene 2: neural network ---------------- */
function NeuralNet({ x }) {
  const layers = [3, 5, 5, 3]
  const { nodes, seg } = useMemo(() => {
    const nodes = []; layers.forEach((n, l) => { for (let i = 0; i < n; i++) nodes.push({ l, p: [(l - 1.5) * 1.7, (i - (n - 1) / 2) * 0.95, 0] }) })
    const pts = []; nodes.forEach(a => nodes.forEach(b => { if (b.l === a.l + 1) pts.push(...a.p, ...b.p) }))
    return { nodes, seg: new Float32Array(pts) }
  }, [])
  const refs = useRef([]), grp = useRef()
  useFrame((s) => { const t = s.clock.elapsedTime; nodes.forEach((n, i) => { refs.current[i].scale.setScalar(0.19 * (1 + 0.55 * Math.max(0, Math.sin(t * 2.6 - n.l * 1.3)))) }); grp.current.rotation.y = Math.sin(t * 0.3) * 0.3 })
  return (
    <group ref={grp} position={[x, 0.2, ZS(2) - FRONT]}>
      <lineSegments><bufferGeometry><bufferAttribute attach="attributes-position" args={[seg, 3]} /></bufferGeometry><lineBasicMaterial color="#ffd0e8" transparent opacity={0.5} /></lineSegments>
      {nodes.map((n, i) => <mesh key={i} ref={el => (refs.current[i] = el)} position={n.p}><sphereGeometry args={[1, 20, 14]} /><meshBasicMaterial color={n.l % 2 ? GLOW.pink : GLOW.cyan} toneMapped={false} /></mesh>)}
      {[-1, 1].map(s => <T key={s} g="oct" c="#c7b6ff" p={[s * 3.2, s * 1.9, -1]} s={0.35} />)}
    </group>
  )
}

/* ---------------- scene 3: network globe ---------------- */
function Globe({ x }) {
  const R = 2.2, grp = useRef(), dots = useRef([])
  const { pts, arcs } = useMemo(() => {
    const pts = Array.from({ length: 30 }, (_, i) => { const y = 1 - (i / 29) * 2, r = Math.sqrt(1 - y * y), th = i * 2.399963; return new THREE.Vector3(Math.cos(th) * r, y, Math.sin(th) * r).multiplyScalar(R) })
    const arcs = Array.from({ length: 14 }, (_, i) => { const a = pts[i], b = pts[(i * 7 + 5) % 30], mid = a.clone().add(b).multiplyScalar(0.5).normalize().multiplyScalar(R * 1.32); return new THREE.QuadraticBezierCurve3(a, mid, b) })
    return { pts, arcs }
  }, [])
  useFrame((s) => { const t = s.clock.elapsedTime; grp.current.rotation.y = t * 0.18; dots.current.forEach((m, i) => m.position.copy(arcs[i].getPoint((t * 0.22 + i * 0.137) % 1))) })
  return (
    <group position={[x, 0, ZS(3) - FRONT]} rotation-z={0.25}>
      <group ref={grp}>
        <mesh><sphereGeometry args={[R * 0.985, 40, 28]} /><meshBasicMaterial color="#14246e" transparent opacity={0.7} /></mesh>
        <mesh><sphereGeometry args={[R, 26, 18]} /><meshBasicMaterial color="#8fc7ff" wireframe transparent opacity={0.28} /></mesh>
        {pts.map((p, i) => <mesh key={i} position={p} scale={0.07}><sphereGeometry /><meshBasicMaterial color={GLOW.cyan} toneMapped={false} /></mesh>)}
        {arcs.map((c, i) => <Line key={i} points={c.getPoints(36)} color={i % 3 ? '#8fe6ff' : '#ffb3d1'} transparent opacity={0.7} lineWidth={1.2} />)}
        {arcs.map((_, i) => <mesh key={i} ref={el => (dots.current[i] = el)} scale={0.075}><sphereGeometry /><meshBasicMaterial color={GLOW.white} toneMapped={false} /></mesh>)}
      </group>
      <mesh rotation-x={Math.PI / 2} scale={1.35}><torusGeometry args={[R, 0.012, 8, 90]} /><meshBasicMaterial color={GLOW.cyan} toneMapped={false} /></mesh>
    </group>
  )
}

/* ---------------- scene 4: archipelago ---------------- */
function Archipelago() {
  return (
    <group>
      <Floating p={[-3.4, -3.3, ZS(4) - 15]} amp={0.2} speed={0.7}><Island r={2.6} trees={3} /></Floating>
      <Floating p={[-6.6, 3.6, ZS(4) - 26]} amp={0.25} speed={0.5} ph={2}><Island r={1.5} trees={1} /></Floating>
    </group>
  )
}

/* ---------------- scene 5: journey path ---------------- */
function Journey({ x }) {
  return (
    <group>
      {[0, 1, 2, 3, 4].map(i => (
        <Floating key={i} p={[x - 4.2 + i * 1.7, -3.3 + i * 1.0, ZS(5) - FRONT - i * 0.8]} amp={0.12} speed={0.8} ph={i}>
          <Island r={0.9 + i * 0.12} trees={i % 2}>{i === 4 && <><T g="cyl" c="#e9edff" p={[0, 0.6, 0]} s={[0.04, 0.6, 0.04]} /><mesh position={[0.28, 1, 0]} scale={[0.5, 0.3, 0.02]}><boxGeometry /><meshBasicMaterial color={GLOW.pink} toneMapped={false} /></mesh></>}</Island>
        </Floating>
      ))}
    </group>
  )
}

/* ---------------- scene 6: sunrise portal ---------------- */
function Portal({ x }) {
  const a = useRef(), b = useRef(), lant = useRef()
  const pos = useMemo(() => { const arr = new Float32Array(90 * 3); for (let i = 0; i < 90; i++) arr.set([(Math.random() - 0.5) * 12, (Math.random() - 0.5) * 10, (Math.random() - 0.5) * 6], i * 3); return arr }, [])
  useFrame((s, d) => { a.current.rotation.z = s.clock.elapsedTime * 0.12; b.current.rotation.z = -s.clock.elapsedTime * 0.2; const p = lant.current.geometry.attributes.position; for (let i = 0; i < 90; i++) { let y = p.getY(i) + d * 0.4; if (y > 5) y = -5; p.setY(i, y) } p.needsUpdate = true })
  return (
    <group position={[x, 0.6, ZS(6) - 26]}>
      <mesh><circleGeometry args={[3.6, 64]} /><meshBasicMaterial color="#ffd2a6" toneMapped={false} fog={false} /></mesh><mesh position={[0, 0, -0.1]}><circleGeometry args={[4.6, 64]} /><meshBasicMaterial color="#ffb7a0" transparent opacity={0.35} toneMapped={false} fog={false} /></mesh>
      <mesh ref={a} position={[0, 0, 0.5]}><torusGeometry args={[4.6, 0.04, 10, 100]} /><meshBasicMaterial color={GLOW.pink} toneMapped={false} /></mesh>
      <mesh ref={b} position={[0, 0, 0.6]}><torusGeometry args={[5.4, 0.025, 10, 100, 5]} /><meshBasicMaterial color={GLOW.cyan} toneMapped={false} /></mesh>
      <points ref={lant} position={[0, 0, 8]}><bufferGeometry><bufferAttribute attach="attributes-position" args={[pos, 3]} /></bufferGeometry><pointsMaterial size={0.16} color={GLOW.peach} toneMapped={false} transparent opacity={0.9} depthWrite={false} /></points>
    </group>
  )
}

/* ---------------- camera + character rig ---------------- */
function Rig({ mobile, glb }) {
  const { camera, scene, pointer } = useThree()
  const ch = useRef(), v = useMemo(() => new THREE.Vector3(), []), q = useMemo(() => new THREE.Quaternion(), []), eu = useMemo(() => new THREE.Euler(), [])
  const fog = useMemo(() => new THREE.Fog('#ffffff', 14, 72), [])
  scene.fog = fog
  const pose = (i) => {
    if (mobile) return { x: 0, y: i === 4 ? 1.9 : 1.55, s: i === 0 ? 0.68 : 0.5, ry: 0 }
    const L = SIDES[i] === 'L'
    return { x: L ? 2.5 : -2.5, y: 0, s: [1.3, 1.05, 1.05, 1.05, 0.8, 1.05, 1.2][i], ry: i === 0 ? -0.3 : L ? -0.45 : 0.45 }
  }
  useFrame(() => {
    const { k, e } = phase(world.t), t = k + e
    camera.position.set(pointer.x * 0.4, pointer.y * 0.25 + Math.sin(t * 1.1) * 0.35, ZS(0) - SPACING * t)
    const sp = world.v + world.shake * 1.1, tm = performance.now() / 1000
    camera.rotation.set(-0.02 + pointer.y * 0.02 + Math.sin(tm * 53) * 0.004 * sp, -pointer.x * 0.04 + Math.sin(tm * 41) * 0.004 * sp, Math.sin(e * Math.PI) * 0.03 * (k % 2 ? 1 : -1) + Math.sin(tm * 37) * 0.006 * sp)
    world.punch *= 0.93; world.pop *= 0.9; const fv = (mobile ? 55 : 42) + Math.min(1, sp * 1.4) * 9 + world.punch * 14 - world.beat * 1.2; if (Math.abs(camera.fov - fv) > 0.01) { camera.fov = fv; camera.updateProjectionMatrix() }
    const a = pose(k), b = pose(Math.min(6, k + 1))
    const px = lerp(a.x, b.x, e), py = lerp(a.y, b.y, e), ps = lerp(a.s, b.s, e), pr = lerp(a.ry, b.ry, e)
    v.set(px, py, -7).applyQuaternion(camera.quaternion).add(camera.position); ch.current.position.copy(v)
    q.copy(camera.quaternion); eu.set(0, pr + world.pop * 1.1, 0); q.multiply(new THREE.Quaternion().setFromEuler(eu)); ch.current.quaternion.copy(q)
    ch.current.scale.setScalar(ps * (1 + world.pop * 0.2 + world.beat * 0.012))
    const f = PAL[k][2].clone().lerp(PAL[Math.min(6, k + 1)][2], e); fog.color.copy(f)
  })
  return <group ref={ch}><Character glb={glb} /></group>
}

function Post() {
  const ca = useRef(), bl = useRef(), off = useMemo(() => new THREE.Vector2(0.0008, 0.0004), [])
  useFrame(() => { off.set(0.0007 + (world.v + world.shake) * 0.007 + world.beat * 0.0006, 0.0003 + (world.v + world.shake) * 0.0035); if (bl.current) bl.current.intensity = 0.6 + world.beat * 0.45 + world.shake * 0.6 })
  return (
    <EffectComposer multisampling={0}>
      <Bloom ref={bl} mipmapBlur intensity={0.6} luminanceThreshold={0.93} luminanceSmoothing={0.15} />
      <ChromaticAberration ref={ca} offset={off} radialModulation={false} modulationOffset={0} />
      <Noise opacity={0.05} />
      <Vignette offset={0.25} darkness={0.5} />
    </EffectComposer>
  )
}

function Decor({ count }) {
  const items = useMemo(() => Array.from({ length: count }, (_, i) => {
    const r = n => { const v = Math.sin((i + 3) * 57.3 + n * 9.1) * 43758.5453; return v - Math.floor(v) }
    return { p: [(r(1) > 0.5 ? 1 : -1) * (9 + r(2) * 12), (r(3) - 0.5) * 12, 10 - r(4) * 190], r: 0.6 + r(5) * 1.2, ph: r(6) * 6 }
  }), [count])
  return <>{items.map((d, i) => <Floating key={i} p={d.p} amp={0.25} speed={0.5} ph={d.ph}><Island r={d.r} trees={1} rot={d.ph} /></Floating>)}</>
}

export default function Scene({ mobile, glb }) {
  // set pieces sit behind the character, on the side opposite the copy
  const sx = (i) => (mobile ? 0 : SIDES[i] === 'L' ? 3.0 : -3.7)
  return (
    <Canvas flat dpr={[1, mobile ? 1.25 : 1.75]} camera={{ position: [0, 0, 0], fov: mobile ? 55 : 42, near: 0.1, far: 400 }} gl={{ antialias: !mobile, powerPreference: 'high-performance' }}>
      <ambientLight intensity={1.15} />
      <directionalLight position={[4, 6, 5]} intensity={2.1} color="#fff1e6" />
      <directionalLight position={[-5, 2, -3]} intensity={0.7} color="#a9c4ff" />
      <Sky /><Clouds count={mobile ? 18 : 34} /><Stars /><Sparkles count={mobile ? 60 : 140} /><Decor count={mobile ? 6 : 12} />
      <Gate i={0}><TowerIsland x={mobile ? 0 : 2.4} y={mobile ? -5.2 : -2.4} /></Gate>
      <Gate i={1}><Agents x={mobile ? 0 : -4.8} /></Gate>
      <Gate i={2}><NeuralNet x={sx(2)} /></Gate>
      <Gate i={3}><Globe x={mobile ? 0 : -4.6} /></Gate>
      <Gate i={4}><Archipelago /></Gate>
      <Gate i={5}><Journey x={mobile ? 0 : 2.6} /></Gate>
      <Gate i={6}><Portal x={mobile ? 0 : 2.4} /></Gate>
      <Rig mobile={mobile} glb={glb} />
      {!mobile && <Post />}
    </Canvas>
  )
}
