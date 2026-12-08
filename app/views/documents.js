/* views/documents.js — ใบเสร็จ / ใบกำกับภาษี */
import { icon } from '../icons.js';
import { pageHead, kpiRich, receiptHTML, payBadge } from '../ui.js';

export const meta = {
  id: 'documents', title: 'ใบเสร็จ / ภาษี',
  sub: 'เอกสารย้อนหลัง · พิมพ์ซ้ำได้ · สรุป VAT ที่ต้องนำส่ง',
  group: 'สินค้า & เอกสาร', icon: 'receipt'
};

let range = 7;   /* 0 = ทั้งหมด */

export function render(env) {
  const s = env.state;
  const all = s.receipts;
  const from = range ? new Date(Date.now() - (range - 1) * 86400000).setHours(0, 0, 0, 0) : 0;
  const list = all.filter(r => r.at >= from);
  const sales = list.reduce((a, r) => a + r.total, 0);
  const vat = list.reduce((a, r) => a + r.vat, 0);
  const avg = list.length ? sales / list.length : 0;
  const shown = list.slice(0, 120);

  return pageHead(
    'ใบเสร็จ / ใบกำกับภาษี',
    `${list.length} เอกสารในช่วงที่เลือก · พิมพ์หรือบันทึกเป็น PDF ได้`,
    `<button class="btn" data-go="pos">${icon('cart')} เปิดหน้าร้าน</button>`
  ) + `
  <div class="grid kpis" style="grid-template-columns:repeat(4,1fr);margin-bottom:1rem">
    ${kpiRich({ label: 'ยอดขายรวม', value: env.money(sales), icon: icon('receipt'), tone: 'accent', sub: list.length + ' บิล' })}
    ${kpiRich({ label: 'VAT ที่เก็บได้', value: env.money(vat), icon: icon('chart'), sub: 'นำส่ง 7% ของยอดก่อน VAT' })}
    ${kpiRich({ label: 'บิลเฉลี่ย', value: env.money(avg), icon: icon('card'), sub: 'ต่อใบ' })}
    ${kpiRich({ label: 'เอกสารทั้งหมด', value: String(all.length), icon: icon('box'), sub: 'ในระบบตั้งแต่ต้น' })}
  </div>

  <section class="card">
    <div class="card__h">
      <h3>เอกสาร</h3>
      <div class="tabs" id="docRange" role="tablist" style="margin-left:.8rem">
        <button role="tab" data-r="1" aria-selected="${range === 1}">วันนี้</button>
        <button role="tab" data-r="7" aria-selected="${range === 7}">7 วัน</button>
        <button role="tab" data-r="30" aria-selected="${range === 30}">30 วัน</button>
        <button role="tab" data-r="0" aria-selected="${range === 0}">ทั้งหมด</button>
      </div>
      <span class="spacer"></span>
      <input class="input" id="docSearch" placeholder="ค้นหาเลขที่หรือชื่อลูกค้า…" style="max-width:260px;min-height:36px" aria-label="ค้นหาเอกสาร">
    </div>
    <div class="table-wrap">
      <table class="table">
        <thead><tr>
          <th style="width:18%">เลขที่</th><th>วันที่</th><th style="width:22%">ลูกค้า</th><th>ชำระโดย</th>
          <th class="num">ก่อน VAT</th><th class="num">VAT</th><th class="num">ยอดสุทธิ</th><th></th>
        </tr></thead>
        <tbody>
          ${shown.map(r => `
            <tr data-row data-key="${env.esc((r.no + ' ' + r.customer).toLowerCase())}">
              <td><b class="num strong">${env.esc(r.no)}</b></td>
              <td class="muted small nowrap">${new Date(r.at).toLocaleDateString('th-TH', { day: 'numeric', month: 'short', year: '2-digit' })}
                <span class="muted">· ${new Date(r.at).toLocaleTimeString('th-TH', { hour: '2-digit', minute: '2-digit' })}</span></td>
              <td>${env.esc(r.customer)}</td>
              <td>${payBadge(r.pay)}</td>
              <td class="num muted">${env.money(r.base)}</td>
              <td class="num muted">${env.money(r.vat)}</td>
              <td class="num strong">${env.money(r.total)}</td>
              <td class="right"><button class="btn btn--sm btn--ghost" data-open="${env.esc(r.no)}">เปิด</button></td>
            </tr>`).join('')}
        </tbody>
      </table>
    </div>
    <div class="card__f">
      <span class="hint">${shown.length < list.length ? `แสดง ${shown.length} ใบล่าสุดจาก ${list.length} ใบ — ยอดสรุปด้านบนคิดจากทุกใบ` : `แสดงทั้งหมด ${list.length} ใบ`}</span>
    </div>
  </section>`;
}

export function mount(root, env) {
  root.querySelector('#docRange').addEventListener('click', e => {
    const b = e.target.closest('[data-r]'); if (!b) return;
    range = Number(b.dataset.r); env.refresh();
  });

  const input = root.querySelector('#docSearch');
  input.addEventListener('input', () => {
    const q = input.value.trim().toLowerCase();
    root.querySelectorAll('[data-row]').forEach(r => r.classList.toggle('hide', q && !r.dataset.key.includes(q)));
  });

  root.addEventListener('click', e => {
    const b = e.target.closest('[data-open]');
    if (!b) return;
    const r = env.state.receipts.find(x => x.no === b.dataset.open);
    if (!r) return;
    env.modal({
      title: 'เอกสาร ' + r.no,
      body: receiptHTML(r, env.state.settings, env),
      footer: `<button class="btn btn--pri" data-print>${icon('print')} พิมพ์ / บันทึก PDF</button>
               <button class="btn" data-close>ปิด</button>`
    });
    document.querySelector('[data-print]').onclick = () => window.print();
  });
}
