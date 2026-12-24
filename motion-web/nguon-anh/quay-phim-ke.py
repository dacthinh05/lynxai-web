"""python quay-phim-ke.py <mẫu,...|het> [--goc http://127.0.0.1:8472/motion-web/] [--xem thư_mục] [--soi] [--phim-mau]: quay phim ngoài kệ từ chính trang mẫu.
Mỗi mẫu là hai tới ba cảnh trong bảng CANH, cảnh đầu là thao tác hay nhất. Mỗi cảnh cuộn tới đúng chỗ, đợi hình yên rồi mới quay, có di chuột, bấm, kéo.
Trong cảnh thì đừng để trang trôi: tên phần với vật chính phải nằm trọn khung. Có tiêu đề bị mép khung cắt, hay chui dưới menu, từ NGUONG giây trở lên
thì mẫu đó trượt và không ghi tệp nào. --soi chỉ diễn lại các cảnh để kiểm chuyện đó, không quay, trả mã 1 nếu có mẫu trượt.
Lúc quay, đồng hồ của trang chạy chậm lại CHAM lần nên máy bận vẫn không hụt khung; cảnh nào còn hở thì quay lại chậm hơn nữa.
Cảnh sau đẩy cảnh trước lên trong 0,2 giây, cảnh cuối cũng đẩy về cảnh đầu, nên vòng lặp liền và khung nào cũng sạch.
Ra ke/<mẫu>.mp4 (704x396, 30 hình/giây, không tiếng, tối đa 400 KB) và ke/<mẫu>.webp là khung đầu.
--phim-mau: ghi thêm preview.mp4 1280x720 trong thư mục mẫu, từ cùng lần quay.
--xem: thêm bảng khung hình để soát bằng mắt. Chrome chạy ẩn. Cần Playwright, Pillow, numpy, ffmpeg."""
import argparse, base64, io, os, subprocess, sys, time
import numpy as np
from PIL import Image
from playwright.sync_api import sync_playwright

G = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
KE = os.path.join(G, 'ke')
RONG, CAO, NHIP, TRAN = 704, 396, 30, 400 * 1024
NOI = 6    # số khung đẩy từ cảnh này sang cảnh kế, 0,2 giây
CHAM = 4, 8, 12  # lần đầu, rồi các lần quay lại
NGUONG = .5  # giây: tiêu đề bị cắt lâu chừng này là trượt
MAU = 1280, 720  # cỡ preview.mp4
HO = 75    # mili giây hở nhiều nhất giữa hai khung, tính theo giờ của phim

