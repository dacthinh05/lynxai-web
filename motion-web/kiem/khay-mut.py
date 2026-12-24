"""python kiem/khay-mut.py [--goc http://127.0.0.1:8472/motion-web/] [--co 390x844,768x1024,1440x900] [--ngan 4,5,6,7,8] [--anh thư_mục]
Mẫu Bánh mứt Hiên Sau: đặt đơn, chép tin, hết món, khóa sổ, giảm chuyển động ở từng cỡ màn; rồi đổi danh sách món
để khay chia từ 4 tới 8 ngăn, bấm thử giữa từng ngăn xem có đúng món không. Danh sách món thay lúc tải, không đụng tệp của mẫu.
--anh: lưu ảnh chụp để xem bằng mắt. Trả mã 1 nếu có chỗ trượt. Cần Playwright cho Python và Chrome."""
import argparse, os, re, sys, urllib.request
from playwright.sync_api import sync_playwright

TRANG = 'bo-suu-tap/banh-mut-hien-sau/'
MOT = "document.querySelector('html').style.scrollBehavior='auto'"
BAM = "([id,n])=>{for(let i=0;i<n;i++)document.querySelector(`#ds li[data-id=${id}] [data-b='1']`).click()}"
KHAY = ['dua', 'gung', 'tac', 'cam', 'lac', 'dieu']
truot = 0


def bao(o, dung, viec, them=''):
    global truot
    truot += not dung
    print('đạt  ' if dung else 'TRƯỢT', o, viec, them if not dung else '', flush=True)


