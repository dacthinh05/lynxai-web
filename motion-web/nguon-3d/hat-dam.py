"""Hạt Đậm: thanh sô-cô-la bẻ đôi cạnh nửa quả ca cao, hạt rang và mảnh vụn."""
from so_co_la import *

canh(1536, 1024, exposure=.1)
nen('ffd9c0', .12)
nen_do = vat_lieu('nen', '8a3d26', .92, color2='7a331f', scale=1.4, bump=.35, bump_scale=40)
vo = vat_lieu('vo qua', 'a3401d', .42, color2='c9782a', scale=1.8, bump=.9, bump_scale=9, speck='5a2415', speck_scale=16, speck_cut=.63, Coat_Weight=.2)
trong = vat_lieu('cui', 'dba866', .7, color2='c98f4e', scale=5, bump=.6, bump_scale=14)
com = vat_lieu('com', 'f0dfca', .34, color2='d9b9a0', scale=5, bump=.6, bump_scale=9, Subsurface_Weight=.6, Subsurface_Radius=(.12, .07, .04), Coat_Weight=.4)
hat = vat_lieu('hat rang', '7a4528', .55, color2='4a2413', scale=5, bump=.5, bump_scale=14, stretch=(1, 3, 3))

den_so, vet = bo('den', '3a1c11', '2e150c', '6a3d27', '4d2817')
luoi('nen', -9, 9, -5, 9, 180, 140, lambda x, y: .02 * noise.noise((x * .7, y * .7, 0)), nen_do)
a, b = nua(0, 2, (den_so, vet), 1), nua(2, 4, (den_so, vet), 0)
a.location, a.rotation_euler = (.2, -.42, .012), (0, 0, math.radians(-55))
b.location, b.rotation_euler = (.93, -.12, .012), (0, 0, math.radians(-43))


def qua(loc, rot, a=1.75, b=.92, nua=False):
    """Quả ca cao có mười múi; nua=True thì bổ dọc, thấy cơm trắng."""
    v, f, nu, nt = [], [], 150, 160

    def mat(u, th, k):
        x = math.cos(u)
        r = b * math.sin(u) ** .78 * (1 + .1 * x) * k
        r *= 1 + (.085 * math.cos(10 * th) + .02 * math.cos(20 * th)) * math.sin(u) if k == 1 else 1
        r += .025 * noise.noise((x * 5, math.cos(th) * 4, math.sin(th) * 4)) * (k == 1)
        return (a * x * (1 if k == 1 else .93) + (.16 * max(0, x) ** 9 if k == 1 else 0), r * math.cos(th), r * math.sin(th))

    span = (math.pi, 2 * math.pi) if nua else (0, 2 * math.pi)
    for lop in ((1, .87) if nua else (1,)):
        base = len(v)
        for i in range(nu + 1):
            for j in range(nt + 1):
                v.append(mat(math.pi * i / nu, span[0] + (span[1] - span[0]) * j / nt, lop))
        for i in range(nu):
            for j in range(nt):
                p = base + i * (nt + 1) + j
                f.append((p, p + 1, p + nt + 2, p + nt + 1))
    o = khoi('qua', v, f, vo, True, loc, rot)
    if nua:
        o.data.materials.append(trong)
        m = (nu + 1) * (nt + 1)
        n0 = len(o.data.polygons)
        for i, p in enumerate(o.data.polygons):
            p.material_index = int(i >= n0 // 2)
        vv, ff = [], []
        for j in (0, nt):
            s = len(vv)
            for i in range(nu + 1):
                vv += [v[i * (nt + 1) + j], v[m + i * (nt + 1) + j]]
            ff += [(s + 2 * i, s + 2 * i + 1, s + 2 * i + 3, s + 2 * i + 2) for i in range(nu)]
        khoi('mep', vv, ff, trong, True, loc, rot)
        from mathutils import Euler, Matrix
        M = Matrix.Translation(loc) @ Euler(rot).to_matrix().to_4x4()
        for hang in (-1, 0, 1):
            for i in range(-4, 5):
                x = i * .29 + (.14 if hang else 0)
                e = (1 - (x / 1.5) ** 2)
                if e < .12 + .2 * abs(hang):
                    continue
                c = M @ Vector((x + random.uniform(-.05, .05), (hang * .37 + random.uniform(-.05, .05)) * e ** .5, -.12 + .1 * random.random() - .05 * abs(hang)))
                da('com', random.uniform(.25, .3), com, c, (.7, 1.12, .85), .34, .8, True, 4, i * 3 + hang + 40, 0).rotation_euler = (random.uniform(-.4, .4), random.uniform(-.4, .4), rot[2] + hang * .4 + random.uniform(-.45, .45))
    return o


qua((-1.95, 1.75, 1.0), (math.radians(27), math.radians(-4), math.radians(20)), nua=True)
qua((1.9, 3.5, .85), (.6, 0, math.radians(-14)), 1.85, .9)
rai_hat([(-2.6, -.7), (-2.05, -1.15), (-2.95, -1.35), (-1.55, -.35), (-3.45, -.45), (-2.35, -1.85), (.05, 1.0), (.75, 2.3), (3.35, -.95), (2.75, -1.55), (3.75, -1.7), (.0, 2.6), (-3.6, -1.75)], hat)
for i in range(12):
    da('mieng', random.uniform(.12, .3), vet, (2.1 + random.gauss(0, .8), -1.75 + random.gauss(0, .3), .1), (1, .8, .6), .6, 1.6, True, 4, i + 90)
for i in range(130):
    x, y = random.gauss(.55, .75), random.gauss(-.3, .55)
    da('vun', random.uniform(.012, .055), vet, (x, y, .02), (1, .8, .7), .6, 2, True, 2, i + 200)
den('AREA', (-4.2, 4.6, 5.2), (0, 0, .2), 800, 'ffe2c4', 3.2)
den('AREA', (5.2, 1.2, 3.2), (.4, 0, .2), 210, 'ffc79c', 2.2)
den('AREA', (-1.5, -5.5, 4.5), (0, 0, 0), 70, 'ffe9dc', 4)
may((.2, -7.1, 5.9), (.1, .42, .2), 47, 3.2, (.4, -.3, .3))
xuat('hat-dam')
