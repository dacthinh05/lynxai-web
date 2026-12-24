"""python nguon-am/dung-nhac.py <thư mục chứa bản tải về>
Dựng tiếng cho mẫu Mono Lab. Mọi nguồn đều CC0, địa chỉ trang gốc nằm trong mono/am/nguon.txt.
Cần numpy và ffmpeg. Tệp lặp có thêm DEM giây chép vòng ở hai đầu, giống dung-ba-so.py."""
import re, subprocess, sys
from pathlib import Path
import numpy as np

SR, DEM, BUOC = 44100, .15, 98
WEB, goc = Path(__file__).resolve().parents[1], Path(sys.argv[1])

def doc(tep, a, b, kenh, loc='anull'):
    r = subprocess.run(['ffmpeg', '-v', 'error', '-i', str(goc / tep), '-af', f'{loc},atrim={a}:{b}', '-ac', str(kenh), '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True)
    return np.frombuffer(r.stdout, np.float32).astype(np.float64).reshape(-1, kenh)

def lufs(x):
    r = subprocess.run(['ffmpeg', '-hide_banner', '-nostats', '-f', 'f32le', '-ar', str(SR), '-ac', str(x.shape[1]), '-i', '-', '-af', 'ebur128=framelog=quiet', '-f', 'null', '-'], input=x.astype(np.float32).tobytes(), capture_output=True).stderr.decode()
    return float(re.findall(r'I:\s+(-?[\d.]+) LUFS', r)[-1])

def ghi(ten, x, kbps, muc, lap=True):
    x = x * 10 ** ((muc - lufs(np.concatenate([x, x]))) / 20); dinh = abs(x).max()
    if lap: d = int(DEM * SR); x = np.concatenate([x[-d:], x, x[:d]])
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', str(x.shape[1]), '-i', '-', '-map_metadata', '-1', '-c:a', 'libmp3lame', '-b:a', f'{kbps}k', str(WEB / ten)], input=x.astype(np.float32).tobytes(), check=True)
    print(f'{ten}: lặp {(len(x) / SR - 2 * DEM if lap else 0):.4f} giây, đỉnh {20 * np.log10(dinh):.1f} dBFS, {(WEB / ten).stat().st_size // 1024} KB')

def khep(x, dai, noi):
    """Vòng dài `dai` giây lấy từ x; `noi` giây cuối trộn dần sang đoạn đứng ngay trước điểm đầu."""
    n, f = int(round(dai * SR)), int(noi * SR); v = x[f:f + n].copy(); t = np.linspace(0, np.pi / 2, f)[:, None]
    v[-f:] = v[-f:] * np.cos(t) ** 2 + x[:f] * np.sin(t) ** 2 if noi < .2 else v[-f:] * np.cos(t) + x[:f] * np.sin(t)
    return v

def nhip(x):
    """Độ bật của phổ sau mỗi BUOC mẫu: cao ở chỗ có tiếng trống hay nốt mới."""
    m = x.mean(1); S = np.log1p(20 * np.abs(np.fft.rfft(np.lib.stride_tricks.sliding_window_view(m, 1024)[::BUOC] * np.hanning(1024), axis=1))); d = np.maximum(0, S[4:] - S[:-4]).sum(1); return np.maximum(0, d - np.median(d))

def khop(tep, a, dai):
    """Chỉnh độ dài vòng trong khoảng 80 ms để hai lần chơi trùng phách, rồi nối ngay trước tiếng trống có mặt ở cả hai lần."""
    x = doc(tep, a - 3, a + dai + 5, 2); o = nhip(x); k, r = int(dai * SR / BUOC), SR // BUOC; n = min(6 * r, len(o) - k - r // 10)
    d = max(range(k - r // 12, k + r // 12), key=lambda j: float((o[:n] * o[j:j + n]).sum())); g = np.minimum(o[r:5 * r], o[r + d:5 * r + d]); b = r + int(np.argmax(g))
    s = b * BUOC + 512 - int(.02 * SR); f = int(.03 * SR); print(f'{tep}: vòng {d * BUOC / SR:.4f} giây, nối ở {a - 3 + s / SR:.2f}, độ bật đầu {o[b]:.0f}, cuối {o[b + d]:.0f}, p99 {np.quantile(o, .99):.0f}'); return khep(x[s - f:], d * BUOC / SR, .03)

nhac = khop('f-funky-pop.mp3', 27.7, 15.88); ghi('mono/am/nhac.mp3', nhac, 96, -19)
pho = doc('645851.mp3', 110, 122, 1, 'highpass=f=70'); ghi('mono/am/pho.mp3', khep(pho, 10, 1.2), 56, -24)
