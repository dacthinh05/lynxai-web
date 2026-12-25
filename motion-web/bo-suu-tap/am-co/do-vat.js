/* Đồ gỗ của các cảnh: vẽ một lần ra khung riêng, có thớ gỗ, cạnh sáng và mặt khuất. Nắng luôn từ trên bên trái. */
import { kep, PI } from './len.js';
const to = (w, h) => Object.assign(document.createElement('canvas'), { width: Math.max(1, Math.ceil(w)), height: Math.max(1, Math.ceil(h)) });
const hat = n => () => { n |= 0; n = n + 0x6D2B79F5 | 0; let t = Math.imul(n ^ n >>> 15, 1 | n); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
export const MAU_GO = { sang: ['#e8b983', '#c98d55', '#8a5128'], sam: ['#b98558', '#94613a', '#5b371f'], lanh: ['#9a86b4', '#6e5a92', '#382a5e'] };
/* Tấm gỗ. doc: thớ chạy dọc theo chiều cao. tron: khúc gỗ tròn */
export function tamGo(D, w, h, { mau = 'sang', doc = false, tron = false, giong = 7, bo = 0 } = {}) {
  const a = to(w * D, h * D), c = a.getContext('2d'), M = MAU_GO[mau], ng = hat(giong), dai = doc ? h : w, day = doc ? w : h; c.scale(D, D); if (bo) { c.beginPath(); c.roundRect(0, 0, w, h, bo); c.clip(); }
  let g = doc ? c.createLinearGradient(0, 0, w, 0) : c.createLinearGradient(0, 0, 0, h); if (tron) { g.addColorStop(0, M[1]); g.addColorStop(.28, M[0]); g.addColorStop(.62, M[1]); g.addColorStop(1, M[2]); } else { g.addColorStop(0, M[0]); g.addColorStop(.5, M[1]); g.addColorStop(1, M[1]); } c.fillStyle = g; c.fillRect(0, 0, w, h);
  c.save(); if (doc) { c.translate(w, 0); c.rotate(PI / 2); }
  const mat = Array.from({ length: Math.max(1, Math.round(dai / 260)) }, () => [ng() * dai, ng() * day, 5 + ng() * 5]), n = Math.min(70, Math.max(6, Math.round(day / 3.2)));
  for (let i = 0; i < n; i++) { const y = day * (i + .5) / n, p = ng() * 6; c.strokeStyle = ng() < .72 ? `rgba(66,30,14,${.06 + ng() * .20})` : `rgba(255,232,200,${.05 + ng() * .14})`; c.lineWidth = .5 + ng() * 1.4; c.beginPath(); for (let x = -10; x <= dai + 16; x += 16) { let Y = y + Math.sin(x * .011 + p) * 1.6 + Math.sin(x * .031 + p * 2) * .7; for (const [mx, my, r] of mat) { const d = (x - mx) / (r * 3.4), e = Y - my; Y += (e < 0 ? -1 : 1) * r * Math.exp(-d * d) * Math.exp(-Math.abs(e) / (r * 1.6)); } c.lineTo(x, Y); } c.stroke(); }
  for (const [x, y, r] of mat) { const q = c.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, 'rgba(50,20,10,.75)'); q.addColorStop(.6, 'rgba(80,36,18,.45)'); q.addColorStop(1, 'rgba(80,36,18,0)'); c.fillStyle = q; c.beginPath(); c.ellipse(x, y, r * 1.5, r * .8, 0, 0, 7); c.fill(); } c.restore();
  if (tron) { c.globalCompositeOperation = 'source-atop'; g = doc ? c.createLinearGradient(0, 0, w, 0) : c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, 'rgba(40,16,30,.25)'); g.addColorStop(.25, 'rgba(255,240,214,.22)'); g.addColorStop(.55, 'rgba(40,16,30,0)'); g.addColorStop(1, 'rgba(40,16,30,.52)'); c.fillStyle = g; c.fillRect(0, 0, w, h); }
  return a;
}
export const dan_ = (c, a, D, x, y) => c.drawImage(a, x, y, a.width / D, a.height / D);
/* bóng mềm trên sàn */
export function bongSan(c, x, y, rx, ry, a = .5, mau = '40,20,40') { c.save(); c.translate(x, y); c.scale(1, ry / rx); const g = c.createRadialGradient(0, 0, rx * .05, 0, 0, rx); g.addColorStop(0, `rgba(${mau},${a})`); g.addColorStop(.45, `rgba(${mau},${a * .62})`); g.addColorStop(.75, `rgba(${mau},${a * .18})`); g.addColorStop(1, `rgba(${mau},0)`); c.fillStyle = g; c.fillRect(-rx, -rx, rx * 2, rx * 2); c.restore(); }
/* Cọc gỗ tròn cắm xuống sàn, có mặt cắt ở đầu */
export function cocGo(D, r, h, mau = 'sang', giong = 3) {
  const e = r * .36, a = to(r * 2 * D, (h + e * 2) * D), c = a.getContext('2d'), t = tamGo(D, r * 2, h + e, { mau, doc: true, tron: true, giong }), M = MAU_GO[mau]; c.scale(D, D); c.save(); c.beginPath(); c.moveTo(0, e); c.lineTo(0, h); c.ellipse(r, h, r, e, 0, PI, 0, true); c.lineTo(r * 2, e); c.closePath(); c.clip(); dan_(c, t, D, 0, e * .6); c.restore();
  c.fillStyle = M[0]; c.beginPath(); c.ellipse(r, e, r, e, 0, 0, 7); c.fill(); for (let i = 1; i < 6; i++) { c.strokeStyle = `rgba(90,44,20,${.18 + i % 2 * .16})`; c.lineWidth = 1; c.beginPath(); c.ellipse(r + i * .3, e, r * i / 6.2, e * i / 6.2, 0, 0, 7); c.stroke(); } c.strokeStyle = 'rgba(255,240,214,.5)'; c.lineWidth = 1.2; c.beginPath(); c.ellipse(r, e, r - .8, e - .8, 0, PI * .75, PI * 1.6); c.stroke(); t.width = 0; return a;
}
