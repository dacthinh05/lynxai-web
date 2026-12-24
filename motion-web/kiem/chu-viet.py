"""python kiem/chu-viet.py [--goc http://127.0.0.1:8472/motion-web/] [--mau hat-dam,...]
Mở từng mẫu, xem font nào đang vẽ chữ Việt, rồi đọc bảng chữ trong chính tệp font đó.
Font thiếu chữ thì trình duyệt mượn font khác cho riêng chữ ấy, dòng chữ nhìn lệch nhau: báo trượt.
Trang tiếng Anh (lang en) được phép không có font chữ Việt.
Font vẽ chữ Việt phải đủ 134 chữ có dấu, kể cả chữ chưa hiện lúc kiểm. Ký hiệu ₫ chỉ xét khi trang có dùng.
Soi được chữ trong trang, trong ô nhập, trong ::before, ::after và chữ vẽ lên canvas 2D. Không soi chữ trong ảnh, phim và khung nhúng.
Trả mã 1 nếu có mẫu trượt. Cần Playwright cho Python, Chrome và fonttools[woff]."""
import argparse, importlib.util, io, os, sys, unicodedata
from fontTools.ttLib import TTFont
from playwright.sync_api import sync_playwright

sys.dont_write_bytecode = True
_s = importlib.util.spec_from_file_location('che_khuat', os.path.join(os.path.dirname(os.path.abspath(__file__)), 'che-khuat.py'))
_k = importlib.util.module_from_spec(_s)
_s.loader.exec_module(_k)
MAU, DO_HOA = _k.MAU, _k.DO_HOA

VIET = set('ăâđêôơư') | {unicodedata.normalize('NFC', a + t) for a in 'aăâeêioôơuưy' for t in '\u0300\u0301\u0303\u0309\u0323'}
VIET |= {c.upper() for c in VIET}
assert len(VIET) == 134

MOC = r'''(() => {
  self.__ve = new Map();
  for (const P of [CanvasRenderingContext2D.prototype, self.OffscreenCanvasRenderingContext2D?.prototype]) if (P) for (const ten of ['fillText', 'strokeText']) {
    const goc = P[ten];
    P[ten] = function (chu, ...a) { __ve.set(this.font, (__ve.get(this.font) || '') + chu); return goc.call(this, chu, ...a); };
  }
})()'''

SOI = r'''() => {
  const chu = {}, mat = [];
  const them = (s, t) => {
    if (!t || !/[^\x00-\x7f]/.test(t)) return;
    if (s.textTransform == 'uppercase') t = t.toUpperCase();
    const k = JSON.stringify([s.fontFamily, s.fontWeight, s.fontStyle]);
    (chu[k] ||= new Set()); for (const c of t.normalize('NFC')) chu[k].add(c);
  };
  const cay = goc => {
    for (const e of goc.querySelectorAll('*')) {
      if (/^(SCRIPT|STYLE|NOSCRIPT|TEMPLATE|TITLE|HEAD|META|LINK)$/.test(e.tagName)) continue;
      const s = getComputedStyle(e);
      for (const n of e.childNodes) if (n.nodeType == 3) them(s, n.data);
      if (e.placeholder) them(s, e.placeholder);
      if (/^(INPUT|TEXTAREA)$/.test(e.tagName)) them(s, e.value);
      for (const g of ['::before', '::after']) { const p = getComputedStyle(e, g); if (p.content != 'none' && p.content != 'normal') them(p, p.content); }
      if (e.shadowRoot) cay(e.shadowRoot);
    }
  };
  cay(document);
  for (const [f, t] of self.__ve || []) { const e = document.createElement('i'); e.style.font = f; document.body.append(e); them(getComputedStyle(e), t); e.remove(); }
  const luat = (ds, goc) => { for (const r of ds) {
    if (r instanceof CSSFontFaceRule) {
      const u = [...r.style.getPropertyValue('src').matchAll(/url\("?([^")]+)"?\)/g)].map(m => new URL(m[1], goc).href);
      if (u.length) mat.push([r.style.getPropertyValue('font-family').replace(/["']/g, ''), r.style.getPropertyValue('font-weight') || '400', r.style.getPropertyValue('font-style') || 'normal', u, r.style.getPropertyValue('unicode-range')]);
    } else if (r.styleSheet) luat(r.styleSheet.cssRules, r.styleSheet.href); else if (r.cssRules) luat(r.cssRules, goc);
  } };
  for (const s of document.styleSheets) { try { luat(s.cssRules, s.href || location.href); } catch (e) { mat.push(['?', '', '', [String(s.href)], '']); } }
  return [Object.entries(chu).map(([k, v]) => [...JSON.parse(k), [...v].join('')]), mat];
}'''


