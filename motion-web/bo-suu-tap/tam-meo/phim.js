/* Phim con mèo có nền trong: mỗi khung là hai nửa xếp chồng, nửa trên là màu, nửa dưới là độ trong.
   Mọi khung vẽ bằng GPU, lấy nguyên con mèo từ đúng một khung nên đầu, vai, tai, đuôi luôn khớp nhau. */
const DINH = `#version 300 es
in vec2 p; out vec2 u; uniform vec4 o; void main(){ u = p; vec2 q = o.xy + p * o.zw; gl_Position = vec4(q.x * 2. - 1., 1. - q.y * 2., 0, 1); }`;
/* Tách: cất độ sáng và độ trong ở cỡ đủ, màu ở nửa cỡ (mắt không phân biệt được), nên mỗi điểm ảnh tốn 2,5 byte thay vì 4. */
const TACH = `#version 300 es
precision highp float; in vec2 u; out vec4 c; uniform sampler2D a; uniform float nua, mau;
void main(){ float y = clamp(u.y * .5, nua, .5 - nua); vec3 r = texture(a, vec2(u.x, y)).rgb; float s = dot(r, vec3(.2126, .7152, .0722));
  c = mau > .5 ? vec4((r.b - s) / 1.8556 + .5, (r.r - s) / 1.5748 + .5, 0, 1) : vec4(s, smoothstep(.03, .97, texture(a, vec2(u.x, y + .5)).r), 0, 1); }`;
