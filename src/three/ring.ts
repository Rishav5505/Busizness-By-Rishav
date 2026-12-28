import { CanvasTexture, DoubleSide, Group, LinearFilter, LinearMipmapLinearFilter, Mesh, PerspectiveCamera, PlaneGeometry, Scene, ShaderMaterial, WebGLRenderer } from 'three';

export type RingItem = { image: string };
export type Ring = { scroll(p: number): void; go(i: number): void; destroy(): void };

/* Each screen is a flat sheet that the vertex shader wraps around a cylinder */
const VERT = `uniform float A,R,F;varying vec2 v;varying float d;
void main(){v=uv;float t=A+position.x/R;vec3 p=vec3(sin(t)*R,mix(position.y,-position.y,F),cos(t)*R);
vec4 m=modelViewMatrix*vec4(p,1.);d=cos(t);gl_Position=projectionMatrix*m;}`;
const FRAG = `uniform sampler2D T;uniform float F,O;varying vec2 v;varying float d;
float box(vec2 p,vec2 b,float r){vec2 q=abs(p)-b+r;return length(max(q,0.))+min(max(q.x,q.y),0.)-r;}
void main(){vec2 p=(v-.5)*vec2(1.6,1.);float e=box(p,vec2(.8,.5),.035);float a=1.-smoothstep(-.003,.001,e);
vec3 c=gl_FrontFacing==(F<.5)?texture2D(T,v).rgb:texture2D(T,vec2(1.-v.x,v.y)).rgb;
c*=d<0.?mix(.2,.5,-d):mix(.2,1.,smoothstep(0.,.92,d));
c+=(1.-smoothstep(.0,.006,abs(e+.004)))*.16*smoothstep(-.2,.8,d);
if(F>.5)a*=.30*pow(max(1.-v.y*1.9,0.),1.6);
gl_FragColor=vec4(c,a*O);}`;

