"""Gian: một nhà vườn mái bằng, dựng một lần rồi chụp ba góc: sân trước, khách và bếp, hồ bơi.
python gian.py <ra> [số mẫu] [tỉ lệ %] [0|1|2]"""
from chung import *

GOC = int(sys.argv[4]) if len(sys.argv) > 4 else 0
s = canh(1400, 934, exposure=(-.1, .55, -.1)[GOC])
t = s.world.node_tree
sky = t.nodes.new('ShaderNodeTexSky')
sky.sky_type = 'NISHITA'
sky.sun_disc = False
sky.sun_elevation, sky.sun_rotation = math.radians(24), math.radians(-128)
t.links.new(sky.outputs[0], t.nodes['Background'].inputs[0])
t.nodes['Background'].inputs[1].default_value = .24

go = vat_lieu('go', '8a5a36', .5, color2='6b4124', scale=1.4, bump=.15, bump_scale=8, stretch=(1, 9, 9))
go_doc = vat_lieu('go doc', '8f5f3a', .52, color2='6c4326', scale=1.4, bump=.15, bump_scale=8, stretch=(9, 9, 1))
go_san = vat_lieu('go tran', 'a47449', .55, color2='875a34', scale=1.2, bump=.1, bump_scale=8, stretch=(9, 1, 9))
vua = vat_lieu('vua', 'd9cfbe', .92, color2='cbbfab', scale=.8, bump=.25, bump_scale=14)
da_ = vat_lieu('da op', 'b9a98d', .85, color2='96866c', scale=1.6, bump=.8, bump_scale=7, stretch=(1, 1, 5))
lat = vat_lieu('da lat', 'b8ab95', .55, color2='a4967f', scale=.9, bump=.12, bump_scale=18, rough2=.4)
be_tong = vat_lieu('be tong', 'a39c90', .8, color2='8f887c', scale=.7, bump=.2, bump_scale=12)
nhom = vat_lieu('khung', '2a2522', .4, .6)
kinh = vat_lieu('kinh', 'f4fbf8', 0, Transmission_Weight=1, IOR=1.04, Coat_Weight=.5, Coat_Roughness=0)
vai = vat_lieu('vai', 'ddd3c1', .95, color2='cfc3ae', scale=6, bump=.4, bump_scale=160)
vai2 = vat_lieu('goi', 'a9623b', .95, bump=.4, bump_scale=160)
den_ = vat_lieu('den', '262320', .5)
trang = vat_lieu('trang', 'ece6da', .5)
dat = vat_lieu('dat', '3a2a1d', .95, color2='2a1f16', scale=3, bump=.8, bump_scale=9)
co_ = vat_lieu('nen co', '47602a', .95, color2='38501f', scale=2, bump=.8, bump_scale=30)

X0, X1, Y0, Y1, H = -7, 7, 0, 7.2, 3.0   # nhà rộng 14, sâu 7,2 m
hop('nen nha', (X1 - X0 + .6, Y1 - Y0 + 2.6, .3), lat, (0, (Y0 + Y1) / 2 + 1, -.15), bevel=.01)
for i in range(-8, 9):
    hop('ron', (.008, 9.8, .002), be_tong, (i * .9, 4.6, .001), bevel=0)
for j in range(11):
    hop('ron', (14.6, .008, .002), be_tong, (0, -.2 + j * .9, .001), bevel=0)
hop('dat', (90, 90, .2), co_, (0, 10, -.42), bevel=0)
# mái bằng đua rộng, trần gỗ
hop('mai', (17.4, 11.6, .26), be_tong, (0, 3.9, H + .32), bevel=.02)
hop('diem', (17.5, 11.7, .12), go, (0, 3.9, H + .15), bevel=.01)
for i in range(58):
    hop('nan tran', (.27, 11.5, .03), go_san, (-8.55 + i * .3, 3.9, H + .075), bevel=.004, seg=1)
# tường đá bên trái, tường sau bếp bên phải
hop('tuong da', (3.1, .4, H), da_, (-5.6, .1, H / 2), bevel=.02)
hop('tuong hong', (.3, Y1, H), vua, (X0, Y1 / 2, H / 2), bevel=.01)
hop('tuong hong', (.3, Y1, H), vua, (X1, Y1 / 2, H / 2), bevel=.01)
# cửa gỗ mở và vách lam gỗ lệch trục cổng
hop('canh cua', (.07, 1.15, 2.75), go_doc, (-2.68, .62, 1.375), (0, 0, -.25), .008)
hop('do cua', (1.5, .16, .22), go, (-3.35, .06, 2.9), bevel=.01)
for i in range(9):
    hop('lam', (.05, .15, H), go_doc, (-2.5 + i * .13, .02, H / 2), bevel=.006, seg=1)


