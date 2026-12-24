"""Gốm Mộc: góc xưởng với bát đất trên bàn xoay, bát men, bình ngọc và cốc nâu."""
from chung import *

canh(1536, 1024, exposure=.15)
nen('b9c4cf', .16)
dat = vat_lieu('dat uot', '8d6a52', .34, color2='7a5a45', scale=3, bump=.25, bump_scale=18, stretch=(1, 1, 9), Coat_Weight=.35, Coat_Roughness=.25)
men = vat_lieu('men kem', 'cdbf9f', .42, color2='b9a883', scale=2.2, bump=.35, bump_scale=26, stretch=(1, 1, 5), speck='4d3826', speck_scale=42, speck_cut=.665)
ngoc = vat_lieu('men ngoc', '7f9b84', .16, color2='5f7f6b', scale=1.8, bump=.08, bump_scale=14, speck='46584a', speck_scale=50, speck_cut=.7, Coat_Weight=.7, Coat_Roughness=.08)
nau = vat_lieu('men nau', '4b3022', .38, color2='6d4630', scale=2.5, bump=.4, bump_scale=22, stretch=(1, 1, 8), Coat_Weight=.25)
go = vat_lieu('go', '6a4a31', .55, color2='4b311f', scale=2.2, bump=.35, bump_scale=9, stretch=(1, 9, 9))
tuong = vat_lieu('vua', 'a5968a', .92, color2='8a7c70', scale=1.1, bump=.8, bump_scale=5)
phien = vat_lieu('da', 'b3a693', .8, color2='978a78', scale=2.2, bump=.9, bump_scale=9)
kl = vat_lieu('mam xoay', '8b8175', .5, color2='6f665c', scale=3, bump=.2, bump_scale=20, metal=.1)


def van(a, z, k=.0035, f=105):
    return 1 + k * math.sin(z * f + .7 * math.sin(a)) + .006 * math.sin(2 * a + z * 3)


def bat(r, h, t=.055, foot=.38):
    return muot([(0, .05), (r * foot * .8, .05), (r * foot, 0), (r * foot * 1.04, .07), (r * .72, h * .26), (r * .94, h * .62),
                 (r, h * .97), (r - t * .45, h), (r - t, h * .95), (r * .87, h * .6), (r * .62, h * .25), (r * .3, h * .13), (0, h * .12)], 14)


# mặt bàn và bức tường
hop('ban', (9, 4.4, .24), go, (0, .4, -.12), bevel=.03)
for i in range(1, 5):
    hop('khe', (9, .012, .02), vat_lieu('khe', '1d130c', .9), (0, -1.8 + i * .88, .002), bevel=0)
hop('tuong', (14, .2, 8), tuong, (0, 2.55, 3), bevel=0)
# bàn xoay
tien('mam', [(0, .20), (1.17, .20), (1.21, .18), (1.21, .1), (1.14, .07), (.5, .05), (.5, 0)], kl, loc=(-1.42, -.25, 0))
for r in (.95, 1.03, 1.11):
    bpy.ops.mesh.primitive_torus_add(location=(-1.42, -.25, .2), major_radius=r, minor_radius=.006, major_segments=160)
    bpy.context.object.data.materials.append(kl)
tien('dat', bat(.86, .86, .075, .5), dat, loc=(-1.42, -.25, .2), wob=lambda a, z: van(a, z, .006, 62))
for i in range(26):
    a, r = random.uniform(0, 6.28), random.uniform(.62, 1.1)
    da('vun', random.uniform(.012, .035), dat, (-1.42 + r * math.cos(a), -.25 + r * math.sin(a), .21), sub=2, seed=i, smooth=True)
# phiến đá và gốm đã ra men
o = hop('phien', (2.75, 1.62, .27), phien, (1.62, .32, .135), (0, 0, .05), .035, 3)
bpy.context.view_layer.objects.active = o
for kind, name, lv in (('SUBSURF', 'chia', 5),):
    m = o.modifiers.new(name, kind)
    m.subdivision_type = 'SIMPLE'
    m.levels = m.render_levels = lv
