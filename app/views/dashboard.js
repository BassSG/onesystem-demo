/* views/dashboard.js — ภาพรวมร้าน */
import { icon } from '../icons.js';
import { pageHead, bars, tableWrap, receiptHTML, kpiRich, meter, payBadge } from '../ui.js';

export const meta = {
  id: 'dashboard', title: 'ภาพรวมร้าน',
  sub: 'ยอดขายวันนี้ กำไร และสิ่งที่ต้องทำต่อ',
  group: 'ภาพรวม', icon: 'home'
};

const sameDay = (a, b) => new Date(a).toDateString() === new Date(b).toDateString();
const sum = (arr, f) => arr.reduce((a, x) => a + f(x), 0);
const pctDelta = (now, prev) => (prev > 0 ? ((now - prev) / prev) * 100 : null);

export function render(env) {
  const s = env.state, st = s.settings, today = new Date();
  const yest = new Date(today.getTime() - 86400000);

  const todayR = s.receipts.filter(r => sameDay(r.at, today));
  const yestR = s.receipts.filter(r => sameDay(r.at, yest));

  const salesT = sum(todayR, r => r.total);
  const salesY = sum(yestR, r => r.total);
  const profitT = sum(todayR, r => sum(r.lines, l => (l.price - l.cost) * l.qty));
  const marginT = salesT ? Math.round(profitT / salesT * 100) : 0;
  const avgBill = todayR.length ? salesT / todayR.length : 0;
  const low = s.products.filter(p => p.stock <= p.min);

  /* 14 วัน สำหรับสปาร์กไลน์ */
  const dayVals = n => Array.from({ length: n }, (_, i) => {
    const d = new Date(); d.setDate(d.getDate() - (n - 1 - i));
    return s.receipts.filter(r => sameDay(r.at, d)).reduce((a, r) => a + r.total, 0);
  });
  const spark14 = dayVals(14);

  const days = Array.from({ length: 7 }, (_, i) => { const d = new Date(); d.setDate(d.getDate() - (6 - i)); return d; });
  const week = days.map(d => s.receipts.filter(r => sameDay(r.at, d)).reduce((a, r) => a + r.total, 0));
  const labels = days.map(d => d.toLocaleDateString('th-TH', { day: 'numeric', month: 'short' }));
  const weekTotal = sum(week, v => v);

  /* สินค้าขายดีวันนี้ */
  const tally = new Map();
  todayR.forEach(r => r.lines.forEach(l => tally.set(l.name, (tally.get(l.name) || 0) + l.qty)));
  const top = [...tally.entries()].sort((a, b) => b[1] - a[1]).slice(0, 4);
  const maxTop = Math.max(1, ...top.map(t => t[1]));

  const pendingBook = s.bookings.filter(b => b.status === 'booked').length;
  const confirmed = s.bookings.filter(b => b.status === 'confirmed').length;
  const openJobs = s.jobs.filter(j => j.status === 'new' || j.status === 'doing').length;
  const todo = [
    { n: pendingBook, t: 'คิวรอยืนยัน', d: 'โทรหรือส่ง LINE หาลูกค้า', go: 'queue', icon: 'calendar' },
    { n: confirmed, t: 'คิวรอเข้า', d: 'ลูกค้ายืนยันแล้ว รอถึงเวลา', go: 'queue', icon: 'clock' },
    { n: openJobs, t: 'งานยังไม่ปิด', d: 'เลื่อนสถานะในบอร์ดงาน', go: 'jobs', icon: 'kanban' },
    { n: low.length, t: 'ของใกล้หมด', d: low.slice(0, 2).map(p => p.name).join(' · ') || 'รับเข้าเพิ่ม', go: 'stock', icon: 'box' }
  ].filter(x => x.n > 0);

  const recent = s.receipts.slice(0, 6);

  return pageHead(
    'ภาพรวมร้าน',
    today.toLocaleDateString('th-TH', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }) +
      ' · ' + env.esc(st.shop) + ' · ' + env.esc(st.branch),
    `<button class="btn" data-go="reports">${icon('chart')} ดูรายงาน</button>
     <button class="btn btn--pri" data-go="pos">${icon('cart')} เปิดหน้าร้าน</button>`
  ) + `
  <div class="grid kpis" style="grid-template-columns:repeat(4,1fr);margin-bottom:1rem">
    ${kpiRich({
      label: 'ยอดขายวันนี้', value: env.money(salesT), icon: icon('cart'), tone: 'accent',
      sub: 'จาก ' + todayR.length + ' บิล', deltaPct: pctDelta(salesT, salesY), sparkValues: spark14
    })}
    ${kpiRich({
      label: 'กำไรขั้นต้น', value: env.money(profitT), icon: icon('chart'),
      sub: 'margin ' + marginT + '%', deltaPct: pctDelta(profitT, sum(yestR, r => sum(r.lines, l => (l.price - l.cost) * l.qty))),
      sparkValues: dayVals(14).map((_, i) => {
        const d = new Date(); d.setDate(d.getDate() - (13 - i));
        return s.receipts.filter(r => sameDay(r.at, d)).reduce((a, r) => a + sum(r.lines, l => (l.price - l.cost) * l.qty), 0);
      })
    })}
    ${kpiRich({
      label: 'บิลเฉลี่ย', value: env.money(avgBill), icon: icon('receipt'),
      sub: todayR.length + ' บิลวันนี้ · ' + (yestR.length ? 'เมื่อวาน ' + env.money(sum(yestR, r => r.total) / yestR.length) : 'ยังไม่มีข้อมูลเมื่อวาน'),
      deltaPct: pctDelta(avgBill, yestR.length ? sum(yestR, r => r.total) / yestR.length : 0)
    })}
    ${kpiRich({
      label: 'ของใกล้หมด', value: String(low.length), icon: icon('alert'),
      sub: low.length ? 'รายการ · ' + low.slice(0, 2).map(p => p.name).join(', ') : 'สต็อกยังพอ'
    })}
  </div>

  <div class="grid" style="grid-template-columns:1.62fr 1fr;align-items:start;margin-bottom:1rem">
    <section class="card">
      <div class="card__h">
        <div>
          <h3>ยอดขาย 7 วัน</h3>
          <span class="micro muted">รวม ${env.money(weekTotal)} · เฉลี่ย ${env.money(weekTotal / 7)} / วัน</span>
        </div>
        <span class="spacer"></span>
        <span class="badge badge--accent">${icon('chart')} วันนี้ ${env.money(salesT)}</span>
      </div>
      <div class="card__b">${bars(week, labels, { h: 186, values: true, fmt: v => env.money(v), aria: 'ยอดขาย 7 วัน' })}</div>
    </section>

    <section class="card">
      <div class="card__h"><h3>ต้องทำวันนี้</h3><span class="spacer"></span>
        <span class="badge ${todo.length ? 'badge--warn' : 'badge--ok'}">${todo.length ? todo.length + ' เรื่อง' : 'เรียบร้อย'}</span></div>
      <div class="card__b stack--sm">
        ${todo.length ? todo.map(x => `
          <button class="todo" data-go="${x.go}">
            <span class="todo__i">${icon(x.icon)}</span>
            <span style="min-width:0"><b>${env.esc(x.t)} <span class="todo__n">${x.n}</span></b><small>${env.esc(x.d)}</small></span>
            ${icon('arrowRight')}
          </button>`).join('')
      : `<div class="empty"><b>ไม่มีงานค้าง</b><span>ทุกอย่างเรียบร้อยสำหรับวันนี้</span></div>`}
      </div>
    </section>
  </div>

  <div class="grid" style="grid-template-columns:1fr 1.62fr;align-items:start">
    <section class="card">
      <div class="card__h"><h3>ขายดีวันนี้</h3></div>
      <div class="card__b stack--sm">
        ${top.length ? top.map(([name, qty]) => `
          <div>
            <div class="row" style="justify-content:space-between;font-size:.85rem">
              <span class="strong">${env.esc(name)}</span>
              <span class="muted num">${qty} ชิ้น</span>
            </div>
            <span class="meter meter--soft" style="margin-top:.3rem"><i style="width:${Math.round(qty / maxTop * 100)}%"></i></span>
          </div>`).join('') : '<div class="empty"><span>วันนี้ยังไม่มีการขาย</span></div>'}
      </div>
    </section>

    <section class="card">
      <div class="card__h"><h3>บิลล่าสุด</h3><span class="spacer"></span>
        <button class="btn btn--sm btn--ghost" data-go="documents">ดูเอกสารทั้งหมด ${icon('arrowRight')}</button></div>
      <div>
        ${recent.map(r => `
          <div class="billrow">
            <span class="billrow__who">
              <span class="avatar" style="width:28px;height:28px;font-size:.72rem">${r.customer === 'ลูกค้าทั่วไป' ? icon('user') : env.esc(String(r.customer).slice(0, 1))}</span>
              <span><b class="billrow__no">${env.esc(r.no)}</b><br><span class="micro muted">${env.esc(r.customer)}</span></span>
            </span>
            <span class="billrow__time muted micro">${new Date(r.at).toLocaleTimeString('th-TH', { hour: '2-digit', minute: '2-digit' })}</span>
            <span class="billrow__pay">${payBadge(r.pay)}</span>
            <span class="num strong">${env.money(r.total)}</span>
            <button class="btn btn--sm btn--ghost" data-receipt="${env.esc(r.no)}" aria-label="เปิดบิล ${env.esc(r.no)}">${icon('arrowRight')}</button>
          </div>`).join('')}
      </div>
    </section>
  </div>`;
}

export function mount(root, env) {
  root.addEventListener('click', e => {
    const b = e.target.closest('[data-receipt]');
    if (!b) return;
    const r = env.state.receipts.find(x => x.no === b.dataset.receipt);
    if (!r) return;
    env.modal({
      title: 'ใบเสร็จ ' + r.no,
      body: receiptHTML(r, env.state.settings, env),
      footer: `<button class="btn btn--pri" data-print>${icon('print')} พิมพ์ / บันทึก PDF</button>
               <button class="btn" data-close>ปิด</button>`
    });
    document.querySelector('[data-print]').onclick = () => window.print();
  });
}