def kinh_lua(x0, x1, y, n, mo=()):
    w = (x1 - x0) / n
    for z in (.03, H - .03):
        hop('ray', (x1 - x0, .1, .06), nhom, ((x0 + x1) / 2, y, z), bevel=0)
    for i in range(n + 1):
        hop('do', (.055, .09, H), nhom, (x0 + i * w, y, H / 2), bevel=0)
    for i in range(n):
        if i not in mo:
            hop('kinh', (w - .05, .012, H - .1), kinh, (x0 + (i + .5) * w, y, H / 2), bevel=0)


kinh_lua(-1.35, 6.85, .05, 6)
kinh_lua(-6.85, 6.85, Y1, 9, (3, 4, 5))
# ---- phòng khách
hop('tham', (4.3, 3.1, .02), vat_lieu('tham', 'cbbd9f', .98, color2='b9a98a', scale=9, bump=.7, bump_scale=90), (1.55, 3.6, .012), bevel=.004)


def sofa(x, y, w, r, n):
    c = bpy.data.objects.new('sofa', None)
    bpy.context.collection.objects.link(c)
    ds = [hop('de', (w, .95, .2), vai, (0, 0, .24), bevel=.05), hop('lung', (w, .22, .5), vai, (0, .4, .58), bevel=.08)]
    for k in (-1, 1):
        ds.append(hop('tay', (.2, .95, .4), vai, (k * (w / 2 - .1), 0, .48), bevel=.07))
    q = (w - .42) / n
    for i in range(n):
        px = -w / 2 + .21 + q * (i + .5)
        ds.append(hop('nem', (q - .02, .72, .2), vai, (px, -.09, .43), bevel=.07, seg=6))
        ds.append(hop('tua', (q - .05, .2, .42), vai, (px, .24, .7), (-.16, 0, random.uniform(-.03, .03)), .08, 6))
    ds.append(hop('goi', (.44, .15, .42), vai2, (-w / 2 + .5, .06, .72), (-.3, .1, .12), .07, 6))
    ds.append(hop('goi', (.4, .15, .38), trang, (w / 2 - .52, .06, .7), (-.3, -.1, -.15), .07, 6))
    for a in (-1, 1):
        for b in (-1, 1):
            ds.append(hop('chan', (.06, .06, .14), go_doc, (a * (w / 2 - .1), b * .38, .07), bevel=.004))
    for o in ds:
        o.parent = c
    c.location, c.rotation_euler = (x, y, .02), (0, 0, r)


sofa(1.6, 4.95, 2.9, 0, 3)
sofa(-.35, 3.35, 2.1, math.pi / 2, 2)
hop('ban tra', (1.35, .75, .06), go, (1.65, 3.55, .38), bevel=.012)
hop('chan ban', (1.0, .45, .34), go, (1.65, 3.55, .19), bevel=.012)
hop('sach', (.32, .24, .035), den_, (1.35, 3.5, .43), (0, 0, .3), .004)
hop('sach', (.28, .2, .03), vai2, (1.36, 3.5, .462), (0, 0, .1), .004)
tien('binh', muot([(0, 0), (.09, 0), (.15, .12), (.13, .24), (.06, .31), (.075, .36), (.06, .35)], 8), da_, 64, (1.98, 3.62, .41))
# ---- bàn ăn 2,2 m và bếp
hop('ban an', (.95, 2.2, .05), go_doc, (4.35, 3.3, .75), bevel=.012)
for a in (-1, 1):
    hop('chan', (.7, .08, .72), go_doc, (4.35, 3.3 + a * .8, .36), bevel=.01)


def ghe(x, y, r):
    c = bpy.data.objects.new('ghe', None)
    bpy.context.collection.objects.link(c)
    ds = [hop('mat', (.46, .46, .06), vai2, (0, 0, .46), bevel=.025), hop('tua', (.46, .035, .3), go, (0, .22, .78), (-.12, 0, 0), .015)]
    for a in (-1, 1):
        ds += [ong('c', [(a * .2, -.2, 0), (a * .2, -.19, .44)], .017, go), ong('c', [(a * .2, .24, 0), (a * .2, .2, .45), (a * .2, .25, .9)], .017, go)]
    for o in ds:
        o.parent = c
    c.location, c.rotation_euler = (x, y, 0), (0, 0, r)


for y in (2.6, 3.3, 4.0):
    ghe(3.62, y, math.pi / 2 + random.uniform(-.1, .1))
    ghe(5.08, y, -math.pi / 2 + random.uniform(-.1, .1))
