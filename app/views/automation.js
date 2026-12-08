/* views/automation.js — แจ้งเตือนอัตโนมัติ */
import { icon } from '../icons.js';
import { pageHead, kpiRich } from '../ui.js';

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
  const on = s.rules.filter(r => r.on);

  return pageHead(
    'แจ้งเตือนอัตโนมัติ',
    `${s.rules.length} กฎ · เปิดอยู่ ${on.length} กฎ — ในเดโมนี้เป็นการจำลอง ยังไม่ได้ส่งจริง`,
    `<button class="btn" data-go="integrations">${icon('plug')} เชื่อม LINE</button>`
  ) + `
  <div class="grid kpis" style="grid-template-columns:repeat(3,1fr);margin-bottom:1rem">
    ${kpiRich({ label: 'กฎที่เปิดอยู่', value: String(on.length), icon: icon('bell'), tone: 'accent', sub: 'จากทั้งหมด ' + s.rules.length + ' กฎ' })}
    ${kpiRich({ label: 'ช่องทางส่ง', value: 'LINE OA', icon: icon('send'), sub: 'จำลองในเดโมนี้' })}
    ${kpiRich({ label: 'ข้อความโดยประมาณ', value: String(on.length * 24), icon: icon('chart'), sub: 'ต่อเดือน จากกฎที่เปิด' })}
  </div>

  <div class="autowrap">
    <section class="stack--sm">
      ${s.rules.map(r => `
        <div class="rulecard ${r.on ? 'is-on' : ''}">
          <span class="rulecard__i">${icon(r.id === 'r2' || r.id === 'r4' ? 'chart' : r.id === 'r0' ? 'calendar' : r.id === 'r1' ? 'check' : 'bell')}</span>
          <span class="rulecard__t">
            <b>${env.esc(r.name)}</b>
            <small>${env.esc(r.desc)}</small>
          </span>
          <span class="badge ${r.on ? 'badge--ok' : ''}">${r.on ? 'กำลังทำงาน' : 'ปิดอยู่'}</span>
          <button class="sw" data-toggle="${r.id}" aria-pressed="${r.on}" aria-label="เปิดปิด ${env.esc(r.name)}"></button>
        </div>`).join('')}
    </section>

    <aside class="phone">
      <div class="phone__bar">
        <span class="phone__ava">${icon('store')}</span>
        <span><b>${env.esc(s.settings.shop)}</b><small>LINE OA · ตัวอย่างข้อความ</small></span>
      </div>
      <div class="phone__body">
        ${on.length ? on.map((r, i) => `
          <div class="bubble">
            <span class="bubble__t">${env.esc(r.name)}</span>
            ${env.esc(fill(SAMPLE[r.id] || '', env))}
            <span class="bubble__time">${String(9 + i).padStart(2, '0')}:00</span>
          </div>`).join('')
        : `<div class="empty" style="padding:2rem 1rem"><b>ยังไม่มีกฎที่เปิด</b><span>เปิดสวิตช์ด้านซ้ายเพื่อดูข้อความ</span></div>`}
      </div>
      <div class="phone__foot">ข้อความตัวอย่าง — เดโมไม่ได้ส่งออกจริง</div>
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
    .replace('{total}', total.toLocaleString('th-TH'))
    .replace('{bills}', String(bills.length))
    .replace('{profit}', profit.toLocaleString('th-TH'))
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
