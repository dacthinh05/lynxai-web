"""Thanh sô-cô-la tám ô và hạt ca cao, dùng chung cho các cảnh Hạt Đậm."""
from chung import *

W, L, T, NX, NY = 2.0, 4.0, .30, 2, 4


def bo(ten, a, b, c, d):
    """Vật liệu mặt ngoài bóng nhẹ và mặt vừa bẻ có hạt."""
    return (vat_lieu(ten, a, .34, color2=b, scale=2.2, detail=3, bump=.03, bump_scale=9, rough2=.42, Coat_Weight=.2, Coat_Roughness=.2),
            vat_lieu(ten + ' vet', c, .72, color2=d, scale=7, bump=.5, bump_scale=34, speck='a87650', speck_scale=46, speck_cut=.70))


def em(a, b, x):
    t = min(1, max(0, (x - a) / (b - a)))
    return t * t * (3 - 2 * t)


def cao(x, y):
    """Mặt thanh: ô vát cạnh, rãnh sâu, mép bo."""
    cx, cy = W / NX, L / NY
    u, v = abs((x / cx) % 1 - .5) * cx, abs((y / cy) % 1 - .5) * cy
    d = min(cx / 2 - u, cy / 2 - v) - .03
    k = em(0, .1, d)
    e = min(1, max(0, min(x, W - x, y, L - y) / .06))
    return T * (.6 + .4 * k) * (.5 + .5 * math.sqrt(1 - (1 - e) ** 2))


def gay(x, z):
    """Đường gãy chung cho cả hai nửa, nên khép lại thì khít."""
    p = Vector((x * 1.7, z * 1.6, 3.7))
    return (.06 * noise.noise(p) + .036 * noise.noise(p * 2.7) + .03 * abs(noise.noise(p * 5.3))
            + .012 * noise.noise(p * 13) + .007 * noise.noise(p * 31) + .004 * noise.noise(p * 70))


def nua(y0, y1, mats, dau=None):
    """Đoạn thanh y0..y1, gốc tại đường gãy y=2. dau = 0/1: đầu nào vừa gãy."""
    nx, nz = 420, 54
    ys = []
    n = max(24, int(70 * (y1 - y0)))
    for j in range(n + 1):
        t = j / n
        if dau == 1:
            t = 1 - (1 - t) ** 1.8
        elif dau == 0:
            t = t ** 1.8
        ys.append(y0 + (y1 - y0) * t)
    v, f, mi, idx = [], [], [], {}

    def d(i, j, k):
        if (i, j, k) not in idx:
            x, y = W * i / nx, ys[j]
            if dau is not None:
                y += max(0, 1 - abs(y - (y1 if dau else y0)) / .3) * gay(x, .2 * k / nz)
            # lấy độ cao tại chỗ đã xê dịch để mặt rãnh vẫn phẳng
            z = cao(min(W - 1e-4, max(1e-4, x)), min(L - 1e-4, max(1e-4, y))) * k / nz
            idx[(i, j, k)] = len(v)
            v.append((x - W / 2, y - 2, z))
        return idx[(i, j, k)]

    m = len(ys) - 1
    for i in range(nx):
        for j in range(m):
            f.append((d(i, j, nz), d(i + 1, j, nz), d(i + 1, j + 1, nz), d(i, j + 1, nz)))
            f.append((d(i, j, 0), d(i, j + 1, 0), d(i + 1, j + 1, 0), d(i + 1, j, 0)))
            mi += [0, 0]
        for k in range(nz):
            f.append((d(i, 0, k), d(i + 1, 0, k), d(i + 1, 0, k + 1), d(i, 0, k + 1)))
            f.append((d(i, m, k), d(i, m, k + 1), d(i + 1, m, k + 1), d(i + 1, m, k)))
            mi += [int(dau == 0), int(dau == 1)]
    for j in range(m):
        for k in range(nz):
            f.append((d(0, j, k), d(0, j, k + 1), d(0, j + 1, k + 1), d(0, j + 1, k)))
            f.append((d(nx, j, k), d(nx, j + 1, k), d(nx, j + 1, k + 1), d(nx, j, k + 1)))
            mi += [0, 0]
    o = khoi('thanh', v, f, mats[0], True)
    o.data.materials.append(mats[1])
    for p, q in zip(o.data.polygons, mi):
        p.material_index = q
    o.data.set_sharp_from_angle(angle=math.radians(50))
    return o


def rai_hat(ds, mat, co=.3):
    """Hạt ca cao rang: thon hai đầu, vỏ nhăn dọc."""
    import bmesh
    for i, (x, y) in enumerate(ds):
        bm = bmesh.new()
        bmesh.ops.create_icosphere(bm, subdivisions=5, radius=1)
        q = Vector((i * 5.3, 0, 0))
        for v in bm.verts:
            c = v.co
            t = 1 - .3 * max(0, c.x) ** 2 - .12 * max(0, -c.x) ** 2
            a = math.atan2(c.z, c.y)
            k = 1 + .10 * noise.noise(c * 1.5 + q) + .035 * noise.noise(Vector((c.x * 1.3, math.cos(a) * 5, math.sin(a) * 5)) + q) + .012 * noise.noise(c * 14 + q)
            v.co = Vector((c.x * 1.22 * k + .0, c.y * .68 * t * k, c.z * .46 * t * k + .07 * c.x * c.x)) * co
        me = bpy.data.meshes.new('hat')
        bm.to_mesh(me)
        bm.free()
        o = bpy.data.objects.new('hat', me)
        bpy.context.collection.objects.link(o)
        me.materials.append(mat)
        for p in me.polygons:
            p.use_smooth = True
        o.location = (x, y, co * .46)
        o.rotation_euler = (random.uniform(-.3, .3), random.uniform(-.12, .12), random.uniform(0, 6.2))