for y in (2.75, 3.75):
    tien('chup', muot([(.02, .24), (.08, .23), (.24, .1), (.27, 0), (.262, 0), (.23, .1), (.07, .215)], 8), trang, 96, (4.35, y, 1.72))
    ong('day', [(4.35, y, 1.95), (4.35, y, H + .05)], .006, den_)
    den('POINT', (4.35, y, 1.78), (0, 0, 0), 14, 'ffc98c').data.shadow_soft_size = .06
hop('tu bep', (.62, 4.6, .9), go_doc, (6.5, 3.6, .45), bevel=.008)
hop('mat bep', (.68, 4.7, .05), trang, (6.48, 3.6, .925), bevel=.008)
hop('op bep', (.02, 4.6, .7), da_, (6.83, 3.6, 1.3), bevel=0)
hop('ke', (.32, 3.4, .05), go_doc, (6.66, 3.6, 1.75), bevel=.006)
for i in range(9):
    tien('lo', [(0, 0), (.05, 0), (.055, .02), (.055, random.uniform(.1, .2)), (.03, .22), (0, .22)], (trang, da_, vai2)[i % 3], 48, (6.66, 2.2 + i * .34, 1.775))
for i in range(6):
    hop('khe tu', (.01, .012, .8), den_, (6.186, 1.7 + i * .77, .45), bevel=0)
den('AREA', (6.55, 3.6, 1.7), (6.55, 3.6, 0), 26, 'ffd2a0', .1, 3)
# tranh trừu tượng và tủ thấp ở tường trái
hop('ke tivi', (.45, 2.6, .5), go_doc, (-6.55, 3.6, .3), bevel=.01)
hop('tranh', (.04, 1.7, 1.15), trang, (-6.82, 3.6, 1.65), bevel=.004)
hop('mang', (.01, .7, .8), vai2, (-6.795, 3.3, 1.6), bevel=0)
hop('mang', (.01, .5, .45), da_, (-6.79, 3.95, 1.8), bevel=0)
tien('cay den', [(0, 0), (.16, 0), (.16, .02), (.012, .03), (.012, 1.45), (0, 1.45)], den_, 48, (-.5, 4.95, 0))
tien('chup den', [(.12, .3), (.2, 0), (.195, 0), (.115, .3)], trang, 64, (-.5, 4.95, 1.35))
den('POINT', (-.5, 4.95, 1.48), (0, 0, 0), 22, 'ffc98c').data.shadow_soft_size = .08
# ---- hiên sau và hồ 7 x 3 m
hop('hien', (15, 2.7, .3), lat, (0, 8.9, -.152), bevel=.01)
HX, HY = .2, 11.75
nuoc = vat_lieu('nuoc', 'bfeee6', .01, Transmission_Weight=1, IOR=1.33, bump=.35, bump_scale=2.2)
nuoc.node_tree.nodes['Bump'].inputs['Distance'].default_value = .035
gom = vat_lieu('gach ho', '5fa79f', .3, color2='4f948d', scale=3)
hop('day ho', (7.2, 3.2, .1), gom, (HX, HY, -1.5), bevel=0)
for a in (-1, 1):
    hop('thanh ho', (.1, 3.2, 1.45), gom, (HX + a * 3.55, HY, -.8), bevel=0)
    hop('thanh ho', (7.2, .1, 1.45), gom, (HX, HY + a * 1.55, -.8), bevel=0)
    hop('vien ho', (.5, 4, .12), da_, (HX + a * 3.75, HY, -.05), bevel=.015)
    hop('vien ho', (7.0, .5, .12), da_, (HX, HY + a * 1.75, -.05), bevel=.015)
hop('nuoc', (7.0, 3.0, .02), nuoc, (HX, HY, -.13), bevel=0).visible_shadow = False
# khoét nền cỏ dưới hồ bằng cách thay nền phía sau thành bốn mảng
bpy.data.objects.remove(bpy.data.objects['dat'])
for x0, x1, y0, y1 in ((-60, 60, -50, 9.8), (-60, HX - 3.9, 9.8, 70), (HX + 3.9, 60, 9.8, 70), (HX - 3.9, HX + 3.9, 13.7, 70)):
    luoi('co', x0, x1, y0, y1, 40, 40, lambda x, y: -.3 + .22 * (y > 9.8 or abs(x) > 7.6), co_)
