"""python kiem/bo-cuc-thu-vien.py [--goc http://127.0.0.1:8472/motion-web/] [--co 1920x945,...]
Cuộn trang thư viện từ đầu đến cuối, báo lỗi khi:
- chữ bị phần tử dính (sticky, fixed) hoặc thẻ mẫu khác che. Chỉ cho phép chữ trôi xuống dưới
  chồng thanh trên cùng: các thanh dính liền nhau từ mép trên, rộng hết màn hình và nền đặc;
- giữa các thanh dính trên cùng có khe hở lòi nội dung;
- hàng mẫu đầu tiên không nằm trọn trong màn hình lúc mới mở;
- lưới sai số cột, hàng cuối của cả kệ còn chỗ trống, khung phim không đúng 16:9, thẻ cùng hàng lệch nhau, thẻ thiếu tên hoặc loại;
- số mẫu viết sẵn trong index.html khác số mẫu trong dữ liệu;
- thẻ trang tiệm (.tile.rieng, không phải mẫu bán, không tính vào số mẫu) thiếu khi xem cả kệ, còn hiện khi lọc, hoặc có nút lưu, giá, nút mua;
- lọc theo ngành, xếp Mới, Đã lưu làm thanh lọc nhảy khỏi chỗ đang đứng hoặc ra số thẻ sai.
Trả mã 1 nếu có lỗi. Cần Playwright cho Python và Chrome."""
import argparse, re, sys, urllib.request
from playwright.sync_api import sync_playwright

CO = '1920x945,1536x730,1366x650,390x844'
CHE = r'''() => {
  const W = document.documentElement.clientWidth, H = innerHeight, loi = [], css = getComputedStyle;
  const dinh = [...document.querySelectorAll('#library *')].filter(e => /sticky|fixed/.test(css(e).position))
    .map(e => ({ e, r: e.getBoundingClientRect(), ten: e.tagName.toLowerCase() + '.' + e.className }))
    .filter(d => d.r.height > 8 && d.r.bottom > 0 && d.r.top < H).sort((a, b) => a.r.top - b.r.top);
  const dac = e => { const s = css(e), m = s.backgroundColor.match(/[\d.]+/g) || []; return (s.backgroundColor.startsWith('color(') ? (s.backgroundColor.includes('/') ? +m.at(-1) : 1) : m.length < 4 ? 1 : +m[3]) >= .9; };
  let day = 0; const chong = new Set();
  for (const d of dinh) {
    const rong = d.r.left <= 1 && d.r.right >= W - 1;
    if (rong && d.r.top <= day + 1 && d.r.bottom <= H * .25 && dac(d.e)) { chong.add(d.e); day = Math.max(day, d.r.bottom); }
    else if (day && d.r.top > day + .5 && d.r.top < day + 40 && Math.abs(d.r.top - parseFloat(css(d.e).top)) < 1.5)
      loi.push('khe hở ' + Math.round(d.r.top - day) + 'px phía trên ' + d.ten);
  }
  const ve = n => { const s = css(n); if (s.visibility != 'visible' || +s.opacity < .05) return false;
    if (/^(IMG|VIDEO|CANVAS|IFRAME)$/.test(n.tagName) || s.backgroundImage != 'none') return true;
    const m = s.backgroundColor.match(/[\d.]+/g) || []; return !(m.length >= 4 && +m.at(-1) < .25); };
  const di = document.createTreeWalker(document.querySelector('#library'), NodeFilter.SHOW_TEXT); let n, dong = 0;
  while (n = di.nextNode()) {
    const cha = n.parentElement;
    if (!n.data.trim() || cha.closest('[aria-hidden="true"],script,.only-read') || css(cha).visibility != 'visible' || css(cha).clipPath != 'none') continue;
    if ([...chong].some(c => c.contains(n))) continue;
    const khoang = document.createRange(); khoang.selectNodeContents(n);
    for (const q of khoang.getClientRects()) {
      if (q.width < 6 || q.height < 6 || q.top < day || q.bottom > H || q.left < 0 || q.right > W) continue;
      dong++;
      for (const t of [.1, .5, .9]) {
        const x = q.left + q.width * t, y = q.top + q.height / 2, lop = document.elementsFromPoint(x, y), k = lop.findIndex(o => o == cha || cha.contains(o) || o.contains(cha));
        const che = lop.slice(0, k < 0 ? lop.length : k).find(o => {
          if (!ve(o)) return false;
          const the = o.closest('.tile'); if (the && !the.contains(cha)) return true;
          for (let p = o; p; p = p.parentElement) if (!p.contains(cha) && /sticky|fixed/.test(css(p).position)) return true;
          return false; });
        if (che) { let p = che; while (p.parentElement && !/sticky|fixed/.test(css(p).position) && !p.matches('.tile')) p = p.parentElement;
          loi.push('"' + n.data.trim().slice(0, 32) + '" bị ' + p.tagName.toLowerCase() + '.' + p.className.split(' ')[0] + ' che'); break; }
      }
    }
  }
  return { loi, dong };
}'''

