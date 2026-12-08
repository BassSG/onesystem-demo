/* views/queue.js — คิว / นัดหมาย (มุมมองตารางเวลารายช่าง) */
import { icon } from '../icons.js';
import { pageHead, kpiRich } from '../ui.js';

export const meta = {
  id: 'queue', title: 'คิว / นัดหมาย',
  sub: 'ตารางคิวรายวัน · กดช่องว่างเพื่อจอง',
  group: 'งานประจำวัน', icon: 'calendar'
};

const TONE = { booked: ['รอยืนยัน', 'warn'], confirmed: ['ยืนยันแล้ว', 'info'], done: ['เสร็จแล้ว', 'ok'], cancel: ['ยกเลิก', 'bad'] };
const OPEN = 9, CLOSE = 18;                 /* 09:00 - 18:00 */
const SLOTS = [];
for (let h = OPEN; h < CLOSE; h++) { SLOTS.push(String(h).padStart(2, '0') + ':00'); SLOTS.push(String(h).padStart(2, '0') + ':30'); }

export function render(env) {
  const s = env.state;
  const list = s.bookings.filter(b => b.status !== 'cancel');
  const staff = s.staff;
  const at = (name, time) => list.find(b => b.staff === name && b.time === time);
  const count = k => list.filter(b => b.status === k).length;
  const today = new Date();
  const nowMin = today.getHours() * 60 + today.getMinutes();
  const isNowRow = t => { const [h, m] = t.split(':').map(Number); const v = h * 60 + m; return nowMin >= v && nowMin < v + 30; };

  const next = [...list].sort((a, b) => a.time.localeCompare(b.time)).filter(b => b.status !== 'done').slice(0, 4);
  const load = staff.map(p => ({ name: p.name, role: p.role, n: list.filter(b => b.staff === p.name).length }));
  const maxLoad = Math.max(1, ...load.map(l => l.n));

  return pageHead(
    'คิว / นัดหมาย',
    today.toLocaleDateString('th-TH', { weekday: 'long', day: 'numeric', month: 'long' }) + ' · ' + list.length + ' คิว · ' + staff.length + ' ช่าง',
    `<button class="btn btn--pri" data-new>${icon('plus')} จองคิวใหม่</button>`
  ) + `
  <div class="grid kpis" style="grid-template-columns:repeat(4,1fr);margin-bottom:1rem">
    ${kpiRich({ label: 'คิววันนี้', value: String(list.length), icon: icon('calendar'), tone: 'accent', sub: 'ในตารางทั้งหมด' })}
    ${kpiRich({ label: 'รอยืนยัน', value: String(count('booked')), icon: icon('clock'), sub: 'ควรโทรยืนยันก่อนถึงเวลา' })}
    ${kpiRich({ label: 'เสร็จแล้ว', value: String(count('done')), icon: icon('check'), sub: 'ปิดคิวเรียบร้อย' })}
    ${kpiRich({ label: 'ช่องว่าง', value: String(SLOTS.length * staff.length - list.length), icon: icon('plus'), sub: 'เปิดรับจองได้อีก' })}
  </div>

  <div class="qwrap">
    <section class="card qboard">
      <div class="card__h">
        <h3>ตารางเวลาวันนี้</h3>
        <span class="spacer"></span>
        <span class="micro muted">กดช่องว่างเพื่อจอง · กดคิวเพื่อเปลี่ยนสถานะ</span>
      </div>
      <div class="tl" style="grid-template-columns:58px repeat(${staff.length}, minmax(132px, 1fr))">
        <div class="tl__h tl__h--corner">เวลา</div>
        ${staff.map(p => `
          <div class="tl__h">
            <span class="avatar" style="width:26px;height:26px;font-size:.7rem">${env.esc(p.name.slice(0, 1))}</span>
            <span><b>${env.esc(p.name)}</b><small>${env.esc(p.role)}</small></span>
          </div>`).join('')}

        ${SLOTS.map(t => `
          <div class="tl__t ${isNowRow(t) ? 'is-now' : ''}">${t}</div>
          ${staff.map(p => {
            const b = at(p.name, t);
            if (!b) return `<button class="tl__cell" data-new data-time="${t}" data-staff="${env.esc(p.name)}"
              aria-label="จองคิว ${t} กับ ${env.esc(p.name)}"><span>+</span></button>`;
            const [label, tone] = TONE[b.status] || ['—', ''];
            return `<button class="tl__block tl__block--${tone}" data-book="${b.id}"
              aria-label="คิว ${env.esc(b.customer)} ${t} · ${label}" title="${label}">
              <b>${env.esc(b.customer)}</b>
              <small>${env.esc(b.service)}</small>
            </button>`;
          }).join('')}
        `).join('')}
      </div>
    </section>

    <aside class="qside">
      <section class="card">
        <div class="card__h"><h3>คิวถัดไป</h3></div>
        <div class="card__b stack--sm">
          ${next.length ? next.map(b => `
            <div class="qnext">
              <span class="qnext__t">${b.time}</span>
              <span class="qnext__n"><b>${env.esc(b.customer)}</b><small>${env.esc(b.service)} · ${env.esc(b.staff)}</small></span>
              <button class="btn btn--sm ${b.status === 'booked' ? '' : 'btn--pri'}" data-book="${b.id}">
                ${b.status === 'booked' ? 'ยืนยัน' : 'ปิดคิว'}
              </button>
            </div>`).join('') : '<div class="empty"><b>ไม่มีคิวค้าง</b><span>วันนี้ว่างทั้งวัน</span></div>'}
        </div>
      </section>

      <section class="card">
        <div class="card__h"><h3>ภาระงานต่อช่าง</h3></div>
        <div class="card__b stack--sm">
          ${load.map(l => `
            <div>
              <div class="row" style="justify-content:space-between;font-size:.85rem">
                <span><b class="strong">${env.esc(l.name)}</b> <span class="muted micro">${env.esc(l.role)}</span></span>
                <span class="muted num">${l.n} คิว</span>
              </div>
              <span class="meter meter--soft" style="margin-top:.3rem"><i style="width:${Math.round(l.n / maxLoad * 100)}%"></i></span>
            </div>`).join('')}
        </div>
      </section>
    </aside>
  </div>`;
}

