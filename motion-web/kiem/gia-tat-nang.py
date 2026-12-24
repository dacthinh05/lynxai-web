"""python kiem/gia-tat-nang.py [--goc http://127.0.0.1:8472/motion-web/] [--co 390x844,1366x650]
Tắt Nắng: cùng dáng, cùng số đèn thì dòng tạm tính phải giống hệt nhau ở mọi cỡ màn hình.
Trả mã 1 nếu có dòng lệch hoặc không đọc được giá. Cần Playwright cho Python và Chrome."""
import argparse, re, sys
from playwright.sync_api import sync_playwright

DANG = ['tron', 'bi', 'toi', 'ong']
SO = [8, 27, 54, 60]
CHON = """([dang, n]) => {
  const d = document.querySelector(`input[name=shape][value=${dang}]`), r = document.querySelector('#n');
  d.checked = true; d.dispatchEvent(new Event('change', { bubbles: true }));
  r.value = n; r.dispatchEvent(new Event('input', { bubbles: true }));
  return document.querySelector('#slip-text').textContent;
}"""


def main():
    a = argparse.ArgumentParser()
    a.add_argument('--goc', default='http://127.0.0.1:8472/motion-web/')
    a.add_argument('--co', default='390x844,1366x650')
    a = a.parse_args()
    do_hoa = ['--use-angle=d3d11'] if sys.platform == 'win32' else ['--use-angle=swiftshader', '--enable-unsafe-swiftshader']
    dong, co = {}, a.co.split(',')
    with sync_playwright() as p:
        b = p.chromium.launch(channel='chrome', args=['--ignore-gpu-blocklist'] + do_hoa)
        for c in co:
            w, h = map(int, c.split('x'))
            g = b.new_page(viewport={'width': w, 'height': h}, is_mobile=w < 800, has_touch=w < 800)
            g.goto(a.goc.rstrip('/') + '/bo-suu-tap/den-long-lua/', wait_until='load', timeout=45000)
            g.wait_for_function("document.querySelector('#slip-text').textContent.includes('đ')", timeout=45000)
            for d in DANG:
                for n in SO:
                    dong[c, d, n] = g.evaluate(CHON, [d, n]).replace('\xa0', ' ')
            g.close()
        b.close()
    truot = 0
    for d in DANG:
        for n in SO:
            ds = [dong[c, d, n] for c in co]
            gia = [m[1] if (m := re.search(r'Tạm tính ([\d.]+) đ', x)) else 'không thấy giá' for x in ds]
            dat = len(set(ds)) == 1 and gia[0][0].isdigit() and all(x.startswith(f'{n} chiếc') for x in ds)
            truot += not dat
            print('đạt  ' if dat else 'TRƯỢT', d, n, 'chiếc:', gia[0] if dat else ', '.join(f'{c} ghi {x}' for c, x in zip(co, gia)))
    print(len(DANG) * len(SO), 'mục,', truot, 'trượt')
    sys.exit(1 if truot else 0)


if __name__ == '__main__':
    main()
