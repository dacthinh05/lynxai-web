"""Gọng Mạch 02: mặt trước acetate liền tấm, càng dẹt, bản lề ba khớp. 1 đơn vị = 100 mm.
Số đo cỡ M: tròng 52, cầu 19, càng 145, ngang 138 mm. Mặt kính quay về -y."""
from chung import *

MAT, CAU, CAO_TRONG, CANG = .52, .19, .335, 1.45
TAM = (MAT + CAU) / 2
# nửa phải đường viền ngoài, từ giữa cầu đi vòng qua đuôi mắt rồi về
VIEN = [(.045, .120), (.092, .160), (.170, .191), (.36, .203), (.53, .206), (.630, .200), (.682, .172), (.690, .126), (.668, .078), (.657, .0),
        (.648, -.095), (.618, -.172), (.540, -.211), (.36, -.217), (.185, -.211), (.106, -.180), (.068, -.105), (.056, -.022), (.036, .038)]


def cong(x):
    return .055 * (x / .69) ** 2


def bo_goc(cx, cy, w, h, r, n=22):
    p = []
    for i, (sx, sy) in enumerate(((1, 1), (-1, 1), (-1, -1), (1, -1))):
        for k in range(n + 1):
            a = math.pi / 2 * (i + k / n)
            p.append((cx + sx * (w / 2 - r) + r * math.cos(a), cy + sy * (h / 2 - r) + r * math.sin(a)))
    return p


def tam_phang(ten, vien, lo, day, bo, mat):
    """Tấm phẳng theo đường viền, khoét lỗ, bo cạnh rồi uốn theo mặt."""
    c = bpy.data.curves.new(ten, 'CURVE')
    c.dimensions, c.fill_mode = '2D', 'BOTH'
    c.extrude, c.bevel_depth, c.bevel_resolution = day / 2 - bo, bo, 7
    # bo cạnh nở ra ngoài đường viền, nên thụt vào trước
    c.offset = -bo
    if vien:
        s = c.splines.new('BEZIER')
        s.bezier_points.add(len(vien) - 1)
        for b, p in zip(s.bezier_points, vien):
            b.co = (*p, 0)
            b.handle_left_type = b.handle_right_type = 'AUTO'
        s.use_cyclic_u, s.resolution_u = True, 14
    for ps in lo:
        s = c.splines.new('POLY')
        s.points.add(len(ps) - 1)
        for b, p in zip(s.points, ps):
            b.co = (*p, 0, 1)
        s.use_cyclic_u = True
    o = bpy.data.objects.new(ten, c)
    bpy.context.collection.objects.link(o)
    bpy.context.view_layer.update()
    me = bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get()))
    bpy.data.objects.remove(o)
    v = [(p.co.x, cong(p.co.x) - p.co.z, p.co.y) for p in me.vertices]
    f = [tuple(q.vertices) for q in me.polygons]
    o = khoi(ten, v, f, mat, True)
    m = o.modifiers.new('han', 'WELD')
    m.merge_threshold = .0004
    # góc nhỏ hơn 40 độ thì mượt, mặt phẳng lớn giữ phẳng
    o.data.set_sharp_from_angle(angle=math.radians(40))
    o.modifiers.new('phap tuyen', 'WEIGHTED_NORMAL').keep_sharp = True
    return o


def dai(ten, diem, mat, n=44, e=4.2, chop=5):
    """Thanh dẹt bo cạnh qua các điểm (x, y, z, nửa dày, nửa cao)."""
    p = muot(diem, 14)
    v, f = [], []
    dau = [(p[0], k) for k in range(chop)] + [(q, None) for q in p] + [(p[-1], -1 - k) for k in range(chop)]
    for i, (q, k) in enumerate(dau):
        t = 1
        o = 0
        if k is not None:
            u = (k + .15) / chop if k >= 0 else (chop + k + .85 - .7) / chop
            t = math.sin(u * math.pi / 2)
            o = (1 - math.cos(u * math.pi / 2)) * .016 - .016 if k >= 0 else .016 - (1 - math.cos(u * math.pi / 2)) * .016
        a, b = (p[0], p[1]) if k is not None and k >= 0 else (p[-2], p[-1]) if k is not None else (p[max(0, i - chop - 1)], p[min(len(p) - 1, i - chop + 1)])
        d = (Vector(b[:3]) - Vector(a[:3])).normalized()
        ngang = Vector((1, 0, 0))
        ngang = (ngang - d * ngang.dot(d)).normalized()
        dung = d.cross(ngang)
        for j in range(n):
            g = 2 * math.pi * j / n
            x, z = math.cos(g), math.sin(g)
            rx, rz = q[3] - .010 * (1 - t), q[4] - .010 * (1 - t)
            w = Vector(q[:3]) + d * o + ngang * rx * math.copysign(abs(x) ** (2 / e), x) + dung * rz * math.copysign(abs(z) ** (2 / e), z)
            v.append(tuple(w))
    m = len(dau)
    for i in range(m - 1):
        for j in range(n):
            f.append((i * n + j, i * n + (j + 1) % n, (i + 1) * n + (j + 1) % n, (i + 1) * n + j))
    f += [tuple(range(n))[::-1], tuple((m - 1) * n + j for j in range(n))]
    return khoi(ten, v, f, mat, True)


