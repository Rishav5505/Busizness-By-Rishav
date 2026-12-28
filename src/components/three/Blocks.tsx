'use client';
import { Environment, Lightformer } from '@react-three/drei';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { useEffect, useMemo, useRef, useState, type RefObject } from 'react';
import { AdditiveBlending, BufferAttribute, BufferGeometry, Color, DynamicDrawUsage, Group, InstancedBufferAttribute, InstancedMesh, Matrix4, MeshStandardMaterial, PointLight, Quaternion, ShaderMaterial, Vector3 } from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { currentLight, onLight } from '@/content/look';
import { FRONT, LEAN } from './facing';
import { shape, STRIDE, type AnyShape, type ShapeName } from './shapes';

export type BlocksProps = { shape: AnyShape; /** more blocks, for words */ count?: number; /** filled with a function that returns the scene as a picture */ snap?: RefObject<(() => string) | null>; progress?: RefObject<number>; offset?: [number, number]; low?: boolean; /** the lightest version, for slow phones */ lite?: boolean; calm?: boolean; dust?: boolean; /** how much of the shape is built, 0 to 1 */ fill?: number; onReady?: () => void; onSlow?: () => void; /** the phone took the graphics memory back */ onLost?: () => void };

function Field({ shape: wanted, count, snap, progress, offset = [0, 0], low, lite, calm, fill = 1, light, onReady, onSlow }: BlocksProps & { light: readonly string[] }) {
  const name: ShapeName = wanted.startsWith('word:') ? 'hello' : wanted as ShapeName, n = count ? (low ? Math.round(count * .55) : count) : lite ? 343 : low ? 512 : 729, group = useRef<Group>(null), lamp = useRef<PointLight>(null), { camera, size, gl, scene, invalidate } = useThree();
  useEffect(() => { if (snap) snap.current = () => { gl.render(scene, camera); return gl.domElement.toDataURL('image/png'); }; }, [snap, gl, scene, camera]);
  const mesh = useMemo(() => {
    const g = new RoundedBoxGeometry(1, 1, 1, low ? 1 : 2, .09), glow = new InstancedBufferAttribute(new Float32Array(n), 1).setUsage(DynamicDrawUsage), tint = new InstancedBufferAttribute(new Float32Array(n * 3), 3);
    g.setAttribute('aGlow', glow); g.setAttribute('aTint', tint);
    const m = new MeshStandardMaterial({ color: '#7d869c', metalness: .96, roughness: .27, envMapIntensity: 1.15 });
    m.onBeforeCompile = s => {
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float aGlow;attribute vec3 aTint;varying vec3 vGlow;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvGlow=aTint*aGlow;');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vGlow;').replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance+=vGlow*1.55;');
    };
    const x = new InstancedMesh(g, m, n); x.frustumCulled = false; x.instanceMatrix.setUsage(DynamicDrawUsage); return x;
  }, [n, low]);
  useEffect(() => () => { mesh.geometry.dispose(); (mesh.material as MeshStandardMaterial).dispose(); mesh.dispose(); }, [mesh]);

  useEffect(() => { const t = mesh.geometry.getAttribute('aTint'), a = new Color(light[3]), b = new Color(light[4]), c = new Color(); for (let i = 0; i < n; i++) { c.copy(a).lerp(b, (i * 0.618) % 1); t.setXYZ(i, c.r, c.g, c.b); } t.needsUpdate = true; }, [mesh, light, n]);

  /* Where the blocks are, where they came from and where they are going */
  const run = useRef({ to: shape(wanted, n), from: shape(wanted, n).slice(), now: shape(wanted, n).slice(), t: 1, px: 0, py: 0, tx: 0, ty: 0, soft: 1, hover: 0, over: 0, life: 0, hit: 9, fill, p: 0, frames: 0, late: 0, m: new Matrix4(), v: new Vector3(), s: new Vector3(), q: new Quaternion(), inv: new Quaternion(), w: new Vector3() });
  useEffect(() => { const r = run.current, next = shape(wanted, n); if (next === r.to) return; r.from = r.now.slice(); r.to = next; r.t = calm ? 1 : 0; invalidate(); }, [wanted, n, calm, invalidate]);
  useEffect(() => {
    if (calm) return;
    /* Now and then a soft wave runs through the blocks, so the scene is alive without a mouse too */
    const pulse = setInterval(() => { const r = run.current; if (r.hit < 9 || r.over) return; r.soft = .26; r.hit = 0; }, 6500);
    const move = (e: PointerEvent) => { if (e.pointerType === 'touch') return; const b = gl.domElement.getBoundingClientRect(); run.current.over = 1; run.current.tx = (e.clientX - b.left) / b.width * 2 - 1; run.current.ty = 1 - (e.clientY - b.top) / b.height * 2; };
    /* On a phone the blocks make way for a finger, and the scene turns a little as the page moves */
    const touch = (e: TouchEvent) => { const b = gl.domElement.getBoundingClientRect(), p = e.touches[0], r = run.current; if (!p || p.clientY < b.top || p.clientY > b.bottom) { r.over = 0; return; } r.over = 1; r.tx = (p.clientX - b.left) / b.width * 2 - 1; r.ty = 1 - (p.clientY - b.top) / b.height * 2; };
    const lift = () => { run.current.over = 0; }, coarse = matchMedia('(pointer: coarse)').matches;
    const roll = () => { const r = run.current; if (r.over) return; const b = gl.domElement.getBoundingClientRect(), k = (b.top + b.height / 2) / innerHeight - .5; r.tx = Math.max(-1.2, Math.min(1.2, k * 1.7)); r.ty = Math.max(-1, Math.min(1, k)); };
    if (coarse) { addEventListener('touchstart', touch, { passive: true }); addEventListener('touchmove', touch, { passive: true }); addEventListener('touchend', lift); addEventListener('touchcancel', lift); addEventListener('scroll', roll, { passive: true }); roll(); }
    /* A click or tap on the scene sends a shock wave through the blocks */
    const tap = (e: PointerEvent) => { const b = gl.domElement.getBoundingClientRect(); if ((e.target as Element).closest('a, button, input, textarea, select') || e.clientX < b.left || e.clientX > b.right || e.clientY < b.top || e.clientY > b.bottom) return; const r = run.current; r.tx = r.px = (e.clientX - b.left) / b.width * 2 - 1; r.ty = r.py = 1 - (e.clientY - b.top) / b.height * 2; r.soft = 1; r.hit = 0; };
    addEventListener('pointermove', move, { passive: true }); addEventListener('click', tap as EventListener); return () => { clearInterval(pulse); removeEventListener('pointermove', move); removeEventListener('click', tap as EventListener); removeEventListener('touchstart', touch); removeEventListener('touchmove', touch); removeEventListener('touchend', lift); removeEventListener('touchcancel', lift); removeEventListener('scroll', roll); };
  }, [gl, calm]);

  useFrame((state, raw) => {
    const r = run.current, dt = Math.min(raw, .05), time = calm ? 0 : state.clock.elapsedTime, g = group.current!; r.t = Math.min(r.t + dt / 1.9, 1); r.fill += (fill - r.fill) * (calm ? 1 : 1 - Math.exp(-dt * 3.2));
    const ease = 1 - Math.exp(-dt * 4); r.px += (Math.max(-1.4, Math.min(1.4, r.tx)) - r.px) * ease; r.py += (Math.max(-1.4, Math.min(1.4, r.ty)) - r.py) * ease; r.p += ((progress?.current ?? 0) - r.p) * (calm ? 1 : 1 - Math.exp(-dt * 7));
    r.hover += (r.over - r.hover) * ease; r.life += raw;
    const front = FRONT[name], wide = size.width / size.height, fit = Math.max(name === 'hello' ? .82 : 1, (name === 'hello' ? 1.2 : 1.02) / wide) * (name === 'core' && offset[0] > 0 && wide > 1 ? 1.13 : 1), p = r.p;

    /* The camera follows the scroll: it starts close and low, pulls back as things come apart, then faces the screen */
    camera.position.set(Math.sin(p * 2.4) * 1.5 * (1 - p), .5 + Math.sin(p * Math.PI) * 1.1 - r.py * .15, (7.3 + Math.sin(p * Math.PI) * 1.2) * fit); camera.lookAt(0, 0, 0);
    const turn = front !== undefined ? front + r.px * .4 + Math.sin(time * .7) * .2 : name === 'globe' ? -1.35 + Math.sin(time * .16) * .55 + r.px * .5 : .62 + time * .22 + r.px * .55, tilt = LEAN[name] !== undefined ? LEAN[name] - r.py * .12 : front !== undefined ? -.05 - r.py * .1 : name === 'rocket' ? .06 : .34 - r.py * .16;
    g.rotation.y += (turn - g.rotation.y) * (calm || !r.frames ? 1 : 1 - Math.exp(-dt * 3)); g.rotation.x += (tilt - g.rotation.x) * (calm || !r.frames ? 1 : 1 - Math.exp(-dt * 3)); const glide = calm || !r.frames ? 1 : 1 - Math.exp(-dt * 3), ox = offset[0] * (wide > 1 ? 1 : 0), oy = (wide > 1 ? offset[1] : Math.min(offset[1], .28)) + (name === 'rocket' && !calm ? Math.sin(time * 1.3) * .1 : 0);
    g.position.set(g.position.x + (ox - g.position.x) * glide, g.position.y + (oy - g.position.y) * glide, 0);
    r.hit = Math.min(r.hit + dt, 9); const wave = r.hit < 2.4 ? Math.exp(-r.hit * 2.1) * Math.sin(Math.min(r.hit * 7, Math.PI / 2)) * r.soft : 0;

    /* Blocks near the pointer move out of its way */
    r.w.set(r.px * 2.5 * wide - g.position.x, r.py * 2.5 - g.position.y, .9).applyQuaternion(r.inv.copy(g.quaternion).invert());
    const glow = mesh.geometry.getAttribute('aGlow') as InstancedBufferAttribute, { from, to, now } = r;
    for (let i = 0; i < n; i++) {
      const o = i * STRIDE, lag = ((i * 7919) % 997) / 997 * .45, k = Math.max(0, Math.min(1, (r.t - lag) / .55)), e = k * k * k * (k * (k * 6 - 15) + 10), arc = Math.sin(e * Math.PI) * .55;
      for (let j = 0; j < STRIDE; j++) now[o + j] = from[o + j] + (to[o + j] - from[o + j]) * e;
      const bob = calm ? 0 : Math.sin(time * .9 + i * 1.7) * .012 * (name === 'cloud' ? 5 : 1); let x = now[o] * (1 + arc), y = now[o + 1] * (1 + arc) + bob, z = now[o + 2] * (1 + arc);
      const dx = x - r.w.x, dy = y - r.w.y, dz = z - r.w.z, d2 = dx * dx + dy * dy + dz * dz, near = r.hover < .01 ? 0 : Math.max(0, 1 - d2 / .85) * r.hover;
      if (near > 0) { const f = near * near * .42 / Math.sqrt(d2 + .02); x += dx * f; y += dy * f; z += dz * f; }
      if (wave > .002) { const f = wave * 1.9 * Math.exp(-d2 * .22) / Math.sqrt(d2 + .15); x += dx * f; y += dy * f; z += dz * f; }
      if (name === 'rocket' && !calm && y < -1.05) { const f = Math.sin(time * 11 + i * 2.3) * .5 + .5; y -= f * .16; x *= 1 + f * .12; z *= 1 + f * .12; }
      let lift = 0; if (name === 'wave') { const c = Math.sin(Math.hypot(x, z) * 2.3 - time * 1.7) * Math.cos(x * .8 + time * .5); y += c * .3 * e; lift = Math.max(0, c - .45) * 1.5 * e; }
      const has = Math.max(0, Math.min(1, (r.fill * 1.04 - i / n) * 26)); if (has < 1) y += (1 - has) * .8;
      r.v.set(x, y, z); r.s.set(now[o + 3] * has || 1e-4, now[o + 4] * has || 1e-4, now[o + 5] * has || 1e-4); const spin = arc * 2.4 + near * .5 + wave * 1.6; r.q.set(Math.sin(i) * Math.sin(spin / 2), Math.cos(i) * Math.sin(spin / 2), 0, Math.cos(spin / 2)).normalize();
      mesh.setMatrixAt(i, r.m.compose(r.v, r.q, r.s)); glow.setX(i, now[o + 6] * (.78 + (calm ? 0 : .22 * Math.sin(time * 1.6 + i))) + near * .35 + wave * .8 + lift);
    }
    mesh.instanceMatrix.needsUpdate = true; glow.needsUpdate = true;
    if (lamp.current) lamp.current.intensity += ((name === 'core' ? 22 : name === 'network' ? 8 : 0) - lamp.current.intensity) * ease;
    if (++r.frames === 3) onReady?.();
    if (calm && r.frames % 4) state.invalidate(); // a still scene draws only a few frames
    /* Slow for about a second: tell the page, so it can use a lighter version. The first moments do not count, because the page is still loading then. */
    if (r.life > 2.5 && !calm) { r.late = raw > (lite ? .2 : .05) && raw < 1 ? r.late + 1 : Math.max(0, r.late - 1); if (r.late === 20) onSlow?.(); }
  });
  return <group ref={group}><primitive object={mesh} /><pointLight ref={lamp} color={light[3]} intensity={26} distance={5} decay={2} /></group>;
}

