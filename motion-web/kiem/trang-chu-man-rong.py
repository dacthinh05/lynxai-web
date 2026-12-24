"""python -X utf8 motion-web/kiem/trang-chu-man-rong.py [--goc http://127.0.0.1:8791/] [--anh <thư mục>]
Trang chủ ở nhiều bề rộng, báo lỗi khi:
- lề trái, lề phải của một phần chênh nhau quá 2 điểm, hoặc không thẳng với thanh menu (từ 760 điểm trở lên);
- trang tràn ngang, có lỗi trong console;
- năm tiệm của dãy phố không rộng bằng nhau, không lấp trọn bề rộng nội dung, biển cụt chữ, chữ dưới tiệm đè nhau (từ 981 điểm trở lên);
- khung web mẫu hay các biển tên cao hơn một màn;
- kéo cửa cuốn không mở, kéo cửa sắt không đổi web mẫu, bật tiếng phim không ra tiếng;
- số hiệu văn bản, ngày tháng, số kèm đơn vị, tên Lynx AI, nút bấm, biển tiệm bị gãy thành hai dòng;
- phần web mẫu mở lên không phải con mèo Chịu Tắm, kể cả khi giảm chuyển động hay tắt script;
- bật giảm chuyển động mà vẫn có phim tự chạy;
- form email chọn sẵn một mục;
- màn đầu treo một web mẫu hay một phim đã có ở phần bên dưới;
- cửa mở rồi mà ba thẻ, Nhịp, câu nói và thẻ kéo cửa che nhau, hay dây treo không tới đúng thẻ;
- lúc cửa kẹt mà mép cửa không nhích theo Nhịp, đầu Nhịp rời mép cửa, chân trượt khỏi sàn, hay Nhịp che thẻ kéo cửa và câu nói;
- giảm chuyển động mà Nhịp vẫn cử động, hay không còn bị kẹt.
Chỉ cần xem màn đầu thì thêm --man-dau, chạy khoảng hai phút. Thêm --co 390,1440 để chỉ chạy vài cỡ.
Không gửi form. Có --anh thì chụp thêm từng cỡ. Trả mã 1 nếu có lỗi. Cần Playwright cho Python và Chrome."""
import argparse, io, pathlib, sys
from playwright.sync_api import sync_playwright

