"""python kiem/do-net.py [--goc http://127.0.0.1:8472/motion-web/] [--co 1920x1080] [--mau bobong,...]
Cuộn từng mẫu ở 1920x1080, so điểm ảnh thật của phim, khung phim và ảnh với chỗ nó hiển thị.
Nguồn nhỏ hơn chỗ hiển thị nghĩa là trình duyệt đang phóng to, người xem thấy mờ: báo trượt.
Soi được: thẻ img, video, ảnh nền CSS, ảnh vẽ lên canvas 2D (đo ở từng lệnh drawImage, tính cả phần bị cắt),
và số điểm ảnh của chính canvas, kể cả WebGL. Không soi được ảnh dán lên vật 3D, và không chấm ảnh nén quá tay.
Mẫu trong NO là mẫu đã biết còn mờ: vẫn in ra nhưng không tính trượt. Sửa xong thì xóa khỏi NO.
Trả mã 1 nếu có mẫu trượt. Cần Playwright cho Python và Chrome."""
import argparse, importlib.util, os, sys
from playwright.sync_api import TimeoutError, sync_playwright

sys.dont_write_bytecode = True
_s = importlib.util.spec_from_file_location('che_khuat', os.path.join(os.path.dirname(os.path.abspath(__file__)), 'che-khuat.py'))
_k = importlib.util.module_from_spec(_s)
_s.loader.exec_module(_k)
MAU, DO_HOA = _k.MAU, _k.DO_HOA
# tam-meo: con mèo do AI dựng, phim chỉ rộng 944 điểm ảnh, ở màn 1920 hiện rộng 1221 tới 1380 nên còn hơi mềm.
NO = {'thu-vien', 'moc', 'nha-quang', 'tuyen-hang', 'khach-san', 'tach', 'gian', 'bep', 'forme', 'apex', 'afterlight', 'stillwild', 'tam-meo'}
# Mẫu dựng hoàn toàn bằng HTML và CSS. Mẫu ngoài danh sách này mà không thấy hình nào thì là bước kiểm hỏng: báo trượt.
KHONG_HINH = {'ca-kip'}
SAN = .97  # chừa sai số làm tròn
NHO = 120  # bỏ qua hình hiển thị hẹp hơn ngần này điểm ảnh

MOC = r'''(() => {
  const P = CanvasRenderingContext2D.prototype, goc = P.drawImage;
  P.drawImage = function (s, ...a) {
    try {
      const nw = s.naturalWidth || s.videoWidth || s.displayWidth || s.width, nh = s.naturalHeight || s.videoHeight || s.displayHeight || s.height;
      const [sw, sh, dw, dh] = a.length > 4 ? [a[2], a[3], a[6], a[7]] : a.length > 2 ? [nw, nh, a[2], a[3]] : [nw, nh, nw, nh];
      const m = this.getTransform(), rong = Math.abs(dw) * Math.hypot(m.a, m.b), cao = Math.abs(dh) * Math.hypot(m.c, m.d);
      // canvas nháp vẽ sang canvas khác thì mang theo tỉ lệ của ảnh gốc
      const cu = s instanceof HTMLCanvasElement || self.OffscreenCanvas && s instanceof OffscreenCanvas ? s.__net : null;
      if (rong > 8 && cao > 8) (this.canvas.__net ||= new Map()).set(cu ? [...cu.keys()][0] : (s.currentSrc || s.src || s.constructor.name),
        { nguon: Math.round(nw) + 'x' + Math.round(nh), rong, tile: Math.min(sw / rong, sh / cao) * (cu ? Math.min(1, ...[...cu.values()].map(x => x.tile)) : 1) });
    } catch (e) {}
    return goc.call(this, s, ...a);
  };
})()'''

