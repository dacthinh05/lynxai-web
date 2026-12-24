"""python xuat-web.py <thư mục PNG đã dựng> — cắt cỡ, nén WebP và ghép phim xem trước của Hạt Đậm.
Ảnh poster của Lối R1, phim xem trước của Lối R1 là ảnh chụp chính trang mẫu."""
import os, subprocess, sys
from PIL import Image

G = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
R = sys.argv[1]
B = os.path.join(G, 'bo-suu-tap')


def lay(n):
    return Image.open(os.path.join(R, n + '.png')).convert('RGB')


def cat(im, w, h, cx=.5, cy=.5, k=1.0):
    """Cắt đúng tỉ lệ w:h quanh (cx, cy), k<1 là lại gần."""
    W, H = im.size
    s = min(W / w, H / h) * k
    x = min(max(cx * W - w * s / 2, 0), W - w * s)
    y = min(max(cy * H - h * s / 2, 0), H - h * s)
    return im.resize((w, h), Image.LANCZOS, (x, y, x + w * s, y + h * s))


def ghi(im, p, q=84):
    im.save(os.path.join(G, p), 'WEBP', quality=q, method=6)


def ffmpeg(ra, fps, crf=24):
    return subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', '832x468', '-r', str(fps), '-i', '-', '-an',
                             '-c:v', 'libx264', '-crf', str(crf), '-preset', 'slow', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', ra], stdin=subprocess.PIPE)


def dong(p, ten):
    p.stdin.close()
    if p.wait():
        raise SystemExit('ffmpeg lỗi: ' + ten)


kin = lay('kinh-kin')
ghi(cat(kin, 1440, 960), 'bo-suu-tap/kinh-kin/mach-02.webp')


for i in range(3):
    ghi(lay('can-%d' % (i + 1)), 'bo-suu-tap/kinh-kin/chi-tiet-%d.webp' % (i + 1))

# Kín Studio: 9 tổ hợp x 17 góc, ảnh bìa và phim xem trước
os.makedirs(os.path.join(B, 'kinh-kin', 'xoay'), exist_ok=True)
for g in ('man', 'reu', 'than'):
    for t in ('trong', 'ghi', 'mat'):
        for n in range(17):
            ten = '%s-%s-%02d' % (g, t, n)
            ghi(lay(ten), 'bo-suu-tap/kinh-kin/xoay/%s.webp' % ten, 80)
ghi(cat(kin, 960, 540, .44, .62, .86), 'bo-suu-tap/kinh-kin/poster.webp')
p = ffmpeg(os.path.join(B, 'kinh-kin', 'preview.mp4'), 24, 22)
for i in range(144):
    p.stdin.write(lay('phim-%03d' % i).tobytes())
dong(p, 'kinh-kin')
