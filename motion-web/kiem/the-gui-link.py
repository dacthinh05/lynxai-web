"""python motion-web/kiem/the-gui-link.py [--goc <thư mục kho>]
Khách nhận link qua Zalo, Facebook thấy ảnh nào là do thẻ og:image. Mọi trang công khai trong kho phải có thẻ đó, trỏ tới ảnh có thật trong kho,
đúng cỡ đã khai, dưới 300 KB. Trả mã 1 nếu có trang trượt. Chỉ cần Python, không cần trình duyệt."""
import argparse, re, struct, sys
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import unquote

SITE = 'https://lynxai.vn/'
BO_QUA = ('404.html',)  # trang báo lỗi
CHO = set()  # đường dẫn trang đang có người sửa; gắn thẻ xong thì xóa khỏi đây
CAN = ('og:title', 'og:description', 'og:url', 'og:image', 'og:image:width', 'og:image:height', 'og:image:alt', 'twitter:card', 'twitter:image')
NANG = 300 * 1024


class The(HTMLParser):
    def __init__(self):
        super().__init__()
        self.co = {}

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        ten = a.get('property') or a.get('name') or ''
        if tag == 'meta' and ten.startswith(('og:', 'twitter:')):
            self.co.setdefault(ten, []).append(a.get('content') or '')


def co_anh(p):
    b = p.read_bytes()
    if b[:8] == b'\x89PNG\r\n\x1a\n':
        return struct.unpack('>II', b[16:24])
    i = 2
    while b[:2] == b'\xff\xd8' and i + 9 < len(b):
        if 0xC0 <= b[i + 1] <= 0xCF and b[i + 1] not in (0xC4, 0xC8, 0xCC):
            return struct.unpack('>HH', b[i + 5:i + 9])[::-1]
        i += 2 + struct.unpack('>H', b[i + 2:i + 4])[0]
    return None


def soi(goc, p):
    t = The()
    t.feed(p.read_text(encoding='utf-8'))
    loi = ['thiếu ' + k for k in CAN if not (t.co.get(k) or [''])[0].strip()]
    loi += [k + ' ghi hai lần' for k in ('og:image', 'og:title', 'og:url') if len(t.co.get(k, [])) > 1]
    for k in ('og:image', 'twitter:image'):
        for u in t.co.get(k, []):
            if not u.startswith(SITE):
                loi.append(f'{k} phải bắt đầu bằng {SITE}: {u}')
                continue
            anh = goc / unquote(u[len(SITE):].split('?')[0])
            if not anh.is_file():
                loi.append(f'{k}: không có tệp {anh.relative_to(goc).as_posix()}')
                continue
            khai = tuple((t.co.get('og:image:' + c) or ['?'])[0] for c in ('width', 'height'))
            that = co_anh(anh)
            if k == 'og:image' and that and tuple(map(str, that)) != khai:
                loi.append(f'{anh.name} cỡ {that[0]}x{that[1]}, thẻ khai {khai[0]}x{khai[1]}')
            if k == 'og:image' and anh.stat().st_size > NANG:
                loi.append(f'{anh.name} nặng {anh.stat().st_size // 1024} KB, quá {NANG // 1024} KB')
    return loi


def main():
    a = argparse.ArgumentParser()
    a.add_argument('--goc', type=Path, default=Path(__file__).resolve().parents[2])
    goc = a.parse_args().goc.resolve()
    trang = [p for p in sorted(goc.rglob('*.html')) if not any(x.startswith('.') for x in p.relative_to(goc).parts) and not p.relative_to(goc).as_posix().startswith(BO_QUA)]
    truot = 0
    for p in trang:
        ten, loi = p.relative_to(goc).as_posix(), soi(goc, p)
        if loi and ten in CHO:
            print('CHỜ  ', ten, '|', 'người đang sửa mẫu sẽ gắn thẻ')
        elif loi:
            truot += 1
            print('TRƯỢT', ten, '|', '; '.join(loi))
    if len(trang) < 40:
        sys.exit(f'Chỉ thấy {len(trang)} trang, sai thư mục kho?')
    print(f'{len(trang)} trang, {truot} trượt')
    sys.exit(1 if truot else 0)


if __name__ == '__main__':
    main()