CO = [(390, 844), (768, 1024), (1024, 768), (1280, 720), (1440, 900), (1536, 730), (1545, 760), (1907, 945), (1920, 945), (2560, 1300), (3200, 1600)]
LE = r'''() => {
  const W = document.documentElement.clientWidth, ra = [];
  for (const q of ['.dau-web .thanh', '.rem', '.them', '.pho .dau', '.day-pho', '.cuoi-pho', '.web .dau', '.san-khau', '.chan-web', '.to-bao', '.khoang', '.van-ban', '.hoi', '.tam-bien', '.ke-duoi', '.bi-thu', '.kenh', '.chan > div']) {
    const e = document.querySelector(q), r = e.getBoundingClientRect(), s = getComputedStyle(e);
    const dem = ['.them', '.pho .dau', '.cuoi-pho', '.web .dau', '.san-khau', '.chan-web', '.ke-duoi'].includes(q);
    ra.push([q, Math.round(r.left + (dem ? parseFloat(s.paddingLeft) : 0)), Math.round(W - r.right + (dem ? parseFloat(s.paddingRight) : 0))]);
  }
  const cao = q => Math.round(document.querySelector(q).getBoundingClientRect().height), chu = q => parseFloat(getComputedStyle(document.querySelector(q)).fontSize);
  return {le: ra, tran: document.documentElement.scrollWidth - W, web: [cao('.o-web'), cao('.ke-hieu'), innerHeight], chu: {than: chu('.them p'), chuNho: chu('.cuoi-pho .chu-nho'), nut: chu('.nut'), menu: chu('.dau-web nav a')}, san: !!document.querySelector('input[name=interest]:checked')};
}'''
PHO = r'''() => {
  const loi = [], n = [...document.querySelectorAll('.nha')], hop = n.map(e => e.getBoundingClientRect()), day = document.querySelector('.rem').getBoundingClientRect();
  const chu = e => { const r = document.createRange(); r.selectNodeContents(e); return r.getBoundingClientRect(); };
  const rong = hop.map(r => r.width);
  if (n.length !== 5) loi.push('đếm được ' + n.length + ' tiệm');
  if (Math.max(...rong) - Math.min(...rong) > 2) loi.push('tiệm rộng không đều: ' + rong.map(Math.round));
  if (Math.abs(hop[0].left - day.left) > 2 || Math.abs(hop[4].right - day.right) > 2) loi.push('dãy tiệm không lấp trọn nội dung: ' + [hop[0].left, hop[4].right, day.left, day.right].map(Math.round));
  hop.forEach((r, i) => { if (i && Math.abs(r.left - hop[i - 1].right) > 2) loi.push('tiệm ' + (i + 1) + ' hở hay đè tiệm trước'); });
  n.forEach((e, i) => {
    const t = e.querySelector('.ten-tiem'), b = t.getBoundingClientRect(), c = chu(t);
    if (c.left < b.left + 4 || c.right > b.right - 4 || c.height > b.height) loi.push('biển "' + t.textContent + '" cụt chữ');
    const k = e.querySelector('.tam-nho h3'); if (k) { const o = e.querySelector('.o-phim').getBoundingClientRect(), x = chu(k); if (x.left < o.left || x.right > o.right) loi.push('chữ trên cửa tiệm cuối tràn ra ngoài'); }
    e.querySelectorAll('.nhan').forEach(x => { if (chu(x).height > 26 * Math.max(1, innerWidth * .00052)) loi.push('nhãn bật tiếng xuống dòng'); });
  });
  const ds = n.flatMap((e, i) => [...e.querySelectorAll('.ke-nha h3, .ke-nha p, .ke-nha .nut')].map(x => [i, x.classList.contains('nut') ? x.getBoundingClientRect() : chu(x), x.textContent.trim().slice(0, 24)]));
  ds.forEach(([i, a, t], j) => {
    if (a.left < hop[i].left || a.right > hop[i].right) loi.push('chữ "' + t + '" tràn khỏi tiệm');
    ds.slice(j + 1).forEach(([, b, u]) => { if (Math.min(a.right, b.right) - Math.max(a.left, b.left) > 1 && Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 1) loi.push('"' + t + '" đè "' + u + '"'); });
  });
  return loi;
}'''
GAY = r'''() => {
  const loi = new Set(), r = document.createRange();
  const dong = () => { const d = []; for (const b of r.getClientRects()) if (b.width > 1 && !d.some(y => Math.abs(y - (b.top + b.bottom) / 2) < b.height * .6)) d.push((b.top + b.bottom) / 2); return d.length; };
  const an = e => e.closest('.an, .wl-hp, [aria-hidden=true], [hidden]') || !e.getClientRects().length;
  let dem = 0;
  document.querySelectorAll('.van-ban li a, .ngay-vb, time, .chu-thich, .nut, .ten-tiem, .hieu, .the-treo b, .nhan-hs, .nhan, .dai, .the-keo b, .tay-cong b, .dau-web nav a, .tem, .khung-bang td, .khung-bang th').forEach(e => {
    if (an(e)) return; dem++;
    const w = document.createTreeWalker(e, 4), y = []; let n;
    while ((n = w.nextNode())) { if (an(n.parentElement) || !n.data.trim()) continue; r.selectNodeContents(n); for (const b of r.getClientRects()) if (b.width > 1 && !y.some(v => Math.abs(v - (b.top + b.bottom) / 2) < b.height * .6)) y.push((b.top + b.bottom) / 2); }
    if (y.length > 1) loi.add(e.textContent.trim().slice(0, 50));
    const c = e.closest('.van-ban li') || e.parentElement; if (e.matches('.van-ban li a, .ngay-vb') && e.getBoundingClientRect().right > c.getBoundingClientRect().right + 1) loi.add('tràn cột: ' + e.textContent.slice(0, 40));
  });
  const mau = /\d+\/\d{4}\/[A-ZĐ][A-ZĐ0-9-]+|\d{1,2}\/\d{1,2}\/\d{4}|Lynx\s(?:AI|Kế\sToán)|\d[\d.,]*%?\s(?:tỷ\sđồng|triệu\sđồng|đồng|tỷ|triệu|giây|phút|KB|MB|GB|mục)(?![\p{L}])/gu;
  const w = document.createTreeWalker(document.body, 4); let n;
  while ((n = w.nextNode())) { if (/^(SCRIPT|STYLE)$/.test(n.parentElement.tagName) || an(n.parentElement)) continue; for (const m of n.data.matchAll(mau)) { dem++; r.setStart(n, m.index); r.setEnd(n, m.index + m[0].length); if (dong() > 1) loi.add(m[0]); } }
  return [dem, [...loi]];
}'''
MEO = "[document.querySelector('#xem').href.includes('/tam-meo/'), document.querySelector('#xem img').src.includes('/tam-meo.webp'), document.querySelector('.ke-hieu li').dataset.ma === 'tam-meo', document.querySelector('.ke-hieu li').classList.contains('mo'), document.querySelector('#ke-1 .nut').getBoundingClientRect().height > 20]"
THE = r'''() => {
  const loi = [], g = getComputedStyle(document.documentElement).getPropertyValue('--d').trim(), the = [...document.querySelectorAll('.the-treo')];
  document.querySelectorAll('body, body *').forEach(e => { if (getComputedStyle(e).getPropertyValue('--d').trim() !== g) loi.push('đặt lại đơn vị --d: ' + e.tagName + '.' + e.className); });
  if (the.length < 6) loi.push('chỉ thấy ' + the.length + ' thẻ treo');
  the.forEach(e => {
    const a = e.getBoundingClientRect(), b = e.querySelector('b').getBoundingClientRect(), n = getComputedStyle(e, '::before'), t = e.textContent;
    if (a.height < 95) loi.push('thẻ treo xẹp: ' + t);
    if (n.clipPath === 'none' || n.backgroundImage === 'none') loi.push('thẻ treo mất nền: ' + t);
    if (b.left < a.left || b.right > a.right) loi.push('chữ tràn khỏi thẻ treo: ' + t);
  });
  return loi;
}'''
TRUNG = r'''() => {
  const ma = s => (s || '').split('/').pop().replace(/\.\w+$/, '').replace(/^(nho|phim)-/, ''), loi = [];
  const lay = q => [...document.querySelectorAll(q)].flatMap(e => [ma(e.getAttribute('src')), ma(e.dataset.src)]).filter(Boolean);
  const tren = new Set(lay('.long img, .long video')), duoi = new Set([...lay('main > section:not(.tiem) img, main > section:not(.tiem) video'), ...[...document.querySelectorAll('.ke-hieu [data-ma], .day-nha [data-ma]')].map(e => e.dataset.ma)]);
  if (tren.size < 2 || duoi.size < 8) loi.push('không đọc đủ tên mẫu: ' + [...tren] + ' | ' + [...duoi]);
  for (const m of tren) if (duoi.has(m)) loi.push('mẫu "' + m + '" hiện ở cả màn đầu lẫn phần dưới');
  return loi;
}'''
# Nhịp đo theo điểm ảnh thật của khung vẽ, không theo hộp, vì hộp rộng hơn người nhiều.
CHE = r'''() => {
  const loi = [], long = document.querySelector('.long').getBoundingClientRect(), hop = {};
  for (const [t, q] of [['thẻ web', '.khung-web'], ['thẻ phim', '.khung-phim'], ['bảng Excel', '.khung-bang'], ['câu nói', '.loi'], ['thẻ kéo cửa', '.the-keo']]) { const e = document.querySelector(q), r = e.getBoundingClientRect(); if (r.width && getComputedStyle(e).opacity > .5) hop[t] = r; }
  const ds = Object.entries(hop);
  if (ds.length < 3) loi.push('chỉ thấy ' + ds.map(x => x[0]));
  ds.forEach(([t, a], i) => {
    if (a.left < long.left - 1 || a.right > long.right + 1 || a.bottom > long.bottom - 6) loi.push(t + ' lòi ra ngoài tiệm');
    ds.slice(i + 1).forEach(([u, b]) => { const x = Math.min(a.right, b.right) - Math.max(a.left, b.left), y = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top); if (x > .5 && y > .5) loi.push(t + ' đè ' + u + ' ' + Math.round(x) + 'x' + Math.round(y)); });
  });
  const cv = document.querySelector('.roi'), r = cv.getBoundingClientRect(), k = cv.width / r.width, d = cv.getContext('2d').getImageData(0, 0, cv.width, cv.height).data; let thay = 0;
  for (let i = 3; i < d.length; i += 40) if (d[i] > 90) thay++;
  if (thay < 200) loi.push('không thấy Nhịp');
  for (const [t, a] of ds) {
    let n = 0; const x0 = Math.max(0, (a.left - r.left) * k | 0), x1 = Math.min(cv.width, (a.right - r.left) * k | 0), y0 = Math.max(0, (a.top - r.top) * k | 0), y1 = Math.min(cv.height, (a.bottom - r.top) * k | 0);
    for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) if (d[(y * cv.width + x) * 4 + 3] > 90) n++;
    if (n > 3) loi.push('Nhịp che ' + t + ' ' + n + ' điểm');
  }
  for (const q of ['.khung-web', '.khung-bang']) { const e = document.querySelector(q), h = e.getBoundingClientRect(); if (h.width && parseFloat(getComputedStyle(e, '::before').height) < h.top - long.top - 1) loi.push('dây treo của ' + q + ' hụt, không lên tới trần'); }
  return loi;
}'''
# Cho Nhịp gồng một lượt rồi đo từng khung hình: mép cửa với khung đang vẽ, gót chân, chỗ bị che.
KET = r'''async () => {
  const loi = new Set(), cv = document.querySelector('.roi'), x = cv.getContext('2d'), c = LYNX.CUA.c, L = [], day = [], ngang = []; let dem = 0;
  LYNX.ROI.gong(); const het = performance.now() + 4300;
  while (performance.now() < het) {
    await new Promise(requestAnimationFrame); const a = LYNX.ROI.xem(); if (c.tt !== 'ket') return ['cửa không còn kẹt'];
    L.push(a.mep); if (a.gk && Math.abs(a.mep / a.gk - 1) > .07) loi.add('đầu Nhịp rời mép cửa');
    if (dem++ % 12) continue;
    const r = cv.getBoundingClientRect(), k = cv.width / r.width, d = x.getImageData(0, 0, cv.width, cv.height).data, W = cv.width, co = (X, Y) => d[(Y * W + X) * 4 + 3] > 245;
    let y = cv.height - 1, n = 0; for (; y > 0; y--) { n = 0; for (let X = 0; X < W; X += 2) if (co(X, y)) n++; if (n > 6) break; } day.push(y / k); for (let X = 0; X < W; X++) { let m = 0; for (let Y = y - 3 * k | 0; Y > y - 9 * k; Y--) if (co(X, Y)) m++; if (m > 3) { ngang.push(X / k); break; } }
    for (const q of ['.the-keo', '.loi.hien']) { const e = document.querySelector(q); if (!e) continue; const b = e.getBoundingClientRect(); let m = 0; for (let Y = Math.max(0, (b.top - r.top) * k | 0); Y < Math.min(cv.height, (b.bottom - r.top) * k); Y++) for (let X = Math.max(0, (b.left - r.left) * k | 0); X < Math.min(W, (b.right - r.left) * k); X++) if (co(X, Y)) m++; if (m > 40 * k) loi.add('Nhịp chạm ' + q); }
  }
  if (Math.max(...L) - Math.min(...L) < .2) loi.add('cửa không nhích theo Nhịp ' + (Math.max(...L) - Math.min(...L)).toFixed(3));
  if (Math.max(...day) - Math.min(...day) > 3) loi.add('chân không đứng yên trên sàn ' + (Math.max(...day) - Math.min(...day)).toFixed(1));
  if (Math.max(...ngang) - Math.min(...ngang) > 2.5) loi.add('chân trượt ngang ' + (Math.max(...ngang) - Math.min(...ngang)).toFixed(1));
  return [...loi];
}'''
SAN = "window.LYNX && LYNX.ROI.xem().k >= 0 && LYNX.CUA.c.tt === 'ket'"
CHAY = "[...document.querySelectorAll('video')].filter(v => !v.paused).length"


