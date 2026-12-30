/* Con rối ảnh: trải một tấm ảnh thật lên lưới tam giác, kéo nút lưới tới đâu ảnh uốn tới đó.
   Ảnh giữ nguyên từng điểm chụp, chỉ đổi chỗ đứng, nên con vật cử động mà không thành tranh vẽ. */
const DINH = `#version 300 es
in vec2 p; in vec3 q; out vec2 u; out float l; uniform vec3 dat; uniform vec2 kho;
void main(){ u = p; l = q.z; vec2 v = dat.xy + q.xy * dat.z; gl_Position = vec4(v.x / kho.x * 2. - 1., 1. - v.y / kho.y * 2., 0, 1); }`;
const MAU = `#version 300 es
precision highp float; in vec2 u; in float l; out vec4 c; uniform sampler2D a; uniform vec4 bong;
void main(){ if (bong.a > 0.) { float k = log2(float(textureSize(a, 0).x) / 1280.), m = (textureLod(a, u, k + 5.2).a * .6 + textureLod(a, u, k + 3.8).a * .4) * bong.a; c = vec4(bong.rgb * m, m); return; }
  c = texture(a, u, -.75); c.rgb = min(c.rgb * (1. + l), vec3(c.a)); }`;
export class ConRoi {
  /* rong, cao: cỡ ảnh. cot, hang: số ô lưới. nguoc: vẽ hàng dưới trước để phần trên đè lên phần dưới. */
  constructor(canvas, { rong, cao, cot = 60, hang = 40, nguoc = false, mau = MAU }) {
    const g = this.g = canvas.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, stencil: false }); if (!g) throw Error('Máy không có WebGL2');
    Object.assign(this, { c: canvas, rong, cao, cot, hang }); const p = this.p = g.createProgram();
    for (const [k, s] of [[g.VERTEX_SHADER, DINH], [g.FRAGMENT_SHADER, mau]]) { const o = g.createShader(k); g.shaderSource(o, s); g.compileShader(o); g.attachShader(p, o); }
    g.bindAttribLocation(p, 0, 'p'); g.bindAttribLocation(p, 1, 'q'); g.linkProgram(p); this.cho = {};
    const n = (cot + 1) * (hang + 1), uv = new Float32Array(n * 2), i = []; this.goc = new Float32Array(n * 2); this.q = new Float32Array(n * 3);
    for (let y = 0, k = 0; y <= hang; y++) for (let x = 0; x <= cot; x++, k++) { uv[k * 2] = x / cot; uv[k * 2 + 1] = y / hang; this.goc[k * 2] = x / cot * rong; this.goc[k * 2 + 1] = y / hang * cao; }
    for (let b = 0; b < hang; b++) { const y = nguoc ? hang - 1 - b : b; for (let x = 0; x < cot; x++) { const a = y * (cot + 1) + x, d = a + cot + 1; i.push(a, a + 1, d, a + 1, d + 1, d); } }
    this.so = i.length; g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, uv, g.STATIC_DRAW); g.enableVertexAttribArray(0); g.vertexAttribPointer(0, 2, g.FLOAT, false, 0, 0);
    this.dem = g.createBuffer(); g.bindBuffer(g.ARRAY_BUFFER, this.dem); g.bufferData(g.ARRAY_BUFFER, this.q.byteLength, g.DYNAMIC_DRAW); g.enableVertexAttribArray(1); g.vertexAttribPointer(1, 3, g.FLOAT, false, 0, 0);
    g.bindBuffer(g.ELEMENT_ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ELEMENT_ARRAY_BUFFER, new Uint16Array(i), g.STATIC_DRAW); g.enable(g.BLEND); g.blendFunc(g.ONE, g.ONE_MINUS_SRC_ALPHA);
  }
  /* Phải chờ hàm này rồi mới nạp ảnh và vẽ. Máy dịch mã đồ họa ở luồng riêng; hỏi kết quả sớm thì cả trang đứng lại chờ, có máy gần nửa giây. */
  async san() {
    const { g, p } = this, dich = g.getExtension('KHR_parallel_shader_compile'); if (dich) while (!g.isContextLost() && !g.getProgramParameter(p, dich.COMPLETION_STATUS_KHR)) await new Promise(x => setTimeout(x, 12));
    if (g.isContextLost()) return; if (!g.getProgramParameter(p, g.LINK_STATUS)) throw Error([g.getProgramInfoLog(p), ...g.getAttachedShaders(p).map(o => g.getShaderInfoLog(o))].filter(Boolean).join('\n')); g.useProgram(p);
  }
  u(ten) { return this.cho[ten] ??= this.g.getUniformLocation(this.p, ten); }
  /* Nạp ảnh vào ô số "o". Mỗi ô nạp một lần. tho: giữ nguyên số trong tệp, dùng cho bản đồ dữ liệu. */
  nap(ten, nguon, o = 0, tho = false) {
    const g = this.g; this.anh ??= {}; g.activeTexture(g.TEXTURE0 + o); g.bindTexture(g.TEXTURE_2D, this.anh[ten] ??= g.createTexture());
    g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL, !tho); g.pixelStorei(g.UNPACK_COLORSPACE_CONVERSION_WEBGL, tho ? g.NONE : g.BROWSER_DEFAULT_WEBGL); 
    /* Kho ảnh cấp một lần đúng cỡ rồi chép từng dải mỏng, khỏi phải mở thêm một bộ đệm to bằng cả tấm ảnh. */
    const w = nguon.naturalWidth || nguon.width, h = nguon.naturalHeight || nguon.height; g.texStorage2D(g.TEXTURE_2D, tho ? 1 : Math.floor(Math.log2(Math.max(w, h))) + 1, g.RGBA8, w, h);
    for (let y = 0, d = Math.max(16, Math.floor(1e6 / w / 4)); y < h; y += d) { g.pixelStorei(g.UNPACK_SKIP_ROWS, y); g.texSubImage2D(g.TEXTURE_2D, 0, 0, y, w, Math.min(d, h - y), g.RGBA, g.UNSIGNED_BYTE, nguon); } g.pixelStorei(g.UNPACK_SKIP_ROWS, 0);
    if (!tho) g.generateMipmap(g.TEXTURE_2D);
    for (const [a, b] of [[g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE], [g.TEXTURE_MIN_FILTER, tho ? g.LINEAR : g.LINEAR_MIPMAP_LINEAR], [g.TEXTURE_MAG_FILTER, g.LINEAR]]) g.texParameteri(g.TEXTURE_2D, a, b); g.uniform1i(this.u(ten), o);
  }
  /* Trả hết bộ nhớ đồ họa. Khung vẽ này không dùng lại được, lần sau dựng khung mới. */
  huy() { const { g } = this; for (const t of Object.values(this.anh || {})) g.deleteTexture(t); g.getExtension('WEBGL_lose_context')?.loseContext(); this.c.width = this.c.height = 0; }
  khoAnh(rong, cao) { if (this.rong == rong && this.cao == cao) return; const { goc } = this; for (let i = 0; i < goc.length; i += 2) { goc[i] *= rong / this.rong; goc[i + 1] *= cao / this.cao; } this.rong = rong; this.cao = cao; }
  kho(w, h, q) { this.w = w; this.h = h; const a = Math.round(w * q), b = Math.round(h * q); if (this.c.width != a || this.c.height != b) { this.c.width = a; this.c.height = b; } }
  /* uon(x, y, ra): nhận điểm trên ảnh, ghi chỗ mới vào ra[0], ra[1], độ sáng thêm vào ra[2]. dat: góc trái trên và tỷ lệ của ảnh trong khung vẽ. bong: độ lệch và màu của bóng đổ. */
  ve(uon, dat, them, bong) {
    const g = this.g, { goc, q } = this, r = [0, 0, 0]; for (let i = 0, k = 0, n = goc.length; i < n; i += 2, k += 3) { r[2] = 0; uon(goc[i], goc[i + 1], r); q[k] = r[0]; q[k + 1] = r[1]; q[k + 2] = r[2]; }
    g.viewport(0, 0, this.c.width, this.c.height); g.clearColor(0, 0, 0, 0); g.clear(g.COLOR_BUFFER_BIT); g.bindBuffer(g.ARRAY_BUFFER, this.dem); g.bufferSubData(g.ARRAY_BUFFER, 0, q); g.uniform3f(this.u('dat'), ...dat); g.uniform2f(this.u('kho'), this.w, this.h); them?.(g, this);
    if (bong) { g.uniform3f(this.u('dat'), dat[0] + bong[0], dat[1] + bong[1], dat[2]); g.uniform4f(this.u('bong'), ...bong[2]); g.drawElements(g.TRIANGLES, this.so, g.UNSIGNED_SHORT, 0); g.uniform3f(this.u('dat'), ...dat); g.uniform4f(this.u('bong'), 0, 0, 0, 0); }
    g.drawElements(g.TRIANGLES, this.so, g.UNSIGNED_SHORT, 0);
  }
}
/* Lò xo: tới đích có đà, quá đà rồi lắc về. */
export class LoXo { constructor(x = 0, cung = 120, ham = 12) { Object.assign(this, { x, v: 0, dich: x, cung, ham }); } di(dt) { for (let i = 0; i < 4; i++) { const d = dt / 4; this.v += ((this.dich - this.x) * this.cung - this.v * this.ham) * d; this.x += this.v * d; } return this.x; } dat(x) { this.x = this.dich = x; this.v = 0; } }
export const kep = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), em = (a, b, x) => { const t = kep((x - a) / (b - a)); return t * t * (3 - 2 * t); };
export const tai = src => new Promise((ok, hong) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => hong(Error(src)); i.src = src; });