SOI = r'''async () => {
  const ra = [], W = innerWidth, H = innerHeight, q = devicePixelRatio, ten = u => u.startsWith('data:') || u.startsWith('blob:') ? u.slice(0, 24) : new URL(u, location).pathname.split('/').slice(-3).join('/');
  const nhoe = e => { for (let p = e; p; p = p.parentElement) if (/blur\((?!0px)/.test(getComputedStyle(p).filter)) return true; };  // cố ý làm nhòe
  const thay = e => { const r = e.getBoundingClientRect(); return r.width >= NHO && r.height > 40 && r.right > 0 && r.left < W && r.bottom > 0 && r.top < H && e.checkVisibility({ opacityProperty: true, visibilityProperty: true }) && !nhoe(e) && r; };
  // hình đang xoay thì khung bao rộng hơn hình thật: lấy kích thước bố cục nhân tỉ lệ phóng của các lớp cha
  const co = (e, r) => {
    let m = new DOMMatrix();
    for (let p = e; p; p = p.parentElement) {
      const s = getComputedStyle(p), x = new DOMMatrix();
      if (s.rotate != 'none') x.rotateSelf(parseFloat(s.rotate) || 0);
      if (s.scale != 'none') { const [a, b = a] = s.scale.split(' ').map(Number); x.scaleSelf(a, b); }
      m = x.multiply(new DOMMatrix(s.transform)).multiply(m);
    }
    return m.is2D && Math.abs(m.b) > 1e-4 ? { width: e.offsetWidth * Math.hypot(m.a, m.b), height: e.offsetHeight * Math.hypot(m.c, m.d) } : r;
  };
  const ghi = (loai, src, nguon, rong, tile) => ra.push([loai, src, nguon, Math.round(rong), +tile.toFixed(3)]);
  const nam = (fit, w, h, nw, nh) => fit == 'cover' ? Math.max(w / nw, h / nh) : /contain|scale-down/.test(fit) ? Math.min(w / nw, h / nh) : fit == 'none' ? 1 : w / nw;
  for (const e of document.querySelectorAll('img,video')) {
    let r = thay(e); const nw = e.videoWidth || e.naturalWidth, nh = e.videoHeight || e.naturalHeight;
    // đường dẫn sai hoặc tệp hỏng: tính là trượt
    if (r && !nw && e.tagName == 'IMG' && e.complete && e.currentSrc) ghi('ảnh hỏng', ten(e.currentSrc), 'không tải được', r.width, 0);
    if (!r || !nw) continue;
    const u = e.currentSrc || e.src; if (/\.svg(\?|$)|^data:image\/svg/.test(u)) continue;
    // srcset khai báo theo mật độ hoặc theo sizes làm naturalWidth lệch, nên hỏi lại kích thước thật
    let w0 = nw, h0 = nh; if (e.srcset) { const i = new Image(); i.src = u; await i.decode().catch(() => {}); w0 = i.naturalWidth || nw; h0 = i.naturalHeight || nh; }
    r = co(e, r);
    const k = nam(getComputedStyle(e).objectFit, r.width, r.height, w0, h0) * q;
    ghi(e.tagName == 'IMG' ? 'ảnh' : 'video', e.dataset.ten || ten(u.startsWith('blob:') && e.poster ? e.poster : u), w0 + 'x' + h0, w0 * k, 1 / k);
  }
  for (const c of document.querySelectorAll('canvas')) {
    let r = thay(c); if (!r) continue; r = co(c, r);
    const k = c.width / (r.width * q); ghi('canvas', c.id || String(c.className).split(' ')[0] || 'canvas', c.width + 'x' + c.height, r.width * q, k);
    for (const [u, x] of c.__net || []) if (x.rong / k >= NHO * q && /\.(webp|jpe?g|png|avif|mp4|webm)(\?|$)|^blob:/.test(u)) ghi('khung', ten(u).replace(/\d+(?=\.\w+$)/, 'NN'), x.nguon, x.rong / k, x.tile * k);
  }
  for (const e of document.querySelectorAll('body *')) {
    const m = getComputedStyle(e).backgroundImage.match(/url\("([^"]+\.(?:webp|jpe?g|png|avif)[^"]*)"\)/); if (!m) continue;
    const r = thay(e); if (!r) continue; const i = new Image(); i.src = m[1]; await i.decode().catch(() => {}); if (!i.naturalWidth) continue;
    const bs = getComputedStyle(e).backgroundSize; if (!/cover|contain|100%/.test(bs)) continue;
    const k = nam(/contain/.test(bs) ? 'contain' : 'cover', r.width, r.height, i.naturalWidth, i.naturalHeight) * q; ghi('nền', ten(m[1]), i.naturalWidth + 'x' + i.naturalHeight, i.naturalWidth * k, 1 / k);
  }
  return ra;
}'''.replace('NHO', str(NHO))