def tru(ten, a, b, r, mat, bo=.0025):
    a, b = Vector(a), Vector(b)
    l = (b - a).length
    o = tien(ten, [(0, 0), (r - bo, 0), (r - bo * .3, bo * .3), (r, bo), (r, l - bo), (r - bo * .3, l - bo * .3), (r - bo, l), (0, l)], mat, 64, a)
    o.rotation_euler = (b - a).to_track_quat('Z', 'Y').to_euler()
    o.data.set_sharp_from_angle(angle=math.radians(50))
    return o


def gong_kinh(mats, loc=(0, 0, 0), rot=(0, 0, 0)):
    ds = []
    vien = VIEN + [(0, .052)] + [(-x, y) for x, y in reversed(VIEN)] + [(0, .110)]
    lo = [bo_goc(k * TAM, -.008, MAT, CAO_TRONG, .078) for k in (-1, 1)]
    ds.append(tam_phang('mat truoc', vien, lo, .046, .011, mats['frame']))
    for k in (-1, 1):
        # tròng cong nhẹ, nằm lọt trong vành
        ps = bo_goc(k * TAM, -.008, MAT + .006, CAO_TRONG + .006, .08)
        v, f, n = [], [], len(ps)
        for mat_ in (-.004, .006):
            for r in range(13):
                for x, y in ps:
                    q = r / 12
                    X, Y = k * TAM + (x - k * TAM) * q, -.008 + (y + .008) * q
                    v.append((X, cong(X) + mat_ - .016 * (1 - q * q), Y))
        for t in (0, 1):
            for r in range(12):
                for j in range(n):
                    a, b = (t * 13 + r) * n + j, (t * 13 + r) * n + (j + 1) % n
                    f.append((a, a + n, b + n, b) if t else (a, b, b + n, a + n))
        for j in range(n):
            a, b = 12 * n + j, 12 * n + (j + 1) % n
            f.append((a, b, b + 13 * n, a + 13 * n))
        ds.append(khoi('trong', v, f, mats['glass']))
        # đuôi mặt trước ôm ra sau, rồi tới bản lề và càng
        X, Y = k * .667, .137
        ds.append(dai('duoi', [(X, .045, Y, .020, .031), (X + k * .001, .070, Y, .0195, .030), (X + k * .001, .094, Y, .019, .029)], mats['frame']))
        ds.append(dai('cang', [(X + k * .001, .108, Y, .019, .029), (X + k * .003, .30, Y, .018, .028), (X + k * .002, .62, Y - .004, .016, .024), (X - k * .010, .92, Y - .012, .0145, .020),
                               (X - k * .022, 1.10, Y - .030, .0145, .020), (X - k * .034, 1.24, Y - .082, .0155, .022), (X - k * .048, 1.38, Y - .165, .017, .027), (X - k * .056, .1 + CANG * .94, Y - .222, .016, .025)], mats['frame']))
        hx = X - k * .024
        for a, b, m in ((-.024, -.009, 'trim'), (-.0085, .0085, 'steel'), (.009, .024, 'trim')):
            ds.append(tru('khop', (hx, .101, Y + a), (hx, .101, Y + b), .0105, mats[m]))
        for z in (.0245, -.0265):
            ds.append(tru('chot', (hx, .101, Y + z - .001), (hx, .101, Y + z + .002), .0055, mats['dark'], .001))
        for y, m in ((.076, 'trim'), (.132, 'trim')):
            ds.append(hop('la ban le', (.004, .044, .034), mats[m], (X - k * .0195, y, Y), bevel=.0015))
        # đinh tán: hai chấm ở đuôi mắt, hai chấm trên càng
        for dz in (-.011, .011):
            ds.append(tru('dinh', (X + k * .015, .150, Y + dz), (X + k * .0225, .150, Y + dz), .0052, mats['trim'], .002))
            ds.append(tru('dinh', (k * .648, cong(.648) - .020, Y + dz), (k * .648, cong(.648) - .0262, Y + dz), .0052, mats['trim'], .002))
        # ve mũi liền khối
        bpy.ops.mesh.primitive_uv_sphere_add(segments=48, ring_count=24, radius=1, location=(k * .083, .034, -.045))
        o = bpy.context.object
        o.scale, o.rotation_euler = (.013, .030, .058), (0, math.radians(-k * 14), math.radians(-k * 28))
        o.data.materials.append(mats['frame'])
        for p in o.data.polygons:
            p.use_smooth = True
        ds.append(o)
    cha = bpy.data.objects.new('gong', None)
    bpy.context.collection.objects.link(cha)
    for o in ds:
        o.parent = cha
    # mép dưới vành và đuôi càng cùng chạm mặt bàn
    goc = math.atan((.217 - .115) / 1.42)
    cha.location = (loc[0], loc[1], loc[2] + .217)
    cha.rotation_euler = (rot[0] + goc, rot[1], rot[2])
    return cha