export function mount(root, env) {
  const s = env.state;

  const bookForm = (time, staffName) => {
    const opts = s.products.map(p => `<option value="${env.esc(p.name)}">${env.esc(p.name)} · ${env.money(p.price)}</option>`).join('');
    const staffOpts = s.staff.map(x => `<option ${x.name === staffName ? 'selected' : ''}>${env.esc(x.name)}</option>`).join('');
    env.modal({
      title: 'จองคิว ' + time,
      body: `<div class="stack">
        <label class="field"><span>ชื่อลูกค้า</span><input class="input" id="bkName" placeholder="เช่น คุณสมชาย"></label>
        <label class="field"><span>บริการ</span><select class="select" id="bkSvc">${opts}</select></label>
        <div class="formgrid">
          <label class="field"><span>ช่าง / ผู้ให้บริการ</span><select class="select" id="bkStaff">${staffOpts}</select></label>
          <label class="field"><span>เวลา</span><select class="select" id="bkTime">
            ${SLOTS.map(t => `<option ${t === time ? 'selected' : ''}>${t}</option>`).join('')}</select></label>
        </div>
      </div>`,
      footer: `<button class="btn btn--pri" id="bkSave">บันทึกคิว</button><button class="btn" data-close>ยกเลิก</button>`
    });
    document.querySelector('#bkSave').onclick = () => {
      const name = document.querySelector('#bkName').value.trim() || 'ลูกค้าใหม่';
      s.bookings.push({
        id: 'B' + Date.now().toString(36),
        date: new Date().toISOString().slice(0, 10),
        time: document.querySelector('#bkTime').value,
        customer: name,
        service: document.querySelector('#bkSvc').value,
        staff: document.querySelector('#bkStaff').value,
        status: 'confirmed'
      });
      env.save(); env.closeModal(); env.refresh();
      env.toast('จองคิว ' + name + ' เวลา ' + time + ' แล้ว');
    };
  };

  const manage = id => {
    const b = s.bookings.find(x => x.id === id);
    if (!b) return;
    const [label] = TONE[b.status] || ['—'];
    env.modal({
      title: b.customer + ' · ' + b.time,
      body: `<div class="stack--sm">
        <div class="row" style="justify-content:space-between"><span class="muted">บริการ</span><b>${env.esc(b.service)}</b></div>
        <div class="row" style="justify-content:space-between"><span class="muted">ช่าง</span><b>${env.esc(b.staff)}</b></div>
        <div class="row" style="justify-content:space-between"><span class="muted">สถานะ</span><b>${label}</b></div>
      </div>`,
      footer: `
        ${b.status === 'booked' ? '<button class="btn" data-set="confirmed">ยืนยันคิว</button>' : ''}
        ${b.status === 'confirmed' ? '<button class="btn btn--pri" data-set="done">ทำเสร็จแล้ว</button>' : ''}
        ${b.status !== 'cancel' && b.status !== 'done' ? '<button class="btn btn--danger" data-set="cancel">ยกเลิกคิว</button>' : ''}
        <button class="btn btn--ghost" data-close>ปิด</button>`
    });
    root.querySelectorAll('#modal [data-set]').forEach(btn => {
      btn.onclick = () => {
        b.status = btn.dataset.set;
        env.save(); env.closeModal(); env.refresh();
        env.toast('อัปเดตคิวแล้ว');
      };
    });
  };

  root.addEventListener('click', e => {
    const book = e.target.closest('[data-book]');
    if (book) { manage(book.dataset.book); return; }
    const nw = e.target.closest('[data-new]');
    if (nw) { bookForm(nw.dataset.time || '09:00', nw.dataset.staff || s.staff[0].name); }
  });
}