def giua(p, q):
    p.evaluate("q => document.querySelector(q).scrollIntoView({block: 'center', behavior: 'instant'})", q); p.wait_for_timeout(900)


def keo(p, q, dx, dy):
    b = p.locator(q).bounding_box(); x, y = b['x'] + b['width'] / 2, b['y'] + b['height'] / 2
    p.mouse.move(x, y); p.mouse.down()
    for i in range(1, 25): p.mouse.move(x + dx * i / 24, y + dy * i / 24); p.wait_for_timeout(16)
    p.mouse.up()


def man_dau(p, sai):
    # Nhịp còn vẫy và cửa còn lắc, nên đo nhiều lần trong ba giây
    ra = set(p.evaluate(TRUNG))
    for _ in range(12): ra |= {x.rsplit(' ', 2)[0] if x.startswith('Nhịp') else x for x in p.evaluate(CHE)}; p.wait_for_timeout(250)
    [sai('màn đầu: ' + x) for x in sorted(ra)]


def dung_yen(b, goc, w, h, sai):
    c = b.new_context(viewport={'width': w, 'height': h}, reduced_motion='reduce'); p = c.new_page(); p.goto(goc, wait_until='load', timeout=60000)
    p.wait_for_function(SAN, timeout=30000); p.wait_for_timeout(900)
    doc = "(() => { const a = LYNX.ROI.xem(); return [a.k, +a.mep.toFixed(3), +a.gk.toFixed(3), document.querySelector('.roi').toDataURL().length]; })()"
    x = p.evaluate(doc); p.wait_for_timeout(1200); y = p.evaluate(doc)
    if x != y: sai(f'giảm chuyển động mà Nhịp vẫn cử động: {x} {y}')
    if not 2.1 < x[1] < 2.5 or abs(x[1] / (x[2] or 9) - 1) > .02: sai(f'giảm chuyển động mà Nhịp không còn kẹt dưới cửa: {x}')
    c.close()


