/* views/reports.js — ยอดขาย & รายงาน */
import { icon } from '../icons.js';
import { pageHead, kpiRich, meter } from '../ui.js';

export const meta = {
  id: 'reports', title: 'ยอดขาย & รายงาน',
  sub: 'เปลี่ยนช่วงเวลา ดูสินค้าขายดี และส่งออกเป็น CSV',
  group: 'วิเคราะห์', icon: 'chart'
};

let range = 7;

/* กราฟเส้นแบบมีพื้นที่ใต้เส้น */
function area(values, labels, fmt) {
  const w = 700, h = 190, padT = 22, padB = 26, padL = 22, padR = 22;
  const max = Math.max(1, ...values);
  const innerW = w - padL - padR, innerH = h - padT - padB;
  const pts = values.map((v, i) => {
    const x = padL + (i * innerW) / Math.max(1, values.length - 1);
    const y = padT + innerH - (v / max) * innerH;
    return [x, y];
  });
  const line = pts.map(p => p[0].toFixed(1) + ',' + p[1].toFixed(1)).join(' ');
  const areaPath = `${padL},${padT + innerH} ${line} ${w - padR},${padT + innerH}`;
  const dots = pts.map((p, i) => (values[i] ? `<circle cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="3" fill="#fff" stroke="var(--accent)" stroke-width="2"><title>${labels[i]} · ${fmt(values[i])}</title></circle>` : '')).join('');
  const ticks = [0.25, 0.5, 0.75].map(f => `<line x1="${padL}" y1="${(padT + innerH * f).toFixed(1)}" x2="${w - padR}" y2="${(padT + innerH * f).toFixed(1)}" stroke="var(--line-2)" stroke-dasharray="3 4"/>`).join('');
  const xl = labels.map((l, i) => {
    if (values.length > 14 && i % Math.ceil(values.length / 10) !== 0) return '';
    const x = padL + (i * innerW) / Math.max(1, values.length - 1);
    const anchor = i === 0 ? 'start' : i === values.length - 1 ? 'end' : 'middle';
    return `<text x="${x.toFixed(1)}" y="${h - 7}" text-anchor="${anchor}" font-size="9.5" fill="var(--muted)">${l}</text>`;
  }).join('');
  const ymax = `<text x="${padL}" y="${padT - 8}" font-size="9.5" fill="var(--muted)">สูงสุด ${fmt(max)}</text>`;
  const ybase = `<text x="${padL}" y="${padT + innerH + 12}" font-size="9.5" fill="var(--muted)">฿0</text>`;
  return `<svg viewBox="0 0 ${w} ${h}" style="width:100%;height:auto" role="img" aria-label="ยอดขายตามช่วงเวลา">
    <defs><linearGradient id="ag" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="var(--accent)" stop-opacity=".22"/>
      <stop offset="1" stop-color="var(--accent)" stop-opacity="0"/></linearGradient></defs>
    ${ticks}
    <polygon points="${areaPath}" fill="url(#ag)"/>
    <polyline points="${line}" fill="none" stroke="var(--accent)" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"/>
    ${dots}${xl}${ymax}${ybase}
    <line x1="${padL}" y1="${padT + innerH}" x2="${w - padR}" y2="${padT + innerH}" stroke="var(--line)"/>
  </svg>`;
}

/* โดนัทสัดส่วน */
function donut(parts, size = 132) {
  const total = Math.max(1, parts.reduce((a, p) => a + p.value, 0));
  const r = size / 2 - 12, c = 2 * Math.PI * r;
  let offset = 0;
  const rings = parts.map(p => {
    const len = (p.value / total) * c;
    const el = `<circle cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none" stroke="${p.color}"
      stroke-width="14" stroke-dasharray="${len.toFixed(1)} ${(c - len).toFixed(1)}"
      stroke-dashoffset="${(-offset).toFixed(1)}" transform="rotate(-90 ${size / 2} ${size / 2})"></circle>`;
    offset += len;
    return el;
  }).join('');
  return `<svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" aria-label="สัดส่วนช่องทางชำระ">
    <circle cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none" stroke="var(--line-2)" stroke-width="14"/>${rings}</svg>`;
}

const PAY_COLORS = { 'QR PromptPay': '#0B6B53', 'เงินสด': '#B45309', 'บัตร': '#1D4ED8', 'บัตรเครดิต': '#1D4ED8' };

