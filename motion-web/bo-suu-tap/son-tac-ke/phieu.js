/* Bảng giá, thẻ "lấy màu tường này" và phiếu pha màu. Ba chỗ cùng đọc một cuốn sổ trong tiem.js. */
import { MAU, LIT, LOAI, tien, met, keLon, so, theoDoi, doiSo, tinh } from './tiem.js';
const $ = s => document.querySelector(s);

/* Bảng giá: bấm tên loại sơn để tính theo loại đó, bấm sơn lót để thêm hay bỏ. */
$('#bang').insertAdjacentHTML('beforeend', `<thead><tr><th scope="col">Loại</th>${LIT.map(l => `<th scope="col">Lon ${l} lít</th>`).reverse().join('')}</tr></thead><tbody>${Object.entries(LOAI).map(([k, [ten, gia]]) => `<tr data-k="${k}"><th scope="row"><button type="button" aria-pressed="false">${ten}</button></th>${gia.map(g => `<td>${tien(g)}</td>`).reverse().join('')}</tr>`).join('')}</tbody>`);
$('#bang').addEventListener('click', e => { const k = e.target.closest('tr')?.dataset.k; if (k) doiSo(k == 'lot' ? { lot: !so.lot } : { loai: k }); });

/* Mỗi bức tường trên trang có một thẻ màu, lấy thẻ là lấy màu đó. */
document.querySelectorAll('[data-lay]').forEach(b => { const m = MAU[b.dataset.lay]; b.style.setProperty('--m', m.hex); b.innerHTML = `<i></i><span><b>Lấy màu tường này</b><small>${m.ten}, ${m.ma}</small></span>`; b.addEventListener('click', () => doiSo({ mau: +b.dataset.lay })); });

const o = $('#mauPhieu'); o.innerHTML = MAU.map((m, i) => `<label style="--m:${m.hex}"><input type="radio" name="mau2" value="${i}"><span><i></i><small>${m.ten}</small></span></label>`).join('');
o.addEventListener('change', e => doiSo({ mau: +e.target.value }));
document.querySelectorAll('[name=loai]').forEach(r => r.addEventListener('change', () => doiSo({ loai: r.value })));
$('#lot').addEventListener('change', e => doiSo({ lot: e.target.checked }));
document.querySelectorAll('[data-dai]').forEach(b => b.addEventListener('click', () => doiSo({ dai: Math.min(12, Math.max(3, so.dai + +b.dataset.dai)) })));

theoDoi(() => {
  const m = MAU[so.mau], k = tinh(); o.querySelectorAll('input')[so.mau].checked = true;
  document.querySelectorAll('[data-lay]').forEach(b => { const roi = +b.dataset.lay == so.mau; b.classList.toggle('roi', roi); b.querySelector('b').textContent = roi ? 'Đang lấy màu này' : 'Lấy màu tường này'; });
  $('#bang').querySelectorAll('tr[data-k]').forEach(r => { const x = r.dataset.k == 'lot' ? so.lot : r.dataset.k == so.loai; r.classList.toggle('chon', x); r.querySelector('button').setAttribute('aria-pressed', x); });
  document.querySelector(`[name=loai][value=${so.loai}]`).checked = true; $('#lot').checked = so.lot;
  $('#tenMau').textContent = m.ten; $('#maMau').textContent = m.ma; $('#soDai').textContent = met(so.dai); $('#soM2').textContent = `${k.m2.toLocaleString('vi-VN')} mét vuông`;
  $('#ds').innerHTML = `<li><span>${LOAI[so.loai][0]}, hai lớp<small>${keLon(k.son.n)}</small></span><b>${tien(k.son.g)}</b></li>${k.lot ? `<li><span>Sơn lót, một lớp<small>${keLon(k.lot.n)}</small></span><b>${tien(k.lot.g)}</b></li>` : ''}`;
  $('#tong').textContent = tien(k.tong); $('#xong').textContent = '';
});

$('#chep').addEventListener('click', async () => {
  const m = MAU[so.mau], k = tinh(), xong = $('#xong');
  const chu = ['Phiếu pha màu Đổi Ý (phiếu mẫu)', `Màu: ${m.ten}, ${m.ma}`, `Tường: dài ${met(so.dai)}, cao 3 mét`, `${LOAI[so.loai][0]}: ${keLon(k.son.n)}, ${tien(k.son.g)}`, k.lot && `Sơn lót: ${keLon(k.lot.n)}, ${tien(k.lot.g)}`, `Tổng: ${tien(k.tong)}`, `Lấy hàng: ${$('#gio').value}`].filter(Boolean).join('\n');
  let duoc = false; try { await navigator.clipboard.writeText(chu); duoc = true; } catch { const t = document.createElement('textarea'); t.value = chu; t.className = 'an'; document.body.append(t); t.select(); try { duoc = document.execCommand('copy'); } catch { /* máy không cho chép */ } t.remove(); }
  xong.textContent = duoc ? 'Chép rồi. Giờ đổi ý thì chép lại.' : 'Máy không cho chép. Chụp màn hình giùm tiệm nha.';
});
