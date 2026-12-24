"""python kiem/che-khuat.py [--goc http://127.0.0.1:8472/motion-web/] [--co 390x664,...] [--mau ca-kip,...]
Mở từng mẫu ở nhiều cỡ màn hình, xem tiêu đề và nút chính có bị phần tử khác che không,
trang có rộng hơn màn hình không, rồi cuộn từ đầu đến cuối xem chữ và ô nhập có trôi xuống
dưới phần tử dính (sticky, fixed) không. Thanh dính sát mép, rộng hết màn, nền đặc thì được phép
che; lớp dính kín màn là cảnh chuyển nên chỉ in ra để người xem. Cỡ dưới 800px chạy ở chế độ điện thoại: chỉ chế độ này
mới lộ lỗi trang bị nới rộng làm mép phải bị cắt.
Trả mã 1 nếu có mẫu trượt. Cần Playwright cho Python và Chrome."""
import argparse, sys
from playwright.sync_api import sync_playwright

B = 'bo-suu-tap/'
CO = '390x664,390x844,1366x650,1440x900'
# máy chạy tự động trên Linux không có card đồ họa nên vẽ WebGL bằng CPU
DO_HOA = ['--ignore-gpu-blocklist'] + (['--use-angle=d3d11'] if sys.platform == 'win32' else ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'])
# mẫu: (đường dẫn, tiêu đề nhìn thấy, nút chính)
MAU = {
    'thu-vien': ('', '#main h1, h1', 'a[href="#bo-suu-tap"], .hero a, main a'),
    'moc': (B + 'tap-chi-moc/', None, None),
    'tat-nang': (B + 'den-long-lua/', '.title-back span:last-child', '.hero-copy .btn'),
    'ca-kip': (B + 'xep-ca-kip/', 'h1', '.say.on .btn'),
    'chip': (B + 'tach-lop-chip-3d/', 'h1', '.step-btn'),
    'nha-quang': (B + 'bao-tang-anh-sang/', 'h1', None),
    'kin': (B + 'kinh-kin/', 'h1', None),
    'loi-r1': (B + 'loi-xe/', 'h1', None),
    'gom-moc': (B + 'gom-moc/', 'h1', '.cta'),
    'hat-dam': (B + 'hat-dam/', 'h1', '.cta'),
    'phien': (B + 'phong-anh-phien/', '#loi', 'header .nut'),
    'nep': (B + 'nep-noi-that/', '.mo-c p', '.mo-c .nut'),
    'muoi-ngon': (B + 'muoi-ngon/', 'h1', '#ca-muoi'),
    'ngang-vai': (B + 'ngang-vai/', 'h1', '#chep'),
    'lua-ben-tam': (B + 'lua-ben-tam/', 'h1', '.the .nut'),
    'ngoc-trai-vinh-em': (B + 'ngoc-trai-vinh-em/', 'h1', '.loi .nut'),
    'banh-mut-hien-sau': (B + 'banh-mut-hien-sau/', 'h1', '.loi .nut'),
    'hat-soc': (B + 'hat-soc/', 'h1', '#goi'),
    'am-co': (B + 'am-co/', 'h1', '.gia .nut'),
    'son-tac-ke': (B + 'son-tac-ke/', 'h1', '#giu'),
    'tuyen-hang': (B + 'tuyen-hang/', 'h1', '.nut-dau'),
    'nha-nang': (B + 'nha-thu-cung/', 'h1', '.s1 .nut'),
    # Tiêu đề của luật và quạt đang bay lúc đo, nên đo dòng mô tả
    'moi-dau': (B + 'moi-dau/', 'h1', '#cho button'),
    'khach-san': (B + 'khach-san/', '#h7', '.lintel .book'),
    'van-phong-luat': (B + 'van-phong-luat/', '.lead', '.hero .go'),
    'studio-kien-truc': (B + 'studio-kien-truc/', '.hero h1', '.hero .btn'),
    'quat-ba-so': (B + 'quat-ba-so/', '.hero-t p', '.mua-nhanh, .hero-t .btn'),
    'tam-meo': (B + 'tam-meo/', 'h1', '.tien .nut'),
    # Ba mẫu tiếng Anh. Tiêu đề Second Gear ở màn lớn sơn trên sườn núi nên đo dòng giới thiệu
    'second-gear': (B + 'second-gear/', '.lead', '#ask'),
    'late-shift': (B + 'late-shift/', '.say h1', '#book'),
    'noonish': (B + 'noonish/', 'h1', '.cta'),
    'tach': ('#mau/ca-phe', '.brew h2', '#brew'),
    'gian': ('#mau/gian', '.gian-prologue h1', '[data-gian-plan]'),
    'bep': ('#mau/bep', '.bep-camera-intro h2', '.bep-camera button'),
    'forme': ('#mau/forme', '.scene.forme h2', '.scene.forme [data-options] button'),
    'apex': ('apex/', 'h1', '.nhip.on .nut'),
    'chao': ('characters/chao/', 'h1', '.nhip.on .nut'),
    'bobong': ('characters/bobong/', 'h1', '.nhip.on .nut'),
    'pace': ('pace/', 'h1', '.nhip.on .nut'),
    'afterhours': ('afterhours/', 'h1', '.nhip.on .nut'),
    'lua-bac': ('jewelry/lua-bac/', 'h1 span', '.nhip.on .nut'),
    'ram': ('characters/ram/', 'h1', '.nhip.on .nut'),
    'mono': ('mono/', 'h1', '.nhip.on .nut'),
    'gom': ('gom/', 'h1', '[data-buoc="0.5"]'),
    'afterlight': ('afterlight/', 'h1', '.scene-next'),
    'stillwild': ('stillwild/', 'h1', '.scene-next'),
}
# Vật cố ý đi ngang chữ: chấm cam của Mọc là dấu nặng lăn theo trang, cây bút của Bút Đỏ gạch sửa hợp đồng
BO_QUA = {'moc': '.seed', 'van-phong-luat': '#pen'}
# Không ghi bộ chọn thì lấy tiêu đề, nút đầu tiên nhìn thấy trong nội dung chính.
SOI = r'''([sel, loai, bo]) => {
  const thay = e => { const r = e.getBoundingClientRect(), s = getComputedStyle(e); return r.width > 8 && r.height > 8 && s.visibility == 'visible' && s.clipPath == 'none' && +s.opacity > .05 };
  const goc = document.querySelector('dialog[open]') || document.querySelector('main') || document.body;
  const ds = sel ? [...document.querySelectorAll(sel)] : [...goc.querySelectorAll(loai == 'chu' ? 'h1,h2' : 'button,a[class],a[href^="#"]')];
  const e = ds.find(thay); if (!e) return { loi: 'không tìm thấy' };
  const ten = (e.innerText || e.ariaLabel || '').trim().replace(/\s+/g, ' ').slice(0, 36);
  let r = e.getBoundingClientRect();
  if (r.bottom > innerHeight || r.top < 0) { e.scrollIntoView({ block: 'center', behavior: 'instant' }); r = e.getBoundingClientRect(); }
  const tuyen = document.createRange(); tuyen.selectNodeContents(e);
  const o = loai == 'chu' ? [...tuyen.getClientRects()].filter(q => q.width > 8 && q.height > 8) : [r];
  // dòng chữ có thể cao hơn hộp của tiêu đề khi giãn dòng nhỏ hơn 1: chỉ xét phần nằm trong hộp
  const trong = q => ({ left: q.left, width: q.width, top: Math.max(q.top, r.top), height: Math.min(q.bottom, r.bottom) - Math.max(q.top, r.top) });
  const ve = n => { const s = getComputedStyle(n); if (s.visibility != 'visible' || +s.opacity < .05) return false; if (/^(IMG|VIDEO)$/.test(n.tagName)) return true;
    const m = s.backgroundColor.match(/[\d.]+/g) || []; if (m.length < 4 ? m.length == 3 : +m[3] > .25) return true; return [...n.childNodes].some(c => c.nodeType == 3 && c.data.trim()); };
  let diem = 0, che = 0; const boi = {};
  for (const q of o.map(trong)) for (let i = 0; i < 9; i++) for (let j = 0; j < 3; j++) {
    const x = q.left + q.width * (i + .5) / 9, y = q.top + q.height * (j + .5) / 3; diem++;
    const chong = document.elementsFromPoint(x, y), k = chong.findIndex(n => n == e || e.contains(n) );
    const tren = k < 0 ? null : chong.slice(0, k).find(n => !(bo && n.matches(bo)) && ve(n));
    if (k < 0 || tren) { che++; const t = k < 0 ? 'ngoài màn hình hoặc bị cắt' : tren.tagName.toLowerCase() + '.' + tren.className + ' "' + (tren.textContent || '').trim().slice(0, 18) + '"'; boi[t] = (boi[t] || 0) + 1; }
  }
  return { ten, diem, che, boi: Object.keys(boi).slice(0, 3) };
}'''

# Soi mọi dòng chữ, ô nhập đang nằm trên màn ở một vị trí cuộn. Trả về [vật che, chữ bị che, có kín màn không].
CUON = r"""bo => {
  const css = getComputedStyle, W = document.documentElement.clientWidth, H = innerHeight, loi = [];
  const duc = c => { const m = c.match(/[\d.]+/g) || []; return !m.length ? 0 : /^rgba|\//.test(c) ? +m.at(-1) : 1; };
  const ro = e => { let o = 1; for (let p = e; p; p = p.parentElement) o *= +css(p).opacity; return o; };
  const lop = e => { for (let p = e; p; p = p.parentElement) if (/sticky|fixed/.test(css(p).position)) return p; };
  const ten = e => e.tagName.toLowerCase() + (e.id ? '#' + e.id : (e.getAttribute('class') || '').trim() ? '.' + e.getAttribute('class').trim().split(/\s+/)[0] : '');
  // mặt đồng hồ, biểu tượng vẽ bằng SVG không có background-color, phải xem fill và stroke
  const ve = n => { const s = css(n); if (s.visibility != 'visible' || ro(n) < .15) return false;
    if (n instanceof SVGGeometryElement) return s.fill != 'none' && duc(s.fill) * s.fillOpacity > .25 || s.stroke != 'none' && duc(s.stroke) * s.strokeOpacity > .25;
    return /^(IMG|VIDEO|IFRAME)$/.test(n.tagName) || s.backgroundImage != 'none' || duc(s.backgroundColor) > .25 || [...n.childNodes].some(c => c.nodeType == 3 && c.data.trim()); };
  const dinh = [...document.querySelectorAll('body *')].filter(e => /sticky|fixed/.test(css(e).position));
  const rong = dinh.map(e => ({ e, r: e.getBoundingClientRect() })).filter(({ e, r }) => r.height > 8 && r.height < H * .25 && r.left <= 1 && r.width >= W * .97 && r.bottom > 0 && r.top < H && duc(css(e).backgroundColor) >= .9 && ro(e) >= .9);
  // thanh dính liền nhau từ mép vào, như menu rồi tới hàng lọc, gộp thành một
  const thanh = []; let tren = 0, duoi = H;
  for (const { e, r } of rong.sort((a, b) => a.r.top - b.r.top)) if (r.top <= tren + 1) { thanh.push(e); tren = Math.max(tren, r.bottom); }
  for (const { e, r } of rong.reverse()) if (r.bottom >= duoi - 1 && !thanh.includes(e)) { thanh.push(e); duoi = Math.min(duoi, r.top); }
  // khối dính trong một khung hẹp hơn màn, như hàng tên trên bảng xếp ca hay ảnh các bước pha: nền đặc, chạm mép trên, rộng hết khung thì chữ trôi xuống dưới gọn gàng
  const hangDau = (d, q, y) => { const r = d.getBoundingClientRect(), c = d.parentElement.getBoundingClientRect(); return css(d).position == 'sticky' && r.top <= tren + 1 && r.height < H * .5 && y <= r.bottom && duc(css(d).backgroundColor) >= .9 && r.width >= c.width * .85 && q.left >= r.left - 1 && q.right <= r.right + 1; };
  const muc = [], di = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT); let n, dong = 0;
  while (n = di.nextNode()) { const cha = n.parentElement; if (!n.data.trim() || cha.closest('script,style,noscript,template')) continue;
    const k = document.createRange(); k.selectNodeContents(n); for (const q of k.getClientRects()) muc.push([cha, q, n.data]); }
  for (const e of document.querySelectorAll('input:not([type=hidden],[type=radio],[type=checkbox],[type=range]),select,textarea')) muc.push([e, e.getBoundingClientRect(), 'ô ' + (e.name || e.type)]);
  for (const [cha, q, chu] of muc) {
    if (q.width < 6 || q.height < 6 || q.top < tren || q.bottom > duoi || q.left < 0 || q.right > W) continue;
    if (cha.closest('[aria-hidden="true"]') || css(cha).visibility != 'visible' || ro(cha) < .3 || thanh.some(t => t.contains(cha))) continue;
    dong++;
    for (const t of [.1, .3, .5, .7, .9]) {
      const chong = document.elementsFromPoint(q.left + q.width * t, q.top + q.height / 2), k = chong.findIndex(o => o == cha || cha.contains(o));
      if (k < 0) continue;  // chữ đang bị cắt bởi overflow hoặc clip-path, không phải bị che
      const tr = chong.slice(0, k).find(o => { if (o.contains(cha) || bo && o.closest(bo)) return false; const d = lop(o); return d && !d.contains(cha) && ve(o) && !hangDau(d, q, q.top + q.height / 2); });
      if (tr) { const r = lop(tr).getBoundingClientRect(); loi.push([ten(lop(tr)) + (lop(tr) == tr ? '' : ' ' + ten(tr)), chu.trim().replace(/\s+/g, ' ').slice(0, 32), r.width >= W * .95 && r.height >= H * .85]); break; }
    }
  }
  return { loi, dong };
}"""


def cuon(g, h, bo):
    """Cuộn hết trang. Trả về (vật che thật, lớp kín màn, số lượt dòng chữ đã soi)."""
    that, kin, dong, y, buoc = {}, {}, 0, 0, 0
    while buoc < 300:
        g.evaluate('y => scrollTo({top: y, behavior: "instant"})', y)
        g.wait_for_timeout(350)
        r = g.evaluate(CUON, bo)
        # nút, đồng hồ đang lui đi bằng chuyển động ngắn thì chưa phải lỗi; máy chậm hay đo trúng lúc này. Đo lại, còn che mới tính
        for _ in range(4):
            if all(la_kin for *_, la_kin in r['loi']):
                break
            g.wait_for_timeout(500)
            r = g.evaluate(CUON, bo)
        dong += r['dong']
        for vat, chu, la_kin in r['loi']:
            (kin if la_kin else that).setdefault(vat.split(' ')[0], {}).setdefault(chu, set()).add(buoc)
        if y >= g.evaluate('document.documentElement.scrollHeight') - h - 1:
            break
        y += int(h * .25)
        buoc += 1
    return that, kin, dong


def main():
    a = argparse.ArgumentParser()
    a.add_argument('--goc', default='http://127.0.0.1:8472/motion-web/')
    a.add_argument('--co', default=CO)
    a.add_argument('--mau', default=','.join(MAU))
    a = a.parse_args()
    truot = tong = 0
    with sync_playwright() as p:
        b = p.chromium.launch(channel='chrome', args=DO_HOA)
        for co in a.co.split(','):
            w, h = map(int, co.split('x'))
            for k in a.mau.split(','):
                duong, chu, nut = MAU[k]
                g = b.new_page(viewport={'width': w, 'height': h}, is_mobile=w < 800, has_touch=w < 800)
                g.goto(a.goc.rstrip('/') + '/' + duong, wait_until='load', timeout=45000)
                g.evaluate('document.fonts.ready')
                g.wait_for_timeout(2600)
                rong = g.evaluate('Math.max(innerWidth, document.documentElement.scrollWidth)')
                tong += 1
                if rong > w + 1:
                    truot += 1
                    print('TRƯỢT', co, k, 'bề ngang: trang rộng %dpx' % rong, flush=True)
                # lớp trang trí thường tắt pointer-events nên elementsFromPoint bỏ qua; bật lại để thấy nó
                g.add_style_tag(content='*{pointer-events:auto!important}')
                for loai, sel in (('chu', chu), ('nut', nut)):
                    r = g.evaluate(SOI, [sel, loai, BO_QUA.get(k)])
                    tong += 1
                    if r.get('loi') or not r['diem'] or r['che']:
                        truot += 1
                        print('TRƯỢT', co, k, 'tiêu đề' if loai == 'chu' else 'nút', r, flush=True)
                    else:
                        print('đạt  ', co, k, r['ten'], '%d điểm' % r['diem'], flush=True)
                that, kin, dong = cuon(g, h, BO_QUA.get(k))
                tong += 1
                if that or not dong:
                    truot += 1
                    if not dong:
                        print('TRƯỢT', co, k, 'cuộn: không soi được dòng chữ nào', flush=True)
                    for vat, chu in that.items():
                        print('TRƯỢT', co, k, 'cuộn: %s che %d chỗ, ví dụ %s' % (vat, len(chu), ', '.join('"%s" (bước %s)' % (c, '+'.join(map(str, sorted(b_)))) for c, b_ in list(chu.items())[:4])), flush=True)
                else:
                    print('đạt  ', co, k, 'cuộn: %d lượt dòng chữ' % dong, flush=True)
                for vat, chu in kin.items():
                    print('xem  ', co, k, 'cuộn: lớp kín màn %s phủ %d dòng chữ, ví dụ "%s"' % (vat, len(chu), next(iter(chu))), flush=True)
                g.close()
        b.close()
    print('%d mục, %d trượt' % (tong, truot))
    return 1 if truot or not tong else 0


if __name__ == '__main__':
    sys.stdout.reconfigure(encoding='utf-8')
    sys.exit(main())
