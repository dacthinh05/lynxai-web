"""python xuat-phim-tua.py <thư mục phim gốc> <mẫu> [cảnh ... | nen | anh | the | that] — cắt phim quay thật thành video tua theo cuộn.
Phim gốc 1080p tải từ link trong THIRD-PARTY-NOTICES.md, đặt tên <mẫu>-<cảnh>.mp4, để ngoài repo. Cần ffmpeg, Pillow, numpy (thêm opencv cho cảnh có xoa).
Mỗi cảnh ra: <cảnh>-d.mp4 (1920x1080, máy tính), <cảnh>-m.mp4 (720x1080, cắt khung dọc từ chính điểm ảnh gốc, điện thoại)
và ảnh tĩnh của khung đầu <cảnh>-d.webp, <cảnh>-m.webp. Không phóng to, không làm nét.
Khung khóa dày (GOP) để trình duyệt nhảy tới khung bất kỳ mà chỉ phải giải mã vài khung.
Lệnh that xuất phim tự phát ở tốc độ thật (bảng THAT); bản tua ở bảng MAU bỏ bớt khung nên phát thẳng sẽ nhanh gấp mấy lần.
Bản đã chỉnh màu, chưa nén mất nét nằm trong <thư mục phim gốc>/ban-goc/ để nén lại (lệnh nen) hoặc so độ nét."""
import os, subprocess, sys
import numpy as np
from PIL import Image, ImageOps

G = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
W, H = 1920, 1080
DOC = 720  # bề ngang bản điện thoại; cao 1080
GOP = 8
CRF = {'d': 23, 'm': 26}  # điện thoại nhẹ hơn vì hay xem bằng 4G


def bang(sang, tuong):
    """Bảng tra độ sáng: nâng vùng giữa, không làm cháy vùng sáng; tuong > 0 tăng tương phản nhẹ."""
    x = np.linspace(0, 1, 256)
    y = 1 - (1 - x) ** sang
    return np.clip(y + tuong * (y - .5) * (1 - np.abs(2 * y - 1)), 0, 1).astype('f')


def mau(a, lut, am, sac):
    b = lut[a]
    x = (b @ np.array([.3, .59, .11], 'f'))[..., None]
    b = (x + (b - x) * sac) * np.array([1 + am, 1 + am * .25, 1 - am], 'f')
    return (np.clip(b, 0, 1) * 255 + .5).astype('uint8')


