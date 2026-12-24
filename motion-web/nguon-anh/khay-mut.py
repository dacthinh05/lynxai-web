"""python nguon-anh/khay-mut.py <thư mục ảnh gốc> [khay] [mon] [ben]   dựng ảnh cho mẫu Bánh mứt Hiên Sau
Khay là hình dựng từ bản đồ độ cao, có sẵn từ 4 tới 8 ngăn. Đồ ăn là ảnh chụp thật, tách khỏi nền rồi chỉnh cùng ánh sáng.
khay: khay-<số ngăn>.webp và bong-<số ngăn>.webp (bóng của vách, chỉ đè lên ngăn đã đầy); dia.webp là cái đĩa cùng bộ, để bánh chưng, bánh tét.
mon:  <món>-1, -2 là đống nhỏ, đống vừa; <món>-3 là mặt mứt phủ kín, trang tự cắt theo ngăn; nho-<món> là ảnh tròn trong danh sách.
ben:  bánh chưng, bánh tét để trên đĩa cạnh khay.
Thêm món mới: thêm ảnh gốc vào GOC, khoanh vài miếng trong MIENG, rồi chạy lại phần mon.
Ảnh gốc không để trong kho, nguồn ghi ở THIRD-PARTY-NOTICES.md. Cần opencv-python, numpy."""
import os, sys
from functools import lru_cache
import cv2
import numpy as np

RA = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'bo-suu-tap', 'banh-mut-hien-sau', 'anh')
GOC = {'chung': '31731277312.png', 'tet': '31731273152.png', 'dua': 'mut-dua.jpg', 'gung': '53467556173.png', 'tac': '357877.png',
       'cam': '11595271984.png', 'lac': '2201931.png', 'dieu': '1549580.png'}
S = 1400              # cỡ khay lúc dựng, mọi số đo dưới đây theo cỡ này
R = S / 2 * .985      # bán kính khay
BAN = R * .36         # bán kính một đống mứt
Q = lambda n: [cv2.IMWRITE_WEBP_QUALITY, n]
rng = np.random.default_rng(7)
cv2.setNumThreads(4)