DAU = r'''() => {
  const r = document.querySelector('.tile .film').getBoundingClientRect(), xa = r.bottom - innerHeight;
  return xa > 0 ? ['hàng mẫu đầu còn khuất ' + Math.round(xa) + 'px'] : [];
}'''

LUOI = r'''() => {
  const loi = [], hien = [...document.querySelectorAll('.tile')].filter(t => !t.hidden), hang = new Map(), w = innerWidth;
  const can = w >= 1280 ? 4 : w > 900 ? 3 : w > 560 ? 2 : 1, cot = hien.filter(t => Math.abs(t.getBoundingClientRect().top - hien[0].getBoundingClientRect().top) < 2).length;
  if (hien.length && cot != Math.min(can, hien.length)) loi.push('cần ' + can + ' cột, thấy ' + cot);
  for (const t of hien) {
    const ten = t.querySelector('h3'), loai = t.querySelector('.kind'), o = t.getBoundingClientRect(), f = t.querySelector('.film').getBoundingClientRect(), y = Math.round(o.top);
    if (!ten.textContent.trim() || !loai.textContent.trim() || !loai.getBoundingClientRect().height) loi.push(t.dataset.id + ' thiếu tên hoặc loại');
    if (ten.scrollWidth > ten.clientWidth + 1) loi.push(t.dataset.id + ': tên bị cắt');
    if (Math.abs(f.width / f.height - 16 / 9) > .02) loi.push(t.dataset.id + ': khung phim không phải 16:9');
    /* thẻ trang tiệm có thêm hai dòng lời nên không đem so chiều cao; khung ảnh của nó phải bằng khung thẻ mẫu */
    if (t.matches('.rieng')) {
      const g = document.querySelector('.tile:not(.rieng):not([hidden]) .film');
      if (g && (Math.abs(g.offsetWidth - f.width) > 1.5 || Math.abs(g.offsetHeight - f.height) > 1.5)) loi.push(t.dataset.id + ': khung ảnh khác cỡ thẻ mẫu');
      if (t.querySelector('.star, button') || /\d\s*(đ|₫)|mua mẫu|giá mẫu/i.test(t.textContent)) loi.push(t.dataset.id + ': trang tiệm không được có nút lưu, giá hay nút mua');
      continue;
    }
    const tim = t.querySelector('.star').getBoundingClientRect(), chan = t.querySelector('.tile-line').getBoundingClientRect();
    if (tim.bottom > chan.bottom + 2) loi.push(t.dataset.id + ': nút lưu tụt khỏi dòng tên ' + Math.round(tim.bottom - chan.bottom) + 'px');
    if (!hang.has(y)) hang.set(y, []); hang.get(y).push(Math.round(o.height));
  }
  for (const [y, c] of hang) if (new Set(c).size > 1) loi.push('hàng ở ' + y + ' cao thấp không đều');
  const mau = hien.filter(t => !t.matches('.rieng')).length;
  if (mau == shelf.length) {
    const mep = document.querySelector('#cards').getBoundingClientRect().right - hien.at(-1).getBoundingClientRect().right;
    if (mep > 2) loi.push('hàng cuối của cả kệ còn trống ' + Math.round(mep) + 'px');
  }
  return { loi, so: mau, rieng: hien.length - mau, hang: hang.size + ' hàng, ' + cot + ' cột' };
}'''

