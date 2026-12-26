'use client';
import { useEffect, useRef } from 'react';

/* Paints the headline onto a corrugated metal shutter with WebGL. A lamp follows the pointer.
   Without WebGL the plain striped background and white headline in the CSS stay in place. */
const VERT = 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}';
const FRAG = `precision highp float;
uniform vec2 R,M;uniform float S,K;uniform sampler2D T;
float hash(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5453);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
const float P=34.;
float H(float y){float v=fract(y/P);return pow(max(sin(3.14159*clamp((v-.05)/.95,0.,1.)),0.),.5)*9.;}
void main(){
  vec2 p=vec2(gl_FragCoord.x,R.y*S-gl_FragCoord.y)/S;
  float slope=(H(p.y+.7)-H(p.y-.7))/1.4;
  float dent=noise(p*vec2(.006,.02))-.5;
  vec3 n=normalize(vec3(dent*.34+(noise(p*vec2(.02,.9))-.5)*.05,-slope*.85+dent*.2,1.));
  vec3 L=vec3(M-p,300.);float d=length(L);L/=d;
  float fall=1./(1.+d*d/(R.x*R.x*.16+90000.));
  float diff=max(dot(n,L),0.),spec=pow(max(dot(reflect(-L,n),vec3(0,0,1)),0.),26.);
  float v=fract(p.y/P),groove=smoothstep(.0,.05,v)*smoothstep(1.,.955,v);
  vec3 metal=vec3(.075,.215,.86);
  float grime=noise(p*vec2(.05,.004))*.5+noise(p*.5)*.12;
  metal*=.93+.16*grime;
  float ink=texture2D(T,p/R).a;
  ink*=1.-.16*smoothstep(.62,.95,noise(p*vec2(.14,.5))) ;
  vec3 c=mix(metal,vec3(.99,.99,1.),ink);
  c*=(.50+.72*diff*mix(.62,1.25,fall))*mix(.42,1.,groove);
  c+=spec*fall*mix(vec3(.24,.3,.45),vec3(.10),ink);
  c*=smoothstep(R.y+1.,R.y-1.,p.y);
  gl_FragColor=vec4(c*K,1.);
}`;

export function Shutter({ children }: { children: React.ReactNode }) {
  const root = useRef<HTMLDivElement>(null), canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const el = root.current!, cv = canvas.current!, h1 = el.querySelector('h1')!;
    const gl = cv.getContext('webgl', { antialias: false, alpha: false, powerPreference: 'low-power' });
    if (!gl) return;
    const sh = (type: number, src: string) => { const s = gl.createShader(type)!; gl.shaderSource(s, src); gl.compileShader(s); return s; };
    const pr = gl.createProgram()!;
    gl.attachShader(pr, sh(gl.VERTEX_SHADER, VERT)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FRAG)); gl.linkProgram(pr);
    if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return;
    gl.useProgram(pr);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const a = gl.getAttribLocation(pr, 'a'); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
    const u = Object.fromEntries(['R', 'M', 'S', 'K'].map(k => [k, gl.getUniformLocation(pr, k)]));
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);

    let w = 0, h = 0, s = 1, raf = 0, dead = false, seen = true, k = .3;
    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const lamp = { x: 0, y: 0, tx: 0, ty: 0 };
    /* Draw each word at the exact place the browser put it, using the same font */
    const letter = () => {
      const c = document.createElement('canvas'), box = el.getBoundingClientRect(), st = getComputedStyle(h1);
      c.width = w * s; c.height = h * s;
      const x = c.getContext('2d')!; x.scale(s, s); x.font = `${st.fontWeight} ${st.fontSize} ${st.fontFamily}`; x.fillStyle = '#fff'; x.textBaseline = 'alphabetic';
      for (const word of h1.querySelectorAll('span')) {
        const r = word.getBoundingClientRect(), m = x.measureText('x');
        const base = r.top + (r.height + m.fontBoundingBoxAscent - m.fontBoundingBoxDescent) / 2;
        x.fillText(word.textContent!, r.left - box.left, base - box.top);
      }
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c);
    };
    const size = () => {
      w = el.clientWidth; h = el.clientHeight; s = Math.min(devicePixelRatio || 1, w > 1400 ? 1.25 : 1.75);
      cv.width = w * s; cv.height = h * s; gl.viewport(0, 0, cv.width, cv.height); letter();
      if (!lamp.tx) { lamp.tx = w * .68; lamp.ty = h * .3; lamp.x = calm ? lamp.tx : -w * .2; lamp.y = lamp.ty; }
      wake();
    };
    const frame = () => {
      raf = 0; if (dead || !seen) return;
      lamp.x += (lamp.tx - lamp.x) * .055; lamp.y += (lamp.ty - lamp.y) * .055; k = calm ? 1 : k + (1 - k) * .05;
      gl.uniform2f(u.R, w, h); gl.uniform2f(u.M, lamp.x, lamp.y); gl.uniform1f(u.S, s); gl.uniform1f(u.K, k); gl.drawArrays(gl.TRIANGLES, 0, 3);
      if (Math.abs(lamp.tx - lamp.x) + Math.abs(lamp.ty - lamp.y) > .5 || k < .995) wake(); // rest when nothing moves
    };
    const wake = () => { raf ||= requestAnimationFrame(frame); };
    const move = (e: PointerEvent) => { if (calm) return; const b = el.getBoundingClientRect(); lamp.tx = e.clientX - b.left; lamp.ty = e.clientY - b.top; wake(); };
    const io = new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (seen) wake(); });
    const ro = new ResizeObserver(() => { if (el.clientWidth !== w || el.clientHeight !== h) size(); });
    const lost = () => { dead = true; el.classList.remove('lit'); cv.style.display = 'none'; };
    const st = getComputedStyle(h1);
    document.fonts.load(`${st.fontWeight} 100px ${st.fontFamily}`).catch(() => {}).then(() => {
      if (dead) return;
      size(); el.classList.add('lit'); io.observe(el); ro.observe(el); addEventListener('pointermove', move, { passive: true }); cv.addEventListener('webglcontextlost', lost);
    });
    return () => { dead = true; cancelAnimationFrame(raf); io.disconnect(); ro.disconnect(); removeEventListener('pointermove', move); el.classList.remove('lit'); };
  }, []);
  return <div className="shutter" ref={root} data-shutter><canvas ref={canvas} aria-hidden="true" /><div className="paint">{children}</div></div>;
}
