/* views/members.js — ลูกค้า / สมาชิก */
import { icon } from '../icons.js';
import { pageHead, kpiRich, meter } from '../ui.js';

export const meta = {
  id: 'members', title: 'ลูกค้า / สมาชิก',
  sub: 'ประวัติการใช้จ่าย คะแนน และระดับสมาชิก',
  group: 'งานประจำวัน', icon: 'users'
};

const TIER = {
  gold: ['Gold', 'warn', '#B45309'],
  silver: ['Silver', 'info', '#1D4ED8'],
  member: ['Member', '', '#5F6C86']
};
const short = n => String(n || '').replace(/^คุณ/, '');

export function render(env) {
  const s = env.state;
  const list = [...s.members].sort((a, b) => b.spent - a.spent);
  const total = list.reduce((a, m) => a + m.spent, 0);
  const avg = list.length ? total / list.length : 0;
  const gold = list.filter(m => m.tier === 'gold').length;
  const maxSpent = Math.max(1, ...list.map(m => m.spent));

  return pageHead(
    'ลูกค้า / สมาชิก',
    `${list.length} คนในระบบ · ยอดใช้จ่ายสะสมรวม ${env.money(total)}`,
    `<button class="btn" data-go="pos">${icon('cart')} เปิดหน้าร้าน</button>
     <button class="btn btn--pri" data-add>${icon('plus')} เพิ่มลูกค้า</button>`
  ) + `
  <div class="grid kpis" style="grid-template-columns:repeat(4,1fr);margin-bottom:1rem">
    ${kpiRich({ label: 'สมาชิกทั้งหมด', value: String(list.length), icon: icon('users'), tone: 'accent', sub: 'ในระบบนี้' })}
    ${kpiRich({ label: 'ยอดใช้จ่ายสะสม', value: env.money(total), icon: icon('chart'), sub: 'รวมทุกคน' })}
    ${kpiRich({ label: 'เฉลี่ยต่อคน', value: env.money(avg), icon: icon('receipt'), sub: 'ตลอดการเป็นสมาชิก' })}
    ${kpiRich({ label: 'ระดับ Gold', value: String(gold), icon: icon('check'), sub: 'สิทธิประโยชน์สูงสุด' })}
  </div>

  <section class="card">
    <div class="card__h">
      <h3>รายชื่อลูกค้า</h3>
      <span class="spacer"></span>
      <input class="input" id="memSearch" placeholder="ค้นหาชื่อหรือเบอร์…" style="max-width:260px;min-height:36px" aria-label="ค้นหาลูกค้า">
    </div>
    <div class="table-wrap">
      <table class="table">
        <thead><tr>
          <th style="width:34%">ลูกค้า</th><th>ระดับ</th><th class="num">คะแนน</th>
          <th class="num">ใช้จ่ายสะสม</th><th style="width:160px">เทียบค่าเฉลี่ย</th><th></th>
        </tr></thead>
        <tbody id="memBody">
          ${list.map(m => {
            const [label, tone, color] = TIER[m.tier] || TIER.member;
            return `<tr data-row data-key="${env.esc((m.name + ' ' + m.phone).toLowerCase())}">
              <td>
                <div class="row" style="gap:.6rem">
                  <span class="avatar" style="background:${color}1a;color:${color}">${env.esc(short(m.name).slice(0, 1))}</span>
                  <span style="min-width:0">
                    <b class="strong" style="display:block">${env.esc(m.name)}</b>
                    <small class="muted num">${env.esc(m.phone)}</small>
                  </span>
                </div>
              </td>
              <td><span class="badge ${tone ? 'badge--' + tone : ''}">${label}</span></td>
              <td class="num">${env.fmt(m.points)}</td>
              <td class="num strong">${env.money(m.spent)}</td>
              <td>${meter(m.spent, maxSpent)}</td>
              <td class="right"><button class="btn btn--sm btn--ghost" data-profile="${env.esc(m.id)}">ดูประวัติ</button></td>
            </tr>`;
          }).join('')}
        </tbody>
      </table>
    </div>
    <div class="card__f"><span class="hint">เรียงจากยอดใช้จ่ายมากไปน้อย · ${list.length} คน</span></div>
  </section>`;
}

