"""python xuat-anh.py <thư mục ảnh gốc> [mẫu] — cắt, chỉnh màu và nén ảnh chụp thật cho các mẫu.
Ảnh gốc tải theo link trong nguon.json, đặt tên <mã>.jpg."""
import os, subprocess, sys
import numpy as np
from PIL import Image, ImageFilter

G = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
R = sys.argv[1]
CHON = sys.argv[2:]


def lay(n):
    return Image.open(os.path.join(R, n + '.jpg')).convert('RGB')


def mau(im, am=0, lanh=1.0, sang=1.0, sac=1.0, tuong=0.0):
    """am: đẩy ấm; lanh: giữ bao nhiêu sắc xanh lam; sang, sac: độ sáng và độ đậm màu; tuong: tương phản."""
    a = np.asarray(im, 'f') / 255
    x = a.max(2)
    d = x - a.min(2)
    lam = np.clip((a[..., 2] - np.maximum(a[..., 0], a[..., 1] * .82)) / (d + 1e-4), 0, 1)[..., None]
    xam = (a @ np.array([.3, .59, .11], 'f'))[..., None]
    k = (1 - lam * (1 - lanh)) * sac
    a = xam + (a - xam) * k
    a = a * np.array([1 + am, 1 + am * .25, 1 - am], 'f') * sang
    a = np.clip(a, 0, 1)
    a = a + tuong * (a - .5) * (1 - np.abs(2 * a - 1))
    return Image.fromarray((np.clip(a, 0, 1) * 255 + .5).astype('uint8'))


def cat(im, w, h, cx=.5, cy=.5, k=1.0):
    """Cắt đúng tỉ lệ w:h quanh (cx, cy); k < 1 là lại gần."""
    W, H = im.size
    s = min(W / w, H / h) * k
    x = min(max(cx * W - w * s / 2, 0), W - w * s)
    y = min(max(cy * H - h * s / 2, 0), H - h * s)
    return im.resize((w, h), Image.LANCZOS, (x, y, x + w * s, y + h * s))


def cat_goc(im, w, h, *c):
    """Như cat(), nhưng không phóng to: ô cắt nhỏ hơn cỡ đòi thì giữ đúng số điểm ảnh gốc."""
    k = c[2] if len(c) > 2 else 1
    s = min(im.width / w, im.height / h) * k
    if s < 1:
        w, h = round(w * s), round(h * s)
    return cat(im, w, h, *c)


def vung(im, w, h, x0, y0, x1):
    """Cắt từ (x0, y0) tới cạnh phải x1 (tỉ lệ 0..1), giữ tỉ lệ w:h."""
    W, H = im.size
    return im.resize((w, h), Image.LANCZOS, (x0 * W, y0 * H, x1 * W, y0 * H + (x1 - x0) * W * h / w))


def dim(im, o):
    """Hạ sáng kim loại bóng trong các ô (x0, y0, x1, y1), để nó không bắt mắt hơn chủ thể."""
    W, H = im.size
    for x0, y0, x1, y1 in o:
        b = (round(x0 * W), round(y0 * H), round(x1 * W), round(y1 * H))
        a = np.asarray(im.crop(b), 'f') / 255
        k = np.clip((a[..., 2:] - .22) / .2, 0, 1)
        im.paste(Image.fromarray((np.clip(a * (1 - .55 * k), 0, 1) * 255).astype('uint8')), b[:2])


def ghi(im, p, q=80):
    p = os.path.join(G, p)
    os.makedirs(os.path.dirname(p), exist_ok=True)
    im.save(p, 'WEBP', quality=q, method=6)


