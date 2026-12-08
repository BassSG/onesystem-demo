/* views/pos.js — ขายหน้าร้าน */
import { icon } from '../icons.js';
import { pageHead, receiptHTML, totals, meter } from '../ui.js';

export const meta = {
  id: 'pos', title: 'ขายหน้าร้าน',
  sub: 'กดสินค้า → ชำระเงิน → ใบเสร็จออกทันที',
  group: 'งานประจำวัน', icon: 'cart'
};

const CAT_COLORS = ['#0B6B53', '#B45309', '#1D4ED8', '#7C3AED', '#B42318', '#0E7490'];
const CAT_ICON = {
  'ผม': 'scissors', 'สีผม': 'scissors', 'บำรุง': 'heart', 'หัตถการ': 'heart', 'ตรวจ': 'heart',
  'น้ำมัน': 'wrench', 'ไส้กรอง': 'box', 'เบรก': 'wrench', 'ไฟฟ้า': 'wrench', 'ยาง': 'box', 'ค่าแรง': 'wrench'
};
const catIcon = cat => CAT_ICON[cat] || 'tag';
let query = '';
let activeCat = '*';

export function render(env) {
  const s = env.state;
  const cart = s.cart || [];
  const cats = [...new Set(s.products.map(p => p.cat))];
  const colorOf = cat => CAT_COLORS[cats.indexOf(cat) % CAT_COLORS.length] || 'var(--accent)';
  const member = s.members.find(m => m.id === s.cartMember) || null;
  const t = totals(cart.map(l => ({ price: l.price, qty: l.qty })), s.settings, !!member && cart.length > 0);
  const qty = cart.reduce((a, l) => a + l.qty, 0);

  const visible = s.products.filter(p =>
    (activeCat === '*' || p.cat === activeCat) &&
    (!query || p.name.toLowerCase().includes(query))
  );

  return pageHead(
    'ขายหน้าร้าน',
    'กดสินค้าเพื่อเพิ่มลงตะกร้า · สต็อกตัดอัตโนมัติเมื่อชำระเงิน',
    `<button class="btn" data-go="documents">${icon('receipt')} เอกสารล่าสุด</button>`
  ) + `
  <div class="pos">
    <section>
      <div class="toolbar" style="margin-bottom:.8rem">
        <label style="position:relative;flex:1;min-width:180px">
          <input class="input" id="posSearch" value="${env.esc(query)}" placeholder="ค้นหา ${env.esc(env.biz.itemWord)} หรือหมวด…" aria-label="ค้นหาสินค้า">
        </label>
        <div class="tabs" id="posCats" role="tablist">
          <button role="tab" aria-selected="${activeCat === '*'}" data-cat="*">ทั้งหมด</button>
          ${cats.map(c => `<button role="tab" aria-selected="${activeCat === c}" data-cat="${env.esc(c)}">${env.esc(c)}</button>`).join('')}
        </div>
      </div>

      <div class="pgrid" id="posGrid">
        ${visible.map(p => {
          const left = p.stock - (cart.find(l => l.pid === p.id)?.qty || 0);
          const low = p.stock <= p.min;
          const unlimited = p.stock >= 900;     /* บริการที่ไม่นับสต็อก */
          const stockTag = `<span class="tile__stock" style="${low ? 'color:var(--warn);font-weight:650' : ''}">${unlimited ? 'ไม่จำกัด' : 'เหลือ ' + left}</span>`;
          if (p.img) return `<button class="tile tile--img" data-add="${p.id}" ${left <= 0 ? 'disabled' : ''} style="--cat:${colorOf(p.cat)}">
            <span class="tile__media"><img src="${env.img ? env.img(p.img) : '../assets/img/' + p.img}" alt="${env.esc(p.name)}" loading="lazy" width="440" height="440"></span>
            <span class="tile__body">
              <span class="tile__top"><span class="tile__cat">${env.esc(p.cat)}</span>${stockTag}</span>
              <b>${env.esc(p.name)}</b>
              <span class="tile__price">${env.money(p.price)}</span>
            </span>
          </button>`;
          return `<button class="tile" data-add="${p.id}" ${left <= 0 ? 'disabled' : ''} style="--cat:${colorOf(p.cat)}">
            <span class="tile__head">
              <span class="tile__glyph">${icon(catIcon(p.cat))}</span>
              <span class="tile__meta">
                <span class="tile__cat">${env.esc(p.cat)}</span>
                ${stockTag}
              </span>
            </span>
            <b>${env.esc(p.name)}</b>
            <span class="tile__price">${env.money(p.price)}</span>
            ${unlimited ? '' : `<span class="tile__meter">${meter(p.stock, Math.max(p.min * 3, p.stock), low ? 'warn' : '')}</span>`}
          </button>`;
        }).join('') || `<div class="empty" style="grid-column:1/-1"><b>ไม่พบสินค้า</b><span>ลองเปลี่ยนคำค้นหรือหมวด</span></div>`}
      </div>
    </section>

    <aside class="cart card">
      <div class="card__h">
        <h3>${icon('cart')} ตะกร้า</h3>
        <span class="spacer"></span>
        <span class="badge">${qty} ชิ้น</span>
        ${cart.length ? `<button class="btn btn--ghost btn--sm" id="posClear" aria-label="ล้างตะกร้า">${icon('trash')}</button>` : ''}
      </div>

      <div class="cart__body">
        ${cart.length ? cart.map((l, i) => `
          <div class="cline">
            <div class="cline__row">
              <div class="cline__n"><b>${env.esc(l.name)}</b><small>${env.money(l.price)} × ${l.qty}</small></div>
              <b class="num">${env.money(l.price * l.qty)}</b>
            </div>
            <div class="cline__row">
              <div class="cline__qty">
                <span class="stepper"><button data-dec="${i}" aria-label="ลดจำนวน">−</button><span>${l.qty}</span><button data-inc="${i}" aria-label="เพิ่มจำนวน">+</button></span>
                <button class="btn btn--ghost btn--sm" data-del="${i}" aria-label="ลบรายการ">${icon('trash')}</button>
              </div>
            </div>
          </div>`).join('')
        : `<div class="empty cart__empty"><b>ยังไม่มีสินค้าในตะกร้า</b><span>กดสินค้าทางซ้ายเพื่อเริ่มบิล</span></div>`}
      </div>

      <div class="card__f cart__sum">
        <label class="field ${cart.length ? '' : 'hide'}" style="gap:.25rem">
          <span class="micro muted">ลูกค้า / สมาชิก</span>
          <select class="select" id="posMember" style="min-height:36px">
            <option value="">ลูกค้าทั่วไป (ไม่ใช้ส่วนลด)</option>
            ${s.members.map(m => `<option value="${m.id}" ${s.cartMember === m.id ? 'selected' : ''}>${env.esc(m.name)} · ${m.tier} · ${env.fmt(m.points)} แต้ม</option>`).join('')}
          </select>
        </label>

        <div class="sum-box ${cart.length ? '' : 'hide'}">
          <div class="row" style="justify-content:space-between"><span>ยอดรวมสินค้า</span><b class="num">${env.money(t.subtotal)}</b></div>
          ${t.discount ? `<div class="row" style="justify-content:space-between"><span>ส่วนลดสมาชิก ${s.settings.discountMember}%</span><b class="num" style="color:var(--ok)">-${env.money(t.discount)}</b></div>` : ''}
          <div class="row" style="justify-content:space-between"><span>ก่อน VAT</span><b class="num">${env.money(t.base)}</b></div>
          <div class="row" style="justify-content:space-between"><span>VAT ${s.settings.vat}%</span><b class="num">${env.money(t.vat)}</b></div>
        </div>
        <div class="cart__tot ${cart.length ? '' : 'hide'}"><b>ยอดสุทธิ</b><b class="num">${env.money(t.total)}</b></div>

        <div class="pays ${cart.length ? '' : 'hide'}">
          ${[['QR PromptPay', 'QR'], ['เงินสด', 'เงินสด'], ['บัตร', 'บัตร']].map(([v, label], i) => `
            <label class="pay"><input type="radio" name="pay" value="${v}" ${i === 0 ? 'checked' : ''}><span>${label}</span></label>`).join('')}
        </div>

        <button class="btn btn--pri btn--block ${cart.length ? '' : 'hide'}" id="posPay" style="margin-top:.6rem;min-height:46px">
          ${icon('check')} ชำระเงิน ${cart.length ? '· ' + env.money(t.total) : ''}
        </button>
      </div>
    </aside>
  </div>`;
}

