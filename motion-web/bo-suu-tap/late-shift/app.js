import { hours } from './gio.js';
const $ = s => document.querySelector(s), still = matchMedia('(prefers-reduced-motion:reduce)');

const tellHours = () => { const [yes, t] = hours(), o = $('#open'); o.classList.toggle('yes', yes); if (o.textContent != t) o.textContent = t; };
tellHours(); setInterval(tellHours, 30000);

/* Mỗi màu gel: đáy tối, vệt sáng, màu ngả ở mép vệt */
const SHADES = [
  ['Garnet', [.13, .008, .028], [1, .16, .22], [1, .56, .34]],
  ['Oil Slick', [.08, .03, .12], [.95, .24, .85], [.12, .86, .8]],
  ['Moss', [.015, .07, .04], [.36, .92, .38], [.95, .86, .3]],
  ['Midnight', [.012, .025, .13], [.2, .42, 1], [.55, .92, 1]],
  ['Brass', [.13, .07, .025], [1, .68, .28], [1, .9, .66]],
];
const css = c => `rgb(${c.map(v => Math.round(Math.sqrt(v) * 225)).join(' ')})`;
let shade = SHADES[0], now = SHADES[0].slice(1).map(c => [...c]);
SHADES.forEach((s, i) => {
  const l = document.createElement('label'), r = document.createElement('input'), k = document.createElement('i');
  Object.assign(r, { type: 'radio', name: 'shade', value: s[0], checked: !i }); r.setAttribute('aria-label', s[0]);
  k.style.cssText = `--a:${css(s[1])};--sb:${css(s[2])};--sc:${css(s[3])}`;
  r.addEventListener('change', () => { shade = s; label(); wake(); }); l.append(r, k); $('#shades').append(l);
});
function label() {
  $('#shade').textContent = shade[0];
  $('#book').href = 'sms:+14085550142?&body=' + encodeURIComponent(`Hi! Can you hold a chair for cat eye gel in ${shade[0]}? I can be there around `);
}
label();

/* Vệt mắt mèo. Nhũ là nhũ thật trong ảnh, shader chỉ đổi chỗ nào sáng lên theo vị trí nam châm. Tọa độ tính trên ảnh 1400 x 933. */
const VERT = '#version 300 es\nin vec2 a;out vec2 u;void main(){u=a*vec2(.5,-.5)+.5;gl_Position=vec4(a,0,1);}';
const FRAG = `#version 300 es
precision highp float;in vec2 u;out vec4 o;uniform sampler2D P,V;uniform vec2 M;uniform float T,Q;uniform vec3 A,B,C;
const vec4 N[4]=vec4[4](vec4(487,195,78,140),vec4(790,352,82,148),vec4(1030,494,78,138),vec4(1217,635,68,104));
float mx(vec3 c){return max(c.r,max(c.g,c.b));}
float h(vec2 p){p=fract(p*vec2(.1031,.103));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}
void main(){
 vec2 p=u*vec2(1400,933.3);vec3 c=texture(P,u).rgb,l=textureLod(P,u,Q).rgb;vec4 v=texture(V,u);float L=dot(l,vec3(.333));
 float g=clamp((mx(c)-mx(l))*3.6,0.,1.6);g*=.72+.42*sin(T*2.4+h(floor(p*.9))*6.283);
 vec3 r=c;
 if(v.r>.02){
  vec4 n=N[0];float best=9.;for(int i=0;i<4;i++){float d=length((p-N[i].xy)/N[i].zw);if(d<best){best=d;n=N[i];}}
  vec2 d=M-n.xy;float D=length(d);vec2 k=d/max(D,1.);float H=length(k*n.zw),s0=min(D*.32,H*.5);
  vec2 q=p-n.xy;float t=dot(q,vec2(-k.y,k.x))/length(vec2(-k.y,k.x)*n.zw),s=dot(q,k)-s0+t*t*H*.16,w=H*mix(.30,.17,exp(-D/420.));
  float b=exp(-s*s/(w*w)),e=exp(-s*s/(w*w*8.));vec3 hue=mix(B,C,smoothstep(-1.4,1.4,s/w));
  r=A*(.35+2.1*L)+hue*(b*(.40+1.5*g)+e*(.07+.55*g))+vec3(1.,.93,.88)*(pow(min(g,1.),3.)*b*.55+smoothstep(.3,.62,L)*.13);
  r=mix(c,r,v.r);
 }else if(v.g>.01){
  vec2 k=normalize(vec2(.857,.515)),q=p-vec2(850,700),d=M-vec2(850,700);float a=dot(q,k),y=dot(q,vec2(-k.y,k.x)),a0=clamp(dot(d,k),-330.,330.),y0=clamp(dot(d,vec2(-k.y,k.x))*.3,-70.,70.);
  float b=exp(-pow((y-y0-(a-a0)*(a-a0)*.00035)/52.,2.))*exp(-pow((a-a0)/300.,2.));vec3 hue=mix(B,C,smoothstep(-70.,80.,y-y0));
  r=A*(.25+1.5*L)+hue*(b*(.30+1.5*g)+.05+.42*g)+vec3(1)*pow(min(g,1.),3.)*b*.4;r=mix(c,r,v.g);
 }
 o=vec4(r,1);}`;
