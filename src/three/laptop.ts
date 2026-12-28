import { AdditiveBlending, CanvasTexture, Color, Group, InstancedMesh, LinearFilter, LinearMipmapLinearFilter, Matrix4, Mesh, MeshBasicMaterial, MeshStandardMaterial, NoColorSpace, PerspectiveCamera, PlaneGeometry, PMREMGenerator, PointLight, Scene, ShaderMaterial, Texture, WebGLRenderer } from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';

/** Part of a screen that floats out: x, y, width and height in the picture, then how far it moves (x, y, z) and how much it grows */
export type Cut = [x: number, y: number, w: number, h: number, dx: number, dy: number, dz: number, grow: number];
export type LaptopItem = { image: string; cuts: Cut[] };
export type Laptop = { scroll(p: number): void; show(i: number): void; destroy(): void };

const W = 3.16, H = W / 1.6, PW = 1600, PH = 1000;
/* The next screen arrives in small squares, like the blocks everywhere else on the site */
const SCREEN = `uniform sampler2D A,B;uniform float M,L;varying vec2 v;float r(vec2 p){return fract(sin(dot(p,vec2(12.99,78.23)))*43758.5);}
void main(){vec2 g=floor(v*vec2(32.,20.));float t=(g.x/32.*.5+(1.-g.y/20.)*.2+r(g)*.3),k=smoothstep(t-.02,t+.1,M*1.12);vec3 a=texture2D(A,v).rgb,b=texture2D(B,v).rgb;
vec3 c=mix(a,b,k);c+=vec3(1.,.55,.25)*(k*(1.-k))*1.3;gl_FragColor=vec4(c*L,1.);}`;
const VERT = 'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}';
const soft = (a: string, b: string) => { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d')!, r = g.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, a); r.addColorStop(1, b); g.fillStyle = r; g.fillRect(0, 0, 128, 128); return new CanvasTexture(c); };
const mixf = (a: number, b: number, t: number) => a + (b - a) * t, step = (a: number, b: number, x: number) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

/** A laptop that opens while the visitor scrolls. Real screens run on it, and parts of them float out towards the visitor. */
export function createLaptop(canvas: HTMLCanvasElement, items: LaptopItem[], low: boolean, onReady: () => void): Laptop | null {
  let gl: WebGLRenderer; try { gl = new WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'high-performance' }); } catch { return null; }
  const scene = new Scene(), cam = new PerspectiveCamera(28, 1, .1, 60), all = new Group(), lid = new Group(), trash: { dispose(): void }[] = [], keep = <T extends { dispose(): void }>(x: T) => { trash.push(x); return x; };
  const pm = new PMREMGenerator(gl), room = new RoomEnvironment(); scene.environment = keep(pm.fromScene(room, .04).texture); scene.environmentIntensity = .55; room.dispose(); pm.dispose(); scene.add(all); all.add(lid);
  const brand = new Color(getComputedStyle(document.documentElement).getPropertyValue('--color-blue').trim() || '#2f5cff'), rgb = `${Math.round(brand.clone().convertLinearToSRGB().r * 255)},${Math.round(brand.clone().convertLinearToSRGB().g * 255)},${Math.round(brand.clone().convertLinearToSRGB().b * 255)}`;
  const metal = keep(new MeshStandardMaterial({ color: '#4a5064', metalness: .95, roughness: .34 })), black = keep(new MeshStandardMaterial({ color: '#030406', metalness: 0, roughness: .85 })), keyMat = keep(new MeshStandardMaterial({ color: '#12141c', metalness: .35, roughness: .5, emissive: brand, emissiveIntensity: .05 }));
  const box = (w: number, h: number, d: number, r: number, m: MeshStandardMaterial, to: Group, x = 0, y = 0, z = 0) => { const b = new Mesh(keep(new RoundedBoxGeometry(w, h, d, low ? 2 : 4, r)), m); b.position.set(x, y, z); to.add(b); return b; };

  /* Body, keyboard and touchpad */
  box(3.36, .11, 2.3, .05, metal, all, 0, -.055, 0); box(3.0, .02, 1.02, .01, black, all, 0, .001, -.36); box(1.12, .012, .68, .006, keep(new MeshStandardMaterial({ color: '#3b4052', metalness: .9, roughness: .45 })), all, 0, .001, .66);
  const keys = new InstancedMesh(keep(new RoundedBoxGeometry(1, 1, 1, 2, .12)), keyMat, 5 * 14), m4 = new Matrix4(); for (let r = 0; r < 5; r++) for (let c = 0; c < 14; c++) { const wide = r === 4 && c > 3 && c < 9; m4.makeScale(wide && c === 6 ? 1.0 : .178, wide && c !== 6 ? .0001 : .034, .162).setPosition((c - 6.5 + (wide ? .5 : 0)) * .207, .026, -.77 + r * .195); keys.setMatrixAt(r * 14 + c, m4); } all.add(keys);
  /* Lid. It turns around the back edge of the body. */
  lid.position.set(0, .01, -1.12); const back = box(3.36, 2.16, .06, .028, metal, lid, 0, 1.09, -.035); box(3.3, 2.1, .012, .006, black, lid, 0, 1.09, .001);
  const mark = keep(new MeshBasicMaterial({ color: '#e9ecf6' })), blue = keep(new MeshBasicMaterial({ color: brand }));
  [[-.13, -.02, mark, .11], [-.13, -.15, mark, .11], [0, -.15, mark, .11], [.09, .09, blue, .15]].forEach(([x, y, m, s]) => { const b = new Mesh(keep(new PlaneGeometry(s as number, s as number)), m as MeshBasicMaterial); b.rotation.y = Math.PI; b.position.set(-(x as number), 1.12 + (y as number), -.0665); lid.add(b); });
  const blank = keep(soft('#0b0c12', '#0b0c12')), glass = keep(new ShaderMaterial({ vertexShader: VERT, fragmentShader: SCREEN, uniforms: { A: { value: blank }, B: { value: blank }, M: { value: 0 }, L: { value: 0 } } })), face = new Mesh(keep(new PlaneGeometry(W, H)), glass); face.position.set(0, 1.09, .0085); lid.add(face);
  /* Light that the screen throws on the keyboard, the glow behind it and the shadow under it */
  const lamp = new PointLight('#ff8a45', 0, 5, 1.6); lamp.position.set(0, .9, -.35); all.add(lamp);
  const flat = (t: Texture, w: number, h: number, add: boolean, o: number) => { const p = new Mesh(keep(new PlaneGeometry(w, h)), keep(new MeshBasicMaterial({ map: keep(t), transparent: true, opacity: o, depthWrite: false, ...(add && { blending: AdditiveBlending }) }))); return p; };
  const halo = flat(soft(`rgba(${rgb},.8)`, `rgba(${rgb},0)`), 9.5, 6.6, true, 0); halo.position.set(0, 1.2, -2.6); halo.renderOrder = -2; scene.add(halo);
  const floor = flat(soft(`rgba(${rgb},.55)`, `rgba(${rgb},0)`), 7, 4.6, true, 0); floor.rotation.x = -Math.PI / 2; floor.position.set(0, -.13, .5); floor.renderOrder = -1; scene.add(floor);

  /* The parts that float out, each with its own shadow */
  type Part = { mesh: Mesh; shade: Mesh; cut: Cut; k: number; v: number; role: number; n: number }; const parts: Part[] = [], shadow = keep(soft('rgba(20,8,0,.75)', 'rgba(20,8,0,0)')), tex: Texture[] = items.map(() => blank), max = Math.min(8, gl.capabilities.getMaxAnisotropy());
  const smooth = (c: HTMLCanvasElement) => { const t = keep(new CanvasTexture(c)); t.colorSpace = NoColorSpace; t.minFilter = LinearMipmapLinearFilter; t.magFilter = LinearFilter; t.anisotropy = max; return t; };
  let role = 0, from = 0, m = 1, p = 0, now = 0, tx = 0, ty = 0, mx = 0, my = 0, raf = 0, last = 0, seen = false, dead = false, shown = false, clock = 0, yaw = 0;
  items.forEach((it, i) => { const im = new Image(); im.onload = () => {
    if (dead) return; const c = document.createElement('canvas'); c.width = PW; c.height = PH; c.getContext('2d')!.drawImage(im, 0, 0, PW, PH); tex[i] = smooth(c); if (i === from) glass.uniforms.A.value = tex[i]; if (i === role) glass.uniforms.B.value = tex[i];
    it.cuts.forEach((cut, n) => { const [x, y, w, h] = cut, d = document.createElement('canvas'); d.width = w * 2; d.height = h * 2; const g = d.getContext('2d')!; g.imageSmoothingQuality = 'high'; g.beginPath(); g.roundRect(1, 1, w * 2 - 2, h * 2 - 2, 46); g.clip(); g.drawImage(im, x, y, w, h, 0, 0, w * 2, h * 2);
      const geo = keep(new PlaneGeometry(w / PW * W, h / PH * H)), mat = keep(new ShaderMaterial({ transparent: true, depthWrite: false, vertexShader: VERT, fragmentShader: 'uniform sampler2D T;uniform float O;varying vec2 v;void main(){vec4 c=texture2D(T,v);gl_FragColor=vec4(c.rgb/max(c.a,.001),c.a*O);}', uniforms: { T: { value: smooth(d) }, O: { value: 0 } } })), mesh = new Mesh(geo, mat), shade = new Mesh(geo, keep(new MeshBasicMaterial({ map: shadow, transparent: true, opacity: 0, depthWrite: false }))); mesh.renderOrder = 6 + n; shade.renderOrder = 5; lid.add(shade, mesh); parts.push({ mesh, shade, cut, k: 0, v: 0, role: i, n }); });
    if (i === 0 && !shown) { shown = true; wake(); onReady(); }
  }; im.src = it.image; });

  const size = () => { const w = canvas.clientWidth, h = canvas.clientHeight; if (!w || !h) return; gl.setPixelRatio(Math.min(devicePixelRatio || 1, low ? 1.75 : 2)); gl.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); wake(); };
  const frame = () => {
    raf = 0; if (dead || !seen) return; const t = performance.now(), dt = Math.max(0, Math.min((t - last) / 1000, .05)); last = t; clock += dt;
    now += (p - now) * (1 - Math.exp(-dt * 7)); mx += (tx - mx) * (1 - Math.exp(-dt * 4)); my += (ty - my) * (1 - Math.exp(-dt * 4)); if (m < 1) m = Math.min(1, m + dt / .95);
    const open = step(.02, .24, now), on = step(.16, .26, now), tall = cam.aspect < 1, side = [-.2, .17, -.13, .2][role] * (tall ? .8 : 1);
    lid.rotation.x = mixf(Math.PI / 2 - .012, -.2, open); back.visible = true; glass.uniforms.L.value = on; if (glass.uniforms.A.value !== tex[from]) glass.uniforms.A.value = tex[from]; if (glass.uniforms.B.value !== tex[role]) glass.uniforms.B.value = tex[role]; glass.uniforms.M.value = m;
    yaw += ((open > .9 ? side : 0) - yaw) * (1 - Math.exp(-dt * 2.4)); all.rotation.y = mixf(-.62, 0, open) + yaw + mx * .16 + Math.sin(clock * .5) * .012; all.rotation.x = -my * .07; all.position.y = Math.sin(clock * .8) * .018 + mixf(.35, 0, open);
    lamp.intensity = on * 1.5; keyMat.emissiveIntensity = .02 + on * .12; (halo.material as MeshBasicMaterial).opacity = on * .5; (floor.material as MeshBasicMaterial).opacity = on * .5;
    for (const q of parts) {
      const want = q.role === role && open > .96 && (m > .55 || q.role === from) ? 1 : 0; q.v += ((want - q.k) * (want ? 58 : 95) - q.v * (want ? 9.5 : 19)) * dt; q.k += q.v * dt; const k = Math.max(0, q.k - (want ? q.n * .0 : 0)), [x, y, w, h, dx, dy, dz, grow] = q.cut, X = ((x + w / 2) / PW - .5) * W, Y = 1.09 + (.5 - (y + h / 2) / PH) * H, z = tall ? .55 : 1;
      const bob = Math.sin(clock * 1.1 + q.n * 2.1) * .022 * k, s = 1 + (grow - 1) * k; q.mesh.position.set(X + dx * k * z, Y + dy * k + bob, .02 + dz * k); q.mesh.scale.setScalar(s); q.mesh.rotation.set(my * .12 * k, (mx * .22 - dx * .12) * k, 0); (q.mesh.material as ShaderMaterial).uniforms.O.value = Math.min(1, k * 3); q.mesh.visible = q.shade.visible = k > .01;
      q.shade.position.set(X + dx * k * z * .82, Y + dy * k - .07 - dz * .1, .015 + dz * k * .18); q.shade.scale.set(s * 1.42, s * 1.7, 1); (q.shade.material as MeshBasicMaterial).opacity = Math.min(1, k) * .62;
    }
    /* The laptop fills the height on wide screens and the width on phones */
    const tan = Math.tan(cam.fov * Math.PI / 360), far = Math.max(2.95 / (2 * tan), 3.9 / (2 * tan * cam.aspect)); cam.position.set(0, mixf(3.4, 1.42, open), far * mixf(1.16, 1, open)); cam.lookAt(0, tall ? mixf(.4, .8, open) : mixf(.55, .9, open), -.5);
    gl.render(scene, cam); wake();
  };
  const wake = () => { if (!raf && !dead && seen) { raf = requestAnimationFrame(frame); if (performance.now() - last > 100) last = performance.now(); } };
  const ro = new ResizeObserver(size), io = new IntersectionObserver(([e]) => { seen = e.isIntersecting; wake(); }), off = new AbortController(); ro.observe(canvas); io.observe(canvas);
  addEventListener('pointermove', e => { if (e.pointerType === 'touch') return; tx = e.clientX / innerWidth * 2 - 1; ty = 1 - e.clientY / innerHeight * 2; }, { passive: true, signal: off.signal }); canvas.addEventListener('webglcontextlost', () => { dead = true; canvas.style.display = 'none'; }, { signal: off.signal });
  return {
    scroll(v) { p = v; wake(); },
    show(i) { if (i === role) return; from = m > .5 ? role : from; role = i; m = 0; wake(); },
    destroy() { dead = true; cancelAnimationFrame(raf); off.abort(); ro.disconnect(); io.disconnect(); keys.dispose(); trash.forEach(x => x.dispose()); gl.dispose(); },
  };
}
