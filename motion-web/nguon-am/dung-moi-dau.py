"""python nguon-am/dung-moi-dau.py <tệp gốc .ogg>
Dựng tiếng nước chảy của mẫu Mỏi Đâu từ bản thu "Water flowing pouring trickling" (phạm vi công cộng, Wikimedia Commons).
Cần numpy và ffmpeg. Tệp có thêm DEM giây chép vòng ở hai đầu, trang đặt điểm lặp vào bên trong."""
import subprocess, sys
from pathlib import Path
import numpy as np

SR, DEM, DAI, NOI, M = 44100, .15, 14.0, .8, 7


def cuon(a, b):   # tích chập qua FFT, giữ nguyên độ dài
    n = len(a) + len(b) - 1
    return np.maximum(np.fft.irfft(np.fft.rfft(a, n) * np.fft.rfft(b, n), n), 1e-12)[(len(b) - 1) // 2:][:len(a)]


ra = Path(__file__).resolve().parents[1] / 'bo-suu-tap/moi-dau/am/nuoc.mp3'
r = subprocess.run(['ffmpeg', '-v', 'error', '-i', sys.argv[1], '-af', 'highpass=f=160,lowpass=f=9000,atrim=57:79', '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True)
x = np.frombuffer(r.stdout, np.float32).astype(np.float64)
# Nước lúc nhiều lúc ít làm vòng lặp nghe ra nhịp, nên ép phẳng phần to nhỏ chậm và chặn tiếng gõ quá to.
w = int(SR * .5); e = np.sqrt(cuon(np.pad(x * x, w, 'reflect'), np.hanning(w) / np.hanning(w).sum())[w:-w])
x = x / e; x = np.tanh(x / 4) * 4
rng = np.random.default_rng(3); n, f = int(DAI * SR), int(NOI * SR); buoc = n // M; v = np.zeros(n)
vao = np.sin(np.linspace(0, np.pi / 2, f)); cua = np.concatenate([vao, np.ones(buoc - f), vao[::-1]]); cho = rng.permutation(np.linspace(0, len(x) - len(cua) - 1, M).astype(int))
for i, s in enumerate(cho):
    v[(np.arange(len(cua)) + i * buoc) % n] += x[s:s + len(cua)] * cua
v *= 10 ** (-24 / 20) / np.sqrt((v * v).mean()); d = int(DEM * SR); v = np.concatenate([v[-d:], v, v[:d]])
ra.parent.mkdir(exist_ok=True)
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-map_metadata', '-1', '-c:a', 'libmp3lame', '-b:a', '80k', str(ra)], input=v.astype(np.float32).tobytes(), check=True)
m = np.sqrt(cuon(v * v, np.ones(SR // 2) / (SR // 2))[SR // 4:-SR // 4:SR // 4])
print('đỉnh %.2f, to nhỏ từng nửa giây lệch %.1f dB, %d KB' % (abs(v).max(), 20 * np.log10(m.max() / m.min()), ra.stat().st_size // 1000))
