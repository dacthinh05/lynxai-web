"""python quay-trang.py <địa chỉ máy chủ> <loi-xe|nha-quang|tach> [--dai tệp.mp4]
Quay phim xem trước 1280x720, 30 khung/giây, và chụp poster từ trang đang chạy.
Bìa trên kệ (bia/*.webp, assets/tach-native-card.webp) là ảnh không chữ, cắt thẳng từ ảnh gốc, không chụp ở đây.
--dai: quay bản cuộn hết trang 1920x1080 ra tệp chỉ định, không đụng tệp trong kho.
Mỗi khung hình được chụp sau khi mọi hoạt ảnh của trang nhích đúng 1/30 giây, nên máy chậm cũng không làm phim giật.
Cần playwright, Chrome và ffmpeg."""
import argparse, io, os, subprocess
from PIL import Image
from playwright.sync_api import sync_playwright

G = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
FPS = 30
KEO = "([s,v])=>{const e=document.querySelector(s);e.value=v;e.dispatchEvent(new Event('input',{bubbles:true}))}"
BAM = "s=>document.querySelector(s).click()"
NHICH = """dt=>{for(const a of document.getAnimations()){if(a.__t===undefined){a.__t=+a.currentTime||0;a.pause()}
 a.__t+=dt;const end=a.effect?.getComputedTiming().endTime;if(end!==Infinity&&a.__t>=end)a.finish();else a.currentTime=a.__t}}"""

# Mốc cuộn: (giây, vị trí). Vị trí là số lần chiều cao màn hình, hoặc (bộ chọn, phần chiều cao khối cộng thêm).
# Việc: (giây bắt đầu, giây kết thúc, bộ chọn, từ, đến) là kéo thanh; (giây, bộ chọn) là bấm.
MAU = {
    'loi-xe': dict(
        duong='bo-suu-tap/loi-xe/', ra='bo-suu-tap/loi-xe/preview.mp4', poster='bo-suu-tap/loi-xe/poster.webp', cho='.camera-ready',
        ngan=(9, [(0, 0), (2.4, 0), (3.6, ('.rig-san', 0)), (7.4, ('.rig-san', .53)), (9, ('.rig-san', .53))], [(.9, '#pho-nut')]),
        dai=(20, [(0, 0), (3.4, 0), (5, ('.rig-san', 0)), (6, ('.rig-san', 0)), (11, ('.rig-san', .53)), (11.6, ('.rig-san', .53)), (13, ('.config-grid', -.06)), (17, ('.config-grid', -.06)), (19, ('footer', 0)), (20, ('footer', 0))],
             [(1.2, '#pho-nut'), (13.6, '[data-color=dado]'), (14.4, '[data-battery="480"]'), (15, 16.8, '#bike-angle', 24, -40)])),
    'nha-quang': dict(
        duong='bo-suu-tap/bao-tang-anh-sang/', ra='bo-suu-tap/bao-tang-anh-sang/preview.mp4', poster='bo-suu-tap/bao-tang-anh-sang/poster.webp', cho='#nhat-keo',
        ngan=(10, [(0, 0), (2.2, 0), (4.2, 1.6), (4.8, 1.8), (6.6, 3.4), (7.1, 3.6), (8.8, 5), (10, 5)], [(.3, 1.9, '#nhat-keo', 0, 4)]),
        dai=(21, [(0, 0), (4, 0), (7, 1.6), (8.2, 1.8), (11, 3.4), (12.2, 3.6), (15, 5), (16.4, 5), (18, ('.lich', 0)), (19, ('.lich', 0)), (20.4, ('footer', 0)), (21, ('footer', 0))],
             [(.6, 3.4, '#nhat-keo', 0, 4)])),
    'tach': dict(
        duong='#mau/ca-phe', ra='assets/tach-native-card.mp4', poster=None, cho='.tach-anh',
        ngan=(9, [(0, 0), (3.4, 0), (4.6, ('.tach-story-run', 0)), (8.6, ('.tach-story-run', .44)), (9, ('.tach-story-run', .44))], [(.4, 1.6, '#brew', 5, 1), (1.9, 3.1, '#brew', 1, 4)]),
        dai=(20, [(0, 0), (4.6, 0), (6, ('.tach-story-run', 0)), (12, ('.tach-story-run', .44)), (12.6, ('.tach-story-run', .44)), (20, 1e3)],
             [(.8, 2.2, '#brew', 5, 1), (2.6, 4, '#brew', 1, 4)])),
}
# Trong thư viện, thanh điều khiển của khung xem không thuộc về mẫu nên ẩn khi quay.
CSS = 'html{scrollbar-width:none;scroll-behavior:auto!important}.demo-bar{display:none!important}main{padding-top:0!important}.ca-phe.tach-native{--cao:100svh!important}'


