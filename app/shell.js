/* shell.js — เชลล์ของระบบ: เราเตอร์ + sidebar + topbar + env (เจ้าของ: หัวหน้าแชต) */
import { BIZ, BIZ_LIST } from './biz-config.js';

/* ลำดับโมดูลในเมนู — ต้องตรงกับ id ใน app/views/*.js */
const MODULES = [
  { id: 'dashboard',    title: 'ภาพรวมร้าน',        group: 'ภาพรวม',            icon: 'home' },
  { id: 'pos',          title: 'ขายหน้าร้าน',        group: 'งานประจำวัน',       icon: 'cart' },
  { id: 'queue',        title: 'คิว / นัดหมาย',      group: 'งานประจำวัน',       icon: 'calendar' },
  { id: 'jobs',         title: 'งาน / ออเดอร์',       group: 'งานประจำวัน',       icon: 'kanban' },
  { id: 'members',      title: 'ลูกค้า / สมาชิก',     group: 'งานประจำวัน',       icon: 'users' },
  { id: 'stock',        title: 'สต็อก & ต้นทุน',      group: 'สินค้า & เอกสาร',   icon: 'box' },
  { id: 'documents',    title: 'ใบเสร็จ / ภาษี',      group: 'สินค้า & เอกสาร',   icon: 'receipt' },
  { id: 'reports',      title: 'ยอดขาย & รายงาน',     group: 'วิเคราะห์',         icon: 'chart' },
  { id: 'automation',   title: 'แจ้งเตือนอัตโนมัติ',  group: 'ระบบ',              icon: 'bell' },
  { id: 'settings',     title: 'ตั้งร้าน & ทีมงาน',   group: 'ระบบ',              icon: 'settings' },
  { id: 'integrations', title: 'เชื่อมต่อระบบ',      group: 'ระบบ',              icon: 'plug' }
];
const STAFF_HIDDEN = ['settings', 'integrations'];

const $ = (s, r = document) => r.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c =>
  ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const money = n => '฿' + Math.round(Number(n) || 0).toLocaleString('th-TH');
const fmt = n => (Number(n) || 0).toLocaleString('th-TH', { maximumFractionDigits: 0 });
const thaiDate = (d = new Date()) => d.toLocaleDateString('th-TH', { day: 'numeric', month: 'short', year: 'numeric' });

let icon = () => '';
let store = null, state = null, currentId = null;

const bizIdFromUrl = () => {
  const q = new URLSearchParams(location.search).get('biz');
  if (q && BIZ[q]) return q;
  return localStorage.getItem('os.biz') || 'cafe';
};

function paintBiz(biz) {
  const r = document.documentElement;
  r.dataset.biz = biz.id;
  r.style.setProperty('--accent', biz.accent);
  r.style.setProperty('--accent-ink', biz.accentInk);
  r.style.setProperty('--accent-soft', biz.accentSoft);
  localStorage.setItem('os.biz', biz.id);
}