BANH = dict(sang=1.32, tuong=.12, am=.015, sac=1.06)
# cảnh: từ giây, số khung (giữ từng khung gốc, luôn ghi 24 hình/giây vì PhimCuon.keo trong phim-tu-phat.js tua theo nhịp này), tâm ngang của khung dọc, chỉnh màu (buoc=2: phim gốc 50 hình/giây, cứ hai khung lấy một;
# phim: tên phim gốc khi nhiều cảnh cắt từ một phim;
# doc: bề ngang bản điện thoại khi phim tràn hết bề ngang màn hình;
# cao: phim gốc thấp hơn 1080; xoa: khung, x, y của một biểu tượng cần xóa trên xe;
# d, m: ô cắt trái, trên, rộng, cao cho mẫu có khung phim nhỏ hơn màn hình, cũng để bỏ phụ đề và dấu kênh. Tên tác giả ghi ở THIRD-PARTY-NOTICES.md)
BEP = dict(sang=1.06, tuong=.1, am=.05, sac=1.04)
CUA_SO = dict(sang=1.06, tuong=.1, am=0, sac=1.1)
MAU = {
    'bobong': ('characters/bobong/media', {
        'tron': (10.05, 72, .40, BANH),
        'rac': (5.6, 112, .62, BANH),
        'tim': (5.0, 150, .47, BANH),
        'hop': (.3, 108, .60, dict(sang=1.2, tuong=.12, am=.005, sac=1.08)),
    }),
    'afterhours': ('afterhours/media', {
        'mo': (1.95, 82, .36, dict(sang=1.12, tuong=.12, am=0, sac=1.45)),
        'tay': (.4, 89, .45, dict(sang=1.25, tuong=.18, am=-.18, sac=1.5)),
        'den': (5.2, 115, .52, dict(sang=1, tuong=.1, am=0, sac=1, buoc=2)),
    }),
    'gom-moc': ('bo-suu-tap/gom-moc/media', {
        'buoc-0': (13.3, 106, .5, dict(sang=1.02, tuong=.08, am=.01, sac=.95, buoc=3, d=(160, 120, 1600, 900), m=(500, 60, 1000, 1000))),
    }),
    'hat-dam': ('bo-suu-tap/hat-dam/media', {
        'buoc-0': (163.9, 64, .5, dict(sang=1.3, tuong=.1, am=.03, sac=.95, buoc=2, d=(60, 64, 1600, 900), m=(420, 64, 900, 900))),
        'buoc-1': (263.6, 72, .5, dict(sang=1.25, tuong=.1, am=.05, sac=1, buoc=2, d=(60, 64, 1600, 900), m=(480, 64, 900, 900))),
        'buoc-2': (632.4, 74, .5, dict(sang=1.25, tuong=.1, am=.03, sac=.95, buoc=2, d=(60, 64, 1600, 900), m=(600, 64, 900, 900))),
    }),
    'mono': ('mono/media', {
        'deo': (.1, 80, .40, dict(CUA_SO, buoc=2)),
        'nghe': (.1, 84, .40, dict(CUA_SO, phim='roi')),
        'trong': (8.3, 48, .40, dict(CUA_SO, phim='roi')),
    }),
    # bốn phòng tập khác nhau: đưa hết về đen trắng để thành một bộ
    'pace': ('pace/media', {
        'thung': (6.5, 104, .62, dict(sac=0, am=0, sang=1.4, tuong=.35, buoc=3, doc=810)),
        'quan': (6.95, 32, .40, dict(sac=0, am=0, sang=1.2, tuong=.4, doc=810)),
        'day': (6, 76, .55, dict(sac=0, am=0, sang=3, tuong=.3, buoc=2, doc=810)),
        'ta': (.4, 84, .47, dict(sac=0, am=0, sang=1.2, tuong=.3, buoc=3, doc=810)),
    }),
    # một người mẫu, một chiếc áo, một con phố: chỉ lấy đoạn quay lưng hoặc từ vai xuống
    'ram': ('characters/ram/media', {
        'vai': (.1, 80, .27, dict(sang=1.18, tuong=.12, am=0, sac=1.05, buoc=2, m=(114, 0, 810, 1080))),
        've': (.1, 48, .42, dict(sang=1.22, tuong=.12, am=0, sac=1, m=(402, 0, 810, 1080))),
        'tay': (.1, 76, .40, dict(sang=1.12, tuong=.12, am=0, sac=1, m=(364, 0, 810, 1080))),
        'giay': (.2, 114, .40, dict(sang=1.18, tuong=.12, am=0, sac=1.05, buoc=3, m=(364, 0, 810, 1080))),
    }),
    'chao': ('characters/chao/media', {
        'ap-chao': (.2, 105, .42, dict(BEP, sang=1, buoc=7, doc=810)),
        'bep': (3, 88, .47, dict(sang=.9, tuong=.22, am=.03, sac=1.35, buoc=3, doc=810)),
        'xao': (.1, 85, .60, dict(BEP, sang=1.3, buoc=3, doc=810)),
        'bay': (1.2, 102, .70, dict(BEP, am=.07, buoc=3, doc=810)),
    }),
    # phim gốc chỉ cao 1012: giữ nguyên cả khung, trình duyệt còn phóng khoảng 7% ở màn 1920x1080
    'apex': ('apex/media', {
        'den': (.6, 84, .60, dict(sang=1.13, tuong=.05, am=0, sac=1, buoc=3, cao=1012)),
        'khoi': (.2, 96, .47, dict(sang=1.08, tuong=0, am=0, sac=1, buoc=9, cao=1012, xoa=(72, 1118, 732))),
        'noi-that': (2.6, 100, .58, dict(sang=1.07, tuong=0, am=0, sac=1, buoc=6, cao=1012)),
        'kinh': (6.5, 90, .36, dict(sang=1.19, tuong=0, am=0, sac=1, buoc=8, cao=1012)),
    }),
    'lua-bac': ('jewelry/lua-bac/media', {
        'khay': (.2, 74, .35, dict(doc=810, sang=1.4, tuong=.12, am=-.04, sac=.85, buoc=2)),
        'thu': (.2, 86, .50, dict(sang=1.32, tuong=.12, am=-.05, sac=.72, buoc=2)),
        'han': (3.2, 94, .43, dict(sang=1.03, tuong=.12, am=0, sac=.8, buoc=3)),
        'thao': (.2, 86, .50, dict(sang=.95, tuong=.08, am=-.05, sac=.72, buoc=3)),
    }),
}
# ảnh món hàng: tên, nguồn trong thư mục phim gốc (ảnh chụp, hoặc cảnh:khung trong ban-goc), ô cắt trái, trên, rộng, cao, chỉnh màu.
# Rộng tối đa 960; ô cắt nhỏ hơn thì giữ nguyên, không phóng to.
ANH = {'bobong': [('quy-bo', 'quy.jpg', 1420, 215, 1584, 1188, dict(sang=1.12, tuong=0, am=.02, sac=1.05)),
                  ('vong-tim', 'tim.jpg', 675, 1745, 1900, 1425, dict(sang=1.5, tuong=.05, am=-.02, sac=1.12)),
                  ('vong-hong', 'hop:60', 1310, 625, 600, 450, None)],
       'pace': [('lop-thung', 'thung:88', 785, 0, 810, 1080, None, 480), ('lop-day', 'day:9', 651, 0, 810, 1080, None, 480), ('lop-ta', 'ta:0', 497, 0, 810, 1080, None, 480)],
       'ram': [('doi-giay', 'giay:1', 440, 280, 600, 800, None)]}
