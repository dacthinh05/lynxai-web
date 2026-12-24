"""Lối R1: đúng chiếc xe của mẫu, dựng bên bờ sông lúc chạng vạng. Không có người."""
from chung import *

s = canh(1536, 1024, exposure=.6)
# trời chạng vạng: dải cam ở chân trời, tím rồi xanh ở trên
t = s.world.node_tree
n, l = t.nodes, t.links
co, sep, rp = n.new('ShaderNodeTexCoord'), n.new('ShaderNodeSeparateXYZ'), n.new('ShaderNodeValToRGB')
nz, ad, mp = n.new('ShaderNodeTexNoise'), n.new('ShaderNodeMath'), n.new('ShaderNodeMapping')
mp.inputs['Scale'].default_value = (1.4, 1.4, 11)
l.new(co.outputs['Generated'], mp.inputs[0])
l.new(mp.outputs[0], nz.inputs['Vector'])
nz.inputs['Scale'].default_value, nz.inputs['Detail'].default_value = 1.5, 6
l.new(co.outputs['Generated'], sep.inputs[0])
ad.operation = 'MULTIPLY_ADD'
l.new(nz.outputs[0], ad.inputs[0])
ad.inputs[1].default_value = .13
l.new(sep.outputs[2], ad.inputs[2])
l.new(ad.outputs[0], rp.inputs[0])
e = rp.color_ramp.elements
e[0].position, e[0].color = .05, (*mau('e8976a'), 1)
e[1].position, e[1].color = .9, (*mau('27335f'), 1)
for p, c in ((.10, 'd99a92'), (.17, 'a68ab4'), (.30, '6f76ad'), (.5, '46568f')):
    x = e.new(p)
    x.color = (*mau(c), 1)
l.new(rp.outputs[0], n['Background'].inputs[0])
n['Background'].inputs[1].default_value = .95

son = vat_lieu('son ngoc', '4f9f90', .26, .35, Coat_Weight=1, Coat_Roughness=.05)
kim, den_, cao = vat_lieu('nhom', 'a9b2b2', .3, 1), vat_lieu('nhua den', '15191b', .42), vat_lieu('cao su', '14161a', .78, bump=.2, bump_scale=60)
mats = {'paint': son, 'rubber': cao, 'metal': kim, 'chrome': vat_lieu('crom', 'd6dad8', .12, 1), 'edge': vat_lieu('den mo', '1c2224', .38, .5),
        'wire': vat_lieu('nan', '9aa4a6', .28, 1), 'gold': vat_lieu('xich', 'a08a55', .32, 1), 'led': phat('den truoc', 'fff1d0', 22),
        'red': phat('den sau', 'ff2a14', 14), 'decal': vat_lieu('de can', 'd9eee4', .5), 'pack': vat_lieu('pin', '2e4a44', .35, .4, Coat_Weight=.5),
        'packEnd': den_, 'darkRotor': vat_lieu('moay o', '23282a', .35, .7)}
xe = khoi_mau('loi-xe', mats, (0, 0, 0), (0, 0, math.radians(-13)), 1, 38)
# lề lát gạch còn ẩm
gach = vat_lieu('gach', '4c4a50', .5, color2='38363d', scale=1.1, rough2=.13, bump=.12, bump_scale=26)
nx, ny = 26, 15
for i in range(-nx, nx):
    for j in range(-5, ny):
        w, d = .42, .21
        x = i * w + (w / 2 if j % 2 else 0)
        o = hop('g', (w - .008, d - .008, .05), gach, (x, j * d - .6, -.025 + random.uniform(-.0018, .0018)), (random.gauss(0, .003), random.gauss(0, .003), 0), .004, 2)
hop('duoi gach', (30, 6, .05), vat_lieu('mach', '1b1a1d', .9), (0, .5, -.055), bevel=0)
# gờ đá, lan can
be_tong = vat_lieu('be tong', '6a6468', .8, color2='585258', scale=1.2, bump=.3, bump_scale=18)
hop('go', (30, .42, .34), be_tong, (0, 2.75, .12), bevel=.025)
thep = vat_lieu('thep son', '20262b', .35, .8)
for i in range(-9, 10):
    hop('tru', (.05, .05, .82), thep, (i * 1.5 + .5, 2.75, .68), bevel=.006)
