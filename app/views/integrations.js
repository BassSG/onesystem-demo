/* views/integrations.js — เชื่อมต่อระบบ */
import { icon } from '../icons.js';
import { pageHead } from '../ui.js';

export const meta = {
  id: 'integrations', title: 'เชื่อมต่อระบบ',
  sub: 'LINE OA · Google Sheets · PromptPay · เครื่องพิมพ์',
  group: 'ระบบ', icon: 'plug'
};

const ITEMS = [
  { k: 'line', icon: 'bell', name: 'LINE OA', desc: 'ส่งยืนยันคิว ขอบคุณหลังชำระ และแจ้งเตือนอัตโนมัติถึงลูกค้า' },
  { k: 'sheet', icon: 'chart', name: 'Google Sheets', desc: 'ดึงยอดขายและสต็อกออกเป็นตารางให้บัญชีทุกวัน' },
  { k: 'promptpay', icon: 'qr', name: 'PromptPay', desc: 'สร้าง QR รับเงินตามยอดบิล — สแกนจ่ายเข้าบัญชีร้านทันที' },
  { k: 'printer', icon: 'print', name: 'เครื่องพิมพ์ใบเสร็จ', desc: 'พิมพ์ใบเสร็จขนาด 80mm ที่เคาน์เตอร์ หรือบันทึกเป็น PDF' }
];

export function render(env) {
  const s = env.state;
  const on = ITEMS.filter(i => s.integrations[i.k]).length;

  return pageHead(
    'เชื่อมต่อระบบ',
    `เชื่อมแล้ว ${on} จาก ${ITEMS.length} ระบบ — ในเดโมเป็นการจำลองสถานะ`,
    `<button class="btn" data-go="automation">${icon('bell')} ตั้งกฎแจ้งเตือน</button>`
  ) + `
  <div class="grid" style="grid-template-columns:1fr 1fr">
    ${ITEMS.map(it => {
      const connected = !!s.integrations[it.k];
      return `<section class="card">
        <div class="card__b">
          <div class="integ">
            <span class="integ__i" style="background:${connected ? 'var(--accent-soft)' : 'var(--line-2)'};color:${connected ? 'var(--accent-ink)' : 'var(--ink)'}">${icon(it.icon)}</span>
            <span><b>${it.name}</b><small>${it.desc}</small></span>
            <button class="sw" data-integ="${it.k}" aria-pressed="${connected}" aria-label="เชื่อมต่อ ${it.name}"></button>
          </div>
          <div class="row" style="margin-top:.7rem;gap:.5rem">
            <span class="badge ${connected ? 'badge--ok badge--dot' : 'badge--dot'}">${connected ? 'เชื่อมแล้ว' : 'ยังไม่เชื่อม'}</span>
            ${connected ? `<button class="btn btn--sm btn--ghost" data-test="${it.k}">ทดสอบการเชื่อมต่อ</button>` : ''}
          </div>
        </div>
      </section>`;
    }).join('')}
  </div>
  <p class="hint" style="margin-top:1rem">ระบบจริงจะเชื่อมได้เมื่อมีบัญชีของร้าน (LINE OA, Google, PromptPay) — ในเดโมนี้กดสลับเพื่อดูสถานะเท่านั้น</p>`;
}

export function mount(root, env) {
  root.addEventListener('click', e => {
    const sw = e.target.closest('[data-integ]');
    if (sw) {
      const k = sw.dataset.integ;
      env.state.integrations[k] = !env.state.integrations[k];
      env.save(); env.refresh();
      env.toast(k + (env.state.integrations[k] ? ' เชื่อมแล้ว (เดโม)' : ' ยกเลิกการเชื่อมต่อแล้ว'));
      return;
    }
    const t = e.target.closest('[data-test]');
    if (t) env.toast('ทดสอบสำเร็จ — เดโมไม่ได้ส่งข้อมูลออกนอกเครื่อง');
  });
}