# mẫu: (đường dẫn, [cảnh], cách quay). Cách quay có thể bỏ trống: rong = bề ngang khung trang lúc quay, mẫu nhiều chữ nhỏ thì để chừng 1100
# cho chữ to lên khi thu nhỏ (không ghi là 1440, cao luôn theo 16:9); bo = bộ chọn những chữ cố ý tràn mép, phép kiểm bỏ qua.
# Cảnh: toi = (bộ chọn, cách mép trên bao nhiêu px) là chỗ dừng, hoặc y = chỗ cuộn tính bằng px; cho = giây đợi trước khi quay, dai = giây quay,
# chuot = [(giây, x, y)] hoặc [(giây, bộ chọn)] là giữa phần tử đó, [(giây, bộ chọn, dx, dy)] là lệch khỏi giữa; bam = [giây], giu = [(giây nhấn, giây nhả)].
# cuon = [(giây, chỗ cuộn)] chỉ dùng khi chính chuyện cuộn là thứ đáng xem. truoc = lệnh chạy trên trang trước khi quay.
CANH = {
    'second-gear': ('bo-suu-tap/second-gear/', [
        dict(y=0, cho=3, dai=3.6, chuot=[(0, 900, 620), (.6, '.stops > *:nth-child(3)'), (1.2, '.stops > *:nth-child(3)'), (3.6, 1000, 560)], bam=[.75]),
        dict(toi=('#nga-h', 120), cho=1.6, dai=3, chuot=[(0, '[data-c=au]', 60, 90), (.5, '[data-c=au]'), (1.3, '[data-c=au]'), (1.8, '[data-c=us]'), (3, '[data-c=us]')], bam=[.65, 1.95])]),
    'late-shift': ('bo-suu-tap/late-shift/', [
        dict(y=0, cho=3, dai=2.9, chuot=[(0, 760, 300), (1, 1180, 380), (1.7, '#shades label:nth-of-type(3)'), (2, '#shades label:nth-of-type(3)'), (2.9, 1000, 420)], bam=[1.8]),
        dict(toi=('#gio-h', 28), cho=2.4, dai=2.9, chuot=[(0, '#gio', 357, 40), (.3, '#gio', 357, 0), (.5, '#gio', 357, 0), (2.4, '#gio', -180, 0), (2.9, '#gio', -180, 0)], giu=[(.4, 2.5)])]),
    'noonish': ('bo-suu-tap/noonish/', [
        dict(y=0, cho=2.4, dai=3.6, chuot=[(0, '#t', -42, 60), (.3, '#t', -42, 0), (.5, '#t', -42, 0), (1.9, '#t', 95, 0), (2.9, '#t', -100, 0), (3.6, '#t', -100, 0)], giu=[(.4, 3)]),
        dict(toi=('#luot-h', 44), cho=2, dai=3, chuot=[(0, '#them', -120, -70), (.4, '#them'), (3, '#them')], bam=[.5, 1.3, 2.1])],
        dict(rong=1280)),
    'tap-chi-moc': ('bo-suu-tap/tap-chi-moc/', [
        dict(y=0, cho=2, dai=2.2, chuot=[(0, 360, 560), (1.1, 760, 300), (2.2, 1120, 470)]),
        dict(y=3000, cho=1.6, dai=2.6, cuon=[(0, 3000), (2.6, 5100)], chuot=[(0, 1100, 500), (2.6, 940, 420)]),
        dict(y=8290, cho=1.6, dai=2.4, chuot=[(0, 320, 420), (.7, 770, 430), (1.5, 1070, 440), (2.4, 1370, 430)])]),
    'den-long-lua': ('bo-suu-tap/den-long-lua/', [
        dict(toi=('#ben-song', -250), cho=2.4, dai=3.2, chuot=[(0, '#n', -40, 60), (.3, '#n', -40, 0), (.5, '#n', -40, 0), (2.4, '#n', 186, 0), (3.2, '#n', 186, 0)], giu=[(.4, 2.5)]),
        dict(toi=('.choose-in', 70), cho=2, dai=2.8, chuot=[(0, '#shapes label:nth-of-type(2)', 60, 80), (.4, '#shapes label:nth-of-type(2)'), (1.1, '#shapes label:nth-of-type(2)'), (1.5, '#silks label:nth-of-type(3)'), (2.8, '#silks label:nth-of-type(3)')], bam=[.5, 1.65]),
        dict(y=0, cho=2.5, dai=1.8, chuot=[(0, 700, 560), (1.8, '.hero .btn')])]),
    'tam-meo': ('bo-suu-tap/tam-meo/', [
        dict(y=0, cho=2.5, dai=3.4, chuot=[(0, 620, 620), (.7, 520, 330), (1.5, 1130, 330), (2.4, 540, 400), (3.1, 1080, 340), (3.4, 1040, 340)]),
        dict(y=2300, cho=1.4, dai=2.2, cuon=[(0, 2240), (2.2, 2440)], chuot=[(0, 1060, 380), (1.1, 700, 480), (2.2, 520, 420)]),
        dict(y=3272, cho=1.4, dai=1.8, cuon=[(0, 3272), (1.8, 3300)], chuot=[(0, 520, 420), (1.8, 960, 380)])]),
    'bao-tang-anh-sang': ('bo-suu-tap/bao-tang-anh-sang/', [
        dict(y=0, cho=5, dai=2.2, chuot=[(0, 1240, 640), (.5, 1140, 689), (2.0, 1330, 689), (2.2, 1330, 689)], giu=[(.5, 2.0)]),
        dict(y=500, cho=1.4, dai=2.4, cuon=[(0, 560), (2.4, 1500)], chuot=[(0, 1000, 500), (2.4, 820, 460)]),
        dict(y=2900, cho=1.4, dai=2.4, cuon=[(0, 3260), (2.4, 4160)], chuot=[(0, 820, 460), (2.4, 640, 420)])]),
    'quat-ba-so': ('bo-suu-tap/quat-ba-so/', [
        dict(y=0, cho=1.6, dai=3, truoc="document.querySelector('[aria-label=\"Tắt quạt\"]').click()", chuot=[(0, 860, 600), (.5, 806, 738), (1, 806, 738), (3, 420, 330)], bam=[.6]),
        dict(toi=('#mau-t', 96), cho=1.4, dai=3, chuot=[(0, '.cards label:nth-of-type(2)', 60, 80), (.4, '.cards label:nth-of-type(2)'), (1.1, '.cards label:nth-of-type(2)'), (1.6, '.cards label:nth-of-type(3)'), (3, '.cards label:nth-of-type(3)')], bam=[.55, 1.75])]),
    'xep-ca-kip': ('bo-suu-tap/xep-ca-kip/', [
        dict(toi=('.board-head', 36), cho=1.6, dai=3.4, chuot=[(0, '#auto', -160, 120), (.5, '#auto'), (1.2, '#auto'), (3.4, '.grid', 60, 40)], bam=[.65]),
        dict(toi=('.staff', 0), cho=1.4, dai=2.4, chuot=[(0, '#who button:nth-of-type(2)', 60, 80), (.4, '#who button:nth-of-type(2)'), (1.1, '#who button:nth-of-type(2)'), (1.4, '#who button:nth-of-type(3)'), (2.4, '#who button:nth-of-type(3)')], bam=[.55, 1.55]),
        dict(y=0, cho=2.4, dai=1.8, chuot=[(0, 700, 560), (1.8, '.say.on .btn')])],
        dict(rong=1240)),
    'phong-anh-phien': ('bo-suu-tap/phong-anh-phien/', [
        dict(y=0, cho=2.5, dai=2.4, cuon=[(0, 0), (2.4, 500)], chuot=[(0, 420, 520), (2.4, 980, 340)]),
        dict(y=2930, cho=1.4, dai=2.4, chuot=[(0, 980, 340), (.4, 1269, 766), (2.4, 1269, 766)], giu=[(.5, 2.4)]),
        dict(y=4200, cho=1.4, dai=2.3, cuon=[(0, 4200), (2.3, 5600)], chuot=[(0, 900, 420), (2.3, 620, 380)])]),
    'nha-thu-cung': ('bo-suu-tap/nha-thu-cung/', [
        dict(toi=('#h6', 96), cho=1.4, dai=4, chuot=[(0, '#dai', 90, 60), (.3, '#dai', 20, -38), (.5, '#dai', 20, -38), (2.2, '#dai', 330, -38), (2.8, '#goi label:nth-of-type(2)'), (4, '#goi label:nth-of-type(2)')], giu=[(.4, 2.3)], bam=[2.95]),
        dict(y=0, cho=2.2, dai=2.2, chuot=[(0, 700, 420), (2.2, '.s1 .nut')])]),
    'van-phong-luat': ('bo-suu-tap/van-phong-luat/', [
        dict(toi=('.clause-num', 92), cho=.3, dai=4.6, chuot=[(0, 1090, 560), (4.6, 1100, 540)]),
        dict(y=0, cho=2.5, dai=2.2, chuot=[(0, 420, 300), (2.2, '.hero .go')])],
        dict(rong=1152)),
    'apex': ('apex/', [
        dict(toi=('#den', 56), cho=1.8, dai=4, chuot=[(0, '#can', -300, -90), (.4, '#can', -350, 0), (.6, '#can', -350, 0), (2.7, '#can', 340, 0), (4, '#can', 340, 0)], giu=[(.5, 2.8)]),
        dict(y=0, cho=2, dai=2.6, chuot=[(0, 900, 420), (2.6, '#dau .nut')])]),
    'tuyen-hang': ('bo-suu-tap/tuyen-hang/', [
        dict(toi=('#ghep', -1000), cho=2, dai=3.4, chuot=[(0, '#them', -90, -90), (.4, '#them'), (3.4, '#them')], bam=[.55, 1, 1.45, 1.9]),
        dict(y=0, cho=2, dai=2.2, chuot=[(0, 900, 560), (2.2, '.nut-dau')])]),
    'khach-san': ('bo-suu-tap/khach-san/', [
        dict(y=0, cho=2.4, dai=2.6, cuon=[(0, 0), (.7, 0), (2.6, 640)], chuot=[(0, 620, 560), (2.6, 900, 400)]),
        dict(y=1900, cho=1.6, dai=2.4, cuon=[(0, 1900), (2.4, 2480)], chuot=[(0, 900, 400), (2.4, 640, 440)]),
        dict(y=2966, cho=1.6, dai=2, cuon=[(0, 2900), (2, 3040)], chuot=[(0, 640, 440), (2, 980, 360)])]),
    'chao': ('characters/chao/', [
        dict(toi=('#mon h2', 78), cho=1.8, dai=4.8, chuot=[(0, '#goi .ds label:nth-of-type(2)', 120, 70), (.4, '#goi .ds label:nth-of-type(2)'), (.8, '#goi .ds label:nth-of-type(2)'), (1.4, '.gio label:nth-of-type(3)'), (1.8, '.gio label:nth-of-type(3)'), (2.3, '.chot .nut'), (3, '.chot .nut'), (4.8, '.chot .nut', 60, -30)],
             bam=[.55, 1.55, 2.55]),
        dict(y=0, cho=2, dai=2.2, chuot=[(0, 620, 600), (2.2, '#dau .nut')])],
        dict(rong=1560)),
    'moi-dau': ('bo-suu-tap/moi-dau/', [
        dict(y=0, cho=2.4, dai=3.4, chuot=[(0, 420, 240), (.4, 180, 414), (1.1, 180, 414), (1.6, 190, 522), (3.4, 260, 530)], bam=[.5, 1.7]),
        dict(toi=('#phieu h2', -96), cho=1.8, dai=2.6, truoc="document.querySelector('#to [data-lay]')?.click()", chuot=[(0, '#to .gio label:nth-of-type(2)', 60, 70), (.5, '#to .gio label:nth-of-type(2)'), (2.6, '#to .gio label:nth-of-type(2)', 20, 20)], bam=[.65])]),
    'bobong': ('characters/bobong/', [
        dict(toi=('#hop', -24), cho=1.8, dai=5.2, chuot=[(0, '[data-banh="0"]', 60, 60), (.4, '[data-banh="0"]'), (.7, '[data-banh="0"]'), (1.05, '[data-banh="1"]'), (1.35, '[data-banh="1"]'), (1.7, '[data-banh="2"]'), (2, '[data-banh="2"]'), (2.5, '.me label:nth-of-type(2)'), (2.8, '.me label:nth-of-type(2)'), (3.2, '#day'), (5.2, '#day', 40, 30)],
             bam=[.5, 1.15, 1.8, 2.6, 3.4]),
        dict(y=0, cho=2, dai=2.2, chuot=[(0, 700, 420), (2.2, '#dau .nut')])],
        dict(rong=1560)),
    'loi-xe': ('bo-suu-tap/loi-xe/', [
        dict(toi=('#cau-hinh', 0), cho=2.2, dai=4.7, chuot=[(0, '[data-color=dado]', 90, 60), (.45, '[data-color=dado]'), (.9, '[data-color=dado]'), (1.4, '#bike-angle', 41, 0), (1.6, '#bike-angle', 41, 0), (3.3, '#bike-angle', 270, 0), (3.8, '[value=rack]'), (4.7, '[value=rack]')],
             bam=[.6, 3.9], giu=[(1.5, 3.32)]),
        dict(y=0, cho=2.2, dai=2, chuot=[(0, '#pho-nut', 160, -60), (.5, '#pho-nut'), (2, '#pho-nut')], bam=[.7])],
        dict(rong=1152)),
    'muoi-ngon': ('bo-suu-tap/muoi-ngon/', [
        dict(y=0, cho=2.2, dai=3.4, chuot=[(0, 300, 640), (.35, 257, 680), (.6, 257, 680), (.85, 176, 758), (1.6, 176, 758), (1.95, 341, 680), (2.2, 341, 680), (2.45, 176, 758), (3.4, 200, 740)], bam=[.45, .95, 2.05, 2.55]),
        dict(toi=('.bang .dau-bang', 60), cho=1.4, dai=2.4, chuot=[(0, 620, 460), (.4, '#cot button:nth-of-type(2)'), (2.4, '#cot button:nth-of-type(2)', 60, 30)], bam=[.55])]),
    'ngang-vai': ('bo-suu-tap/ngang-vai/', [
        dict(y=0, cho=2.2, dai=3.2, chuot=[(0, '#nam', -140, 80), (.4, '#nam'), (1.4, '#nam', 0, 150), (2.6, '#nam', 0, -200), (3.2, '#nam', 0, -110)], giu=[(.45, 3.1)]),
        dict(toi=('.khung', 190), cho=1.4, dai=3, chuot=[(0, '#cot th:nth-of-type(2) button', 60, 80), (.5, '#cot th:nth-of-type(2) button'), (1.1, '#cot th:nth-of-type(2) button'), (1.6, '#dong-gia tr:nth-child(3) button'), (3, '#dong-gia tr:nth-child(3) button', 20, 20)], bam=[.65, 1.75])]),
    'lua-ben-tam': ('bo-suu-tap/lua-ben-tam/', [
        dict(toi=('#h2', 110), cho=1.8, dai=4, chuot=[(0, '#doi', 60, 90), (.4, '#doi'), (1.3, '#doi'), (1.7, '#chong'), (4, '#chong', 20, 10)], bam=[.55, 1.9]),
        dict(y=0, cho=2.2, dai=2.4, chuot=[(0, 820, 420), (1.3, 1020, 700), (2.4, 900, 560)])]),
    'ngoc-trai-vinh-em': ('bo-suu-tap/ngoc-trai-vinh-em/', [
        dict(y=0, cho=2.2, dai=2.8, chuot=[(0, 820, 620), (1.4, 1180, 300), (2.8, 900, 420)]),
        dict(y=1120, cho=1.6, dai=2.4, truoc="document.querySelector('[name=mau]').click()", chuot=[(0, 700, 700), (.7, 960, 628), (2.4, 990, 660)], bam=[.8]),
        dict(y=4060, cho=1.4, dai=2.4, truoc="document.querySelector('.khay.ke')&&document.querySelector('#ke').click()", chuot=[(0, 420, 700), (.6, 176, 796), (2.4, 240, 780)], bam=[.7])]),
    'am-co': ('bo-suu-tap/am-co/', [
        dict(y=0, cho=2.6, dai=3.2, chuot=[(0, 1010, 640), (.4, 928, 545), (.6, 928, 545), (2.3, 1330, 545), (3.2, 1330, 545)], giu=[(.5, 2.5)]),
        dict(toi=('#quang', 0), cho=2.6, dai=2.2, chuot=[(0, '#themVong', 140, -90), (.35, '#themVong'), (2.2, '#themVong', 6, 4)], bam=[.45, .95]),
        dict(toi=('#ao', 0), cho=2.4, dai=2.4, truoc="document.querySelectorAll('#vun button').forEach(b=>b.click())", chuot=[(0, '#motNam', 200, -60), (.35, '#motNam'), (2.4, '#motNam', 40, 6)], bam=[.45])]),
    'son-tac-ke': ('bo-suu-tap/son-tac-ke/', [
        dict(y=0, cho=3, dai=3.6, chuot=[(0, '#quat label:nth-of-type(2)', 40, -90), (.45, '#quat label:nth-of-type(2)'), (1.5, '#quat label:nth-of-type(2)'), (2, '#quat label:nth-of-type(3)'), (3.6, '#quat label:nth-of-type(3)', 6, 4)], bam=[.55, 2.15]),
        dict(toi=('.muc.do-luoi', 0), cho=2.4, dai=2.4, chuot=[(0, '#luoi .cham', -180, 120), (.4, '#luoi .cham'), (2.4, '#luoi .cham', 6, 4)], bam=[.5]),
        dict(toi=('.muc.tra-gia', 0), cho=2.4, dai=2.2, chuot=[(0, '#gia .cham', 200, 150), (.4, '#gia .cham'), (2.2, '#gia .cham', 6, 4)], bam=[.5, 1.4])]),
    'hat-soc': ('bo-suu-tap/hat-soc/', [
        dict(y=0, cho=3, dai=3.2, chuot=[(0, '#khay button:nth-child(4)', 90, -150), (.45, '#khay button:nth-child(3)'), (3.2, '#khay button:nth-child(3)', 6, 4)], bam=[.55, 1.25, 1.95]),
        dict(toi=('.muc.may', 90), cho=2.6, dai=2.3, chuot=[(0, '.may .cham', 260, 150), (.35, '.may .cham'), (2.3, '.may .cham', 6, 4)], bam=[.45, 1.4]),
        dict(toi=('.muc.ve', 0), cho=2.6, dai=2.1, chuot=[(0, '.ve .cham', -200, 160), (.3, '.ve .cham'), (2.1, '.ve .cham', 6, 4)], bam=[.4])]),
    'banh-mut-hien-sau': ('bo-suu-tap/banh-mut-hien-sau/', [
        dict(toi=('#mon', 0), cho=1.8, dai=4.4, truoc="for(const i of ['chung','dua','cam','lac'])document.querySelector(`#ds [data-id=${i}] [data-b='1']`).click()",
             chuot=[(0, '#khay-chon', 190, 60), (.6, '#khay-chon', 128, -42), (1.35, '#khay-chon', 128, -42), (1.75, '#khay-chon', 78, 108), (2.35, '#khay-chon', 78, 108), (2.85, '.ban .trai'), (3.4, '.ban .trai'), (3.9, '#khay-chon', 0, 40), (4.4, '#khay-chon', 0, 40)],
             bam=[.75, 1.9, 3.0]),
        dict(toi=('#phieu', 24), cho=1.4, dai=2.3, chuot=[(0, '#o-ngay label:nth-child(3)', 60, -80), (.45, '#o-ngay label:nth-child(3)'), (1.1, '#o-ngay label:nth-child(3)'), (2.3, '#o-ngay label:nth-child(3)', 24, 16)], bam=[.6])],
        dict(rong=1152)),
    'hat-dam': ('bo-suu-tap/hat-dam/', [
        dict(toi=('.flight', 92), cho=1.6, dai=4.2, chuot=[(0, '#add', 120, -40), (.4, '#add'), (.8, '#add'), (1.3, '[data-grade="1"]'), (1.7, '[data-grade="1"]'), (2.1, '#add'), (2.4, '#add'), (2.9, '[data-grade="2"]'), (3.2, '[data-grade="2"]'), (3.6, '#add'), (4.2, '#add')], bam=[.55, 1.45, 2.2, 3, 3.7]),
        dict(toi=('#be', 0), cho=1.6, dai=2.8, chuot=[(0, '[data-shot="1"]', 60, 70), (.4, '[data-shot="1"]'), (2.8, '[data-shot="1"]', 20, 10)], bam=[.55])],
        dict(rong=1152, bo='#shop-title')),
    'lua-bac': ('jewelry/lua-bac/', [
        dict(y=0, cho=2, dai=2.4, chuot=[(0, 380, 560), (2.4, 860, 420)]),
        dict(y=554, cho=1.6, dai=2.8, cuon=[(0, 554), (.7, 554), (2.8, 1109)], chuot=[(0, 860, 420), (2.8, 1100, 480)]),
        dict(y=1664, cho=1.6, dai=2, chuot=[(0, 1100, 480), (2, 760, 420)])]),
    'ram': ('characters/ram/', [
        dict(toi=('.ba', 72), cho=1.8, dai=4.4, chuot=[(0, '.ba fieldset:nth-child(2) .mon', 120, 60), (.5, '.ba fieldset:nth-child(3) .mon'), (1.3, '.ba fieldset:nth-child(3) .mon'), (1.8, '.ba fieldset:nth-child(2) .co-do label:nth-of-type(3)'), (2.4, '.ba fieldset:nth-child(2) .co-do label:nth-of-type(3)'), (3, '.ba fieldset:nth-child(3) .mon'), (4.4, '.ba fieldset:nth-child(3) .mon', -30, 20)],
             bam=[.65, 1.95, 3.15]),
        dict(y=0, cho=2, dai=2.4, chuot=[(0, 700, 520), (2.4, '#dau .nut')])],
        dict(rong=1600, bo='#ca-bo h2')),
    'studio-kien-truc': ('bo-suu-tap/studio-kien-truc/', [
        dict(toi=('.cat', 60), cho=1.8, dai=3.6, chuot=[(0, '#gio', -98, 40), (.3, '#gio', -98, 0), (.5, '#gio', -98, 0), (2.9, '#gio', 215, 0), (3.6, '#gio', 215, 0)], giu=[(.4, 3)]),
        dict(toi=('[data-stop=nha] h2', 285), cho=2, dai=2, chuot=[(0, 800, 320), (2, 660, 400)]),
        dict(y=0, cho=2.4, dai=1.8, chuot=[(0, 640, 400), (1.8, '.hero .btn')])],
        dict(rong=1240)),
    'mono': ('mono/', [
        dict(toi=('#cot', 66), cho=1.6, dai=3.6, chuot=[(0, '.san button:nth-of-type(1)', 90, 40), (.4, '.san button:nth-of-type(1)'), (1.3, '.san button:nth-of-type(1)'), (1.8, '.san button:nth-of-type(3)'), (3.6, '.san button:nth-of-type(3)')], bam=[.55, 1.95]),
        dict(y=0, cho=2, dai=2.4, chuot=[(0, 700, 420), (2.4, '#dau .nut')])],
        dict(rong=1600, bo='#chinh-am h2')),
    'pace': ('pace/', [
        dict(y=0, cho=2, dai=2.4, chuot=[(0, 700, 420), (2.4, 1090, 715)]),
        dict(y=546, cho=1.6, dai=2.6, cuon=[(0, 546), (.7, 546), (2.6, 1092)], chuot=[(0, 1000, 460), (2.6, 760, 380)]),
        dict(y=2430, cho=1.6, dai=2.6, chuot=[(0, 760, 480), (.45, 849, 608), (1, 849, 608), (2.6, 700, 420)], bam=[.5])]),
    'gom-moc': ('bo-suu-tap/gom-moc/', [
        dict(toi=('.product-figure', 92), cho=1.6, dai=4, chuot=[(0, '[data-shape="1"]', 60, 60), (.4, '[data-shape="1"]'), (1.1, '[data-shape="1"]'), (1.5, '[data-shape="3"]'), (2.3, '[data-shape="3"]'), (2.7, '[data-shape="4"]'), (4, '[data-shape="4"]')], bam=[.55, 1.65, 2.85]),
        dict(toi=('#hanh-trinh', 0), cho=1.6, dai=2.8, chuot=[(0, '[data-shot="2"]', 60, 70), (.4, '[data-shot="2"]'), (2.8, '[data-shot="2"]', 20, 10)], bam=[.55])],
        dict(rong=1152)),
    'afterhours': ('afterhours/', [
        dict(toi=('#ve', -20), cho=1.8, dai=4.6, chuot=[(0, '.moc label:nth-of-type(2)', 60, 90), (.45, '.moc label:nth-of-type(2)'), (.8, '.moc label:nth-of-type(2)'), (1.2, '.nguoi label:nth-of-type(3)'), (1.6, '.nguoi label:nth-of-type(3)'), (2.2, '#xe'), (4.6, '#xe', 30, 40)],
             bam=[.6, 1.35, 2.5]),
        dict(y=0, cho=2, dai=2.2, chuot=[(0, 700, 380), (2.2, '#dau .nut')])],
        dict(rong=1500)),
}

