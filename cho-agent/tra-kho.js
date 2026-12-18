(() => {
  'use strict';
  const status = document.getElementById('trang-thai-webmcp');
  if (!status || !globalThis.isSecureContext) return;
  const normal = (value) => value.normalize('NFD').toLowerCase()
    .replace(/\p{M}/gu, '').replace(/đ/g, 'd').replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
  const text = (value, size) => typeof value === 'string'
    ? value.replace(/[\u0000-\u001f\u007f-\u009f]/g, ' ').trim().slice(0, size) : '';
  const source = (value) => {
    try {
      const parsed = new URL(value);
      return parsed.protocol === 'https:' && !parsed.username && !parsed.password ? parsed.href : null;
    } catch (_) { return null; }
  };
  const reply = (obj) => ({ content: [{ type: 'text', text: JSON.stringify(obj) }] });
  const tool = {
    name: 'lynxai_search_public_skills',
    description: 'Tìm từ khóa công việc trong Kho Skill công khai của Lynx AI; trả tên, loại, nguồn và ngày kiểm. Không cung cấp ghi chú, tài khoản, cài đặt hay thao tác ghi.',
    inputSchema: {
      type: 'object', additionalProperties: false, required: ['query'],
      properties: {
        query: { type: 'string', minLength: 1, maxLength: 80, description: 'Từ khóa nghề nghiệp không chứa dữ liệu riêng.' },
        limit: { type: 'integer', minimum: 1, maximum: 8, default: 5 }
      }
    },
    annotations: { readOnlyHint: true, untrustedContentHint: true, consequentialHint: false },
    async execute(input, options = {}) {
      if (!input || typeof input !== 'object' || Array.isArray(input) ||
          Object.keys(input).some((k) => k !== 'query' && k !== 'limit') ||
          typeof input.query !== 'string' || input.query.length > 80 ||
          (input.limit !== undefined && (!Number.isInteger(input.limit) || input.limit < 1 || input.limit > 8))) {
        return reply({ error: 'Nhập từ khóa 1–80 ký tự và giới hạn 1–8 mục.' });
      }
      const query = normal(input.query);
      if (!query) return reply({ error: 'Nhập từ khóa có chữ hoặc số.' });
      const words = query.split(' ');
      try {
        const deadline = typeof AbortSignal.timeout === 'function' ? AbortSignal.timeout(7000) : undefined;
        const signal = options.signal && deadline && typeof AbortSignal.any === 'function'
          ? AbortSignal.any([options.signal, deadline]) : options.signal || deadline;
        // The query stays in this tab; this request is identical for all queries.
        const res = await fetch('../du-lieu/skills.json', {
          method: 'GET', credentials: 'omit', redirect: 'error', referrerPolicy: 'no-referrer', signal
        });
        if (!res.ok || !res.headers.get('content-type')?.toLowerCase().startsWith('application/json')) throw new Error();
        const contents = await res.text();
        if (contents.length > 1000000) throw new Error();
        const doc = JSON.parse(contents);
        if (!Array.isArray(doc.muc)) throw new Error();
        const found = [];
        for (const row of doc.muc) {
          if (!row || typeof row !== 'object') continue;
          const name = text(row.ten, 160);
          const href = source(row.link);
          if (!name || !href) continue;
          const title = normal(name);
          const lookup = normal([title, text(row.mo_ta, 300),
            ...(Array.isArray(row.chu_de) ? row.chu_de.slice(0, 10).map((t) => text(t, 80)) : [])].join(' '));
          if (!words.every((w) => lookup.includes(w))) continue;
          found.push({
            score: title === query ? 3 : title.includes(query) ? 2 : 1,
            value: { ten: name, loai: text(row.loai, 20), nguon: href, ngay_kiem: text(row.ngay_kiem, 16) || null }
          });
        }
        found.sort((a, b) => b.score - a.score);
        return reply({ cap_nhat: text(doc.cap_nhat, 16) || null, tong_khop: found.length,
          ket_qua: found.slice(0, input.limit ?? 5).map((row) => row.value) });
      } catch (_) {
        return reply({ error: 'Chưa đọc được danh sách công khai. Hãy mở Kho Skill hoặc thử lại sau.' });
      }
    }
  };
  try {
    const context = document.modelContext;
    if (typeof context?.registerTool !== 'function') return;
    Promise.resolve(context.registerTool(tool)).then(() => {
      status.textContent = 'WebMCP đã đăng ký công cụ tìm Kho Skill, chỉ đọc dữ liệu công khai.';
    }, () => {});
  } catch (_) {}
})();
