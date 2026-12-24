/* Sáu loại hạt, giá mẫu cho một lạng (100 gam). Nửa ký và một ký tính đúng theo giá lạng. */
export const HAT = [['dieu', 'Hạt điều', 30000], ['ocho', 'Óc chó', 30000], ['decuoi', 'Dẻ cười', 36000], ['hanhnhan', 'Hạnh nhân', 28000], ['huongduong', 'Hướng dương', 10000], ['dauphong', 'Đậu phộng', 8000]].map(([id, ten, gia]) => ({ id, ten, gia, thuong: ten.toLowerCase() }));
export const tien = n => n.toLocaleString('vi-VN') + '\u00a0đ', can = n => n % 10 ? (n > 10 ? Math.floor(n / 10) + ' ký ' : '') + n % 10 + ' lạng' : n / 10 + ' ký';