DONG_HO = """(()=>{let k=1,g=performance.now(),a=g;const goc=performance.now.bind(performance),D=Date,d0=D.now(),p0=g,t=x=>a+(x-g)*k;
performance.now=()=>t(goc());D.now=()=>d0+t(goc())-p0;
const raf=requestAnimationFrame.bind(window);window.requestAnimationFrame=f=>raf(x=>f(t(x)));
const st=setTimeout.bind(window),si=setInterval.bind(window);window.setTimeout=(f,ms=0,...r)=>st(f,ms/k,...r);window.setInterval=(f,ms=0,...r)=>si(f,ms/k,...r);
const P=HTMLMediaElement.prototype,play=P.play;P.play=function(){this.playbackRate=k;return play.call(this)};
/* Hoạt ảnh theo cuộn (scroll timeline) thì để nguyên, chỉ làm chậm hoạt ảnh theo giờ. */
const soat=()=>{for(const h of document.getAnimations())if(h.timeline===document.timeline&&h.playbackRate!==k)h.playbackRate=k;raf(soat)};raf(soat);
window.__nhip=n=>{const x=goc();a=t(x);g=x;k=n;document.querySelectorAll('video').forEach(v=>v.playbackRate=n)}})()"""

CHUOT = """(()=>{const m=document.createElement('div');m.id='mui-ten-quay';m.style.cssText='position:fixed;left:0;top:0;z-index:2147483647;pointer-events:none;width:34px;height:42px;will-change:transform';
m.innerHTML='<svg viewBox="0 0 17 21" width="34" height="42"><path d="M1 1v15.2l4-3.6 2.6 6.2 2.9-1.2-2.6-6.1h5.4z" fill="#111" stroke="#fff" stroke-width="1.4" stroke-linejoin="round"/></svg>';
const gan=()=>document.documentElement.append(m);document.documentElement?gan():addEventListener('DOMContentLoaded',gan);
/* đổi một chút mỗi khung để Chrome luôn gửi khung mới, nhờ vậy khoảng hở đo được là hở thật */
let d=0;const nhay=()=>{m.style.opacity=(d^=1)?1:.99;requestAnimationFrame(nhay)};requestAnimationFrame(nhay);
const nam=e=>m.style.transform='translate('+(e.clientX-2)+'px,'+(e.clientY-2)+'px)';addEventListener('pointermove',nam,{capture:true,passive:true});addEventListener('mousemove',nam,{capture:true,passive:true})})()"""