export function render(env) {
  const s = env.state;
  const now = new Date();
  const from = new Date(now.getTime() - (range - 1) * 86400000);
  const rs = s.receipts.filter(r => new Date(r.at) >= new Date(from.toDateString()));

  const days = Array.from({ length: range }, (_, i) => new Date(from.getTime() + i * 86400000));
  const vals = days.map(d => s.receipts.filter(r => new Date(r.at).toDateString() === d.toDateString()).reduce((a, r) => a + r.total, 0));
  const labels = days.map(d => d.toLocaleDateString('th-TH', { day: 'numeric', month: 'short' }));

  const sales = rs.reduce((a, r) => a + r.total, 0);
  const profit = rs.reduce((a, r) => a + r.lines.reduce((x, l) => x + (l.price - l.cost) * l.qty, 0), 0);
  const best = vals.indexOf(Math.max(...vals));

  const tally = new Map();
  rs.forEach(r => r.lines.forEach(l => {
    const t = tally.get(l.name) || { qty: 0, sum: 0 };
    t.qty += l.qty; t.sum += l.price * l.qty; tally.set(l.name, t);
  }));
  const top = [...tally.entries()].sort((a, b) => b[1].sum - a[1].sum).slice(0, 5);
  const maxTop = Math.max(1, ...top.map(t => t[1].sum));

  const pays = new Map();
  rs.forEach(r => pays.set(r.pay, (pays.get(r.pay) || 0) + r.total));
  const payTotal = Math.max(1, [...pays.values()].reduce((a, b) => a + b, 0));
  const payParts = [...pays.entries()].sort((a, b) => b[1] - a[1])
    .map(([name, v]) => ({ name, value: v, color: PAY_COLORS[name] || '#5F6C86' }));

  return pageHead(
    'ยอดขาย & รายงาน',
    `ช่วง ${range} วันที่ผ่านมา · ${rs.length} บิล`,
    `<button class="btn" id="csvBtn">${icon('download')} ส่งออก CSV</button>`
  ) + `
  <div class="toolbar" style="margin-bottom:1rem">
    <div class="tabs" id="rangeTabs" role="tablist">
      <button role="tab" data-r="7" aria-selected="${range === 7}">7 วัน</button>
      <button role="tab" data-r="30" aria-selected="${range === 30}">30 วัน</button>
    </div>
    <span class="spacer"></span>
    <span class="badge badge--accent">กำไรขั้นต้น ${env.money(profit)}</span>
    <span class="badge">วันขายดี ${labels[best] || '-'} · ${env.money(Math.max(...vals))}</span>
  </div>

  <div class="grid kpis" style="grid-template-columns:repeat(4,1fr);margin-bottom:1rem">
    ${kpiRich({ label: 'ยอดขายรวม', value: env.money(sales), icon: icon('chart'), tone: 'accent', sub: range + ' วัน · เฉลี่ย ' + env.money(sales / range) + '/วัน' })}
    ${kpiRich({ label: 'จำนวนบิล', value: String(rs.length), icon: icon('receipt'), sub: (rs.length / range).toFixed(1) + ' บิล/วัน' })}
    ${kpiRich({ label: 'บิลเฉลี่ย', value: env.money(rs.length ? sales / rs.length : 0), icon: icon('card'), sub: 'ต่อใบ' })}
    ${kpiRich({ label: 'กำไรขั้นต้น', value: Math.round(sales ? profit / sales * 100 : 0) + '%', icon: icon('box'), sub: env.money(profit) })}
  </div>

  <section class="card" style="margin-bottom:1rem">
    <div class="card__h"><h3>ยอดขายตามวัน</h3><span class="spacer"></span>
      <span class="micro muted">ชี้ที่จุดเพื่อดูยอดของวันนั้น</span></div>
    <div class="card__b">${area(vals, labels, v => env.money(v))}</div>
  </section>

  <div class="grid" style="grid-template-columns:1.25fr 1fr;align-items:start">
    <section class="card">
      <div class="card__h"><h3>สินค้าขายดี 5 อันดับ</h3><span class="spacer"></span>
        <span class="micro muted">ตามยอดขาย</span></div>
      <div class="card__b stack--sm">
        ${top.length ? top.map(([name, t], i) => `
          <div>
            <div class="row" style="justify-content:space-between;font-size:.87rem">
              <span><span class="rank">${i + 1}</span> <b class="strong">${env.esc(name)}</b> <span class="muted micro">× ${t.qty}</span></span>
              <b class="num">${env.money(t.sum)}</b>
            </div>
            <span class="meter meter--soft" style="margin-top:.3rem"><i style="width:${Math.round(t.sum / maxTop * 100)}%"></i></span>
          </div>`).join('') : '<div class="empty"><span>ยังไม่มีข้อมูลในช่วงนี้</span></div>'}
      </div>
    </section>

    <section class="card">
      <div class="card__h"><h3>ช่องทางชำระเงิน</h3></div>
      <div class="card__b">
        <div style="display:flex;gap:1rem;align-items:center;flex-wrap:wrap">
          ${donut(payParts)}
          <div style="flex:1;min-width:140px;display:grid;gap:.45rem">
            ${payParts.map(p => `
              <div class="row" style="justify-content:space-between;font-size:.85rem">
                <span><span class="dot" style="background:${p.color}"></span>${env.esc(p.name)}</span>
                <span><b class="num">${env.money(p.value)}</b> <span class="muted micro">${Math.round(p.value / payTotal * 100)}%</span></span>
              </div>`).join('')}
          </div>
        </div>
      </div>
    </section>
  </div>`;
}

export function mount(root, env) {
  const s = env.state;
  root.querySelector('#rangeTabs').addEventListener('click', e => {
    const b = e.target.closest('[data-r]'); if (!b) return;
    range = Number(b.dataset.r); env.refresh();
  });

  root.querySelector('#csvBtn').addEventListener('click', () => {
    const from = new Date(Date.now() - (range - 1) * 86400000).toDateString();
    const rs = s.receipts.filter(r => new Date(r.at) >= new Date(from));
    const head = ['เลขที่', 'วันที่', 'ลูกค้า', 'ชำระโดย', 'ยอดรวม', 'ส่วนลด', 'ก่อนVAT', 'VAT', 'ยอดสุทธิ'];
    const rows = rs.map(r => [r.no, new Date(r.at).toLocaleDateString('th-TH'), r.customer, r.pay, r.subtotal, r.discount, r.base, r.vat, r.total]);
    const csv = '\uFEFF' + [head, ...rows].map(a => a.map(v => '"' + String(v).replace(/"/g, '""') + '"').join(',')).join('\r\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'ยอดขาย-' + range + 'วัน.csv';
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
    env.toast('ส่งออก ' + rs.length + ' บิลเป็น CSV แล้ว');
  });
}
