/* views/settings.js — ตั้งร้าน & ทีมงาน */
import { icon } from '../icons.js';
import { pageHead } from '../ui.js';

export const meta = {
  id: 'settings', title: 'ตั้งร้าน & ทีมงาน',
  sub: 'ข้อมูลร้าน ภาษี และสิทธิ์ของทีมงาน',
  group: 'ระบบ', icon: 'settings'
};

export function render(env) {
  const s = env.state, st = s.settings;

  return pageHead(
    'ตั้งร้าน & ทีมงาน',
    'ข้อมูลร้านจะไปปรากฏบนใบเสร็จและใบกำกับภาษีทุกใบ',
    `<button class="btn btn--pri" id="setSave">${icon('check')} บันทึก</button>`
  ) + `
  <div class="setwrap">
    <div class="stack">
      <section class="card">
        <div class="card__h"><h3>ข้อมูลร้าน</h3><span class="spacer"></span>
          <span class="micro muted">ใช้บนหัวใบเสร็จทุกใบ</span></div>
        <div class="card__b">
          <div class="formgrid">
            <label class="field"><span>ชื่อร้าน</span><input class="input" id="fShop" value="${env.esc(st.shop)}"></label>
            <label class="field"><span>สาขา</span><input class="input" id="fBranch" value="${env.esc(st.branch)}"></label>
            <label class="field"><span>เลขผู้เสียภาษี</span><input class="input" id="fTax" value="${env.esc(st.taxId)}" inputmode="numeric"></label>
            <label class="field"><span>พร้อมเพย์ / เบอร์รับเงิน</span><input class="input" id="fPrompt" value="${env.esc(st.promptpay)}"></label>
          </div>
        </div>
      </section>

      <section class="card">
        <div class="card__h"><h3>ภาษี & ส่วนลด</h3></div>
        <div class="card__b">
          <div class="formgrid">
            <label class="field"><span>VAT (%)</span><input class="input" id="fVat" type="number" min="0" max="20" value="${st.vat}">
              <span class="hint">ราคาสินค้ารวม VAT แล้ว — ระบบแยก VAT ออกให้ในใบเสร็จ</span></label>
            <label class="field"><span>ส่วนลดสมาชิก (%)</span><input class="input" id="fDisc" type="number" min="0" max="50" value="${st.discountMember}">
              <span class="hint">หักก่อน VAT และแสดงเป็นบรรทัดในใบเสร็จ</span></label>
          </div>
        </div>
      </section>

      <section class="card">
        <div class="card__h"><h3>ทีมงาน</h3><span class="spacer"></span>
          <span class="badge">${s.staff.length} คน</span></div>
        <div class="card__b">
          ${s.staff.map((p, i) => `
            <div class="teamrow">
              <span class="avatar" style="background:${['#0B6B531a', '#B453091a', '#1D4ED81a'][i % 3]};color:${['#0B6B53', '#B45309', '#1D4ED8'][i % 3]}">${env.esc(p.name.slice(0, 1))}</span>
              <span><b class="strong">${env.esc(p.name)}</b><br><small class="muted">${env.esc(p.role)}</small></span>
              <span class="badge badge--ok badge--dot">ใช้งาน</span>
            </div>`).join('')}
          <p class="hint" style="margin-top:.7rem">ในเดโมนี้สลับบทบาทเจ้าของ/พนักงานได้จากแถบด้านบน — พนักงานจะไม่เห็นหน้าตั้งค่าและเชื่อมต่อ</p>
        </div>
      </section>
    </div>

    <aside class="stack">
      <section class="card">
        <div class="card__h"><h3>ตัวอย่างหัวใบเสร็จ</h3></div>
        <div class="card__b">
          <div style="border:1px dashed var(--line); border-radius:12px; padding:.9rem; text-align:center">
            <b style="display:block; color:var(--ink); font-size:1rem">${env.esc(st.shop)}</b>
            <span class="small muted">${env.esc(st.branch)}</span><br>
            <span class="micro muted num">เลขผู้เสียภาษี ${env.esc(st.taxId)}</span>
            <hr class="divider" style="margin:.6rem 0">
            <span class="micro muted">VAT ${st.vat}% · ส่วนลดสมาชิก ${st.discountMember}%</span>
          </div>
        </div>
      </section>

      <section class="card">
        <div class="card__b stack--sm">
          <div class="row" style="gap:.5rem">${icon('alert')}<b class="strong">แก้แล้วต้องกด “บันทึก”</b></div>
          <p class="hint">ถ้าปิดหน้าไปก่อนบันทึก ค่าที่แก้จะหาย — ระบบยังไม่บันทึกอัตโนมัติในเดโมนี้</p>
        </div>
      </section>
    </aside>
  </div>`;
}

export function mount(root, env) {
  root.querySelector('#setSave').addEventListener('click', () => {
    const st = env.state.settings;
    st.shop = root.querySelector('#fShop').value.trim() || st.shop;
    st.branch = root.querySelector('#fBranch').value.trim();
    st.taxId = root.querySelector('#fTax').value.trim();
    st.promptpay = root.querySelector('#fPrompt').value.trim();
    st.vat = Math.min(20, Math.max(0, Number(root.querySelector('#fVat').value) || 0));
    st.discountMember = Math.min(50, Math.max(0, Number(root.querySelector('#fDisc').value) || 0));
    env.save();
    env.refresh();
    env.toast('บันทึกข้อมูลร้านแล้ว');
  });
}
