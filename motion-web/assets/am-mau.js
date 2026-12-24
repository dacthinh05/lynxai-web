/* Tiếng cho một trang mẫu: mặc định im, chỉ tạo AudioContext và tải tệp sau khi khách bấm nút.
   batTieng({ nut, tep, to, luc }) nối nút bật tắt với các tệp tiếng.
     nut   nút trong trang (một nút hoặc danh sách nút cùng việc), chữ lấy từ data-bat và data-tat
     tep   { tên: địa chỉ tệp }
     to    mức chung của trang, 0 tới 1
     luc   gọi 20 lần mỗi giây khi đang nghe, để tiếng bám theo trang
   Trả về { dang, lap, phat }: đang nghe hay không, mở vòng lặp, phát một tiếng ngắn.
   Bật ở đây thì nhạc nền chung của Lynx (lynx-audio.js) tự tắt, để không có hai bản nhạc cùng lúc. */
export function batTieng({ nut, tep, to = 1, luc }) {
  const May = window.AudioContext || window.webkitAudioContext, DEM = .15;   // phần chép vòng ở hai đầu tệp lặp
  let ctx = null, chung = null, kho = null, bat = false, san = false, nhip = 0, ngu = 0;
  const vong = {}, ds = [nut].flat();
  const chu = t => ds.forEach(b => { b.querySelector('span').textContent = t || b.dataset[bat ? 'tat' : 'bat']; b.setAttribute('aria-pressed', String(bat)); b.setAttribute('aria-busy', String(bat && !san)); });
  const tatNhacNen = () => { for (const w of new Set([window, parent])) try { w.document.querySelector('.lynx-sound-button:is([aria-pressed=true],[aria-busy=true])')?.click(); } catch {} };
  if (!May) { ds.forEach(b => { b.hidden = true; }); return { dang: () => false, lap: () => null, phat() {} }; }

  const tai = async () => Object.fromEntries(await Promise.all(Object.entries(tep).map(async ([k, url]) => { const r = await fetch(url); if (!r.ok) throw Error(url + ' ' + r.status); return [k, await ctx.decodeAudioData(await r.arrayBuffer())]; })));
  const muc = (v, tau) => chung.gain.setTargetAtTime(v, ctx.currentTime, tau);
  function chay() {
    clearTimeout(ngu); clearInterval(nhip);
    if (bat && san && !document.hidden) { ctx.resume().then(() => { if (bat && !document.hidden) muc(to, .12); }); luc?.(true); nhip = setInterval(luc, 50); }
    else if (ctx) { muc(0, .04); ngu = setTimeout(() => ctx.suspend(), 260); }   // hạ êm rồi cho máy tiếng ngủ hẳn
  }
  async function doi() {
    bat = !bat; if (!bat) { chu(); return chay(); }
    tatNhacNen();
    try {
      if (!ctx) { ctx = new May({ latencyHint: 'interactive' }); chung = ctx.createGain(); chung.gain.value = 0; chung.connect(ctx.destination); }
      clearTimeout(ngu); const thuc = ctx.resume(); if (!san) chu('Đang mở tiếng…'); await Promise.all([thuc, kho ??= tai()]); kho = await kho; san = true; chu(); chay();
    } catch (e) { console.info('Không mở được tiếng:', e.message); bat = false; kho = null; chu(); chay(); chu('Chưa mở được tiếng, bấm lại'); }
  }
  ds.forEach(b => b.addEventListener('click', doi));
  document.addEventListener('visibilitychange', () => { if (san) chay(); });
  addEventListener('pagehide', () => { if (ctx) { clearInterval(nhip); ctx.suspend(); } });
  addEventListener('pageshow', e => { if (e.persisted && san) chay(); });
  chu();
  return {
    dang: () => bat && san && !document.hidden,
    /* Vòng lặp dài đúng `dai` giây, mở một lần rồi chạy mãi; trang chỉ chỉnh to nhỏ và nhanh chậm.
       loc: danh sách [loại, tần số, Q] của các bộ lọc nối tiếp, chỉnh lại qua .loc[i] */
    lap(k, dai, loc = []) { return vong[k] ??= (() => { const s = ctx.createBufferSource(), g = ctx.createGain(); s.buffer = kho[k]; s.loop = true; s.loopStart = DEM; s.loopEnd = DEM + dai; g.gain.value = 0; const L = loc.map(([type, tan, Q = .7]) => { const f = ctx.createBiquadFilter(); f.type = type; f.frequency.value = tan; f.Q.value = Q; return f; }); [...L, g].reduce((a, b) => a.connect(b), s).connect(chung); s.start(0, DEM); return { loc: L, dat(p, v, tau) { p.setTargetAtTime(v, ctx.currentTime, tau); }, den(v, nhanh, tau) { g.gain.setTargetAtTime(v, ctx.currentTime, tau); s.playbackRate.setTargetAtTime(nhanh, ctx.currentTime, tau); } }; })(); },
    phat(k, tu, dai, v) { if (!bat || !san || document.hidden) return; const s = ctx.createBufferSource(), g = ctx.createGain(); s.buffer = kho[k]; g.gain.value = v; s.connect(g).connect(chung); s.onended = () => g.disconnect(); s.start(0, tu, dai); }
  };
}

/* Đã cuộn tới đâu trong một phần có khung dính: 0 ở đầu, 1 ở cuối. Tiếng bám vào quãng cuộn này nên không phụ thuộc
   phim có bao nhiêu khung hay vẽ bằng gì. Vị trí chỉ đo lại khi trang đổi cỡ, lúc cuộn không bắt trình duyệt tính lại bố cục. */
export function quangCuon(phan) {
  let dau = 0, dai = 1;
  const doLai = () => { dau = phan.getBoundingClientRect().top + scrollY; dai = Math.max(1, phan.offsetHeight - innerHeight); };
  const theo = new ResizeObserver(doLai); theo.observe(phan); theo.observe(document.body); addEventListener('resize', doLai); doLai();
  return () => Math.min(1, Math.max(0, (scrollY - dau) / dai));
}
