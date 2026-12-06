import * as THREE from 'three'

// 4-step cel-shading ramp
export const grad = (() => { const t = new THREE.DataTexture(new Uint8Array([85, 140, 205, 255]), 4, 1, THREE.RedFormat); t.minFilter = t.magFilter = THREE.NearestFilter; t.needsUpdate = true; return t })()
export const G = {
  sph: new THREE.SphereGeometry(1, 32, 24), cap: new THREE.CapsuleGeometry(1, 1, 8, 16), cone: new THREE.ConeGeometry(1, 1, 18, 1),
  cyl: new THREE.CylinderGeometry(1, 1, 1, 24), box: new THREE.BoxGeometry(1, 1, 1), oct: new THREE.OctahedronGeometry(1, 0),
  circ: new THREE.CircleGeometry(1, 32), arc: new THREE.TorusGeometry(1, 0.12, 10, 40, Math.PI),
}
export const INK = '#171436'

// Toon mesh with an inverted-hull ink outline, the classic anime look
export function T({ g, c, p = [0, 0, 0], r = [0, 0, 0], s = [1, 1, 1], o = 1.06, glow, opacity, children }) {
  const sc = typeof s === 'number' ? [s, s, s] : s
  return (
    <group position={p} rotation={r} scale={sc}>
      <mesh geometry={G[g]}>
        {glow ? <meshBasicMaterial color={glow} toneMapped={false} /> : <meshToonMaterial color={c} gradientMap={grad} transparent={opacity !== undefined} opacity={opacity ?? 1} />}
      </mesh>
      {o && !glow && <mesh geometry={G[g]} scale={o}><meshBasicMaterial color={INK} side={THREE.BackSide} transparent={opacity !== undefined} opacity={opacity ?? 1} /></mesh>}
      {children}
    </group>
  )
}

// Flat unlit shape for face details
export function Flat({ c, p = [0, 0, 0], s = [1, 1, 1], r = [0, 0, 0], opacity = 1 }) {
  return <mesh geometry={G.circ} position={p} scale={s} rotation={r}><meshBasicMaterial color={c} transparent={opacity < 1} opacity={opacity} toneMapped={false} fog={false} /></mesh>
}
