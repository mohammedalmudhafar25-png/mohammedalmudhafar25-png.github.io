// The golden pen on the home page: it writes a lesson word in ink, then the ink takes the shape of its recording.
// Loaded only after the page is ready and only on good connections (see components/PenSheet.astro).
// Everyone else sees the still pictures in public/pen/, drawn from this same scene.
//
// Two compositions, not one scene shrunk: on phones the camera comes closer and the pen stands up,
// so the writing stays large.
import {
  BufferAttribute, BufferGeometry, CircleGeometry, Color, DirectionalLight, DoubleSide, DynamicDrawUsage, Group,
  LatheGeometry, Matrix4, Mesh, MeshBasicMaterial, MeshPhysicalMaterial, MeshStandardMaterial, NeutralToneMapping,
  PCFShadowMap, PerspectiveCamera, PlaneGeometry, PMREMGenerator, Scene, ShadowMaterial, SRGBColorSpace, Vector2, Vector3,
  WebGLRenderer,
} from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import hand from './handwriting.json';

type Pt = { x: number; y: number };
type InkPoint = Pt & { stroke: number; s: number };
type GlyphTable = Record<string, (number | number[])[]>;
const glyphs = (hand as unknown as { glyphs: GlyphTable }).glyphs;

/**
 * What each frame shows, in world units. The ruled lines are drawn by the page itself (components/PenSheet.astro),
 * so the writing must land on them: `base` is the share of the frame's height above the red base line.
 * `tall` or `across` fixes the frame's height or width; `left` is the space before the first letter
 * and `longest` is the widest a word may be.
 */
const COMPOSITIONS = {
  wide: { tall: 7.9, across: 0, left: 0.4, base: 0.78, longest: 5.1, lean: new Vector3(0.31, 0.72, 0.6), pen: 1.12, fov: 30 },
  // Arabic pages have their text on the right of the pen, so the pen stands up straight.
  wideAr: { tall: 7.9, across: 0, left: 0.2, base: 0.78, longest: 4.7, lean: new Vector3(0.02, 0.8, 0.6), pen: 1.12, fov: 30 },
  phone: { tall: 0, across: 7.6, left: 0.62, base: 0.7, longest: 4.95, lean: new Vector3(0.3, 0.62, 0.72), pen: 1.12, fov: 34 },
} as const;
/** World units per font unit: one size for every word, so the ruled lines never move. */
const SCALE = 0.0018;
/** How wide the ink spreads while a recording plays. */
const WAVE = 5.6;
type Frame = { width: number; height: number; left: number; base: number; longest: number };
export type Composition = keyof typeof COMPOSITIONS;

// ───────────────────────── handwriting ─────────────────────────

const turn = (a: Pt, b: Pt, c: Pt) => {
  const ux = b.x - a.x, uy = b.y - a.y, vx = c.x - b.x, vy = c.y - b.y;
  const d = (ux * vx + uy * vy) / ((Math.hypot(ux, uy) || 1) * (Math.hypot(vx, vy) || 1));
  return Math.acos(Math.max(-1, Math.min(1, d)));
};

/** Rounds the coarse font points into a pen line, keeping real corners sharp. */
function smooth(p: Pt[], step: number): Pt[] {
  if (p.length < 3) return resample(p, step);
  const out: Pt[] = [];
  const corner = p.map((_, i) => i === 0 || i === p.length - 1 || turn(p[i - 1], p[i], p[i + 1]) > 1.5);
  for (let i = 0; i < p.length - 1; i++) {
    const p1 = p[i], p2 = p[i + 1];
    const p0 = corner[i] ? { x: 2 * p1.x - p2.x, y: 2 * p1.y - p2.y } : p[i - 1];
    const p3 = corner[i + 1] ? { x: 2 * p2.x - p1.x, y: 2 * p2.y - p1.y } : p[i + 2];
    for (let k = 0; k < 8; k++) {
      const t = k / 8, t2 = t * t, t3 = t2 * t;
      const f = (a: number, b: number, c: number, d: number) =>
        0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t2 + (3 * b - a - 3 * c + d) * t3);
      out.push({ x: f(p0.x, p1.x, p2.x, p3.x), y: f(p0.y, p1.y, p2.y, p3.y) });
    }
  }
  out.push(p[p.length - 1]);
  return resample(out, step);
}