def chup(p, w, h, thu_muc):
    """Ghép từng màn khi cuộn thật, để phim và cửa ở đúng trạng thái khách nhìn thấy."""
    from PIL import Image
    cao = p.evaluate('document.documentElement.scrollHeight'); y, ra = 0, None
    while y < cao:
        y0 = max(0, min(y, cao - h)); p.evaluate("y => scrollTo({top: y, behavior: 'instant'})", y0); p.wait_for_timeout(1700)
        a = Image.open(io.BytesIO(p.screenshot())).convert('RGB'); ty = a.width / w
        if ra is None: ra = Image.new('RGB', (a.width, round(cao * ty)))
        ra.paste(a, (0, round(y0 * ty))); y += h
    ra.save(thu_muc / f'{w}-tron.png')


def main():
    a = argparse.ArgumentParser(); a.add_argument('--goc', default='http://127.0.0.1:8791/'); a.add_argument('--anh', type=pathlib.Path); a.add_argument('--man-dau', action='store_true'); a.add_argument('--co', default=''); a = a.parse_args()
    CO_ = [x for x in CO if not a.co or str(x[0]) in a.co.split(',')]
    if a.anh: a.anh.mkdir(parents=True, exist_ok=True)
    loi = []
    with sync_playwright() as pw:
        b = pw.chromium.launch(channel='chrome', args=['--autoplay-policy=no-user-gesture-required'])
        for w, h in CO_:
            hep = w < 760
            c = b.new_context(viewport={'width': w, 'height': h}, is_mobile=hep, has_touch=hep, device_scale_factor=2 if hep else 1, locale='vi-VN')
            c.route('**/script.google.com/**', lambda r: r.abort())
            p = c.new_page(); sai = lambda x: loi.append(f'{w}: {x}')
            p.on('pageerror', lambda e: sai('lỗi mã: ' + str(e)[:160])); p.on('console', lambda m: m.type == 'error' and sai('console: ' + m.text[:160]))
            p.goto(a.goc, wait_until='load', timeout=60000); p.wait_for_timeout(3200)
            p.wait_for_function(SAN, timeout=30000); [sai('kẹt cửa: ' + x) for x in p.evaluate(KET)]
            if a.anh: p.screenshot(path=a.anh / f'{w}-dau.png')
            keo(p, '.tay', 0, -h * .45); p.wait_for_timeout(2600)
            if p.get_attribute('#mat-tien', 'data-cua') != 'mo': sai('kéo cửa cuốn mà cửa không mở')
            if a.anh: p.screenshot(path=a.anh / f'{w}-mo.png')
            man_dau(p, sai)
            if a.man_dau: c.close(); dung_yen(b, a.goc, w, h, sai); print(w, 'màn đầu xong'); continue
            giua(p, '#o-web'); p.wait_for_timeout(1500)
            m = p.evaluate(MEO + ".concat([...document.querySelectorAll('#xem video')].map(v => !v.paused && v.currentSrc.includes('/tam-meo.mp4')))")
            if not all(m): sai(f'web mẫu mở lên không phải con mèo, hay clip không tự chạy: {m}')
            if a.anh: p.screenshot(path=a.anh / f'{w}-meo.png')
            cu = p.get_attribute('#xem', 'href'); rong = p.locator('#o-web').bounding_box()['width']
            keo(p, '.tay-cong', -rong * .45, 0); p.wait_for_timeout(2600)
            if p.evaluate("document.querySelector('#xem').getAttribute('href')") == cu: sai('kéo cửa sắt mà web mẫu không đổi')
            if a.anh: p.screenshot(path=a.anh / f'{w}-web.png')
            giua(p, '.day-nha .o-phim'); p.wait_for_timeout(1800); p.locator('.tieng').first.click(); p.wait_for_timeout(2600)
            t = p.evaluate("(() => { const v = document.querySelector('.nha video.to'); return v ? [v.paused, v.muted, v.currentTime] : null; })()")
            if not t or t[0] or t[1] or t[2] <= 0: sai(f'bật tiếng phim không chạy: {t}')
            if a.anh: p.screenshot(path=a.anh / f'{w}-tieng.png')
            if w > 980: [sai('dãy phố: ' + x) for x in p.evaluate(PHO)]
            [sai('thẻ treo: ' + x) for x in p.evaluate(THE)]
            dem, gay = p.evaluate(GAY); [sai('gãy dòng: ' + x) for x in gay]
            if dem < 60: sai(f'phép đo gãy dòng chỉ thấy {dem} chỗ')
            p.locator('.tieng').first.click(); k = p.evaluate(LE); le = k['le']
            print(w, '| lề', sorted({(x, y) for _, x, y in le}), '| đã dò gãy dòng', dem, '| web, biển, màn', k['web'], '| chữ', k['chu'])
            if w >= 760:
                for q, x, y in le:
                    if q == '.day-pho' and w <= 980: continue      # màn hẹp thì dãy tiệm vuốt ngang, tràn sát mép
                    if abs(x - y) > 2: sai(f'{q}: lề trái {x}, phải {y}')
                    if abs(x - le[0][1]) > 2: sai(f'{q}: lề trái {x}, menu {le[0][1]}')
                if max(k['web'][0], k['web'][1] if w > 980 else 0) > h: sai(f"khung web mẫu hay biển tên cao hơn một màn: {k['web']}")
            if k['tran'] > 0: sai(f"tràn ngang {k['tran']}")
            if k['san']: sai('form email đang chọn sẵn một mục')
            if a.anh: chup(p, w, h, a.anh)
            c.close()
            c = b.new_context(viewport={'width': w, 'height': h}, reduced_motion='reduce'); p = c.new_page(); p.goto(a.goc, wait_until='load', timeout=60000)
            if not all(p.evaluate(MEO)): sai('giảm chuyển động thì web mẫu không phải con mèo')
            for q in ('#dau-trang', '.day-nha', '#o-web'):
                giua(p, q)
                if p.evaluate(CHAY): sai(f'giảm chuyển động mà {q} vẫn có phim chạy')
            c.close()
            dung_yen(b, a.goc, w, h, sai)
            c = b.new_context(viewport={'width': w, 'height': h}, java_script_enabled=False); p = c.new_page(); p.goto(a.goc, wait_until='load', timeout=60000)
            if 'tam-meo' not in (p.get_attribute('#xem', 'href') or '') or 'tam-meo' not in (p.get_attribute('#xem img', 'src') or '') or p.locator('.ke-hieu li').first.get_attribute('data-ma') != 'tam-meo': sai('tắt script thì web mẫu không phải con mèo')
            if a.anh and w in (390, 1440): p.locator('#o-web').scroll_into_view_if_needed(); p.wait_for_timeout(800); p.screenshot(path=a.anh / f'{w}-tat-script.png')
            c.close()
        b.close()
    print('\n'.join('LỖI ' + x for x in loi) or 'Đạt: ' + ', '.join(str(w) for w, _ in CO_)); sys.exit(1 if loi else 0)


if __name__ == '__main__':
    main()
