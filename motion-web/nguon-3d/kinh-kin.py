"""Kín Studio: đúng gọng Mạch 02 của mẫu, đặt trên bệ đá trước trụ rêu, quả cầu đất và vòm đá."""
from kinh import *

canh(1536, 1024, exposure=.45)
nen('5a2a34', .2)
gong = vat_lieu('acetate man', '7a1430', .12, color2='4c0a1e', scale=2.4, detail=3, Coat_Weight=1, Coat_Roughness=.03, Transmission_Weight=.22, IOR=1.49)
mats = {'frame': gong, 'trim': vat_lieu('vang', 'c99a5c', .2, 1), 'steel': vat_lieu('thep', 'd9d2c4', .2, 1),
        'dark': vat_lieu('chot', '3a2a2c', .3, .8),
        'glass': vat_lieu('trong', 'fffaf4', 0, Transmission_Weight=1, IOR=1.02, Coat_Weight=.6, Coat_Roughness=0)}
da_ = vat_lieu('da', 'c9a58f', .7, color2='b58d78', scale=1.8, bump=.45, bump_scale=14, speck='8c6455', speck_scale=30, speck_cut=.69)
tuong = vat_lieu('nen', '6d0f22', .9, color2='5a0b1b', scale=.7, bump=.25, bump_scale=6)
luoi('tuong', -9, 9, -3, 7, 50, 40, lambda x, y: .03 * noise.noise((x * .6, y * .6, 0)), tuong, (0, 3.7, 0), (math.pi / 2, 0, 0))
hop('san', (18, 9, .1), tuong, (0, 0, -.85), bevel=0)
hop('be', (5.4, 3.5, .8), da_, (.1, 1.0, -.4), (0, 0, .06), .03)
# gọng mở, đầu càng và vành dưới cùng chạm mặt đá
gong_kinh(mats, (-.12, -.28, .0), (0, 0, math.radians(-27)))

# khối hình học màu rêu và mận làm nền cho gọng
reu = vat_lieu('reu', '63652a', .62, color2='55571f', scale=1.5, bump=.2, bump_scale=30)
tien('tru', [(0, 0), (.6, 0), (.62, .02), (.62, .86), (.6, .88), (0, .88)], reu, loc=(1.22, 1.75, 0))
bpy.ops.mesh.primitive_uv_sphere_add(segments=128, ring_count=64, radius=.27, location=(.42, 1.35, .27))
bpy.context.object.data.materials.append(vat_lieu('cau', 'b9603f', .5, color2='a65234', scale=2, bump=.15, bump_scale=40))
bpy.ops.object.shade_smooth()
v, f = [], []
for i in range(65):
    a = math.pi * i / 64
    for r in (.42, .72):
        for y in (0, .3):
            v.append((r * math.cos(a), y, .55 + r * math.sin(a)))
for i in range(64):
    k = i * 4
    f += [(k, k + 4, k + 5, k + 1), (k + 2, k + 3, k + 7, k + 6), (k, k + 2, k + 6, k + 4), (k + 1, k + 5, k + 7, k + 3)]
khoi('vom', v, f, da_, False, (-.78, 1.65, 0))
for x in (-.78 - .57, -.78 + .57):
    hop('chan vom', (.3, .3, .55), da_, (x, 1.8, .275), bevel=.004)
den('AREA', (-3.4, -1.6, 3.3), (0, 0, .1), 210, 'fff0e2', .8, 2.4)
den('AREA', (3.2, 1.8, 2.7), (.1, 0, .1), 150, 'ffc4a8', 1.6)
den('AREA', (0, -4.4, 1.0), (0, 0, .1), 22, 'ffe4da', 3, .5)
den('SPOT', (-1.5, .8, 3.4), (.4, 3.1, 1.1), 260, 'ff8a80', 1).data.spot_size = 1.2
may((-.25, -5.2, 1.55), (.12, .0, .27), 74, 4, (0, -.45, .15))
xuat('kinh-kin', 700)
