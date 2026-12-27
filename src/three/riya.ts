import { BufferAttribute, BufferGeometry, Color, Group, LineSegments, Mesh, PerspectiveCamera, Scene, ShaderMaterial, TorusGeometry, TubeGeometry, CatmullRomCurve3, SphereGeometry, Vector3, WebGLRenderer, type Material } from 'three';

export type Mood = 'idle' | 'listening' | 'thinking' | 'speaking';
export type Riya = { mood(m: Mood): void; destroy(): void };

const g2 = (x: number, y: number, cx: number, cy: number, sx: number, sy: number) => Math.exp(-(((x - cx) / sx) ** 2) - ((y - cy) / sy) ** 2), st = (a: number, b: number, x: number) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
/** How far the face stands out at a point seen from the front. Every feature is one soft bump, the same on both sides. */
function relief(px: number, y: number) {
  const x = Math.abs(px);
  return .02 * g2(x, y, .36, .42, .24, .08) - .10 * g2(x, y, .36, .08, .25, .19) + .085 * g2(x, y, .37, .06, .2, .15)
    + .045 * Math.exp(-((x / .07) ** 2)) * st(.36, -.2, y) * st(-.42, -.3, y) + .125 * g2(x, y, 0, -.225, .075, .062) + .03 * g2(x, y, .075, -.25, .045, .04)
    + .05 * g2(x, y, .47, -.2, .2, .16) - .03 * g2(x, y, .46, -.52, .16, .2) - .02 * g2(x, y, 0, -.42, .025, .05)
    + .05 * g2(x, y, .06, -.535, .17, .042) + .06 * g2(x, y, 0, -.64, .17, .05) - .02 * g2(x, y, 0, -.585, .2, .016) - .035 * g2(x, y, 0, -.745, .14, .045) + .06 * g2(x, y, 0, -.89, .17, .10);
}
/** A point on the head for two angles: around the head, and from the top to the chin */
function skull(a: number, b: number): [number, number, number] {
  const y = Math.cos(b) * (Math.cos(b) < 0 ? 1.06 : 1.2), s = Math.sin(b), low = st(.05, -1.15, y), front = Math.max(0, Math.cos(a)), x = Math.sin(a) * s * (.83 - .27 * low * (.55 + .45 * front) + .03 * st(.2, -.1, y)), z = Math.cos(a) * s * (Math.cos(a) > 0 ? .92 + .13 * low : 1.06 - .32 * low);
  const f = st(.05, .45, z); return [x, y, z + relief(x, y) * f + .1 * f * st(-.55, -1.05, y)];
}
/** Neck and shoulders */
function bust(a: number, t: number): [number, number, number] {
  const y = -.72 - t * 2.05, out = st(-1.42, -2.02, y), rx = .315 + .04 * st(-1, -1.4, y) + 1.06 * out ** 1.2, rz = .31 + .24 * out, collar = .05 * Math.exp(-(((Math.abs(Math.sin(a)) * rx - .42) / .3) ** 2)) * Math.exp(-(((y + 1.72) / .07) ** 2));
  return [Math.sin(a) * rx, y, Math.cos(a) * rz - .1 - .1 * out + collar * Math.max(0, Math.cos(a))];
}
function sheet(f: (a: number, b: number) => [number, number, number], nu: number, nv: number, b0: number, b1: number) {
  const pos: number[] = [], idx: number[] = []; for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) pos.push(...f(i / nu * Math.PI * 2 - Math.PI, b0 + (b1 - b0) * j / nv));
  for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const k = j * (nu + 1) + i, n = k + nu + 1; idx.push(k, n, k + 1, k + 1, n, n + 1); }
  const g = new BufferGeometry(); g.setAttribute('position', new BufferAttribute(new Float32Array(pos), 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
}
const NOISE = 'float h(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5);}float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}';
const SKIN_V = `uniform float O;varying vec3 p,n,v;void main(){p=position;vec3 q=position;float front=smoothstep(.2,.6,q.z),low=smoothstep(-.575,-.62,q.y)*smoothstep(-1.5,-1.,q.y);q.y-=O*.095*low*front*(1.-smoothstep(.2,.75,abs(q.x))*.6);q.z-=O*.03*low*front;
vec4 m=modelViewMatrix*vec4(q,1.);n=normalize(normalMatrix*normal);v=normalize(-m.xyz);gl_Position=projectionMatrix*m;}`;
/* Skin, eyes, brows and lips are painted on the relief, so she can blink, look around and speak without extra parts */
const SKIN_F = `uniform float O,B,I,F;uniform vec2 L;uniform vec3 C;varying vec3 p,n,v;${NOISE}
vec3 shade(vec3 base,vec3 N,float gloss){/* soft light from the upper left, a cool one from the right */float k=dot(N,normalize(vec3(-.45,.55,.85))),wrap=pow(clamp((k+.38)/1.38,0.,1.),1.35),fill=max(dot(N,normalize(vec3(.95,.05,.45))),0.),rim=pow(1.-max(dot(N,v),0.),3.);vec3 H=normalize(normalize(vec3(-.45,.55,.85))+v);
 return base*(vec3(1.03,.98,.93)*wrap+vec3(.17,.125,.125)+vec3(.26,.28,.38)*fill)+base*vec3(.13,.02,.01)*smoothstep(.0,.35,wrap)*smoothstep(.75,.3,wrap)+mix(C,vec3(1.),.35)*rim*.42*smoothstep(-.3,.6,N.x+.35)+vec3(1.,.94,.86)*pow(max(dot(N,H),0.),mix(14.,46.,gloss))*mix(.03,.55,gloss);}
void main(){vec3 N=normalize(n);float a=1.;vec3 base=vec3(.86,.655,.54);base*=.985+.03*ns(p.xy*46.);vec3 c;
if(F>.5){float x=abs(p.x),s=sign(p.x),fr=step(.25,p.z);
 base=mix(base,vec3(.90,.45,.40),fr*(.42*exp(-pow((x-.47)/.17,2.)-pow((p.y+.27)/.12,2.))+.13*exp(-pow(x/.1,2.)-pow((p.y+.225)/.07,2.))));
 vec2 e=vec2(x-.36,p.y-.055-(x-.36)*.10)/1.46;float w=.178;base=mix(base,vec3(.55,.30,.26),fr*.42*exp(-pow(e.x/.2,2.)-pow((e.y-.075)/.055,2.)));c=shade(base,N,.12);
 if(fr>.5){float top=.084*(1.-pow(abs(e.x+.012)/w,2.3))*B,bot=-.052*(1.-pow(abs(e.x)/w,2.))*mix(.5,1.,B),in_=smoothstep(.006,-.006,e.y-top)*smoothstep(-.006,.006,e.y-bot)*step(abs(e.x),w);
 vec2 ic=vec2(p.x-s*.35-L.x*.05,p.y-.072+L.y*.03)/1.46;float r=length(ic),an=atan(ic.y,ic.x);vec3 iris=mix(vec3(.20,.085,.035),vec3(.66,.36,.15),smoothstep(.03,.066,r)*(.7+.3*ns(vec2(an*7.,r*30.)))*(.75-ic.y*5.));vec3 eye=mix(vec3(.93,.915,.91),iris,smoothstep(.090,.083,r));eye=mix(eye,vec3(.02,.01,.01),smoothstep(.045,.039,r));eye*=mix(1.,.45,smoothstep(.072,.088,r)*smoothstep(.102,.088,r));eye=mix(eye,vec3(.86,.55,.50),smoothstep(.03,.0,length(vec2(e.x+w-.012,e.y+.004)))*.6);
 eye*=.52+.48*smoothstep(.0,-.055,e.y-top);eye*=.78+.22*smoothstep(w,.05,abs(e.x));eye+=smoothstep(.024,.016,length(ic-vec2(-.030,.034)))*1.2+smoothstep(.010,.005,length(ic-vec2(.026,-.024)))*.4;c=mix(c,eye,in_);
 float wing=smoothstep(.10,.178,e.x),lash=exp(-pow((e.y-top-.002)/(.011+wing*.007),2.))*smoothstep(w+.03,w-.012,abs(e.x))+exp(-pow((e.y-.004-(e.x-w)*.55)/(.009*smoothstep(w+.05,w-.02,e.x)+.001),2.))*smoothstep(w-.03,w-.01,e.x)*smoothstep(w+.05,w+.03,e.x),under=exp(-pow((e.y-bot)/.007,2.))*smoothstep(w,w-.04,abs(e.x))*.45,crease=exp(-pow((e.y-top-.045)/.010,2.))*smoothstep(w,.04,abs(e.x)+.01);
 c=mix(c,vec3(.055,.03,.035),clamp(lash,0.,1.)*.96);c=mix(c,vec3(.22,.11,.10),under);c=mix(c,c*vec3(.55,.42,.40),crease*.8);
 float by=.405+.060*sin((x-.12)*4.9)-smoothstep(.44,.62,x)*.035+O*.012,bw=.030*(1.-smoothstep(.28,.6,x)*.8),brow=smoothstep(bw,bw*.25,abs(p.y-by))*smoothstep(.12,.2,x)*smoothstep(.62,.55,x);c=mix(c,vec3(.12,.065,.05),brow*(.66+.34*ns(vec2(p.x*s*60.-p.y*70.,p.y*24.))));
 float mx=x/.285,cup=.026*exp(-pow((x-.055)/.05,2.)),line=-.590-.006*cos(x*22.)+mx*mx*.052,up=smoothstep(.005,-.005,p.y-(line+.034*(1.-mx*mx)+cup*.55))*step(line,p.y),dn=smoothstep(-.005,.005,p.y-(line-.074*pow(max(1.-mx*mx,0.),.75)))*step(p.y,line),lip=max(up,dn)*step(mx,1.);
 vec3 lc=shade(mix(vec3(.78,.27,.31),vec3(.88,.37,.39),dn)*(.95+.08*ns(vec2(p.x*90.,p.y*8.))),N,.85*dn+.25);c=mix(c,lc,lip*.92);
 float gap=exp(-pow((p.y-line)/(.005+O*.024),2.))*smoothstep(1.02,.7,mx);c=mix(c,vec3(.20,.05,.06),gap*(.72+.28*O));float teeth=O*exp(-pow((p.y-line-.006)/.008,2.))*smoothstep(.6,.3,mx);c=mix(c,vec3(.93,.90,.87),teeth*.8);c=mix(c,c*.62,exp(-pow((x-.292)/.016,2.)-pow((p.y+.532)/.015,2.))*.7);
 c*=1.-.45*exp(-pow((x-.036)/.017,2.)-pow((p.y+.292)/.009,2.));}
 float hl=smoothstep(-.02,.07,p.y-(.80-p.x*p.x*.92))*step(-.1,p.y);hl=max(hl,smoothstep(.3,.0,p.z)*smoothstep(-.4,-.05,p.y));c=mix(c,vec3(.075,.04,.035)*(1.+.8*max(N.y,0.)),hl);c*=1.-.28*smoothstep(.55,.8,x)*step(p.y,.3);
}else{float x=abs(p.x),nk=-1.60-(.5-min(x,.5))*.95,cloth=smoothstep(.0,-.012,p.y-nk);if(x>.5)cloth=smoothstep(.0,-.012,p.y+1.60+(x-.5)*.02);if(p.z<-.05)cloth=max(cloth,step(p.y,-1.55));vec3 silk=C*(.70+.06*ns(vec2(p.x*160.,p.y*14.)))+.015;float trim=smoothstep(.05,.042,abs(p.y-nk+.045))*step(x,.52)*step(0.,p.z);
 c=shade(base,N,.12)*(1.-.45*smoothstep(-1.35,-.95,p.y));c*=1.-.13*exp(-pow((p.y+1.56-x*.16)/.024,2.))*smoothstep(.42,.3,x)*smoothstep(.04,.12,x);vec3 cl=shade(silk,N,.35);cl=mix(cl,shade(vec3(.86,.64,.30)*(.9+.12*sin(p.x*150.)),N,.8),trim);c=mix(c,cl,cloth);a*=smoothstep(-2.76,-2.3,p.y);}
gl_FragColor=vec4(c,a*smoothstep(0.,.6,I));}`;
const HAIR_V = `attribute vec3 k;uniform float T,I;varying float t,w,id;varying vec3 q;void main(){q=position;t=k.x;float f=t*t;id=k.y;w=k.z;q.x+=f*(sin(T*.8+k.y*5.+t*3.)*.030+sin(T*.37+k.y*17.)*.02);q.z+=f*cos(T*.6+k.y*9.)*.025;gl_Position=projectionMatrix*modelViewMatrix*vec4(q,1.);}`;
/* Two bands of light run across the dark hair, as on real hair */
const HAIR_F = 'uniform vec3 C;uniform float I;varying float t,w,id;varying vec3 q;void main(){vec3 c=mix(vec3(.055,.028,.025),vec3(.20,.105,.075),w*w);float b1=exp(-pow((q.y-.72+id*.10-q.x*.12)/.16,2.)),b2=exp(-pow((q.y+.95+id*.22)/.34,2.));c+=vec3(.62,.40,.28)*b1*(.25+.75*w)*smoothstep(.9,-.5,q.x)*.62+vec3(.42,.25,.17)*b2*w*.55;c+=C*.14*smoothstep(.72,1.05,abs(q.x))*w;c*=.55+.45*smoothstep(-.7,.6,q.z+.25);float a=smoothstep(0.,.02,t)*smoothstep(1.,.86-id*.12,t);gl_FragColor=vec4(c,a*.86*smoothstep(0.,.6,I));}';

/** Long hair in thousands of fine lines, parted on one side */
function hair(n: number, m: number) {
  const pos: number[] = [], k: number[] = []; let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < n; i++) {
    const a = rnd() * Math.PI * 2 - Math.PI, front = Math.max(0, Math.cos(a)), b = Math.sqrt(rnd()) * (1.66 - front * .86), lift = 1.035 + rnd() * .07, root = skull(a, Math.max(.02, b)), part = .16, side = root[0] >= part + (rnd() - .5) * .07 ? 1 : -1, id = rnd(), shine = rnd(), len = 1.9 + rnd() * .95, line: number[][] = [];
    let [x, y, z] = [root[0] * lift, root[1] * lift, root[2] * lift]; const back = z < .1; line.push([x, y, z]);
    for (let j = 1; j <= m; j++) { const step = len / m, wide = (y > 0 ? .93 : .93 + Math.min(.16, -y * .1)) + rnd() * .05 + shine * .2;
      const fx = side * Math.sqrt(Math.max(.02, 1 - (y / 1.36) ** 2)) * .98; let dx = (y > -.1 ? (back ? (root[0] * 1.15 - x) * 1.2 : (side * Math.max(Math.abs(fx), .93) - x) * 2.4) : (side * (back ? Math.abs(root[0]) * .95 + .12 : wide * .93) - x) * 1.1), dy = -(y > .2 ? .75 + (1.2 - y) * 1.6 : 2.4), dz = y > .1 ? (back ? -.25 : -(z > .35 ? 1.5 : .3)) : (back ? -.05 : .12);
      const l = Math.hypot(dx, dy, dz); dx /= l; dy /= l; dz /= l; x += dx * step; y += dy * step; z += dz * step;
      if (y > -.95) { const e = (x / .93) ** 2 + (y / 1.27) ** 2 + (z / 1.0) ** 2; if (e < 1.07) { const s = Math.sqrt(1.07 / Math.max(.2, e)); x *= s; z *= s; } } else if (y < -1.5 && z > -.3) z += (.2 + shine * .14 - z) * .25;
      line.push([x + Math.sin(y * 5 + id * 9) * .018 * j / m, y, z]); }
    for (let j = 0; j < m; j++) for (const q of [j, j + 1]) { pos.push(...line[q]); k.push(q / m, id, shine); }
  }
  const g = new BufferGeometry(); g.setAttribute('position', new BufferAttribute(new Float32Array(pos), 3)); g.setAttribute('k', new BufferAttribute(new Float32Array(k), 3)); return g;
}