export function mount(root, env) {
  const s = env.state;
  const input = root.querySelector('#memSearch');
  input.addEventListener('input', () => {
    const q = input.value.trim().toLowerCase();
    root.querySelectorAll('[data-row]').forEach(r => r.classList.toggle('hide', q && !r.dataset.key.includes(q)));
  });

  root.addEventListener('click', e => {
    if (e.target.closest('[data-add]')) {
      env.modal({
        title: 'เพิ่มลูกค้าใหม่',
        body: `<div class="stack">
          <label class="field"><span>ชื่อลูกค้า</span><input class="input" id="mName" placeholder="เช่น คุณสมชาย"></label>
          <label class="field"><span>เบอร์โทร</span><input class="input" id="mPhone" placeholder="08x-xxx-xxxx" inputmode="tel"></label>
          <label class="field"><span>ระดับสมาชิก</span><select class="select" id="mTier">
            <option value="member">Member</option><option value="silver">Silver</option><option value="gold">Gold</option></select></label>
        </div>`,
        footer: `<button class="btn btn--pri" id="mSave">บันทึก</button><button class="btn" data-close>ยกเลิก</button>`
      });
      document.querySelector('#mSave').onclick = () => {
        const name = document.querySelector('#mName').value.trim();
        const phone = document.querySelector('#mPhone').value.trim();
        if (!name) { env.toast('ใส่ชื่อลูกค้าก่อน'); return; }
        s.members.push({ id: 'm_' + Date.now().toString(36), name, phone: phone || '-', tier: document.querySelector('#mTier').value, points: 0, spent: 0 });
        env.save(); env.closeModal(); env.refresh();
        env.toast('เพิ่ม ' + name + ' แล้ว');
      };
      return;
    }

    const p = e.target.closest('[data-profile]');
    if (p) {
      const m = s.members.find(x => x.id === p.dataset.profile);
      if (!m) return;
      const bills = s.receipts.filter(r => r.customer === m.name);
      const spentInBills = bills.reduce((a, r) => a + r.total, 0);
      const [label, tone, color] = TIER[m.tier] || TIER.member;
      env.modal({
        title: 'ประวัติ · ' + m.name,
        body: `<div class="stack--sm">
          <div class="row" style="gap:.7rem">
            <span class="avatar" style="width:44px;height:44px;font-size:1rem;background:${color}1a;color:${color}">${env.esc(short(m.name).slice(0, 1))}</span>
            <span><b class="strong">${env.esc(m.name)}</b><br>
              <small class="muted num">${env.esc(m.phone)}</small> · <span class="badge ${tone ? 'badge--' + tone : ''}">${label}</span></span>
          </div>
          <div class="row" style="justify-content:space-between"><span class="muted">คะแนนสะสม</span><b>${env.fmt(m.points)} แต้ม</b></div>
          <div class="row" style="justify-content:space-between"><span class="muted">ใช้จ่ายสะสม</span><b>${env.money(m.spent)}</b></div>
          <div class="row" style="justify-content:space-between"><span class="muted">บิลในระบบ</span><b>${bills.length} ใบ · ${env.money(spentInBills)}</b></div>
          ${bills.length ? `<hr class="divider">${bills.slice(0, 6).map(r => `
            <div class="row" style="justify-content:space-between;font-size:.85rem">
              <span class="muted num">${env.esc(r.no)}</span>
              <span>${new Date(r.at).toLocaleDateString('th-TH', { day: 'numeric', month: 'short' })}</span>
              <b class="num">${env.money(r.total)}</b>
            </div>`).join('')}` : '<p class="hint">ยังไม่มีบิลของลูกค้าคนนี้ในข้อมูลตัวอย่าง</p>'}
        </div>`,
        footer: `<button class="btn" data-close>ปิด</button>`
      });
    }
  });
}
