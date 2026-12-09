/* micro.js — เชลล์ขนาดเล็กสำหรับ "เดโมรายโมดูล"
   เปิดหน้าเดียวจบ ไม่มีเมนูของโมดูลอื่น — ใช้โมดูลเดียวกับระบบเต็ม */

import { BIZ, BIZ_LIST } from './biz-config.js';
import { icon } from './icons.js';

const MODULE = document.body.dataset.module || 'pos';

/* ทัวร์ 3 ขั้นของแต่ละระบบ — บอกว่าลองอะไรก่อน */
const STEPS = {
  pos: ['กดสินค้าที่การ์ดซ้าย', 'เลือกสมาชิกถ้าต้องใช้ส่วนลด', 'กด “ชำระเงิน” → ใบเสร็จออก'],
  queue: ['หาเวลาว่างในตาราง', 'กดช่องว่างเพื่อจอง', 'กดคิวเพื่อยืนยัน / ปิดคิว'],
  jobs: ['ดูงานในบอร์ด 4 สถานะ', 'กดลูกศรเพื่อเลื่อนสถานะ', 'กดการ์ดเพื่อดูรายละเอียด'],
  members: ['ค้นหาชื่อหรือเบอร์', 'กด “ดูประวัติ”', 'เพิ่มลูกค้าใหม่ด้วยปุ่มขวาบน'],
  stock: ['ดูหลอดคงเหลือเทียบจุดสั่งซื้อ', 'กรอง “ใกล้หมด”', 'กด “รับเข้า” เพื่อปรับจ่านวน'],
  documents: ['กรองช่วงวันที่', 'กด “เปิด” เพื่อดูเอกสาร', 'กดพิมพ์ / บันทึก PDF'],
  reports: ['สลับ 7 / 30 วัน', 'ชี้ที่จุดบนกราฟ', 'ส่งออก CSV'],
  automation: ['เปิด/ปิดกฎ', 'ดูข้อความตัวอย่างในมือถือ', 'เทียบว่าลูกค้าจะเห็นอะไร'],
  settings: ['แก้ชื่อร้าน/เลขภาษี', 'ดูตัวอย่างหัวใบเสร็จ', 'กด “บันทึก”'],
  integrations: ['กดสวิตช์เพื่อเชื่อม (เดโม)', 'ดูสถานะ “เชื่อมแล้ว”', 'กด “ทดสอบ” เฉพาะที่เชื่อม']
};
const $ = s => document.querySelector(s);
const params = new URLSearchParams(location.search);