# Tiêu đề hoặc chữ to đang thấy mà bị mép khung cắt, có dòng nằm ngoài khung, hay bị phần tử dính che.
SOI = r"""bo=>{const W=innerWidth,H=innerHeight,ra=new Set(),nhom=new Map();
const mo=e=>{let o=1;for(;e&&e.nodeType==1;e=e.parentElement)o*=+getComputedStyle(e).opacity;return o};
const cat=e=>{let k=[0,0,W,H];for(let c=e;c&&c!=document.body&&c!=document.documentElement;c=c.parentElement){const s=getComputedStyle(c);if(s.overflow!='visible'){const r=c.getBoundingClientRect();k=[Math.max(k[0],r.left),Math.max(k[1],r.top),Math.min(k[2],r.right),Math.min(k[3],r.bottom)]}if(s.position=='fixed')break}return k};
const dinh=e=>{for(;e&&e!=document.body;e=e.parentElement)if(/fixed|sticky/.test(getComputedStyle(e).position))return e};
const w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);
for(let n;n=w.nextNode();){const chu=n.data.trim(),e=n.parentElement;if(chu.length<2||/^(SCRIPT|STYLE|NOSCRIPT)$/.test(e.tagName)||bo&&e.closest(bo))continue;
 const h=e.closest('h1,h2,h3');if(!h&&parseFloat(getComputedStyle(e).fontSize)<26||!e.checkVisibility({visibilityProperty:true}))continue;
 const g=document.createRange();g.selectNodeContents(n);const ds=[...g.getClientRects()].filter(r=>r.width>4&&r.height>4);
 if(!ds.some(r=>r.bottom>-H&&r.top<2*H)||mo(e)<.35)continue;const c=cat(e),k=h||e;if(!nhom.has(k))nhom.set(k,[0,0,'']);const o=nhom.get(k);o[2]=(o[2]+' '+chu).slice(0,60);
 for(const r of ds){const t=r.top+r.height*.2,b=r.bottom-r.height*.2,ngoai=t>=H||b<=0||r.left>=W||r.right<=0;
  if(ngoai){if(r.left<W&&r.right>0)o[1]++;continue}if(b<=c[1]||t>=c[3]||r.right<=c[0]||r.left>=c[2])continue;o[0]++;
  if(t<0)ra.add([k,'mép trên']);if(b>H)ra.add([k,'mép dưới']);if(r.left<-6)ra.add([k,'mép trái']);if(r.right>W+6)ra.add([k,'mép phải']);
  let che=0;if(getComputedStyle(e).pointerEvents!='none')for(const x of[.1,.5,.9]){const p=document.elementFromPoint(Math.min(W-1,Math.max(0,r.left+r.width*x)),Math.min(H-1,Math.max(0,(t+b)/2)));if(p&&!p.contains(e)&&!e.contains(p)){const d=dinh(p);if(d&&!d.contains(e))che++}}
  if(che>1)ra.add([k,'bị che'])}}
for(const [k,o] of nhom)if(o[0]&&o[1])ra.add([k,'có dòng nằm ngoài khung']);
return [...new Set([...ra].map(([k,v])=>nhom.get(k)[2].trim()+' ('+v+')'))]}"""