# thẻ ở thư viện: ảnh bìa, phim xem trước, cảnh:khung làm bìa, các đoạn xem trước (cảnh, từ khung, số khung)
# ảnh thay phim khi khách tắt chuyển động: cảnh, khung nào của cảnh, tên tệp (mặc định <cảnh>-tinh.webp)
TINH = {'mono': [('deo', 34), ('nghe', 27), ('trong', 45)],
        'pace': [('thung', 88), ('quan', 5), ('day', 21), ('ta', 25)],
        'ram': [('vai', 40), ('ve', 19), ('tay', 53), ('giay', 2)],
        'chao': [('ap-chao', 57), ('bep', 28), ('xao', 36), ('bay', 43), ('bay', 101, 'bay-xong')],
        'apex': [('den', 83), ('khoi', 95), ('noi-that', 98), ('kinh', 58)],
        'lua-bac': [('khay', 31), ('thu', 4), ('han', 43), ('thao', 8)]}
# phim chạy thẳng, không tua: tên tệp, phim gốc, giây đầu, số khung, chỉnh màu
CHAY = {'pace': ('ta', 'ta', .4, 251, dict(sac=0, am=0, sang=1.2, tuong=.3))}
# phim tự phát ở tốc độ thật, dùng giây đầu và màu của bảng MAU: dài mấy giây, lặp về giây nào (ghi lại ở data-lap), khung mỗi giây, phim gốc cứ mấy khung lấy một (thêm số thứ năm: giây đầu khác bảng MAU, khi đó xuất lại cả ảnh khung đầu).
# Đoạn cuối đã trộn dần sang đoạn ngay trước điểm lặp, nên hết phim nhảy về điểm lặp là liền hình.
TRON = 1
THAT = {'apex': {'den': (10, 3, 60, 1), 'khoi': (12, 1, 60, 1), 'noi-that': (10.5, 5, 60, 1), 'kinh': (11, 2, 60, 1)},
        'chao': {'ap-chao': (9, 1, 30, 2), 'bep': (8, 1, 24, 1), 'xao': (7, 1, 24, 1), 'bay': (11.6, 1, 24, 1)},
        'afterhours': {'mo': (4.5, 1, 24, 1), 'tay': (4.2, 1, 24, 1), 'den': (9, 1, 50, 1)},
        'gom-moc': {'buoc-0': (6.6, 1, 50, 1)},
        'hat-dam': {'buoc-0': (5.3, 1, 24, 1), 'buoc-1': (6, 1, 24, 1), 'buoc-2': (6.1, 1, 24, 1)},
        'mono': {'deo': (12, 8.5, 24, 1), 'nghe': (4.6, 1, 24, 1)},
        'pace': {'thung': (9, 3, 24, 1, 12), 'quan': (5, 1, 25, 1), 'day': (6.8, 1, 24, 1), 'ta': (10.4, 1, 24, 1)},
        'ram': {'vai': (6.6, 1, 24, 1), 'tay': (3.6, 1, 24, 1), 'giay': (12, 1, 24, 1)},
        'lua-bac': {'khay': (6.3, 1, 24, 1), 'thu': (8.8, 1, 24, 1), 'han': (11, 1, 24, 1), 'thao': (11.2, 1, 24, 1)},
        'bobong': {'tron': (4.4, 1, 24, 1), 'rac': (6, 1, 24, 1), 'tim': (6.5, 1, 24, 1), 'hop': (6.5, 1, 24, 1)}}