/* ---------------- chrome ---------------- */
function chrome(biz) {
  const groups = [...new Set(MODULES.map(m => m.group))];
  const nav = groups.map(g => `
    <div class="side__lbl">${esc(g)}</div>
    ${MODULES.filter(m => m.group === g).map(m => `
      <button data-go="${m.id}" ${state.role === 'staff' && STAFF_HIDDEN.includes(m.id) ? 'data-locked="1"' : ''}>
        ${icon(m.icon)}<span>${esc(m.title)}</span>
      </button>`).join('')}
  `).join('');

  return `
  <aside class="side" aria-label="เมนูระบบ">
    <div class="side__top">
      <span class="side__mark">${icon('store')}</span>
      <span class="side__name">ONESYSTEM<small>ระบบร้านครบวงจร</small></span>
    </div>
    <div class="side__shop">
      <span class="avatar" style="background:rgba(255,255,255,.12);color:#fff">${icon('store')}</span>
      <span><b>${esc(biz.shop)}</b><small>${esc(biz.branch)}</small></span>
    </div>
    <nav class="side__nav">${nav}</nav>
    <div class="side__foot">
      <a href="../index.html" style="color:#9FB0CF">← กลับหน้าเว็บขาย</a>
    </div>
  </aside>

  <div class="main">
    <header class="topbar">
      <button class="btn btn--ghost btn--sm" id="btnMenu" aria-label="เปิดเมนู">${icon('menu')}</button>
      <span class="topbar__title" id="tbTitle">ภาพรวมร้าน</span>
      <span class="demo-flag" title="ข้อมูลตัวอย่างสำหรับสาธิต">${icon('alert')} เดโม · ข้อมูลตัวอย่าง</span>
      <span class="spacer"></span>
      <label class="row" style="gap:.35rem">
        <span class="micro muted nowrap">ธุรกิจ</span>
        <select class="select" id="bizSwitch" style="min-height:34px;padding:.25rem .5rem;font-size:.84rem;width:auto">
          ${BIZ_LIST.map(b => `<option value="${b.id}" ${b.id === biz.id ? 'selected' : ''}>${esc(b.label)}</option>`).join('')}
        </select>
      </label>
      <label class="row" style="gap:.35rem">
        <span class="micro muted nowrap">บทบาท</span>
        <select class="select" id="roleSwitch" style="min-height:34px;padding:.25rem .5rem;font-size:.84rem;width:auto">
          <option value="owner" ${state.role === 'owner' ? 'selected' : ''}>เจ้าของร้าน</option>
          <option value="staff" ${state.role === 'staff' ? 'selected' : ''}>พนักงาน</option>
        </select>
      </label>
      <os-theme></os-theme>
      <button class="btn btn--sm" id="btnReset" title="คืนข้อมูลตัวอย่างเริ่มต้น">${icon('reset')} รีเซ็ต</button>
    </header>
    <main class="screen" id="screen" tabindex="-1"></main>
  </div>`;
}

function activeNav(id) {
  document.querySelectorAll('.side [data-go]').forEach(b => {
    if (b.dataset.go === id) b.setAttribute('aria-current', 'true');
    else b.removeAttribute('aria-current');
  });
  const m = MODULES.find(x => x.id === id);
  const t = document.getElementById('tbTitle');
  if (t && m) t.textContent = m.title;
}

/* ---------------- env ---------------- */
function makeEnv() {
  const biz = BIZ[state.bizId] || BIZ.cafe;
  return {
    state,
    biz: Object.assign({}, biz, { products: state.products, members: state.members }),
    money, fmt, esc, thaiDate,
    go: id => { location.hash = '#/' + id; },
    img: f => '../assets/img/' + f,
    toast,
    modal, closeModal,
    save: () => store && store.save(),
    refresh: () => route(true)
  };
}

let toastTimer = 0;
function toast(msg) {
  const el = $('#toast');
  if (!el) return;
  el.textContent = msg;
  el.classList.add('on');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('on'), 2400);
}

