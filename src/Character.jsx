import { useMemo, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { useGLTF } from '@react-three/drei'
import * as THREE from 'three'
import { T, grad, INK } from './toon.jsx'
import { world, phase, lerp, GLOW } from './world.js'

/* A lone-figure silhouette in the manner of anime edits: back to the viewer, long coat and scarf whipping in the wind,
   spiky silver hair. Cloth is simulated on the CPU every frame, and the wind rises when you scroll fast. */
const COAT = '#232a73', COAT2 = '#171c55', PANTS = '#12153f', HAIR = '#e9edff', SKIN = '#ffe0cf', RED = '#ff3d6e'

// per-scene pose: [right-arm raise, head yaw, head pitch, lean]
const POSE = [[0.25, -0.25, 0.05, 0], [1.25, -0.5, 0.2, 0.06], [0.5, 0.5, 0.1, 0], [1.7, -0.45, 0.28, 0.05], [0.1, 0, 0, 0], [0.3, 0.45, 0.1, 0], [2.75, 0, 0.15, -0.04]]
const pose = (k, n) => { const { k: a, e } = phase(world.t); return lerp(POSE[a][n], POSE[Math.min(6, a + 1)][n], e) }

function useCloth(nx, ny) {
  return useMemo(() => {
    const g = new THREE.PlaneGeometry(1, 1, nx, ny)
    return g
  }, [nx, ny])
}
function driveCloth(geo, nx, ny, w0, w1, h, t, wind, ph, drop = 0) {
  const p = geo.attributes.position
  for (let j = 0; j <= ny; j++) {
    const v = j / ny, flow = Math.pow(v, 1.5), w = lerp(w0, w1, v)
    for (let i = 0; i <= nx; i++) {
      const u = i / nx - 0.5, id = j * (nx + 1) + i
      const gust = 0.55 + 0.45 * Math.sin(t * 2.3 + v * 3.2 + ph)
      p.setXYZ(id, u * w + wind * flow * gust * 1.7, -v * h * (1 - wind * 0.12 * flow) + wind * flow * 0.18 - drop * flow,
        0.06 * flow + Math.sin(t * 3.1 + v * 5 + u * 3 + ph) * 0.04 * flow * (0.5 + wind))
    }
  }
  p.needsUpdate = true; geo.computeVertexNormals()
}

function Ribbon({ n = 24, len = 2, color = RED, w0 = 0.17, w1 = 0.05, y = 1.72, z = 0.2, ph = 0, refMove }) {
  const geo = useMemo(() => {
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array((n + 1) * 2 * 3), 3))
    const idx = []; for (let k = 0; k < n; k++) { const a = k * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2) }
    g.setIndex(idx); return g
  }, [n])
  useFrame((s) => {
    const t = s.clock.elapsedTime, wind = refMove.current.wind, p = geo.attributes.position
    for (let k = 0; k <= n; k++) {
      const q = k / n, d = q * len * (0.45 + wind * 0.65)
      const cx = d, cy = y - q * q * 0.5 * (1.3 - wind * 0.7) + Math.sin(t * 5 - q * 9 + ph) * 0.09 * q * (0.4 + wind)
      const cz = z + q * 0.25 + Math.sin(t * 4 - q * 7 + ph + 1) * 0.08 * q
      const tw = q * 5 + t * 2 + ph, w = lerp(w0, w1, q) * 0.5
      p.setXYZ(k * 2, cx, cy + Math.cos(tw) * w, cz + Math.sin(tw) * w)
      p.setXYZ(k * 2 + 1, cx, cy - Math.cos(tw) * w, cz - Math.sin(tw) * w)
    }
    p.needsUpdate = true; geo.computeVertexNormals()
  })
  return <mesh geometry={geo} frustumCulled={false}><meshToonMaterial color={color} gradientMap={grad} side={THREE.DoubleSide} /></mesh>
}