/** A slowly turning ring of website screens. Drag to turn it; onFront says which screen faces the visitor. */
export function createRing(canvas: HTMLCanvasElement, items: RingItem[], onFront: (i: number) => void, onReady: () => void): Ring | null {
  let gl: WebGLRenderer;
  try { gl = new WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'high-performance' }); } catch { return null; }
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, n = items.length, step = Math.PI * 2 / n;
  const W = 1.6, R = Math.max(W * 1.13 * n / (Math.PI * 2), 1.7), scene = new Scene(), cam = new PerspectiveCamera(26, 1, .1, 60), rig = new Group(), sheet = new PlaneGeometry(W, 1, 36, 1);
  scene.add(rig);
  const mats: ShaderMaterial[][] = items.map(() => [0, 1].map(F => {
    const m = new ShaderMaterial({ vertexShader: VERT, fragmentShader: FRAG, transparent: true, side: DoubleSide, depthWrite: F === 0, uniforms: { T: { value: null }, A: { value: 0 }, R: { value: R }, F: { value: F }, O: { value: 0 } } });
    const s = new Mesh(sheet, m); s.frustumCulled = false; s.position.y = F ? -1.03 : 0; rig.add(s); s.userData.f = F; return m;
  }));
  const meshes = rig.children as Mesh[];

  let turn = calm ? 0 : .9, speed = 0, target: number | null = calm ? null : 0, front = -1, raf = 0, last = 0, seen = true, dead = false, held = false, p = 0, now = 0, tx = 0, ty = 0, mx = 0, my = 0, shown = 0;
  const size = () => { const w = canvas.clientWidth, h = canvas.clientHeight; if (!w || !h) return; gl.setPixelRatio(Math.min(devicePixelRatio || 1, w < 700 ? 2 : 1.75)); gl.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); wake(); };
  const frame = () => {
    raf = 0; if (dead || !seen) return; const t = performance.now(), dt = Math.max(0, Math.min((t - last) / 1000, .05)); last = t;
    if (target !== null) { const d = target - turn; turn += d * (1 - Math.exp(-dt * 2.6)); if (Math.abs(d) < .004) target = null; }
    else if (!held) { speed *= Math.exp(-dt * 2.2); turn += (speed - (calm ? 0 : .13)) * dt; }
    now += (p - now) * (1 - Math.exp(-dt * 8)); mx += (tx - mx) * .05; my += (ty - my) * .05;
    /* The front screen fills a fixed share of the canvas, by width on phones and by height on wide screens */
    const tan = Math.tan(cam.fov * Math.PI / 360), far = Math.max(1 / (.42 * 2 * tan), W * .96 / ((cam.aspect < 1 ? .66 : .36) * 2 * tan * cam.aspect));
    cam.position.set(mx * .5, .42 + far * .5 + my * .4 + now * 1.5, R + far * (1 + now * .35)); cam.lookAt(0, (cam.aspect < 1 ? -.45 : -.85) - now * .25, 0);
    items.forEach((_, i) => { const a = turn + i * step, z = Math.cos(a); for (const k of [0, 1]) { const u = mats[i][k].uniforms; u.A.value = a; if (u.T.value) u.O.value += (1 - u.O.value) * Math.min(dt * 3, 1); meshes[i * 2 + k].renderOrder = Math.round(z * 50) - k; } });
    const f = ((Math.round(-turn / step) % n) + n) % n; if (f !== front) onFront(front = f);
    gl.render(scene, cam); if (!shown && mats[f][0].uniforms.O.value > .5) { shown = 1; onReady(); }
    if (!calm || held || target !== null || Math.abs(speed) > .002 || Math.abs(p - now) > .001 || mats.some(m => m[0].uniforms.T.value && m[0].uniforms.O.value < .99)) wake();
  };
  const wake = () => { if (!raf && !dead) { raf = requestAnimationFrame(frame); if (performance.now() - last > 100) last = performance.now(); } };
  const ro = new ResizeObserver(size), io = new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (seen) wake(); }); ro.observe(canvas); io.observe(canvas);

  /* Pictures are scaled down once, so eleven of them stay light on a phone */
  items.forEach((it, i) => { const im = new Image(); im.onload = () => {
    if (dead) return; const c = document.createElement('canvas'); c.width = 1024; c.height = 640; const x = c.getContext('2d')!, k = Math.max(1024 / im.width, 640 / im.height); x.imageSmoothingQuality = 'high'; x.drawImage(im, 0, 0, im.width * k, im.height * k);
    const t = new CanvasTexture(c); t.minFilter = LinearMipmapLinearFilter; t.magFilter = LinearFilter; t.anisotropy = 8; mats[i].forEach(m => { m.uniforms.T.value = t; }); wake();
  }; im.src = it.image; });

  const off = new AbortController(), on = (el: EventTarget, name: string, f: (e: never) => void) => el.addEventListener(name, f as EventListener, { signal: off.signal, passive: true });
  let px = 0, pt = 0; canvas.style.touchAction = 'pan-y';
  on(canvas, 'pointerdown', (e: PointerEvent) => { held = true; target = null; speed = 0; px = e.clientX; pt = e.timeStamp; canvas.setPointerCapture(e.pointerId); wake(); });
  on(canvas, 'pointermove', (e: PointerEvent) => { if (!held) return; const d = (e.clientX - px) / canvas.clientWidth * 2.4; turn += d; speed = d / Math.max((e.timeStamp - pt) / 1000, .008) * .5; px = e.clientX; pt = e.timeStamp; });
  const drop = () => { held = false; wake(); }; on(canvas, 'pointerup', drop); on(canvas, 'pointercancel', drop);
  if (!calm) on(window, 'pointermove', (e: PointerEvent) => { tx = e.clientX / innerWidth - .5; ty = .5 - e.clientY / innerHeight; });
  on(canvas, 'webglcontextlost', () => { dead = true; canvas.style.display = 'none'; });
  return {
    scroll(v) { p = v; wake(); },
    go(i) { const want = -i * step; target = want + Math.round((turn - want) / (Math.PI * 2)) * Math.PI * 2; speed = 0; wake(); },
    destroy() { dead = true; cancelAnimationFrame(raf); off.abort(); ro.disconnect(); io.disconnect(); mats.flat().forEach(m => { m.uniforms.T.value?.dispose(); m.dispose(); }); sheet.dispose(); gl.dispose(); },
  };
}
