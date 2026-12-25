"""python nguon-anh/anh-gui-link.py <mẫu> [<mẫu> ...]   chụp mẫu, dựng ảnh gửi link, gắn thẻ vào trang mẫu
python nguon-anh/anh-gui-link.py --tat-ca               làm hết các mẫu đang có trên kệ (trừ CHO)
Thêm --chi-the để chỉ viết lại thẻ, không chụp ảnh. Ảnh đã gửi đi rồi mà muốn đổi thì tăng BAN, vì Zalo giữ ảnh cũ theo tên tệp.
Mẫu trên kệ được một ảnh riêng ở gui-link/<mẫu>-<bản>.jpg. Mẫu đã rút khỏi kệ dùng chung ảnh của trang kho mẫu.
Nghề lấy từ shelfRows trong app.js, tên và đường dẫn lấy từ nguon-anh/ten-mau.json. Cần Pillow, Playwright cho Python và Chrome."""
import argparse, functools, html, http.server, io, json, re, sys, threading
from pathlib import Path

MW = Path(__file__).resolve().parent.parent
KHO = MW.parent
SITE = 'https://lynxai.vn/'
BAN = {'am-co': 2, 'banh-mut-hien-sau': 3, 'quat-ba-so': 2}  # mẫu: số bản ảnh, không ghi là bản 1
CHO = set()  # mẫu đang có người sửa, --tat-ca bỏ qua
CHUNG = ('anh/gui-link-motion-web-1.jpg', 'Làm web cho tiệm bạn, Lynx AI. Ba mẫu web: tiệm móng, đèn lồng lụa và nhà trẻ thú cưng.')
# Tên nghề ngoài kệ viết cụt thì ghi rõ ở đây
NGHE = {'van-phong-luat': 'văn phòng luật', 'tam-meo': 'tắm mèo'}
# Mẫu viết bằng tiếng Anh: chữ trên ảnh và thẻ cũng bằng tiếng Anh
TIENG_ANH = {'second-gear': 'Motorbike tour website', 'late-shift': 'Nail salon website', 'noonish': 'Software website'}
# Trang cũ chưa có thẻ description, lấy lời giới thiệu trong catalog.js
MO_TA = {'afterlight': 'Ba ảnh chụp một lọ thủy tinh hổ phách, cuộn để lại gần từng nét cắt.',
         'stillwild': 'Từ hiên gỗ giữa rừng thông, qua căn nhà ấm, tới mặt hồ buổi sáng.'}
# mẫu: số giây chờ, khi cảnh mở đầu cần lâu hơn hoặc phải chụp sớm hơn
GIAY = {}
THE = re.compile(r'[ \t]*<meta (?:property="og:|name="twitter:)[^>]*>\r?\n?')


def ke():
    s = (MW / 'app.js').read_text(encoding='utf-8')
    s = s[s.index('const shelfRows'):]
    return dict(re.findall(r"\['([\w-]+)','([^']+)','[\w-]+'\]", s[:s.index('];')]))


def tep(duong):
    p = MW / duong
    return p if p.suffix == '.html' else p / 'index.html'


def the(url, tieu_de, mo_ta, anh, alt, tieng='vi_VN'):
    e = lambda s: html.escape(html.unescape(s), quote=True)
    og = [('type', 'website'), ('locale', tieng), ('site_name', 'Lynx AI'), ('url', url), ('title', tieu_de), ('description', mo_ta),
          ('image', SITE + anh), ('image:secure_url', SITE + anh), ('image:type', 'image/jpeg'), ('image:width', '1200'), ('image:height', '630'), ('image:alt', alt)]
    tw = [('card', 'summary_large_image'), ('title', tieu_de), ('description', mo_ta), ('image', SITE + anh), ('image:alt', alt)]
    return [f'<meta property="og:{k}" content="{e(v)}">' for k, v in og] + [f'<meta name="twitter:{k}" content="{e(v)}">' for k, v in tw]