/** Fine dust that drifts and catches the light */
function Dust({ count, calm }: { count: number; calm?: boolean }) {
  const [geo, mat] = useMemo(() => {
    const g = new BufferGeometry(), p = new Float32Array(count * 3), s = new Float32Array(count); let a = 11; const r = () => (a = (a * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < count; i++) { p.set([(r() - .5) * 15, (r() - .5) * 9, (r() - .5) * 9 - 1], i * 3); s[i] = r(); }
    g.setAttribute('position', new BufferAttribute(p, 3)); g.setAttribute('s', new BufferAttribute(s, 1));
    return [g, new ShaderMaterial({ transparent: true, depthWrite: false, blending: AdditiveBlending, uniforms: { t: { value: 0 }, d: { value: 1 } },
      vertexShader: 'attribute float s;uniform float t,d;varying float a;void main(){vec3 p=position;p.y+=sin(t*.12+s*40.)*.5;p.x+=cos(t*.1+s*70.)*.5;vec4 m=modelViewMatrix*vec4(p,1.);a=(.25+.75*fract(s*7.))*(.6+.4*sin(t*.7+s*90.));gl_PointSize=(1.2+s*2.6)*d*8./-m.z;gl_Position=projectionMatrix*m;}',
      fragmentShader: 'varying float a;void main(){float r=length(gl_PointCoord-.5);gl_FragColor=vec4(.55,.66,1.,smoothstep(.5,.0,r)*a*.5);}' })];
  }, [count]);
  useEffect(() => () => { geo.dispose(); mat.dispose(); }, [geo, mat]);
  useFrame(({ clock, viewport }) => { mat.uniforms.t.value = calm ? 0 : clock.elapsedTime; mat.uniforms.d.value = viewport.dpr; });
  return <points geometry={geo} material={mat} frustumCulled={false} />;
}

export default function Blocks({ live, onLost, ...p }: BlocksProps & { live: boolean }) {
  const here = useRef(true); useEffect(() => { here.current = true; return () => { here.current = false; }; }, []);
  const [light, set] = useState<readonly string[]>(currentLight); useEffect(() => onLight(() => set(currentLight())), []);
  return (
    <Canvas onCreated={({ gl }) => gl.domElement.addEventListener('webglcontextlost', () => setTimeout(() => { if (here.current && gl.getContext().isContextLost()) onLost?.(); }, 900))} frameloop={p.calm ? 'demand' : live ? 'always' : 'never'} dpr={[1, p.lite ? 1.25 : p.low ? 2 : 1.75]} camera={{ fov: 34, position: [0, .5, 7] }} gl={{ antialias: !p.lite, alpha: true, powerPreference: 'high-performance' }} style={{ pointerEvents: 'none' }} aria-hidden="true">
      <Field {...p} light={light} />
      {p.dust && <Dust count={p.low ? 220 : 620} calm={p.calm} />}
      <directionalLight position={[3, 5, 4]} intensity={1.1} color="#dfe6ff" />
      {/* Studio lights drawn in code, so no light map has to be downloaded */}
      <Environment key={light[0]} resolution={p.lite ? 64 : 128} frames={1}>
        <Lightformer form="rect" intensity={3.2} color="#ffffff" position={[0, 6, 2]} rotation-x={Math.PI / 2} scale={[9, 2.2, 1]} />
        <Lightformer form="rect" intensity={5} color={light[3]} position={[-6, .5, 1]} rotation-y={Math.PI / 2} scale={[7, 2.4, 1]} />
        <Lightformer form="rect" intensity={3.4} color={light[4]} position={[6, -1, 0]} rotation-y={-Math.PI / 2} scale={[6, 1.6, 1]} />
        <Lightformer form="rect" intensity={2.5} color="#cfd9ff" position={[2, 1, 7]} rotation-y={Math.PI} scale={[2, 5, 1]} />
      </Environment>
    </Canvas>
  );
}
