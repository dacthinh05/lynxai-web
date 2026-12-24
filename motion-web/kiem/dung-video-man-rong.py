"""python -X utf8 motion-web/kiem/dung-video-man-rong.py [--goc http://127.0.0.1:8473/bo-skill-dung-video/]
Trang Dựng video ở nhiều bề rộng, báo lỗi khi:
- khoảng trống trái và phải của một phần chênh nhau quá 2 điểm, hoặc lề trái các phần không thẳng hàng;
- trang tràn ngang;
- bảng "Hỏi giá qua Zalo" bị hộp hay chữ khác đè;
- mascot đè lên hộp phim mẫu hoặc dòng chữ cạnh nó.
Trả mã 1 nếu có lỗi. Cần Playwright cho Python và Chrome."""
import argparse, sys
from playwright.sync_api import sync_playwright

CO = [(390, 844), (768, 1024), (1366, 650), (1440, 900), (1920, 945), (2560, 1300), (3200, 1600)]
DO = r'''() => {
  const W = document.documentElement.clientWidth, loi = [];
  const hop = e => [...e.children].flatMap(c => {
    const s = getComputedStyle(c);
    if (s.display === 'contents') return hop(c);
    const r = c.getBoundingClientRect();
    return /absolute|fixed/.test(s.position) || !r.width || !r.height ? [] : [r];
  });
  const le = [];
  for (const q of ['.dau-web .thanh', '.tiem', '.ngang', '.moi-gui', '.tu-lam', '.quay', '.hoi', '.the-tiem', '.chan']) {
    const e = document.querySelector(q), ds = q === '.dau-web .thanh' ? [e.getBoundingClientRect()] : hop(e);
    const t = Math.min(...ds.map(r => r.left)), p = W - Math.max(...ds.map(r => r.right));
    if (Math.abs(t - p) > 2) loi.push(q + ': trống trái ' + Math.round(t) + ', phải ' + Math.round(p));
    le.push([q, t]);
  }
  // Điện thoại để tivi và kệ tràn sát mép, thanh menu có lề riêng, nên chỉ so lề các phần từ 760 điểm trở lên.
  if (W >= 760) for (const [q, t] of le) if (Math.abs(t - le[1][1]) > 2) loi.push(q + ': lề trái ' + Math.round(t) + ', lệch so với phim mẫu ' + Math.round(le[1][1]));
  if (document.documentElement.scrollWidth > W) loi.push('tràn ngang ' + (document.documentElement.scrollWidth - W));
  const de = (a, b) => { const x = a.getBoundingClientRect(), y = b.getBoundingClientRect();
    return x.width && y.width && Math.min(x.right, y.right) - Math.max(x.left, y.left) > 1 && Math.min(x.bottom, y.bottom) - Math.max(x.top, y.top) > 1; };
  const cam = (a, ds) => { const e = document.querySelector(a); if (!e) return loi.push('thiếu ' + a);
    document.querySelectorAll(ds).forEach(o => { if (de(e, o)) loi.push(a + ' bị đè bởi ' + o.tagName.toLowerCase() + '.' + o.className); }); };
  cam('.bien-treo', '.ba-hop img, .tem-gia, .quay-dau > *');
  cam('.hop-khach .nhip', '.hop-khach .mau, .hop-khach .ghi');
  return loi;
}'''


def main():
    a = argparse.ArgumentParser()
    a.add_argument('--goc', default='http://127.0.0.1:8473/bo-skill-dung-video/')
    a = a.parse_args()
    loi = []
    with sync_playwright() as p:
        b = p.chromium.launch(channel='chrome')
        for w, h in CO:
            g = b.new_page(viewport={'width': w, 'height': h}, is_mobile=w < 760, has_touch=w < 760, reduced_motion='reduce')
            g.goto(a.goc, wait_until='load', timeout=60000)
            g.evaluate("async()=>{for(const i of document.images){i.loading='eager';await i.decode().catch(()=>{})}await document.fonts.ready}")
            loi += ['%d: %s' % (w, x) for x in g.evaluate(DO)]
            g.close()
        b.close()
    print('\n'.join(loi) or 'Đạt: %s' % ', '.join(str(w) for w, _ in CO))
    sys.exit(1 if loi else 0)


if __name__ == '__main__':
    main()
