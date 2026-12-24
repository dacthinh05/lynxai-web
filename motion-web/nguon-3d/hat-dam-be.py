"""Hạt Đậm, cảnh bẻ thanh theo cuộn: nguyên thanh, hai nửa tách ra, cận vết bẻ. Kèm ba ảnh vị 64, 72, 85%.
python hat-dam-be.py <ra> [số mẫu] [tỉ lệ %] [be|vi] [khung đầu] [khung cuối] [bước]"""
from so_co_la import *

A = sys.argv[1:] + [''] * 8
VI = A[3] == 'vi'
s = canh(1200, 960) if VI else canh(1152, 648)
s.view_settings.exposure = .18
s.render.use_persistent_data = True
nen('ffd9c0', .16)

nen_do = vat_lieu('nen', '96401f', .9, color2='85351c', scale=1.1, bump=.25, bump_scale=40)
hat = vat_lieu('hat rang', '7a4528', .55, color2='4a2413', scale=5, bump=.5, bump_scale=14, stretch=(1, 3, 3))
luoi('nen', -14, 14, -9, 16, 90, 90, lambda x, y: .015 * noise.noise((x * .7, y * .7, 0)), nen_do)


den('AREA', (-3.6, 4.4, 4.6), (0, 0, .2), 560, 'ffe6cf', 4.6)
den('AREA', (4.8, 1.6, 3.0), (.3, 0, .2), 190, 'ffc79c', 2.2)
den('AREA', (-1.2, -5.4, 4.2), (0, 0, 0), 210, 'ffe9dc', 3.6)

if VI:
    rai_hat([(-2.5, 1.5), (-1.95, 2.15), (2.35, 1.75), (2.75, -.75), (-2.45, -1.2), (.9, 2.75)], hat)
    tong = [('5b2f1c', '4c2616', '7d4a30', '633722'), ('43210f', '371a0d', '663a24', '4d2817'), ('26130d', '1d0e0a', '452619', '321a11')]
    may((.1, -6.1, 4.5), (.05, .08, .3), 52, 4, (.1, -.5, .4))
    goc = [int(A[4])] if A[4] else range(3)
    for i in goc:
        m = bo('vi%d' % i, *tong[i])
        a, b = nua(0, 2, m, 1), nua(2, 4, m, 0)
        a.location, a.rotation_euler = (-.55, .75, .01), (0, 0, math.radians(-24))
        # nửa trên gác lên nửa dưới, chìa vết bẻ về phía máy
        b.location, b.rotation_euler = (.55, -1.0, .06), (math.radians(13), math.radians(2), math.radians(17))
        s.cycles.samples = int(A[1] or 256)
        s.render.resolution_percentage = int(A[2] or 100)
        s.render.filepath = os.path.join(os.path.abspath(A[0]), 'vi-%d.png' % i)
        bpy.ops.render.render(write_still=True)
        bpy.data.objects.remove(a)
        bpy.data.objects.remove(b)
    sys.exit()

M = bo('den', '3a1c11', '2e150c', '6a3d27', '4d2817')
lien, trai, phai = nua(0, 4, M), nua(0, 2, M, 1), nua(2, 4, M, 0)
goc = bpy.data.objects.new('goc', None)
bpy.context.collection.objects.link(goc)
goc.rotation_euler = (0, 0, math.radians(-62))
for o in (lien, trai, phai):
    o.parent = goc
rai_hat([(-2.7, 1.5), (-2.2, 2.05), (2.9, 1.35), (2.35, 2.2), (-3.1, -.35), (3.3, -.9), (.3, 2.5), (-1.5, -1.95), (2.2, -1.75)], hat)
rnd = random.Random(5)
vun = []
for i in range(120):
    r = rnd.choice((.012, .018, .026, .04, .055))
    o = da('vun', r, M[1], (0, 0, 0), (1, .8, .7), .6, 2, True, 2, i + 200)
    o.parent = goc
    vun.append((o, r, rnd.uniform(-.95, .95), rnd.gauss(0, .34), rnd.uniform(.05, .28), rnd.uniform(0, .16), rnd.uniform(.05, .32)))
cam = may((0, -7, 5), (0, 0, .1), 52, 5)
MOC = [(0, (.4, -6.9, 5.2), (0, 0, .08), 50, 7), (.3, (-.5, -6.3, 4.5), (0, 0, .12), 52, 6.3), (.55, (-1.5, -5.5, 3.3), (.02, .02, .16), 54, 5),
       (.75, (-1.35, -3.9, 1.9), (.25, .12, .16), 56, 4), (1, (-.75, -2.35, 1.0), (.5, .2, .15), 58, 4.5)]


def noi(p):
    for a, b in zip(MOC, MOC[1:]):
        if p <= b[0]:
            t = (p - a[0]) / (b[0] - a[0])
            i = MOC.index(a)
            q = [MOC[max(0, i - 1)], a, b, MOC[min(len(MOC) - 1, i + 2)]]

            def cr(f):
                w, x, y, z = (f(k) for k in q)
                return .5 * (2 * x + (y - w) * t + (2 * w - 5 * x + 4 * y - z) * t * t + (3 * x - w - 3 * y + z) * t ** 3)
            return [Vector([cr(lambda k: k[n][c]) for c in range(3)]) for n in (1, 2)] + [cr(lambda k: k[3]), cr(lambda k: k[4])]


dau_, cuoi, buoc = int(A[4] or 0), int(A[5] or 60), int(A[6] or 1)
for n in range(dau_, cuoi + 1, buoc):
    p = n / 60
    be = p > .2
    lien.hide_render, trai.hide_render, phai.hide_render = be, not be, not be
    g, r = em(.2, .62, p), em(.2, .36, p) * (1 - em(.4, .58, p))
    # gãy: giữa thanh nhổm lên rồi hai nửa hạ xuống và tách ra
    for o, k in ((trai, -1), (phai, 1)):
        o.location = (k * .12 * g, k * (.012 * em(.2, .24, p) + .62 * g), .012 + .2 * r)
        o.rotation_euler = (math.radians(-k * 5.4 * r), 0, math.radians(k * 11 * g))
    for o, rr, x, y, z, tre, day in vun:
        t = max(0, (p - .22 - tre)) / .3
        o.hide_render = t <= 0
        o.location = (x + day * .3 * min(t, 1) * (1 if x > 0 else -1), y * min(1, .15 + t), max(rr * .55, z + .35 * t - 1.5 * t * t))
        o.rotation_euler = (min(t, 1) * 5 * day, min(t, 1) * 9 * day, x * 7)
    vt, nhin, tieu, f = noi(p)
    cam.location = vt
    huong(cam, nhin)
    cam.data.lens = tieu
    cam.data.dof.aperture_fstop = f
    cam.data.dof.focus_distance = (nhin - vt).length
    s.cycles.samples = int(A[1] or 160)
    s.render.resolution_percentage = int(A[2] or 100)
    s.render.filepath = os.path.join(os.path.abspath(A[0]), 'be-%02d.png' % n)
    bpy.ops.render.render(write_still=True)
