// Chỉ hiện dòng "Vuốt ngang" khi bảng ngay sau nó thật sự còn cột bị khuất.
(() => {
  document.querySelectorAll('.vuot+.bang-so').forEach(b => {
    const nhac = b.previousElementSibling;
    const xem = new ResizeObserver(() => { nhac.hidden = b.scrollWidth <= b.clientWidth + 1; });
    xem.observe(b);
    xem.observe(b.firstElementChild); // bảng tự rộng ra khi font tải xong
  });
})();
