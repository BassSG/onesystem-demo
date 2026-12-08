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
  const h = opt.h || 132, gap = 12, padT = 18, padB = 22;
  /* กว้างคงที่ในหน่วย viewBox แล้วให้ CSS ย่อ/ขยายทั้งภาพ — ตัวหนังสือจะไม่ถูกยืด */
  const w = opt.w || 700;
  const max = Math.max(1, ...values);
  const bw = (w - gap * (values.length - 1)) / values.length;
  const inner = h - padT - padB;
  const bars = values.map((v, i) => {
    const bh = Math.max(2, (v / max) * inner);
    const x = i * (bw + gap), y = padT + inner - bh;
    const last = i === values.length - 1;
    return `<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${bw.toFixed(1)}" height="${bh.toFixed(1)}"
      rx="4" fill="${last ? 'var(--accent)' : '#CFE3DC'}"><title>${labels[i] || ''} · ${opt.fmt ? opt.fmt(v) : v}</title></rect>
      <text x="${(x + bw / 2).toFixed(1)}" y="${h - 5}" text-anchor="middle" font-size="10" fill="var(--muted)">${labels[i] || ''}</text>`;
  }).join('');
  const top = `<text x="${w}" y="11" text-anchor="end" font-size="10" fill="var(--muted)">${opt.top || ''}</text>`;
  const grid = opt.grid === false ? '' : [0.25, 0.5, 0.75].map(f => {
    const y = padT + inner * f;
    return `<line x1="0" y1="${y.toFixed(1)}" x2="${w}" y2="${y.toFixed(1)}"
      stroke="var(--line-2)" stroke-width="1" stroke-dasharray="3 4"></line>`;
  }).join('');
  const vals = opt.values ? values.map((v, i) => {
    if (!v) return '';
    const x = i * (bw + gap) + bw / 2;
    const y = padT + inner - Math.max(2, (v / max) * inner) - 6;
    return `<text x="${x.toFixed(1)}" y="${y.toFixed(1)}" text-anchor="middle" font-size="9.5"
      fill="var(--muted)">${opt.fmt ? opt.fmt(v) : v}</text>`;
  }).join('') : '';
  const baseLine = `<line x1="0" y1="${padT + inner}" x2="${w}" y2="${padT + inner}" stroke="var(--line)" stroke-width="1"/>`;
  return `<svg viewBox="0 0 ${w} ${h}" role="img" aria-label="${opt.aria || 'กราฟ'}"
    style="width:100%;height:auto;overflow:visible">${grid}${baseLine}${opt.top ? top : ''}${bars}${vals}</svg>`;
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

/* ---------- ชิ้นส่วนระดับละเอียด (ใช้ใน dashboard/pos) ---------- */

/* เส้นสปาร์กไลน์เล็ก ๆ ใน KPI */
export function spark(values, opt = {}) {
  const w = opt.w || 92, h = opt.h || 30, pad = 2;
  const max = Math.max(1, ...values), min = Math.min(...values);
  const span = Math.max(1, max - min);
  const pts = values.map((v, i) => {
    const x = pad + (i * (w - pad * 2)) / Math.max(1, values.length - 1);
    const y = h - pad - ((v - min) / span) * (h - pad * 2);
    return [x, y];
  });
  const line = pts.map(p => p[0].toFixed(1) + ',' + p[1].toFixed(1)).join(' ');
  const area = `${pad},${h - pad} ${line} ${w - pad},${h - pad}`;
  const id = 'g' + Math.random().toString(36).slice(2, 7);
  return `<svg class="spark" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" aria-hidden="true">
    <defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="var(--accent)" stop-opacity=".18"/>
      <stop offset="1" stop-color="var(--accent)" stop-opacity="0"/>
    </linearGradient></defs>
    <polygon points="${area}" fill="url(#${id})"/>
    <polyline points="${line}" fill="none" stroke="var(--accent)" stroke-width="1.6"
      stroke-linecap="round" stroke-linejoin="round"/>
  </svg>`;
}

/* ป้ายส่วนต่าง +/− */
export function delta(pct, opt = {}) {
  if (pct === null || pct === undefined || !isFinite(pct)) return '';
  const up = pct >= 0;
  const arrow = up ? '▲' : '▼';
  const cls = opt.inverse ? (up ? 'down' : 'up') : (up ? 'up' : 'down');
  return `<span class="delta delta--${cls}">${arrow} ${Math.abs(pct).toFixed(1)}%</span>`;
}

/* KPI แบบมีไอคอน + สปาร์กไลน์ + ส่วนต่าง */
export function kpiRich(o) {
  return `<div class="kpi2 ${o.tone ? 'kpi2--' + o.tone : ''}">
    <div class="kpi2__top">
      <span class="kpi2__label">${o.label}</span>
      ${o.icon ? `<span class="kpi2__icon">${o.icon}</span>` : ''}
    </div>
    <div class="kpi2__v num">${o.value}</div>
    <div class="kpi2__foot">
      <span class="kpi2__sub">${o.sub || ''} ${o.deltaPct !== undefined ? delta(o.deltaPct, { inverse: o.inverse }) : ''}</span>
      ${o.sparkValues ? spark(o.sparkValues) : ''}
    </div>
  </div>`;
}

/* แถบ meter แสดงสัดส่วน (สต็อก/เป้ายอดขาย) */
export function meter(value, max, tone = '') {
  const pct = Math.max(0, Math.min(100, (value / Math.max(1, max)) * 100));
  return `<span class="meter ${tone ? 'meter--' + tone : ''}"><i style="width:${pct.toFixed(1)}%"></i></span>`;
}

/* ชิปไอคอนการชำระเงิน */
export function payBadge(pay) {
  const map = { 'QR PromptPay': ['QR', 'accent'], 'เงินสด': ['เงินสด', ''], 'บัตร': ['บัตร', 'info'], 'บัตรเครดิต': ['บัตร', 'info'] };
  const [label, tone] = map[pay] || ['—', ''];
  return `<span class="paybadge ${tone ? 'paybadge--' + tone : ''}">${label}</span>`;
}