t = bpy.data.textures.new('ram', 'CLOUDS')
t.noise_scale = .16
t.noise_depth = 5
m = o.modifiers.new('ram', 'DISPLACE')
m.texture, m.strength, m.mid_level = t, .07, .5
tien('bat men', bat(.63, .56), men, loc=(.98, .02, .275), wob=van)
tien('coc', muot([(0, .05), (.29, .04), (.33, 0), (.36, .08), (.395, .4), (.4, .78), (.385, .8), (.355, .77), (.35, .4), (.31, .12), (0, .1)], 14), nau,
     loc=(2.12, .0, .275), wob=lambda a, z: van(a, z, .006, 84))
tien('binh', muot([(0, .04), (.34, .03), (.38, 0), (.45, .1), (.69, .55), (.66, .98), (.36, 1.32), (.2, 1.46), (.185, 1.66), (.25, 1.76), (.235, 1.775), (.16, 1.66), (.17, 1.45), (.3, 1.28)], 14), ngoc,
     loc=(1.66, 1.5, 0), wob=lambda a, z: van(a, z, .002, 40))
# cành khô trong bình
canhkho = vat_lieu('canh', '5a4231', .8, color2='3c2a1d', scale=8)
nu = vat_lieu('nu', 'd8c5a6', .7)


def moc(p, d, n, r, lv):
    pts = [Vector(p)]
    for i in range(n):
        d = (Vector(d) + Vector([random.gauss(0, .16) for _ in range(3)]) + Vector((0, 0, .03))).normalized()
        pts.append(pts[-1] + d * .16)
        if lv and i > 2 and random.random() < .5:
            moc(pts[-1], d + Vector([random.gauss(0, .7) for _ in range(3)]), int(n * .5), r * .55, lv - 1)
        if lv < 2 and random.random() < .5:
            da('nu', random.uniform(.022, .038), nu, pts[-1], (1, 1, 1.2), .1, smooth=True, sub=2, seed=i)
    ong('canh', pts, r, canhkho, r1=r * .35)


moc((1.64, 1.5, 1.3), (-.25, 0, 1), 11, .02, 2)
moc((1.7, 1.5, 1.3), (.5, .05, 1), 9, .017, 2)
# dụng cụ: que gọt, miếng gỗ, mảnh vải gấp
ong('que', [(-.15, -1.25, .035), (.95, -1.02, .035)], .03, go)
ong('que', [(-.33, -1.29, .035), (-.15, -1.25, .035)], .014, vat_lieu('thep', 'b5b0a6', .3, 1))
# nắng xiên qua khung cửa sổ
sun = den('SUN', (-6, -1.2, 5.2), (.4, .6, .3), 5.2, 'ffd9ad', angle=.012)
d = (Vector((.4, .6, .3)) - Vector((-6, -1.2, 5.2))).normalized()
den_mat = vat_lieu('khung', '1a1512', .9)
q = d.to_track_quat('-Z', 'Y').to_euler()
g = Vector((.4, .6, .6)) - d * 5
right, up = q.to_matrix() @ Vector((1, 0, 0)), q.to_matrix() @ Vector((0, 1, 0))
for k in (-2.7, -.95, .8, 2.55):
    hop('do', (.16, 7, .05), den_mat, g + right * k, q, 0)
for k in (-2.2, -.6, 1.0, 2.6):
    hop('do', (7, .13, .05), den_mat, g + up * k, q, 0)
den('AREA', (-4.6, -2.6, 3.4), (.3, .1, .4), 210, 'dfe8f2', 3)
den('AREA', (4.5, -3, 2.2), (.8, .1, .5), 45, 'ffd8b4', 2.5)
may((.1, -6.6, 2.5), (.2, .1, .82), 49, 2.4, (.6, -.3, .6))
xuat('gom-moc')