for i, x in enumerate((-2.7, -1.5)):
    hop('ghe nam', (.7, 1.75, .1), go_doc, (x + 3.6 + 2.2, 9.1, .28), (0, 0, .06), .02)
    hop('nem nam', (.64, 1.2, .09), vai, (x + 3.6 + 2.2, 8.9, .37), (0, 0, .06), .04)
    hop('lung nam', (.64, .62, .09), vai, (x + 5.8 - .05, 9.72, .52), (.62, 0, .06), .04)
    for a in (-1, 1):
        for b in (-1, 1):
            hop('chan', (.05, .05, .24), go_doc, (x + 5.8 + a * .28, 9.1 + b * .75, .12), bevel=0)
hop('tuong rao', (26, .25, 2.5), vua, (0, 16.6, .95), bevel=.02)
hop('tuong rao', (.25, 22, 2.5), vua, (12.9, 5.6, .95), bevel=.02)
hop('tuong rao', (.25, 22, 2.5), vua, (-12.9, 5.6, .95), bevel=.02)
# ---- lối đá vào nhà
for i in range(9):
    hop('phien', (1.5, .62, .12), da_, (-3.25 + .1 * math.sin(i * 2.1), -.95 - i * .8, -.2), (0, 0, random.uniform(-.03, .03)), .02)
hop('hien truoc', (4.2, 1.5, .3), lat, (-3.3, -.35, -.155), bevel=.01)

# ---- cây lá: lá là mặt cong sinh từ mã
la = [vat_lieu('la%d' % i, a, .42, color2=b, scale=3, Subsurface_Weight=.15, Subsurface_Radius=(.03, .06, .01), Coat_Weight=.15) for i, (a, b) in
      enumerate((('3f6b2c', '2c5120'), ('58803a', '40662a'), ('2f5a34', '204425'), ('7a9a4a', '5c7d34')))]
than = vat_lieu('than', '5b4a3a', .9, color2='43352a', scale=5, bump=1, bump_scale=10, stretch=(1, 1, .3))


def la_dai(v, f, goc, huong_, dai, rong, cong, n=9):
    """Thêm một lá cong vào danh sách đỉnh và mặt."""
    d = Vector(huong_).normalized()
    side = d.cross(Vector((0, 0, 1)))
    side = side.normalized() if side.length > .01 else Vector((1, 0, 0))
    p, k0 = Vector(goc), len(v)
    for i in range(n + 1):
        q = i / n
        w = rong * math.sin(math.pi * min(1, q * .93 + .05)) ** .8
        up = side.cross(d).normalized() * w * .22
        v += [tuple(p - side * w + up), tuple(p), tuple(p + side * w + up)]
        if i < n:
            k = k0 + i * 3
            f += [(k, k + 1, k + 4, k + 3), (k + 1, k + 2, k + 5, k + 4)]
        d = (d + Vector((0, 0, -cong / n))).normalized()
        p = p + d * dai / n


def bui(loc, n, dai, rong, m, cong=1.3, cao=.9):
    v, f = [], []
    for i in range(n):
        a = i * 2.399 + random.uniform(-.3, .3)
        e = random.uniform(.35, 1) * cao
        la_dai(v, f, (random.gauss(0, .05), random.gauss(0, .05), 0), (math.cos(a), math.sin(a), e * 1.6), dai * random.uniform(.65, 1.1), rong * random.uniform(.8, 1.15), cong * random.uniform(.7, 1.3))
    khoi('bui', v, f, la[m], True, loc)