def phim(canh, ra, w=832, h=468, giay=2.2, fps=24):
    """Phim thẻ: mỗi ảnh lại gần chậm rồi tan sang ảnh sau. canh: [(ảnh, (cx, cy, k đầu), (cx, cy, k cuối))]."""
    p = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', '%dx%d' % (w, h), '-r', str(fps), '-i', '-', '-an', '-c:v', 'libx264',
                          '-crf', '25', '-preset', 'slow', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', os.path.join(G, ra)], stdin=subprocess.PIPE)
    n, m = round(giay * fps), round(.5 * fps)

    def khung(i, t):
        im, a, b = canh[i % len(canh)]
        t = t / (n + m)
        return np.asarray(cat(im, w, h, *(u + (v - u) * t for u, v in zip(a, b))), 'f')

    for i in range(len(canh)):
        for t in range(n):
            f = khung(i, t + m)
            if t >= n - m:
                q = (t - n + m) / m
                f = f * (1 - q) + khung(i + 1, t - n + m) * q
            p.stdin.write((f + .5).astype('uint8').tobytes())
    p.stdin.close()
    if p.wait():
        raise SystemExit('ffmpeg lỗi: ' + ra)


def gom_moc():
    B = 'bo-suu-tap/gom-moc/'
    dau = mau(lay('g-ban-xoay'), am=.0, sang=.95, sac=.9, tuong=.12)
    xep = mau(lay('g-xep'), am=.05, lanh=.25, sang=1.08)
    bat = {n: mau(lay('g-' + n), am=.02, sang=s) for n, s in (('b20', 1), ('b16', 1.12), ('b3', 1), ('b12', .92), ('b19', .9))}
    ghi(cat_goc(dau, 1600, 1068), B + 'poster.webp')
    ghi(cat(dau, 720, 480), B + 'poster-sm.webp', 76)
    # bước 0 là phim, bìa và phim xem trước cũng lấy từ phim: xuat-phim-tua.py
    for i, (im, c, v) in enumerate(((xep, (.52, .5, 1), (.45, .5, 1)), (bat['b12'], (.5, .52, .8), (.5, .52, 1))), 1):
        ghi(cat_goc(im, 1920, 1080, *c), B + 'media/buoc-%d-d.webp' % i)
        ghi(cat_goc(im, 1000, 1000, *v), B + 'media/buoc-%d-m.webp' % i, 80)
    for ten, im, c in (('van', bat['b20'], (.5, .56, .42)), ('mep', bat['b12'], (.44, .42, .36)), ('chan', bat['b16'], (.5, .74, .42))):
        ghi(cat_goc(im, 800, 533, *c), B + 'media/can-%s.webp' % ten, 80)
    for i, (n, c) in enumerate((('b20', (.5, .52, .92)), ('b16', (.5, .55, 1)), ('b3', (.5, .55, .9)), ('b12', (.5, .57, .82)), ('b19', (.5, .57, .9)))):
        ghi(cat_goc(bat[n], 1440, 1200, *c), B + 'media/mon-%d.webp' % i, 80)
        ghi(cat(bat[n], 160, 160, c[0], c[1], c[2] * .95), B + 'media/mon-%d-nho.webp' % i, 74)


def gian():
    # chỉnh cho ba ảnh cùng một buổi chạng vạng: xanh lam dịu, đèn vàng ấm
    nha = mau(Image.open(os.path.join(G, 'assets/house4.webp')).convert('RGB'), am=.02, sang=1.04)
    phong = mau(lay('n-phong2'), am=-.02, sang=1.06, sac=.82)
    ho = mau(lay('n-ho'), am=.03, lanh=.62, sang=1.08, sac=.86)
    for i, (im, c) in enumerate(((nha, (.5, .5)), (phong, (.5, .5)), (ho, (.5, .62)))):
        ghi(cat(im, 1400, 933, *c), 'assets/nhavuon%d.webp' % i, 80)
        ghi(cat(im, 700, 467, *c), 'assets/nhavuon%d-sm.webp' % i, 76)
    ghi(cat(nha, 896, 504, .5, .55), 'assets/feature-gian.webp', 80)
    phim([(nha, (.5, .55, 1), (.42, .55, .8)), (phong, (.5, .55, .82), (.5, .5, 1)), (ho, (.5, .62, 1), (.5, .6, .84))], 'assets/clip-gian.mp4', 896, 504, 2.4)


