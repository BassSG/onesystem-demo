/* views/stock.js — สต็อก & ต้นทุน */
import { icon } from '../icons.js';
import { pageHead, kpi, tableWrap } from '../ui.js';

export const meta = {
  id: 'stock', title: 'สต็อก & ต้นทุน',
  sub: 'เห็นต้นทุน กำไรต่อชิ้น และของที่ต้องสั่งเพิ่ม',
  group: 'สินค้า & เอกสาร', icon: 'box'
};

export function render(env) {
  const s = env.state;
  const value = s.products.reduce((a, p) => a + p.cost * p.stock, 0);
  const low = s.products.filter(p => p.stock <= p.min);
  const margin = s.products.filter(p => p.price > 0).reduce((a, p) => a + (p.price - p.cost) / p.price, 0) / Math.max(1, s.products.length);

  return pageHead(
    'สต็อก & ต้นทุน',
    `${s.products.length} รายการ · มูลค่าสต็อกรวม ${env.money(value)}`,
    `<button class="btn" data-go="reports">${icon('chart')} ดูรายงาน</button>`
  ) + `
  <div class="grid kpis" style="grid-template-columns:repeat(4,1fr);margin-bottom:1rem">
    ${kpi('มูลค่าสต็อก', env.money(value), 'คิดจากต้นทุน × คงเหลือ', 'accent')}
    ${kpi('ของใกล้หมด', String(low.length), 'ต้องสั่งเพิ่ม', low.length ? 'warn' : '')}
    ${kpi('กำไรเฉลี่ย', Math.round(margin * 100) + '%', 'ต่อราคาขาย')}
    ${kpi('รายการทั้งหมด', String(s.products.length), 'ในคลัง')}
  </div>

  <section class="card">
    <div class="card__h"><h3>รายการสินค้า</h3><span class="spacer"></span>
      <input class="input" id="stkSearch" placeholder="ค้นหาสินค้า…" style="max-width:220px;min-height:34px" aria-label="ค้นหาสินค้า"></div>
    ${tableWrap(`
      <thead><tr><th>สินค้า</th><th>หมวด</th><th class="num">ราคาขาย</th><th class="num">ต้นทุน</th><th class="num">กำไร/ชิ้น</th><th class="num">คงเหลือ</th><th></th></tr></thead>
      <tbody>
        ${s.products.map(p => {
          const profit = p.price - p.cost;
          const pct = p.price ? Math.round(profit / p.price * 100) : 0;
          const isLow = p.stock <= p.min;
          return `<tr data-row data-key="${env.esc(p.name.toLowerCase())}" class="${isLow ? 'tr-low' : ''}">
            <td><b class="strong">${env.esc(p.name)}</b>${isLow ? ' <span class="badge badge--warn">ใกล้หมด</span>' : ''}</td>
            <td class="muted small">${env.esc(p.cat)}</td>
            <td class="num">${env.money(p.price)}</td>
            <td class="num muted">${env.money(p.cost)}</td>
            <td class="num"><b>${env.money(profit)}</b> <span class="muted small">${pct}%</span></td>
            <td class="num"><b>${p.stock}</b> <span class="muted small">/ ${p.min}</span></td>
            <td class="right"><button class="btn btn--sm" data-adj="${p.id}">รับเข้า / ปรับ</button></td>
          </tr>`;
        }).join('')}
      </tbody>`)}
  </section>`;
}

export function mount(root, env) {
  const s = env.state;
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
          <input class="input" id="adjQty" type="number" value="10" step="1" inputmode="numeric"></label>
        <p class="hint">จุดสั่งซื้อ ${p.min} ชิ้น · ต้นทุน ${env.money(p.cost)} / ชิ้น</p>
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