/** Riya, a young woman who looks at the visitor, blinks, listens and speaks */
export function createRiya(canvas: HTMLCanvasElement, low: boolean, onReady: () => void): Riya | null {
  let gl: WebGLRenderer; try { gl = new WebGLRenderer({ canvas, alpha: true, antialias: true, premultipliedAlpha: false }); } catch { return null; }
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, blue = () => new Color(getComputedStyle(document.documentElement).getPropertyValue('--color-blue').trim() || '#2f5cff').convertLinearToSRGB();
  const scene = new Scene(), cam = new PerspectiveCamera(24, 1, .1, 60), all = new Group(), top = new Group(); scene.add(all); all.add(top);
  const u = { O: { value: 0 }, T: { value: 0 }, B: { value: 1 }, I: { value: calm ? 1 : 0 }, L: { value: { x: 0, y: 0 } }, C: { value: blue() } }, mats: Material[] = [], keep = <M extends Material>(m: M) => { mats.push(m); return m; };
  const skin = (F: number) => keep(new ShaderMaterial({ vertexShader: SKIN_V, fragmentShader: SKIN_F, uniforms: { ...u, F: { value: F } }, transparent: true })), q = low ? .7 : 1;
  const face = new Mesh(sheet(skull, Math.round(240 * q), Math.round(260 * q), .001, Math.PI - .001), skin(1)); face.renderOrder = 1; top.add(face);
  const body = new Mesh(sheet(bust, Math.round(110 * q), Math.round(90 * q), 0, 1), skin(0)); body.renderOrder = 2; all.add(body);
  const locks = new LineSegments(hair(low ? 6500 : 12000, low ? 18 : 26), keep(new ShaderMaterial({ vertexShader: HAIR_V, fragmentShader: HAIR_F, uniforms: u, transparent: true }))); locks.frustumCulled = false; locks.renderOrder = 3; top.add(locks);
  /* Gold earrings and a small headset */
  const shiny = (r: number, g: number, b: number) => keep(new ShaderMaterial({ uniforms: { ...u, K: { value: new Color(r, g, b) } }, transparent: true, vertexShader: 'varying vec3 n,v;void main(){vec4 m=modelViewMatrix*vec4(position,1.);n=normalize(normalMatrix*normal);v=normalize(-m.xyz);gl_Position=projectionMatrix*m;}', fragmentShader: 'uniform vec3 K;uniform float I;varying vec3 n,v;void main(){vec3 N=normalize(n),L=normalize(vec3(-.45,.55,.85));float d=max(dot(N,L),0.),s=pow(max(dot(N,normalize(L+v)),0.),40.);gl_FragColor=vec4(K*(.35+.8*d)+s*.9,smoothstep(0.,.6,I));}' }));
  const gold = shiny(.92, .66, .28), pearl = shiny(.90, .91, .96), add = (g: BufferGeometry, m: ShaderMaterial, x = 0, y = 0, z = 0) => { const b = new Mesh(g, m); b.position.set(x, y, z); b.renderOrder = 4; top.add(b); return b; };
  [-1, 1].forEach(s => { add(new TorusGeometry(.085, .013, 10, 36), gold, s * .79, -.42, .25).rotation.y = s * .5; });
  add(new TubeGeometry(new CatmullRomCurve3([new Vector3(-.76, -.40, .66), new Vector3(-.68, -.53, .80), new Vector3(-.56, -.62, .92), new Vector3(-.43, -.66, 1.02)]), 40, .012, 8), pearl); const mic = add(new SphereGeometry(.042, 18, 14), pearl, -.41, -.665, 1.03);

  let mood: Mood = 'idle', raf = 0, last = 0, clock = calm ? 1.4 : 0, open = 0, tx = 0, ty = 0, mx = 0, my = 0, tilt = 0, nod = 0, seen = true, dead = false, told = false, blink = 2.4;
  const size = () => { const w = canvas.clientWidth, h = canvas.clientHeight; if (!w || !h) return; const r = Math.min(devicePixelRatio || 1, low ? 1.5 : 2); gl.setPixelRatio(r); gl.setSize(w, h, false); cam.aspect = w / h; cam.position.set(0, -.36, 9.3 * Math.max(1, .8 / cam.aspect)); cam.lookAt(0, -.36, 0); cam.updateProjectionMatrix(); wake(); };
  const frame = (t: number) => {
    raf = 0; if (dead || !seen) return; const gap = (t - last) / 1000, dt = Math.min(gap, .05); last = t; if (!calm) clock += dt; const ease = (k: number) => 1 - Math.exp(-dt * k);
    if (u.I.value < 1) u.I.value = Math.min(1, u.I.value + Math.min(gap, .3) / 1.1);
    const talk = mood === 'speaking' ? Math.max(0, .38 + .5 * Math.sin(t * .0125) * Math.sin(t * .0071 + 1) + .28 * Math.sin(t * .0207)) : 0; open += (talk - open) * ease(20);
    mx += (tx - mx) * ease(3.4); my += (ty - my) * ease(3.4); tilt += ((mood === 'listening' ? .07 : mood === 'thinking' ? -.05 : 0) - tilt) * ease(3); nod += ((mood === 'speaking' ? Math.sin(clock * 3) * .03 : mood === 'listening' ? Math.max(0, Math.sin(clock * 1.7)) * .045 : 0) - nod) * ease(5);
    blink -= dt; if (blink < -.16) blink = 2.2 + (clock * 7 % 3); const lid = calm ? 1 : blink < 0 ? .06 + Math.abs(blink + .08) / .08 * .9 : 1;
    u.T.value = clock; u.O.value = open; u.B.value += (lid - u.B.value) * (blink < .05 ? .7 : .4); u.L.value = { x: mx + (mood === 'thinking' ? .5 : 0), y: my - (mood === 'thinking' ? 1 : 0) };
    if (!calm) { top.rotation.set(my * .13 + nod, mx * .4 + Math.sin(clock * .5) * .09, tilt + Math.sin(clock * .7) * .035); all.rotation.y = mx * .1; all.position.y = Math.sin(clock * 1.1) * .035; } mic.scale.setScalar(mood === 'listening' ? 1.15 + Math.sin(clock * 5) * .12 : 1);
    gl.render(scene, cam); if (!told && u.I.value >= 1) { told = true; onReady(); } if (!calm || u.I.value < 1 || open > .01 || mood === 'speaking') wake();
  };
  function wake() { if (!raf && !dead) { raf = requestAnimationFrame(frame); if (performance.now() - last > 400) last = performance.now(); } }
  const move = (e: PointerEvent) => { const b = canvas.getBoundingClientRect(); tx = Math.max(-1, Math.min(1, (e.clientX - b.left - b.width / 2) / innerWidth * 2)); ty = Math.max(-1, Math.min(1, (e.clientY - b.top - b.height / 2) / innerHeight * 2)); };
  const ro = new ResizeObserver(size), io = new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (seen) wake(); }), look = new MutationObserver(() => { u.C.value = blue(); wake(); }); ro.observe(canvas); io.observe(canvas); look.observe(document.documentElement, { attributes: true, attributeFilter: ['data-light', 'style'] }); if (!calm) addEventListener('pointermove', move, { passive: true });
  return { mood(m) { mood = m; wake(); }, destroy() { dead = true; cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); look.disconnect(); removeEventListener('pointermove', move); scene.traverse(o => { if (o instanceof Mesh || o instanceof LineSegments) o.geometry.dispose(); }); mats.forEach(m => m.dispose()); gl.dispose(); } };
}
