"""python xuat-phim.py <thư mục phim gốc> <thư mục ảnh gốc> [tach|bep] — cắt đoạn phim quay thật thành tấm khung cho cảnh cuộn.
Phim gốc tải từng tệp theo link trong nguon.json, đặt tên <mã>.mp4. Không đưa phim gốc vào repo."""
import os, subprocess, sys
import numpy as np
from PIL import Image, ImageFilter

P, R = sys.argv[1], sys.argv[2]
CHON = sys.argv[3:]
sys.argv = [sys.argv[0], R]
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from importlib import import_module
X = import_module('xuat-anh')
W, H, COT, HANG = 960, 540, 3, 3


def khung(ma, a, b, n, cx, cy, k, chinh):
    """n khung cách đều từ giây a tới giây b, cắt 16:9 quanh (cx, cy) rồi chỉnh màu."""
    ra = []
    for i in range(n):
        t = a + (b - a) * i / (n - 1)
        r = subprocess.run(['ffmpeg', '-v', 'error', '-ss', '%.3f' % t, '-i', os.path.join(P, ma + '.mp4'), '-frames:v', '1', '-f', 'image2pipe', '-c:v', 'bmp', '-'], capture_output=True, check=True)
        import io
        ra.append(X.mau(X.cat(Image.open(io.BytesIO(r.stdout)).convert('RGB'), 1280, 720, cx, cy, k), **chinh))
    return ra


def tam(ds, ra, q=66):
    """Xếp 9 khung một tấm; bản -sm cho điện thoại."""
    for duoi, w, h, qq in (('', W, H, q), ('-sm', 560, 315, q - 4)):
        for t in range(0, len(ds), COT * HANG):
            nhom = ds[t:t + COT * HANG]
            s = Image.new('RGB', (w * COT, h * -(-len(nhom) // COT)))
            for i, f in enumerate(nhom):
                s.paste(f.resize((w, h), Image.LANCZOS), (i % COT * w, i // COT * h))
            X.ghi(s, '%s-%d%s.webp' % (ra, t // (COT * HANG), duoi), qq)


def anh(im, ra, c, q=80):
    X.ghi(X.cat(im, 1440, 810, *c), ra + '.webp', q)
    X.ghi(X.cat(im, 720, 405, *c), ra + '-sm.webp', q - 4)


def mo_nhan(im, o):
    """Làm mờ nhãn hiệu nhỏ in trên đồ vật trong ô (x0, y0, x1, y1)."""
    a, b, c, d = (round(v * s) for v, s in zip(o, im.size * 2))
    v = im.crop((a, b, c, d)).filter(ImageFilter.GaussianBlur(26))
    m = Image.new('L', v.size, 0)
    m.paste(255, (14, 14, v.width - 14, v.height - 14))
    im.paste(v, (a, b), m.filter(ImageFilter.GaussianBlur(9)))
    return im


def tach():
    B = 'food/tach-story/'
    dau = mo_nhan(X.lay('t-pheu'), (.60, .60, .68, .675))
    dau = X.mau(dau, am=.03, lanh=.5, sang=1.06)
    giot = X.mau(X.lay('t-quay'), am=.06, lanh=.4, sang=.98, tuong=-.1)
    rot = X.mau(X.lay('t-tren'), am=.04, lanh=.5, sang=.8, tuong=.25)
    coc = khung('cf-cup', .15, 4.5, 27, .56, .5, .94, dict(am=.05, lanh=.3, sang=1.18))
    anh(dau, B + 'dau', (.52, .5, .98))
    anh(giot, B + 'buoc-1', (.68, .55, .8))
    anh(rot, B + 'buoc-0', (.45, .55, .96))
    anh(coc[9], B + 'buoc-2', (.5, .5, 1))
    tam(coc, B + 'rot-tach', 70)
    X.ghi(X.cat(dau, 640, 360, .52, .5, .98), 'assets/tach-native-card.webp', 80)
    X.phim([(dau, (.5, .5, 1), (.56, .5, .82)), (rot, (.45, .55, .96), (.5, .5, .74)), (coc[9], (.5, .5, 1), (.55, .45, .86))], 'assets/tach-native-card.mp4', 768, 432, 2.2)


def bep():
    B = 'food/bep-camera/'
    bot = khung('pz-bot', 1.1, 3.6, 18, .4, .42, .8, dict(am=.07, lanh=.45, sang=1.2, tuong=.3))
    ban = khung('pz-can', 1, 9.5, 18, .5, .5, .97, dict(am=.05, lanh=.35, sang=1.06, tuong=.1))
    lay = khung('pz-lay', 3.3, 7.3, 27, .5, .45, .9, dict(am=.05, lanh=.35, sang=1.1, tuong=.1))
    for i, (ten, ds, giua) in enumerate((('bot', bot, 9), ('ban', ban, 6), ('lay', lay, 12))):
        tam(ds, B + ten, 62)
        anh(ds[giua], B + 'buoc-%d' % i, (.5, .5, 1))


if __name__ == '__main__':
    for k in CHON or ('tach', 'bep'):
        globals()[k]()
        print('xong', k)
