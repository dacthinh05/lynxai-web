// node xuat-khoi.cjs <ra.json> — lấy đúng khối xe của mẫu Lối R1 để dựng ảnh.
const fs = require('fs');
const [, , out] = process.argv;
const mesh = require('../bo-suu-tap/loi-xe/camera-model.js').mesh({ size: 'M', battery: '360' });
const parts = {};
for (const g of Object.values(mesh.groups)) {
  const list = parts[g.name] || (parts[g.name] = []);
  for (let i = 0; i < g.data.length; i += 6) list.push(+g.data[i].toFixed(5), +g.data[i + 1].toFixed(5), +g.data[i + 2].toFixed(5));
}
fs.writeFileSync(out, JSON.stringify(parts));