def gan(p, tieu_de, anh, alt, du_phong=None, tieng='vi_VN'):
    """Viết lại cụm thẻ ngay sau </title>, giữ nguyên kiểu xuống dòng của tệp."""
    with open(p, encoding='utf-8', newline='') as f:
        s = f.read()
    nl = '\r\n' if '\r\n' in s else '\n'
    s = THE.sub('', s)
    ten = re.search(r'<title>([^<]*)</title>', s)
    mo_ta = (re.search(r'<meta name="description" content="([^"]*)"', s) or [0, du_phong])[1]
    if not mo_ta:
        sys.exit(f'{p}: trang chưa có mô tả')
    url = SITE + p.parent.relative_to(KHO).as_posix() + '/'
    cum = nl.join([''] + the(url, tieu_de or ten[1], mo_ta, anh, alt, tieng))
    s = s[:ten.end()] + cum + ('' if s[ten.end():].startswith(nl) else nl) + s[ten.end():]
    with open(p, 'w', encoding='utf-8', newline='') as f:
        f.write(s)


KHUNG = '''<!doctype html><html lang="vi"><meta charset="utf-8"><style>
@font-face{font-family:J;src:url(/bo-skill-dung-video/Jakarta.ttf);font-weight:200 800}
*{box-sizing:border-box;margin:0}body{position:relative;width:1200px;height:630px;overflow:hidden;background:#0f4a3c;color:#fff8e6;text-align:center;font-family:J}
h1{position:absolute;top:20px;left:0;right:0;font-weight:800;line-height:1.2;letter-spacing:-.03em;white-space:nowrap}
p{position:absolute;top:101px;left:0;right:0;display:flex;align-items:center;justify-content:center;gap:10px;font-weight:700;font-size:29px;line-height:1.3}
p img{width:34px;height:34px}i{width:6px;height:6px;border-radius:50%;background:currentColor;opacity:.6;margin:0 6px}
div{position:absolute;left:100px;top:155px;width:1000px;height:476px;border-radius:12px 12px 0 0;overflow:hidden;box-shadow:0 14px 44px rgba(0,0,0,.36)}div img{display:block;width:100%}
</style><h1><span>@NGHE</span></h1><p>@TEN<i></i><img src="/anh/lynx-ai.svg" alt="">Lynx AI</p><div><img src="@ANH"></div>'''


class May(http.server.SimpleHTTPRequestHandler):
    rieng = {}

    def do_GET(self):
        if self.path not in self.rieng:
            return super().do_GET()
        loai, than = self.rieng[self.path]
        self.send_response(200)
        self.send_header('Content-Type', loai)
        self.end_headers()
        self.wfile.write(than)

    def log_message(self, *a):
        pass


