// Bảng trong bài: giữ liền số hiệu, và báo "Vuốt ngang" khi bảng còn cột bị khuất.
(() => {
  const SO_HIEU = /(?=\S*\d)(?=\S*[\/–-])\S+/g; // 132/2020/NĐ-CP, 15–50: trình duyệt hay ngắt sau dấu gạch
  document.querySelectorAll('.chu-bai .bang').forEach(b => {
    // Liên kết trong ô là khung flex: gom chữ vào một span để số hiệu bọc riêng không bị tách thành cột.
    b.querySelectorAll('a').forEach(a => {
      const s = document.createElement('span');
      s.append(...a.childNodes);
      a.append(s);
    });
    const chu = document.createTreeWalker(b, NodeFilter.SHOW_TEXT), nut = [];
    while (chu.nextNode()) nut.push(chu.currentNode);
    nut.forEach(n => {
      if (n.parentElement.closest('.lien')) return;
      [...n.data.matchAll(SO_HIEU)].reverse().forEach(m => {
        if (m[0].length > 20) return; // đường dẫn dài vẫn được xuống dòng sau dấu gạch chéo
        const s = document.createElement('span');
        s.className = 'lien';
        const r = document.createRange();
        r.setStart(n, m.index);
        r.setEnd(n, m.index + m[0].length);
        r.surroundContents(s);
      });
    });

    const nhac = document.createElement('p');
    nhac.className = 'vuot';
    nhac.setAttribute('aria-hidden', 'true');
    nhac.textContent = 'Vuốt ngang để xem đủ cột';
    nhac.hidden = true;
    b.before(nhac);
    const itCot = b.querySelector('tr').children.length < 4;
    const khuat = () => b.scrollWidth > b.clientWidth + 1;
    const xem = new ResizeObserver(() => {
      b.classList.remove('khit');
      if (itCot && khuat()) b.classList.add('khit');
      nhac.hidden = !khuat();
    });
    xem.observe(b);
    xem.observe(b.firstElementChild); // bảng tự rộng ra khi font tải xong
  });
})();