function resample(p: Pt[], step: number): Pt[] {
  const out = [p[0]];
  let carry = 0;
  for (let i = 1; i < p.length; i++) {
    const a = p[i - 1], b = p[i], d = Math.hypot(b.x - a.x, b.y - a.y);
    let t = step - carry;
    while (t <= d) { out.push({ x: a.x + ((b.x - a.x) * t) / d, y: a.y + ((b.y - a.y) * t) / d }); t += step; }
    carry = d - (t - step);
  }
  const last = p[p.length - 1], end = out[out.length - 1];
  if (Math.hypot(last.x - end.x, last.y - end.y) > step * 0.2) out.push(last);
  return out;
}

type Line = { strokes: Pt[][]; x0: number; x1: number };
function setLine(text: string): Line {
  let x = 0, x0 = Infinity, x1 = -Infinity;
  const strokes: Pt[][] = [];
  for (const ch of text) {
    const g = glyphs[ch];
    if (!g) { x += 300; continue; }
    for (const raw of g.slice(1) as number[][]) {
      const s: Pt[] = [];
      for (let i = 0; i < raw.length; i += 2) {
        s.push({ x: x + raw[i], y: raw[i + 1] });
        x0 = Math.min(x0, x + raw[i]); x1 = Math.max(x1, x + raw[i]);
      }
      if (s.length) strokes.push(s);
    }
    x += g[0] as number;
  }
  return { strokes, x0, x1 };
}

/** Places a word of handwriting on the base line and returns the pen's path. */
function layout(word: string, f: Frame) {
  const set = setLine(word);
  const xs = set.strokes.flat().map((p) => p.x);
  // a long word is written a little narrower, so the pen still has room beside it
  const squeeze = Math.min(1, f.longest / ((Math.max(...xs) - Math.min(...xs)) * SCALE));
  const ink: InkPoint[] = [];
  let s = 0;
  set.strokes.forEach((raw, stroke) => {
    const pts = smooth(raw.map((p) => ({ x: f.left + (p.x - set.x0) * SCALE * squeeze, y: f.base + p.y * SCALE })), 0.03);
    pts.forEach((p, i) => {
      if (i) s += Math.hypot(p.x - pts[i - 1].x, p.y - pts[i - 1].y);
      ink.push({ ...p, stroke, s });
    });
    s += 0.5; // time in the air between strokes
  });
  return { ink, length: s };
}

// ───────────────────────── the pen ─────────────────────────