def chup(ds, goc):
    """ds: [(mẫu, nghề, tên, đường dẫn trang, tệp ảnh ra)]. Mở một trình duyệt, chụp lần lượt."""
    from PIL import Image
    from playwright.sync_api import sync_playwright
    do_hoa = ['--ignore-gpu-blocklist'] + (['--use-angle=d3d11'] if sys.platform == 'win32' else ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'])
    with sync_playwright() as pw:
        b = pw.chromium.launch(channel='chrome', args=do_hoa)
        for ma, nghe, ten, duong, ra in ds:
            c = b.new_context(viewport={'width': 1366, 'height': 650}, device_scale_factor=1.5, locale='en-US' if ma in TIENG_ANH else 'vi-VN')
            g = c.new_page()
            g.goto(goc + duong, wait_until='load', timeout=60000)
            g.evaluate('document.fonts.ready')
            # Phim nền trong màn hình phải chạy rồi mới chụp. Phim tua theo cuộn đứng yên ở giây 0 thì chỉ báo để người xem ảnh
            try:
                g.wait_for_function('''()=>{const v=[...document.querySelectorAll('video')].filter(v=>{const r=v.getBoundingClientRect();
                  return r.width>200&&r.height>200&&r.top<innerHeight&&r.bottom>0&&v.checkVisibility({opacityProperty:true})});
                  return !v.length||v.some(v=>v.readyState>2&&v.currentTime>.3)}''', timeout=12000)
            except Exception:
                print(f'{ma}: phim trong màn hình chưa chạy, xem kỹ ảnh', flush=True)
            g.wait_for_timeout(GIAY.get(ma, 5) * 1000)
            May.rieng[f'/__{ma}.png'] = ('image/png', g.screenshot())
            c.close()
            khung = KHUNG.replace('@NGHE', html.escape(TIENG_ANH.get(ma) or 'Mẫu web ' + nghe)).replace('@TEN', html.escape(ten)).replace('@ANH', f'/__{ma}.png')
            May.rieng['/__khung'] = ('text/html; charset=utf-8', khung.encode())
            g = b.new_page(viewport={'width': 1200, 'height': 630})
            g.goto(goc + '/__khung', wait_until='load')
            g.evaluate('document.fonts.ready')
            if not g.evaluate('[...document.images].every(i=>i.complete&&i.naturalWidth)'):
                sys.exit(f'{ma}: ảnh chụp không nạp được vào khung')
            # Chữ to hết mức mà vẫn nằm gọn trong ô vuông 630 ở giữa
            co = g.evaluate('''()=>{const h=document.querySelector('h1'),s=h.firstChild;let c=66;do h.style.fontSize=c+'px';while(s.getBoundingClientRect().width>590&&--c>40);return c}''')
            im = Image.open(io.BytesIO(g.screenshot())).convert('RGB')
            g.close()
            ra.parent.mkdir(exist_ok=True)
            for q in (90, 86, 82, 76, 70):
                im.save(ra, quality=q, subsampling=0, optimize=True)
                if ra.stat().st_size < 290 * 1024:
                    break
            print(f'{ma}: {ra.name}, {ra.stat().st_size // 1024} KB, chữ {co} px', flush=True)
        b.close()


def main():
    a = argparse.ArgumentParser()
    a.add_argument('mau', nargs='*')
    a.add_argument('--tat-ca', action='store_true')
    a.add_argument('--chi-the', action='store_true')
    a = a.parse_args()
    tren_ke = ke()
    muc = json.loads((MW / 'nguon-anh/ten-mau.json').read_text(encoding='utf-8'))
    ds = [i for i in tren_ke if i not in CHO] if a.tat_ca else a.mau
    la = [i for i in ds if i not in tren_ke or i not in muc]
    if la or not ds:
        sys.exit('Mẫu phải có trên kệ (app.js) và trong nguon-anh/ten-mau.json: ' + (', '.join(la) or 'chưa ghi mẫu nào'))
    viec = []
    for i in ds:
        nghe = NGHE.get(i) or tren_ke[i][0].lower() + tren_ke[i][1:]
        viec.append((i, nghe, muc[i]['name'].split(' · ')[0], '/motion-web/' + muc[i]['path'].replace('index.html', ''), MW / 'gui-link' / f'{i}-{BAN.get(i, 1)}.jpg'))
    if not a.chi_the:
        sv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(May, directory=str(KHO)))
        threading.Thread(target=sv.serve_forever, daemon=True).start()
        try:
            chup(viec, f'http://127.0.0.1:{sv.server_port}')
        finally:
            sv.shutdown()
    for i, nghe, ten, duong, ra in viec:
        if i in TIENG_ANH:
            gan(tep(muc[i]['path']), f'{TIENG_ANH[i]}: {ten} | Lynx AI', ra.relative_to(KHO).as_posix(), f'{TIENG_ANH[i]} sample {ten} by Lynx AI, captured from the live page.', tieng='en_US')
            continue
        gan(tep(muc[i]['path']), f'Mẫu web {nghe}: {ten} | Lynx AI', ra.relative_to(KHO).as_posix(), f'Mẫu web {nghe} {ten} của Lynx AI, ảnh chụp trang đang chạy.')
    if a.tat_ca:
        # Trang của mẫu không còn trên kệ vẫn mở được bằng link cũ
        co = {tep(muc[i]['path']) for i in tren_ke if i in muc}
        for p in sorted(MW.rglob('index.html')):
            if p in co or p == MW / 'index.html':
                continue
            gan(p, None, *CHUNG, MO_TA.get(p.parent.name, ''))
            print('ảnh chung:', p.parent.relative_to(MW).as_posix())


if __name__ == '__main__':
    main()