def sm(a, b, x):
    t = np.clip((x - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)


def doc(ten):
    im = cv2.imread(os.path.join(NGUON, GOC[ten]))
    if im is None:
        sys.exit('Thiếu ảnh gốc ' + GOC[ten])
    return im


def ghi(ten, rgb, a, q=80, co=1.):
    """a từ 0 tới 1"""
    o = np.dstack([np.clip(rgb, 0, 255), np.clip(a, 0, 1) * 255]).astype(np.float32)
    if co != 1:
        o[..., :3] *= o[..., 3:] / 255
        o = cv2.resize(o, None, fx=co, fy=co, interpolation=cv2.INTER_AREA)
        o[..., :3] /= np.maximum(o[..., 3:], 1) / 255
    cv2.imwrite(os.path.join(RA, ten + '.webp'), np.clip(o, 0, 255).astype(np.uint8), Q(q))


def bong_do(rgb, A, mau, d1, r1, k1, d2, r2, k2):
    H, W = A.shape
    f = lambda d, r, k: cv2.GaussianBlur(cv2.warpAffine(A, np.float32([[1, 0, d[0]], [0, 1, d[1]]]), (W, H)), (0, 0), r) * k
    B = np.maximum(f(d1, r1, k1), f(d2, r2, k2))
    n = A + B * (1 - A)
    return (rgb * A[..., None] + np.array(mau) * (B * (1 - A))[..., None]) / np.maximum(n, 1e-4)[..., None], n


# ---------------- khay ----------------
def dung_khay(N):
    """N ngăn. N = 0 là cái đĩa: cùng vành, cùng men, không vách, không ô tròn ở giữa."""
    y, x = np.mgrid[0:S, 0:S].astype(np.float32)
    x, y = (x - S / 2) / (S / 2), (y - S / 2) / (S / 2)
    q = np.hypot(x, y) / .985
    vach = np.full_like(q, 9.)
    for i in range(N):
        a = -np.pi / 2 - np.pi / N + i * 2 * np.pi / N
        u, v = x * np.cos(a) + y * np.sin(a), np.abs(-x * np.sin(a) + y * np.cos(a))
        vach = np.where(u > 0, np.minimum(vach, v), vach)
    H = .105
    h = H * 1.15 * sm(.885, .925, q) * sm(1.0, .972, q)
    if N:
        h = np.maximum.reduce([h, H * .86 * sm(.017, .007, vach) * sm(.27, .29, q) * sm(.95, .93, q), H * .95 * sm(.020, .009, abs(q - .285)), .05 * sm(.27, .255, q)])
    h = h.astype(np.float32)
    h = cv2.GaussianBlur(h, (0, 0), S / 520)
    do, nau, vang = np.array([.012, .014, .185]), np.array([.006, .008, .034]), np.array([.10, .30, .52])
    alb = np.ones((S, S, 1)) * do
    o_giua, chi_giua = (sm(.27, .262, q), sm(.0035, .0018, abs(q - .243))) if N else (0 * q, 0 * q)
    for k, m in ((sm(.915, .93, q), nau), (o_giua, nau), (sm(.004, .002, abs(q - .948)) + chi_giua, vang)):
        alb = alb * (1 - k[..., None]) + m * k[..., None]
    van = cv2.GaussianBlur(np.random.default_rng(7).normal(0, 1, (S, S)).astype(np.float32), (0, 0), 9)
    alb = alb * (1 + .018 * (van / van.std())[..., None])
    # ánh sáng: một nguồn chính phía trên trái, bóng đổ dò theo độ cao, phản chiếu một ô cửa sổ
    px = S / 2
    gx, gy = cv2.Sobel(h, cv2.CV_32F, 1, 0, ksize=3) / 8 * px, cv2.Sobel(h, cv2.CV_32F, 0, 1, ksize=3) / 8 * px
    nz = 1 / np.sqrt(1 + gx * gx + gy * gy)
    nx, ny = -gx * nz, -gy * nz
    L = np.array([-.45, -.58, .68])
    L /= np.linalg.norm(L)
    sh = np.zeros_like(h)
    for k in range(1, 37):
        t = .30 * k / 36
        hs = cv2.warpAffine(h, np.float32([[1, 0, -L[0] * t * px], [0, 1, -L[1] * t * px]]), (S, S), borderValue=0)
        sh = np.maximum(sh, (hs - h - L[2] * t) / (.012 + .10 * t))
    sang = cv2.GaussianBlur((1 - sm(0, 1, sh)).astype(np.float32), (0, 0), S / 500)
    ao = np.ones_like(h)
    for s in (.012, .035, .08):
        ao *= 1 - np.clip((cv2.GaussianBlur(h, (0, 0), s * px) - h) * 4.2, 0, .45)
    c = alb * (.30 * ao + 1.05 * np.clip(nx * L[0] + ny * L[1] + nz * L[2], 0, 1) * sang)[..., None]
    rx, ry, F = 2 * nz * nx, 2 * nz * ny, .045 + .955 * (1 - nz) ** 5
    o_cua = sm(.30, .22, abs(rx + .52)) * sm(.42, .30, abs(ry + .62))
    dai = sm(.12, .05, abs(rx - .7)) * sm(.8, .5, abs(ry - .2))
    c = c + ((.09 + o_cua * 8 + dai * 1.6) * F * .8 * (.35 + .65 * ao))[..., None] * np.array([.93, .98, 1.])
    sang = sang * .75 + .25 * ao
    c = c + (np.exp(-(((x + .36) / .55) ** 2 + ((y + .45) / .40) ** 2)) * .035)[..., None] * (.4 + .6 * sang[..., None]) * np.array([.85, .95, 1.])
    c = np.clip(c, 0, None)
    c = np.clip(c / (1 + .12 * c), 0, 1) ** (1 / 2.2) * 255
    p = 79   # lề quanh khay cho bóng đổ, trang cắt lại đúng tỉ lệ này
    A = np.pad(sm(1., .994, q), p).astype(np.float32)
    C, n = bong_do(np.pad(c, ((p, p), (p, p), (0, 0))), A, (6, 10, 8), (22, 32), 21, .6, (5, 7), 6, .78)
    if not N:
        return ghi('dia', C, n, 86, .45)
    ghi(f'khay-{N}', C, n, 86)
    mep = np.minimum(np.minimum(vach, q - .30), .91 - q)
    sg = (.52 + .52 * sang) * (.42 + .58 * sm(0, .075, mep)) / 1.04
    ghi(f'bong-{N}', np.zeros((S, S, 3)), (1 - sg) * (q < .93), 60, .6)


# ---------------- mứt ----------------
G2, G3 = (lambda ds: [(x / 2.2 + 230, y / 2.2 + 40) for x, y in ds]), (lambda ds: [(x / 1.8 + 250, y / 1.8 + 80) for x, y in ds])
# Từng miếng khoanh tay trên ảnh gốc: đa giác, hoặc bầu dục (x, y, rộng, cao, nghiêng)
MIENG = {
    'tac': [(548, 355, 98, 108, 0), (745, 565, 124, 116, 35), (343, 380, 128, 88, 52), (400, 975, 156, 114, -24), (295, 563, 90, 80, 0), (510, 613, 104, 100, 0)],
    'gung': [[(235, 500), (240, 420), (265, 300), (285, 200), (340, 165), (430, 150), (455, 170), (455, 300), (440, 440), (420, 470), (350, 465), (280, 560), (215, 530), (210, 495)],
             [(455, 310), (600, 305), (725, 340), (730, 400), (715, 480), (640, 545), (590, 555), (500, 520), (420, 480), (440, 440)],
             [(605, 190), (660, 120), (720, 60), (850, 60), (960, 30), (970, 110), (940, 200), (880, 260), (780, 310), (700, 325), (600, 300), (600, 230)],
             [(80, 130), (110, 60), (170, 10), (240, 20), (300, 110), (320, 130), (280, 170), (255, 290), (200, 310), (130, 300), (85, 250)],
             [(90, 480), (180, 490), (210, 560), (270, 620), (280, 700), (230, 760), (230, 800), (170, 820), (100, 800), (80, 700), (85, 600)]],
    'cam': [G2(d) for d in (
        [(345, 638), (345, 602), (480, 548), (600, 503), (750, 498), (880, 538), (922, 578), (926, 618), (870, 600), (740, 600), (560, 605), (440, 628), (370, 645)],
        [(795, 700), (790, 662), (880, 657), (980, 637), (1040, 572), (1062, 500), (1068, 424), (1108, 415), (1121, 450), (1106, 520), (1058, 608), (990, 677), (900, 706), (812, 710)],
        [(275, 1245), (305, 1195), (450, 1134), (560, 1084), (680, 984), (760, 900), (820, 884), (842, 908), (797, 978), (700, 1056), (560, 1146), (430, 1200), (330, 1240)],
        [(840, 806), (898, 806), (957, 872), (1037, 982), (1107, 1062), (1166, 1152), (1180, 1212), (1142, 1212), (1064, 1126), (994, 1028), (914, 918), (846, 848)],
        [(374, 704), (428, 704), (442, 782), (452, 852), (486, 905), (476, 924), (432, 910), (389, 858), (374, 780)],
        [(376, 374), (440, 374), (540, 409), (656, 453), (668, 489), (610, 485), (480, 451), (402, 430), (376, 408)],
        [(80, 68), (138, 46), (187, 84), (257, 154), (337, 229), (398, 290), (390, 311), (342, 295), (274, 231), (194, 156), (134, 92)],
        [(578, 632), (602, 629), (720, 659), (800, 694), (880, 739), (1056, 739), (1078, 773), (1038, 795), (942, 790), (843, 745), (742, 696), (624, 661)])],
    'dieu': [G3(d) for d in (
        [(509, 270), (529, 202), (583, 134), (660, 94), (740, 94), (827, 134), (886, 183), (910, 250), (900, 306), (870, 315), (800, 276), (740, 226), (688, 236), (660, 290), (655, 348), (627, 390), (582, 394), (534, 348)],
        [(574, 520), (584, 432), (643, 354), (722, 320), (828, 322), (896, 353), (905, 398), (892, 455), (858, 450), (787, 476), (726, 528), (715, 580), (730, 658), (699, 714), (653, 686), (604, 617)],
        [(1058, 264), (1100, 250), (1157, 274), (1206, 352), (1215, 450), (1190, 557), (1119, 628), (1062, 605), (980, 586), (994, 520), (1034, 420)],
        [(998, 644), (1060, 625), (1127, 654), (1180, 742), (1165, 828), (1116, 916), (1030, 964), (994, 945), (980, 850), (984, 730)],
        [(99, 562), (134, 494), (182, 460), (250, 455), (306, 494), (330, 570), (306, 656), (248, 690), (162, 695), (109, 676), (97, 620)],
        [(65, 830), (85, 773), (152, 725), (250, 715), (300, 675), (377, 690), (435, 753), (450, 818), (430, 844), (372, 825), (290, 764), (246, 786), (215, 868), (168, 929), (113, 920), (75, 887)],
        [(990, 122), (1042, 75), (1110, 50), (1187, 75), (1264, 133), (1279, 208), (1252, 235), (1209, 264), (1112, 230), (1014, 181)])]}
CHINH = {'tac': ((.86, 1., 1.04), 1.12, 1.14), 'gung': ((.90, 1., 1.05), 1.35, 1.12), 'cam': ((.88, 1., 1.06), 1.15, 1.14), 'dieu': ((.98, 1., 1.), .95, 1.14)}
KHUON = {'gung': (0, 0, 1024, 1000), 'tac': (0, 150, 960, 1130), 'dieu': (150, 0, 1007, 857), 'cam': (270, 60, 830, 620)}  # vùng làm mặt phủ kín
TI_LE = {'tac': 2.1 / 960, 'gung': 1.75 / 1024, 'cam': 2.5 / 560, 'dieu': 2.1 / 857}  # cỡ miếng so với đống
CHO = [(-.30, .28), (.18, .34), (-.02, -.10), (.52, .02), (-.56, -.12), (.26, -.42), (-.32, -.50), (.52, .46), (-.60, .48), (.02, .64), (.64, -.40), (-.02, .12), (.3, .1), (-.3, .0)]


def chinh(f, ten):
    b, sat, g = CHINH[ten]
    f = f.astype(np.float32) * np.array(b)
    l = f.mean(2, keepdims=True)
    return np.clip((l + (f - l) * sat) * g, 0, 255)


def xoay(o, goc, s):
    h, w = o.shape[:2]
    D = int(np.hypot(h, w) * s) + 4
    M = cv2.getRotationMatrix2D((w / 2, h / 2), goc, s)
    M[:, 2] += [(D - w) / 2, (D - h) / 2]
    f = o.astype(np.float32)
    f[..., :3] *= f[..., 3:] / 255
    f = cv2.warpAffine(f, M, (D, D), flags=cv2.INTER_AREA)
    f[..., :3] /= np.maximum(f[..., 3:], 1) / 255
    return np.clip(f, 0, 255)


@lru_cache(None)
def cat_mieng(ten, k):
    im = doc(ten)
    m = np.zeros(im.shape[:2], np.float32)
    d = MIENG[ten][k]
    if isinstance(d, tuple):
        cv2.ellipse(m, d[:2], d[2:4], d[4], 0, 360, 1, -1)
    else:
        cv2.fillPoly(m, [np.array(d).round().astype(np.int32)], 1.)
    r = 4 if ten == 'cam' else 7
    toi, sang = {'cam': (.86, 1.24), 'gung': (.84, 1.14)}.get(ten, (.62, 1.))     # mép tối tới đâu, cả miếng sáng thêm bao nhiêu
    m = (cv2.GaussianBlur(m, (0, 0), r) > .55).astype(np.float32)
    vien = np.clip(cv2.GaussianBlur(m, (0, 0), r * 1.8) * 2 - 1, 0, 1)
    o = np.dstack([np.clip(chinh(im, ten) * sang, 0, 255) * (toi + (1 - toi) * vien[..., None]), cv2.GaussianBlur(m, (0, 0), 1.3) * 255])
    ys, xs = np.where(m > 0)
    return o[max(ys.min() - 6, 0):ys.max() + 6, max(xs.min() - 6, 0):xs.max() + 6]


def mieng(ten, k, goc):
    return xoay(cat_mieng(ten, k % len(MIENG[ten])), goc, BAN * TI_LE[ten])


def dat(rgb, al, im, cx, cy, bong, r, d):
    """đặt một miếng lên lớp đang có, bóng của nó đổ lên miếng nằm dưới. Chỉ tính trong vùng quanh miếng."""
    H, W = al.shape
    h, w = im.shape[:2]
    p = int(4 * r + max(d)) + 2
    x0, y0 = int(cx - w / 2) - p, int(cy - h / 2) - p
    X0, Y0, X1, Y1 = max(x0, 0), max(y0, 0), min(x0 + w + 2 * p, W), min(y0 + h + 2 * p, H)
    if X1 <= X0 or Y1 <= Y0:
        return
    o = np.pad(im, ((p, p), (p, p), (0, 0))).astype(np.float32)
    A = o[..., 3] / 255
    s = cv2.GaussianBlur(cv2.warpAffine(A, np.float32([[1, 0, d[0]], [0, 1, d[1]]]), A.shape[::-1]), (0, 0), r) * bong * (1 - A)
    cat = np.s_[Y0 - y0:Y1 - y0, X0 - x0:X1 - x0]
    A, s, C = A[cat], s[cat], o[..., :3][cat]
    c, a = rgb[Y0:Y1, X0:X1], al[Y0:Y1, X0:X1]
    n = a + s * (1 - a)
    c *= ((1 - s) * a / np.maximum(n, 1e-4))[..., None]
    m = A + n * (1 - A)
    c[:] = (C * A[..., None] + c * (n * (1 - A))[..., None]) / np.maximum(m, 1e-4)[..., None]
    a[:] = m


def tach_dua():
    im = cv2.resize(doc('dua')[450:3000, 1250:2950], None, fx=.55, fy=.55, interpolation=cv2.INTER_AREA)
    khoanh = [[(440, 40), (600, 40), (690, 90), (845, 215), (815, 440), (910, 490), (890, 795), (700, 745), (650, 700), (655, 770), (560, 860), (470, 855), (440, 760), (480, 700), (390, 650), (390, 560), (345, 410), (330, 350), (400, 320), (440, 270), (425, 180)],
              [(380, 730), (430, 725), (560, 860), (700, 800), (800, 830), (780, 1000), (830, 1040), (810, 1110), (720, 1190), (520, 1290), (500, 1390), (240, 1402), (200, 1360), (70, 1370), (0, 1370), (0, 1200), (150, 1150), (155, 1000), (130, 900), (270, 850), (300, 860), (390, 800)]]
    lab = cv2.cvtColor(im, cv2.COLOR_BGR2LAB).astype(np.float32)
    L, A, B = lab[..., 0], lab[..., 1] - 128, lab[..., 2] - 128
    ra = []
    for p in khoanh:
        pm = np.zeros(im.shape[:2], np.uint8)
        cv2.fillPoly(pm, [np.array(p)], 1)
        m = np.where(pm > 0, cv2.GC_PR_FGD, cv2.GC_BGD).astype(np.uint8)
        m[(pm > 0) & (L > 185) & (A < 9)] = cv2.GC_FGD
        m[(L < 125) | (A > 24) | (B > 17)] = cv2.GC_BGD
        cv2.grabCut(im, m, None, np.zeros((1, 65)), np.zeros((1, 65)), 5, cv2.GC_INIT_WITH_MASK)
        a = cv2.morphologyEx(((m == 1) | (m == 3)).astype(np.uint8), cv2.MORPH_OPEN, np.ones((5, 5), np.uint8))
        k, l, s, _ = cv2.connectedComponentsWithStats(a)
        a = cv2.erode(np.isin(l, [i for i in range(1, k) if s[i, 4] > 2500]).astype(np.uint8), np.ones((3, 3), np.uint8))
        o = im.astype(np.float32)
        g = o.mean(2, keepdims=True)
        o = (g + (o - g) * .25) * np.array([.90, .985, 1.03])      # bỏ ánh hồng của khay nhựa
        o = 255 * np.clip(255 * np.clip(o / 255 * 1.03, 0, 1) ** 1.12 * np.array([.96, 1, 1.01]) / 255 * 1.10, 0, 1)
        ys, xs = np.where(a)
        ra.append(np.dstack([o, cv2.GaussianBlur(a * 255., (0, 0), .9)])[ys.min():ys.max() + 1, xs.min():xs.max() + 1])
    return ra


def tach_nen(ten, ero):
    """vật chụp trên nền trắng: lấy màu nền theo mép ảnh, khác nền đủ xa là vật"""
    im = cv2.imread(os.path.join(NGUON, GOC[ten]))
    h, w = im.shape[:2]
    lab = cv2.cvtColor(im, cv2.COLOR_BGR2LAB).astype(np.float32)
    d = np.linalg.norm((lab - np.median(np.concatenate([lab[:8].reshape(-1, 3), lab[-8:].reshape(-1, 3)]), 0)) * np.array([.6, 1.6, 1.6]), axis=2)
    m = np.full((h, w), cv2.GC_PR_BGD, np.uint8)
    m[d > 30], m[d > 62], m[d < 9] = cv2.GC_PR_FGD, cv2.GC_FGD, cv2.GC_BGD
    cv2.grabCut(im, m, None, np.zeros((1, 65)), np.zeros((1, 65)), 6, cv2.GC_INIT_WITH_MASK)
    a = ((m == 1) | (m == 3)).astype(np.uint8)
    _, l, s, _ = cv2.connectedComponentsWithStats(a)
    a = np.isin(l, [i for i in range(1, len(s)) if s[i, 4] > .012 * h * w]).astype(np.uint8)
    _, l, s, _ = cv2.connectedComponentsWithStats(1 - a)
    for i in range(1, len(s)):
        if s[i, 4] < .004 * h * w:
            a[l == i] = 1
    o3 = np.ones((3, 3), np.uint8)
    a = cv2.erode(cv2.morphologyEx(a, cv2.MORPH_OPEN, o3), o3, iterations=1 + ero)
    loi = cv2.erode(a, o3, iterations=2)[..., None].astype(np.float32)     # lấn màu vật ra mép để không viền trắng
    f = im.astype(np.float32)
    f = np.where(loi > 0, f, cv2.GaussianBlur(f * loi, (0, 0), 3) / (cv2.GaussianBlur(loi, (0, 0), 3)[..., None] + 1e-4))
    ys, xs = np.where(a)
    p = 6
    return np.dstack([np.clip(f, 0, 255), cv2.GaussianBlur(a.astype(np.float32), (0, 0), .9) * 255])[max(ys.min() - p, 0):ys.max() + p, max(xs.min() - p, 0):xs.max() + p]


def dung_mon(ten):
    P, T = 660, 900      # khung đống mứt, khung mặt phủ kín
    lop = lambda n: (np.zeros((n, n, 3), np.float32), np.zeros((n, n), np.float32))
    bd = dict(bong=.6, r=BAN * .022, d=(BAN * .016, BAN * .026))
    rgb, al = lop(P)
    if ten in MIENG:
        im = doc(ten)
        moc = (6, 14) if ten == 'cam' else (5, 12)
        for i, (u, v) in enumerate(CHO[:moc[1]]):
            dat(rgb, al, mieng(ten, i * (2 if ten == 'gung' else 1) + i // 5, (i * 67) % 360), P / 2 + u * BAN * .92, P / 2 + v * BAN * .92, **bd)
            if i + 1 in moc:
                ghi(f'{ten}-{moc.index(i + 1) + 1}', rgb * .97, al, 80, .84)
        x0, y0, x1, y1 = KHUON[ten]
        f = BAN * 1.95 / (x1 - x0)
        t = cv2.resize(im[y0:y1, x0:x1], None, fx=f, fy=f, interpolation=cv2.INTER_AREA)
        # giữa là ảnh thật, xung quanh rải từng miếng đã khoanh cho kín, lót dưới là chính ảnh đó làm tối
        a, b = (T - t.shape[0]) // 2, (T - t.shape[1]) // 2
        day, A = chinh(cv2.resize(t, (T, T)), ten) * .45, np.ones((T, T), np.float32)
        day[a:a + t.shape[0], b:b + t.shape[1]] = chinh(t, ten)
        buoc = {'cam': 50, 'tac': 62, 'dieu': 56, 'gung': 66}[ten]
        o = [(x, y) for y in range(-10, T + 40, buoc) for x in range(-10, T + 40, buoc) if max(abs(x - T / 2) - t.shape[1] / 2, abs(y - T / 2) - t.shape[0] / 2) > buoc * .05]
        rng.shuffle(o)
        for i, (x, y) in enumerate(o):
            dat(day, A, mieng(ten, i, float(rng.uniform(0, 360))), x + rng.uniform(-14, 14), y + rng.uniform(-14, 14), **bd)
    else:
        if ten == 'dua':
            m1, m2 = tach_dua()
            ds = [(m2, 1.35, 20, .0, .05), (m1, .86, 75, -.34, .05), (m1, .9, -60, .36, .0), (m2, 1.0, 170, -.1, -.30)]
            moc, luoi, co = (1, 4), 132, lambda i: ((m1, .95) if i % 2 else (m2, 1.15))
        else:
            v = tach_nen('lac', 1)
            v[..., :3] = np.clip(v[..., :3] * 1.12, 0, 255)
            ds = [(v, .98, 8, -.24, .22), (v, .96, -28, .30, -.05), (v, .95, 52, -.42, -.36), (v, .96, -12, .16, .50), (v, .94, 28, .46, -.46), (v, .95, -46, -.50, .44)]
            moc, luoi, co = (2, 6), 128, lambda i: (v, 1.22)
        dem = lambda o, s, g: xoay(o, g, BAN * s / o.shape[1])
        for i, (o, s, g, u, w) in enumerate(ds, 1):
            dat(rgb, al, dem(o, s, g), P / 2 + u * BAN, P / 2 + w * BAN, **bd)
            if i in moc:
                ghi(f'{ten}-{moc.index(i) + 1}', rgb * .97, al, 80, .84)
        day, A = lop(T)
        o = [(x, y) for y in range(0, T + luoi, luoi) for x in range(0, T + luoi, luoi)]
        rng.shuffle(o)
        for i, (x, y) in enumerate(o + [(T / 2 + a * 95, T / 2 + b * 95) for a, b in ((-1, -1), (1, 1), (1, -1), (-1, 1), (0, 0))]):
            n, s = co(i)
            dat(day, A, dem(n, s, float(rng.uniform(0, 360))), x + rng.uniform(-28, 28), y + rng.uniform(-28, 28), **bd)
    ghi(f'{ten}-3', day, A, 66 if ten == 'lac' else 74, .8)
    n = day[T // 2 - 150:T // 2 + 150, T // 2 - 150:T // 2 + 150]
    if ten == 'lac':
        n = v[150:590, 384:824, :3]
    cv2.imwrite(os.path.join(RA, f'nho-{ten}.webp'), cv2.resize(np.clip(n, 0, 255).astype(np.uint8), (176, 176), interpolation=cv2.INTER_AREA), Q(82))


def dung_ben():
    for ten, rong, bal, ero, cat in (('chung', 760, (.82, 1., 1.06), 2, (60, 50, 540)), ('tet', 1000, (1, 1, 1), 1, (130, 60, 390))):
        o = tach_nen(ten, ero)
        o[..., :3] = np.clip(o[..., :3] * np.array(bal), 0, 255)
        y, x, c = cat
        cv2.imwrite(os.path.join(RA, f'nho-{ten}.webp'), cv2.resize(o[y:y + c, x:x + c, :3].astype(np.uint8), (176, 176), interpolation=cv2.INTER_AREA), Q(82))
        o = cv2.resize(o, None, fx=rong / 1.2 / o.shape[1], fy=rong / 1.2 / o.shape[1], interpolation=cv2.INTER_AREA)
        p = int(o.shape[1] * .10)
        o = np.pad(o, ((p, p), (p, p), (0, 0))).astype(np.float32)
        C, n = bong_do(o[..., :3], o[..., 3] / 255, (8, 14, 10), (p * .28, p * .40), p * .26, .42, (p * .06, p * .09), p * .07, .55)
        ghi(ten, C, n, 84)


if __name__ == '__main__':
    sys.stdout.reconfigure(encoding='utf-8')
    if len(sys.argv) < 2:
        sys.exit(__doc__)
    NGUON, phan = sys.argv[1], sys.argv[2:] or ['khay', 'mon', 'ben']
    os.makedirs(RA, exist_ok=True)
    if 'khay' in phan:
        for n in (0, *range(4, 9)):
            dung_khay(n)
    if 'mon' in phan:
        for t in ('dua', 'gung', 'tac', 'cam', 'lac', 'dieu'):
            dung_mon(t)
    if 'ben' in phan:
        dung_ben()
