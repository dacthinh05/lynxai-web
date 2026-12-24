"""Đồ nghề chung để dựng ảnh tĩnh cho Motion Web bằng Blender (bpy 4.5, Cycles).
Mọi hình khối và vật liệu đều sinh từ mã, không tải mô hình, ảnh hay vân bề mặt nào."""
import bpy, math, os, random, sys
from mathutils import Vector, noise

HERE = os.path.dirname(os.path.abspath(__file__))


def canh(w, h, look='AgX - Medium High Contrast', exposure=0.0, seed=7):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    random.seed(seed)
    s = bpy.context.scene
    s.render.engine = 'CYCLES'
    p = bpy.context.preferences.addons['cycles'].preferences
    for kind in ('OPTIX', 'CUDA', 'HIP', 'METAL', 'NONE'):
        try:
            p.compute_device_type = kind
            p.get_devices()
            if kind != 'NONE' and any(d.type == kind for d in p.devices):
                for d in p.devices:
                    d.use = d.type == kind
                s.cycles.device = 'GPU'
                break
        except TypeError:
            continue
    s.render.resolution_x, s.render.resolution_y = w, h
    s.view_settings.view_transform = 'AgX'
    s.view_settings.look = look
    s.view_settings.exposure = exposure
    s.cycles.use_denoising = True
    s.cycles.max_bounces = 14
    s.cycles.transmission_bounces = 14
    s.cycles.sample_clamp_indirect = 8
    w_ = bpy.data.worlds.new('W')
    s.world = w_
    w_.use_nodes = True
    return s


def nen(color, strength):
    b = bpy.context.scene.world.node_tree.nodes['Background']
    b.inputs[0].default_value = (*mau(color), 1)
    b.inputs[1].default_value = strength


def mau(h):
    if not isinstance(h, str):
        return h
    v = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    return tuple(c / 12.92 if c <= .04045 else ((c + .055) / 1.055) ** 2.4 for c in v)


def vat_lieu(name, color, rough=.5, metal=0, color2=None, scale=4, detail=6, bump=0, bump_scale=30,
             speck=None, speck_scale=60, speck_cut=.68, stretch=(1, 1, 1), rough2=None, **kw):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    t = m.node_tree
    n, l = t.nodes, t.links
    b = n['Principled BSDF']
    b.inputs['Base Color'].default_value = (*mau(color), 1)
    b.inputs['Roughness'].default_value = rough
    b.inputs['Metallic'].default_value = metal
    for k, v in kw.items():
        b.inputs[k.replace('_', ' ')].default_value = (*mau(v), 1) if isinstance(v, str) else v
    co = n.new('ShaderNodeTexCoord')
    mp = n.new('ShaderNodeMapping')
    mp.inputs['Scale'].default_value = stretch
    l.new(co.outputs['Object'], mp.inputs[0])

    def nz(sc, det=detail):
        x = n.new('ShaderNodeTexNoise')
        x.inputs['Scale'].default_value = sc
        x.inputs['Detail'].default_value = det
        l.new(mp.outputs[0], x.inputs['Vector'])
        return x.outputs[0]

    def ramp(src, a, c):
        x = n.new('ShaderNodeMapRange')
        x.inputs[1].default_value, x.inputs[2].default_value = a, c
        l.new(src, x.inputs[0])
        return x.outputs[0]

    out = None
    if color2:
        mix = n.new('ShaderNodeMix')
        mix.data_type = 'RGBA'
        l.new(ramp(nz(scale), .33, .67), mix.inputs[0])
        mix.inputs[6].default_value = (*mau(color), 1)
        mix.inputs[7].default_value = (*mau(color2), 1)
        out = mix.outputs[2]
    if speck:
        mix = n.new('ShaderNodeMix')
        mix.data_type = 'RGBA'
        l.new(ramp(nz(speck_scale, 1), speck_cut, speck_cut + .03), mix.inputs[0])
        if out:
            l.new(out, mix.inputs[6])
        else:
            mix.inputs[6].default_value = (*mau(color), 1)
        mix.inputs[7].default_value = (*mau(speck), 1)
        out = mix.outputs[2]
    if out:
        l.new(out, b.inputs['Base Color'])
    if rough2 is not None:
        x = n.new('ShaderNodeMapRange')
        x.inputs[1].default_value, x.inputs[2].default_value = .38, .62
        x.inputs[3].default_value, x.inputs[4].default_value = rough, rough2
        l.new(nz(scale * .8), x.inputs[0])
        l.new(x.outputs[0], b.inputs['Roughness'])
    if bump:
        x = n.new('ShaderNodeBump')
        x.inputs['Strength'].default_value = bump
        x.inputs['Distance'].default_value = .02
        l.new(nz(bump_scale, 8), x.inputs['Height'])
        l.new(x.outputs[0], b.inputs['Normal'])
    return m


