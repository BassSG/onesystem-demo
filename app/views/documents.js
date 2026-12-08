/* views/documents.js — ใบเสร็จ / ใบกำกับภาษี */
import { icon } from '../icons.js';
import { pageHead, kpi, tableWrap, receiptHTML } from '../ui.js';

export const meta = {
  id: 'documents', title: 'ใบเสร็จ / ภาษี',
  sub: 'เอกสารย้อนหลัง · พิมพ์ซ้ำได้ · สรุป VAT ที่ต้องนำส่ง',
  group: 'สินค้า & เอกสาร', icon: 'receipt'
};

export function render(env) {
  const s = env.state;
  const all = s.receipts;
  const shown = all.slice(0, 150);   /* แสดง 150 ใบล่าสุด ที่เหลือยังอยู่ในรายงานสรุป */
  const sales = all.reduce((a, r) => a + r.total, 0);
  const vat = all.reduce((a, r) => a + r.vat, 0);
  const avg = all.length ? sales / all.length : 0;

  return pageHead(
    'ใบเสร็จ / ใบกำกับภาษี',
    `${all.length} เอกสาร · พิมพ์หรือบันทึกเป็น PDF ได้`,
    `<button class="btn" data-go="pos">${icon('cart')} เปิดหน้าร้าน</button>`
  ) + `
  <div class="grid kpis" style="grid-template-columns:repeat(4,1fr);margin-bottom:1rem">
    ${kpi('ยอดขายรวม', env.money(sales), all.length + ' บิลในระบบ', 'accent')}
    ${kpi('VAT ที่เก็บได้', env.money(vat), 'นำส่งสรรพากร 7%')}
    ${kpi('บิลเฉลี่ย', env.money(avg), 'ต่อใบ')}
    ${kpi('เอกสารวันนี้', String(all.filter(r => new Date(r.at).toDateString() === new Date().toDateString()).length), 'ออกใหม่วันนี้')}
  </div>

  <section class="card">
    <div class="card__h"><h3>เอกสารทั้งหมด</h3><span class="spacer"></span>
      <input class="input" id="docSearch" placeholder="ค้นหาเลขที่หรือชื่อลูกค้า…" style="max-width:260px;min-height:34px" aria-label="ค้นหาเอกสาร"></div>
    ${tableWrap(`
      <thead><tr><th>เลขที่</th><th>วันที่</th><th>ลูกค้า</th><th>ชำระโดย</th><th class="num">ก่อน VAT</th><th class="num">VAT</th><th class="num">ยอดสุทธิ</th><th></th></tr></thead>
      <tbody>
        ${shown.map(r => `
          <tr data-row data-key="${env.esc((r.no + ' ' + r.customer).toLowerCase())}">
            <td class="num strong">${env.esc(r.no)}</td>
            <td class="muted small">${new Date(r.at).toLocaleDateString('th-TH', { day: 'numeric', month: 'short', year: '2-digit' })}</td>
            <td>${env.esc(r.customer)}</td>
            <td class="muted small">${env.esc(r.pay)}</td>
            <td class="num">${env.money(r.base)}</td>
            <td class="num">${env.money(r.vat)}</td>
            <td class="num strong">${env.money(r.total)}</td>
            <td class="right"><button class="btn btn--sm btn--ghost" data-open="${env.esc(r.no)}">เปิด</button></td>
          </tr>`).join('')}
      </tbody>`)}
    ${all.length > shown.length ? `<div class="card__f"><span class="hint">แสดง ${shown.length} ใบล่าสุดจากทั้งหมด ${all.length} ใบ — ยอดสรุปด้านบนคิดจากทุกใบ</span></div>` : ''}
  </section>`;
}

export function mount(root, env) {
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