for z in (.62, .86):
    ong('day', [(-15, 2.75, z), (15, 2.75, z)], .008, kim)
ong('tay vin', [(-15, 2.75, 1.1), (15, 2.75, 1.1)], .032, thep)
# mặt sông
nuoc = vat_lieu('nuoc', '1c2740', .05, bump=.55, bump_scale=2.4, stretch=(.35, 1.4, 1), IOR=1.33)
nuoc.node_tree.nodes['Bump'].inputs['Distance'].default_value = .12
hop('song', (900, 420, .1), nuoc, (0, 215, -1.6), bevel=0)
# núi xa
for y, a, c in ((400, 46, '4b4c78'), (330, 30, '3a3c63')):
    luoi('nui', -420, 420, 0, 1, 220, 1, lambda x, v, a=a, y=y: v * (a * (.55 + .6 * noise.noise((x * .006, y, 0)) + .16 * noise.noise((x * .03, y, 1)))) - 4,
         phat('nui', c, .55), (0, y, 0))
# thành phố bên kia: khối nhà có ô cửa sáng đèn
nha = vat_lieu('nha', '4a4c70', .8)
cua = [phat('cua', c, k) for c, k in (('ffc37a', 5), ('ffe2b0', 4), ('ff9f5a', 5))]
rnd = random.Random(11)
x = -190
while x < 200:
    w, h = rnd.uniform(6, 15), rnd.choice((7, 9, 12, 16, 24, 34)) * rnd.uniform(.8, 1.15)
    y = rnd.uniform(262, 300)
    hop('nha', (w, 8, h), nha, (x, y, h / 2 - 1.5), bevel=0)
    v, f = [], []
    for a in range(int(w / 1.5)):
        for b in range(int(h / 2)):
            if rnd.random() < .3:
                px, pz, k = x - w / 2 + .8 + a * 1.5, b * 2 + .3, len(v)
                v += [(px, y - 4.06, pz), (px + .7, y - 4.06, pz), (px + .7, y - 4.06, pz + .9), (px, y - 4.06, pz + .9)]
                f.append((k, k + 1, k + 2, k + 3))
    if f:
        khoi('cua', v, f, rnd.choice(cua), False)
    x += w + rnd.uniform(.5, 7)
# cầu vòm thép thắp đèn
vang = phat('den cau', 'ffab4d', 3.2)
Y = 175
hop('mat cau', (330, 5, 1.1), nha, (30, Y, 6), bevel=0)
ong('den mat cau', [(-135, Y - 2.7, 6.9), (195, Y - 2.7, 6.9)], .16, vang)
for cx, r in ((-8, 27), (46, 27), (100, 27)):
    pts = [(cx + r * math.cos(math.pi * i / 40), Y - 2.4, 6.4 + 11 * math.sin(math.pi * i / 40)) for i in range(41)]
    ong('vom', pts, .3, vang)
    for i in range(4, 37, 3):
        ong('cap', [pts[i], (pts[i][0], Y - 2.4, 6.4)], .09, phat('cap', 'ffbf78', .7))
    hop('tru cau', (3, 5, 9), nha, (cx - r, Y, 2), bevel=0)
# đèn đường hắt sáng ấm lên xe
den('AREA', (-2.6, -2.8, 3.2), (0, 0, .5), 95, 'ffd2a2', .9)
den('AREA', (2.8, 1.6, 2.5), (.1, 0, .55), 85, '9db4ff', 1.2, 1.8)
den('AREA', (.3, -4.2, 1.1), (0, 0, .5), 26, 'ffe9d6', 2.6, .8)
may((.18, -4.35, .8), (.03, 0, .66), 58, 2.4, (0, -.05, .55))
xuat('loi-xe')
