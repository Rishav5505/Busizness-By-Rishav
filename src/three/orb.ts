import { AdditiveBlending, BufferAttribute, BufferGeometry, CanvasTexture, Color, Group, InstancedMesh, Matrix4, Mesh, MeshBasicMaterial, MeshStandardMaterial, PerspectiveCamera, PlaneGeometry, PMREMGenerator, PointLight, Points, PointsMaterial, Quaternion, Scene, Vector3, WebGLRenderer } from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';

export type Mood = 'idle' | 'listening' | 'thinking' | 'speaking';
export type Orb = { mood(m: Mood): void; destroy(): void };
const GOLDEN = Math.PI * (3 - Math.sqrt(5)), css = (n: string, d: string) => getComputedStyle(document.documentElement).getPropertyValue(n).trim() || d;

/** A ball of metal blocks around a bright core. Waves run over it while the assistant speaks, it leans in to listen and turns into rings while it thinks. */
export function createOrb(canvas: HTMLCanvasElement, low: boolean, onReady: () => void): Orb | null {
  let gl: WebGLRenderer; try { gl = new WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'high-performance' }); } catch { return null; }
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, n = low ? 620 : 1150, scene = new Scene(), cam = new PerspectiveCamera(30, 1, .1, 60), ball = new Group(); scene.add(ball);
  const pm = new PMREMGenerator(gl), room = new RoomEnvironment(), env = pm.fromScene(room, .04).texture; scene.environment = env; scene.environmentIntensity = .75; room.dispose(); pm.dispose();
  const blue = new Color(), violet = new Color(), green = new Color('#2fe39a'), white = new Color('#dfe6ff'), tone = new Color(), paint = () => { blue.set(css('--color-blue', '#2f5cff')); violet.set(css('--color-violet', '#7a4dff')); }; paint();
  const core = new PointLight(blue, 30, 9, 1.4), key = new PointLight('#ffffff', 60, 30, 1.6), side = new PointLight(violet, 70, 30, 1.6); key.position.set(-4, 5, 6); side.position.set(5, -3, 3); ball.add(core); scene.add(key, side);
  const geo = new RoundedBoxGeometry(1, 1, 1, low ? 1 : 2, .16), mat = new MeshStandardMaterial({ metalness: .82, roughness: .26 }), blocks = new InstancedMesh(geo, mat, n); blocks.frustumCulled = false; ball.add(blocks);
  const dir: Vector3[] = [], turn: Quaternion[] = [], ring: number[][] = [], from: Vector3[] = [], out = new Vector3(0, 0, 1);
  for (let i = 0; i < n; i++) {
    const y = 1 - (i + .5) / n * 2, r = Math.sqrt(1 - y * y), a = i * GOLDEN, d = new Vector3(Math.cos(a) * r, y, Math.sin(a) * r); dir.push(d); turn.push(new Quaternion().setFromUnitVectors(out, d));
    ring.push([i % 3, Math.floor(i / 3) / Math.ceil(n / 3) * Math.PI * 2, ((i * 37) % 11 - 5) * .022]); from.push(d.clone().multiplyScalar(4 + (i * 53 % 17) / 4).add(new Vector3(0, ((i * 29) % 13 - 6) * .4, 0))); blocks.setColorAt(i, white);
  }
  /* The light inside and around it */
  const soft = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d')!, r = g.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(.35, 'rgba(255,255,255,.34)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 128, 128); return new CanvasTexture(c); })();
  const flat = new PlaneGeometry(1, 1), glow = (s: number, o: number, z: number) => { const m = new Mesh(flat, new MeshBasicMaterial({ map: soft, transparent: true, opacity: o, depthWrite: false, blending: AdditiveBlending })); m.scale.setScalar(s); m.position.z = z; m.renderOrder = -1; scene.add(m); return m; }, heart = glow(2.7, .95, 0), halo = glow(7.4, .32, -2);
  const count = low ? 140 : 320, dust = new Float32Array(count * 3); for (let i = 0; i < count; i++) { const a = i * GOLDEN, y = ((i * 71) % count) / count * 2 - 1, r = 2.3 + (i * 37 % 100) / 70; dust.set([Math.cos(a) * r, y * 2.6, Math.sin(a) * r], i * 3); }
  const dg = new BufferGeometry(); dg.setAttribute('position', new BufferAttribute(dust, 3)); const specks = new Points(dg, new PointsMaterial({ map: soft, size: .075, transparent: true, depthWrite: false, blending: AdditiveBlending })); scene.add(specks);

  const m4 = new Matrix4(), pos = new Vector3(), at = new Vector3(), size3 = new Vector3(), q = new Quaternion(), q2 = new Quaternion(), c = new Color(), up = new Vector3(0, 1, 0), tilts = [[.35, .1], [-.9, .5], [1.25, -.4]].map(([x, z]) => new Quaternion().setFromAxisAngle(new Vector3(1, 0, 0), x).multiply(new Quaternion().setFromAxisAngle(new Vector3(0, 0, 1), z)));
  let mood: Mood = 'idle', raf = 0, last = 0, t = 0, built = calm ? 1 : 0, talk = 0, hear = 0, think = 0, spin = 0, tx = 0, ty = 0, mx = 0, my = 0, seen = true, dead = false, told = false;
  const size = () => { const w = canvas.clientWidth, h = canvas.clientHeight; if (!w || !h) return; gl.setPixelRatio(Math.min(devicePixelRatio || 1, low ? 1.75 : 2)); gl.setSize(w, h, false); cam.aspect = w / h; cam.position.set(0, 0, 8.4 * Math.max(1, 1 / cam.aspect)); cam.updateProjectionMatrix(); wake(); };
  const frame = () => {
    raf = 0; if (dead || !seen) return; const time = performance.now(), gap = Math.max(0, (time - last) / 1000), dt = Math.min(gap, .05), ease = (k: number) => 1 - Math.exp(-dt * k); last = time; t += dt; if (built < 1) built = Math.min(1, built + Math.min(gap, .3) / 1.5);
    talk += ((mood === 'speaking' ? .55 + .45 * Math.abs(Math.sin(t * 7.1) * Math.sin(t * 3.3 + 1)) : 0) - talk) * ease(9); hear += ((mood === 'listening' ? 1 : 0) - hear) * ease(5); think += ((mood === 'thinking' ? 1 : 0) - think) * ease(4);
    mx += (tx - mx) * ease(3.5); my += (ty - my) * ease(3.5); spin += dt * (calm ? 0 : .34 + think * .9 + talk * .22); ball.rotation.set(my * .32 + (calm ? .2 : Math.sin(t * .4) * .1), spin + mx * .45, 0);
    tone.copy(blue).lerp(green, hear * .85); const k = think * think * (3 - 2 * think), beat = calm ? 0 : Math.sin(t * 1.5) * .025;
    for (let i = 0; i < n; i++) {
      const d = dir[i], wave = Math.sin(d.y * 7 - t * 8.5 + d.x * 2.2) * .5 + Math.sin(d.x * 5 + d.z * 6 + t * 5.2) * .5, calmWave = Math.sin(d.y * 3.2 + t * 1.3 + d.x * 2) * .5 + Math.sin(d.z * 4 - t) * .5, pull = Math.sin(Math.acos(Math.min(1, Math.max(-1, d.z))) * 7 + t * 5), lift = (calm ? 0 : calmWave * .085) + wave * .30 * talk + pull * .075 * hear;
      pos.copy(d).multiplyScalar(1.5 + beat + lift); q.copy(turn[i]);
      if (k > .002) { const [w, a, y] = ring[i], g = a + t * (w % 2 ? -1.5 : 1.2), R = 1.25 + w * .4; at.set(Math.cos(g) * R, y, Math.sin(g) * R).applyQuaternion(tilts[w]); pos.lerp(at, k); q2.setFromAxisAngle(up, -g).premultiply(tilts[w]); q.slerp(q2, k); }
      const late = Math.min(1, Math.max(0, built * 1.7 - (i % 89) / 89 * .7)), e = 1 - (1 - late) ** 3; if (e < 1) pos.lerpVectors(from[i], pos, e);
      const s = (low ? .128 : .098) * (.35 + .65 * e) * (1 - k * .22), tall = s * (1 + Math.max(0, lift) * 5.5 * (1 - k)); size3.set(s, s, tall); blocks.setMatrixAt(i, m4.compose(pos, q, size3));
      const heat = Math.min(1, Math.max(0, .5 + lift * 2.6)); c.copy(tone).lerp(violet, (1 - hear) * (.5 + .5 * Math.sin(d.y * 2.4 + d.x * 1.6 + t * .6)) * .8).lerp(white, heat * heat * (.28 + talk * .5)); blocks.setColorAt(i, c);
    }
    blocks.instanceMatrix.needsUpdate = true; blocks.instanceColor!.needsUpdate = true;
    const power = .8 + talk * .75 + hear * .3 + think * .4 + beat * 3; core.color.copy(tone); core.intensity = 34 * power * built; for (const [g, o] of [[heart, .8], [halo, .3]] as const) { (g.material as MeshBasicMaterial).color.copy(tone).lerp(white, g === heart ? .35 : 0); (g.material as MeshBasicMaterial).opacity = o * power * built; g.quaternion.copy(cam.quaternion); } heart.scale.setScalar(2.4 + talk * .6 + beat * 2); (specks.material as PointsMaterial).color.copy(tone).lerp(white, .4); specks.rotation.y = -spin * .35; specks.scale.setScalar(1 + talk * .06);
    gl.render(scene, cam); if (!told && built >= 1) { told = true; onReady(); } if (!calm || built < 1 || mood !== 'idle' || talk + hear + think > .01) wake();
  };
  function wake() { if (!raf && !dead) { raf = requestAnimationFrame(frame); if (performance.now() - last > 400) last = performance.now(); } }
  const move = (e: PointerEvent) => { const b = canvas.getBoundingClientRect(); tx = Math.max(-1, Math.min(1, (e.clientX - b.left - b.width / 2) / innerWidth * 2)); ty = Math.max(-1, Math.min(1, (e.clientY - b.top - b.height / 2) / innerHeight * 2)); };
  const ro = new ResizeObserver(size), io = new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (seen) wake(); }), look = new MutationObserver(() => { paint(); side.color.copy(violet); wake(); }); ro.observe(canvas); io.observe(canvas); look.observe(document.documentElement, { attributes: true, attributeFilter: ['data-light', 'style'] }); if (!calm) addEventListener('pointermove', move, { passive: true });
  return { mood(m) { mood = m; wake(); }, destroy() { dead = true; cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); look.disconnect(); removeEventListener('pointermove', move); [geo, flat, dg, mat, soft, env, heart.material as MeshBasicMaterial, halo.material as MeshBasicMaterial, specks.material as PointsMaterial].forEach(x => x.dispose()); blocks.dispose(); gl.dispose(); } };
}