export function mount(root, env) {
  const s = env.state;
  const search = root.querySelector('#posSearch');

  search.addEventListener('input', () => {
    query = search.value;
    clearTimeout(search._t);
    search._t = setTimeout(() => {
      const pos = search.selectionStart;
      env.refresh();
      const el = document.querySelector('#posSearch');
      if (el) { el.focus(); el.setSelectionRange(pos, pos); }
    }, 260);
  });

  root.querySelector('#posCats').addEventListener('click', e => {
    const b = e.target.closest('[data-cat]'); if (!b) return;
    activeCat = b.dataset.cat;
    env.refresh();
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
    if (e.target.closest('#posClear')) {
      s.cart = []; s.cartMember = ''; env.save(); env.refresh(); env.toast('ล้างตะกร้าแล้ว');
    }
  });

  root.querySelector('#posMember')?.addEventListener('change', e => {
    s.cartMember = e.target.value; env.save(); env.refresh();
  });

  root.querySelector('#posPay')?.addEventListener('click', () => {
    if (!s.cart.length) return;
    const member = s.members.find(m => m.id === s.cartMember) || null;
    const t = totals(s.cart.map(l => ({ price: l.price, qty: l.qty })), s.settings, !!member);

    const d = new Date();
    const ymd = String(d.getFullYear()).slice(2) + String(d.getMonth() + 1).padStart(2, '0') + String(d.getDate()).padStart(2, '0');
    const seq = String(s.receipts.filter(r => r.no.includes(ymd)).length + 1).padStart(3, '0');
    const pay = root.querySelector('input[name="pay"]:checked').value;

    const r = {
      no: 'RC-' + ymd + '-' + seq, at: Date.now(),
      customer: member ? member.name : 'ลูกค้าทั่วไป',
      lines: s.cart.map(l => ({ name: l.name, price: l.price, cost: l.cost, qty: l.qty })),
      subtotal: t.subtotal, discount: t.discount, base: t.base, vat: t.vat, total: t.total, pay
    };

    s.cart.forEach(l => {
      const p = s.products.find(x => x.id === l.pid);
      if (p) p.stock = Math.max(0, p.stock - l.qty);
    });
    s.receipts.unshift(r);
    if (member) { member.points += Math.floor(r.total / 50); member.spent += r.total; }
    s.cart = []; s.cartMember = '';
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
