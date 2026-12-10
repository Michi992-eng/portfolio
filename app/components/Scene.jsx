"use client";
import { useMemo, useRef } from "react";
import * as THREE from "three";
import { Canvas, useFrame } from "@react-three/fiber";
import { ContactShadows, Environment, Lightformer } from "@react-three/drei";
import { scrollState } from "./scrollState";

const U = 96, V = 96, R = 220, W = 4, TAU = Math.PI * 2;
const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const ss = (a, b, x) => { const t = cl((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const lerp = (a, b, k) => a + (b - a) * k;
// eased piecewise track: [[stage, value], ...]
const track = (s, k) => { if (s <= k[0][0]) return k[0][1]; for (let i = 0; i < k.length - 1; i++) if (s < k[i + 1][0]) return lerp(k[i][1], k[i + 1][1], ss(k[i][0], k[i + 1][0], s)); return k[k.length - 1][1]; };

// ---- choreography (stage: 0 intro · 1 hoop · 2 ball · 3 clubs · 4 ribbon · 5 contact) ----
const X = [[0, 0], [1, 0], [1.6, 2.5], [1.8, 2.5], [2.2, 0], [2.45, 1.8], [2.85, 1.8], [3.15, 0], [3.7, -2.4], [4.2, -2.4], [4.9, -0.6], [6, -0.6]];
const Y = [[0, 0], [5.0, 0], [5.8, 1.5], [6, 1.5]];
const Z = [[0, 7.4], [2, 7.4], [2.55, 5.0], [2.85, 5.0], [3.3, 7.4], [4.4, 7.8], [5.2, 10.5], [6, 10.5]];
const P = { t: 0, ph: 0, spin: 0, stk: 0, roll: 0, out: 0, tip: [0, 0, 0] };

const rx = (o, a) => { const c = Math.cos(a), s = Math.sin(a), y = o[1] * c - o[2] * s, z = o[1] * s + o[2] * c; o[1] = y; o[2] = z; };
const ry = (o, a) => { const c = Math.cos(a), s = Math.sin(a), x = o[0] * c + o[2] * s, z = -o[0] * s + o[2] * c; o[0] = x; o[2] = z; };
function hoop(u, v, h, o) { const a = TAU * u, b = TAU * v, d = 1.75 + 0.05 * Math.cos(b); o[0] = d * Math.cos(a); o[1] = d * Math.sin(a); o[2] = 0.05 * Math.sin(b); ry(o, 0.95 * Math.sin(P.spin * 0.8)); rx(o, 0.45 * Math.cos(P.spin * 0.55)); ry(o, 0.3); }
function ball(u, v, h, o) { const th = TAU * u, ph = Math.PI * v; o[0] = 1.4 * Math.sin(ph) * Math.cos(th); o[1] = 1.4 * Math.cos(ph); o[2] = 1.4 * Math.sin(ph) * Math.sin(th); ry(o, P.spin); }
function prof(v) {
  if (v < 0.04) return 0.075 * Math.sin((v / 0.04) * 1.5708);
  if (v > 0.9) return 0.2 * Math.sqrt(Math.max(0, 1 - ((v - 0.9) / 0.1) ** 2));
  return 0.07 + 0.13 * ss(0.58, 0.84, v);
}
// club frame: both clubs spin in place; club A zooms toward the camera, rolls over and settles into the ribbon stick. Club B stays.
function cframe(h, x, y, z, o) {
  const s = h ? -1 : 1, w = ss(0, 1, P.stk), rl = P.roll;
  let ang = s * P.ph + (h ? 2 : 0.3);
  if (!h) { const tg = 0.12, d = ((ang - tg + Math.PI) % TAU + TAU) % TAU - Math.PI; ang = tg + d * (1 - w); }
  const k = h ? 1 - ss(0, 1, P.out) : 1 + 0.35 * rl;
  const x2 = x * Math.cos(ang) - y * Math.sin(ang), y2 = x * Math.sin(ang) + y * Math.cos(ang);
  o[0] = x2 * k + s * 1.2 * (h ? 1 : 1 - w) + (h ? 0 : 1.8 * rl - 1.2 * w);
  o[1] = y2 * k;
  o[2] = z * k + (h ? 0 : 1.8 * rl);
}
// ribbon stick: slim straight rod, rounded ends, small ferrule ring where the ribbon is tied
function stick(vh) {
  const cap = Math.pow(Math.sin(Math.PI * cl(vh)), 0.22), f = (vh - 0.96) / 0.014;
  return 0.027 * cap + 0.012 * (1 - ss(0.2, 0.23, vh)) + 0.02 * Math.exp(-f * f);
}
function club(u, v, h, o) {
  const vh = (v - h * 0.5) * 2, w = h ? 0 : ss(0, 1, P.stk);
  const r = lerp(prof(vh), stick(vh), w), len = lerp(2.6, 3.2, w), a = TAU * u;
  cframe(h, r * Math.cos(a), (vh - 0.5) * len, r * Math.sin(a), o);
}
const c1 = [0, 0, 0], c2 = [0, 0, 0], c0 = [0, 0, 0];
function rc(s, t, o) {
  const k = 0.25 + 0.75 * s, ang = s * 22 - t * 2.2;
  o[0] = 6.2 * s + 1.0 * k * Math.cos(ang); o[1] = 1.6 * k * Math.sin(s * 8 - t * 1.4) + 1.0 * k * Math.sin(ang); o[2] = 1.1 * k * Math.sin(s * 6 - t * 1.1);
}

function grid(nu, nv) {
  const g = new THREE.BufferGeometry(), idx = [];
  g.setAttribute("position", new THREE.BufferAttribute(new Float32Array((nu + 1) * (nv + 1) * 3), 3));
  for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const a = i * (nv + 1) + j, b = a + nv + 1; idx.push(a, b, a + 1, b, b + 1, a + 1); }
  g.setAttribute("color", new THREE.BufferAttribute(new Float32Array((nu + 1) * (nv + 1) * 3).fill(1), 3));
  g.setIndex(idx); return g;
}
const A = [0, 0, 0], B = [0, 0, 0];
function fillBody(g, h, a, b) {
  const pos = g.attributes.position.array, col = g.attributes.color.array; let k = 0;
  for (let i = 0; i <= U; i++) {
    const u = i / U, aw = ss(0, 1, a * 1.7 - 0.7 * u), bw = ss(0, 1, b * 1.7 - 0.7 * u);
    for (let j = 0; j <= V; j++, k += 3) {
      const v = (h + j / V) * 0.5;
      if (bw < 1) {
        hoop(u, v, h, A);
        if (aw > 0) { ball(u, v, h, B); const f = 1 + 0.16 * Math.sin(Math.PI * aw); for (let n = 0; n < 3; n++) A[n] = (A[n] + (B[n] - A[n]) * aw) * f; }
      }
      if (bw > 0) { club(u, v, h, B); if (bw < 1) { const f = 1 + 0.16 * Math.sin(Math.PI * bw); for (let n = 0; n < 3; n++) A[n] = (A[n] + (B[n] - A[n]) * bw) * f; } else for (let n = 0; n < 3; n++) A[n] = B[n]; }
      pos[k] = A[0]; pos[k + 1] = A[1]; pos[k + 2] = A[2];
      if (!h) { const t = j / V, sw = ss(0, 1, P.stk), g = ss(0.42, 0.7, t), gr = t < 0.21 ? 0.04 : 1;
        col[k] = lerp(1, gr * lerp(0.9, 1, g), sw); col[k + 1] = lerp(1, gr * lerp(0.15, 1, g), sw); col[k + 2] = lerp(1, gr * lerp(0.4, 1, g), sw); }
    }
  }
  g.attributes.position.needsUpdate = g.attributes.color.needsUpdate = true; g.computeVertexNormals();
}
function fillRibbon(g, t, rev) {
  const pos = g.attributes.position.array; let k = 0;
  const wd = 0.2 * ss(0, 0.3, rev);
  rc(0, t, c0);
  for (let i = 0; i <= R; i++) {
    const se = (i / R) * rev;
    rc(se, t, c1); rc(se + 0.004, t, c2);
    let tx = c2[0] - c1[0], ty = c2[1] - c1[1], tz = c2[2] - c1[2]; const tl = Math.hypot(tx, ty, tz) || 1; tx /= tl; ty /= tl; tz /= tl;
    const ph = se * 9 - t * 1.4, rx = Math.sin(ph), rz = 0.4, ryy = Math.cos(ph);
    const nx = ty * rz - tz * ryy, ny = tz * rx - tx * rz, nz = tx * ryy - ty * rx, nl = Math.hypot(nx, ny, nz) || 1;
    for (let j = 0; j <= W; j++, k += 3) {
      const w = (j / W - 0.5) * wd * (0.6 + 0.4 * se) * (0.3 + 0.7 * ss(0, 0.06, i / R)) / nl;
      pos[k] = P.tip[0] + c1[0] - c0[0] + nx * w; pos[k + 1] = P.tip[1] + c1[1] - c0[1] + ny * w; pos[k + 2] = P.tip[2] + c1[2] - c0[2] + nz * w;
    }
  }
  g.attributes.position.needsUpdate = true; g.computeVertexNormals();
}
// weld normals where grid edges coincide (hides seams)
function weld(ga, gb) {
  const na = ga.attributes.normal.array, nb = gb.attributes.normal.array, Pa = ga.attributes.position.array, Pb = gb.attributes.position.array;
  const join = (n1, p1, i1, n2, p2, i2) => {
    if (Math.hypot(p1[i1] - p2[i2], p1[i1 + 1] - p2[i2 + 1], p1[i1 + 2] - p2[i2 + 2]) > 1e-4) return;
    const x = n1[i1] + n2[i2], y = n1[i1 + 1] + n2[i2 + 1], z = n1[i1 + 2] + n2[i2 + 2], l = Math.hypot(x, y, z) || 1;
    n1[i1] = n2[i2] = x / l; n1[i1 + 1] = n2[i2 + 1] = y / l; n1[i1 + 2] = n2[i2 + 2] = z / l;
  };
  for (let j = 0; j <= V; j++) { join(na, Pa, j * 3, na, Pa, (U * (V + 1) + j) * 3); join(nb, Pb, j * 3, nb, Pb, (U * (V + 1) + j) * 3); }
  for (let i = 0; i <= U; i++) join(na, Pa, (i * (V + 1) + V) * 3, nb, Pb, i * (V + 1) * 3);
  ga.attributes.normal.needsUpdate = gb.attributes.normal.needsUpdate = true;
}

const cols = ["#d9dce2", "#e0527a", "#d9b36a"].map((c) => new THREE.Color(c));
const metal = [1, 0, 0.85], rough = [0.2, 0.12, 0.25];

function Rig() {
  const grp = useRef(), st = useRef(0), clk = useRef(0);
  const geos = useMemo(() => [grid(U, V), grid(U, V)], []);
  const rib = useMemo(() => grid(R, W), []);
  const m = useMemo(() => new THREE.MeshPhysicalMaterial({ vertexColors: true, side: THREE.DoubleSide, envMapIntensity: 1.2, clearcoatRoughness: 0.05, sheen: 0.6, sheenColor: new THREE.Color("#ffffff") }), []);
  const rm = useMemo(() => new THREE.MeshPhysicalMaterial({ color: "#F3B6CC", side: THREE.DoubleSide, roughness: 0.38, metalness: 0, sheen: 1, sheenColor: new THREE.Color("#ffd9e6"), transparent: true, opacity: 0.94, emissive: new THREE.Color("#f3b6cc"), emissiveIntensity: 0.07, envMapIntensity: 0.9 }), []);
  useFrame(({ clock, camera, pointer, size }, dt) => {
    dt = Math.min(dt, 0.05);
    if (scrollState.snap) st.current = scrollState.stage; else st.current += (scrollState.stage - st.current) * (1 - Math.exp(-8 * dt));
    const s = st.current, vel = Math.abs(scrollState.stage - s);
    const a = ss(1.8, 2.3, s), b = ss(2.95, 3.4, s);
    P.roll = (ss(3.4, 4.0, s) * 0.75 + ss(4.0, 4.35, s) * 0.25) * (1 - ss(4.35, 4.85, s));
    P.ph += dt * 1.1;
    P.out = ss(3.3, 3.7, s);
    P.stk = ss(4.0, 4.85, s);
    const rev = ss(4.82, 5.0, s);
    clk.current += dt; P.t = clk.current;
    P.spin += dt * (0.7 + vel * 3);                                             // hoop / ball spin (continuous, scroll adds energy)
        fillBody(geos[0], 0, a, b); fillBody(geos[1], 1, a, b); weld(geos[0], geos[1]);
    cframe(0, 0, 1.47, 0, P.tip);
    fillRibbon(rib, clk.current * 0.9 + vel * 2, rev);
    const wd = [1 - a, a * (1 - b), b], mm = m;
    mm.color.setRGB(0, 0, 0); mm.metalness = mm.roughness = 0;
    wd.forEach((x, n) => { mm.color.r += cols[n].r * x; mm.color.g += cols[n].g * x; mm.color.b += cols[n].b * x; mm.metalness += metal[n] * x; mm.roughness += rough[n] * x; });
    mm.color.lerp(new THREE.Color(1, 1, 1), P.stk); mm.metalness = lerp(mm.metalness, 0.2, P.stk); mm.roughness = lerp(mm.roughness, 0.35, P.stk);
    mm.clearcoat = lerp(a * (1 - b), 1, P.stk);
    const wide = size.width > 900, sc = ss(0.6, 1.0, s);
    grp.current.visible = sc > 0.01;
    grp.current.scale.setScalar(Math.max(sc, 0.001) * (wide ? 1 : 0.78));
    grp.current.position.set(wide ? track(s, X) : 0, wide ? track(s, Y) : 1.1 + track(s, Y) * 0.5, 0);
    grp.current.rotation.set(0.35 * (1 - ss(2.8, 3.4, s)), 0, 0);
    camera.position.set(pointer.x * 0.35, pointer.y * 0.25, track(s, Z) + (wide ? 0 : 1.6));
    camera.lookAt(0, 0, 0);
  });
  return (
    <group ref={grp}>
      {geos.map((g, i) => <mesh key={i} geometry={g} material={m} frustumCulled={false} />)}
      <mesh geometry={rib} material={rm} frustumCulled={false} />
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