def cay(loc, cao, tan, seed, day=1500, r=.17):
    rnd = random.Random(seed)
    dau = []

    def canh_(p, d, l, r, lv):
        pts = [Vector(p)]
        for i in range(6):
            d = (Vector(d) + Vector((rnd.gauss(0, .13), rnd.gauss(0, .13), rnd.gauss(.03, .08)))).normalized()
            pts.append(pts[-1] + d * l / 6)
        ong('canh', pts, r, than, r1=r * .55)
        if lv == 0:
            dau.extend(pts[2:])
            return
        for i in range(3 if lv < 3 else 4):
            a = rnd.uniform(0, 6.28)
            canh_(pts[-1 - (i % 2)], d + Vector((math.cos(a), math.sin(a), rnd.uniform(-.1, .35))) * .95, l * .68, r * .55, lv - 1)

    canh_(loc, (.08, 0, 1), cao, r, 3)
    for m in range(3):
        v, f = [], []
        for i in range(day // 3):
            c = rnd.choice(dau) + Vector([rnd.gauss(0, tan) for _ in range(3)])
            la_dai(v, f, c, (rnd.gauss(0, 1), rnd.gauss(0, 1), rnd.gauss(-.2, .5)), rnd.uniform(.12, .22), rnd.uniform(.03, .05), .6, 3)
        khoi('tan', v, f, la[(m, 1, 3)[m]], True)


random.seed(4)
for i in range(46):   # bồn cây trước nhà
    x = random.uniform(-1.6, 7.2)
    bui((x, random.uniform(-2.6, -.75), -.25), random.randint(12, 20), random.uniform(.5, .95), random.uniform(.05, .12), random.randint(0, 3))
for i in range(20):
    bui((random.uniform(-8.2, -4.4), random.uniform(-3.2, -.7), -.25), 15, random.uniform(.5, 1.05), random.uniform(.06, .14), random.randint(0, 3))
for i in range(74):   # dải cây sát tường rào sau hồ
    bui((random.uniform(-9, 9.5), random.uniform(14.4, 16.2), -.1), random.randint(14, 24), random.uniform(.7, 1.5), random.uniform(.07, .17), random.randint(0, 3), 1.2, 1.2)
for x, y in ((1.97, 3.62),):
    bui((x, y, .74), 16, .3, .035, 1, 1.0, 1.1)
tien('chau', muot([(0, 0), (.2, 0), (.27, .3), (.25, .46), (.22, .45)], 8), trang, 64, (3.05, 5.7, 0))
bui((3.05, 5.7, .42), 20, 1.0, .11, 0, 1.0, 1.5)
cay((-6.6, -3.4, -.3), 2.6, .34, 3, 7500, .2)
cay((6.3, -4.6, -.3), 2.3, .32, 8, 5200, .15)
cay((-5.6, 15.4, -.1), 2.4, .34, 5, 6500, .16)
cay((5.4, 15.6, -.1), 2.5, .34, 21, 6500, .17)
cay((0.6, 19.5, -.1), 3.1, .4, 31, 7000, .2)
cay((-10.5, 9, -.1), 2.8, .4, 41, 6500, .2)
cay((11, 6, -.1), 2.8, .4, 42, 6500, .2)
for i, (x, y) in enumerate(((15.5, 1), (16, 6.5), (15.2, 11.5), (17, 16), (-16, 3), (-15.5, 12), (9, 20), (-7, 20.5), (20, 9), (21, 3), (19, 13.5), (15, 20.5))):
    cay((x, y, -.2), 2.5 + .25 * (i % 3), .5, 60 + i, 6000, .2)
for i in range(60):   # cây thấp dọc tường bên
    bui((random.choice((-1, 1)) * random.uniform(11.2, 12.4), random.uniform(-3, 15.5), -.1), random.randint(14, 22), random.uniform(.6, 1.2), random.uniform(.07, .15), random.randint(0, 3), 1.2, 1.2)


def co_la(x0, x1, y0, y1, n):
    v, f = [], []
    for _ in range(n):
        la_dai(v, f, (random.uniform(x0, x1), random.uniform(y0, y1), -.31 + .22 * (y0 > 8)), (random.gauss(0, .5), random.gauss(0, .5), 1), random.uniform(.05, .12), .005, .9, 2)
    khoi('co la', v, f, la[random.choice((0, 1))], True)


if GOC == 0:
    co_la(-1.9, 6.5, -8.2, -2.6, 90000)
    co_la(-7, -4.3, -8.2, -3, 40000)
elif GOC == 2:
    co_la(-7.5, -3.75, 9.9, 16, 60000)
    co_la(4.1, 11, 10.3, 16, 40000)
for i, (x, y, k) in enumerate(((-4.6, -2.1, .34), (.9, -2.5, .28), (4.4, 14.2, .3), (-3.9, 14.0, .36))):
    da('da', k, da_, (x, y, -.15), (1.3, 1, .7), .25, 1, True, 5, i + 3, 4)

if GOC == 0:
    den('SUN', (-7, -9, 7), (0, 2, 0), 3.6, 'ffd9a8', angle=.012)
    may((-1.9, -9.2, 1.45), (-.6, 1.5, 1.5), 27, shift=(0, .03))
elif GOC == 1:
    den('SUN', (4.5, 17, 9.5), (1.6, 4.2, 0), 4.2, 'ffdcae', angle=.012)
    den('AREA', (0, 1.0, 2.7), (1.5, 4.6, .6), 60, 'fff1de', 3)
    may((-3.5, 1.75, 1.5), (2.7, 4.55, 1.1), 22, shift=(0, .02))
else:
    den('SUN', (-9, 19, 8.5), (0, 9, 0), 3.8, 'ffd9a8', angle=.012)
    may((-5.7, 14.3, 1.6), (1.1, 8.3, .95), 24, shift=(0, .02))
xuat('nhavuon%d' % GOC, 768)
