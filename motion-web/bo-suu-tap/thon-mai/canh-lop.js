// Cảnh dựng từ ảnh chụp: một tấm ảnh thật tách thành nhiều lớp, mỗi lớp nằm đúng chỗ của nó trong không gian.
// Trả về bộ hàm: scene, datMon, datToi, datVien, truocKhiVe, huy.
import * as THREE from 'three';

const VS = `varying vec3 vP; void main(){ vP = position; gl_Position = projectionMatrix*modelViewMatrix*vec4(position.x,-position.y,-position.z,1.); }`;
// Mỗi điểm trên lớp tự tìm lại đúng điểm ảnh đã chụp ra nó.
const FS = `precision highp float; varying vec3 vP;
uniform mat3 uR; uniform vec3 uT; uniform float uF,uToi,uAn,uSang,uMo; uniform vec2 uC; uniform vec4 uK,uVien; uniform sampler2D uH;
void main(){ vec3 q = uR*(vP-uT); vec2 px = q.xy/q.z*uF+uC; vec2 uv = (px-uK.xy)/(uK.zw-uK.xy);
 if(uv.x<0.||uv.x>1.||uv.y<0.||uv.y>1.) discard;
 vec4 c = texture2D(uH, vec2(uv.x,1.-uv.y), uToi*uMo);
 vec3 m = c.rgb/max(c.a,.001); m = mix(m, m*m*(3.-2.*m), .26); m = mix(vec3(dot(m,vec3(.3,.59,.11))), m, .9); m *= vec3(1.025,1.,.965); c.rgb = min(m,vec3(1.))*c.a; // chỉnh tương phản và ánh ấm nhẹ, cả tiệm như nhau
 c.rgb *= mix(1.,.24,uToi); c.rgb = min(c.rgb*(1.+uSang*.42)+c.a*uSang*.05, vec3(c.a));
 vec2 e = 2.*uC-px; float v = 1.; // mép ảnh dọc tan vào nền tối khi xem trên màn hình ngang
 if(uVien.x>0.) v *= smoothstep(0.,uVien.x,px.x); if(uVien.y>0.) v *= smoothstep(0.,uVien.y,px.y); if(uVien.z>0.) v *= smoothstep(0.,uVien.z,e.x); if(uVien.w>0.) v *= smoothstep(0.,uVien.w,e.y);
 c *= v; gl_FragColor = c*uAn; }`;

let nap = Promise.resolve();
export async function moCanh(renderer, duong) {
  const canh = await fetch(duong + 'canh.json').then((r) => r.json());
  const scene = new THREE.Scene(), hinh = {};
  const chung = {
    uR: { value: new THREE.Matrix3().fromArray(canh.R).transpose() }, // canh.R ghi theo hàng
    uT: { value: new THREE.Vector3(...canh.T) }, uF: { value: canh.f }, uC: { value: new THREE.Vector2(canh.anh[0] / 2, canh.anh[1] / 2) },
    uToi: { value: 0 }, uVien: { value: new THREE.Vector4() },
  };
  // giải nén ảnh ở luồng phụ, rồi nạp lên card từng tấm một, mỗi tấm một khung hình: tải ngầm góc kế mà tay vẫn chạm được
  const nghi = () => new Promise((r) => { const h = setTimeout(r, 60); requestAnimationFrame(() => { clearTimeout(h); r(); }); });
  const layHinh = (n) => (hinh[n] ??= fetch(duong + n).then((r) => { if (!r.ok) throw new Error(n); return r.blob(); })
    .then((b) => createImageBitmap(b, { imageOrientation: 'flipY', premultiplyAlpha: 'premultiply', colorSpaceConversion: 'none' })).then((b) => {
      const t = new THREE.Texture(b); t.flipY = false; t.premultiplyAlpha = false; t.colorSpace = THREE.NoColorSpace; t.generateMipmaps = true; t.needsUpdate = true;
      t.minFilter = THREE.LinearMipmapLinearFilter; t.anisotropy = renderer ? Math.min(8, renderer.capabilities.getMaxAnisotropy()) : 1;
      return (nap = nap.then(nghi).then(() => { renderer?.initTexture(t); return t; }));
    }));
  const lop = new Map();
  await Promise.all(canh.lop.map(async (l) => {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(l.dinh), 3)); g.setIndex(l.mat);
    const m = new THREE.ShaderMaterial({
      vertexShader: VS, fragmentShader: FS, transparent: true, premultipliedAlpha: true, depthTest: false, depthWrite: false, side: THREE.DoubleSide,
      uniforms: { ...chung, uK: { value: new THREE.Vector4(...l.khung) }, uH: { value: await layHinh(l.hinh) }, uAn: { value: 1 }, uSang: { value: 0 }, uMo: { value: 3.2 } },
    });
    const o = new THREE.Mesh(g, m); o.renderOrder = l.thuTu; o.frustumCulled = false; scene.add(o); lop.set(l.id, { ...l, o, m });
  }));
  const bong = [...lop.values()].filter((l) => l.bong);
  return {
    scene,
    /** an: 1 là món nằm trên kệ, 0 là đã nhấc đi; sang: đang rê chuột vào. */
    datMon(id, an, sang) {
      const l = lop.get(id); if (!l) return; l.an = an; l.m.uniforms.uAn.value = an; l.m.uniforms.uSang.value = sang; l.o.visible = an > 0.004;
      l.o.position.set(0, (1 - an) * 0.035 + sang * 0.006, sang * 0.02);
    },
    datToi(v) { chung.uToi.value = v; },
    datVien(ngang) { chung.uVien.value.set(...((ngang ? canh.vien : canh.vienHep) || [0, 0, 0, 0])); },
    truocKhiVe() { for (const b of bong) b.m.uniforms.uAn.value = Math.max(...(b.cua ??= [...lop.values()].filter((k) => k.goc === b.bong)).map((k) => k.an ?? 1)); },
    huy() { for (const l of lop.values()) { l.o.geometry.dispose(); l.m.dispose(); } Object.values(hinh).forEach((p) => p.then((t) => { t.dispose(); t.image?.close?.(); })); },
  };
}