def phat(name, color, strength):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    n = m.node_tree.nodes
    n.clear()
    e, o = n.new('ShaderNodeEmission'), n.new('ShaderNodeOutputMaterial')
    e.inputs[0].default_value = (*mau(color), 1)
    e.inputs[1].default_value = strength
    m.node_tree.links.new(e.outputs[0], o.inputs[0])
    return m


def khoi(name, verts, faces, mat=None, smooth=True, loc=(0, 0, 0), rot=(0, 0, 0), sub=0):
    me = bpy.data.meshes.new(name)
    me.from_pydata([tuple(v) for v in verts], [], faces)
    me.validate()
    me.update()
    o = bpy.data.objects.new(name, me)
    bpy.context.collection.objects.link(o)
    o.location, o.rotation_euler = loc, rot
    if mat:
        me.materials.append(mat)
    for p in me.polygons:
        p.use_smooth = smooth
    if sub:
        d = o.modifiers.new('s', 'SUBSURF')
        d.levels = d.render_levels = sub
    return o


def tien(name, prof, mat, seg=192, loc=(0, 0, 0), wob=None, rot=(0, 0, 0)):
    """Khối tròn xoay từ biên dạng [(bán kính, cao)]."""
    v, f, n = [], [], len(prof)
    for i in range(seg):
        a = 2 * math.pi * i / seg
        for r, z in prof:
            k = wob(a, z) if wob else 1
            v.append((r * k * math.cos(a), r * k * math.sin(a), z))
    for i in range(seg):
        j = (i + 1) % seg
        for k in range(n - 1):
            f.append((i * n + k, j * n + k, j * n + k + 1, i * n + k + 1))
    return khoi(name, v, f, mat, True, loc, rot)


def muot(pts, n=12):
    """Catmull-Rom qua các điểm (r, z)."""
    p = [pts[0]] + list(pts) + [pts[-1]]
    out = []
    for i in range(1, len(p) - 2):
        a, b, c, d = p[i - 1:i + 3]
        for k in range(n):
            t = k / n
            out.append(tuple(.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t
                                   + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t ** 3) for j in range(len(b))))
    out.append(tuple(pts[-1]))
    return out


def hop(name, size, mat, loc=(0, 0, 0), rot=(0, 0, 0), bevel=.02, seg=4, flip=False):
    import bmesh
    bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=1)
    for v in bm.verts:
        v.co = Vector((v.co.x * size[0], v.co.y * size[1], v.co.z * size[2]))
    if bevel:
        bmesh.ops.bevel(bm, geom=bm.edges[:], offset=bevel, segments=seg, profile=.5, affect='EDGES')
    if flip:
        bmesh.ops.reverse_faces(bm, faces=bm.faces[:])
    me = bpy.data.meshes.new(name)
    bm.to_mesh(me)
    bm.free()
    o = bpy.data.objects.new(name, me)
    bpy.context.collection.objects.link(o)
    o.location, o.rotation_euler = loc, rot
    if mat:
        me.materials.append(mat)
    if bevel:
        for p in me.polygons:
            p.use_smooth = True
        o.modifiers.new('w', 'WEIGHTED_NORMAL').keep_sharp = True
    return o


def luoi(name, x0, x1, y0, y1, nx, ny, h, mat, loc=(0, 0, 0), rot=(0, 0, 0)):
    """Mặt lưới với độ cao h(x, y)."""
    v = [(x0 + (x1 - x0) * i / nx, y0 + (y1 - y0) * j / ny, 0) for j in range(ny + 1) for i in range(nx + 1)]
    v = [(x, y, h(x, y)) for x, y, _ in v]
    w = nx + 1
    f = [(j * w + i, j * w + i + 1, (j + 1) * w + i + 1, (j + 1) * w + i) for j in range(ny) for i in range(nx)]
    return khoi(name, v, f, mat, True, loc, rot)


def da(name, r, mat, loc, sq=(1, 1, .7), amp=.35, freq=1.4, smooth=False, sub=4, seed=0, vat=9):
    """Cục đá hoặc mảnh vỡ: khối cầu bị vạt mặt và nhiễu."""
    import bmesh
    bm = bmesh.new()
    bmesh.ops.create_icosphere(bm, subdivisions=sub, radius=1)
    rnd = random.Random(seed)
    cuts = [(Vector([rnd.uniform(-1, 1) for _ in range(3)]).normalized(), rnd.uniform(.55, .8)) for _ in range(vat)]
    off = Vector((seed * 3.1, seed * 1.7, 0))
    for v in bm.verts:
        c = v.co.copy()
        for n, d in cuts:
            k = c.dot(n)
            if k > d:
                c -= n * (k - d) * .92
        c *= 1 + amp * .35 * noise.noise(c * freq * 2 + off) + amp * .12 * noise.noise(c * freq * 9 + off)
        v.co = Vector((c.x * sq[0], c.y * sq[1], c.z * sq[2])) * r
    me = bpy.data.meshes.new(name)
    bm.to_mesh(me)
    bm.free()
    o = bpy.data.objects.new(name, me)
    bpy.context.collection.objects.link(o)
    o.location = loc
    o.rotation_euler = (0, 0, rnd.uniform(0, 6))
    me.materials.append(mat)
    for p in me.polygons:
        p.use_smooth = smooth
    return o