const esc = s => String(s ?? '').replace(/[&<>"']/g, c =>
  ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const money = n => '฿' + Math.round(Number(n) || 0).toLocaleString('th-TH');
const fmt = n => (Number(n) || 0).toLocaleString('th-TH', { maximumFractionDigits: 0 });
const thaiDate = (d = new Date()) => d.toLocaleDateString('th-TH', { day: 'numeric', month: 'short', year: 'numeric' });

let store, state, meta = { title: MODULE };

function bizId() {
  const q = params.get('biz');
  if (q && BIZ[q]) return q;
  return localStorage.getItem('os.biz') || 'cafe';
}

function paintBiz(b) {
  const r = document.documentElement;
  r.dataset.biz = b.id;
  r.style.setProperty('--accent', b.accent);
  r.style.setProperty('--accent-ink', b.accentInk);
  r.style.setProperty('--accent-soft', b.accentSoft);
  localStorage.setItem('os.biz', b.id);
}

function bar(biz, m) {
  return `<header class="mbar">
    <a class="mbar__back" href="../../p/${MODULE}/">${icon('arrowLeft')} <span>${esc(m.title)}</span></a>
    <span class="mbar__tag">เดโม · ข้อมูลตัวอย่าง</span>
    <span class="spacer"></span>
    <label class="row" style="gap:.35rem">
      <span class="micro muted nowrap">ธุรกิจ</span>
      <select class="select" id="bizSwitch" style="min-height:34px;padding:.25rem .5rem;font-size:.84rem;width:auto">
        ${BIZ_LIST.map(x => `<option value="${x.id}" ${x.id === biz.id ? 'selected' : ''}>${esc(x.label)}</option>`).join('')}
      </select>
    </label>
    <os-theme></os-theme>
    <button class="btn btn--sm" id="btnReset">${icon('reset')} รีเซ็ต</button>
    <a class="btn btn--sm btn--ghost" href="../../app/?biz=${biz.id}#/${MODULE}">เปิดระบบเต็ม ${icon('arrowRight')}</a>
  </header>`;
}

let toastTimer = 0;
function toast(msg) {
  const el = $('#toast'); if (!el) return;
  el.textContent = msg; el.classList.add('on');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('on'), 2400);
}

function modal({ title = '', body = '', footer = '', wide = false }) {
  const m = $('#modal'); if (!m) return;
  m.innerHTML = `<div class="modal__box ${wide ? 'modal__box--wide' : ''}" role="dialog" aria-modal="true" aria-label="${esc(title)}">
      <div class="modal__h"><h3>${esc(title)}</h3>
        <button class="btn btn--ghost btn--sm" data-close aria-label="ปิด">${icon('x')}</button></div>
      <div class="modal__b">${body}</div>
      ${footer ? `<div class="modal__f">${footer}</div>` : ''}
    </div>`;
  m.hidden = false;
  document.body.style.overflow = 'hidden';
  const first = m.querySelector('input,select,textarea,button[data-close]');
  if (first) first.focus({ preventScroll: true });
}
function closeModal() {
  const m = $('#modal');
  if (m) { m.hidden = true; m.innerHTML = ''; }
  document.body.style.overflow = '';
}

async function boot() {
  const id = bizId();
  const m = await import('./store.js');
  store = m.createStore(id);
  state = store.state;
  const biz = BIZ[state.bizId] || BIZ[id] || BIZ.cafe;
  paintBiz(biz);

  const mod = await import('./views/' + MODULE + '.js').catch(() => null);
  if (!mod) {
    document.body.innerHTML = '<div class="empty" style="padding:4rem"><b>ไม่พบโมดูลนี้</b></div>';
    return;
  }
  meta = mod.meta || meta;

  document.body.insertAdjacentHTML('afterbegin', bar(biz, meta));
  document.title = meta.title + ' — เดโม ONESYSTEM';

  /* ทัวร์นำใช้ 3 ขั้น — ซ่อนได้ และจำไว้ในเครื่อง */
  const steps = STEPS[MODULE] || [];
  if (steps.length && localStorage.getItem('os.tour.' + MODULE) !== 'off') {
    document.body.insertAdjacentHTML('beforeend', `<div class="tour" id="tour">
      <span class="tour__k">ลอง 3 ขั้น</span>
      ${steps.map((s, i) => `<span class="tour__s"><b>${i + 1}</b>${esc(s)}</span>`).join('')}
      <button class="tour__x" data-tour-off aria-label="ซ่อนคำแนะนำ">✕</button>
    </div>`);
  }

  const screen = $('#screen');
  const env = {
    state,
    biz: Object.assign({}, biz, { products: state.products, members: state.members }),
    money, fmt, esc, thaiDate,
    go: () => toast('เดโมนี้แสดงเฉพาะ “' + meta.title + '” — เปิดระบบเต็มเพื่อดูโมดูลอื่น'),
    img: f => '../../assets/img/' + f,
    toast, modal, closeModal,
    save: () => store.save(),
    refresh: () => {
      screen.innerHTML = mod.render(env);
      screen.classList.remove('view-enter'); void screen.offsetWidth; screen.classList.add('view-enter');
      if (mod.mount) mod.mount(screen, env);
    }
  };
  env.refresh();

  document.addEventListener('click', e => {
    if (e.target.closest('[data-close]')) { closeModal(); return; }
    if (e.target.closest('[data-tour-off]')) {
      localStorage.setItem('os.tour.' + MODULE, 'off');
      const t = document.getElementById('tour'); if (t) t.remove();
      return;
    }
    if (e.target.closest('#btnReset')) {
      store.reset(); paintBiz(BIZ[state.bizId] || biz); env.refresh(); toast('รีเซ็ตเดโมแล้ว');
    }
  });
  document.addEventListener('change', e => {
    if (e.target.id === 'bizSwitch') { store.setBiz(e.target.value); location.search = '?biz=' + e.target.value; }
  });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') closeModal(); });
}

boot();