function nibGeometry(inset = 0, from = 0, lift = 0) {
  const R = 0.62, L = 2.05, U = 28, V = 60;
  const half = (v: number) => {
    const w = v < 0.6 ? 0.02 + 0.46 * Math.pow(Math.sin(((v / 0.6) * Math.PI) / 2), 1.25) : 0.48 - 0.13 * Math.pow((v - 0.6) / 0.4, 1.4);
    return Math.max(0.004, w - inset);
  };
  const pos: number[] = [], idx: number[] = [];
  for (let j = 0; j <= V; j++) {
    const v = from + ((1 - from) * j) / V;
    for (let i = 0; i <= U; i++) {
      const a = ((i / U) * 2 - 1) * (half(v) / R);
      pos.push(Math.sin(a) * (R + lift), v * L, (Math.cos(a) - 1) * R + Math.cos(a) * lift + 0.05 * v);
    }
  }
  for (let j = 0; j < V; j++) for (let i = 0; i < U; i++) {
    const a = j * (U + 1) + i, b = a + 1, d = a + U + 1, e = d + 1;
    idx.push(a, b, e, a, e, d);
  }
  const g = new BufferGeometry();
  g.setAttribute('position', new BufferAttribute(new Float32Array(pos), 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

function buildPen() {
  const pen = new Group();
  const gold = new MeshStandardMaterial({ color: '#FFC64A', metalness: 1, roughness: 0.24, side: DoubleSide });
  const pale = new MeshStandardMaterial({ color: '#FFE6A6', metalness: 1, roughness: 0.3, side: DoubleSide });
  const dark = new MeshStandardMaterial({ color: '#15120C', metalness: 0.2, roughness: 0.55, side: DoubleSide });
  const lacquer = new MeshPhysicalMaterial({ color: '#1B2A6B', metalness: 0, roughness: 0.34, clearcoat: 1, clearcoatRoughness: 0.08 });

  const add = (geo: BufferGeometry, mat: MeshStandardMaterial, cast = true) => {
    const m = new Mesh(geo, mat); m.castShadow = cast; pen.add(m); return m;
  };
  add(nibGeometry(), gold);
  add(nibGeometry(0.1, 0.36, 0.006), pale, false); // engraved inner field
  add(nibGeometry(0.125, 0.39, 0.01), gold, false);
  const slit = add(new PlaneGeometry(0.02, 1.02), dark, false);
  slit.position.set(0, 0.56, 0.026);
  slit.rotation.x = 0.024;
  const hole = add(new CircleGeometry(0.085, 28), dark, false);
  hole.position.set(0, 1.12, 0.045);

  // feed under the nib, grip, rings and barrel: one turned profile each
  const lathe = (pts: [number, number][], mat: MeshStandardMaterial) => {
    const m = add(new LatheGeometry(pts.map(([r, y]) => new Vector2(r, y)), 56), mat);
    m.position.z = -0.24;
    return m;
  };
  const feed = lathe([[0.02, 0.5], [0.13, 0.95], [0.2, 1.7], [0.2, 2.0]], dark);
  feed.position.z = -0.2;
  lathe([[0.3, 1.62], [0.4, 1.63], [0.42, 1.68], [0.42, 1.74], [0.4, 1.79]], gold);
  lathe([[0.4, 1.79], [0.385, 2.1], [0.395, 2.6], [0.43, 3.1], [0.455, 3.3]], lacquer);
  lathe([[0.455, 3.3], [0.5, 3.32], [0.515, 3.37], [0.515, 3.5], [0.5, 3.55]], gold);
  lathe([[0.5, 3.55], [0.535, 4.2], [0.55, 5.4], [0.53, 6.8], [0.47, 7.7]], lacquer);
  lathe([[0.47, 7.7], [0.49, 7.72], [0.49, 7.8], [0.42, 7.95], [0.24, 8.07], [0, 8.1]], gold);
  return pen;
}

/** Turns the pen so its body leans along `lean` and the top of the nib faces the reader. */
function aim(pen: Group, lean: Vector3) {
  const y = lean.clone().normalize();
  const z = new Vector3(0, 0, 1).addScaledVector(y, -y.z).normalize();
  const x = new Vector3().crossVectors(y, z);
  pen.quaternion.setFromRotationMatrix(new Matrix4().makeBasis(x, y, z));
}

// ───────────────────────── the scene ─────────────────────────

const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const clamp = (t: number) => Math.max(0, Math.min(1, t));
const MAX_POINTS = 9000;

/** A recording: its length and its loudness from start to end, 0 to 1. */
export interface Voice { ms: number; shape: number[] }

export interface PenScene {
  write(word: string): Promise<void>;
  /** Where the reader's pointer is, -1 to 1 on each axis: the resting pen leans a little towards it. */
  look(x: number, y: number): void;
  /** Bends the ink into the shape of a recording while it plays, then back into the word. */
  speak(voice: Voice): Promise<void>;
  setTheme(dark: boolean): void;
  resize(): void;
  destroy(): void;
  /** The graphics chip has prepared the materials, so drawing no longer holds up the page. */
  ready: Promise<unknown>;
}

export function createPen(canvas: HTMLCanvasElement, opts: { dark: boolean; comp: () => Composition; word: string; still?: boolean }): PenScene {
  const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'low-power', preserveDrawingBuffer: !!opts.still });
  renderer.outputColorSpace = SRGBColorSpace;
  renderer.debug.checkShaderErrors = !!opts.still; // the check makes the page wait for the chip
  renderer.toneMapping = NeutralToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = PCFShadowMap;

  const scene = new Scene();
  const pmrem = new PMREMGenerator(renderer);
  const room = new RoomEnvironment();
  scene.environment = pmrem.fromScene(room, 0.03).texture;
  scene.environmentIntensity = 1.25;
  const camera = new PerspectiveCamera(30, 1, 1, 80);

  const sun = new DirectionalLight('#FFF4DF', 2.4);
  sun.position.set(-5, 7, 11);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  sun.shadow.radius = 7;
  sun.shadow.blurSamples = 16;
  sun.shadow.normalBias = 0.03;
  Object.assign(sun.shadow.camera, { left: -11, right: 11, top: 10, bottom: -8, near: 1, far: 34 });
  scene.add(sun);

  const paperMat = new ShadowMaterial({ opacity: 0.2 });
  const paper = new Mesh(new PlaneGeometry(90, 60), paperMat);
  paper.position.z = -0.03;
  paper.receiveShadow = true;
  scene.add(paper);

  const pen = buildPen();
  scene.add(pen);

  // ink ribbon
  const inkGeo = new BufferGeometry();
  const inkPos = new BufferAttribute(new Float32Array(MAX_POINTS * 6), 3).setUsage(DynamicDrawUsage);
  inkGeo.setAttribute('position', inkPos);
  inkGeo.setIndex(new BufferAttribute(new Uint32Array(MAX_POINTS * 6), 1));
  const inkMat = new MeshBasicMaterial({ color: '#1B2A6B', transparent: true, toneMapped: false, side: DoubleSide });
  const inkMesh = new Mesh(inkGeo, inkMat);
  inkMesh.frustumCulled = false;
  scene.add(inkMesh);

  let comp = opts.comp();
  let word = opts.word;
  let frame: Frame = { width: 8, height: 8, left: -3.5, base: -2, longest: 9 };
  let path = layout(word, frame);
  let voice: Voice | null = null;
  let heard = 1; // how far through the recording the pen is
  let shown = path.length, wave = 0, time = 0, lift = 0;
  let rest = 1; // 1 = the pen has stepped aside so the last letter can be read
  const at = new Vector3();
  let dead = false, run = 0, warm = !!opts.still;
  const lean = new Vector3(), want = { x: 0, y: 0 }, now = { x: 0, y: 0 };
  let looking = false;

  const waveY = () => frame.base + 0.55;
  function waveAt(p: InkPoint): Pt {
    const u = p.s / path.length;
    const shape = voice?.shape ?? [0];
    const f = u * (shape.length - 1), i = Math.floor(f);
    const loud = shape[i] + ((shape[i + 1] ?? shape[i]) - shape[i]) * (f - i);
    // the part being heard right now moves most
    const near = Math.exp(-Math.pow((u - heard) * 9, 2));
    const y = Math.sin(u * 210 + time * 14 * near) * (0.1 + loud * (1.05 + 0.35 * near));
    return { x: frame.left + u * WAVE, y: waveY() + y };
  }

  const cur: Pt[] = [];
  function drawInk() {
    const n = Math.min(path.ink.length, MAX_POINTS - 2);
    const k = ease(clamp(wave));
    const full = 0.082;
    for (let i = 0; i < n; i++) {
      const p = path.ink[i];
      if (k > 0) { const w = waveAt(p); cur[i] = { x: p.x + (w.x - p.x) * k, y: p.y + (w.y - p.y) * k }; } else cur[i] = p;
    }
    let quads = 0;
    const pos = inkPos.array as Float32Array, idx = inkGeo.index!.array as Uint32Array;
    for (let i = 0; i < n; i++) {
      const joined = (a: number, b: number) => a >= 0 && b < n && (k > 0.6 || path.ink[a].stroke === path.ink[b].stroke);
      const a = cur[joined(i - 1, i) ? i - 1 : i], b = cur[joined(i, i + 1) ? i + 1 : i];
      let dx = b.x - a.x, dy = b.y - a.y;
      const d = Math.hypot(dx, dy) || 1; dx /= d; dy /= d;
      // a broad nib: thick going down, thin going up, with a tapered start and finish
      const press = 0.62 + 0.5 * clamp(-dy * 0.85 + 0.35);
      const start = joined(i - 1, i) ? (joined(i - 2, i) ? 1 : 0.8) : 0.5, end = joined(i, i + 1) ? 1 : 0.5;
      const w = full * 0.5 * (press + (0.8 - press) * k) * Math.min(start, end);
      pos.set([cur[i].x - dy * w, cur[i].y + dx * w, 0, cur[i].x + dy * w, cur[i].y - dx * w, 0], i * 6);
      if (i + 1 < n && joined(i, i + 1) && path.ink[i + 1].s <= shown + 1e-6) {
        const v = i * 2;
        idx.set([v, v + 1, v + 3, v, v + 3, v + 2], quads * 6);
        quads++;
      }
    }
    inkPos.needsUpdate = true;
    inkGeo.index!.needsUpdate = true;
    inkGeo.setDrawRange(0, quads * 6);
  }

  function placePen() {
    const ink = path.ink;
    let lo = 0, hi = ink.length - 1;
    while (lo < hi) { const m = (lo + hi + 1) >> 1; if (ink[m].s <= shown) lo = m; else hi = m - 1; }
    const a = ink[lo], b = ink[Math.min(lo + 1, ink.length - 1)];
    const t = b.s > a.s ? clamp((shown - a.s) / (b.s - a.s)) : 0;
    const hop = a.stroke !== b.stroke ? Math.sin(Math.PI * t) * 0.35 : 0;
    const k = ease(clamp(wave));
    at.set(a.x + (b.x - a.x) * t, a.y + (b.y - a.y) * t, 0.02 + hop + lift);
    if (k > 0) at.lerp(new Vector3(frame.left + heard * WAVE + 0.1, waveY() + 0.2, 0.6), k);
    at.x += 0.62 * rest; at.y += 0.16 * rest; at.z += 0.3 * rest;
    pen.position.copy(at);
  }

  function render() {
    if (dead || !warm) return;
    drawInk();
    placePen();
    renderer.render(scene, camera);
  }

  function resize() {
    if (dead) return;
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h) return;
    comp = opts.comp();
    const c = COMPOSITIONS[comp];
    const height = c.tall || (c.across * h) / w;
    const width = (height * w) / h;
    frame = { width, height, left: -width / 2 + c.left, base: height / 2 - c.base * height, longest: c.longest };
    path = layout(word, frame);
    if (!run) shown = path.length;
    lean.copy(c.lean);
    // the light comes from the side of the text, or the shadow would fall on it
    sun.position.x = comp === 'wideAr' ? 5 : -5;
    aim(pen, lean);
    pen.scale.setScalar(c.pen);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, opts.still ? 2 : 1.75));
    renderer.setSize(w, h, false);
    camera.fov = c.fov;
    camera.aspect = w / h;
    camera.position.set(0, 0, height / 2 / Math.tan((c.fov * Math.PI) / 360));
    camera.updateProjectionMatrix();
    render();
  }

  function setTheme(dark: boolean) {
    inkMat.color = new Color(dark ? '#E6EBFA' : '#1B2A6B');
    paperMat.opacity = dark ? 0.55 : 0.2;
    render();
  }

  /** Runs one timed step; stops by itself if a newer request starts. */
  const step = (ms: number, id: number, fn: (t: number) => void) =>
    new Promise<boolean>((done) => {
      const t0 = performance.now();
      let last = t0;
      const tick = (now: number) => {
        if (dead || id !== run) return done(false);
        time += Math.min(0.05, (now - last) / 1000); last = now;
        const t = clamp((now - t0) / ms);
        fn(t);
        render();
        if (t < 1) requestAnimationFrame(tick); else done(true);
      };
      requestAnimationFrame(tick);
    });

  const settle = () => { rest = 1; shown = path.length; wave = 0; lift = 0; inkMat.opacity = 1; };

  async function write(next: string) {
    const id = ++run;
    // clear the old word and carry the pen to the new start
    const from = pen.position.clone();
    if (!(await step(300, id, (t) => { lift = ease(t) * 0.5; inkMat.opacity = 1 - t; }))) return;
    word = next;
    path = layout(word, frame);
    shown = 0; wave = 0; lift = 0; rest = 0;
    const first = path.ink[0], home = { x: first.x, y: first.y };
    if (!(await step(420, id, (t) => {
      const k = ease(t);
      first.x = from.x + (home.x - from.x) * k;
      first.y = from.y + (home.y - from.y) * k;
      lift = 0.5 * (1 - k) + Math.sin(Math.PI * k) * 0.25;
    }))) return;
    first.x = home.x; first.y = home.y; lift = 0; inkMat.opacity = 1;
    const ms = Math.min(3000, Math.max(1500, path.length * 75));
    if (!(await step(ms, id, (t) => { shown = path.length * (t * 0.82 + ease(t) * 0.18); }))) return;
    if (!(await step(320, id, (t) => { rest = ease(t); }))) return;
    settle(); run = 0; render();
  }

  async function speak(v: Voice) {
    const id = ++run;
    settle();
    voice = v; heard = 0;
    if (!(await step(260, id, (t) => { wave = t; rest = 1 - t; heard = (t * 260) / v.ms; }))) return;
    const left = Math.max(200, v.ms - 260);
    if (!(await step(left, id, (t) => { heard = (260 + t * left) / v.ms; }))) return;
    heard = 1;
    if (!(await step(620, id, (t) => { wave = 1 - t; rest = t; }))) return;
    settle(); run = 0; render();
  }

  /** The pen follows the pointer late and slightly, and stops drawing frames once it has caught up. */
  function look(x: number, y: number) {
    want.x = x; want.y = y;
    if (looking || dead) return;
    looking = true;
    const tick = () => {
      if (dead) return;
      now.x += (want.x - now.x) * 0.06;
      now.y += (want.y - now.y) * 0.06;
      aim(pen, new Vector3(lean.x + now.x * 0.07, lean.y, lean.z + now.y * 0.07));
      render();
      if (Math.abs(want.x - now.x) + Math.abs(want.y - now.y) > 0.004) requestAnimationFrame(tick); else looking = false;
    };
    requestAnimationFrame(tick);
  }

  setTheme(opts.dark);
  resize();
  const ready = warm ? Promise.resolve() : renderer.compileAsync(scene, camera).then(() => { warm = true; render(); });

  return {
    ready, write, speak, look, setTheme, resize,
    destroy() {
      dead = true; run++;
      scene.traverse((o) => { const m = o as Mesh; m.geometry?.dispose?.(); });
      room.dispose(); pmrem.dispose(); renderer.dispose();
    },
  };
}
