"""python xuat-phim-cuon.py <thư mục phim gốc> <ram|mono|gom> — cắt ảnh rời (món hàng, ảnh trong bài) từ phim quay thật.
Phim gốc tải từ link trong nguon.json, đặt tên <mẫu>-<cảnh>.mp4, để ngoài repo. Cần ffmpeg, Pillow, numpy.
Phim tua theo cuộn, ảnh bìa và phim xem trước thì dùng xuat-phim-tua.py."""
import os, subprocess, sys
import numpy as np
from PIL import Image

G = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
W, H = 1920, 1080


def mau(im, am=0, sang=1.0, sac=1.0, tuong=0.0):
    a = np.asarray(im, 'f') / 255
    x = (a @ np.array([.3, .59, .11], 'f'))[..., None]
    a = np.clip((x + (a - x) * sac) * np.array([1 + am, 1 + am * .25, 1 - am], 'f') * sang, 0, 1)
    a = a + tuong * (a - .5) * (1 - np.abs(2 * a - 1))
    return Image.fromarray((np.clip(a, 0, 1) * 255 + .5).astype('uint8'))


# ảnh rời: tên tệp, cảnh, giây, tâm vùng cắt (điểm ảnh trong phim), rộng, cao, chỉnh màu
ROI = {'ram': [('ao', 'tay', .5, 660, 540, 810, 1080, dict(sang=1.16, tuong=.12)), ('quan', 'giay', .25, 800, 470, 660, 880, dict(sang=1.12, sac=1.05, tuong=.12))],
       'mono': [('tai-nghe', 'lay', .9, 1180, 770, 1050, 590, dict(sang=1.02, sac=.8, tuong=.1))],
       'gom': [('chuyen-di', 'di', 1, 1000, 520, 1500, 1000, dict(sang=1.05)), ('may-anh', 'may', 4, 860, 680, 1200, 800, dict(sang=1.04)), ('ban-go', 'ban', 1, 1110, 440, 960, 640, dict(sang=1.15, tuong=.08))]}
RA = {'ram': 'characters/ram/media', 'mono': 'mono/media', 'gom': 'gom/media'}


if __name__ == '__main__':
    R, ten = sys.argv[1:3]
    for n, c, t, x, y, w, h, m in ROI[ten]:
        b = subprocess.run(['ffmpeg', '-v', 'error', '-ss', str(t), '-i', os.path.join(R, '%s-%s.mp4' % (ten, c)), '-vf', 'hqdn3d=2:1.5:3:3,fps=2', '-frames:v', '1', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'],
                           stdout=subprocess.PIPE, check=True).stdout
        a = np.frombuffer(b, 'uint8').reshape(H, W, 3)
        mau(Image.fromarray(a[y - h // 2:y + h // 2, x - w // 2:x + w // 2]), **m).save(os.path.join(G, RA[ten], n + '.webp'), 'WEBP', quality=84, method=6)