def em(t):
    return t * t * (3 - 2 * t)


def main():
    a = argparse.ArgumentParser()
    a.add_argument('may')
    a.add_argument('mau', choices=list(MAU))
    a.add_argument('--dai')
    a = a.parse_args()
    m = MAU[a.mau]
    giay, moc, viec = m['dai' if a.dai else 'ngan']
    w, h = (1920, 1080) if a.dai else (1280, 720)
    with sync_playwright() as p:
        b = p.chromium.launch(channel='chrome', headless=True, args=['--enable-gpu', '--ignore-gpu-blocklist', '--use-angle=d3d11'])
        g = b.new_page(viewport={'width': 1600, 'height': 900}, device_scale_factor=1.2)
        g.goto(a.may.rstrip('/') + '/motion-web/' + m['duong'], wait_until='load')
        g.wait_for_selector(m['cho'], state='attached')
        g.add_style_tag(content=CSS)
        g.evaluate("document.activeElement?.blur()")
        # Lướt một lượt để ảnh tải lười có mặt trước khi quay
        cao = g.evaluate('document.documentElement.scrollHeight')
        for y in range(0, cao, 700):
            g.evaluate("y=>scrollTo({top:y,behavior:'instant'})", y)
            g.wait_for_timeout(60)
        g.evaluate("scrollTo({top:0,behavior:'instant'})")
        g.wait_for_timeout(3200)
        cho = lambda v: v * 900 if not isinstance(v, tuple) else g.evaluate("([s,k])=>{const e=document.querySelector(s),r=e.getBoundingClientRect();return r.top+scrollY+k*r.height}", list(v))
        moc = [(t, min(cho(v), cao - 900)) for t, v in moc]

        def chup():
            return Image.open(io.BytesIO(g.screenshot(type='jpeg', quality=92))).convert('RGB')

        if not a.dai:
            im = chup()
            if m['poster']:
                im.resize((1280, 720), Image.LANCZOS).save(os.path.join(G, m['poster']), quality=82, method=6)
        ra = a.dai or os.path.join(G, m['ra'])
        q = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', '%dx%d' % (w, h), '-r', str(FPS), '-i', '-', '-an', '-c:v', 'libx264',
                              '-crf', '21' if a.dai else '26', '-preset', 'slow', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', ra], stdin=subprocess.PIPE)
        xong = set()
        for i in range(int(giay * FPS)):
            t = i / FPS
            for (x, yx), (c, yc) in zip(moc, moc[1:]):
                if x <= t < c and yx != yc:
                    g.evaluate("y=>scrollTo({top:y,behavior:'instant'})", yx + (yc - yx) * em((t - x) / (c - x)))
            for k, v in enumerate(viec):
                if len(v) == 2 and t >= v[0] and k not in xong:
                    xong.add(k)
                    g.evaluate(BAM, v[1])
                elif len(v) == 5 and v[0] <= t <= v[1] + 1 / FPS:
                    g.evaluate(KEO, [v[2], v[3] + (v[4] - v[3]) * em(min(1, (t - v[0]) / (v[1] - v[0])))])
            g.evaluate(NHICH, 1000 / FPS)
            im = chup()
            q.stdin.write((im if im.size == (w, h) else im.resize((w, h), Image.LANCZOS)).tobytes())
        q.stdin.close()
        if q.wait():
            raise SystemExit('ffmpeg lỗi')
        b.close()
    print(a.mau, os.path.getsize(ra) // 1024, 'KB', giay, 'giây')


if __name__ == '__main__':
    main()
