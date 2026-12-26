"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { ContactShadows, Environment, Lightformer } from "@react-three/drei";
import { scrollState } from "./scrollState";

const U = 96, V = 96, R = 220, W = 4, TAU = Math.PI * 2;
const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const ss = (a, b, x) => { const t = cl((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const lerp = (a, b, k) => a + (b - a) * k;
// eased piecewise track: [[stage, value], ...]
const track = (s, k) => { if (s <= k[0][0]) return k[0][1]; for (let i = 0; i < k.length - 1; i++) if (s < k[i + 1][0]) return lerp(k[i][1], k[i + 1][1], ss(k[i][0], k[i + 1][0], s)); return k[k.length - 1][1]; };

// ---- choreography (stage: 0 intro · 1 hoop · 2 ball · 3 clubs · 4 ribbon · 5 contact) ----
const X = [[0, 0], [1, 0], [1.6, 2.5], [1.8, 2.5], [2.2, 0], [2.45, 1.8], [2.85, 1.8], [3.0, 0], [3.4, -2.3], [4.5, -2.3], [4.95, -0.6], [6, -0.6]];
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
// club frame: both clubs roll slowly side by side through the projects; then club B leaves and club A zooms in and settles into the ribbon stick.
function cframe(h, x, y, z, o) {
  const s = h ? -1 : 1, w = ss(0, 1, P.stk), rl = P.roll;
  let ang = s * P.ph + (h ? 2 : 0.3);
  if (!h) { const tg = 0.12, d = ((ang - tg + Math.PI) % TAU + TAU) % TAU - Math.PI; ang = tg + d * (1 - w); }
  const k = h ? 1 - ss(0, 1, P.out) : 1 + 0.35 * rl;
  const x2 = x * Math.cos(ang) - y * Math.sin(ang), y2 = x * Math.sin(ang) + y * Math.cos(ang);
  o[0] = x2 * k + s * 1.35 * (h ? 1 : 1 - w) + (h ? 0 : 1.8 * rl - 1.2 * w);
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

// picked apparatus: the stage whose look it borrows, plus where it sits when the free side is right / left
const PICK = [
  { m: 1.5, z: 7.4, x: [2.5, -2.5] },
  { m: 2.6, z: 7.4, x: [2.3, -2.3] },
  { m: 3.8, z: 7.4, x: [2.3, -2.3] },
  { m: 5.0, z: 10.5, x: [-0.6, -6] },
];

// centred layout for the home page: where each apparatus sits on the stage
const RX = [[0, 0], [4.45, 0], [4.95, -1.55], [6, -1.55]];
const RY = [[0, 0.3], [4.5, 0.3], [4.95, -0.25], [6, -0.25]];
const RZ = [[0, 11], [2, 11], [2.55, 11], [2.85, 11], [3.3, 11], [4.4, 11], [5.0, 14], [5.2, 14], [5.6, 11], [6, 11]];
const RPICK = [{ z: 11, x: 0 }, { z: 11, x: 0 }, { z: 11, x: 0 }, { z: 14, x: -1.55 }];

function Rig({ room }) {
  const ov = useRef({ w: 0, m: 0, x: 0, z: 7.4 }), auto = useRef(0), away = useRef(0);
  const grp = useRef(), st = useRef(0), clk = useRef(0);
  const geos = useMemo(() => [grid(U, V), grid(U, V)], []);
  const rib = useMemo(() => grid(R, W), []);
  const m = useMemo(() => new THREE.MeshPhysicalMaterial({ vertexColors: true, side: THREE.DoubleSide, envMapIntensity: 1.2, clearcoatRoughness: 0.05, sheen: 0.6, sheenColor: new THREE.Color("#ffffff") }), []);
  const rm = useMemo(() => new THREE.MeshPhysicalMaterial({ color: "#F3B6CC", side: THREE.DoubleSide, roughness: 0.38, metalness: 0, sheen: 1, sheenColor: new THREE.Color("#ffd9e6"), transparent: true, opacity: 0.94, emissive: new THREE.Color("#f3b6cc"), emissiveIntensity: 0.07, envMapIntensity: 0.9 }), []);
  useFrame(({ clock, camera, pointer, size }, dt) => {
    dt = Math.min(dt, 0.05);
    if (scrollState.snap) st.current = scrollState.stage; else st.current += (scrollState.stage - st.current) * (1 - Math.exp(-8 * dt));
    const s = st.current, vel = Math.abs(scrollState.stage - s);
    // m drives which apparatus is shown: the scroll stage, or the corner switcher's pick
    // the about page runs through all four apparatus by itself; a manual pick still wins
    const chapter = room ? wordAt(scrollState.stage) : -1;
    auto.current = chapter === 1 ? auto.current + dt : 0;
    const pi = scrollState.pick ?? (chapter === 1 ? Math.floor(auto.current / 4.5) % PICK.length : null);
    const o = ov.current, pk = pi === null ? null : PICK[pi];
    // the background page belongs to the routine
    away.current += ((chapter === 2 ? 1 : 0) - away.current) * (scrollState.snap ? 1 : 1 - Math.exp(-6 * dt));
    if (pk) {
      const at = room ? RPICK[pi] : { z: pk.z, x: pk.x[s > 3.15 && s < 4.5 ? 1 : 0] }, k = 1 - Math.exp(-2.5 * dt);
      if (o.w < 0.01) { o.m = s; o.x = at.x; o.z = at.z; }
      o.m += (pk.m - o.m) * k; o.x += (at.x - o.x) * k; o.z += (at.z - o.z) * k;
    }
    o.w += ((pk ? 1 : 0) - o.w) * (1 - Math.exp(-4 * dt));
    const m3 = lerp(s, o.m, o.w);
    scrollState.shown = m3 < 0.6 ? -1 : m3 < 2.2 ? 0 : m3 < 3.2 ? 1 : m3 < 4.75 ? 2 : 3;
    const a = ss(1.8, 2.3, m3), b = ss(2.95, 3.4, m3);
    P.roll = ss(4.5, 4.7, m3) * (1 - ss(4.7, 4.95, m3));
    P.out = ss(4.48, 4.75, m3);
    P.stk = ss(4.55, 4.95, m3);
    if (P.stk < 0.001) P.ph += dt * 0.45; // ~14s per turn; held during the morph so the club settles without jumping
    const rev = ss(4.82, 5.0, m3);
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
    // on the home page the figure takes the stage back for the contact scene
    const wide = size.width > 900, sc = ss(0.6, 1.0, m3) * (room ? (1 - ss(5.15, 5.45, s) * (1 - o.w)) * (1 - away.current) : 1);
    grp.current.visible = sc > 0.01;
    grp.current.scale.setScalar(Math.max(sc, 0.001) * (wide ? (room ? 0.98 : 1) : 0.78) * lerp(1, 0.74, ss(3.0, 3.4, m3) * (1 - ss(4.5, 4.9, m3))));
    grp.current.rotation.set(0.35 * (1 - ss(2.8, 3.4, m3)), 0, 0);
    if (room) {
      const gx = lerp(track(s, RX), o.x, o.w), gy = lerp(track(s, RY), track(m3, RY), o.w);
      grp.current.position.set(wide ? gx : gx * 0.78, wide ? gy : gy + 0.8, 0);
      camera.position.set(pointer.x * 0.35, 0.1 + pointer.y * 0.2, lerp(track(s, RZ), o.z, o.w) + (wide ? 0 : 3.2));
      camera.lookAt(0, -0.45, 0);
    } else {
      const ty = track(s, Y) * (1 - o.w);
      grp.current.position.set(wide ? lerp(track(s, X), o.x, o.w) : 0, wide ? ty : 1.1 + ty * 0.5, 0);
      camera.position.set(pointer.x * 0.35, pointer.y * 0.25, lerp(track(s, Z), o.z, o.w) + (wide ? 0 : 1.6));
      camera.lookAt(0, 0, 0);
    }
  });
  return (
    <group ref={grp}>
      {geos.map((g, i) => <mesh key={i} geometry={g} material={m} frustumCulled={false} />)}
      <mesh geometry={rib} material={rm} frustumCulled={false} />
    </group>
  );
}

// ---- home page set: wireframe room, round stage, curved 3D title, particle figure ----
const DISC = 4.5, RW = 5.35, FLOOR = -1.95, CEIL = 3.9, BACK = -6.4, FRONT = 20, TOP = FLOOR + 0.22;
function roomLines() {
  const p = [], seg = (...v) => p.push(...v);
  const steps = (a, b, n) => Array.from({ length: n + 1 }, (_, i) => lerp(a, b, i / n));
  for (const z of steps(BACK, FRONT, 8)) { // ribs running around the room
    seg(-RW, FLOOR, z, RW, FLOOR, z, -RW, CEIL, z, RW, CEIL, z, -RW, FLOOR, z, -RW, CEIL, z, RW, FLOOR, z, RW, CEIL, z);
  }
  for (const x of steps(-RW, RW, 4)) seg(x, FLOOR, BACK, x, FLOOR, FRONT, x, CEIL, BACK, x, CEIL, FRONT, x, FLOOR, BACK, x, CEIL, BACK);
  for (const y of steps(FLOOR, CEIL, 3)) seg(-RW, y, BACK, -RW, y, FRONT, RW, y, BACK, RW, y, FRONT, -RW, y, BACK, RW, y, BACK);
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(p, 3));
  return g;
}
const setScale = (size) => cl(size.width / size.height / 1.2, 0.55, 1); // plate + titles shrink together on narrow screens
const shownStage = () => (scrollState.pick === null ? scrollState.stage : PICK[scrollState.pick].m);
const storyStage = () => scrollState.stage; // room + titles follow the scroll, even while an apparatus is picked
const isLight = (s) => wordAt(s) % 2 === 1; // every other section is light
const PAL = {
  dark: { fog: "#0a0a0c", line: "#ffffff", disc: "#2b2b30" },
  light: { fog: "#f1f0eb", line: "#111114", disc: "#dddcd6" },
};
for (const k in PAL) for (const c in PAL[k]) PAL[k][c] = new THREE.Color(PAL[k][c]);

function Room() {
  const walls = useRef(), plate = useRef(), fog = useRef(), disc = useRef(), ink = useRef([]);
  const lines = useMemo(roomLines, []);
  useFrame(({ size }, dt) => {
    const q = setScale(size);
    plate.current.scale.set(q, 1, q);
    walls.current.scale.x = Math.max(cl(size.width / size.height / 1.76, 0.5, 1.3), (DISC * q + 0.5) / RW);
    const t = PAL[isLight(storyStage()) ? "light" : "dark"], k = scrollState.snap ? 1 : 1 - Math.exp(-6 * Math.min(dt, 0.05));
    fog.current.color.lerp(t.fog, k); disc.current.color.lerp(t.disc, k);
    ink.current.forEach((m) => m?.color.lerp(t.line, k));
  });
  const ring = (r, opacity, i) => (
    <mesh position-y={TOP + 0.004} rotation-x={-Math.PI / 2}>
      <ringGeometry args={[r, r + 0.014, 160]} />
      <meshBasicMaterial ref={(m) => { ink.current[i] = m; }} color="#ffffff" transparent opacity={opacity} depthWrite={false} />
    </mesh>
  );
  return (
    <>
      <fog ref={fog} attach="fog" args={["#0a0a0c", 14, 38]} />
      <group ref={walls}>
        <lineSegments geometry={lines}>
          <lineBasicMaterial ref={(m) => { ink.current[0] = m; }} color="#ffffff" transparent opacity={0.17} depthWrite={false} />
        </lineSegments>
      </group>
      <group ref={plate}>
        <mesh position-y={FLOOR + 0.11}>
          <cylinderGeometry args={[DISC, DISC, 0.22, 200]} />
          <meshBasicMaterial ref={disc} color="#2b2b30" />
        </mesh>
        {ring(DISC - 0.03, 0.3, 1)}
        {ring(2.75, 0.16, 2)}
      </group>
    </>
  );
}

// extruded-looking words that wrap around the front of the stage
const WORDS = ["MICHID-ERDENE", "ABOUT", "BACKGROUND", "PROJECTS", "EDUCATION", "SAY HELLO"];
const wordAt = (s) => (s < 0.85 ? 0 : s < 2.1 ? 1 : s < 3.15 ? 2 : s < 4.6 ? 3 : s < 5.3 ? 4 : 5);
const LAYERS = 16;
function Word({ text, index }) {
  const grp = useRef(), ang = useRef(null);
  const { geo, mats } = useMemo(() => {
    const c = document.createElement("canvas"), x = c.getContext("2d"), font = FONT;
    x.font = font;
    c.width = Math.ceil(x.measureText(text).width) + 40; c.height = 190;
    x.font = font; x.fillStyle = "#fff"; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText(text, c.width / 2, 103);
    const map = new THREE.CanvasTexture(c); map.anisotropy = 8; map.colorSpace = THREE.SRGBColorSpace;
    const r = 3.7, ratio = c.width / c.height, w = Math.min(5.1, 0.7 * ratio), h = w / ratio;
    const geo = new THREE.CylinderGeometry(r, r, h, 96, 1, true, -w / r / 2, w / r);
    geo.translate(0, h / 2, 0);
    const mats = Array.from({ length: LAYERS }, () => new THREE.MeshBasicMaterial({ map, alphaTest: 0.5, fog: false }));
    return { geo, mats };
  }, [text]);
  useFrame(({ size }, dt) => {
    const q = setScale(size);
    grp.current.scale.x = grp.current.scale.z = q;
    const s = storyStage(), on = wordAt(s) === index ? 1 : 0;
    // turntable: finished titles swing out to the left, upcoming ones wait on the right
    const to = on ? 0 : index < wordAt(s) ? -1.6 : 1.6;
    if (ang.current === null || scrollState.snap) ang.current = to;
    ang.current += (to - ang.current) * (1 - Math.exp(-5 * Math.min(dt, 0.05)));
    const off = Math.abs(ang.current) / 1.6;
    grp.current.visible = off < 0.93;
    grp.current.scale.y = 1 - 0.6 * off;
    grp.current.rotation.y = ang.current;
    const light = isLight(s);
    mats.forEach((m, i) => {
      if (i === LAYERS - 1) m.color.set(light ? "#101012" : "#f4f3ee");
      else m.color.setScalar(light ? lerp(0.22, 0.12, i / LAYERS) : lerp(0.09, 0.3, i / LAYERS));
    });
  });
  return (
    <group ref={grp} position-y={TOP} visible={false}>
      {mats.map((m, i) => { const q = 1 - 0.0045 * (LAYERS - 1 - i); return <mesh key={i} geometry={geo} material={m} scale={[q, 1, q]} />; })}
    </group>
  );
}

// name and email titles: one mesh stack per letter, so each one hops away from the cursor and bounces back
const EMAIL = "chmichiderdene@gmail.com";
const FONT = '800 200px "Avenir Next Condensed", "HelveticaNeue-CondensedBold", "Arial Narrow", sans-serif';
const hot = { chip: false, mail: false };
const setCursor = () => { document.body.style.cursor = hot.chip || hot.mail ? "pointer" : ""; };
function LetterWord({ text, index, width, href }) {
  const grp = useRef(), ang = useRef(null), refs = useRef([]), over = useRef(false), mouse = useRef(null);
  const { gl } = useThree();
  const letters = useMemo(() => {
    const font = FONT;
    const m = document.createElement("canvas").getContext("2d"); m.font = font;
    const adv = [...text].map((ch) => m.measureText(ch).width + 10), total = adv.reduce((a, b) => a + b, 0);
    const r = 3.75, u = width / total; // world units per font pixel
    let run = -total / 2;
    return [...text].map((ch, i) => {
      const c = document.createElement("canvas"), x = c.getContext("2d");
      c.width = Math.ceil(adv[i]) + 24; c.height = 210;
      x.font = font; x.fillStyle = "#fff"; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText(ch, c.width / 2, 110);
      const map = new THREE.CanvasTexture(c); map.anisotropy = 8; map.colorSpace = THREE.SRGBColorSpace;
      const w = c.width * u, h = c.height * u;
      const geo = new THREE.CylinderGeometry(r, r, h, 12, 1, true, -w / r / 2, w / r);
      geo.translate(0, h / 2, -r);
      const mats = Array.from({ length: LAYERS }, () => new THREE.MeshBasicMaterial({ map, alphaTest: 0.5, fog: false }));
      const a = ((run + adv[i] / 2) * u) / r; run += adv[i];
      return { geo, mats, a, r, h, k: { x: 0, y: 0, z: 0, t: 0 }, v: { x: 0, y: 0, z: 0, t: 0 } };
    });
  }, [text, width]);
  useEffect(() => {
    const move = (e) => { mouse.current = e.pointerType === "touch" ? null : [e.clientX, e.clientY]; };
    const click = (e) => { if (href && over.current && !e.target.closest?.("a, button")) location.href = href; };
    const leave = () => { mouse.current = null; };
    addEventListener("pointermove", move); addEventListener("click", click); document.addEventListener("pointerleave", leave);
    return () => { removeEventListener("pointermove", move); removeEventListener("click", click); document.removeEventListener("pointerleave", leave); hot.mail = false; setCursor(); };
  }, [href]);
  const v = useMemo(() => new THREE.Vector3(), []);
  useFrame(({ size, camera }, dt) => {
    dt = Math.min(dt, 0.05);
    const s = storyStage(), cur = wordAt(s), on = cur === index;
    const to = on ? 0 : index < cur ? -1.6 : 1.6;
    if (ang.current === null || scrollState.snap) ang.current = to;
    ang.current += (to - ang.current) * (1 - Math.exp(-5 * dt));
    const off = Math.abs(ang.current) / 1.6, q = setScale(size), g = grp.current;
    g.visible = off < 0.93;
    g.scale.set(q, 1 - 0.6 * off, q);
    g.rotation.y = ang.current;
    g.updateWorldMatrix(true, false);
    const rect = gl.domElement.getBoundingClientRect(), light = isLight(s);
    let near = false;
    letters.forEach((l, i) => {
      const node = refs.current[i]; if (!node) return;
      let tx = 0, ty = 0, f = 0;
      if (on && g.visible && mouse.current) {
        v.set(l.r * Math.sin(l.a), l.h / 2, l.r * Math.cos(l.a)).applyMatrix4(g.matrixWorld).project(camera);
        const dx = mouse.current[0] - (rect.left + ((v.x + 1) / 2) * rect.width), dy = mouse.current[1] - (rect.top + ((1 - v.y) / 2) * rect.height);
        const d = Math.hypot(dx, dy);
        if (d < 42) near = true;
        f = Math.exp(-((d / 85) ** 2));
        tx = -cl(dx / 60, -1, 1) * 0.14 * f; ty = 0.55 * f;
      }
      const k = l.k, vel = l.v, to = { x: tx, y: ty, z: 0.3 * f, t: tx * 3 };
      for (const c in k) { vel[c] += ((to[c] - k[c]) * 190 - vel[c] * 9) * dt; k[c] += vel[c] * dt; } // underdamped spring = bounce
      const R = l.r + k.z;
      node.position.set(R * Math.sin(l.a) + k.x * Math.cos(l.a), k.y, R * Math.cos(l.a) - k.x * Math.sin(l.a));
      node.rotation.set(0, l.a, k.t);
      l.mats.forEach((m, j) => {
        if (j === LAYERS - 1) m.color.set(light ? "#101012" : "#f4f3ee");
        else m.color.setScalar(light ? lerp(0.22, 0.12, j / LAYERS) : lerp(0.09, 0.3, j / LAYERS));
      });
    });
    if (href && near !== over.current) { over.current = hot.mail = near; setCursor(); }
  });
  return (
    <group ref={grp} position-y={TOP} visible={false}>
      {letters.map((l, i) => (
        <group key={i} ref={(n) => { refs.current[i] = n; }}>
          {l.mats.map((m, j) => <mesh key={j} geometry={l.geo} material={m} position-z={-0.011 * (LAYERS - 1 - j)} />)}
        </group>
      ))}
    </group>
  );
}

// portrait as a volumetric point cloud. /figure.png: R = luminance, B = cut-out mask.
// Each row of the silhouette becomes an elliptical cross-section (so head and shoulders have sides and a back),
// with extra relief for the face, nose and raised hand.
const COUNT = 220000;
const LIGHT_DIR = new THREE.Vector3(-0.55, 0.45, 0.7).normalize();
function sampleFigure(img, ink) { // ink: dots follow the shadows, for the light theme
  const K = 4, w = img.width * K, h = img.height * K, c = document.createElement("canvas");
  c.width = w; c.height = h;
  const x = c.getContext("2d", { willReadFrequently: true }); x.imageSmoothingQuality = "high"; x.drawImage(img, 0, 0, w, h);
  const d = x.getImageData(0, 0, w, h).data;
  // unsharp mask on luminance (red): eyes, lips and hair edges stand out
  x.filter = `blur(${2.5 * K}px)`; x.drawImage(img, 0, 0, w, h);
  const soft = x.getImageData(0, 0, w, h).data;
  for (let i = 0; i < d.length; i += 4) d[i] = cl((d[i] - 128) * 1.15 + 128 + 1.6 * (d[i] - soft[i]), 0, 255);
  const at = (px, py, ch) => { // bilinear
    const x0 = Math.floor(px), y0 = Math.floor(py), x1 = Math.min(x0 + 1, w - 1), y1 = Math.min(y0 + 1, h - 1), fx = px - x0, fy = py - y0;
    const v = (i, j) => d[(j * w + i) * 4 + ch] / 255;
    return lerp(lerp(v(x0, y0), v(x1, y0), fx), lerp(v(x0, y1), v(x1, y1), fx), fy);
  };
  const L = new Float32Array(h), Rr = new Float32Array(h);
  for (let y = 0; y < h; y++) {
    let a = -1, b = -1;
    for (let i = 0; i < w; i++) if (d[(y * w + i) * 4 + 2] > 76) { if (a < 0) a = i; b = i; }
    L[y] = a < 0 ? w / 2 : a; Rr[y] = a < 0 ? w / 2 : b;
  }
  const smooth = (src) => src.map((_, y) => { let t = 0, n = 0; for (let k = Math.max(0, y - 5 * K); k <= Math.min(h - 1, y + 5 * K); k++) { t += src[k]; n++; } return t / n; });
  const xl = smooth(L), xr = smooth(Rr);
  const g = (px, py, cx, cy, sx, sy) => Math.exp(-(((px - cx) / sx) ** 2 + ((py - cy) / sy) ** 2));
  const body = (px, py) => {
    const y = Math.round(cl(py, 0, h - 1)), hw = Math.max(1, (xr[y] - xl[y]) / 2), t = cl((px - (xl[y] + xr[y]) / 2) / hw, -1, 1);
    return Math.sqrt(1 - t * t) * hw * lerp(0.88, 0.52, ss(0.58, 0.8, py / h));
  };
  const fw = w / 188, fh = h / 214;
  const front = (px, py) => {
    const u = px / fw, v = py / fh;
    return body(px, py) + fw * (13 * g(u, v, 103, 98, 32, 42) + 13 * g(u, v, 104, 108, 7, 15) + 5 * g(u, v, 101, 127, 14, 7)
      - 5 * (g(u, v, 87, 88, 11, 7) + g(u, v, 121, 88, 11, 7)) + 30 * g(u, v, 48, 143, 17, 28));
  };
  const pos = new Float32Array(COUNT * 3), nrm = new Float32Array(COUNT * 3), rnd = new Float32Array(COUNT * 4), lum = new Float32Array(COUNT);
  const H = 3.45, S = H / h, N = new THREE.Vector3();
  let n = 0;
  for (let tries = 0; n < COUNT && tries < COUNT * 250; tries++) {
    const px = Math.random() * (w - 1), py = Math.random() * (h - 1), m = at(px, py, 2);
    if (m < 0.08) continue;
    const back = Math.random() < 0.38, f = back ? (a, b) => -body(a, b) : front, z = f(px, py);
    N.set(-(f(px + 1, py) - f(px - 1, py)) / 2, (f(px, py + 1) - f(px, py - 1)) / 2, 1);
    if (back) N.set(-N.x, -N.y, -1);
    const area = Math.min(4, N.length()); // steep sides need more samples per pixel
    N.normalize();
    const lit = 0.3 + 0.7 * Math.max(0, N.dot(LIGHT_DIR));
    // photo tone on the front, fading into hair / hoodie tone round the sides and back
    const photo = back ? 0 : ss(0.15, 0.6, N.z), l = lerp(0.16, at(px, py, 0), photo);
    const dens = ink
      ? 0.06 + 0.94 * Math.pow(1 - l, 1.5) * lerp(1.15 - 0.6 * lit, 1, photo)
      : 0.06 + 0.94 * Math.pow(l, 1.6) * (0.55 + 0.45 * lit) + 0.3 * lit * (1 - photo);
    if (Math.random() > m * ss(0.01, 0.2, (h - py) / h) * Math.min(1, dens) * area / 4) continue;
    pos.set([(px - w * 0.52) * S, (h - py) * S, (z + (Math.random() - 0.5) * 2.5 * K) * S], n * 3);
    nrm.set([N.x, N.y, N.z], n * 3);
    rnd.set([Math.random(), Math.random(), Math.random(), Math.random()], n * 4);
    lum[n++] = ink ? 0.55 + 0.45 * (1 - l) : 0.4 + 0.6 * Math.max(l, 0.55 * lit);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  geo.setAttribute("aNrm", new THREE.BufferAttribute(nrm, 3));
  geo.setAttribute("aRnd", new THREE.BufferAttribute(rnd, 4));
  geo.setAttribute("aLum", new THREE.BufferAttribute(lum, 1));
  geo.setDrawRange(0, n);
  return geo;
}
const VERT = `
  attribute vec4 aRnd; attribute float aLum; attribute vec3 aNrm;
  uniform float uIn, uTime, uSize;
  varying float vA;
  void main() {
    float t = clamp(uIn * 1.6 - aRnd.w * 0.6, 0.0, 1.0);
    t = 1.0 - pow(1.0 - t, 3.0);
    float an = aRnd.x * 6.2832, cz = aRnd.y * 2.0 - 1.0;
    vec3 dir = vec3(sqrt(1.0 - cz * cz) * vec2(cos(an), sin(an)), cz);
    vec3 core = vec3(0.0, 1.6, 0.0);
    vec3 p = mix(core + dir * 0.06, position, t) + dir * sin(t * 3.14159) * (0.5 + 1.4 * aRnd.z);
    p += 0.01 * vec3(sin(uTime * 1.3 + aRnd.x * 40.0), cos(uTime * 1.1 + aRnd.y * 40.0), sin(uTime * 0.9 + aRnd.z * 40.0));
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;
    gl_PointSize = uSize * (0.7 + 0.8 * aRnd.z) / -mv.z;
    float facing = dot(normalize(normalMatrix * aNrm), normalize(-mv.xyz));
    vA = aLum * smoothstep(0.0, 0.25, uIn) * mix(1.0, smoothstep(-0.2, 0.25, facing), t);
  }`;
const FRAG = `
  uniform vec3 uColor;
  varying float vA;
  void main() {
    float d = length(gl_PointCoord - 0.5);
    if (d > 0.5 || vA < 0.02) discard;
    gl_FragColor = vec4(uColor, vA * smoothstep(0.5, 0.2, d));
  }`;
function Figure() {
  const [geos, setGeos] = useState(null);
  const pts = useRef(), mat = useRef(), p = useRef(0);
  useEffect(() => {
    let dead = false;
    const img = new Image();
    img.onload = () => { if (!dead) setGeos([sampleFigure(img, false), sampleFigure(img, true)]); };
    img.src = "/figure.png";
    return () => { dead = true; };
  }, []);
  const uniforms = useMemo(() => ({ uIn: { value: 0 }, uTime: { value: 0 }, uSize: { value: 10 }, uColor: { value: new THREE.Color() } }), []);
  useFrame(({ clock, pointer, gl, size }, dt) => {
    if (!pts.current || !geos) return;
    const s = shownStage(), on = s < 0.55 || s > 5.3 ? 1 : 0;
    p.current = scrollState.snap ? on : cl(p.current + (on ? 1 / 2.2 : -1 / 1.1) * Math.min(dt, 0.05));
    pts.current.visible = p.current > 0.001;
    const u = mat.current.uniforms;
    const light = isLight(storyStage()) ? 1 : 0;
    pts.current.geometry = geos[light];
    u.uColor.value.set(light ? "#141417" : "#f5f4ed");
    u.uIn.value = p.current; u.uTime.value = clock.elapsedTime; u.uSize.value = 11 * gl.getPixelRatio() * size.height / 800;
    pts.current.rotation.y += (0.42 * Math.sin(clock.elapsedTime * 0.5) + pointer.x * 0.6 - pts.current.rotation.y) * 0.06;
    pts.current.rotation.x += (-pointer.y * 0.1 - pts.current.rotation.x) * 0.06;
  });
  if (!geos) return null;
  return (
    <points ref={pts} geometry={geos[0]} position-y={TOP - 0.05} frustumCulled={false}>
      <shaderMaterial ref={mat} vertexShader={VERT} fragmentShader={FRAG} uniforms={uniforms} transparent depthWrite />
    </points>
  );
}

// the gymnast: /routine.mp4 is the cut-out routine on black, drawn live as particles
const GRID = 330;
const RVERT = `
  attribute vec4 aRnd;
  uniform sampler2D uTex;
  uniform float uIn, uTime, uSize;
  varying float vA;
  void main() {
    vec2 uv = position.xy;
    float v = texture2D(uTex, uv).r;
    float t = clamp(uIn * 1.6 - aRnd.w * 0.6, 0.0, 1.0);
    t = 1.0 - pow(1.0 - t, 3.0);
    float an = aRnd.x * 6.2832, cz = aRnd.y * 2.0 - 1.0;
    vec3 dir = vec3(sqrt(1.0 - cz * cz) * vec2(cos(an), sin(an)), cz);
    vec3 home = vec3((uv.x - 0.5) * 4.5, (uv.y - 0.06) * 4.5, v * 0.22 + (aRnd.z - 0.5) * 0.3);
    vec3 core = vec3(0.0, 1.5, 0.0);
    vec3 p = mix(core + dir * 0.06, home, t) + dir * sin(t * 3.14159) * (0.5 + 1.4 * aRnd.z);
    p += 0.008 * vec3(sin(uTime * 1.3 + aRnd.x * 40.0), cos(uTime * 1.1 + aRnd.y * 40.0), 0.0);
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;
    float on = smoothstep(0.1, 0.2, v);
    gl_PointSize = on * uSize * (0.7 + 0.8 * aRnd.z) / -mv.z;
    vA = on * (0.55 + 0.45 * v) * smoothstep(0.0, 0.25, uIn);
  }`;
function Routine() {
  const pts = useRef(), mat = useRef(), p = useRef(0);
  const { video, tex, geo } = useMemo(() => {
    const video = document.createElement("video");
    Object.assign(video, { muted: true, loop: true, playsInline: true, preload: "auto", src: "/routine.mp4" });
    const tex = new THREE.VideoTexture(video);
    const n = GRID * GRID, pos = new Float32Array(n * 3), rnd = new Float32Array(n * 4);
    for (let i = 0; i < n; i++) {
      pos.set([((i % GRID) + Math.random()) / GRID, (Math.floor(i / GRID) + Math.random()) / GRID, 0], i * 3);
      rnd.set([Math.random(), Math.random(), Math.random(), Math.random()], i * 4);
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    geo.setAttribute("aRnd", new THREE.BufferAttribute(rnd, 4));
    return { video, tex, geo };
  }, []);
  useEffect(() => () => { video.pause(); tex.dispose(); }, [video, tex]);
  const uniforms = useMemo(() => ({ uTex: { value: tex }, uIn: { value: 0 }, uTime: { value: 0 }, uSize: { value: 10 }, uColor: { value: new THREE.Color("#f5f4ed") } }), [tex]);
  useFrame(({ clock, pointer, gl, size }, dt) => {
    const on = wordAt(storyStage()) === 2 ? 1 : 0;
    p.current = scrollState.snap ? on : cl(p.current + (on ? 1 / 1.6 : -1 / 0.8) * Math.min(dt, 0.05));
    pts.current.visible = p.current > 0.001;
    if (on && video.paused) video.play().catch(() => {});
    else if (!pts.current.visible && !video.paused) video.pause();
    const u = mat.current.uniforms;
    u.uIn.value = p.current; u.uTime.value = clock.elapsedTime; u.uSize.value = 14.5 * gl.getPixelRatio() * size.height / 800;
    pts.current.position.y = TOP - 0.05 + (size.width > 900 ? 0 : 0.7);
    pts.current.scale.setScalar(size.width > 900 ? 1 : 0.8);
    pts.current.rotation.y += (pointer.x * 0.35 - pts.current.rotation.y) * 0.06;
  });
  return (
    <points ref={pts} geometry={geo} visible={false} frustumCulled={false}>
      <shaderMaterial ref={mat} vertexShader={RVERT} fragmentShader={FRAG} uniforms={uniforms} transparent depthWrite={false} />
    </points>
  );
}

// social chips orbiting the figure on the contact section
const octocat = "M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0016 8c0-4.42-3.58-8-8-8z";
const SOCIALS = [
  { href: "https://www.instagram.com/", draw: (x) => {
    x.lineWidth = 15; x.beginPath(); x.roundRect(55, 55, 146, 146, 42); x.stroke();
    x.beginPath(); x.arc(128, 128, 35, 0, TAU); x.stroke();
    x.beginPath(); x.arc(171, 86, 11, 0, TAU); x.fill();
  } },
  { href: "mailto:chmichiderdene@gmail.com", draw: (x) => {
    x.lineWidth = 27; x.lineJoin = "round"; x.lineCap = "round";
    x.beginPath(); x.moveTo(64, 184); x.lineTo(64, 78); x.lineTo(128, 130); x.lineTo(192, 78); x.lineTo(192, 184); x.stroke();
  } },
  { href: "https://www.linkedin.com/", draw: (x, bg) => {
    x.beginPath(); x.roundRect(48, 48, 160, 160, 18); x.fill();
    x.fillStyle = bg; x.font = "900 128px Arial, sans-serif"; x.textAlign = "center"; x.textBaseline = "alphabetic"; x.fillText("in", 129, 178);
  } },
  { href: "https://github.com/", draw: (x) => {
    x.translate(48, 48); x.scale(10, 10); x.fill(new Path2D(octocat));
  } },
];
function chipTexture(draw, bg, fg) {
  const c = document.createElement("canvas"); c.width = c.height = 256;
  const x = c.getContext("2d");
  x.fillStyle = bg; x.fillRect(0, 0, 256, 256);
  x.fillStyle = x.strokeStyle = fg; draw(x, bg);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  return t;
}
function Socials() {
  const grp = useRef(), chips = useRef([]), k = useRef(0);
  const assets = useMemo(() => SOCIALS.map(({ draw }) => [["#f4f3ee", "#101012"], ["#17171a", "#f4f3ee"]].map(([bg, fg]) => {
    const side = new THREE.MeshBasicMaterial({ color: bg, fog: false }), face = new THREE.MeshBasicMaterial({ map: chipTexture(draw, bg, fg), fog: false });
    return [side, side, side, side, face, face];
  })), []);
  const { camera, gl } = useThree();
  useEffect(() => {
    const ray = new THREE.Raycaster();
    const hit = (e) => {
      if (k.current < 0.9 || e.target.closest?.("a, button")) return -1;
      const r = gl.domElement.getBoundingClientRect();
      ray.setFromCamera(new THREE.Vector2(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1), camera);
      const h = ray.intersectObjects(chips.current, true)[0];
      return h ? chips.current.findIndex((c) => c === h.object || c === h.object.parent) : -1;
    };
    const click = (e) => {
      const i = hit(e); if (i < 0) return;
      const { href } = SOCIALS[i];
      if (href.startsWith("mailto:")) location.href = href; else window.open(href, "_blank", "noopener");
    };
    const move = (e) => { hot.chip = hit(e) >= 0; setCursor(); };
    addEventListener("click", click); addEventListener("pointermove", move);
    return () => { removeEventListener("click", click); removeEventListener("pointermove", move); hot.chip = false; setCursor(); };
  }, [camera, gl]);
  useFrame(({ clock, size }, dt) => {
    const on = shownStage() > 5.3 ? 1 : 0;
    k.current = scrollState.snap ? on : cl(k.current + (on ? 1 / 1.6 : -1 / 0.6) * Math.min(dt, 0.05));
    const e = ss(0, 1, k.current), t = clock.elapsedTime, light = isLight(storyStage()) ? 1 : 0;
    grp.current.visible = e > 0.01;
    const R = (size.width > 900 ? 1.95 : 1.4) * (1 + (1 - e) * 1.2);
    chips.current.forEach((c, i) => {
      if (!c) return;
      const a = t * 0.5 + (i * TAU) / SOCIALS.length;
      c.position.set(R * Math.sin(a), TOP + 1.6 + 0.5 * Math.sin(a + i * 1.7) + 0.06 * Math.sin(t * 1.6 + i), 0.3 + R * 0.8 * Math.cos(a));
      c.rotation.set(0.08 * Math.sin(t + i), 0.45 * Math.sin(a), 0.08 * Math.cos(t * 0.8 + i));
      c.scale.setScalar(Math.max(e, 0.001));
      c.children[0].material = assets[i][light];
    });
  });
  return (
    <group ref={grp} visible={false}>
      {SOCIALS.map(({ href }, i) => (
        <group key={href} ref={(c) => { chips.current[i] = c; }}>
          <mesh material={assets[i][0]}><boxGeometry args={[0.42, 0.42, 0.07]} /></mesh>
          {[-0.12, 0, 0.12].flatMap((px) => [-1, 1].map((d) => (
            <mesh key={px + ":" + d} position={[px, d * 0.245, 0]}>
              <boxGeometry args={[0.045, 0.075, 0.035]} />
              <meshBasicMaterial color="#8b8b8b" fog={false} />
            </mesh>
          )))}
        </group>
      ))}
    </group>
  );
}

export default function Scene({ room = false }) {
  // the canvas sits behind the page, so on the home page it reads the cursor from <body>
  return (
    <Canvas {...(room && { eventSource: document.body, eventPrefix: "client" })} dpr={[1, 2]} camera={{ fov: 38, position: [0, 0, 8] }} gl={{ antialias: true, alpha: true }}>
      <ambientLight intensity={0.12} />
      <spotLight position={[5, 6, 5]} angle={0.5} penumbra={1} intensity={60} color="#fff3e6" />
      <Environment resolution={256}>
        <Lightformer form="rect" intensity={5} position={[0, 5, -2]} scale={[12, 3, 1]} />
        <Lightformer form="rect" intensity={3} color="#9bb6ff" position={[-6, 0, 2]} rotation-y={Math.PI / 2} scale={[8, 4, 1]} />
        <Lightformer form="rect" intensity={3} color="#ffd2a8" position={[6, 1, 3]} rotation-y={-Math.PI / 2} scale={[8, 3, 1]} />
        <Lightformer form="ring" intensity={2} position={[0, -1, 6]} scale={4} />
      </Environment>
      <Rig room={room} />
      {room && <><Room /><Figure /><Routine /><Socials />{WORDS.map((t, i) => {
        if (i === 0) return <LetterWord key={t} text={t} index={i} width={5.3} />;
        if (i === WORDS.length - 1) return <LetterWord key={t} text={EMAIL.toUpperCase()} index={i} width={6.3} href={"mailto:" + EMAIL} />;
        return <Word key={t} text={t} index={i} />;
      })}</>}
      <ContactShadows position={[0, room ? TOP + 0.01 : -2.8, 0]} opacity={0.5} scale={room ? 6.5 : 16} blur={2.8} far={6} />
    </Canvas>
  );
}