def diem(ds, t):
    """Nội suy êm giữa các mốc."""
    if t <= ds[0][0]:
        return ds[0][1:]
    for a, b in zip(ds, ds[1:]):
        if t <= b[0]:
            k = (t - a[0]) / (b[0] - a[0])
            k = k * k * (3 - 2 * k)
            return tuple(x + (y - x) * k for x, y in zip(a[1:], b[1:]))
    return ds[-1][1:]


def tim(g, ds):
    """Đổi các mốc chuột ghi bằng bộ chọn thành tọa độ trên khung."""
    ra = []
    for m in ds:
        if isinstance(m[1], str):
            r = g.evaluate("s=>{const e=document.querySelector(s);if(!e)return null;const r=e.getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2]}", m[1])
            if not r:
                sys.exit('Trang không có ' + m[1])
            m = (m[0], r[0] + (m[2] if len(m) > 2 else 0), r[1] + (m[3] if len(m) > 3 else 0))
        ra.append(m)
    return ra


def quay_canh(g, cdp, c, cham, bo='', quay=True):
    """Diễn một cảnh. Trả về (khung hình, hình/giây, khoảng hở ms, [tiêu đề bị cắt quá NGUONG giây])."""
    if 'truoc' in c:
        g.evaluate(c['truoc'])
    if 'toi' in c:
        g.evaluate("([s,le])=>scrollTo({top:document.querySelector(s).getBoundingClientRect().top+scrollY-le,behavior:'instant'})", list(c['toi']))
    else:
        g.evaluate("y=>scrollTo({top:y,behavior:'instant'})", c.get('cuon', [(0, c['y'])])[0][1])
    if not isinstance(c['chuot'][0][1], str):
        g.mouse.move(*c['chuot'][0][1:])
    g.wait_for_timeout(int(c['cho'] * 1000))
    chuot = tim(g, c['chuot'])
    g.mouse.move(*chuot[0][1:])
    g.wait_for_timeout(120)  # để khung đầu đã có mũi tên đúng chỗ
    g.evaluate('n=>__nhip(n)', 1 / cham)
    khung, thay, loi, soi = [], {}, {}, -1

    def nhan(e):
        khung.append((e['metadata']['timestamp'], base64.b64decode(e['data'])))
        cdp.send('Page.screencastFrameAck', {'sessionId': e['sessionId']})
    if quay:
        cdp.on('Page.screencastFrame', nhan)
        cdp.send('Page.startScreencast', {'format': 'jpeg', 'quality': 90, 'maxWidth': 1440, 'maxHeight': 810, 'everyNthFrame': max(1, cham * 3 // 4)})
    viec = sorted([(t, 'nhan') for t in c.get('bam', [])] + [(t + .09, 'nha') for t in c.get('bam', [])] +
                  [(a, 'nhan') for a, _ in c.get('giu', [])] + [(b, 'nha') for _, b in c.get('giu', [])])
    t0 = time.time()
    while (t := (time.time() - t0) / cham) < c['dai'] + .05:
        g.mouse.move(*diem(chuot, t))
        if 'cuon' in c:
            g.evaluate("y=>scrollTo({top:y,behavior:'instant'})", diem(c['cuon'], t)[0])
        while viec and viec[0][0] <= t:
            getattr(g.mouse, 'down' if viec.pop(0)[1] == 'nhan' else 'up')()
        if t - soi >= .1:
            soi, cut = t, g.evaluate(SOI, bo)
            thay = {x: thay.get(x, t) for x in cut}
            loi.update({x: (d, t) for x, d in thay.items() if t - d >= NGUONG})
        g.wait_for_timeout(6)
    if quay:
        cdp.send('Page.stopScreencast')
        cdp.remove_listener('Page.screencastFrame', nhan)
    for _, v in viec:
        g.mouse.up()
    g.evaluate('__nhip(1)')
    loi = ['giây %.1f tới %.1f: %s' % (d, e, x) for x, (d, e) in loi.items()]
    if not quay:
        return [], 0, 0, loi
    ts = np.array([k[0] for k in khung]) / cham
    dau, n = max(ts[0], t0 / cham), int(c['dai'] * NHIP)
    chon = [int(np.abs(ts - (dau + i / NHIP)).argmin()) for i in range(n)]
    giai = {i: khung[i][1] for i in set(chon)}
    return [giai[i] for i in chon], len(khung) / c['dai'], float(np.diff(ts).max() * 1000), loi


def mo_anh(ds, co):
    """Giải nén các khung chụp về một cỡ; khung lặp chỉ giải một lần."""
    nho = {}
    for b in ds:
        if id(b) not in nho:
            nho[id(b)] = np.asarray(Image.open(io.BytesIO(b)).convert('RGB').resize(co, Image.LANCZOS), 'f')
    return [nho[id(b)] for b in ds]


def noi(a, b, k):
    """k khung cuối của a bị k khung đầu của b đẩy lên."""
    tr, cao = [], len(a[0])
    for i in range(k):
        e = (i + 1) / (k + 1)
        y = round(cao * (e * e * (3 - 2 * e)))
        tr.append(np.vstack([a[len(a) - k + i][y:], b[i][:y]]))
    return a[:-k] + tr + b[k:]


def noi_het(doan):
    """Nối các cảnh thành vòng. Đoạn đẩy từ cảnh cuối về cảnh đầu nằm cuối phim; phim mở ở khung sạch ngay sau đó."""
    ph = doan[0]
    for d in doan[1:]:
        ph = noi(ph, d, NOI)
    return noi(ph, ph[:NOI], NOI)[NOI:]


def nen(khung, ra, tran=TRAN):
    b = np.stack([np.clip(k + .5, 0, 255).astype('uint8') for k in khung]).tobytes()
    vao = ['ffmpeg', '-y', '-v', 'error', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', '%dx%d' % khung[0].shape[1::-1], '-r', str(NHIP), '-i', '-', '-an',
           '-vf', 'scale=out_color_matrix=bt709:out_range=tv,format=yuv420p', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709',
           '-c:v', 'libx264', '-preset', 'slow', '-profile:v', 'high', '-g', '300', '-movflags', '+faststart', '-map_metadata', '-1']
    # nén theo chất lượng trước; quá trần thì lùi từng nấc
    crf = 23
    while True:
        subprocess.run(vao + ['-crf', str(crf), ra], input=b, check=True)
        n = os.path.getsize(ra)
        if n <= tran:
            return crf
        crf += max(1, round(5 * np.log2(n / tran)))


def main():
    a = argparse.ArgumentParser()
    a.add_argument('mau')
    a.add_argument('--goc', default='http://127.0.0.1:8472/motion-web/')
    a.add_argument('--xem')
    a.add_argument('--soi', action='store_true')
    a.add_argument('--phim-mau', action='store_true')
    a = a.parse_args()
    truot = []
    with sync_playwright() as p:
        br = p.chromium.launch(channel='chrome', args=['--use-angle=d3d11', '--ignore-gpu-blocklist', '--mute-audio'])
        for m in (list(CANH) if a.mau == 'het' else a.mau.split(',')):
            duong, canh, cach = (*CANH[m], {})[:3]
            rong = cach.get('rong', 1440)
            g = br.new_page(viewport={'width': rong, 'height': round(rong * 9 / 16)}, device_scale_factor=1440 / rong)
            hong = set()  # ảnh, chữ, mã tải không được thì phim thiếu hình mà vẫn qua phần soi tiêu đề
            g.on('response', lambda r: r.status >= 400 and hong.add(r.url))
            g.on('requestfailed', lambda r: r.resource_type != 'media' and 'ERR_ABORTED' not in (r.failure or '') and hong.add(r.url))
            g.add_init_script(DONG_HO)
            g.add_init_script(CHUOT)

            def mo():
                g.goto(a.goc + duong + ('' if '#' in duong or duong.endswith('.html') else 'index.html'), wait_until='load')
                g.add_style_tag(content='html{scrollbar-width:none!important}::-webkit-scrollbar{display:none}.nut-phim{visibility:hidden}')
            mo()
            cdp = g.context.new_cdp_session(g)
            doan, so, loi = [], [], []
            for i, c in enumerate(canh, 1):
                tot = None
                for cham in (1,) if a.soi else CHAM:
                    if tot:
                        mo()  # quay lại thì mở trang mới, kẻo vé đã xé, hộp đã đậy từ lần trước
                    moi = quay_canh(g, cdp, c, cham, cach.get('bo', ''), not a.soi)
                    if tot is None or moi[2] < tot[2]:
                        tot = moi
                    if tot[2] <= HO:
                        break
                doan.append(tot[0])
                so.append('%.0f hình/giây, hở %.0f ms' % tot[1:3])
                loi += ['cảnh %d, %s' % (i, x) for x in tot[3]]
            g.close()
            loi += ['không tải được ' + x for x in sorted(hong)]
            if loi:
                truot.append(m)
            print('\n'.join('TRƯỢT %s: %s' % (m, x) for x in loi) or 'đạt   %s: không tiêu đề nào bị cắt, tệp nào cũng tải được' % m, flush=True)
            if a.soi or loi:
                continue
            ph = noi_het([mo_anh(d, (RONG, CAO)) for d in doan])
            os.makedirs(KE, exist_ok=True)
            ra = os.path.join(KE, m + '.mp4')
            crf = nen(ph, ra)
            anh = [Image.fromarray(np.clip(k + .5, 0, 255).astype('uint8')) for k in ph]
            for q in range(82, 40, -6):  # ảnh bìa quá 68 KB thì lùi chất lượng
                anh[0].save(os.path.join(KE, m + '.webp'), quality=q, method=6)
                if os.path.getsize(os.path.join(KE, m + '.webp')) <= 68 * 1024:
                    break
            print('%s: %.1f giây, %d KB, crf %s | %s' % (m, len(ph) / NHIP, os.path.getsize(ra) // 1024, crf, ' ; '.join(so)), flush=True)
            if a.phim_mau:
                nen(noi_het([mo_anh(d, MAU) for d in doan]), os.path.join(G, duong, 'preview.mp4'), 1400 * 1024)
            if a.xem:
                os.makedirs(a.xem, exist_ok=True)
                o = Image.new('RGB', (6 * 324, 4 * 184))
                for j in range(24):
                    o.paste(anh[j * len(anh) // 24].resize((320, 180), Image.LANCZOS), (j % 6 * 324, j // 6 * 184))
                o.save(os.path.join(a.xem, m + '.jpg'), quality=85)
        br.close()
    if truot:
        sys.exit('%d mẫu trượt: %s' % (len(truot), ', '.join(truot)))


if __name__ == '__main__':
    sys.stdout.reconfigure(encoding='utf-8')
    main()