def ong(name, pts, r, mat, cyclic=False, r1=None):
    c = bpy.data.curves.new(name, 'CURVE')
    c.dimensions = '3D'
    c.bevel_depth = r
    c.bevel_resolution = 5
    s = c.splines.new('POLY')
    s.points.add(len(pts) - 1)
    for i, p in enumerate(pts):
        s.points[i].co = (*p, 1)
        s.points[i].radius = 1 if r1 is None else 1 + (r1 / r - 1) * i / (len(pts) - 1)
    s.use_cyclic_u = cyclic
    s.use_smooth = True
    o = bpy.data.objects.new(name, c)
    bpy.context.collection.objects.link(o)
    if mat:
        c.materials.append(mat)
    return o


def huong(o, to):
    o.rotation_euler = (Vector(to) - o.location).to_track_quat('-Z', 'Y').to_euler()


def may(loc, to, lens=60, fstop=None, focus=None, shift=(0, 0)):
    c = bpy.data.cameras.new('C')
    o = bpy.data.objects.new('C', c)
    bpy.context.collection.objects.link(o)
    o.location = loc
    huong(o, to)
    c.lens = lens
    c.shift_x, c.shift_y = shift
    if fstop:
        c.dof.use_dof = True
        c.dof.aperture_fstop = fstop
        c.dof.focus_distance = (Vector(focus or to) - Vector(loc)).length
    bpy.context.scene.camera = o
    return o


def den(kind, loc, to, power, color='ffffff', size=1, size_y=None, angle=None):
    d = bpy.data.lights.new('L', kind)
    o = bpy.data.objects.new('L', d)
    bpy.context.collection.objects.link(o)
    o.location = loc
    huong(o, to)
    d.energy = power
    d.color = mau(color)
    if kind == 'AREA':
        d.size = size
        if size_y:
            d.shape = 'RECTANGLE'
            d.size_y = size_y
    if angle is not None:
        d.angle = angle
    return o


def xuat(name, spp=None):
    """python <canh>.py <thư mục ra> [số mẫu] [tỉ lệ %]"""
    s = bpy.context.scene
    a = sys.argv[1:]
    out = a[0] if a else '.'
    s.cycles.samples = int(a[1]) if len(a) > 1 else (spp or 512)
    s.render.resolution_percentage = int(a[2]) if len(a) > 2 else 100
    s.render.image_settings.file_format = 'PNG'
    s.render.filepath = os.path.join(os.path.abspath(out), name + '.png')
    bpy.ops.render.render(write_still=True)


def khoi_mau(mau_id, mats, loc=(0, 0, 0), rot=(0, 0, 0), scale=1, goc=35, bo=()):
    """Nạp khối của mẫu web (trục y hướng lên) thành từng phần theo vật liệu."""
    import json, subprocess, tempfile, bmesh
    f = os.path.join(tempfile.gettempdir(), 'khoi-' + mau_id + '.json')
    subprocess.run(['node', os.path.join(HERE, 'xuat-khoi.cjs'), f], check=True)
    data = json.load(open(f))
    cha = bpy.data.objects.new(mau_id, None)
    bpy.context.collection.objects.link(cha)
    for ten, d in data.items():
        if ten in bo:
            continue
        v = [(d[i], -d[i + 2], d[i + 1]) for i in range(0, len(d), 3)]
        me = bpy.data.meshes.new(ten)
        me.from_pydata(v, [], [(i, i + 1, i + 2) for i in range(0, len(v), 3)])
        bm = bmesh.new()
        bm.from_mesh(me)
        bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=.0002)
        bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
        for e in bm.edges:
            e.smooth = len(e.link_faces) == 2 and e.calc_face_angle(0) < math.radians(goc)
        for p in bm.faces:
            p.smooth = True
        bm.to_mesh(me)
        bm.free()
        o = bpy.data.objects.new(ten, me)
        bpy.context.collection.objects.link(o)
        me.materials.append(mats[ten])
        o.parent = cha
    cha.location, cha.rotation_euler, cha.scale = loc, rot, (scale,) * 3
    return cha