const photo = $('#photo'), cv = $('#gel'), mag = $('#magnet');
let gl, U = {}, seen = true, raf = 0, last = 0, held = -1e9, pos = [900, 400], goal = [900, 400], t = 0;
const load = src => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src; });
async function start() {
  gl = cv.getContext('webgl2', { antialias: false, alpha: false }); if (!gl) return;
  const pr = gl.createProgram();
  for (const [k, s] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG]]) { const x = gl.createShader(k); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(x)); gl.attachShader(pr, x); }
  gl.linkProgram(pr); gl.useProgram(pr); for (const k of 'PVMTQABC') U[k] = gl.getUniformLocation(pr, k);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const a = gl.getAttribLocation(pr, 'a'); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
  const small = photo.offsetWidth * Math.min(devicePixelRatio, 2) < 1300, imgs = await Promise.all([load(small ? 'anh/tay-nho.webp' : 'anh/tay.webp'), load('anh/vung.webp')]);
  imgs.forEach((im, i) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, im); gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); for (const w of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, w, gl.CLAMP_TO_EDGE); });
  gl.uniform1i(U.P, 0); gl.uniform1i(U.V, 1); gl.uniform1f(U.Q, Math.log2(imgs[0].naturalWidth / 1400 * 15));
  new ResizeObserver(size).observe(photo); size(); photo.classList.add('on');
  new IntersectionObserver(e => { seen = e[0].isIntersecting; wake(); }).observe(photo);
}
function size() { const q = Math.min(devicePixelRatio, 2), w = Math.min(2400, Math.round(photo.offsetWidth * q)); cv.width = w; cv.height = Math.round(w / 1.5); gl.viewport(0, 0, cv.width, cv.height); wake(); }
const wake = () => { if (gl && seen && !document.hidden && !raf) { last = performance.now(); raf = requestAnimationFrame(frame); } };
document.addEventListener('visibilitychange', wake);
function frame(ms) {
  raf = 0; const dt = Math.min(.05, (ms - last) / 1000); last = ms; const calm = still.matches;
  if (!calm) t += dt;
  if (!calm && ms - held > 2600) goal = [960 + 330 * Math.sin(t * .55), 420 + 190 * Math.sin(t * .83 + 1)];
  const k = calm ? 1 : 1 - Math.exp(-dt * 9); pos = pos.map((v, i) => v + (goal[i] - v) * k);
  now = now.map((c, i) => c.map((v, j) => v + (shade[i + 1][j] - v) * (calm ? 1 : 1 - Math.exp(-dt * 5))));
  gl.uniform2f(U.M, ...pos); gl.uniform1f(U.T, t); 'ABC'.split('').forEach((n, i) => gl.uniform3f(U[n], ...now[i])); gl.drawArrays(gl.TRIANGLES, 0, 3);
  const s = photo.offsetWidth / 1400; mag.style.transform = `translate(${pos[0] * s}px,${pos[1] * s}px) rotate(${-24 + (pos[0] - 900) * .03}deg)`;
  if (!calm && seen && !document.hidden) raf = requestAnimationFrame(frame);
}
const pull = e => { const r = photo.getBoundingClientRect(); goal = [(e.clientX - r.left) / r.width * 1400, (e.clientY - r.top) / r.height * 933]; held = performance.now(); wake(); };
photo.addEventListener('pointermove', pull); photo.addEventListener('pointerdown', pull);
start().catch(() => { });   // máy không có WebGL thì còn nguyên tấm ảnh chụp
