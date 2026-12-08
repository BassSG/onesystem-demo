/* views/integrations.js — เชื่อมต่อระบบ */
import { icon } from '../icons.js';
import { pageHead, kpiRich } from '../ui.js';

export const meta = {
  id: 'integrations', title: 'เชื่อมต่อระบบ',
  sub: 'LINE OA · Google Sheets · PromptPay · เครื่องพิมพ์',
  group: 'ระบบ', icon: 'plug'
};

const ITEMS = [
  { k: 'line', icon: 'bell', name: 'LINE OA', desc: 'ส่งยืนยันคิว ขอบคุณหลังชำระ และแจ้งเตือนอัตโนมัติถึงลูกค้า', detail: 'ใช้กับกฎแจ้งเตือน 5 ข้อ' },
  { k: 'sheet', icon: 'chart', name: 'Google Sheets', desc: 'ดึงยอดขายและสต็อกออกเป็นตารางให้บัญชีทุกวัน', detail: 'ซิงก์ทุกวัน 21:00' },
  { k: 'promptpay', icon: 'qr', name: 'PromptPay', desc: 'สร้าง QR รับเงินตามยอดบิล — สแกนจ่ายเข้าบัญชีร้านทันที', detail: 'ผูกกับเบอร์รับเงินในหน้าตั้งค่า' },
  { k: 'printer', icon: 'print', name: 'เครื่องพิมพ์ใบเสร็จ', desc: 'พิมพ์ใบเสร็จขนาด 80mm ที่เคาน์เตอร์ หรือบันทึกเป็น PDF', detail: 'รองรับ ESC/POS ผ่าน USB' }
];

export function render(env) {
  const s = env.state;
  const on = ITEMS.filter(i => s.integrations[i.k]).length;

  return pageHead(
    'เชื่อมต่อระบบ',
    `เชื่อมแล้ว ${on} จาก ${ITEMS.length} ระบบ — ในเดโมเป็นการจำลองสถานะ`,
    `<button class="btn" data-go="automation">${icon('bell')} ตั้งกฎแจ้งเตือน</button>`
  ) + `
  <div class="grid kpis" style="grid-template-columns:repeat(3,1fr);margin-bottom:1rem">
    ${kpiRich({ label: 'เชื่อมต่อแล้ว', value: on + ' / ' + ITEMS.length, icon: icon('plug'), tone: 'accent', sub: 'ระบบที่พร้อมใช้งาน' })}
    ${kpiRich({ label: 'รอเชื่อมต่อ', value: String(ITEMS.length - on), icon: icon('alert'), sub: 'กดสวิตช์เพื่อเชื่อม (เดโม)' })}
    ${kpiRich({ label: 'ข้อมูลออกนอกเครื่อง', value: 'ไม่มี', icon: icon('check'), sub: 'เดโมเก็บทุกอย่างในเบราว์เซอร์' })}
  </div>

  <div class="integ-grid">
    ${ITEMS.map(it => {
      const connected = !!s.integrations[it.k];
      return `<section class="integcard ${connected ? 'is-on' : ''}">
        <div class="integcard__top">
          <span class="integcard__i">${icon(it.icon)}</span>
          <span class="integcard__t"><b>${it.name}</b><small>${it.desc}</small></span>
          <button class="sw" data-integ="${it.k}" aria-pressed="${connected}" aria-label="เชื่อมต่อ ${it.name}"></button>
        </div>
        <div class="integcard__foot">
          <span class="badge ${connected ? 'badge--ok badge--dot' : 'badge--dot'}">${connected ? 'เชื่อมแล้ว' : 'ยังไม่เชื่อม'}</span>
          <span class="micro muted">${it.detail}</span>
          ${connected ? `<button class="btn btn--sm btn--ghost" data-test="${it.k}" style="margin-left:auto">ทดสอบ</button>` : ''}
        </div>
      </section>`;
    }).join('')}
  </div>
  <p class="hint" style="margin-top:1rem">ระบบจริงจะเชื่อมได้เมื่อมีบัญชีของร้าน (LINE OA, Google, PromptPay) — ในเดโมนี้กดสลับเพื่อดูสถานะเท่านั้น ไม่มีการส่งข้อมูลออก</p>`;
}

export function mount(root, env) {
  root.addEventListener('click', e => {
    const sw = e.target.closest('[data-integ]');
    if (sw) {
      const k = sw.dataset.integ;
      env.state.integrations[k] = !env.state.integrations[k];
      env.save(); env.refresh();
      env.toast(ITEMS.find(x => x.k === k).name + (env.state.integrations[k] ? ' เชื่อมแล้ว (เดโม)' : ' ยกเลิกการเชื่อมต่อแล้ว'));
      return;
    }
    const t = e.target.closest('[data-test]');
    if (t) env.toast('ทดสอบสำเร็จ — เดโมไม่ได้ส่งข้อมูลออกนอกเครื่อง');
  });
}
