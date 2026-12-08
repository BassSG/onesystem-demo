/* views/pos.js — ขายหน้าร้าน */
import { icon } from '../icons.js';
import { pageHead, receiptHTML, totals } from '../ui.js';

export const meta = {
  id: 'pos', title: 'ขายหน้าร้าน',
  sub: 'กดสินค้า → ชำระเงิน → ใบเสร็จออกทันที',
  group: 'งานประจำวัน', icon: 'cart'
};

let memberDisc = true;   /* สถานะหน้าจอ (ไม่ต้องเก็บลงดิสก์) */

export function render(env) {
  const s = env.state;
  const cart = s.cart;
  const t = totals(cart.map(l => ({ price: l.price, qty: l.qty })), s.settings, memberDisc && cart.length > 0);
  const cats = [...new Set(s.products.map(p => p.cat))];

  return pageHead(
    'ขายหน้าร้าน',
    'กดสินค้าเพื่อเพิ่มลงตะกร้า · สต็อกตัดอัตโนมัติเมื่อชำระเงิน',
    `<button class="btn" data-go="documents">${icon('receipt')} เอกสารล่าสุด</button>`
  ) + `
  <div class="pos">
    <section>
      <div class="toolbar" style="margin-bottom:.7rem">
        <label style="position:relative;flex:1;min-width:180px">
          <input class="input" id="posSearch" placeholder="ค้นหา ${env.esc(env.biz.itemWord)} หรือหมวด…" aria-label="ค้นหาสินค้า">
        </label>
        <div class="tabs" id="posCats" role="tablist">
          <button role="tab" aria-selected="true" data-cat="*">ทั้งหมด</button>
          ${cats.map(c => `<button role="tab" aria-selected="false" data-cat="${env.esc(c)}">${env.esc(c)}</button>`).join('')}
        </div>
      </div>

      <div class="pgrid" id="posGrid">
        ${s.products.map(p => `
          <button class="pcard" data-add="${p.id}" data-name="${env.esc(p.name.toLowerCase())}" data-cat="${env.esc(p.cat)}"
            ${p.stock <= 0 ? 'disabled' : ''}>
            <span class="pcard__cat">${env.esc(p.cat)}</span>
            <b>${env.esc(p.name)}</b>
            <span class="pcard__price num">${env.money(p.price)}</span>
            <span class="pcard__stock ${p.stock <= p.min ? 'is-low' : ''}">คงเหลือ ${p.stock}</span>
          </button>`).join('')}
      </div>
    </section>

    <aside class="cart card">
      <div class="card__h"><h3>${icon('cart')} ตะกร้า</h3><span class="spacer"></span>
        <span class="badge">${cart.reduce((a, l) => a + l.qty, 0)} ชิ้น</span></div>
      <div class="cart__body">
        ${cart.length ? cart.map((l, i) => `
          <div class="cline">
            <div class="cline__n"><b>${env.esc(l.name)}</b><small>${env.money(l.price)} / ชิ้น</small></div>
            <div class="stepper stepper--sm">
              <button data-dec="${i}" aria-label="ลด">−</button><span>${l.qty}</span><button data-inc="${i}" aria-label="เพิ่ม">+</button>
            </div>
            <b class="num">${env.money(l.price * l.qty)}</b>
            <button class="btn btn--ghost btn--sm" data-del="${i}" aria-label="ลบ">${icon('trash')}</button>
          </div>`).join('')
        : `<div class="empty"><b>ยังไม่มีสินค้า</b><span>กดสินค้าทางซ้ายเพื่อเริ่มบิล</span></div>`}
      </div>
      <div class="card__f cart__sum">
        <label class="check" style="margin-bottom:.5rem">
          <input type="checkbox" id="posMember" ${memberDisc ? 'checked' : ''}> ใช้ส่วนลดสมาชิก ${s.settings.discountMember}%
        </label>
        <div class="row" style="justify-content:space-between"><span>ยอดรวมสินค้า</span><b class="num">${env.money(t.subtotal)}</b></div>
        ${t.discount ? `<div class="row" style="justify-content:space-between"><span>ส่วนลดสมาชิก</span><b class="num">-${env.money(t.discount)}</b></div>` : ''}
        <div class="row" style="justify-content:space-between"><span>ก่อน VAT</span><b class="num">${env.money(t.base)}</b></div>
        <div class="row" style="justify-content:space-between"><span>VAT ${s.settings.vat}%</span><b class="num">${env.money(t.vat)}</b></div>
        <div class="row cart__tot" style="justify-content:space-between"><b>ยอดสุทธิ</b><b class="num">${env.money(t.total)}</b></div>
        <div class="pays">
          ${[['QR PromptPay', 'QR'], ['เงินสด', 'เงินสด'], ['บัตร', 'บัตร']].map(([v, label], i) => `
            <label class="pay"><input type="radio" name="pay" value="${v}" ${i === 0 ? 'checked' : ''}><span>${label}</span></label>`).join('')}
        </div>
        <button class="btn btn--pri btn--block" id="posPay" style="margin-top:.6rem" ${cart.length ? '' : 'disabled'}>
          ${icon('check')} ชำระเงิน · ออกใบเสร็จ
        </button>
      </div>
    </aside>
  </div>`;
}

