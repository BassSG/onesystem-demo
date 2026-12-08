/* views/automation.js — แจ้งเตือนอัตโนมัติ */
import { icon } from '../icons.js';
import { pageHead, kpi } from '../ui.js';

export const meta = {
  id: 'automation', title: 'แจ้งเตือนอัตโนมัติ',
  sub: 'เปิด/ปิดกฎ แล้วดูข้อความที่ลูกค้าจะได้รับ',
  group: 'ระบบ', icon: 'bell'
};

const SAMPLE = {
  r0: 'สวัสดีค่ะ คุณ{f} คิว {time} ของคุณกับ {staff} ยืนยันแล้วนะคะ พบกัน {date} ค่ะ',
  r1: 'ขอบคุณที่ใช้บริการ {shop} ค่ะ คุณ{f} ได้รับ {points} คะแนน ยอดรวม {total} บาท',
  r2: 'แจ้งเตือนร้าน: {item} เหลือ {stock} ชิ้น (ต่ำกว่าจุดสั่งซื้อ)',
  r3: 'คุณ{f} ไม่ได้มาใช้บริการ 30 วันแล้ว — รับส่วนลด 10% เมื่อกลับมาค่ะ',
  r4: 'สรุปปิดวัน {shop}: ยอดขาย {total} บาท · {bills} บิล · กำไร {profit} บาท'
};

export function render(env) {
  const s = env.state;
  const on = s.rules.filter(r => r.on).length;

  return pageHead(
    'แจ้งเตือนอัตโนมัติ',
    `${s.rules.length} กฎ · เปิดอยู่ ${on} กฎ — ในเดโมนี้เป็นการจำลอง ยังไม่ได้ส่งจริง`,
    `<button class="btn" data-go="integrations">${icon('plug')} เชื่อม LINE</button>`
  ) + `
  <div class="grid kpis" style="grid-template-columns:repeat(3,1fr);margin-bottom:1rem">
    ${kpi('กฎที่เปิดอยู่', String(on), 'จาก ' + s.rules.length + ' กฎ', 'accent')}
    ${kpi('ช่องทางส่ง', 'LINE OA', 'จำลองในเดโม')}
    ${kpi('ข้อความเดือนนี้', String(on * 24), 'ประมาณการจากกฎที่เปิด')}
  </div>

  <div class="grid" style="grid-template-columns:1.3fr 1fr">
    <section class="stack--sm">
      ${s.rules.map(r => `
        <div class="card"><div class="card__b row" style="gap:.8rem">
          <span class="integ__i">${icon('bell')}</span>
          <span style="flex:1"><b class="strong">${env.esc(r.name)}</b><br><small class="muted">${env.esc(r.desc)}</small></span>
          <button class="sw" data-toggle="${r.id}" aria-pressed="${r.on}" aria-label="เปิดปิด ${env.esc(r.name)}"></button>
        </div></div>`).join('')}
    </section>

    <aside class="card" style="align-self:start">
      <div class="card__h"><h3>ตัวอย่างข้อความ LINE</h3></div>
      <div class="card__b stack--sm">
        ${s.rules.filter(r => r.on).map(r => `
          <div style="background:var(--surface-2);border:1px solid var(--line);border-radius:12px;padding:.7rem .8rem">
            <div class="micro muted" style="margin-bottom:.25rem">${env.esc(r.name)}</div>
            <div style="font-size:.86rem;color:var(--ink2);line-height:1.6">${env.esc(fill(SAMPLE[r.id] || '', env))}</div>
          </div>`).join('') || '<div class="empty"><b>ยังไม่มีกฎที่เปิด</b><span>เปิดสวิตช์ด้านซ้ายเพื่อดูตัวอย่าง</span></div>'}
      </div>
    </aside>
  </div>`;
}

function fill(tpl, env) {
  const s = env.state;
  const today = new Date();
  const bills = s.receipts.filter(r => new Date(r.at).toDateString() === today.toDateString());
  const total = bills.reduce((a, r) => a + r.total, 0);
  const profit = bills.reduce((a, r) => a + r.lines.reduce((x, l) => x + (l.price - l.cost) * l.qty, 0), 0);
  return tpl
    .replace('{f}', s.members[0] ? s.members[0].name : 'ลูกค้า')
    .replace('{time}', s.bookings[0] ? s.bookings[0].time : '10:00')
    .replace('{staff}', s.staff[0] ? s.staff[0].name : 'ช่าง')
    .replace('{date}', today.toLocaleDateString('th-TH', { day: 'numeric', month: 'short' }))
    .replace('{shop}', s.settings.shop)
    .replace('{points}', '12')
    .replace('{total}', String(total))
    .replace('{bills}', String(bills.length))
    .replace('{profit}', String(profit))
    .replace('{item}', s.products[0] ? s.products[0].name : 'สินค้า')
    .replace('{stock}', String(s.products[0] ? s.products[0].stock : 0));
}

export function mount(root, env) {
  root.addEventListener('click', e => {
    const b = e.target.closest('[data-toggle]');
    if (!b) return;
    const r = env.state.rules.find(x => x.id === b.dataset.toggle);
    if (!r) return;
    r.on = !r.on;
    env.save(); env.refresh();
    env.toast((r.on ? 'เปิด' : 'ปิด') + 'กฎ: ' + r.name);
  });
}
