"use client";
import { useMemo, useRef } from "react";
import * as THREE from "three";
import { Canvas, useFrame } from "@react-three/fiber";
import { ContactShadows, Environment, Lightformer } from "@react-three/drei";
import { scrollState } from "./scrollState";

const U = 96, V = 48, TAU = Math.PI * 2;
const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const ss = (a, b, x) => { const t = cl((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const kf = (arr, s) => { const i = Math.min(arr.length - 2, Math.floor(s)); return arr[i] + (arr[i + 1] - arr[i]) * cl(s - i); };

// ---- four shapes sharing one (u, v) parametrisation; h = which half-mesh (v split in two) ----
function hoop(u, v, h, t, o) { const a = TAU * u, b = TAU * v, d = 1.85 + 0.06 * Math.cos(b); o[0] = d * Math.cos(a); o[1] = d * Math.sin(a); o[2] = 0.07 * Math.sin(b); }
function ball(u, v, h, t, o) { const th = TAU * u, ph = Math.PI * v; o[0] = 1.4 * Math.sin(ph) * Math.cos(th); o[1] = 1.4 * Math.cos(ph); o[2] = 1.4 * Math.sin(ph) * Math.sin(th); }
function prof(v) {
  if (v < 0.04) return 0.075 * Math.sin((v / 0.04) * 1.5708);
  const neck = 0.07 + 0.13 * ss(0.58, 0.84, v);
  if (v > 0.9) return 0.2 * Math.sqrt(Math.max(0, 1 - ((v - 0.9) / 0.1) ** 2));
  return neck;
}
function club(u, v, h, t, o) {
  const vh = (v - h * 0.5) * 2, r = prof(vh), a = TAU * u;
  let x = r * Math.cos(a), y = (vh - 0.5) * 2.6, z = r * Math.sin(a);
  const s = h ? -1 : 1, ang = s * t * 1.5 + (h ? 2 : 0.3), tilt = s * t * 0.9;
  let x2 = x * Math.cos(ang) - y * Math.sin(ang), y2 = x * Math.sin(ang) + y * Math.cos(ang);
  let x3 = x2 * Math.cos(tilt) + z * Math.sin(tilt), z3 = -x2 * Math.sin(tilt) + z * Math.cos(tilt);
  o[0] = x3 + s * 1.0 * Math.cos(t * 0.7); o[1] = y2 + s * 0.6 * Math.sin(t * 1.1); o[2] = z3 + s * 0.7 * Math.sin(t * 0.7);
}
const c1 = [0, 0, 0], c2 = [0, 0, 0];
function rc(s, t, o) {
  const ang = s * 24 - t * 2;
  o[0] = 5.6 * (s - 0.5) + 0.8 * Math.cos(ang); o[1] = 1.3 * Math.sin(s * 8 - t * 1.3) + 0.8 * Math.sin(ang); o[2] = 1.1 * Math.sin(s * 6 - t);
}
function ribbon(u, v, h, t, o) {
  rc(u, t, c1); rc(u + 0.004, t, c2);
  let tx = c2[0] - c1[0], ty = c2[1] - c1[1], tz = c2[2] - c1[2]; const tl = Math.hypot(tx, ty, tz) || 1; tx /= tl; ty /= tl; tz /= tl;
  const ph = u * 9 - t * 1.4, rx = Math.sin(ph), ry = Math.cos(ph), rz = 0.4;
  let nx = ty * rz - tz * ry, ny = tz * rx - tx * rz, nz = tx * ry - ty * rx; const nl = Math.hypot(nx, ny, nz) || 1;
  const w = (v - 0.5) * 0.09 * (0.6 + 0.4 * u) / nl;
  o[0] = c1[0] + nx * w; o[1] = c1[1] + ny * w; o[2] = c1[2] + nz * w;
}

function makeGeo() {
  const g = new THREE.BufferGeometry(), idx = [];
  g.setAttribute("position", new THREE.BufferAttribute(new Float32Array((U + 1) * (V + 1) * 3), 3));
  for (let i = 0; i < U; i++) for (let j = 0; j < V; j++) { const a = i * (V + 1) + j, b = a + V + 1; idx.push(a, b, a + 1, b, b + 1, a + 1); }
  g.setIndex(idx); return g;
}
const A = [0, 0, 0], B = [0, 0, 0], tmp = [0, 0, 0];
function fill(g, h, t, a, b, c) {
  const pos = g.attributes.position.array; let k = 0;
  for (let i = 0; i <= U; i++) {
    const u = i / U, aw = ss(0, 1, a * 1.7 - 0.7 * u), bw = ss(0, 1, b * 1.7 - 0.7 * u), cw = ss(0, 1, c * 1.7 - 0.7 * u);
    for (let j = 0; j <= V; j++, k += 3) {
      const v = (h + j / V) * 0.5;
      hoop(u, v, h, t, A);
      if (aw > 0) { ball(u, v, h, t, B); const f = 1 + 0.16 * Math.sin(Math.PI * aw); for (let n = 0; n < 3; n++) A[n] = (A[n] + (B[n] - A[n]) * aw) * f; }
      if (bw > 0) { club(u, v, h, t, B); const f = 1 + 0.16 * Math.sin(Math.PI * bw); for (let n = 0; n < 3; n++) A[n] = (A[n] + (B[n] - A[n]) * bw) * f; }
      if (cw > 0) { ribbon(u, v, h, t, B); const q = Math.pow(cw, 0.55); for (let n = 0; n < 3; n++) A[n] += (B[n] - A[n]) * q; }
      pos[k] = A[0]; pos[k + 1] = A[1]; pos[k + 2] = A[2];
    }
  }
  g.attributes.position.needsUpdate = true; g.computeVertexNormals();
}
// weld normals where two grid edges coincide in space (seams)
function weld(ga, gb, pa, pb) {
  const na = ga.attributes.normal.array, nb = gb.attributes.normal.array, P = ga.attributes.position.array, Q = gb.attributes.position.array;
  const join = (n1, p1, i1, n2, p2, i2) => {
    if (Math.hypot(p1[i1] - p2[i2], p1[i1 + 1] - p2[i2 + 1], p1[i1 + 2] - p2[i2 + 2]) > 1e-4) return;
    const x = n1[i1] + n2[i2], y = n1[i1 + 1] + n2[i2 + 1], z = n1[i1 + 2] + n2[i2 + 2], l = Math.hypot(x, y, z) || 1;
    n1[i1] = n2[i2] = x / l; n1[i1 + 1] = n2[i2 + 1] = y / l; n1[i1 + 2] = n2[i2 + 2] = z / l;
  };
  for (let j = 0; j <= V; j++) { join(na, P, j * 3, na, P, (U * (V + 1) + j) * 3); join(nb, Q, j * 3, nb, Q, (U * (V + 1) + j) * 3); }
  for (let i = 0; i <= U; i++) join(na, P, (i * (V + 1) + V) * 3, nb, Q, i * (V + 1) * 3);
  ga.attributes.normal.needsUpdate = gb.attributes.normal.needsUpdate = true;
}

const cols = ["#d9dce2", "#e0527a", "#d9b36a", "#f2b3c6"].map((c) => new THREE.Color(c));
const metal = [1, 0, 0.85, 0.05], rough = [0.2, 0.12, 0.25, 0.38];

const WT = new THREE.Vector3(), WY = new THREE.Vector3(0, 1, 0);
function Rig() {
  const grp = useRef(), wand = useRef(), st = useRef(0);
  const m = useMemo(() => new THREE.MeshPhysicalMaterial({ side: THREE.DoubleSide, envMapIntensity: 1.2, clearcoatRoughness: 0.05, sheen: 0.6, sheenColor: new THREE.Color("#ffffff") }), []);
  const geos = useMemo(() => [makeGeo(), makeGeo()], []);
  useFrame(({ clock, camera, pointer, size }, dt) => {
    const t = clock.elapsedTime;
    st.current += (scrollState.stage - st.current) * (1 - Math.exp(-8 * dt));
    const s = st.current, a = ss(0.25, 0.6, s), b = ss(1.25, 1.6, s), c = ss(2.25, 2.6, s);
    const tt = t * 0.9 + s * 1.8;
    fill(geos[0], 0, tt, a, b, c); fill(geos[1], 1, tt, a, b, c); weld(geos[0], geos[1]);
    const w = [1 - a, a * (1 - b), b * (1 - c), c];
    m.color.setRGB(0, 0, 0); m.metalness = m.roughness = 0;
    w.forEach((x, n) => { m.color.r += cols[n].r * x; m.color.g += cols[n].g * x; m.color.b += cols[n].b * x; m.metalness += metal[n] * x; m.roughness += rough[n] * x; });
    m.clearcoat = a * (1 - b);
    rc(0, tt, c1); rc(0.01, tt, c2);
    WT.set(c1[0] - c2[0], c1[1] - c2[1], c1[2] - c2[2]).normalize();
    wand.current.position.set(c1[0], c1[1], c1[2]).addScaledVector(WT, 0.8);
    wand.current.quaternion.setFromUnitVectors(WY, WT);
    wand.current.scale.setScalar(Math.max(c, 0.001));
    const wide = size.width > 900;
    grp.current.position.set(wide ? 1.7 * (1 - ss(3.2, 4, s)) : 0, wide ? 0 : 1.0, 0);
    grp.current.rotation.set(0.5 * Math.sin(t * 0.3) * (1 - c * 0.7), t * 0.25 * (1 - c * 0.8) + s * 0.8, 0.2 * Math.sin(t * 0.2));
    const z = kf([7.4, 6.8, 8.2, 10.5, 11.5], s);
    camera.position.set(Math.sin(s * 0.7) * 1.2 + pointer.x * 0.4, 0.4 * Math.cos(s * 0.9) + pointer.y * 0.3, wide ? z : z + 2);
    camera.lookAt(0, 0, 0);
  });
  return (
    <group ref={grp}>
      <mesh ref={wand}><cylinderGeometry args={[0.03, 0.04, 1.6, 16]} /><meshStandardMaterial color="#e8e6df" metalness={0.6} roughness={0.25} /></mesh>
      {geos.map((g, i) => <mesh key={i} geometry={g} material={m} frustumCulled={false} />)}
    </group>
  );
}

export default function Scene() {
  return (
    <Canvas dpr={[1, 2]} camera={{ fov: 38, position: [0, 0, 8] }} gl={{ antialias: true, alpha: true }}>
      <ambientLight intensity={0.12} />
      <spotLight position={[5, 6, 5]} angle={0.5} penumbra={1} intensity={60} color="#fff3e6" />
      <Environment resolution={256}>
        <Lightformer form="rect" intensity={5} position={[0, 5, -2]} scale={[12, 3, 1]} />
        <Lightformer form="rect" intensity={3} color="#9bb6ff" position={[-6, 0, 2]} rotation-y={Math.PI / 2} scale={[8, 4, 1]} />
        <Lightformer form="rect" intensity={3} color="#ffd2a8" position={[6, 1, 3]} rotation-y={-Math.PI / 2} scale={[8, 3, 1]} />
        <Lightformer form="ring" intensity={2} position={[0, -1, 6]} scale={4} />
      </Environment>
      <Rig />
      <ContactShadows position={[0, -2.8, 0]} opacity={0.5} scale={16} blur={2.8} far={6} />
    </Canvas>
  );
}
