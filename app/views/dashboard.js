/* views/dashboard.js — ภาพรวมร้าน */
import { icon } from '../icons.js';
import { pageHead, kpi, bars, statusBadge, tableWrap, receiptHTML } from '../ui.js';

export const meta = {
  id: 'dashboard', title: 'ภาพรวมร้าน',
  sub: 'ยอดขายวันนี้ กำไร และสิ่งที่ต้องทำต่อ',
  group: 'ภาพรวม', icon: 'home'
};

const sameDay = (a, b) => new Date(a).toDateString() === new Date(b).toDateString();

export function render(env) {
  const s = env.state, st = s.settings, today = new Date();
  const todays = s.receipts.filter(r => sameDay(r.at, today));
  const sales = todays.reduce((a, r) => a + r.total, 0);
  const profit = todays.reduce((a, r) => a + r.lines.reduce((x, l) => x + (l.price - l.cost) * l.qty, 0), 0);
  const low = s.products.filter(p => p.stock <= p.min);

  const days = Array.from({ length: 7 }, (_, i) => { const d = new Date(); d.setDate(d.getDate() - (6 - i)); return d; });
  const vals = days.map(d => s.receipts.filter(r => sameDay(r.at, d)).reduce((a, r) => a + r.total, 0));
  const labels = days.map(d => d.toLocaleDateString('th-TH', { day: 'numeric', month: 'short' }));
  const weekTotal = vals.reduce((a, b) => a + b, 0);

  const pendingBook = s.bookings.filter(b => b.status !== 'done' && b.status !== 'cancel');
  const openJobs = s.jobs.filter(j => j.status === 'new' || j.status === 'doing');
  const recent = s.receipts.slice(0, 5);

  const todo = [
    { t: 'คิวรอยืนยัน ' + pendingBook.length + ' ราย', d: 'กดยืนยันในหน้าคิวเพื่อแจ้งลูกค้า', go: 'queue', icon: 'calendar' },
    { t: 'งานค้าง ' + openJobs.length + ' งาน', d: 'เลื่อนสถานะในบอร์ดงาน', go: 'jobs', icon: 'kanban' },
    { t: 'ของใกล้หมด ' + low.length + ' รายการ', d: 'รับเข้าเพิ่มในหน้าสต็อก', go: 'stock', icon: 'box' }
  ].filter(x => !x.t.includes(' 0 '));

  return pageHead(
    'ภาพรวมร้าน',
    today.toLocaleDateString('th-TH', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }) + ' · ' + env.esc(st.shop),
    `<button class="btn btn--pri" data-go="pos">${icon('cart')} เปิดหน้าร้าน</button>
     <button class="btn" data-go="reports">${icon('chart')} ดูรายงาน</button>`
  ) + `
  <div class="grid kpis" style="grid-template-columns:repeat(4,1fr)">
    ${kpi('ยอดขายวันนี้', env.money(sales), todays.length + ' บิล', 'accent')}
    ${kpi('กำไรขั้นต้น', env.money(profit), 'จากราคาขาย − ต้นทุน')}
    ${kpi('ยอด 7 วัน', env.money(weekTotal), 'เฉลี่ย ' + env.money(weekTotal / 7) + ' / วัน')}
    ${kpi('ของใกล้หมด', String(low.length) + ' รายการ', low.slice(0, 2).map(p => p.name).join(', ') || 'ไม่มี')}
  </div>

  <div class="grid" style="grid-template-columns:1.6fr 1fr;margin-top:1rem">
    <section class="card">
      <div class="card__h"><h3>ยอดขาย 7 วัน</h3><span class="spacer"></span>
        <span class="badge badge--accent">${env.money(vals[6] || 0)} วันนี้</span></div>
      <div class="card__b">${bars(vals, labels, { h: 170, top: 'สูงสุด ' + env.money(Math.max(...vals)) , aria: 'ยอดขาย 7 วัน' })}</div>
    </section>

    <section class="card">
      <div class="card__h"><h3>ต้องทำวันนี้</h3></div>
      <div class="card__b stack--sm">
        ${todo.length ? todo.map(x => `
          <button class="todo" data-go="${x.go}">
            <span class="todo__i">${icon(x.icon)}</span>
            <span><b>${env.esc(x.t)}</b><small>${env.esc(x.d)}</small></span>
            ${icon('arrowRight')}
          </button>`).join('') : '<div class="empty"><b>ไม่มีงานค้าง</b><span>ทุกอย่างเรียบร้อยดี</span></div>'}
      </div>
    </section>
  </div>

  <section class="card" style="margin-top:1rem">
    <div class="card__h"><h3>บิลล่าสุด</h3><span class="spacer"></span>
      <button class="btn btn--sm btn--ghost" data-go="documents">ดูทั้งหมด</button></div>
    ${tableWrap(`
      <thead><tr><th>เลขที่</th><th>เวลา</th><th>ลูกค้า</th><th>ชำระโดย</th><th class="num">ยอดสุทธิ</th><th></th></tr></thead>
      <tbody>${recent.map(r => `
        <tr>
          <td class="num strong">${env.esc(r.no)}</td>
          <td class="muted small">${new Date(r.at).toLocaleTimeString('th-TH', { hour: '2-digit', minute: '2-digit' })}</td>
          <td>${env.esc(r.customer)}</td>
          <td class="muted small">${env.esc(r.pay)}</td>
          <td class="num strong">${env.money(r.total)}</td>
          <td class="right"><button class="btn btn--sm btn--ghost" data-receipt="${env.esc(r.no)}">เปิดบิล</button></td>
        </tr>`).join('')}</tbody>`)}
  </section>`;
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