# đoạn ngắn cho thanh kéo do khách bấm: vẫn cần khung khóa dày. Tệp, cảnh trong ban-goc, số khung
KEO = {'apex': ('can', 'den', 43), 'lua-bac': ('khay-keo', 'khay', 74)}
THE = {'bobong': ('assets/bobong.webp', 'assets/bobong.mp4', 'tim:76', (('tron', 0, 52), ('rac', 58, 52), ('tim', 40, 62), ('hop', 40, 52))),
       'afterhours': ('assets/afterhours.webp', 'assets/afterhours.mp4', 'mo:36', (('mo', 6, 70), ('tay', 20, 60), ('den', 20, 70))),
       'gom-moc': ('bia/gom-moc.webp', 'bo-suu-tap/gom-moc/preview.mp4', 'buoc-0:40', (('buoc-0', 0, 100), ('buoc-1', 0, 56), ('buoc-2', 0, 56))),
       'mono': ('assets/mono.webp', 'assets/mono.mp4', 'deo:34', (('deo', 0, 80), ('nghe', 0, 72), ('trong', 0, 40))),
       'pace': ('assets/pace.webp', 'assets/pace.mp4', 'thung:88', (('thung', 40, 60), ('quan', 0, 30), ('day', 0, 50), ('ta', 0, 56))),
       'ram': ('assets/ram.webp', 'assets/ram.mp4', 'vai:40', (('vai', 0, 64), ('ve', 0, 44), ('tay', 24, 48), ('giay', 0, 52))),
       'chao': ('assets/chao.webp', 'assets/chao.mp4', 'xao:36', (('ap-chao', 20, 56), ('bep', 0, 36), ('xao', 0, 52), ('bay', 0, 56))),
       'apex': ('assets/apex-native-card.webp', 'assets/apex-native-card.mp4', 'khoi:95', (('den', 20, 60), ('khoi', 40, 56), ('noi-that', 20, 56), ('kinh', 0, 48))),
       'lua-bac': ('assets/lua-bac.webp', 'assets/lua-bac.mp4', 'khay:37', (('khay', 0, 60), ('thu', 0, 48), ('han', 40, 48), ('thao', 0, 48))),
       'hat-dam': ('bia/hat-dam.webp', 'bo-suu-tap/hat-dam/preview.mp4', 'buoc-2:48', (('buoc-0', 8, 44), ('buoc-1', 0, 44), ('buoc-2', 14, 56)))}
