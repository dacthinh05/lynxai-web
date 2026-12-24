/* Đồ nghề vẽ bằng SVG: lưới chuyển màu, bộ lọc hạt sợi, rồi nướng ra ảnh. Chạy trong trình duyệt qua xuat.py. */
const NS = 'http://www.w3.org/2000/svg';
export const K = {
    kep: (x, a, b) => x < a ? a : x > b ? b : x,
    em: (a, b, x) => { x = K.kep((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); },
    /* Lưới chuyển màu: mỗi cột lưới thành một dải linearGradient chạy dọc, điểm dừng nào nội suy ra được thì bỏ. rgb xếp theo cột. */
    luoi({ x0, y0, dx, dy, nx, ny, rgb, ten = 'g', sai = 1.6, chong = 1.09 }) {
      let dn = '', o = '';
      for (let i = 0; i < nx; i++) {
        const g = i * ny * 3, lech = (x, y, z) => { let m = 0; const f = (y - x) / (z - x); for (let q = 0; q < 3; q++) m = Math.max(m, Math.abs(rgb[g + x * 3 + q] * (1 - f) + rgb[g + z * 3 + q] * f - rgb[g + y * 3 + q])); return m; };
        let s = ''; const diem = j => { s += `<stop offset="${(j / (ny - 1)).toFixed(4)}" stop-color="rgb(${rgb[g + j * 3]},${rgb[g + j * 3 + 1]},${rgb[g + j * 3 + 2]})"/>`; };
        diem(0);
        for (let x = 0; x < ny - 1;) { let z = x + 1; tim: while (z < ny - 1 && z - x < 24) { for (let y = x + 1; y <= z; y++) if (lech(x, y, z + 1) > sai) break tim; z++; } diem(z); x = z; }
        dn += `<linearGradient id="${ten}${i}" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="${y0.toFixed(1)}" y2="${(y0 + (ny - 1) * dy).toFixed(1)}">${s}</linearGradient>`;
        o += `<rect x="${(x0 + (i - .5) * dx).toFixed(3)}" y="${y0.toFixed(1)}" width="${dx * chong}" height="${(ny - 1) * dy}" fill="url(#${ten}${i})"/>`;
      }
      return [dn, o];
    },
    /* Ánh sáng tuyến tính sang màu màn hình, nén vùng quá sáng như phim. */
    phim: v => 255 * ((v * (2.51 * v + .03)) / (v * (2.43 * v + .59) + .14)) ** (1 / 2.2),
    svg: (ruot, w, h, vb = `0 0 ${w} ${h}`) => `<svg xmlns="${NS}" width="${w}" height="${h}" viewBox="${vb}">${ruot}</svg>`,
    /* Vẽ một chuỗi SVG ra ảnh, trả về data URL PNG để xuat.py ghi ra tệp. */
    async nuong(svg, w, h, nhoe = 0) {
      const i = new Image(); i.src = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' })); await i.decode();
      const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); if (nhoe) g.filter = `blur(${nhoe}px)`; g.drawImage(i, 0, 0, w, h);
      return c.toDataURL('image/png');
    },
};
