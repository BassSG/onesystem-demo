/* views/stock.js — สต็อก & ต้นทุน */
import { icon } from '../icons.js';
import { pageHead, kpiRich, meter } from '../ui.js';

export const meta = {
  id: 'stock', title: 'สต็อก & ต้นทุน',
  sub: 'เห็นต้นทุน กำไรต่อชิ้น และของที่ต้องสั่งเพิ่ม',
  group: 'สินค้า & เอกสาร', icon: 'box'
};

let filter = 'all';   /* all | low | out */

export function render(env) {
  const s = env.state;
  const value = s.products.reduce((a, p) => a + p.cost * p.stock, 0);
  const low = s.products.filter(p => p.stock <= p.min && p.stock > 0);
  const out = s.products.filter(p => p.stock <= 0);
  const margin = s.products.filter(p => p.price > 0)
    .reduce((a, p) => a + (p.price - p.cost) / p.price, 0) / Math.max(1, s.products.length);

  const rows = s.products.filter(p =>
    filter === 'low' ? (p.stock <= p.min && p.stock > 0) :
    filter === 'out' ? p.stock <= 0 : true
  );
  const maxStock = Math.max(1, ...s.products.map(p => Math.max(p.stock, p.min * 3)));

  return pageHead(
    'สต็อก & ต้นทุน',
    `${s.products.length} รายการ · มูลค่าสต็อกรวม ${env.money(value)}`,
    `<button class="btn" data-go="reports">${icon('chart')} ดูรายงาน</button>`
  ) + `
  <div class="grid kpis" style="grid-template-columns:repeat(4,1fr);margin-bottom:1rem">
    ${kpiRich({ label: 'มูลค่าสต็อก', value: env.money(value), icon: icon('box'), tone: 'accent', sub: 'ต้นทุน × คงเหลือ' })}
    ${kpiRich({ label: 'ของใกล้หมด', value: String(low.length), icon: icon('alert'), sub: low.length ? low.slice(0, 2).map(p => p.name).join(', ') : 'ยังไม่ต้องสั่ง' })}
    ${kpiRich({ label: 'หมดสต็อก', value: String(out.length), icon: icon('x'), sub: out.length ? out.map(p => p.name).join(', ') : 'ไม่มีของขาด' })}
    ${kpiRich({ label: 'กำไรเฉลี่ย', value: Math.round(margin * 100) + '%', icon: icon('chart'), sub: 'ต่อราคาขาย' })}
  </div>

  <section class="card">
    <div class="card__h">
      <h3>รายการสินค้า</h3>
      <div class="tabs" id="stkFilter" role="tablist" style="margin-left:.8rem">
        <button role="tab" data-f="all" aria-selected="${filter === 'all'}">ทั้งหมด ${s.products.length}</button>
        <button role="tab" data-f="low" aria-selected="${filter === 'low'}">ใกล้หมด ${low.length}</button>
        <button role="tab" data-f="out" aria-selected="${filter === 'out'}">หมด ${out.length}</button>
      </div>
      <span class="spacer"></span>
      <input class="input" id="stkSearch" placeholder="ค้นหาสินค้า…" style="max-width:220px;min-height:36px" aria-label="ค้นหาสินค้า">
    </div>
    <div class="table-wrap">
      <table class="table">
        <thead><tr>
          <th style="width:26%">สินค้า</th><th class="num">ราคาขาย</th><th class="num">ต้นทุน</th>
          <th class="num">กำไร/ชิ้น</th><th style="width:210px">คงเหลือ / จุดสั่งซื้อ</th><th style="width:90px"></th>
        </tr></thead>
        <tbody>
          ${rows.map(p => {
            const profit = p.price - p.cost;
            const pct = p.price ? Math.round(profit / p.price * 100) : 0;
            const isOut = p.stock <= 0;
            const isLow = !isOut && p.stock <= p.min;
            return `<tr data-row data-key="${env.esc(p.name.toLowerCase())}" class="${isLow || isOut ? 'tr-low' : ''}">
              <td>
                <b class="strong" style="display:block">${env.esc(p.name)}</b>
                <small class="muted">${env.esc(p.cat)}${isOut ? ' · <span class="badge badge--bad">หมด</span>' : isLow ? ' · <span class="badge badge--warn">ใกล้หมด</span>' : ''}</small>
              </td>
              <td class="num">${env.money(p.price)}</td>
              <td class="num muted">${env.money(p.cost)}</td>
              <td class="num"><b>${env.money(profit)}</b> <span class="muted small">${pct}%</span></td>
              <td>
                <div class="row" style="gap:.5rem">
                  <b class="num" style="min-width:30px; text-align:right">${p.stock}</b>
                  <span style="flex:1"><span class="meter meter--soft ${isLow || isOut ? 'meter--warn' : ''}"><i style="width:${Math.round(Math.min(p.stock, maxStock) / maxStock * 100)}%"></i></span></span>
                  <small class="muted num" title="จุดสั่งซื้อ">/ ${p.min}</small>
                </div>
              </td>
              <td class="right"><button class="btn btn--sm" data-adj="${p.id}">รับเข้า</button></td>
            </tr>`;
          }).join('') || `<tr><td colspan="6"><div class="empty"><b>ไม่มีรายการในหมวดนี้</b><span>ลองเปลี่ยนตัวกรอง</span></div></td></tr>`}
        </tbody>
      </table>
    </div>
    <div class="card__f"><span class="hint">ตัวเลขหลัง “/” คือจุดสั่งซื้อ — ต่ำกว่านี้ควรสั่งเพิ่ม</span></div>
  </section>`;
}