/* Vẽ: trộn hai khung kề nhau theo phần lẻ của góc; dưới mặt nước thì hình gợn theo sóng và ngả xanh dần theo độ sâu. */
const VE = `#version 300 es
precision highp float; in vec2 u; out vec4 c; uniform sampler2D a, am, b, bm, s; uniform float k, t, nuoc, tyLe;
vec4 lay(sampler2D x, sampler2D y, vec2 v){ vec2 q = texture(x, v).rg, m = texture(y, v).rg - .5; float B = q.x + 1.8556 * m.x, R = q.x + 1.5748 * m.y; return vec4(clamp(vec3(R, (q.x - .2126 * R - .0722 * B) / .7152, B), 0., 1.) * q.y, q.y); }
void main(){
  vec2 v = u; float sau = -1.;
  if (nuoc > 0.) { float x = u.x * 127.; int i = int(x); float m = mix(texelFetch(s, ivec2(i, 0), 0).r, texelFetch(s, ivec2(min(i + 1, 127), 0), 0).r, fract(x)); sau = u.y - m;
    if (sau > 0.) { float g = smoothstep(0., .09, sau); v.x += (sin(u.y * 46. - t * 2.1) * .0034 + sin(u.y * 19. + u.x * 11. + t * 1.3) * .0042) * g; v.y = m + sau * .955 + sin(u.x * 30. + t * 1.7) * .0022 * g; } }
  c = lay(a, am, v); if (k > .004) c = mix(c, lay(b, bm, v), k);
  if (sau > 0.) { float g = smoothstep(0., .42, sau), l = sin((u.x * tyLe + sin(u.y * 13. + t * .8) * .06) * 34. + t * 1.1) * sin((u.y - u.x * .35) * 41. - t * 1.4);
    vec3 m = c.rgb * mix(vec3(.80, 1.02, 1.08), vec3(.42, .80, .98), g); m += c.a * vec3(.55, .95, 1.) * smoothstep(.55, 1., l) * .13 * (1. - g * .6); m += c.a * vec3(.8, 1., 1.) * .30 * (1. - smoothstep(0., .012, sau)); c.rgb = m; }
}`;
export class ManhVe {
  constructor(canvas) {
    const g = this.g = canvas.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: false, powerPreference: 'high-performance' });
    if (!g) throw Error('Máy không có WebGL2'); this.c = canvas;
    const ct = f => { const p = g.createProgram(); for (const [l, m] of [[g.VERTEX_SHADER, DINH], [g.FRAGMENT_SHADER, f]]) { const s = g.createShader(l); g.shaderSource(s, m); g.compileShader(s); g.attachShader(p, s); } g.bindAttribLocation(p, 0, 'p'); g.linkProgram(p); if (!g.getProgramParameter(p, g.LINK_STATUS)) throw Error(g.getProgramInfoLog(p)); return { p, u: n => g.getUniformLocation(p, n) }; };
    this.tach = ct(TACH); this.ve_ = ct(VE); g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), g.STATIC_DRAW); g.enableVertexAttribArray(0); g.vertexAttribPointer(0, 2, g.FLOAT, false, 0, 0);
    this.fb = g.createFramebuffer(); this.vao = this.anh(); this.song = this.anh(g.NEAREST); this.dongSong = new Float32Array(128).fill(9);
  }
  anh(loc) { const g = this.g, t = g.createTexture(); g.bindTexture(g.TEXTURE_2D, t); for (const [a, b] of [[g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE], [g.TEXTURE_MIN_FILTER, loc || g.LINEAR], [g.TEXTURE_MAG_FILTER, loc || g.LINEAR]]) g.texParameteri(g.TEXTURE_2D, a, b); return t; }
  /* Đưa một khung phim (cao gấp đôi) vào bộ nhớ GPU, cỡ w x h. Có sẵn ô thì ghi đè để khỏi cấp mới. */
  nap(nguon, w, h, o) {
    const g = this.g; g.activeTexture(g.TEXTURE0); g.bindTexture(g.TEXTURE_2D, this.vao); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, nguon);
    if (!o) { const cap = (r, d) => { const t = this.anh(); g.texStorage2D(g.TEXTURE_2D, 1, g.RG8, r, d); return t; }; o = { y: cap(w, h), m: cap(w >> 1, h >> 1) }; }
    g.useProgram(this.tach.p); g.uniform1i(this.tach.u('a'), 0); g.uniform1f(this.tach.u('nua'), .5 / h); g.uniform4f(this.tach.u('o'), 0, 1, 1, -1); g.disable(g.BLEND); g.bindFramebuffer(g.FRAMEBUFFER, this.fb);
    for (const [t, r, d, mau] of [[o.y, w, h, 0], [o.m, w >> 1, h >> 1, 1]]) { g.framebufferTexture2D(g.FRAMEBUFFER, g.COLOR_ATTACHMENT0, g.TEXTURE_2D, t, 0); g.viewport(0, 0, r, d); g.bindTexture(g.TEXTURE_2D, this.vao); g.uniform1f(this.tach.u('mau'), mau); g.drawArrays(g.TRIANGLE_STRIP, 0, 4); }
    g.bindFramebuffer(g.FRAMEBUFFER, null); return o;
  }
  /* muc: dãy 128 mức nước theo chiều ngang của khung mèo, tính từ 0 (đỉnh) tới 1 (đáy); bỏ trống thì không có nước. */
  ve(a, b, k, gio, muc, o = [0, 0, 1, 1]) {
    const g = this.g, v = this.ve_; g.viewport(0, 0, this.c.width, this.c.height); g.clearColor(0, 0, 0, 0); g.clear(g.COLOR_BUFFER_BIT); g.useProgram(v.p);
    b ||= a; for (const [i, t, n] of [[0, a.y, 'a'], [1, a.m, 'am'], [2, b.y, 'b'], [3, b.m, 'bm'], [4, this.song, 's']]) { g.activeTexture(g.TEXTURE0 + i); g.bindTexture(g.TEXTURE_2D, t); g.uniform1i(v.u(n), i); }
    if (muc) g.texImage2D(g.TEXTURE_2D, 0, g.R32F, 128, 1, 0, g.RED, g.FLOAT, muc);
    g.uniform1f(v.u('k'), a == b ? 0 : k); g.uniform1f(v.u('t'), gio / 1000 % 1000); g.uniform1f(v.u('nuoc'), muc ? 1 : 0); g.uniform1f(v.u('tyLe'), this.c.width / this.c.height); g.uniform4f(v.u('o'), ...o); g.drawArrays(g.TRIANGLE_STRIP, 0, 4);
  }
}
/* Giải mã cả đoạn phim ra khung, gọi moi(khung, thứ tự) theo đúng thứ tự. tin.goi là vị trí và cỡ từng gói trong tệp mp4. */
export async function giaiMa(url, tin, moi) {
  if (!('VideoDecoder' in self)) return phat(url, tin, moi);
  const r = await fetch(url); if (!r.ok) throw Error(url); const ab = await r.arrayBuffer(); let i = 0, loi;
  const d = new VideoDecoder({ output: f => { try { moi(f, i++); } finally { f.close(); } }, error: e => { loi = e; } }), cau = { codec: tin.codec, codedWidth: tin.w, codedHeight: tin.h * 2, description: Uint8Array.from(atob(tin.mo), c => c.charCodeAt(0)) };
  if (!(await VideoDecoder.isConfigSupported(cau)).supported) return phat(url, tin, moi);
  d.configure(cau); let p = 0;
  for (const [n, x] of tin.goi.entries()) { d.decode(new EncodedVideoChunk({ type: tin.khoa.includes(n) ? 'key' : 'delta', timestamp: x[2] * 1000, data: new Uint8Array(ab, x[0], x[1]) })); while (d.decodeQueueSize > 6 && !loi) await new Promise(r => setTimeout(r, 4)); if (loi) throw loi; p++; }
  await d.flush(); d.close(); if (loi) throw loi;
}
/* Máy không giải mã riêng được thì cho phim chạy một lượt và hứng từng khung. */
async function phat(url, tin, moi) {
  const v = Object.assign(document.createElement('video'), { muted: true, playsInline: true, src: url }); await v.play();
  await new Promise(xong => { const nhan = (_, m) => { moi(v, Math.min(tin.goi.length - 1, Math.round(m.mediaTime * tin.nhip))); v.ended || v.requestVideoFrameCallback(nhan); }; v.requestVideoFrameCallback(nhan); v.onended = xong; });
}
