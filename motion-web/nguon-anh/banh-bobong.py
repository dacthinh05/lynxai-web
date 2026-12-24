"""Hai ảnh bánh vòng của Bơ Bông: cắt chiếc hồng từ ảnh gốc CC0, đẩy lớp phủ chiếc tím từ hồng tím sang tím.
Dùng: banh-bobong.py <ảnh gốc Coconut_and_strawberry_donut> <vong-tim.webp trước khi đổi màu>"""
import sys
import cv2, numpy as np
from PIL import Image, ImageOps, ImageFilter
from pathlib import Path
RA = Path(__file__).resolve().parents[1] / 'characters/bobong/media'

def hong(tep):
    a = ImageOps.exif_transpose(Image.open(tep)).convert('RGB')
    a = a.crop((800, 2010, 2500, 3285)).resize((960, 720), Image.LANCZOS).filter(ImageFilter.UnsharpMask(1.2, 60, 2))
    x = np.asarray(a, np.float32) / 255
    x = np.clip(x, 0, 1) ** .78                                  # ảnh gốc chụp trong quán thiếu sáng
    x = np.clip(x * [1.04, .985, .99], 0, 1)
    h = cv2.cvtColor(x.astype(np.float32), cv2.COLOR_RGB2HSV); do = (h[..., 0] < 12) | (h[..., 0] > 320)
    m = cv2.GaussianBlur(do.astype(np.float32), (0, 0), 3) * np.clip((h[..., 2] - .45) * 4, 0, 1)
    h[..., 1] = np.clip(h[..., 1] * (1 + .28 * m), 0, 1); h[..., 0] = np.where(do, (h[..., 0] - 9 * m) % 360, h[..., 0])
    Image.fromarray((cv2.cvtColor(h, cv2.COLOR_HSV2RGB) * 255).round().clip(0, 255).astype(np.uint8)).save(RA / 'vong-hong.webp', quality=84, method=6)

def tim(tep):
    x = np.asarray(Image.open(tep).convert('RGB'), np.float32) / 255
    h = cv2.cvtColor(x, cv2.COLOR_RGB2HSV); H = h[..., 0]
    m = np.clip((H - 275) / 15, 0, 1) * np.clip((352 - H) / 12, 0, 1) * np.clip((h[..., 1] - .06) / .08, 0, 1)
    m = cv2.GaussianBlur(m, (0, 0), 1.6)
    h[..., 0] = np.where(m > 0, H - np.clip(H - 268, 0, 80) * .92 * m, H); h[..., 1] = np.clip(h[..., 1] * (1 + .1 * m), 0, 1)
    Image.fromarray((cv2.cvtColor(h, cv2.COLOR_HSV2RGB) * 255).round().clip(0, 255).astype(np.uint8)).save(RA / 'vong-tim.webp', quality=84, method=6)

hong(sys.argv[1]); tim(sys.argv[2])
