"""python xuat-anh-moi-dau.py <thư mục ảnh gốc> [<thư mục khác> ...] [--chi co,vai] — cắt và chỉnh ấm ảnh của mẫu Mỏi Đâu.
Tìm ảnh theo mã trong tên tệp, có nhiều cỡ thì lấy bản to nhất, nên thả bản lớn vào thư mục rồi chạy lại là xong.
Mỗi ảnh ra ba tệp: <tên>-nho.webp rộng 900, -vua.webp rộng 1600, -lon.webp rộng tối đa 2400. Không phóng to, không vẽ thêm."""
import glob, os, sys
import numpy as np
from PIL import Image

RA = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'bo-suu-tap', 'moi-dau', 'anh')
# tên: mã ảnh gốc, khung cắt (tỉ lệ trái, trên, phải, dưới), nhân từng kênh màu, độ sáng
ANH = {
    'mo': ('3184610', (0, 0, 1, 1), (1, 1, 1), 1.06),
    'tra': ('7807229', (0, .04, 1, 1), (1.15, .95, .74), 1.06),
    'co': ('2333200', (0, .17, 1, 1), (1.17, .95, .70), 1.2),
    'vai': ('389716', (0, 0, 1, 1), (1, .99, .95), 1.02),
    'lung': ('389727', (0, 0, 1, 1), (1.02, .98, .90), 1.12),
    'tay': ('1327811', (0, 0, 1, 1), (1.0, .86, .64), .80),
    'gay': ('2333207', (0, 0, 1, .97), (1.08, .97, .82), 1.08),
    'tui': ('389717', (0, 0, .955, .97), (1, .99, .95), 1.02),
    'chan': ('chan', (0, 0, 1, 1), (1, .98, .96), .95),
    'nen': ('3065578', (0, .13, .415, .885), (1, .97, .92), .95),   # chỉ nến, tay thợ và bàn chân
}
a = sys.argv[1:]; chi = a.pop(a.index('--chi') + 1).split(',') if '--chi' in a else list(ANH); a = [x for x in a if x != '--chi']
os.makedirs(RA, exist_ok=True)
for ten in chi:
    ma, khung, kenh, sang = ANH[ten]
    co = [f for d in a for f in glob.glob(os.path.join(d, '*.jp*g')) if (os.path.splitext(os.path.basename(f))[0] == ma if not ma.isdigit() else ma in os.path.basename(f))]
    if not co: sys.exit(f'thiếu ảnh gốc {ma} cho {ten}')
    im = max((Image.open(f) for f in co), key=lambda i: i.width); goc = im.width; im = im.convert('RGB')
    im = im.crop([round(v * im.size[i % 2]) for i, v in enumerate(khung)])
    x = np.clip(np.asarray(im, 'f') / 255 * np.array(kenh, 'f'), 0, 1) ** (1 / sang)
    x = x + .10 * (x - .5) * (1 - np.abs(2 * x - 1)); im = Image.fromarray((np.clip(x, 0, 1) * 255 + .5).astype('uint8'))
    for duoi, r in (('nho', 900), ('vua', 1600), ('lon', 2400)):
        if duoi == 'vua' and ten == 'nen': continue   # ảnh đứng, bản cắt chỉ rộng 1536
        r = min(r, im.width); b = im.resize((r, round(im.height * r / im.width)), Image.LANCZOS); f = os.path.join(RA, f'{ten}-{duoi}.webp'); b.save(f, 'WEBP', quality=80, method=5)
        print(os.path.basename(f), b.size, os.path.getsize(f) // 1000, 'KB', f'gốc rộng {goc}', flush=True)
