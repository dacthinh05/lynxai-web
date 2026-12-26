"""python kiem/phim-ke.py [--goc http://127.0.0.1:8472/motion-web/]
Mỗi thẻ ngoài kệ chạy một phim ke/<mẫu>.mp4 và chờ bằng ảnh ke/<mẫu>.webp, quay bằng nguon-anh/quay-phim-ke.py.
Báo trượt khi: phim hoặc ảnh thiếu, thừa, quá nặng; phim không phải 5 tới 8 giây, không phải 16:9, còn tiếng;
thẻ trong màn hình không chạy; thẻ đã cuộn đi mà phim vẫn chạy hoặc vẫn giữ tệp; giảm chuyển động hay tiết kiệm dữ liệu mà vẫn tải phim.
Thẻ .rieng là trang làm cho một tiệm thật, chỉ có ảnh bìa tĩnh nên không xét ở đây.
Cần Playwright cho Python, Chrome và ffprobe."""
import argparse, json, os, subprocess, sys
from playwright.sync_api import sync_playwright

KE = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'ke')
PHIM, ANH = 400 * 1024, 70 * 1024
AN = {'ca-phe', 'gom'}  # mẫu đã rút khỏi kệ nhưng giữ tệp phim
THE = """()=>[...document.querySelectorAll('.tile:not(.rieng)')].map(t=>{const v=t.querySelector('video'),b=t.getBoundingClientRect();
return {ma:t.dataset.id,trong:b.top>=60&&b.bottom<=innerHeight,xa:b.bottom<-innerHeight||b.top>innerHeight*2,chay:!v.paused,giu:v.hasAttribute('src')}})"""


def soi(ma):
    r = []
    for duoi, tran in ('mp4', PHIM), ('webp', ANH):
        p = os.path.join(KE, ma + '.' + duoi)
        if not os.path.exists(p):
            r.append('%s.%s: chưa có' % (ma, duoi))
        elif os.path.getsize(p) > tran:
            r.append('%s.%s: nặng %d KB, quá %d KB' % (ma, duoi, os.path.getsize(p) // 1024, tran // 1024))
    p = os.path.join(KE, ma + '.mp4')
    if os.path.exists(p):
        k = json.loads(subprocess.run(['ffprobe', '-v', 'error', '-show_streams', '-of', 'json', p], capture_output=True, text=True, check=True).stdout)['streams']
        v = next(x for x in k if x['codec_type'] == 'video')
        if len(k) > 1:
            r.append(ma + ': phim còn đường tiếng')
        if not 5 <= float(v['duration']) <= 8:
            r.append('%s: dài %.1f giây' % (ma, float(v['duration'])))
        if abs(v['width'] / v['height'] - 16 / 9) > .01:
            r.append('%s: khung %dx%d' % (ma, v['width'], v['height']))
    return r


def main():
    a = argparse.ArgumentParser()
    a.add_argument('--goc', default='http://127.0.0.1:8472/motion-web/')
    a = a.parse_args()
    loi = []
    with sync_playwright() as p:
        b = p.chromium.launch(channel='chrome')
        for w, h in (1440, 900), (390, 844):
            g = b.new_page(viewport={'width': w, 'height': h}, is_mobile=w < 800, has_touch=w < 800)
            g.goto(a.goc, wait_until='load', timeout=60000)
            ds = [x['ma'] for x in g.evaluate(THE)]
            for y in (0, 1500, 0):
                g.evaluate("y=>scrollTo({top:y,behavior:'instant'})", y)
                g.wait_for_timeout(6000)
                for x in g.evaluate(THE):
                    if x['trong'] and not x['chay']:
                        loi.append('%d, cuộn %d: %s trong màn hình mà không chạy' % (w, y, x['ma']))
                    if x['xa'] and (x['chay'] or x['giu']):
                        loi.append('%d, cuộn %d: %s đã đi xa mà chưa nhả phim' % (w, y, x['ma']))
            g.close()
        for ten in 'giảm chuyển động', 'tiết kiệm dữ liệu':
            c = b.new_context(viewport={'width': 1440, 'height': 900}, reduced_motion='reduce' if ten[0] == 'g' else 'no-preference')
            if ten[0] == 't':
                c.add_init_script("Object.defineProperty(navigator,'connection',{value:{saveData:true}})")
            g = c.new_page()
            tai = []
            g.on('request', lambda r: tai.append(r.url) if '.mp4' in r.url else None)
            g.goto(a.goc, wait_until='load', timeout=60000)
            g.wait_for_timeout(2500)
            if tai:
                loi.append('%s: vẫn tải %d phim' % (ten, len(tai)))
            c.close()
        b.close()
    for m in ds:
        loi += soi(m)
    loi += [x + ': không thẻ nào dùng' for x in sorted(os.listdir(KE)) if x.rsplit('.', 1)[0] not in AN.union(ds)]
    tong = sum(os.path.getsize(os.path.join(KE, m + '.mp4')) for m in ds if os.path.exists(os.path.join(KE, m + '.mp4')))
    print('\n'.join(['TRƯỢT ' + x for x in loi] + ['%d phim, tổng %d KB, %d trượt' % (len(ds), tong // 1024, len(loi))]))
    return 1 if loi or not ds else 0


if __name__ == '__main__':
    sys.stdout.reconfigure(encoding='utf-8')
    sys.exit(main())