# cảnh dựng từ ảnh chụp lớn vì không tìm được phim đúng việc: chỉ dùng cho phim xem trước, trên trang thì motion.js của mẫu tự lại gần ảnh.
# tên cảnh: ảnh trong thư mục mẫu, ô đầu và ô cuối (tâm ngang, tâm dọc, phần khung giữ lại)
ANH_DONG = {'gom-moc': {'buoc-1': ('buoc-1-d.webp', (.56, .52, .86), (.52, .5, .98)), 'buoc-2': ('buoc-2-d.webp', (.5, .5, .89), (.5, .5, 1))}}
X264 = ['-c:v', 'libx264', '-preset', 'veryslow', '-profile:v', 'high', '-bf', '0', '-x264-params', 'aq-mode=3:aq-strength=0.9:scenecut=0:keyint=%d:min-keyint=%d' % (GOP, GOP),
        '-pix_fmt', 'yuv420p', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-color_range', 'tv', '-movflags', '+faststart', '-an']
VE_YUV = 'scale=out_color_matrix=bt709:out_range=tv,format=yuv420p'


def chay(*a):
    subprocess.run(['ffmpeg', '-v', 'error', '-y', *map(str, a)], check=True)


def xoa(ds, i0, x, y, r=17, tim=60, k=48):
    """Xóa một biểu tượng nhỏ ở (x, y) của khung i0, bám theo nó tới hai đầu cảnh."""
    import cv2
    xam = lambda i: cv2.cvtColor(np.asarray(ds[i]), cv2.COLOR_RGB2GRAY)
    cao, rong = ds[0].shape[:2]
    dau = xam(i0)
    for huong in (range(i0, len(ds)), range(i0 - 1, -1, -1)):
        cx, cy, mau_nho = x, y, dau[y - k:y + k, x - k:x + k]
        for i in huong:
            x0, y0 = max(0, cx - k - tim), max(0, cy - k - tim)
            a = xam(i)
            v = a[y0:cy + k + tim, x0:cx + k + tim]
            if min(v.shape) < 2 * k:
                break
            _, diem, _, (mx, my) = cv2.minMaxLoc(cv2.matchTemplate(v, mau_nho, cv2.TM_CCOEFF_NORMED))
            if diem < .5:
                raise SystemExit('mất dấu biểu tượng ở khung %d (%.2f)' % (i, diem))
            cx, cy = x0 + mx + k, y0 + my + k
            m = np.zeros((cao, rong), 'uint8')
            cv2.circle(m, (cx, cy), r, 255, -1)
            ds[i] = cv2.inpaint(np.asarray(ds[i]), m, 5, cv2.INPAINT_TELEA)
            mau_nho = a[cy - k:cy + k, cx - k:cx + k]
    return ds


def goc(phim, ra, t0, n, m, nhip=24, lap=0):
    co = subprocess.check_output(['ffprobe', '-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=width,height', '-of', 'csv=p=0', phim], text=True).strip().split(',')
    h = m.get('cao', H)
    if (int(co[0]), int(co[1])) != (W, h):
        raise SystemExit('%s là %sx%s, cần phim gốc %dx%d' % (phim, co[0], co[1], W, h))
    doc = subprocess.Popen(['ffmpeg', '-v', 'error', '-ss', str(t0), '-i', phim, '-vf', 'select=not(mod(n\\,%d))' % m.get('buoc', 1), '-fps_mode', 'passthrough', '-frames:v', str(n), '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], stdout=subprocess.PIPE)
    viet = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', '%dx%d' % (W, h), '-r', str(nhip), '-i', '-', '-vf', VE_YUV, '-c:v', 'libx264', '-qp', '0', '-preset', 'ultrafast',
                             '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-color_range', 'tv', ra], stdin=subprocess.PIPE)
    khung = (np.frombuffer(b, 'uint8').reshape(h, W, 3) for b in iter(lambda: doc.stdout.read(W * h * 3), b'') if len(b) == W * h * 3)
    if 'xoa' in m:
        tam = np.memmap(ra + '.tam', 'uint8', 'w+', shape=(n, h, W, 3))  # cả đoạn nặng vài GB nên để trên đĩa
        for j, k in enumerate(khung):
            tam[j] = k
        khung = xoa(tam, *m['xoa'])
    lut, i, tron, giu = bang(m['sang'], m['tuong']), 0, TRON * nhip if lap else 0, []
    for k in khung:
        k = mau(k, lut, m['am'], m['sac'])
        if lap - tron <= i < lap:
            giu.append(k)
        if i >= n - tron:
            j = i - n + tron
            t = (j + 1) / (tron + 1)
            t = t * t * (3 - 2 * t)
            k = (k * (1 - t) + giu[j] * t + .5).astype('uint8')
        viet.stdin.write(k.tobytes())
        i += 1
    viet.stdin.close()
    if viet.wait() or doc.wait() or i != n:
        raise SystemExit('%s: cần %d khung, có %d' % (phim, n, i))


def cat_doc(tam, h, w):
    w = w * h // H // 2 * 2
    return 'crop=%d:%d:%d:0' % (w, h, int(min(max(tam * W - w / 2, 0), W - w)) // 2 * 2)


def anh(kho, ten, ra):
    for t, nguon, x, y, w, h, m, *toi_da in ANH.get(ten, []):
        if ':' in nguon:
            c, k = nguon.split(':')
            nguon = 'ban-goc/x.png'
            chay('-i', os.path.join(kho, 'ban-goc', '%s-%s.mkv' % (ten, c)), '-vf', 'select=eq(n\\,%s)' % k, '-frames:v', 1, os.path.join(kho, nguon))
        im = ImageOps.exif_transpose(Image.open(os.path.join(kho, nguon))).convert('RGB').crop((x, y, x + w, y + h))
        im.thumbnail((toi_da or [960]) * 2, Image.LANCZOS)
        if m:
            im = Image.fromarray(mau(np.asarray(im), bang(m['sang'], m['tuong']), m['am'], m['sac']))
        im.save(os.path.join(ra, t + '.webp'), 'WEBP', quality=84, method=6)
        print(ten, t, *im.size, flush=True)


def tinh(kho, ten, ra):
    x = os.path.join(kho, 'ban-goc', 'x.png')
    for c, k, *t in TINH.get(ten, []):
        chay('-i', os.path.join(kho, 'ban-goc', '%s-%s.mkv' % (ten, c)), '-vf', 'select=eq(n\\,%d)' % k, '-frames:v', 1, x)
        ImageOps.fit(Image.open(x).convert('RGB'), (1280, 720), Image.LANCZOS).save(os.path.join(ra, (t or [c + '-tinh'])[0] + '.webp'), 'WEBP', quality=80, method=6)


def phim_chay(kho, ten, ra):
    if ten in CHAY:
        tep, c, t0, n, m = CHAY[ten]
        g = os.path.join(kho, 'ban-goc', '%s-%s-chay.mkv' % (ten, c))
        goc(os.path.join(kho, '%s-%s.mp4' % (ten, c)), g, t0, n, m)
        chay('-i', g, '-vf', 'scale=1280:720:flags=lanczos', '-c:v', 'libx264', '-preset', 'veryslow', '-crf', 25, *X264[X264.index('-pix_fmt'):], os.path.join(ra, tep + '.mp4'))


def that(kho, ten, ra, chon):
    for c in chon or THAT[ten]:
        t0, _, tam, m = MAU[ten][1][c]
        dai, lap, nhip, buoc, *dau = THAT[ten][c]
        m, cu, g = dict(m), m.get('buoc', 1), os.path.join(kho, 'ban-goc', '%s-%s-that.mkv' % (ten, c))
        m['buoc'] = buoc
        if 'xoa' in m:
            m['xoa'] = (m['xoa'][0] * cu // buoc, *m['xoa'][1:])
        goc(os.path.join(kho, '%s-%s.mp4' % (ten, m.get('phim', c))), g, dau[0] if dau else t0, round(dai * nhip), m, nhip, round(lap * nhip))
        if os.path.exists(g + '.tam'):
            os.remove(g + '.tam')
        ong = [(k, 'crop={2}:{3}:{0}:{1}'.format(*m[k]) if k in m else x) for k, x in (('d', 'null'), ('m', cat_doc(tam, m.get('cao', H), m.get('doc', DOC))))]
        p = [subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-i', g, '-vf', loc, '-c:v', 'libx264', '-preset', 'slower', '-profile:v', 'high', '-crf', str(CRF[k]),
                               '-x264-params', 'aq-mode=3:aq-strength=0.9:ref=4:keyint=%d' % (nhip * 2), '-force_key_frames', str(lap), *X264[X264.index('-pix_fmt'):], os.path.join(ra, '%s-%s.mp4' % (c, k))])
             for k, loc in (ong)]
        for k, loc in (ong if dau else ()):
            chay('-i', g, '-vf', loc, '-frames:v', 1, g + k + '.png')
            Image.open(g + k + '.png').convert('RGB').save(os.path.join(ra, '%s-%s.webp' % (c, k)), 'WEBP', quality=84, method=6)
            os.remove(g + k + '.png')
        if any([x.wait() for x in p]):
            raise SystemExit('ffmpeg lỗi: ' + c)
        print(ten, c, *('%s %.2f MB' % (k, os.path.getsize(os.path.join(ra, '%s-%s.mp4' % (c, k))) / 1e6) for k in 'dm'), flush=True)
    if ten in KEO and not chon:
        tep, c, n = KEO[ten]
        for k, loc in (('d', 'null'), ('m', cat_doc(MAU[ten][1][c][2], MAU[ten][1][c][3].get('cao', H), MAU[ten][1][c][3].get('doc', DOC)))):
            chay('-i', os.path.join(kho, 'ban-goc', '%s-%s.mkv' % (ten, c)), '-vf', loc, '-frames:v', n, *X264, '-crf', CRF[k], os.path.join(ra, tep + '-' + k + '.mp4'))


def anh_dong(kho, ten, n=60):
    for c, (tep, a, b) in ANH_DONG.get(ten, {}).items():
        im = Image.open(os.path.join(G, MAU[ten][0], tep)).convert('RGB')
        p = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', '1600x900', '-r', '24', '-i', '-', '-vf', VE_YUV, '-c:v', 'libx264', '-qp', '0', '-preset', 'ultrafast',
                              os.path.join(kho, 'ban-goc', '%s-%s.mkv' % (ten, c))], stdin=subprocess.PIPE)
        for i in range(n):
            x, y, k = (u + (v - u) * i / (n - 1) for u, v in zip(a, b))
            w, h = im.width * k, im.height * k
            l, t = min(max(x * im.width - w / 2, 0), im.width - w), min(max(y * im.height - h / 2, 0), im.height - h)
            p.stdin.write(im.resize((1600, 900), Image.LANCZOS, (l, t, l + w, t + h)).tobytes())
        p.stdin.close()
        if p.wait():
            raise SystemExit('ffmpeg lỗi: ' + c)


