/* views/members.js — ลูกค้า / สมาชิก */
import { icon } from '../icons.js';
import { pageHead, kpi, tableWrap, statusBadge } from '../ui.js';

export const meta = {
  id: 'members', title: 'ลูกค้า / สมาชิก',
  sub: 'ประวัติการใช้จ่าย คะแนน และระดับสมาชิก',
  group: 'งานประจำวัน', icon: 'users'
};

const TIER = { gold: ['Gold', 'warn'], silver: ['Silver', 'info'], member: ['Member', ''] };

export function render(env) {
  const s = env.state;
  const list = [...s.members].sort((a, b) => b.spent - a.spent);
  const total = list.reduce((a, m) => a + m.spent, 0);
  const avg = list.length ? total / list.length : 0;

  return pageHead(
    'ลูกค้า / สมาชิก',
    `${list.length} คนในระบบ · ยอดใช้จ่ายสะสมรวม ${env.money(total)}`,
    `<button class="btn btn--pri" data-add>${icon('plus')} เพิ่มลูกค้า</button>`
  ) + `
  <div class="grid kpis" style="grid-template-columns:repeat(4,1fr);margin-bottom:1rem">
    ${kpi('สมาชิกทั้งหมด', String(list.length), 'ในระบบนี้', 'accent')}
    ${kpi('ยอดใช้จ่ายสะสม', env.money(total), 'รวมทุกคน')}
    ${kpi('เฉลี่ยต่อคน', env.money(avg), 'ตลอดการเป็นสมาชิก')}
    ${kpi('สมาชิกระดับ Gold', String(list.filter(m => m.tier === 'gold').length), 'สิทธิประโยชน์สูงสุด')}
  </div>

  <section class="card">
    <div class="card__h"><h3>รายชื่อลูกค้า</h3><span class="spacer"></span>
      <input class="input" id="memSearch" placeholder="ค้นหาชื่อหรือเบอร์…" style="max-width:240px;min-height:34px" aria-label="ค้นหาลูกค้า"></div>
    ${tableWrap(`
      <thead><tr><th>ลูกค้า</th><th>เบอร์โทร</th><th>ระดับ</th><th class="num">คะแนน</th><th class="num">ใช้จ่ายสะสม</th><th></th></tr></thead>
      <tbody id="memBody">
        ${list.map(m => {
          const [label, tone] = TIER[m.tier] || ['Member', ''];
          return `<tr data-row data-key="${env.esc((m.name + ' ' + m.phone).toLowerCase())}">
            <td><div class="row" style="gap:.5rem"><span class="avatar">${env.esc(m.name.slice(0, 1))}</span>
              <b class="strong">${env.esc(m.name)}</b></div></td>
            <td class="num muted">${env.esc(m.phone)}</td>
            <td>${statusBadge(label, tone)}</td>
            <td class="num">${env.fmt(m.points)}</td>
            <td class="num strong">${env.money(m.spent)}</td>
            <td class="right"><button class="btn btn--sm btn--ghost" data-profile="${env.esc(m.id)}">ดูประวัติ</button></td>
          </tr>`;
        }).join('')}
      </tbody>`)}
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
      env.modal({
        title: 'ประวัติ · ' + m.name,
        body: `<div class="stack--sm">
          <div class="row" style="gap:.6rem"><span class="avatar">${env.esc(m.name.slice(0, 1))}</span>
            <span><b class="strong">${env.esc(m.name)}</b><br><small class="muted">${env.esc(m.phone)}</small></span></div>
          <div class="row" style="justify-content:space-between"><span>คะแนนสะสม</span><b>${env.fmt(m.points)}</b></div>
          <div class="row" style="justify-content:space-between"><span>ใช้จ่ายสะสม</span><b>${env.money(m.spent)}</b></div>
          <div class="row" style="justify-content:space-between"><span>จำนวนบิล</span><b>${bills.length}</b></div>
          ${bills.length ? `<hr class="divider">${bills.slice(0, 5).map(r => `<div class="row" style="justify-content:space-between;font-size:.85rem">
            <span class="muted">${r.no}</span><span>${env.money(r.total)}</span></div>`).join('')}` : '<p class="hint">ยังไม่มีบิลในระบบตัวอย่าง</p>'}
        </div>`,
        footer: `<button class="btn" data-close>ปิด</button>`
      });
    }
  });
}
