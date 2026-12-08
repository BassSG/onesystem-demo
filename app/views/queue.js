/* views/queue.js — คิว / นัดหมาย */
import { icon } from '../icons.js';
import { pageHead, kpi, statusBadge } from '../ui.js';

export const meta = {
  id: 'queue', title: 'คิว / นัดหมาย',
  sub: 'ตารางคิวรายวัน · กดช่องว่างเพื่อจอง',
  group: 'งานประจำวัน', icon: 'calendar'
};

const TONE = { booked: ['รอยืนยัน', 'warn'], confirmed: ['ยืนยันแล้ว', 'info'], done: ['เสร็จแล้ว', 'ok'], cancel: ['ยกเลิก', 'bad'] };
const SLOTS = ['09:00', '09:30', '10:00', '10:30', '11:00', '11:30', '13:00', '13:30', '14:00', '15:00', '15:30', '16:00', '17:00', '17:30'];

export function render(env) {
  const s = env.state;
  const list = [...s.bookings].sort((a, b) => a.time.localeCompare(b.time));
  const used = new Set(list.map(b => b.time).filter((_, i) => list[i].status !== 'cancel'));
  const free = SLOTS.filter(t => !used.has(t));
  const count = k => list.filter(b => b.status === k).length;

  return pageHead(
    'คิว / นัดหมาย',
    new Date().toLocaleDateString('th-TH', { weekday: 'long', day: 'numeric', month: 'long' }) + ' · ' + list.length + ' คิว',
    `<button class="btn btn--pri" data-new>${icon('plus')} จองคิวใหม่</button>`
  ) + `
  <div class="grid kpis" style="grid-template-columns:repeat(4,1fr);margin-bottom:1rem">
    ${kpi('คิววันนี้', String(list.length), 'ทั้งหมดในตาราง', 'accent')}
    ${kpi('รอยืนยัน', String(count('booked')), 'ควรโทรหรือส่ง LINE ยืนยัน')}
    ${kpi('ยืนยันแล้ว', String(count('confirmed')), 'รอลูกค้ามาถึง')}
    ${kpi('เสร็จแล้ว', String(count('done')), 'ปิดคิวเรียบร้อย')}
  </div>

  <div class="grid" style="grid-template-columns:1.5fr 1fr">
    <section class="card">
      <div class="card__h"><h3>ตารางคิววันนี้</h3><span class="spacer"></span>
        <span class="badge badge--dot badge--accent">${free.length} ช่องว่าง</span></div>
      <div class="card__b stack--sm">
        ${list.map(b => {
          const [label, tone] = TONE[b.status] || ['-', ''];
          return `<div class="qrow">
            <span class="qrow__t">${b.time}</span>
            <span><b class="strong">${env.esc(b.customer)}</b><br>
              <small>${env.esc(b.service)} · ${env.esc(b.staff)}</small></span>
            ${statusBadge(label, tone)}
            <span class="row" style="gap:.25rem">
              ${b.status === 'booked' ? `<button class="btn btn--sm" data-set="${b.id}" data-to="confirmed">ยืนยัน</button>` : ''}
              ${b.status === 'confirmed' ? `<button class="btn btn--sm btn--pri" data-set="${b.id}" data-to="done">เสร็จสิ้น</button>` : ''}
              ${b.status !== 'done' && b.status !== 'cancel' ? `<button class="btn btn--sm btn--ghost" data-set="${b.id}" data-to="cancel" aria-label="ยกเลิก">${icon('x')}</button>` : ''}
            </span>
          </div>`;
        }).join('')}
      </div>
    </section>

    <section class="card">
      <div class="card__h"><h3>ช่องว่างที่จองได้</h3></div>
      <div class="card__b">
        <div class="picks">
          ${free.map(t => `<button class="chip" data-new data-time="${t}" style="justify-content:center">${t}</button>`).join('') || '<div class="empty"><b>เต็มวันแล้ว</b><span>ไม่มีช่องว่างเหลือ</span></div>'}
        </div>
        <p class="hint" style="margin-top:.7rem">กดเวลาที่ต้องการเพื่อเปิดฟอร์มจอง พร้อมเลือกบริการและช่าง</p>
      </div>
    </section>
  </div>`;
}

export function mount(root, env) {
  const s = env.state;

  const openForm = time => {
    const opts = s.products.map(p => `<option value="${env.esc(p.name)}">${env.esc(p.name)} · ${env.money(p.price)}</option>`).join('');
    const staff = s.staff.map(x => `<option>${env.esc(x.name)}</option>`).join('');
    env.modal({
      title: 'จองคิวใหม่',
      body: `<div class="stack">
        <label class="field"><span>ชื่อลูกค้า</span><input class="input" id="bkName" placeholder="เช่น คุณสมชาย"></label>
        <label class="field"><span>บริการ</span><select class="select" id="bkSvc">${opts}</select></label>
        <div class="formgrid">
          <label class="field"><span>ช่าง / ผู้ให้บริการ</span><select class="select" id="bkStaff">${staff}</select></label>
          <label class="field"><span>เวลา</span><select class="select" id="bkTime">${SLOTS.map(t => `<option ${t === time ? 'selected' : ''}>${t}</option>`).join('')}</select></label>
        </div>
      </div>`,
      footer: `<button class="btn btn--pri" id="bkSave">บันทึกคิว</button><button class="btn" data-close>ยกเลิก</button>`
    });
    document.querySelector('#bkSave').onclick = () => {
      const name = document.querySelector('#bkName').value.trim() || 'ลูกค้าใหม่';
      s.bookings.push({
        id: 'B' + (Math.max(100, ...s.bookings.map(b => +String(b.id).slice(1))) + 1),
        date: new Date().toISOString().slice(0, 10),
        time: document.querySelector('#bkTime').value,
        customer: name,
        service: document.querySelector('#bkSvc').value,
        staff: document.querySelector('#bkStaff').value,
        status: 'confirmed'
      });
      env.save(); env.closeModal(); env.refresh();
      env.toast('จองคิวให้ ' + name + ' แล้ว');
    };
  };

  root.addEventListener('click', e => {
    if (e.target.closest('[data-new]')) {
      openForm(e.target.closest('[data-time]')?.dataset.time || '09:00');
      return;
    }
    const set = e.target.closest('[data-set]');
    if (set) {
      const b = s.bookings.find(x => x.id === set.dataset.set);
      if (!b) return;
      b.status = set.dataset.to;
      env.save(); env.refresh();
      env.toast(set.dataset.to === 'cancel' ? 'ยกเลิกคิวแล้ว' : 'อัปเดตสถานะคิวแล้ว');
    }
  });
}