function Tube({ r, h, c, p = [0, 0, 0], r2, ...rest }) {
  return (
    <group position={p} {...rest}>
      <mesh><cylinderGeometry args={[r, r2 ?? r, h, 18]} /><meshToonMaterial color={c} gradientMap={grad} /></mesh>
      <mesh scale={[1.07, 1.01, 1.07]}><cylinderGeometry args={[r, r2 ?? r, h, 18]} /><meshBasicMaterial color={INK} side={THREE.BackSide} /></mesh>
    </group>
  )
}

function Figure() {
  const root = useRef(), head = useRef(), armR = useRef(), foreR = useRef(), armL = useRef(), halo = useRef(), halo2 = useRef(), spikes = useRef([]), glow = useRef()
  const mv = useRef({ wind: 0.5, speed: 0 })
  const { pointer } = useThree()
  const NX = 6, NY = 10
  const gA = useCloth(NX, NY), gB = useCloth(NX, NY), gC = useCloth(4, 8)
  const qa = useMemo(() => new THREE.Quaternion(), []), zAxis = useMemo(() => new THREE.Vector3(0, 0, 1), [])
  // spiky hair: directions on the back and top of the skull, swept toward +x
  const hair = useMemo(() => {
    const out = [], up = new THREE.Vector3(0, 1, 0)
    const dirs = [[0.05, 1, 0.1], [-0.4, 0.9, 0.2], [0.5, 0.85, 0.15], [0.9, 0.5, 0.3], [-0.85, 0.5, 0.35], [0.25, 0.55, 0.85], [-0.35, 0.5, 0.85], [0.75, 0.15, 0.7], [-0.7, 0.1, 0.7], [0.0, 0.0, 1]]
    dirs.forEach((d, i) => {
      const v = new THREE.Vector3(...d).normalize(), sweep = new THREE.Vector3(0.9, -0.2, 0.1).multiplyScalar(0.7 + (i % 3) * 0.25)
      const dd = v.clone().add(sweep).normalize(), q = new THREE.Quaternion().setFromUnitVectors(up, dd)
      out.push({ pos: v.clone().multiplyScalar(0.25), q, len: 0.55 + (i % 4) * 0.12, r: 0.15 - (i % 3) * 0.018, sw: i * 1.3 })
    })
    return out
  }, [])

  useFrame((s, dt) => {
    const t = s.clock.elapsedTime, speed = Math.min(1, Math.abs(world.target - world.t) * 1.2)
    mv.current.speed += (speed - mv.current.speed) * 0.1
    const wind = 0.5 + mv.current.speed * 1.1 + Math.sin(t * 0.7) * 0.12; mv.current.wind = wind
    root.current.position.y = Math.sin(t * 1.5) * 0.035
    root.current.rotation.z = pose(0, 3) + Math.sin(t * 0.9) * 0.012
    head.current.rotation.y += (pose(0, 1) + pointer.x * 0.3 - head.current.rotation.y) * 0.07
    head.current.rotation.x += (-pose(0, 2) - pointer.y * 0.18 - head.current.rotation.x) * 0.07
    const rz = pose(0, 0)
    armR.current.rotation.z += (rz + Math.sin(t * 6) * Math.max(0, rz - 2.3) * 0.14 - armR.current.rotation.z) * 0.1
    foreR.current.rotation.z += ((rz > 2.3 ? 0.35 + Math.sin(t * 6) * 0.25 : 0.12) - foreR.current.rotation.z) * 0.1
    armL.current.rotation.z = -0.12 - Math.sin(t * 1.5) * 0.02
    halo.current.scale.setScalar(1 + world.beat * 0.05); halo2.current.scale.setScalar(1 + world.beat * 0.03); halo.current.rotation.z = t * 0.25; halo2.current.rotation.z = -t * 0.17
    glow.current.scale.setScalar(1 + Math.sin(t * 2.4) * 0.08)
    driveCloth(gA, NX, NY, 0.5, 0.95, 0.95, t, wind, 0, 0.1)
    driveCloth(gB, NX, NY, 0.4, 0.8, 0.8, t * 1.07, wind * 1.08, 1.7, 0.05)
    driveCloth(gC, 4, 8, 0.3, 0.55, 0.6, t * 0.93, wind * 0.9, 3.1, 0.02)
    spikes.current.forEach((g, i) => { if (!g) return; qa.setFromAxisAngle(zAxis, Math.sin(t * (2.2 + (i % 3) * 0.4) + hair[i].sw) * (0.08 + wind * 0.1) - wind * 0.12); g.quaternion.copy(hair[i].q).multiply(qa) })
  })

  return (
    <group scale={0.9}>
      {/* floating rock the figure stands on */}
      <group position={[0, -0.03, 0]}>
        <T g="cyl" c="#5156b4" p={[0, -0.12, 0]} s={[0.85, 0.2, 0.85]} />
        <T g="cone" c="#2c3088" p={[0, -0.9, 0]} r={[Math.PI, 0, 0]} s={[0.8, 1.1, 0.8]} />
        <mesh position={[0, 0.0, 0]} rotation={[-Math.PI / 2, 0, 0]}><torusGeometry args={[0.84, 0.014, 8, 80]} /><meshBasicMaterial color={GLOW.cyan} toneMapped={false} /></mesh>
      </group>
      {/* legs + boots */}
      {[-1, 1].map(sx => (
        <group key={sx} position={[sx * 0.14, 0, 0]}>
          <Tube r={0.1} r2={0.085} h={0.96} c={PANTS} p={[0, 0.55, 0]} />
          <Tube r={0.125} h={0.28} c="#0b0c28" p={[0, 0.14, 0.02]} />
          <mesh position={[0, 0.03, 0.04]}><boxGeometry args={[0.26, 0.04, 0.34]} /><meshBasicMaterial color={GLOW.cyan} toneMapped={false} /></mesh>
        </group>
      ))}
      <group ref={root}>
      {/* body */}
      <group position={[0, 0, 0]}>
        <Tube r={0.3} r2={0.26} h={0.85} c={COAT} p={[0, 1.4, 0]} />
        <Tube r={0.28} r2={0.3} h={0.1} c={COAT2} p={[0, 0.98, 0]} />
        {/* collar */}
        <Tube r={0.2} r2={0.24} h={0.16} c={COAT2} p={[0, 1.8, 0]} />
        {/* coat tails (cloth) */}
        <group position={[0, 1.0, 0.2]}><mesh geometry={gA}><meshToonMaterial color={COAT} gradientMap={grad} side={THREE.DoubleSide} /></mesh></group>
        <group position={[0.02, 1.0, 0.26]}><mesh geometry={gB} scale={[0.82, 1, 1]}><meshToonMaterial color={COAT2} gradientMap={grad} side={THREE.DoubleSide} /></mesh></group>
        <group position={[0, 1.62, 0.3]}><mesh geometry={gC}><meshToonMaterial color="#2d358a" gradientMap={grad} side={THREE.DoubleSide} /></mesh></group>
        {/* emblem: tiny node graph */}
        <group ref={glow} position={[0, 1.42, 0.33]}>
          <mesh><torusGeometry args={[0.1, 0.008, 6, 40]} /><meshBasicMaterial color={GLOW.cyan} toneMapped={false} /></mesh>
          {[[0, 0.0], [0.05, 0.05], [-0.05, 0.04], [0, -0.06]].map(([x, y], i) => <mesh key={i} position={[x, y, 0]} scale={0.014}><sphereGeometry /><meshBasicMaterial color={GLOW.cyan} toneMapped={false} /></mesh>)}
        </group>
        {/* arms */}
        <group ref={armL} position={[-0.36, 1.68, 0]}>
          <T g="sph" c={COAT} s={0.14} />
          <Tube r={0.075} r2={0.07} h={0.55} c={COAT} p={[0, -0.28, 0]} />
          <T g="sph" c={SKIN} p={[0, -0.6, 0]} s={0.085} />
        </group>
        <group ref={armR} position={[0.36, 1.68, 0]}>
          <T g="sph" c={COAT} s={0.14} />
          <Tube r={0.075} r2={0.07} h={0.55} c={COAT} p={[0, -0.28, 0]} />
          <group ref={foreR} position={[0, -0.56, 0]}><Tube r={0.065} r2={0.06} h={0.45} c={COAT2} p={[0, -0.22, 0]} /><T g="sph" c={SKIN} p={[0, -0.48, 0]} s={0.085} /></group>
        </group>
        {/* head */}
        <group ref={head} position={[0, 2.0, 0]}>
          <T g="sph" c={SKIN} s={0.25} />
          <T g="sph" c="#c9d1ff" p={[0, 0.04, 0.05]} s={[0.27, 0.25, 0.27]} o={1.06} />
          {hair.map((h, i) => (
            <group key={i} position={h.pos.toArray()} ref={el => (spikes.current[i] = el)} quaternion={h.q}>
              <T g="cone" c={i % 3 ? HAIR : '#c9d1ff'} p={[0, h.len / 2 - 0.03, 0]} s={[h.r, h.len, h.r]} />
            </group>
          ))}
          <mesh position={[0, 0.02, 0]} rotation={[0, 0, 0]} scale={0.31}><torusGeometry args={[1, 0.06, 8, 36, Math.PI]} /><meshToonMaterial color="#12153f" gradientMap={grad} /></mesh>
          {[-1, 1].map(sx => <group key={sx}><T g="cyl" c="#12153f" p={[sx * 0.3, 0, 0]} r={[0, 0, Math.PI / 2]} s={[0.1, 0.09, 0.1]} /><mesh position={[sx * 0.36, 0, 0]} rotation={[0, 0, Math.PI / 2]} scale={[0.06, 0.02, 0.06]}><cylinderGeometry /><meshBasicMaterial color={GLOW.cyan} toneMapped={false} /></mesh></group>)}
        </group>
        <Ribbon refMove={mv} y={1.76} z={0.2} n={26} len={2.2} />
        <Ribbon refMove={mv} y={1.72} z={0.26} n={20} len={1.5} ph={2.2} w0={0.12} w1={0.04} color="#ff7aa0" />
      </group>
      </group>
      {/* halo rings behind the figure */}
      <mesh ref={halo} position={[0, 1.5, -0.8]}><torusGeometry args={[1.7, 0.012, 8, 120]} /><meshBasicMaterial color={GLOW.pink} toneMapped={false} /></mesh>
      <mesh ref={halo2} position={[0, 1.5, -0.9]}><torusGeometry args={[2.05, 0.007, 8, 120, 4.4]} /><meshBasicMaterial color={GLOW.cyan} toneMapped={false} /></mesh>
    </group>
  )
}

// Drop a GLB at /public/models/character.glb and it replaces the procedural figure.
function GLBModel() {
  const { scene } = useGLTF('/models/character.glb')
  const obj = useMemo(() => {
    const c = scene.clone(true), box = new THREE.Box3().setFromObject(c), size = box.getSize(new THREE.Vector3())
    c.scale.setScalar(2.3 / Math.max(size.y, 0.001)); box.setFromObject(c); c.position.sub(box.getCenter(new THREE.Vector3())); return c
  }, [scene])
  const g = useRef()
  useFrame((s) => { g.current.position.y = 0.7 + Math.sin(s.clock.elapsedTime * 1.6) * 0.06 })
  return <group ref={g} position={[0, 0.7, 0]}><primitive object={obj} /></group>
}

export default function Character({ glb }) {
  return <group position={[0, glb ? -0.7 : -1.2, 0]}>{glb ? <GLBModel /> : <Figure />}</group>
}