def main():
    a = argparse.ArgumentParser()
    a.add_argument('--goc', default='http://127.0.0.1:8472/motion-web/')
    a.add_argument('--co', default=CO)
    a = a.parse_args()
    truot = 0

    def bao(co, viec, loi, dat):
        nonlocal truot
        gon = list(dict.fromkeys(loi))
        truot += len(gon)
        for x in gon[:12]:
            print('TRƯỢT', co, viec + ':', x, flush=True)
        if len(gon) > 12:
            print('      ', co, viec + ': còn %d lỗi nữa' % (len(gon) - 12), flush=True)
        if not gon:
            print('đạt  ', co, viec + ':', dat, flush=True)

    with sync_playwright() as p:
        b = p.chromium.launch(channel='chrome')
        for co in a.co.split(','):
            w, h = map(int, co.split('x'))
            for giam in ('no-preference', 'reduce'):
                viec = 'cuộn' if giam == 'no-preference' else 'cuộn, tắt chuyển động'
                g = b.new_page(viewport={'width': w, 'height': h}, is_mobile=w < 800, has_touch=w < 800, reduced_motion=giam)
                g.goto(a.goc, wait_until='load', timeout=45000)
                g.evaluate('document.fonts.ready')
                g.wait_for_timeout(2600)
                loi = g.evaluate(DAU)
                rong = g.evaluate('Math.max(innerWidth, document.documentElement.scrollWidth)')
                if rong > w + 1:
                    loi.append('trang rộng %dpx' % rong)
                # lớp trang trí thường tắt pointer-events nên elementsFromPoint bỏ qua; bật lại để thấy nó
                g.add_style_tag(content='*{pointer-events:auto!important}')
                y = dong = 0
                while True:
                    g.evaluate('y => scrollTo({top: y, behavior: "instant"})', y)
                    g.wait_for_timeout(420 if giam == 'no-preference' else 80)
                    r = g.evaluate(CHE)
                    loi += r['loi']
                    dong += r['dong']
                    if y >= g.evaluate('document.documentElement.scrollHeight') - h:
                        break
                    y += int(h * .3)
                if dong < 50:
                    loi.append('chỉ soi được %d dòng chữ' % dong)
                bao(co, viec, loi, '%d lượt dòng chữ không bị che' % dong)
                g.close()

            g = b.new_page(viewport={'width': w, 'height': h}, is_mobile=w < 800, has_touch=w < 800, reduced_motion='reduce')
            g.goto(a.goc, wait_until='load', timeout=45000)
            g.evaluate('document.fonts.ready')
            tong = g.evaluate('shelf.length')
            NEO = "()=>document.querySelector('.filter-dock').getBoundingClientRect().top"

            def do_luoi(can, viec, truoc=None, rieng=0):
                g.wait_for_timeout(250)
                r = g.evaluate(LUOI)
                if r['so'] != can:
                    r['loi'].append('cần %d thẻ, thấy %d' % (can, r['so']))
                if r['rieng'] != rieng:
                    r['loi'].append('cần %d thẻ trang tiệm, thấy %d' % (rieng, r['rieng']))
                if truoc is not None and abs(g.evaluate(NEO) - truoc) > 1.5:
                    r['loi'].append('thanh lọc nhảy %d px' % round(g.evaluate(NEO) - truoc))
                bao(co, '%s, %d mẫu' % (viec, r['so']), r['loi'], r['hang'])
            do_luoi(tong, 'cả kệ', rieng=1)
            nguon = urllib.request.urlopen(a.goc).read().decode('utf-8')
            so = re.findall(r'data-so-mau>(\d+)<', nguon) + re.findall(r'<meta name="description" content="[^"]*?(\d+) mẫu', nguon)
            bao(co, 'số mẫu viết sẵn', ['trang ghi %s, dữ liệu có %d' % (x, tong) for x in so if int(x) != tong] + ([] if len(so) > 1 else ['không thấy số nào']), '%d chỗ đều ghi %d' % (len(so), tong))
            # lọc khi đang đứng giữa kệ: thanh lọc phải nằm yên
            g.evaluate("scrollTo({top:document.querySelector('#cards').offsetTop+700,behavior:'instant'})")
            for ma in g.evaluate("studioFilters.map(f=>f.id).slice(1)"):
                neo = g.evaluate(NEO)
                g.evaluate('m=>document.querySelector(`[data-cat="${m}"]`).click()', ma)
                do_luoi(g.evaluate('m=>shelf.filter(d=>inField(d.id,m)).length', ma), 'lọc ' + ma, neo)
            g.evaluate('document.querySelector(`[data-cat="all"]`).click()')
            g.evaluate('document.querySelector(`[data-sort="new"]`).click()')
            do_luoi(tong, 'xếp Mới', rieng=1)
            g.evaluate('[...document.querySelectorAll(".tile .star")].slice(3, 5).forEach(s => s.click())')
            neo = g.evaluate(NEO)
            g.evaluate('document.querySelector("#favorites").click()')
            do_luoi(2, 'Đã lưu', neo)
            g.close()
        b.close()
    print('%d lỗi' % truot)
    return 1 if truot else 0


if __name__ == '__main__':
    sys.stdout.reconfigure(encoding='utf-8')
    sys.exit(main())