def o_cat(ten, c):
    m = MAU[ten][1].get(c, (0, 0, 0, {}))[3]
    h = m.get('cao', H)
    o = m.get('d') or h < H and ((W - h * 16 // 9) // 4 * 2, 0, h * 16 // 9 // 2 * 2, h)
    return 'crop=%d:%d:%d:%d,' % (o[2], o[3], o[0], o[1]) if o else ''


def the(kho, ten):
    anh_dong(kho, ten)
    bia, clip, moc, doan = THE[ten]
    bg = os.path.join(kho, 'ban-goc')
    c, k = moc.split(':')
    chay('-i', os.path.join(bg, '%s-%s.mkv' % (ten, c)), '-vf', o_cat(ten, c) + 'select=eq(n\\,%s)' % k, '-frames:v', 1, os.path.join(bg, 'x.png'))
    Image.open(os.path.join(bg, 'x.png')).convert('RGB').resize((1600, 900), Image.LANCZOS).save(os.path.join(G, bia), 'WEBP', quality=82, method=6)
    vao, loc = [], ''
    for i, (c, k, n) in enumerate(doan):
        vao += ['-i', os.path.join(bg, '%s-%s.mkv' % (ten, c))]
        loc += '[%d]trim=start_frame=%d:end_frame=%d,setpts=PTS-STARTPTS,%sscale=1280:720:flags=lanczos,setsar=1[v%d];' % (i, k, k + n, o_cat(ten, c), i)
    loc += ''.join('[v%d]' % i for i in range(len(doan))) + 'concat=n=%d' % len(doan)
    chay(*vao, '-filter_complex', loc, '-r', 24, '-c:v', 'libx264', '-preset', 'veryslow', '-crf', 23, '-pix_fmt', 'yuv420p', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709',
         '-movflags', '+faststart', '-an', os.path.join(G, clip))
    print(ten, 'bìa %d KB, xem trước %.2f MB' % (os.path.getsize(os.path.join(G, bia)) / 1e3, os.path.getsize(os.path.join(G, clip)) / 1e6))


if __name__ == '__main__':
    sys.stdout.reconfigure(encoding='utf-8')
    kho, ten = sys.argv[1:3]
    thu_muc, canh = MAU[ten]
    # PHIM_RA: xuất ra chỗ khác để xem trước khi gắn vào trang
    ra, bg = os.environ.get('PHIM_RA') or os.path.join(G, thu_muc), os.path.join(kho, 'ban-goc')
    os.makedirs(bg, exist_ok=True)
    os.makedirs(ra, exist_ok=True)
    if sys.argv[3:] == ['anh']:
        tinh(kho, ten, ra)
        anh(kho, ten, ra)
        phim_chay(kho, ten, ra)
        raise SystemExit
    if sys.argv[3:4] == ['that']:
        that(kho, ten, ra, sys.argv[4:])
        raise SystemExit
    if sys.argv[3:] == ['the']:
        the(kho, ten)
        raise SystemExit
    nen = sys.argv[3:] == ['nen']
    for c in canh if nen else sys.argv[3:] or canh:
        t0, n, tam, m = canh[c]
        g = os.path.join(bg, '%s-%s.mkv' % (ten, c))
        if not nen:
            goc(os.path.join(kho, '%s-%s.mp4' % (ten, m.get('phim', c))), g, t0, n, m)
        for k, loc in (('d', 'null'), ('m', cat_doc(tam, m.get('cao', H), m.get('doc', DOC)))):
            if k in m:
                loc = 'crop={2}:{3}:{0}:{1}'.format(*m[k])
            f = os.path.join(ra, c + '-' + k)
            chay('-i', g, '-vf', loc, *X264, '-crf', CRF[k], f + '.mp4')
            chay('-i', g, '-vf', loc, '-frames:v', 1, os.path.join(bg, 'x.png'))
            Image.open(os.path.join(bg, 'x.png')).convert('RGB').save(f + '.webp', 'WEBP', quality=84, method=6)
            print(ten, c, k, n, 'khung', '%.2f MB' % (os.path.getsize(f + '.mp4') / 1e6), 'ảnh đầu %d KB' % (os.path.getsize(f + '.webp') / 1e3), flush=True)
