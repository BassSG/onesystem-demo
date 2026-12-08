/* views/reports.js — ยอดขาย & รายงาน */
import { icon } from '../icons.js';
import { pageHead, kpi, bars } from '../ui.js';

export const meta = {
  id: 'reports', title: 'ยอดขาย & รายงาน',
  sub: 'เปลี่ยนช่วงเวลา ดูสินค้าขายดี และส่งออกเป็น CSV',
  group: 'วิเคราะห์', icon: 'chart'
};

let range = 7;

export function render(env) {
  const s = env.state;
  const now = new Date();
  const from = new Date(now.getTime() - (range - 1) * 86400000);
  const rs = s.receipts.filter(r => new Date(r.at) >= new Date(from.toDateString()));

  const days = Array.from({ length: range }, (_, i) => {
    const d = new Date(from.getTime() + i * 86400000); return d;
  });
  const vals = days.map(d => s.receipts.filter(r => new Date(r.at).toDateString() === d.toDateString()).reduce((a, r) => a + r.total, 0));
  const labels = days.map(d => d.toLocaleDateString('th-TH', { day: 'numeric', month: 'short' }));

  const sales = rs.reduce((a, r) => a + r.total, 0);
  const profit = rs.reduce((a, r) => a + r.lines.reduce((x, l) => x + (l.price - l.cost) * l.qty, 0), 0);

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
  </div>

  <div class="grid kpis" style="grid-template-columns:repeat(4,1fr);margin-bottom:1rem">
    ${kpi('ยอดขายรวม', env.money(sales), range + ' วัน', 'accent')}
    ${kpi('จำนวนบิล', String(rs.length), 'เฉลี่ย ' + (rs.length / range).toFixed(1) + ' บิล/วัน')}
    ${kpi('บิลเฉลี่ย', env.money(rs.length ? sales / rs.length : 0), 'ต่อใบ')}
    ${kpi('กำไรขั้นต้น', Math.round(sales ? profit / sales * 100 : 0) + '%', 'ของยอดขาย')}
  </div>

  <section class="card" style="margin-bottom:1rem">
    <div class="card__h"><h3>ยอดขายรายวัน</h3></div>
    <div class="card__b">${bars(vals, labels, { h: 190, top: 'สูงสุด ' + env.money(Math.max(...vals)), aria: 'ยอดขายรายวัน' })}</div>
  </section>

  <div class="grid" style="grid-template-columns:1fr 1fr">
    <section class="card">
      <div class="card__h"><h3>สินค้าขายดี 5 อันดับ</h3></div>
      <div class="card__b stack--sm">
        ${top.length ? top.map(([name, t], i) => `
          <div>
            <div class="row" style="justify-content:space-between;font-size:.86rem">
              <span><b class="strong">${i + 1}. ${env.esc(name)}</b> <span class="muted small">× ${t.qty}</span></span>
              <b class="num">${env.money(t.sum)}</b>
            </div>
            <div class="bar" style="margin-top:.25rem"><i style="width:${Math.round(t.sum / maxTop * 100)}%"></i></div>
          </div>`).join('') : '<div class="empty"><span>ยังไม่มีข้อมูลในช่วงนี้</span></div>'}
      </div>
    </section>

    <section class="card">
      <div class="card__h"><h3>ช่องทางชำระเงิน</h3></div>
      <div class="card__b stack--sm">
        ${[...pays.entries()].sort((a, b) => b[1] - a[1]).map(([name, sum]) => `
          <div class="row" style="justify-content:space-between;font-size:.86rem">
            <span>${env.esc(name)}</span>
            <span><b class="num">${env.money(sum)}</b> <span class="muted small">${Math.round(sum / payTotal * 100)}%</span></span>
          </div>
          <div class="bar"><i style="width:${Math.round(sum / payTotal * 100)}%"></i></div>`).join('')}
      </div>
    </section>
  </div>`;
}

export function mount(root, env) {
  const s = env.state;
  root.querySelector('#rangeTabs').addEventListener('click', e => {
    const b = e.target.closest('[data-r]'); if (!b) return;
    range = Number(b.dataset.r);
    env.refresh();
  });

  root.querySelector('#csvBtn').addEventListener('click', () => {
    const now = new Date();
    const from = new Date(now.getTime() - (range - 1) * 86400000);
    const rs = s.receipts.filter(r => new Date(r.at) >= new Date(from.toDateString()));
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