# Canvas còn đúng cỡ mặc định 300x150, hoặc 0x0 (cảnh đã nhả bộ nhớ) mà vẫn chiếm chỗ trên màn, là cảnh đang dựng:
# chờ, quá hạn mới đo và báo trượt. Cảnh dựng ngầm sau ảnh tạm thì tự đánh dấu data-dang-dung, cũng chờ như vậy.
CHO_VE = '''() => ![...document.querySelectorAll('[data-dang-dung]')].some(e => { const r = e.getBoundingClientRect(); return r.bottom > 0 && r.top < innerHeight; }) && [...document.querySelectorAll('canvas')].every(c => {
  const r = c.getBoundingClientRect(), chua = c.width == 300 && c.height == 150 || !c.width && !c.height;
  return !chua || !r.width || !r.height || r.bottom <= 0 || r.top >= innerHeight || !c.checkVisibility({ opacityProperty: true, visibilityProperty: true });
})'''


def soi(g, h):
    """Cuộn hết trang, giữ lần hiển thị mờ nhất của từng nguồn."""
    xau, y = {}, 0
    for _ in range(80):
        g.evaluate('y => scrollTo({top: y, behavior: "instant"})', y)
        g.wait_for_timeout(260)
        try:
            g.wait_for_function(CHO_VE, timeout=15000)
        except TimeoutError:
            pass
        for loai, src, nguon, rong, tile in g.evaluate(SOI):
            if (loai, src) not in xau or tile < xau[loai, src][2]:
                xau[loai, src] = (nguon, rong, tile)
        cuoi = g.evaluate('document.documentElement.scrollHeight') - h
        if y >= cuoi - 1:
            break
        y = min(cuoi, y + max(int(h * .5), cuoi // 60))
    return xau


def main():
    a = argparse.ArgumentParser()
    a.add_argument('--goc', default='http://127.0.0.1:8472/motion-web/')
    a.add_argument('--co', default='1920x1080')
    a.add_argument('--tile', type=float, default=1, help='tỉ lệ điểm ảnh của màn hình')
    a.add_argument('--mau', default=','.join(MAU))
    a = a.parse_args()
    w, h = map(int, a.co.split('x'))
    truot = tong = 0
    with sync_playwright() as p:
        b = p.chromium.launch(channel='chrome', args=DO_HOA)
        for k in a.mau.split(','):
            g = b.new_page(viewport={'width': w, 'height': h}, device_scale_factor=a.tile, is_mobile=w < 800, has_touch=w < 800)
            g.add_init_script(MOC)
            g.goto(a.goc.rstrip('/') + '/' + MAU[k][0], wait_until='load', timeout=45000)
            g.wait_for_timeout(1500)
            xau = soi(g, h)
            g.close()
            tong += 1
            mo = sorted((v[2], *s, *v[:2]) for s, v in xau.items() if v[2] < SAN)
            hong = not xau and k not in KHONG_HINH or mo and k not in NO
            truot += bool(hong)
            nhan = 'TRƯỢT' if hong else 'nợ   ' if mo else 'đạt  '
            print(nhan, a.co, k, '%d hình, %d hình bị phóng to' % (len(xau), len(mo)), flush=True)
            for tile, loai, src, nguon, rong in mo[:12]:
                print('       %s %s: nguồn %s, hiển thị rộng %d, chỉ đủ %d%%' % (loai, src, nguon, rong, tile * 100), flush=True)
        b.close()
    print('%d mẫu, %d trượt' % (tong, truot))
    return 1 if truot or not tong else 0


if __name__ == '__main__':
    sys.stdout.reconfigure(encoding='utf-8')
    sys.exit(main())