function modal({ title = '', body = '', footer = '', wide = false }) {
  const m = $('#modal');
  if (!m) return;
  m.innerHTML = `
    <div class="modal__box ${wide ? 'modal__box--wide' : ''}" role="dialog" aria-modal="true" aria-label="${esc(title)}">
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
  if (!m) return;
  m.hidden = true;
  m.innerHTML = '';
  document.body.style.overflow = '';
}

/* ---------------- router ---------------- */
async function route(force) {
  const raw = location.hash.replace(/^#\/?/, '').split('?')[0];
  const id = MODULES.some(m => m.id === raw) ? raw : 'dashboard';
  const meta = MODULES.find(m => m.id === id);
  const screen = $('#screen');
  if (!screen) return;
  currentId = id;
  activeNav(id);
  /* เลื่อนเมนูให้เห็นรายการที่เลือก เมื่อเมนูยาวเกินจอ */
  const navEl = document.querySelector('.side__nav');
  const actBtn = navEl && navEl.querySelector('[data-go="' + id + '"]');
  if (navEl && actBtn) {
    const top = actBtn.offsetTop - navEl.clientHeight + actBtn.offsetHeight + 16;
    if (actBtn.offsetTop > navEl.scrollTop + navEl.clientHeight - 44) navEl.scrollTop = top;
  }
  document.title = meta.title + ' · ONESYSTEM';

  if (state.role === 'staff' && STAFF_HIDDEN.includes(id)) {
    screen.innerHTML = `<div class="card"><div class="card__b empty">
      <b>หน้านี้สำหรับเจ้าของร้าน</b>
      <span>สลับบทบาทเป็น “เจ้าของร้าน” ที่มุมขวาบนเพื่อดูหน้านี้</span>
      <button class="btn btn--pri btn--sm" data-go="dashboard">กลับภาพรวม</button></div></div>`;
    return;
  }

  let mod = null;
  try { mod = await import('./views/' + id + '.js'); } catch (e) { mod = null; }

  if (!mod || typeof mod.render !== 'function') {
    screen.innerHTML = `<div class="card"><div class="card__b empty">
      <b>${esc(meta.title)} — กำลังประกอบ</b>
      <span>โมดูลนี้ยังไม่ถูกติดตั้งในชุดนี้</span>
      <button class="btn btn--sm" data-go="dashboard">กลับภาพรวม</button></div></div>`;
    return;
  }

  const env = makeEnv();
  screen.innerHTML = mod.render(env);
  screen.classList.remove('view-enter');
  void screen.offsetWidth;
  screen.classList.add('view-enter');
  if (mod.mount) mod.mount(screen, env);
  const y = Number(sessionStorage.getItem('os.y') || 0);
  sessionStorage.removeItem('os.y');
  window.scrollTo(0, force ? window.scrollY : 0);
}

/* ---------------- boot ---------------- */
async function boot() {
  try { icon = (await import('./icons.js')).icon || icon; } catch (e) { /* ไม่มีชุดไอคอนก็ใช้ข้อความล้วน */ }

  const bizId = bizIdFromUrl();
  try {
    const m = await import('./store.js');
    store = m.createStore(bizId);
    state = store.state;
  } catch (e) {
    console.error('store ยังไม่พร้อม', e);
    document.getElementById('app').innerHTML =
      '<div class="empty" style="padding:4rem 1rem"><b>ระบบยังประกอบไม่เสร็จ</b><span>ไม่พบ store.js</span></div>';
    return;
  }

  const biz = BIZ[state.bizId] || BIZ[bizId] || BIZ.cafe;
  paintBiz(biz);
  document.getElementById('app').innerHTML = chrome(biz);
  route();

  window.addEventListener('hashchange', () => { sessionStorage.setItem('os.y', '0'); route(); });

  document.addEventListener('click', e => {
    const go = e.target.closest('[data-go]');
    if (go) {
      e.preventDefault();
      if (go.dataset.locked) { toast('หน้านี้เห็นได้เฉพาะเจ้าของร้าน'); return; }
      if (e.target.closest('.side') && window.innerWidth <= 900) shell.dataset.menu = 'closed';
      location.hash = '#/' + go.dataset.go;
      return;
    }
    if (e.target.closest('[data-close]')) { closeModal(); return; }
    if (e.target.closest('#btnMenu')) {
      const sh = document.getElementById('shell');
      sh.dataset.menu = sh.dataset.menu === 'open' ? 'closed' : 'open';
      return;
    }
    if (e.target.closest('#btnReset')) {
      modal({
        title: 'รีเซ็ตเดโม',
        body: '<p class="small">ข้อมูลที่แก้ไว้ในเครื่องนี้จะกลับเป็นชุดตัวอย่างเริ่มต้น — ไม่มีอะไรถูกส่งออกไปที่ไหน</p>',
        footer: `<button class="btn btn--pri" id="doReset">ยืนยันรีเซ็ต</button>
                 <button class="btn" data-close>ยกเลิก</button>`
      });
      document.getElementById('doReset').onclick = () => {
        store.reset(); paintBiz(BIZ[state.bizId] || BIZ.cafe);
        closeModal(); route(true); toast('รีเซ็ตเดโมแล้ว');
      };
      return;
    }
  });

  document.addEventListener('change', e => {
    if (e.target.id === 'bizSwitch') {
      const id = e.target.value;
      store.setBiz(id);
      location.search = '?biz=' + id;
      return;
    }
    if (e.target.id === 'roleSwitch') {
      state.role = e.target.value;
      store.save();
      document.getElementById('app').innerHTML = chrome(BIZ[state.bizId] || BIZ.cafe);
      route(true);
      toast(state.role === 'staff' ? 'มุมมองพนักงาน: ซ่อนหน้าตั้งค่า' : 'มุมมองเจ้าของร้าน');
    }
  });

  document.addEventListener('keydown', e => { if (e.key === 'Escape') closeModal(); });
}

const shell = document.getElementById('shell');
boot();