def stillwild():
    # ba lúc trong một chuyến nghỉ, cùng tông rừng tối: hiên, trong nhà, mặt hồ
    hien = mau(lay('w-hien'), am=.02, sang=1.1)
    coc = mau(lay('w-coc'), am=.04, sang=1.45)
    dim(hien, ((.555, .47, .592, .505), (.555, .588, .592, .622)))
    # góc trái ảnh hồ gốc: nhà thuyền là điểm nhìn chính, không dính sợi cáp vắt ngang mặt hồ
    goc = mau(lay('w-ho'), am=.04, lanh=.5, sang=1.12, sac=.88)
    ho = vung(goc, 1600, 1067, 0, .37, .30)
    chieu = mau(lay('w-chieu'), am=.01, sang=.84, sac=.8)
    for ten, im in (('hien', hien), ('coc', coc)):
        ghi(cat(im, 1800, 1200), 'assets/stillwild-%s.webp' % ten, 78)
    ghi(ho, 'assets/stillwild-ho.webp', 66)
    for ten, im, x in (('hien', hien, .535), ('coc', coc, .62)):
        ghi(cat(im, 720, 1280, x, .5), 'assets/stillwild-%s-doc.webp' % ten, 74)
    ghi(vung(goc, 720, 1280, .125, .33, .265), 'assets/stillwild-ho-doc.webp', 64)
    for ten, im, c in (('chieu', chieu, (.4, .62, .86)), ('coc', coc, (.62, .6, .8))):
        ghi(cat(im, 840, 542, *c), 'assets/stillwild-the-%s.webp' % ten, 68)
    ghi(vung(goc, 840, 542, .07, .41, .30), 'assets/stillwild-the-ho.webp', 72)
    ghi(cat(hien, 1050, 630, .52, .5), 'assets/stillwild-poster.webp', 80)
    ghi(cat(hien, 832, 468, .52, .5), 'assets/stillwild-cinematic-poster.webp', 80)
    phim([(hien, (.52, .5, 1), (.534, .54, .6)), (coc, (.6, .6, .85), (.5, .5, 1)), (ho, (.65, .48, .8), (.55, .5, 1))], 'assets/stillwild.mp4', giay=2.4)


def noi_phong(im, w, h, x, y, s):
    """Đặt ảnh chụp trên phông trơn vào khung w x h: ảnh cao s x h, góc trái trên ở (x, y). Phông được nối dài từ rìa ảnh, mép hòa mềm."""
    c = round(h * s)
    im = im.resize((round(im.width * c / im.height), c), Image.LANCZOS)
    x, y, r = round(x * w), round(y * h), 40
    # phông trống: lấy màu phông quanh vật rồi phủ kín chỗ có vật, để màu vật không kéo thành vệt ra ngoài
    nho = np.asarray(im.resize((160, round(160 * im.height / im.width)), Image.BOX), 'f')
    trong = ((nho[..., 0] - nho[..., 2]) < 38).astype('f')
    g = np.exp(-np.arange(-33, 34) ** 2 / 242.)
    lam = lambda v: np.apply_along_axis(np.convolve, 1, np.apply_along_axis(np.convolve, 0, np.pad(v, 33, 'edge'), g, 'valid'), g, 'valid')
    d = lam(trong) + 1e-6
    phong = np.stack([np.asarray(Image.fromarray((lam(nho[..., k] * trong) / d).astype('f')).resize(im.size, Image.BICUBIC), 'f') for k in range(3)], 2)
    a = np.pad(phong, ((max(0, y), max(0, h - y - im.height)), (max(0, x), max(0, w - x - im.width)), (0, 0)), 'edge')
    nen = Image.fromarray((a + np.random.default_rng(3).normal(0, 1.1, a.shape[:2] + (1,))).clip(0, 255).astype('uint8'))
    m = Image.new('L', im.size, 0)
    m.paste(255, (r, r, im.width - r, im.height - r))
    nen.paste(im, (max(0, x), max(0, y)), m.filter(ImageFilter.GaussianBlur(r / 2.2)))
    return nen.crop((max(0, -x), max(0, -y), max(0, -x) + w, max(0, -y) + h))


