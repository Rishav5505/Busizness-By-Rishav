import { ACESFilmicToneMapping, Box3, CanvasTexture, DirectionalLight, Group, Mesh, MeshBasicMaterial, PerspectiveCamera, PlaneGeometry, PMREMGenerator, Scene, Vector3, WebGLRenderer, type Material, type Object3D } from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { GLTFLoader, type GLTF } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';

/** Where the model sits: x,y shift it (in model widths), zoom scales it, turn and tilt are in radians */
export type Pose = { x?: number; y?: number; zoom?: number; turn?: number; tilt?: number };
export type Stage = {
  load(url: string, variant?: string): Promise<string[]>;
  variant(name: string): void;
  pose(p: Pose, instant?: boolean): void;
  destroy(): void;
};

/** One 3D model on a transparent canvas. Drag turns it; pose() moves it, for example while scrolling. */
export function createStage(canvas: HTMLCanvasElement, opt: { drag?: boolean; spin?: number; shadow?: number; light?: number } = {}): Stage | null {
  let gl: WebGLRenderer;
  try { gl = new WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'high-performance' }); } catch { return null; }
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  gl.toneMapping = ACESFilmicToneMapping; gl.toneMappingExposure = opt.light ?? 1.05;
  const scene = new Scene(), cam = new PerspectiveCamera(28, 1, .1, 50), rig = new Group(), holder = new Group();
  const pm = new PMREMGenerator(gl); scene.environment = pm.fromScene(new RoomEnvironment(), .03).texture; pm.dispose();
  const sun = new DirectionalLight('#fff4e0', 2.2); sun.position.set(3, 5, 4); scene.add(sun, rig); rig.add(holder);

  /* A soft painted shadow costs nothing compared with a real one */
  const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d')!, r = g.createRadialGradient(128, 128, 0, 128, 128, 128);
  r.addColorStop(0, 'rgba(0,0,0,.62)'); r.addColorStop(.45, 'rgba(0,0,0,.26)'); r.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = r; g.fillRect(0, 0, 256, 256);
  const floor = new Mesh(new PlaneGeometry(1, 1), new MeshBasicMaterial({ map: new CanvasTexture(c), transparent: true, depthWrite: false, opacity: opt.shadow ?? .7 })); floor.rotation.x = -Math.PI / 2; floor.visible = false; rig.add(floor);

  const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder), cache = new Map<string, Promise<GLTF>>();
  const now = { x: 0, y: 0, zoom: 1, turn: 0, tilt: .16 }, goal = { ...now }; let own = 0, speed = 0, raf = 0, last = 0, seen = true, dead = false, live: GLTF | null = null, ask = 0, held = false;

  const size = () => { const w = canvas.clientWidth, h = canvas.clientHeight; if (!w || !h) return; gl.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); gl.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); wake(); };
  const frame = () => {
    raf = 0; if (dead || !seen) return; const t = performance.now(), dt = Math.max(0, Math.min((t - last) / 1000, .05)); last = t;
    const k = calm ? 1 : 1 - Math.exp(-dt * 6); let moving = 0;
    for (const key of Object.keys(now) as (keyof typeof now)[]) { const d = goal[key] - now[key]; now[key] += d * k; moving += Math.abs(d); }
    if (!held) { speed *= Math.exp(-dt * 2.4); own += (speed + (calm ? 0 : opt.spin ?? 0)) * dt; }
    /* Fit the unit-sized model to the canvas, whichever side is shorter */
    const fit = 1.14 / Math.min(1, cam.aspect * 1.02) / Math.tan(cam.fov * Math.PI / 360) / 2;
    cam.position.set(0, Math.sin(now.tilt) * fit / now.zoom, Math.cos(now.tilt) * fit / now.zoom); cam.lookAt(0, 0, 0);
    rig.position.set(now.x, now.y, 0); rig.rotation.y = now.turn + own; gl.render(scene, cam);
    if (moving > .0005 || Math.abs(speed) > .002 || (opt.spin && !calm) || held) wake();
  };
  const wake = () => { if (!raf && !dead) { raf = requestAnimationFrame(frame); if (performance.now() - last > 100) last = performance.now(); } };
  const ro = new ResizeObserver(size), io = new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (seen) wake(); }); ro.observe(canvas); io.observe(canvas);

  /* Drag sideways to turn, with a little momentum. Up and down still scrolls the page. */
  let px = 0, pt = 0; const off = new AbortController();
  if (opt.drag !== false) {
    canvas.style.touchAction = 'pan-y'; canvas.style.cursor = 'grab';
    const on = (n: string, f: (e: never) => void) => canvas.addEventListener(n, f as EventListener, { signal: off.signal });
    on('pointerdown', (e: PointerEvent) => { held = true; px = e.clientX; pt = e.timeStamp; speed = 0; canvas.setPointerCapture(e.pointerId); canvas.style.cursor = 'grabbing'; wake(); });
    on('pointermove', (e: PointerEvent) => { if (!held) return; const d = (e.clientX - px) / canvas.clientWidth * 5; own += d; speed = d / Math.max((e.timeStamp - pt) / 1000, .008) * .6; px = e.clientX; pt = e.timeStamp; });
    const drop = () => { held = false; canvas.style.cursor = 'grab'; wake(); }; on('pointerup', drop); on('pointercancel', drop);
    on('keydown', (e: KeyboardEvent) => { const d = { ArrowLeft: -.35, ArrowRight: .35 }[e.key]; if (d) { goal.turn += d; e.preventDefault(); wake(); } });
  }

  const paint = async (name: string) => {
    const f = live; if (!f) return; const i = ((f.userData.gltfExtensions?.KHR_materials_variants?.variants ?? []) as { name: string }[]).findIndex(v => v.name === name); if (i < 0) return;
    const jobs: Promise<void>[] = [];
    f.scene.traverse((o: Object3D) => { const m = (o as Mesh), hit = m.userData.gltfExtensions?.KHR_materials_variants?.mappings?.find((x: { variants: number[] }) => x.variants.includes(i)); if (hit) jobs.push(f.parser.getDependency('material', hit.material).then((mat: Material) => { m.material = mat; f.parser.assignFinalMaterial(m); })); });
    await Promise.all(jobs); wake();
  };
  return {
    async load(url, variant) {
      const turn = ++ask; if (!cache.has(url)) cache.set(url, loader.loadAsync(url)); const f = await cache.get(url)!; if (dead || turn !== ask) return [];
      const m = f.scene; m.scale.setScalar(1); m.position.set(0, 0, 0); m.updateMatrixWorld(true);
      const box = new Box3().setFromObject(m), s = box.getSize(new Vector3()), mid = box.getCenter(new Vector3()), k = 1 / Math.max(s.x, s.y, s.z, Math.hypot(s.x, s.z) * .92);
      m.scale.setScalar(k); m.position.copy(mid).multiplyScalar(-k); holder.clear(); holder.add(m); live = f; own = 0; speed = calm ? 0 : 1.6;
      floor.position.y = -s.y * k / 2 + .002; const w = Math.max(s.x, s.z) * k * 1.7; floor.scale.set(w, w, 1); floor.visible = true;
      const names = ((f.userData.gltfExtensions?.KHR_materials_variants?.variants ?? []) as { name: string }[]).map(v => v.name); if (variant) await paint(variant); size(); wake(); return names;
    },
    variant: n => void paint(n),
    pose(p, instant) { Object.assign(goal, p); if (instant || calm) Object.assign(now, goal); wake(); },
    destroy() { dead = true; cancelAnimationFrame(raf); off.abort(); ro.disconnect(); io.disconnect(); gl.dispose(); },
  };
}