export function mount(root, env) {
  const s = env.state;
  const grid = root.querySelector('#posGrid');
  const search = root.querySelector('#posSearch');

  const filter = () => {
    const q = (search.value || '').trim().toLowerCase();
    const active = root.querySelector('#posCats [aria-selected="true"]').dataset.cat;
    [...grid.children].forEach(c => {
      const okQ = !q || c.dataset.name.includes(q);
      const okC = active === '*' || c.dataset.cat === active;
      c.classList.toggle('hide', !(okQ && okC));
    });
  };
  search.addEventListener('input', filter);

  root.querySelector('#posCats').addEventListener('click', e => {
    const b = e.target.closest('[data-cat]'); if (!b) return;
    root.querySelectorAll('#posCats [data-cat]').forEach(x => x.setAttribute('aria-selected', String(x === b)));
    filter();
  });

  root.addEventListener('click', e => {
    const add = e.target.closest('[data-add]');
    if (add) {
      const p = s.products.find(x => x.id === add.dataset.add);
      if (!p) return;
      const line = s.cart.find(l => l.pid === p.id);
      const inCart = line ? line.qty : 0;
      if (p.stock <= inCart) { env.toast('เหลือ ' + p.stock + ' ชิ้น — ใส่เพิ่มไม่ได้'); return; }
      if (line) line.qty += 1;
      else s.cart.push({ pid: p.id, name: p.name, price: p.price, cost: p.cost, qty: 1 });
      env.refresh();
      return;
    }
    const inc = e.target.closest('[data-inc]');
    if (inc) { s.cart[+inc.dataset.inc].qty += 1; env.refresh(); return; }
    const dec = e.target.closest('[data-dec]');
    if (dec) {
      const l = s.cart[+dec.dataset.dec];
      l.qty -= 1;
      if (l.qty <= 0) s.cart.splice(+dec.dataset.dec, 1);
      env.refresh(); return;
    }
    const del = e.target.closest('[data-del]');
    if (del) { s.cart.splice(+del.dataset.del, 1); env.refresh(); return; }
  });

  root.querySelector('#posMember').addEventListener('change', e => {
    memberDisc = e.target.checked; env.refresh();
  });

  root.querySelector('#posPay').addEventListener('click', () => {
    if (!s.cart.length) return;
    const t = totals(s.cart.map(l => ({ price: l.price, qty: l.qty })), s.settings, memberDisc);
    const d = new Date();
    const ymd = String(d.getFullYear()).slice(2) + String(d.getMonth() + 1).padStart(2, '0') + String(d.getDate()).padStart(2, '0');
    const seq = String(s.receipts.filter(r => r.no.includes(ymd)).length + 1).padStart(3, '0');
    const pay = root.querySelector('input[name="pay"]:checked').value;

    const r = {
      no: 'RC-' + ymd + '-' + seq, at: Date.now(),
      customer: memberDisc ? (s.members[0] ? s.members[0].name : 'ลูกค้าทั่วไป') : 'ลูกค้าทั่วไป',
      lines: s.cart.map(l => ({ name: l.name, price: l.price, cost: l.cost, qty: l.qty })),
      subtotal: t.subtotal, discount: t.discount, base: t.base, vat: t.vat, total: t.total, pay
    };

    s.cart.forEach(l => {
      const p = s.products.find(x => x.id === l.pid);
      if (p) p.stock = Math.max(0, p.stock - l.qty);
    });
    s.receipts.unshift(r);
    const mem = s.members.find(m => m.name === r.customer);
    if (mem) { mem.points += Math.floor(r.total / 50); mem.spent += r.total; }
    s.cart = [];
    env.save();
    env.refresh();

    env.modal({
      title: 'ชำระเงินสำเร็จ · ' + r.no,
      body: receiptHTML(r, s.settings, env),
      footer: `<button class="btn btn--pri" data-print>${icon('print')} พิมพ์ / บันทึก PDF</button>
               <button class="btn" data-new>บิลใหม่</button>`
    });
    document.querySelector('[data-print]').onclick = () => window.print();
    document.querySelector('[data-new]').onclick = () => env.closeModal();
  });
}
