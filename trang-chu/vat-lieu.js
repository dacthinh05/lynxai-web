/* Chất liệu của trang, vẽ bằng mã trên WebGL2, không dùng ảnh: tôn cửa cuốn, lòng tiệm, tường vôi, đá mài.
   Trình duyệt không có WebGL2 thì tao() trả về null và trang dùng màu CSS thay vào. */
window.VatLieu = (() => {
  'use strict';

  const CHUNG = `#version 300 es
precision highp float;
precision highp int;
uniform vec2 uR;          // khổ khung vẽ, tính bằng điểm ảnh thật
uniform float uD;         // số điểm ảnh thật trên một px
out vec4 oMau;
float bam(vec2 p){ vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
vec2 bam2(vec2 p){ return vec2(bam(p), bam(p + 71.7)); }
float nh(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
  return mix(mix(bam(i), bam(i + vec2(1., 0.)), f.x), mix(bam(i + vec2(0., 1.)), bam(i + vec2(1., 1.)), f.x), f.y); }
float may(vec2 p){ float a = .5, s = 0.; for (int i = 0; i < 4; i++) { s += a * nh(p); p = p * 2.03 + 17.3; a *= .5; } return s; }
float duoi(float a, float b, float x){ return 1. - smoothstep(a, b, x); }   // 1 khi x nhỏ hơn a, về 0 khi x lớn hơn b
vec3 lin(vec3 c){ return pow(c, vec3(2.2)); }
vec3 raMan(vec3 c){ c = max(c, 0.); c = c / (1. + max(c - .82, 0.) * .55); return pow(clamp(c, 0., 1.), vec3(1. / 2.2)); }
`;

  /* Lớp sơn của tấm cửa: màu, chữ kẻ tay, bụi, trầy. Chỉ phụ thuộc chỗ nào trên cửa nên vẽ một lần rồi giữ lại. */
  const SON = CHUNG + `
uniform float uH;         // tấm cửa cao bao nhiêu px
uniform float uS;         // một nan cao bao nhiêu px
uniform float uRay;       // thanh đáy dày bao nhiêu px
uniform vec3 uSon;        // màu sơn cửa
uniform vec3 uChu;        // màu mặt chữ
uniform vec3 uBong;       // màu cạnh chữ
uniform float uCu;        // cửa cũ tới đâu
uniform sampler2D uNet;   // đỏ: mặt chữ, lục: cạnh chữ
void main(){
  vec2 p = vec2(gl_FragCoord.x, uR.y - gl_FragCoord.y) / uD;
  float W = uR.x / uD, v = p.y, x = p.x, het = uH - v;
  float q = max((het - uRay) / uS, 0.), si = floor(q), t = fract(q);
  vec2 run = vec2(nh(vec2(x * .09, v * .09)) - .5, nh(vec2(x * .09 + 50., v * .09)) - .5) * 1.1;
  vec2 net = texture(uNet, (p + run) / vec2(W, uH)).rg;
  float sot = may(vec2(x * .055, v * .16 + si * 2.));
  float mon = 1. - smoothstep(.60, .74, sot) * .5 * uCu * (1. - smoothstep(.0, .5, t));
  vec3 son = lin(uSon) * (.9 + .2 * may(vec2(x * .012, v * .02)));
  son = mix(son, lin(uBong), net.g * .94);
  son = mix(son, lin(uChu) * (.96 + .06 * may(vec2(x * .02, v * .05))), net.r * mon);
  float bui = smoothstep(.35, 1., v / uH) * may(vec2(x * .02, v * .012)) * .55 + smoothstep(.5, .9, may(vec2(x * .045, v * .0035))) * .35;
  son = mix(son, lin(vec3(.36, .27, .2)), clamp(bui * .30 * uCu, 0., .4));
  float gi = smoothstep(.66, .8, may(vec2(x * .06, v * .08))) * smoothstep(uH - uRay - uS * 2.2, uH - uRay, v) * uCu;
  son = mix(son, lin(vec3(.45, .2, .08)), gi * .5);
  float tray = smoothstep(.80, .83, nh(vec2(x * .5, v * .5)) * .5 + nh(vec2(x * .06, v * .07)) * .5) * uCu * duoi(.02, .2, t);
  son = mix(son, lin(vec3(.72, .70, .67)), tray * .6);
  if (het < uRay) son = lin(vec3(.77, .775, .78)) * (.9 + .16 * nh(vec2(x * .012, v * 1.9)) + .05 * nh(vec2(x * .3, v * 3.)));
  oMau = vec4(pow(clamp(son, 0., 1.), vec3(1. / 2.2)), clamp(bui, 0., 1.));
}`;

  /* Ánh sáng trên tấm cửa, vẽ lại mỗi khi cửa hay con trỏ nhúc nhích. Nan nghiêng theo uG nên chạm vào là gợn. */
  const CUA = CHUNG + `
uniform float uH;
uniform float uL;         // đã kéo lên bao nhiêu px
uniform float uS;
uniform float uRay;
uniform float uG[64];     // độ nghiêng thêm của từng nan, nan 0 sát thanh đáy
uniform float uLac[64];   // nan xê ngang bao nhiêu px
uniform vec3 uTro;        // con trỏ: x, y, độ sáng
uniform float uDen;       // đèn dưới biển hiệu
uniform float uNgay;      // trời sáng tới đâu
uniform float uTrong;     // đèn trong tiệm hắt ra gầm cửa
uniform float uCu;
uniform sampler2D uAo;    // lớp sơn đã vẽ sẵn
void main(){
  vec2 p = vec2(gl_FragCoord.x, uR.y - gl_FragCoord.y) / uD;
  float W = uR.x / uD, v = p.y + uL, het = uH - v;
  float a = clamp(het * uD, 0., 1.);
  if (a <= 0.) { oMau = vec4(0.); return; }
  bool day = het < uRay;
  float q = max((het - uRay) / uS, 0.), si = floor(q), t = fract(q);
  int k = int(clamp(si, 0., 63.));
  float x = p.x - (day ? 0. : uLac[k]);

  // mặt nan: t = 0 là mép dưới, t = 1 là mép trên; len: tôn ngửa lên bao nhiêu; ho: khe tối
  float len, ho = 1.;
  if (day) {
    float u = het / uRay;
    len = u > .84 ? 1.25 : (u > .52 ? .16 : (u > .46 ? -1.4 : (u > .20 ? .10 : -1.)));
    ho = u < .18 ? .20 : (u > .46 && u < .52 ? .62 : 1.);
  } else {
    float m = (t - .16) / .84;
    len = t < .16 ? mix(-1.4, 1.2, smoothstep(.03, .13, t)) : (m - .45) * 1.02;
    len += (nh(vec2(x * .0105, si * 3.17)) - .5) * .30 + (nh(vec2(x * .047, si * 9.71)) - .5) * .12 + (nh(vec2(x * .0028, v * .006)) - .5) * .20 + uG[k];
    ho = mix(.26, 1., smoothstep(.0, .075, t)) * mix(.80, 1., duoi(.95, 1., t));
  }
  float ng = (nh(vec2(x * .02, si * 5.3 + 40.)) - .5) * .12;
  for (int i = 0; i < 4; i++) {           // vài chỗ móp do đá, do dựng xe
    vec2 h = bam2(vec2(float(i) * 3.7 + .5, 8.1)), c = vec2(h.x * W, uH * (.52 + .4 * h.y));
    vec2 e = (vec2(x, v) - c) / mix(26., 60., h.y); float g = exp(-dot(e, e)) * .75 * uCu;
    len += g * e.y; ng += g * e.x;
  }
  vec3 N = normalize(vec3(ng, len, 1.));
  vec4 ao = texture(uAo, vec2(x / W, 1. - v / uH));
  vec3 son = lin(ao.rgb);

  // trời, ba chao đèn dưới biển, con trỏ, đèn trong tiệm dội từ thềm lên
  vec3 troi = mix(vec3(.30, .34, .44), vec3(.80, .81, .84), uNgay) * (.68 + .32 * N.y);
  vec3 s = son * troi, bongL = vec3(0.), mDen = vec3(1.0, .84, .60);
  if (!day) s += son * smoothstep(.42, .8, dot(son, vec3(.33))) * .17;            // sơn sáng màu tự hắt sáng, chữ không bị xám
  for (int i = 0; i < 3; i++) {
    float xd = W * (W < 560. ? (i == 1 ? .5 : -9.) : (i == 0 ? .17 : (i == 1 ? .5 : .83)));
    vec3 D = vec3(xd - p.x, p.y + 30., 105.); float d = length(D); vec3 L = D / d;
    float non = smoothstep(.30, .92, dot(-L, normalize(vec3(0., -1., -.42))));
    float c = uDen * non * 2.4 / (1. + pow(d / 250., 2.));
    s += son * mDen * c * max(dot(N, L), 0.);
    vec3 Hh = normalize(L + vec3(0., 0., 1.));
    bongL += mDen * c * (pow(max(dot(N, Hh), 0.), 46.) * .34 + pow(max(dot(N, Hh), 0.), 9.) * .045);
  }
  if (uTro.z > 0.) {
    vec3 D = vec3(uTro.x - p.x, p.y - uTro.y, 74.); float d = length(D); vec3 L = D / d;
    float c = uTro.z / (1. + pow(d / 120., 2.));
    s += son * vec3(1., .95, .86) * c * max(dot(N, L), 0.);
    vec3 Hh = normalize(L + vec3(0., 0., 1.));
    bongL += vec3(1., .95, .86) * c * pow(max(dot(N, Hh), 0.), 34.) * .30;
  }
  bongL += vec3(.8, .86, .95) * uNgay * pow(max(dot(N, normalize(vec3(-.18, .52, 1.))), 0.), 30.) * .055;
  if (day) bongL *= 1.8;
  float hat = uTrong * exp(-het / 62.);
  s += son * vec3(1., .66, .26) * hat * (.30 + 1.4 * max(-N.y, 0.));
  s = (s + bongL * (1. - ao.a * .5)) * ho;
  s *= mix(.16, 1., smoothstep(-2., 34., p.y));                      // khuất dưới hộp cửa
  s *= mix(.42, 1., smoothstep(0., 16., min(p.x, W - p.x)));         // khuất trong hai ray
  oMau = vec4(raMan(s) * a, a);
}`;

  /* Lòng tiệm: tường sơn hai màu, gạch bông, bóng đèn tuýp giữa trần. */
  const TIEM = CHUNG + `
uniform float uNen;       // chân tường nằm ở đâu, tính từ trên xuống, 0..1
uniform float uGach;      // viên gạch lớn nhỏ
uniform vec3 uTren;       // sơn tường nửa trên
uniform vec3 uDuoi;       // sơn dầu chân tường
vec3 gach(vec2 g, float mem){
  vec2 u = fract(g) * 2. - 1.; float r = length(u), an = atan(u.y, u.x), e = mem * 2.2 + .012;
  vec3 kem = lin(vec3(.95, .885, .76)), dat = lin(vec3(.76, .33, .20)), lam = lin(vec3(.26, .36, .60)), c = kem;
  float hoa = .56 + .17 * cos(4. * an);
  c = mix(c, dat, duoi(-e, e, r - hoa));
  c = mix(c, kem, duoi(-e, e, r - (.33 + .09 * cos(4. * an))));
  c = mix(c, lam, duoi(-e, e, r - .15));
  float goc = length(abs(u) - 1.);
  c = mix(c, lam, duoi(-e, e, goc - .50));
  c = mix(c, kem, duoi(-e, e, goc - .37));
  c = mix(c, dat, duoi(-e, e, goc - .19));
  float ron = max(abs(u.x), abs(u.y));
  c = mix(c, lin(vec3(.52, .43, .34)), smoothstep(.95 - e, .985, ron) * .7);
  return mix(c, lin(vec3(.80, .62, .46)), .16) * (.88 + .17 * bam(floor(g)));
}
void main(){
  vec2 p = vec2(gl_FragCoord.x, uR.y - gl_FragCoord.y) / uD, R = uR / uD;
  float yb = R.y * uNen; vec3 c;
  float dx = max(abs(p.x - R.x * .5) - R.x * .23, 0.);
  if (p.y < yb) {
    float d = length(vec2(dx, p.y - 26.)), ran = yb * .60, phan = smoothstep(ran - .7, ran + .7, p.y);
    vec3 tr = lin(uTren) * (.94 + .12 * may(p * .011) + .03 * (nh(p * .6) - .5));
    vec3 du = lin(uDuoi) * (.95 + .09 * may(p * vec2(.008, .02) + 9.));
    c = mix(tr, du, phan);
    c = mix(c, lin(vec3(.99, .93, .80)), duoi(2., 3.2, abs(p.y - ran)) * .9);
    float sang = .92 / (1. + pow(d / 360., 1.7)) + .40;
    c *= sang * vec3(1., .97, .90);
    c += vec3(1., .74, .36) * .16 * exp(-d / 150.) * (1. - phan);
    c += phan * vec3(1., .80, .55) * .07 * exp(-pow((p.x - R.x * .5) / (R.x * .3), 2.)) * duoi(ran, yb, p.y);
    float len = smoothstep(yb - 13., yb - 12., p.y);
    c = mix(c, lin(vec3(.40, .15, .10)) * sang, len);
    c *= mix(1., .62, smoothstep(yb - 34., yb - 12., p.y) * (1. - len) * .6);
    c *= mix(.60, 1., smoothstep(0., 120., min(p.x, R.x - p.x)));
  } else {
    float yv = yb - R.y * .34, dy = p.y - yv, f = R.y * 1.1, z = f / dy;
    vec2 g = vec2((p.x - R.x * .5) * z / f + .5 * uGach, z) / uGach;
    float mem = clamp(max(fwidth(g.x), fwidth(g.y)) * .5, 0., .5);
    vec2 bx = dFdx(g) * .25, by = dFdy(g) * .25;
    c = (gach(g - bx - by, mem) + gach(g + bx - by, mem) + gach(g - bx + by, mem) + gach(g + bx + by, mem)) * .25;
    float sau = (p.y - yb) / (R.y - yb);
    c *= mix(.62, 1.02, sau) / (1. + pow(dx / 560., 2.)) * vec3(1., .96, .88);
    c = mix(c, lin(uDuoi) * .8, .46 * pow(1. - sau, 2.2));             // gạch bóng soi chân tường
    c += vec3(1., .86, .62) * .13 * exp(-pow((p.x - R.x * .5) / (R.x * .27), 2.)) * (.35 + .65 * sau);
    c *= mix(.42, 1., smoothstep(0., .18, sau));
  }
  oMau = vec4(raMan(c), 1.);
}`;

  /* Tường vôi, tường sơn mặt tiền. Có thể trổ một dải gạch bông gió. */
  const TUONG = CHUNG + `
uniform vec3 uSon;
uniform float uHat;       // hạt giống, mỗi căn một kiểu loang
uniform float uCu;
uniform float uChan;      // dải chân tường cao bao nhiêu px, 0 là không có
uniform vec3 uSonChan;
uniform vec4 uGio;        // dải gạch bông gió: trái, trên, rộng, cao; rộng bằng 0 là không có
uniform float uVien;      // một viên gạch bông gió bao nhiêu px
float lo(vec2 p){         // âm là lỗ thông gió, dương là mặt gạch
  vec2 u = fract((p - uGio.xy) / uVien) * 2. - 1.;
  float tron = abs(length(abs(u) - vec2(1.)) - .78) - .13, tam = length(u) - .17, vien = .90 - max(abs(u.x), abs(u.y));
  return -min(min(tron, tam), vien);
}
void main(){
  vec2 p = vec2(gl_FragCoord.x, uR.y - gl_FragCoord.y) / uD, R = uR / uD, h = vec2(uHat * 13.7, uHat * 5.1);
  vec3 goc = lin(uSon); float con = R.y - p.y;
  if (uChan > 0.) goc = mix(goc, lin(uSonChan), duoi(uChan - .8, uChan + .8, con + (nh(vec2(p.x * .03, uHat)) - .5) * 2.4));
  float loang = may(p * .0042 + h), hat = nh(p * .9 + h) * .5 + nh(p * 2.1 + h) * .5, bay = nh(vec2(p.x * .018 + p.y * .03, p.y * .05) + h);
  vec3 c = goc * (.80 + .36 * loang) * (.955 + .07 * bay) * (.965 + .07 * hat);
  float vet = smoothstep(.52, .86, may(vec2(p.x * .035, p.y * .0022) + h)) * exp(-p.y / (R.y * .42));
  c = mix(c, goc * vec3(.50, .44, .40), vet * .5 * uCu);
  float bong = smoothstep(.60, .70, may(p * .013 + h * 1.7)) * uCu;
  c = mix(c, mix(goc, vec3(.80, .76, .68), .5), bong * .28);
  float am = smoothstep(.45, .8, may(vec2(p.x * .012, p.y * .02) + h * 2.3)) * exp(-con / 60.);
  c = mix(c, goc * vec3(.48, .44, .36), am * .55 * uCu);
  if (uGio.z > 0. && p.x > uGio.x && p.y > uGio.y && p.x < uGio.x + uGio.z && p.y < uGio.y + uGio.w) {
    float m = 1.4 / uVien, l0 = lo(p), tren = lo(p - vec2(1.6, uVien * .15)), duoi_ = lo(p + vec2(0., 1.6));
    vec3 mat = mix(c, vec3(.93, .87, .76), .5) * (.96 + .10 * duoi(.0, .10, l0) - .16 * duoi(-m, m, duoi_));
    vec3 trong = mix(goc * vec3(.10, .085, .08), goc * vec3(.50, .45, .40), smoothstep(-m, m, tren));   // thành lỗ hứng nắng, đáy lỗ tối
    c = mix(trong, mat, smoothstep(-m, m, l0));
  }
  c *= mix(vec3(1.05, 1.03, .98), vec3(.93, .94, .98), p.x / R.x * .6 + p.y / R.y * .4);
  oMau = vec4(raMan(c), 1.);
}`;

  /* Bậc thềm đá mài: vụn đá nhỏ trong nền xi măng kem, mặt trên hứng sáng, mặt đứng tối hơn. */
  const DA = CHUNG + `
uniform float uMat;       // mặt bậc trên cao bao nhiêu px
uniform float uTrong;     // đèn trong tiệm hắt ra mặt bậc
uniform float uNgay;
uniform vec3 uXi;
vec3 vun(vec2 p, float co, float hat){
  vec2 g = p / co, i = floor(g), f = fract(g); float m1 = 9., m2 = 9.; vec2 ai = vec2(0.);
  for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) {
    vec2 o = vec2(float(x), float(y)), h = bam2(i + o + hat), r = o + .1 + .8 * h - f; float d = dot(r, r);
    if (d < m1) { m2 = m1; m1 = d; ai = i + o; } else if (d < m2) m2 = d;
  }
  return vec3(sqrt(m2) - sqrt(m1), bam(ai + hat * 3.1), bam(ai + hat * 7.7));
}
vec3 mau(float h){ return lin(h < .2 ? vec3(.52, .45, .40) : h < .4 ? vec3(.80, .56, .42) : h < .7 ? vec3(.99, .97, .92) : vec3(.72, .68, .56)); }
void main(){
  vec2 p = vec2(gl_FragCoord.x, uR.y - gl_FragCoord.y) / uD, R = uR / uD;
  bool tren = p.y < uMat; vec2 q = tren ? vec2((p.x - R.x * .5) * (1. - .0011 * (p.y - uMat)) + R.x * .5, uMat + (p.y - uMat) * 2.6) : p;
  vec3 c = lin(uXi) * (.96 + .07 * may(q * .02));
  vec3 a = vun(q, 8., 3.), b = vun(q + 40., 4.6, 9.);
  c = mix(c, mau(b.z), smoothstep(.20, .32, b.x) * step(b.y, .42) * .30);
  c = mix(c, mau(a.z), smoothstep(.20, .30, a.x) * step(a.y, .30) * .40);
  vec3 troi = mix(vec3(.74, .77, .86), vec3(1.), uNgay);
  if (tren) {
    c *= troi * 1.02;
    c += c * vec3(1., .60, .20) * uTrong * .55 * (1. - .5 * p.y / uMat);
  } else {
    float u = p.y - uMat;
    c *= troi * mix(1., .93, u / (R.y - uMat));
    c = mix(c, c * 1.16 + .04, duoi(0., 4.5, u) * .8);
    c *= mix(1., .80, smoothstep(5., 8., u) * exp(-(u - 6.) / 14.));
  }
  oMau = vec4(raMan(c), 1.);
}`;

  const NGUON = { son: SON, cua: CUA, tiem: TIEM, tuong: TUONG, da: DA };
  const DINH = `#version 300 es
in vec2 aP; void main(){ gl_Position = vec4(aP, 0., 1.); }`;
  const mau = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255);

  /* Một thợ sơn giữ một khung WebGL, vẽ được mọi chất liệu ở trên. */
  function tao(canvas) {
    const gl = (canvas || document.createElement('canvas')).getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, stencil: false, powerPreference: 'low-power' });
    if (!gl) return null;
    const bo = {}, dem = gl.createBuffer(), cung = gl.getExtension('KHR_parallel_shader_compile');
    gl.bindBuffer(gl.ARRAY_BUFFER, dem);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const dich = (kieu, ma) => { const s = gl.createShader(kieu); gl.shaderSource(s, ma); gl.compileShader(s); return s; };
    function nap(ten) {
      if (bo[ten]) return bo[ten];
      const pr = gl.createProgram(), s = dich(gl.FRAGMENT_SHADER, NGUON[ten]);
      gl.attachShader(pr, dich(gl.VERTEX_SHADER, DINH)); gl.attachShader(pr, s);
      gl.bindAttribLocation(pr, 0, 'aP'); gl.linkProgram(pr);
      return bo[ten] = { pr, s, vi: {}, xet: false };
    }
    function lay(ten) {
      const b = nap(ten);
      if (!b.xet) {
        b.xet = true;
        if (!gl.getProgramParameter(b.pr, gl.LINK_STATUS) && !gl.isContextLost()) throw new Error(ten + ': ' + (gl.getShaderInfoLog(b.s) || gl.getProgramInfoLog(b.pr)));
      }
      return b;
    }
    /* Nhờ máy biên dịch trước các chất liệu cần dùng, xong hết mới gọi tiếp, trong lúc chờ trang vẫn chạy. */
    const san = tens => new Promise(xong => {
      const ds = tens.map(nap); gl.flush();
      const do_ = () => gl.isContextLost() || !cung || ds.every(b => gl.getProgramParameter(b.pr, cung.COMPLETION_STATUS_KHR)) ? xong() : setTimeout(do_, 24);
      do_();
    });
    const kep = t => { for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v); return t; };
    /* vào: tên chất liệu, rộng, cao, tỉ lệ điểm ảnh, giá trị; dich có thì vẽ vào tờ sơn sẵn thay vì ra canvas */
    function ve(ten, w, h, d, gt, vao) {
      const c = gl.canvas, W = Math.max(1, Math.round(w * d)), H = Math.max(1, Math.round(h * d));
      if (vao) gl.bindFramebuffer(gl.FRAMEBUFFER, vao);
      else { gl.bindFramebuffer(gl.FRAMEBUFFER, null); if (c.width !== W || c.height !== H) { c.width = W; c.height = H; } }
      const b = lay(ten);
      gl.viewport(0, 0, W, H); gl.useProgram(b.pr);
      gl.bindBuffer(gl.ARRAY_BUFFER, dem); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
      const dat = (n, x) => {
        const l = n in b.vi ? b.vi[n] : (b.vi[n] = gl.getUniformLocation(b.pr, x && x.length > 4 ? n + '[0]' : n));
        if (l === null) return;
        if (x instanceof WebGLTexture) { gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, x); gl.uniform1i(l, 0); }
        else if (typeof x === 'number') gl.uniform1f(l, x);
        else if (x.length === 2) gl.uniform2f(l, x[0], x[1]);
        else if (x.length === 3) gl.uniform3f(l, x[0], x[1], x[2]);
        else if (x.length === 4) gl.uniform4f(l, x[0], x[1], x[2], x[3]);
        else gl.uniform1fv(l, x);
      };
      dat('uR', [W, H]); dat('uD', d);
      for (const n in gt) dat(n, gt[n]);
      gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.drawArrays(gl.TRIANGLES, 0, 3);
    }
    /* Nét chữ đưa lên card từ một canvas 2D chỉ có chữ, nên mở bằng file:// vẫn chạy. */
    function net(c2d, cu) {
      const t = cu || gl.createTexture();
      gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, t);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c2d);
      return kep(t);
    }
    /* Sơn sẵn tấm cửa vào một tờ riêng, trả về tờ đó để lúc chạy chỉ tính ánh sáng. */
    function sonSan(w, h, d, gt, cu) {
      const W = Math.max(1, Math.round(w * d)), H = Math.max(1, Math.round(h * d)), o = cu || { t: gl.createTexture(), f: gl.createFramebuffer() };
      gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, o.t);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, W, H, 0, gl.RGBA, gl.UNSIGNED_BYTE, null); kep(o.t);
      gl.bindFramebuffer(gl.FRAMEBUFFER, o.f);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, o.t, 0);
      ve('son', w, h, d, gt, o.f);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      return o;
    }
    return { gl, canvas: gl.canvas, san, ve, net, sonSan };
  }
  return { tao, mau, NGUON, DINH };
})();