export function mount(root, env) {
  const s = env.state;

  root.querySelector('#stkFilter').addEventListener('click', e => {
    const b = e.target.closest('[data-f]'); if (!b) return;
    filter = b.dataset.f; env.refresh();
  });

  const input = root.querySelector('#stkSearch');
  input.addEventListener('input', () => {
    const q = input.value.trim().toLowerCase();
    root.querySelectorAll('[data-row]').forEach(r => r.classList.toggle('hide', q && !r.dataset.key.includes(q)));
  });

  root.addEventListener('click', e => {
    const b = e.target.closest('[data-adj]');
    if (!b) return;
    const p = s.products.find(x => x.id === b.dataset.adj);
    if (!p) return;
    env.modal({
      title: 'ปรับสต็อก · ' + p.name,
      body: `<div class="stack">
        <div class="row" style="justify-content:space-between"><span>คงเหลือตอนนี้</span><b>${p.stock} ชิ้น</b></div>
        <label class="field"><span>จำนวนที่รับเข้า (ใส่ค่าติดลบเพื่อตัดออก)</span>
          <input class="input" id="adjQty" type="number" value="${Math.max(1, p.min)}" step="1" inputmode="numeric"></label>
        <p class="hint">จุดสั่งซื้อ ${p.min} ชิ้น · ต้นทุน ${env.money(p.cost)} / ชิ้น · มูลค่าหลังปรับจะคิดจากต้นทุน</p>
      </div>`,
      footer: `<button class="btn btn--pri" id="adjSave">บันทึก</button><button class="btn" data-close>ยกเลิก</button>`
    });
    document.querySelector('#adjSave').onclick = () => {
      const n = Number(document.querySelector('#adjQty').value);
      if (!Number.isFinite(n) || n === 0) { env.toast('ใส่จำนวนเป็นตัวเลขที่ไม่ใช่ 0'); return; }
      p.stock = Math.max(0, p.stock + Math.trunc(n));
      env.save(); env.closeModal(); env.refresh();
      env.toast('ปรับสต็อก ' + p.name + ' เป็น ' + p.stock + ' ชิ้น');
    };
  });
}
