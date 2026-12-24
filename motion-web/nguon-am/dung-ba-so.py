"""python nguon-am/dung-ba-so.py <thư mục chứa 465457.mp3 và 631536.mp3>
Dựng bốn tệp tiếng của mẫu Ba Số từ hai bản thu CC0 trên Freesound:
  https://freesound.org/people/ittou/sounds/465457/            tiếng quạt ở ba nấc
  https://freesound.org/people/greatsoundstube/sounds/631536/  tiếng bấm nấc 1, 2, 3, tắt
Cần numpy và ffmpeg. Tệp lặp có thêm DEM giây chép vòng ở hai đầu, trang đặt điểm lặp vào bên trong,
nên khoảng trống mà bộ nén mp3 chèn ở đầu tệp không lọt vào mối nối."""
import subprocess, sys
from pathlib import Path
import numpy as np

SR, DEM, DAI, NOI = 44100, .15, 9.0, .35
RA = Path(__file__).resolve().parents[1] / 'bo-suu-tap/quat-ba-so/am'
goc = Path(sys.argv[1])

def doc(tep, a, b, loc):
    r = subprocess.run(['ffmpeg', '-v', 'error', '-i', str(goc / tep), '-af', f'{loc},atrim={a}:{b}', '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True)
    return np.frombuffer(r.stdout, np.float32).astype(np.float64)

def ghi(ten, x, kbps):
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-map_metadata', '-1', '-c:a', 'libmp3lame', '-b:a', f'{kbps}k', str(RA / ten)], input=x.astype(np.float32).tobytes(), check=True)

def phang(x):
    """Ép phẳng phần to nhỏ chậm của bản thu để vòng lặp không nghe ra nhịp."""
    w = int(SR * .6); e = np.sqrt(np.convolve(np.pad(x * x, w, 'reflect'), np.hanning(w) / np.hanning(w).sum(), 'same')[w:-w])
    return x / e * np.sqrt((x * x).mean())

def vong(x, hat):
    """Ghép nhiều đoạn lấy ở chỗ khác nhau thành một vòng kín dài DAI giây, chuyển đoạn đều công suất."""
    rng = np.random.default_rng(hat); n, f = int(DAI * SR), int(NOI * SR); m = 6; buoc = n // m; ra = np.zeros(n)
    vao = np.sin(np.linspace(0, np.pi / 2, f)); cua = np.concatenate([vao, np.ones(buoc - f), vao[::-1]]); truoc = -SR
    for i in range(m):
        while True:
            s = int(rng.integers(0, len(x) - len(cua)))
            if abs(s - truoc) > SR * .4: break
        truoc = s; ra[(np.arange(len(cua)) + i * buoc) % n] += x[s:s + len(cua)] * cua
    return ra

LOC = 'highpass=f=90,highpass=f=90,lowpass=f=12000'
for ten, a, b, hat in [('nac-1.mp3', 7.5, 13, 1), ('nac-2.mp3', 16.9, 21.2, 2), ('nac-3.mp3', 24.4, 29.7, 3)]:
    v = vong(phang(doc('465457.mp3', a, b, LOC)), hat); v *= 10 ** (-20 / 20) / np.sqrt((v * v).mean()); d = int(DEM * SR)
    v = np.concatenate([v[-d:], v, v[:d]]); print(ten, 'đỉnh %.2f' % abs(v).max()); ghi(ten, v, 64)

# Bốn tiếng bấm, mỗi tiếng một ô 0,5 giây: ô 0 là phím tắt, ô 1 tới 3 là ba nấc
o = []
for a, b in [(5.0, 5.75), (.45, 1.2), (2.0, 2.75), (3.6, 4.35)]:
    x = doc('631536.mp3', a, b, 'highpass=f=80'); i = int(np.argmax(abs(x) > abs(x).max() * .06)); x = x[max(0, i - int(.004 * SR)):][:int(.46 * SR)]
    x = np.pad(x, (0, int(.5 * SR) - len(x))); k = int(.12 * SR); c = int(.46 * SR); x[c - k:c] *= np.linspace(1, 0, k); x[c:] = 0; x[:88] *= np.linspace(0, 1, 88)
    o.append(x / abs(x).max() * .7)
ghi('phim.mp3', np.concatenate(o), 96)
