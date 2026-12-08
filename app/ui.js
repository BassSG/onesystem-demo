/* ui.js — ชิ้นส่วนใช้ซ้ำในหน้าโมดูล (เจ้าของ: หัวหน้าแชต)
   ทุกฟังก์ชันคืน HTML string เท่านั้น ไม่แตะ DOM */

export function pageHead(title, sub, actions = '') {
  return `<div class="page-head">
    <div><h1>${title}</h1>${sub ? `<p>${sub}</p>` : ''}</div>
    ${actions ? `<div class="toolbar">${actions}</div>` : ''}
  </div>`;
}

export function kpi(k, v, d = '', tone = '') {
  return `<div class="kpi ${tone ? 'kpi--' + tone : ''}">
    <span class="kpi__k">${k}</span>
    <span class="kpi__v">${v}</span>
    ${d ? `<span class="kpi__d">${d}</span>` : ''}
  </div>`;
}

/* กราฟแท่ง SVG — values: number[], labels: string[] */
export function bars(values, labels, opt = {}) {
  const h = opt.h || 132, gap = 10, padT = 16, padB = 20;
  const w = Math.max(240, values.length * 46);
  const max = Math.max(1, ...values);
  const bw = (w - gap * (values.length - 1)) / values.length;
  const inner = h - padT - padB;
  const bars = values.map((v, i) => {
    const bh = Math.max(2, (v / max) * inner);
    const x = i * (bw + gap), y = padT + inner - bh;
    const last = i === values.length - 1;
    return `<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${bw.toFixed(1)}" height="${bh.toFixed(1)}"
      rx="4" fill="${last ? 'var(--accent)' : '#CFE3DC'}"></rect>
      <text x="${(x + bw / 2).toFixed(1)}" y="${h - 5}" text-anchor="middle" font-size="10" fill="var(--muted)">${labels[i] || ''}</text>`;
  }).join('');
  const top = `<text x="${w}" y="11" text-anchor="end" font-size="10" fill="var(--muted)">${opt.top || ''}</text>`;
  return `<svg viewBox="0 0 ${w} ${h}" width="100%" height="${h}" role="img" aria-label="${opt.aria || 'กราฟ'}"
    preserveAspectRatio="none" style="overflow:visible">${opt.top ? top : ''}${bars}</svg>`;
}

export function statusBadge(text, tone = '') {
  return `<span class="badge ${tone ? 'badge--' + tone : ''}">${text}</span>`;
}

export function tableWrap(inner) {
  return `<div class="table-wrap"><table class="table">${inner}</table></div>`;
}

/* ใบเสร็จ/ใบกำกับภาษี — 5 บรรทัดเงินต้องบวกกันลงตัว */
export function receiptHTML(r, settings, env) {
  const money = env.money;
  return `<div class="receipt printing" id="printArea" style="font-variant-numeric:tabular-nums">
    <h4 style="margin:0 0 .2rem;font-size:1.05rem">${env.esc(settings.shop)}</h4>
    <div class="small muted">${env.esc(settings.branch)} · เลขผู้เสียภาษี ${env.esc(settings.taxId || '-')}</div>
    <hr class="divider" style="margin:.6rem 0">
    <div class="row" style="justify-content:space-between"><span class="muted small">เลขที่</span><b>${env.esc(r.no)}</b></div>
    <div class="row" style="justify-content:space-between"><span class="muted small">วันที่</span><span>${new Date(r.at).toLocaleString('th-TH', { dateStyle: 'short', timeStyle: 'short' })}</span></div>
    <div class="row" style="justify-content:space-between"><span class="muted small">ลูกค้า</span><span>${env.esc(r.customer)}</span></div>
    <hr class="divider" style="margin:.6rem 0">
    ${r.lines.map(l => `<div class="row" style="justify-content:space-between"><span>${env.esc(l.name)} × ${l.qty}</span><span>${money(l.price * l.qty)}</span></div>`).join('')}
    <hr class="divider" style="margin:.6rem 0">
    <div class="row" style="justify-content:space-between"><span>ยอดรวมสินค้า</span><span>${money(r.subtotal)}</span></div>
    ${r.discount ? `<div class="row" style="justify-content:space-between"><span>ส่วนลดสมาชิก ${settings.discountMember}%</span><span>-${money(r.discount)}</span></div>` : ''}
    <div class="row" style="justify-content:space-between"><span>รวมเป็นเงิน (ก่อน VAT)</span><span>${money(r.base)}</span></div>
    <div class="row" style="justify-content:space-between"><span>ภาษีมูลค่าเพิ่ม ${settings.vat}%</span><span>${money(r.vat)}</span></div>
    <div class="row" style="justify-content:space-between;font-size:1.05rem;padding-top:.35rem;border-top:1px solid var(--line)">
      <b>ยอดสุทธิ</b><b>${money(r.total)}</b></div>
    <hr class="divider" style="margin:.6rem 0">
    <div class="small muted">ชำระโดย ${env.esc(r.pay || 'เงินสด')} · ขอบคุณที่ใช้บริการ</div>
  </div>`;
}

/* คำนวณยอดบิลจากตะกร้า */
export function totals(lines, settings, isMember) {
  const subtotal = lines.reduce((a, l) => a + l.price * l.qty, 0);
  const discount = isMember ? Math.round(subtotal * (settings.discountMember || 0) / 100) : 0;
  const total = subtotal - discount;
  const vat = Math.round(total * (settings.vat || 7) / (100 + (settings.vat || 7)));
  return { subtotal, discount, total, vat, base: total - vat };
}
