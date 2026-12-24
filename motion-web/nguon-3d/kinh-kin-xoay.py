"""Kín Studio, phòng thử: chín tổ hợp màu gọng và tròng, mỗi tổ hợp xoay 17 góc. Kèm ba ảnh cận dáng gọng và phim xem trước.
python kinh-kin-xoay.py <ra> [số mẫu] [tỉ lệ %] [xoay|can|phim] [gọng] [tròng] [các góc, cách nhau dấu phẩy]"""
from kinh import *

A = sys.argv[1:] + [''] * 8
CAN = A[3] == 'can'
s = canh(*((1280, 860) if CAN else (832, 468) if A[3] == 'phim' else (1000, 640)), exposure=.35)
s.render.use_persistent_data = True
nen('fff1e6', .34)
GONG = {'man': ('7a1430', '4c0a1e'), 'reu': ('56602f', '39411d'), 'than': ('1d2026', '101216')}
TRONG = {'trong': 'fffaf4', 'ghi': '6b7078', 'mat': 'e3b26a'}


def bo(g, t):
    a, b = GONG[g]
    return {'frame': vat_lieu('acetate', a, .1, color2=b, scale=2.4, detail=3, Coat_Weight=1, Coat_Roughness=.03, Transmission_Weight=.2, IOR=1.49),
            'trim': vat_lieu('vang', 'c99a5c', .2, 1), 'steel': vat_lieu('thep', 'd9d2c4', .2, 1), 'dark': vat_lieu('chot', '3a2a2c', .3, .8),
            'glass': vat_lieu('trong', TRONG[t], 0, Transmission_Weight=1, IOR=1.02, Coat_Weight=.55, Coat_Roughness=0)}


# phông liền sàn, cong ở chân tường
san = vat_lieu('phong', 'dcbfad' if not CAN else 'b98a78', .75)
v, f = [], []
for i in range(41):
    t = i / 40
    y, z = (-7 + 11 * t / .5, 0) if t < .5 else (4 + 2.5 * math.sin((t - .5) * math.pi / .6), 2.5 - 2.5 * math.cos((t - .5) * math.pi / .6)) if t < .8 else (6.5, 2.5 + (t - .8) * 30)
    v += [(-14, y, z), (14, y, z)]
f = [(2 * i, 2 * i + 1, 2 * i + 3, 2 * i + 2) for i in range(40)]
khoi('phong', v, f, san)
den('AREA', (-2.6, -1.2, 3.2), (0, .4, .1), 120, 'fff3e6', 1.4, 2.4)
den('AREA', (2.9, .6, 2.4), (0, .4, .1), 70, 'ffe3d0', 1.8)
den('AREA', (0, 3.6, 2.8), (0, .4, .1), 60, 'ffffff', 3, .7)
den('AREA', (.2, -4.2, 1.6), (0, .3, .2), 26, 'fff6ee', 3.4, .5)
s.cycles.samples = int(A[1] or 96)
s.render.resolution_percentage = int(A[2] or 100)


def ghi(n):
    s.render.filepath = os.path.join(os.path.abspath(A[0]), n + '.png')
    bpy.ops.render.render(write_still=True)


if CAN:
    # mặt kính ở y=0, càng chạy về +y
    gong_kinh(bo('man', 'trong'))
    for n, (vt, nhin, tieu, kt) in enumerate((((1.05, -1.75, .85), (.42, .03, .235), 88, 6.3), ((-.42, -1.85, .60), (.02, .0, .235), 88, 7), ((-.28, .98, .82), (.640, .125, .338), 105, 7))):
        bpy.context.scene.camera = may(vt, nhin, tieu, kt)
        ghi('can-%d' % (n + 1))
    sys.exit()
tam = (0, .52, .20)
cam = may((0, -3, 1), tam, 62, 9)


def dat(a, d=3.15, cao=17):
    r, el = math.radians(a), math.radians(cao)
    cam.location = (tam[0] + d * math.sin(r) * math.cos(el), tam[1] - d * math.cos(r) * math.cos(el), tam[2] + d * math.sin(el))
    huong(cam, tam)
    cam.data.dof.focus_distance = d - .45


if A[3] == 'phim':
    # máy quay lướt một mạch, gọng đổi màu ở hai nhịp cắt
    for k, (g, t) in enumerate((('man', 'trong'), ('reu', 'mat'), ('than', 'ghi'))):
        kinh = gong_kinh(bo(g, t))
        for i in range(k * 48, k * 48 + 48):
            dat(-34 * math.cos(math.pi * i / 143), 3.0, 17 + 5 * math.sin(math.pi * i / 143))
            ghi('phim-%03d' % i)
        for o in list(kinh.children):
            bpy.data.objects.remove(o)
        bpy.data.objects.remove(kinh)
    sys.exit()
goc = [int(x) for x in A[6].split(',')] if A[6] else range(-32, 33, 4)
for g in ([A[4]] if A[4] else GONG):
    for t in ([A[5]] if A[5] else TRONG):
        kinh = gong_kinh(bo(g, t))
        for a in goc:
            dat(a)
            ghi('%s-%s-%02d' % (g, t, (a + 32) // 4))
        for o in list(kinh.children):
            bpy.data.objects.remove(o)
        bpy.data.objects.remove(kinh)