def main():
    p = argparse.ArgumentParser()
    p.add_argument('--goc', default='http://127.0.0.1:8472/motion-web/')
    p.add_argument('--co', default='390x844,768x1024,1440x900')
    p.add_argument('--ngan', default='4,5,6,7,8')
    p.add_argument('--anh')
    a = p.parse_args()
    if a.anh:
        os.makedirs(a.anh, exist_ok=True)
    chup = lambda g, ten, **k: a.anh and g.screenshot(path=os.path.join(a.anh, ten + '.png'), **k)
    tiem = urllib.request.urlopen(a.goc + TRANG + 'tiem.js').read().decode().replace('\r\n', '\n')
    with sync_playwright() as pw:
        b = pw.chromium.launch(channel='chrome')

        def mo(w, h, gio='2026-12-23T03:00:00Z', mon=None, **k):
            c = b.new_context(viewport={'width': w, 'height': h}, device_scale_factor=2 if w < 800 else 1, is_mobile=w < 800, has_touch=w < 800, permissions=['clipboard-read', 'clipboard-write'], **k)
            g = c.new_page()
            g.set_default_timeout(8000)
            g.loi = []
            g.on('pageerror', lambda e: g.loi.append(str(e)))
            g.on('response', lambda r: r.status >= 400 and 'favicon' not in r.url and g.loi.append(r.url))
            g.clock.install(time=gio)
            if mon:
                moi, so = re.subn(r"  \{ id: 'dua'.*?\n\];", lambda _: mon + '\n];', tiem, flags=re.S)
                assert so == 1, 'không tìm thấy danh sách món trong tiem.js'
                g.route('**/tiem.js*', lambda r: r.fulfill(content_type='text/javascript; charset=utf-8', body=moi))
            g.goto(a.goc + TRANG, wait_until='load', timeout=30000)
            g.evaluate('document.fonts.ready')
            g.clock.run_for(3000)
            for _ in range(20):   # máy bận thì khay đầy muộn hơn, chờ cho đầy hẳn
                if not g.locator('#khay-dau .ngan:not([data-muc="3"])').count():
                    break
                g.wait_for_timeout(300)
            g.wait_for_timeout(700)
            g.evaluate(MOT)
            return g
        rong = lambda g, w: g.evaluate('Math.max(innerWidth,document.documentElement.scrollWidth)') - w

        for co in filter(None, a.co.split(',')):
            w, h = map(int, co.split('x'))
            g = mo(w, h)
            chup(g, f'{w}-man-dau')
            bao(co, g.locator('#khay-dau .ngan[data-muc="3"]').count() == g.locator('#khay-dau .ngan').count() > 0 and not g.locator('#khay-dau [data-id=dieu]').count(), 'khay màn đầu đầy hết và không có món đã hết')
            g.click('#chep')
            bao(co, 'ít nhất một món' in g.inner_text('#nhac'), 'chưa chọn món thì nhắc')
            for id, n in (('chung', 2), ('dua', 3), ('cam', 2)):
                g.evaluate(BAM, [id, n])
            g.evaluate("document.querySelector('#mon').scrollIntoView()")
            g.wait_for_timeout(500)
            o = g.locator('#khay-chon').bounding_box()
            (g.touchscreen.tap if w < 800 else g.mouse.click)(o['x'] + o['width'] * .775, o['y'] + o['height'] * .41)
            bao(co, g.inner_text('#ds [data-id=gung] output') == '1', 'bấm vào ngăn mứt gừng thì cộng một')
            g.wait_for_timeout(500)
            muc = lambda id: g.get_attribute(f'#khay-chon [data-id={id}]', 'data-muc')
            bao(co, muc('gung') == '3' and muc('tac') == '0', 'một phần là đầy ngăn, ngăn chưa chọn vẫn trống', f"gừng {muc('gung')}, tắc {muc('tac')}")
            bao(co, g.inner_text('#khay-chon .giua b') == '248.000', 'tổng tiền giữa khay', g.inner_text('#khay-chon .giua b'))
            bao(co, g.inner_text('#khay-chon [data-id=dua] .so') == '× 3' and not g.locator('#khay-chon [data-id=gung] .so').is_visible() and muc('dua') == '3', 'từ hai phần mới ghi số, ngăn vẫn đầy')
            bao(co, not g.locator('#ds [data-id=dieu] [data-b]').count() and 'Hết rồi' in g.inner_text('#ds [data-id=dieu]'), 'món hết không chọn được')
            g.wait_for_timeout(500)
            chup(g, f'{w}-chon-mon')
            if w < 800:
                g.evaluate("scrollBy(0,document.querySelector('#ds').getBoundingClientRect().top-document.querySelector('.ban').offsetHeight*.52)")
                g.wait_for_timeout(700)
                thay = g.evaluate("""()=>{const y=document.querySelector('#khay-chon').getBoundingClientRect().bottom,d=document.querySelector('#day').getBoundingClientRect().top;
                    return [...document.querySelectorAll('#ds li')].filter(e=>{const r=e.querySelector('h3').getBoundingClientRect(),q=e.getBoundingClientRect();return r.top>=y-8&&q.bottom<=d+8}).length}""")
                bao(co, thay >= 6, 'khay thu nhỏ, thấy từ sáu món', f'thấy {thay}')
                chup(g, f'{w}-khay-nho')
            g.click('#chep')
            bao(co, 'ngày nhận' in g.inner_text('#nhac'), 'thiếu ngày thì nhắc')
            g.click('#o-ngay label:nth-child(3)')
            g.click('#o-giao label:nth-child(2)')
            g.evaluate("document.querySelector('#phieu').scrollIntoView()")
            g.wait_for_timeout(400)
            chup(g, f'{w}-phieu')
            g.click('#chep')
            g.wait_for_timeout(300)
            chup(g, f'{w}-chep-tin')
            tin = g.evaluate('navigator.clipboard.readText()')
            can = ['Bánh chưng (cái 600 g) x 2: 120.000 đ', 'Mứt vỏ cam (túi 100 g) x 2: 50.000 đ', 'Giao trong 5 km: 25.000 đ', 'Tổng cộng: 273.000 đ', 'thứ Hai 1/2 (25 tháng Chạp)', 'Địa chỉ giao:']
            bao(co, all(x in tin for x in can) and '\u00a0' not in tin, 'tin chép đủ món, tiền, ngày', tin)
            g.click('#dong-hop')
            bao(co, g.inner_text('#o-coc b') == '74.000\u00a0đ' and g.inner_text('#o-sau b') == '199.000\u00a0đ', 'cọc và phần trả sau', g.inner_text('.chia'))
            g.evaluate(BAM, ['chung', 60])
            bao(co, g.inner_text('#ds [data-id=chung] output') == '50', 'nhiều nhất 50 phần một món')
            for id in ('tet', 'dua', 'gung', 'tac', 'cam', 'lac'):
                g.evaluate(BAM, [id, 50])
            g.evaluate("document.querySelector('#mon').scrollIntoView()")
            g.wait_for_timeout(700)
            chup(g, f'{w}-so-lon')
            tran = g.evaluate("""()=>{const b=document.querySelector('#khay-chon .giua b'),r=document.createRange();r.selectNodeContents(b);const k=document.querySelector('#khay-chon').getBoundingClientRect().width;
                return [b.textContent,r.getBoundingClientRect().width<k*.215,[...document.querySelectorAll('.chia b,.tong b,.dong b')].every(e=>e.scrollWidth<=e.parentElement.clientWidth)]}""")
            bao(co, tran == ['11.500.000', True, True] and g.inner_text('#tong') == '11.525.000\u00a0đ', 'giữa khay là tiền món, phí giao chỉ cộng trong phiếu; tám chữ số vẫn vừa chỗ', str(tran))
            lech = g.evaluate("""()=>[...document.querySelectorAll('.ban .ben')].filter(e=>{const s=e.querySelector('.so').getBoundingClientRect(),b=e.querySelector('.banh').getBoundingClientRect();return s.left<b.left||s.right>b.right||s.top<b.top||s.bottom>b.bottom}).length""")
            bao(co, not lech, 'số trên đĩa nằm gọn trong cái bánh')
            g.evaluate("document.querySelector(\"#ds [data-id=tet] [data-b='-1']\").click()")
            d = g.locator('.ban .ben[data-id=tet]').bounding_box()
            (g.touchscreen.tap if w < 800 else g.mouse.click)(d['x'] + d['width'] / 2, d['y'] + d['height'] / 2)
            bao(co, g.inner_text('#ds [data-id=tet] output') == '50', 'bấm vào đĩa bánh tét cũng cộng một')
            bao(co, rong(g, w) == 0, 'không tràn ngang', str(rong(g, w)))
            g.evaluate("document.querySelector('footer').scrollIntoView({block:'end'})")
            g.wait_for_timeout(400)
            che = g.evaluate("[...document.querySelectorAll('footer>*')].filter(e=>{const r=e.getBoundingClientRect();return !e.contains(document.elementFromPoint(r.left+20,r.top+8))}).length")
            bao(co, not che, 'chân trang đọc được, không bị khay đè', f'{che} dòng bị che')
            if a.anh:
                g.evaluate("scrollTo(0,document.body.scrollHeight)")
                g.wait_for_timeout(300)
                g.clock.run_for(2500)
                g.wait_for_timeout(500)
                # cuộn đủ trang để ảnh lazy nạp, rồi chụp nguyên trang ở đơn vừa phải
                g.evaluate("localStorage.setItem('don-tet-hien-sau',JSON.stringify({sl:{chung:2,dua:3,gung:1,cam:2},ngay:'2027-02-01',giao:'gan'}))")
                g.reload(wait_until='load')
                g.evaluate(MOT)
                g.evaluate("document.querySelectorAll('img[loading]').forEach(i=>i.loading='eager')")
                for y in range(0, g.evaluate('document.body.scrollHeight'), h):
                    g.evaluate('y=>scrollTo(0,y)', y)
                    g.clock.run_for(400)
                    g.wait_for_timeout(60)
                g.clock.run_for(2500)
                g.evaluate('scrollTo(0,0)')
                g.wait_for_timeout(700)
                chup(g, f'{w}-ca-trang', full_page=True)
            bao(co, not g.loi, 'không lỗi trang', str(g.loi))
            g.context.close()

            g = mo(w, h, '2027-01-25T14:00:01Z')
            bao(co, 'nhận đơn tới 14/1' in g.inner_text('h1') and '20/1' in g.inner_text('#o-ngay') and g.is_enabled('#chep'), 'qua khóa sổ 25/1/2027 thì trang mẫu tự sang Tết 2028, vẫn mở', g.inner_text('h1') + ' | ' + g.inner_text('#o-ngay'))
            g.context.close()
            g = mo(w, h, reduced_motion='reduce')
            g.click('#thu-khoa')
            g.evaluate('scrollTo(0,0)')
            chup(g, f'{w}-khoa-so')
            bao(co, g.is_disabled('#chep') and not g.locator('.dem:visible, #day:visible, #nhan:visible').count() and 'khóa sổ từ 25/1' in g.inner_text('h1'), 'nút xem thử đưa trang về cảnh khóa sổ')
            g.evaluate("document.querySelector('#mon').scrollIntoView()")
            o = g.locator('#khay-chon').bounding_box()
            g.mouse.click(o['x'] + o['width'] * .775, o['y'] + o['height'] * .41)
            bao(co, g.inner_text('#ds [data-id=gung] output') in ('0', '') and not g.inner_text('#khay-chon .giua b'), 'khóa sổ rồi bấm khay không cộng')
            bao(co, not g.evaluate("document.getAnimations().filter(a=>a.playState=='running').length") and g.locator('#khay-dau .lop[data-j="3"].hien').count() == 5, 'giảm chuyển động: khay đầy sẵn, hình đứng yên')
            bao(co, rong(g, w) == 0 and not g.loi, 'khóa sổ không tràn ngang, không lỗi', str(g.loi))
            g.click('#thu-khoa')
            bao(co, g.is_enabled('#chep') and g.locator('.dem:visible').count() == 7 and 'nhận đơn tới 25/1' in g.inner_text('h1'), 'bấm "Mở sổ lại" thì đặt được như cũ')
            g.context.close()

        for n in map(int, filter(None, a.ngan.split(','))):
            mon = '\n'.join(f"  {{ id: 'm{i}', anh: '{KHAY[i % 6]}', cho: 'khay', ten: '{['Mứt dừa', 'Mứt gừng', 'Mứt tắc', 'Mứt vỏ cam', 'Kẹo đậu phộng', 'Hạt điều', 'Mứt dừa lá dứa', 'Mứt gừng dẻo'][i]}', goi: 'hộp 300 g', gia: 90000, con: true, ta: 'Món thử.' }}," for i in range(n))
            for w, h in ((390, 844), (1440, 900)):
                o = f'{n} ngăn {w}'
                g = mo(w, h, mon=mon)
                chup(g, f'{n}-ngan-{w}-man-dau')
                g.evaluate("document.querySelector('#mon').scrollIntoView()")
                g.wait_for_timeout(400)
                chup(g, f'{n}-ngan-{w}-trong')
                k = g.locator('#khay-chon').bounding_box()
                sai = g.evaluate("""([n,k])=>{const s=[];for(let i=0;i<n;i++)for(const l of [-.8,0,.8]){const a=(i+l*.5)*2*Math.PI/n-Math.PI/2,x=k.x+k.width*(.5+Math.cos(a)*.3),y=k.y+k.height*(.5+Math.sin(a)*.3);
                    const m=document.querySelector('#khay-chon').goc({clientX:x,clientY:y});if(m?.id!='m'+i)s.push([i,l,m?.id])}return s}""", [n, k])
                bao(o, not sai, 'bấm đâu trúng ngăn đó', str(sai))
                for i in range(n):
                    g.evaluate(BAM, [f'm{i}', i % 4 + 1])
                g.wait_for_timeout(700)
                chup(g, f'{n}-ngan-{w}-chon')
                de = g.evaluate("""()=>{const r=[...document.querySelectorAll('.ban .so')].filter(e=>e.textContent).map(e=>e.getBoundingClientRect());return r.some((a,i)=>r.some((b,j)=>j>i&&a.left<b.right&&b.left<a.right&&a.top<b.bottom&&b.top<a.bottom))}""")
                bao(o, not de and rong(g, w) == 0 and not g.loi, 'số không chồng nhau, không tràn, không lỗi', str(g.loi))
                g.context.close()
        b.close()
    print('Còn %d chỗ trượt.' % truot if truot else 'Đạt hết.')
    sys.exit(bool(truot))


if __name__ == '__main__':
    sys.stdout.reconfigure(encoding='utf-8')
    main()