def nang(s):
    so = [float({'normal': 400, 'bold': 700}.get(x, x)) for x in s.split()] or [400.0]
    return so[0], so[-1]


def chon(mat, ho, nam, kieu):
    """Các tệp trình duyệt sẽ dùng: đúng họ, đúng kiểu nghiêng, độ đậm gần nhất. Trang chia font theo unicode-range thì có nhiều tệp."""
    ds = [m for m in mat if m[0].lower() == ho.lower()]
    ds = [m for m in ds if (m[2][:6] != 'normal') == (kieu != 'normal')] or ds
    w = float(nam)
    gan = min(ds, key=lambda m: max(nang(m[1])[0] - w, w - nang(m[1])[1], 0), default=None)
    return [m for m in ds if m[1:3] == gan[1:3]]


def trong(khoang, c):
    """Chữ c có nằm trong unicode-range không. Không khai khoảng là nhận mọi chữ."""
    for k in khoang.upper().replace('U+', '').split(','):
        dau, _, cuoi = k.strip().partition('-')
        if not dau or int(dau.replace('?', '0'), 16) <= ord(c) <= int((cuoi or dau).replace('?', 'F'), 16):
            return True
    return False


def main():
    a = argparse.ArgumentParser()
    a.add_argument('--goc', default='http://127.0.0.1:8472/motion-web/')
    a.add_argument('--mau', default=','.join(MAU))
    a = a.parse_args()
    truot = tong = 0
    bang = {}
    with sync_playwright() as p:
        b = p.chromium.launch(channel='chrome', headless=True, args=DO_HOA)
        for k in a.mau.split(','):
            tong += 1
            g = b.new_page(viewport={'width': 1440, 'height': 900})
            g.add_init_script(MOC)
            loi, dung = {}, set()
            try:
                g.goto(a.goc.rstrip('/') + '/' + MAU[k][0], wait_until='load', timeout=45000)
                g.wait_for_timeout(1500)
                for vi in (0, .5, 1):  # vài trang chỉ dựng chữ khi cuộn tới
                    g.evaluate("v=>scrollTo({top:v*document.documentElement.scrollHeight,behavior:'instant'})", vi)
                    g.wait_for_timeout(400)
                    ds, mat = g.evaluate(SOI)
                    for ho, nam, kieu, chu in ds:
                        co = set(chu)
                        if not co & VIET and '₫' not in co:
                            continue
                        dau = ho.split(',')[0].strip(' "\'')
                        cac_mat = chon(mat, dau, nam, kieu)
                        if not cac_mat:
                            continue  # font hệ thống, trang không mang theo tệp
                        can = (VIET if co & VIET else set()) | (co & {'₫'})
                        ve_duoc, tep = set(), []
                        for m in cac_mat:
                            nhan = {c for c in can if trong(m[4], c)}
                            if not nhan:
                                continue  # tệp chỉ lo ký hiệu, như mũi tên
                            u = m[3][0]
                            if u not in bang:
                                r = g.request.get(u)
                                if not r.ok:
                                    raise RuntimeError('không tải được font ' + u)
                                bang[u] = {chr(c) for c in TTFont(io.BytesIO(r.body())).getBestCmap()}
                            dung.add(u)
                            tep.append(u.split('/motion-web/')[-1])
                            ve_duoc |= nhan & bang[u]
                        thieu = can - ve_duoc
                        if thieu:
                            cu = loi.setdefault((dau, ', '.join(tep)), [set(), set()])
                            cu[0].update(thieu)
                            cu[1].update(thieu & co)
                # trang tiếng Anh không có chữ Việt nào là đúng; lỡ có thì vẫn soi font như mọi trang
                if not dung and not g.evaluate("document.documentElement.lang.startsWith('en')"):
                    loi['không thấy', 'font nào của trang vẽ chữ Việt'] = [set(), set()]
            except Exception as e:
                loi['lỗi khi mở', str(e).split('\n')[0][:120]] = [set(), set()]
            truot += bool(loi)
            print('TRƯỢT' if loi else 'đạt  ', k, '%d tệp font vẽ chữ Việt' % len(dung), flush=True)
            for (ho, tep), (thieu, thay) in loi.items():
                print('       %s %s%s' % (ho, tep, ': thiếu %d chữ, đang hiện trên trang: %s' % (len(thieu), ''.join(sorted(thay)) or 'chưa có') if thieu else ''), flush=True)
            g.close()
        b.close()
    print('%d mẫu, %d trượt' % (tong, truot))
    return 1 if truot or not tong else 0


if __name__ == '__main__':
    sys.exit(main())