def afterlight():
    # cùng một lọ thủy tinh, ba góc chụp trên phông trắng, đưa về một tông kem
    def am(n):
        a = np.asarray(lay(n), 'f') * np.array([1.0, .966, .9], 'f')
        # phông về đúng một sắc kem, chỉ giữ sáng tối; không thì nén WebP để lại dải ngả hồng, ngả xanh
        k = np.clip((a[..., :1] - a[..., 2:] - 34) / 22, 0, 1)
        xam = (a @ np.array([.3, .59, .11], 'f'))[..., None] * np.array([1.029, .994, .953], 'f')
        return Image.fromarray((a * k + xam * (1 - k)).clip(0, 255).astype('uint8'))

    dung, xoay, nam = am('a-dung'), am('a-xoay'), am('a-nam')
    can = noi_phong(xoay, 1800, 1200, .3, -.8, 2)
    for ten, im in (('dung', noi_phong(dung, 2100, 1400, .5, .1, .78)), ('can', can), ('nam', noi_phong(nam, 2100, 1400, .32, .13, .76))):
        ghi(im, 'assets/afterlight-%s.webp' % ten, 82)
    for ten, im in (('dung', noi_phong(dung, 900, 1600, .06, .06, .66)), ('can', vung(xoay, 900, 1600, .2, .3, .72)), ('nam', noi_phong(nam, 900, 1600, -.08, .14, .52))):
        ghi(im, 'assets/afterlight-%s-doc.webp' % ten, 80)
    ghi(vung(dung, 840, 542, .16, .05, .84), 'assets/afterlight-the-nut.webp', 80)
    ghi(vung(dung, 840, 542, .1, .52, .62), 'assets/afterlight-the-cat.webp', 80)
    bia = noi_phong(dung, 1800, 1050, .3, .03, .94)
    ghi(cat(bia, 1050, 630, .5, .5), 'assets/afterlight-poster.webp', 82)
    ghi(cat(bia, 832, 468, .5, .5), 'assets/afterlight-cinematic-poster.webp', 82)
    phim([(bia, (.5, .5, 1), (.5, .5, .86)), (can, (.7, .45, .7), (.75, .55, .85)), (noi_phong(nam, 1800, 1050, .15, .08, .9), (.5, .5, 1), (.5, .5, .88))], 'assets/afterlight.mp4', giay=2.4)


def hat_dam():
    B = 'bo-suu-tap/hat-dam/'
    # ba ảnh gốc sáng tối rất khác nhau: kéo về cùng nền nâu tối, ánh ấm
    tay = mau(lay('s-hat'), am=.03, sang=1.18, tuong=.1)
    chong = mau(lay('s-chong'), am=.06, lanh=.2, sang=1.3)
    manh = mau(lay('s-manh'), am=.12, lanh=0, sang=.93)
    ghi(cat_goc(tay, 1800, 1184, .5, .56), B + 'poster.webp', 78)
    ghi(cat(tay, 720, 474, .5, .56), B + 'poster-sm.webp', 74)
    # ba công đoạn, bìa và phim xem trước lấy từ phim quay: xuat-phim-tua.py
    for i, (im, c) in enumerate(((chong, (.38, .42, .72)), (tay, (.5, .6, .62)), (manh, (.55, .44, .82)))):
        ghi(cat_goc(im, 1440, 1152, *c), B + 'media/vi-%d.webp' % i, 80)


MAU = {'gom-moc': gom_moc, 'gian': gian, 'stillwild': stillwild, 'hat-dam': hat_dam, 'afterlight': afterlight}
if __name__ == '__main__':
    for k in CHON or MAU:
        MAU[k]()
        print('xong', k)
