"""Afterlight: chai nước hoa hổ phách trên bệ đá, vệt nắng xiên qua tường vữa."""
from chung import *

s = canh(1536, 1024)
# giữ đúng sắc hổ phách, AgX kéo màu này về hồng
s.view_settings.look = 'None'
s.view_settings.view_transform = 'Khronos PBR Neutral'
s.view_settings.exposure = .1
s.cycles.caustics_refractive = True
s.cycles.caustics_reflective = True
s.cycles.sample_clamp_indirect = 12
nen('f3ebe0', .62)
da_ = vat_lieu('travertine', 'e0d5c1', .62, color2='cdbd9f', scale=1.6, bump=.45, bump_scale=16, speck='9c8060', speck_scale=22, speck_cut=.69, stretch=(1, 1, 5))
tuong = vat_lieu('vua', 'e6dccb', .93, color2='dccfb8', scale=.8, bump=.35, bump_scale=9)
kinh = vat_lieu('kinh', 'fff8ee', 0, Transmission_Weight=1, IOR=1.5)
dong = vat_lieu('dong', '8a5a34', .24, 1, color2='7a4c2a', scale=3, rough2=.33, bump=.05, bump_scale=40, stretch=(6, 6, .4))
vang = vat_lieu('vang', 'c08a4a', .2, 1)
nuoc = bpy.data.materials.new('nuoc hoa')
nuoc.use_nodes = True
t = nuoc.node_tree
b = t.nodes['Principled BSDF']
b.inputs['Base Color'].default_value = (1, 1, 1, 1)
b.inputs['Roughness'].default_value = 0
b.inputs['Transmission Weight'].default_value = 1
b.inputs['IOR'].default_value = 1.36
v = t.nodes.new('ShaderNodeVolumeAbsorption')
v.inputs[0].default_value = (*(1, .70, .03), 1)
v.inputs[1].default_value = 4.6
t.links.new(v.outputs[0], t.nodes['Material Output'].inputs['Volume'])

X, Z0 = 1.12, .9
W, D, H = 1.18, .62, 1.5
# bệ và tường
hop('be', (5.2, 2.5, Z0), da_, (1.75, .25, Z0 / 2), bevel=.025)
luoi('tuong', -12, 12, -3, 9, 60, 40, lambda x, y: .02 * noise.noise((x, y, 0)), tuong, (0, 2.9, 0), (math.pi / 2, 0, 0))
hop('san', (24, 12, .1), tuong, (0, 0, -.05), bevel=0)
hop('cot', (1.15, .9, 8), da_, (3.1, 2.2, 3.4), bevel=.04)
# thân chai: vỏ kính, lòng rỗng, nước chồng lên thành trong một chút
hop('vo', (W, D, H), kinh, (X, 0, Z0 + H / 2 + .001), bevel=.085, seg=8)
hop('long', (W - .15, D - .15, H - .27), kinh, (X, 0, Z0 + H / 2 + .055), bevel=.06, seg=8, flip=True)
hop('nuoc', (W - .146, D - .146, H - .42), nuoc, (X, 0, Z0 + .2 + (H - .42) / 2 - .003), bevel=.06, seg=8)
# rãnh dọc trên thân kính
for i in range(-3, 4):
    if i:
        ong('ranh', [(X + i * .135, -D / 2 - .002, Z0 + .2), (X + i * .135, -D / 2 - .002, Z0 + H - .24)], .011, kinh)
zt = Z0 + H
tien('co', [(0, 0), (.235, 0), (.25, .015), (.25, .05), (.215, .065), (.215, .17), (0, .17)], vang, loc=(X, 0, zt))
tien('ong bom', [(.016, 0), (.016, H - .28)], kinh, 24, (X, 0, Z0 + .2))
tien('nap', [(0, 0), (.325, 0), (.345, .02), (.345, .50), (.33, .525), (.3, .535), (0, .535)], dong, 256, (X, 0, zt + .15),
     wob=lambda a, z: 1 + .006 * math.cos(72 * a) * (.03 < z < .49))
tien('vien', [(.35, 0), (.356, .012), (.35, .024)], vang, loc=(X, 0, zt + .2))
# nắng thấp, có khe chắn tạo vệt sáng
src, tgt = Vector((-5.4, -3.6, 5.6)), Vector((1.2, .2, 1.5))
den('SUN', src, tgt, 5.0, 'ffe3c0', angle=.02)
d = (tgt - src).normalized()
q = d.to_track_quat('-Z', 'Y').to_euler()
up, right = q.to_matrix() @ Vector((0, 1, 0)), q.to_matrix() @ Vector((1, 0, 0))
toi = vat_lieu('chan', '15100b', .9)
g = tgt - d * 4.2
for a, b_ in ((-7, -2.9), (-2.0, -1.45), (1.5, 7)):
    hop('chan', (b_ - a, 12, .02), toi, g + right * (a + b_) / 2, q, 0).visible_camera = False
den('AREA', (-2.4, -4.2, 3.4), (1, 0, 1.6), 130, 'fff5ea', 2.4)
den('AREA', (4.4, 1.4, 2.6), (1.2, 0, 1.6), 95, 'ffd39a', 1.2, 2.6)
o = den('AREA', (1.2, 2.3, 2.0), (1.12, 0, 1.6), 24, 'ffdca0', 3.4, 3.4)
o.visible_camera = o.visible_glossy = o.visible_transmission = False
# thẻ sáng sau chai, chỉ thấy qua kính: sáng ở giữa, tắt dần ra mép
the = bpy.data.materials.new('the')
the.use_nodes = True
t = the.node_tree
t.nodes.clear()
co, gr, mp = (t.nodes.new('ShaderNode' + k) for k in ('TexCoord', 'TexGradient', 'Mapping'))
gr.gradient_type = 'SPHERICAL'
mp.inputs['Location'].default_value = (.28, 0, -.35)
e, u = t.nodes.new('ShaderNodeEmission'), t.nodes.new('ShaderNodeOutputMaterial')
m = t.nodes.new('ShaderNodeMapRange')
m.inputs[2].default_value, m.inputs[3].default_value, m.inputs[4].default_value = .8, .42, 1.5
t.links.new(co.outputs['Object'], mp.inputs[0])
t.links.new(mp.outputs[0], gr.inputs[0])
t.links.new(gr.outputs[0], m.inputs[0])
t.links.new(m.outputs[0], e.inputs[1])
e.inputs[0].default_value = (*mau('ffe2b4'), 1)
t.links.new(e.outputs[0], u.inputs[0])
c = hop('the', (W - .2, .01, H - .3), the, (X, .75, Z0 + H / 2), bevel=0)
c.visible_camera = c.visible_diffuse = c.visible_glossy = c.visible_shadow = False
may((.12, -7.6, 2.35), (.12, 0, 1.76), 62, 5.6, (1.12, -.3, 1.7))
xuat('afterlight', 1500)
