"""python bo-skill-dung-video/soi-phim.py          soi danh sách trong phim.js: đủ tệp phim, bìa, phụ đề, đúng số giây, đúng khổ
python bo-skill-dung-video/soi-phim.py --bia    soi xong thì tạo bìa thu nhỏ còn thiếu hoặc cũ hơn bìa lớn (cần Pillow)
Cần Node để đọc phim.js và ffprobe để đo phim. Trả mã 1 nếu có phim trượt."""
import json, subprocess, sys
from pathlib import Path

DAY = Path(__file__).resolve().parent
ANH = DAY.parent / 'anh'
RONG = 264  # bìa trên kệ rộng tối đa khoảng 90 điểm, gấp ba cho màn hình điện thoại


def phim():
    ma = "const w={};new Function('window',require('fs').readFileSync(process.argv[1],'utf8'))(w);console.log(JSON.stringify(w.PHIM.clips))"
    return json.loads(subprocess.run(['node', '-e', ma, str(DAY / 'phim.js')], capture_output=True, check=True, encoding='utf-8').stdout)


def do(p):
    o = subprocess.run(['ffprobe', '-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=width,height:format=duration', '-of', 'json', str(p)], capture_output=True, check=True, encoding='utf-8')
    d = json.loads(o.stdout)
    return d['streams'][0]['width'], d['streams'][0]['height'], float(d['format']['duration'])


def main():
    tao_bia, truot, ds = '--bia' in sys.argv, 0, phim()
    if not ds:
        sys.exit('phim.js không có phim nào')
    for c in ds:
        loi, i = [], c['id']
        mp4, bia, nho = ANH / c['videoURL'].split('/')[-1].split('?')[0], ANH / f'b-bs-p-{i}.webp', ANH / f'b-bs-p-{i}-nho.webp'
        if not mp4.is_file():
            loi.append(f'thiếu anh/{mp4.name}')
        else:
            w, h, giay = do(mp4)
            if (w > h) != c['wide']:
                loi.append(f'phim khổ {w}x{h} mà phim.js ghi {"ngang" if c["wide"] else "dọc"}')
            if abs(giay - c['length']) > 1:
                loi.append(f'phim dài {giay:.1f} giây, phim.js ghi {c["length"]}')
        if not bia.is_file():
            loi.append(f'thiếu anh/{bia.name}')
        else:
            # Phim ngang nằm trên kệ dọc thì dùng bìa đứng riêng: b-bs-p-<mã>-doc.webp
            goc = ANH / f'b-bs-p-{i}-doc.webp' if c['wide'] and (ANH / f'b-bs-p-{i}-doc.webp').is_file() else bia
            if tao_bia and (not nho.is_file() or nho.stat().st_mtime < goc.stat().st_mtime):
                from PIL import Image
                im = Image.open(goc).convert('RGB')
                rong = RONG if im.height > im.width else 400
                im.resize((rong, round(rong * im.height / im.width)), Image.LANCZOS).save(nho, quality=80, method=6)
                print('bìa nhỏ', nho.name, nho.stat().st_size // 1024, 'KB')
            if not nho.is_file():
                loi.append(f'chưa có anh/{nho.name}, chạy lại với --bia')
        if c['subs'] and not (ANH / f'b-bs-s-{i}.vtt').is_file():
            loi.append(f'thiếu anh/b-bs-s-{i}.vtt')
        if loi:
            truot += 1
            print('TRƯỢT', i, '|', '; '.join(loi))
    print(f'{len(ds)} phim, {truot} trượt')
    sys.exit(1 if truot else 0)


if __name__ == '__main__':
    main()
