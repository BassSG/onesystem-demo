/* quote.js — ใบสั่งงาน + ประเมินงบ (เจ้าของ: หัวหน้าแชต) */
import { BIZ, BIZ_LIST } from '../app/biz-config.js';
import { PRODUCTS } from '../data/products.js';

/* ---------- ตัวเลขตั้งต้น (ตัวอย่าง — แก้ที่เดียว) ---------- */
const RATE = {
  taskBuffer: 300,      // เผื่อปรับรายละเอียดเล็กน้อยต่องาน
  branch: 300,          // ต่อสาขาเพิ่ม
  userPack: 200,        // ต่อผู้ใช้ 5 คน
  rush: 0.2             // งานด่วน +20%
};

const MODS = PRODUCTS.map(p => ({ id: p.id, name: p.name, desc: p.starterScope, price: p.price }));
const CHANNELS = [
  { id: 'web', name: 'เว็บร้าน', desc: 'บังคับมีอยู่แล้ว', on: true, min: 0, max: 0 },
  { id: 'line', name: 'LINE OA / แชท', desc: 'ตั้งค่าการแจ้งเตือน 1 จุด', min: 300, max: 800 },
  { id: 'sheet', name: 'Google Sheets', desc: 'ส่งข้อมูล 1 ชุด', min: 300, max: 800 },
  { id: 'app', name: 'แอปมือถือ', desc: 'ปรับการใช้งานบนมือถือ 1 จุด', min: 500, max: 1200 }
];

const $ = s => document.querySelector(s);
const money = n => '฿' + Math.round(n).toLocaleString('th-TH');
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const round10 = n => Math.ceil(n / 10) * 10;

const state = {
  biz: 'cafe', mods: new Set(),
  branch: 1, users: 3, rush: false,
  chan: new Set(['web']),
  shop: '', name: '', contact: '', note: ''
};

/* ---------- วาด ---------- */
function drawBiz() {
  $('#bizPicks').innerHTML = BIZ_LIST.map(b => `
    <label class="pick">
      <input type="radio" name="biz" value="${b.id}" ${state.biz === b.id ? 'checked' : ''}>
      <span><b>${esc(b.label)}</b><span>${esc(b.pitch)}</span></span>
    </label>`).join('');
}

function drawMods() {
  $('#modPicks').innerHTML = MODS.map(m => `
    <label class="pick">
      <input type="checkbox" value="${m.id}" ${state.mods.has(m.id) ? 'checked' : ''}>
      <span><b>${esc(m.name)} · เริ่ม ${money(m.price)}</b><span>${esc(m.desc)}</span></span>
    </label>`).join('');
}

function drawChan() {
  $('#chanPicks').innerHTML = CHANNELS.map(c => `
    <label class="pick ${c.on ? 'pick--core' : ''}">
      <input type="checkbox" value="${c.id}" ${state.chan.has(c.id) ? 'checked' : ''} ${c.on ? 'disabled' : ''}>
      <span><b>${esc(c.name)}</b><span>${esc(c.desc)}</span></span>
    </label>`).join('');
}

/* ---------- คำนวณ ---------- */
function calc() {
  const selected = MODS.filter(m => state.mods.has(m.id));
  let min = selected.reduce((sum, m) => sum + m.price, 0);
  let max = min + selected.length * RATE.taskBuffer;

  const extraBranch = Math.max(0, state.branch - 1);
  min += extraBranch * RATE.branch; max += extraBranch * RATE.branch;

  const extraUsers = Math.max(0, Math.ceil((state.users - 3) / 5));
  min += extraUsers * RATE.userPack; max += extraUsers * RATE.userPack;

  CHANNELS.filter(c => state.chan.has(c.id) && !c.on).forEach(c => { min += c.min; max += c.max; });

  if (state.rush) { min *= 1 + RATE.rush; max *= 1 + RATE.rush; }

  const channelCount = CHANNELS.filter(c => state.chan.has(c.id) && !c.on).length;
  const hoursMin = selected.length ? selected.length * 2 : 0;
  const hoursMax = selected.length ? selected.length * 4 + extraBranch * 2 + extraUsers + channelCount * 2 : 0;

  return { min: round10(min), max: round10(max), hoursMin, hoursMax, count: selected.length };
}

function render() {
  const c = calc();
  const b = BIZ[state.biz];
  const chanNames = [...state.chan].map(id => CHANNELS.find(x => x.id === id).name);
  $('#sBiz').textContent = b.label;
  $('#sMods').textContent = state.mods.size + ' / ' + MODS.length;
  $('#sScale').textContent = state.branch + ' / ' + state.users;
  $('#sChan').textContent = chanNames.join(', ');
  $('#sWeeks').textContent = c.count ? `${c.hoursMin}–${c.hoursMax} ชั่วโมง${state.rush ? ' · งานด่วน' : ''}` : 'เลือกงานก่อน';
  $('#sPrice').textContent = c.count ? money(c.min) + ' – ' + money(c.max) : 'เลือกรายการเพื่อดูราคา';
  $('#branchVal').textContent = state.branch;
  $('#usersVal').textContent = state.users;
  $('#makeBrief').disabled = !state.shop.trim() || !c.count;
}

/* ---------- ใบสรุปงาน ---------- */
function codeOf() {
  const d = new Date();
  const ymd = String(d.getFullYear()).slice(2) + String(d.getMonth() + 1).padStart(2, '0') + String(d.getDate()).padStart(2, '0');
  let seq = Number(localStorage.getItem('os.quoteSeq') || 0) + 1;
  localStorage.setItem('os.quoteSeq', String(seq));
  return 'OS-' + ymd + '-' + String(seq).padStart(3, '0');
}

function briefText(code) {
  const c = calc();
  const b = BIZ[state.biz];
  const selected = MODS.filter(m => state.mods.has(m.id));
  const chanNames = [...state.chan].map(id => CHANNELS.find(x => x.id === id).name);
  const lines = [
    'ใบสรุปงาน (ตัวอย่าง) — ONESYSTEM',
    '────────────────────────',
    'รหัสงาน: ' + code,
    'วันที่: ' + new Date().toLocaleDateString('th-TH', { day: 'numeric', month: 'long', year: 'numeric' }),
    'ประเภทธุรกิจ: ' + b.label,
    'ชื่อร้าน: ' + (state.shop || '-'),
    'ผู้ติดต่อ: ' + (state.name || '-') + (state.contact ? ' · ' + state.contact : ''),
    '',
    'งานที่เลือก (' + selected.length + '):',
    selected.map((m, i) => '  ' + (i + 1) + '. ' + m.name + ' — เริ่ม ' + money(m.price) + ' · ' + m.desc).join('\n'),
    '',
    'ขนาด: ' + state.branch + ' สาขา · ' + state.users + ' ผู้ใช้',
    'ช่องทาง: ' + chanNames.join(', '),
    'เวลาทำงานโดยประมาณ: ' + c.hoursMin + '–' + c.hoursMax + ' ชั่วโมง' + (state.rush ? ' (งานด่วน)' : ''),
    'งบประมาณประเมิน: ' + money(c.min) + ' – ' + money(c.max),
    '',
    state.note ? 'หมายเหตุ: ' + state.note : '',
    '────────────────────────',
    'ราคาเริ่มต้นต่อรายการครอบคลุมงานย่อยตามขอบเขตที่แสดง',
    'ทีมงานจะยืนยันขอบเขต เวลา และราคาจริงก่อนเริ่มงาน'
  ];
  return lines.filter(l => l !== undefined).join('\n').replace(/\n{3,}/g, '\n\n');
}

function openModal(code, text) {
  const m = $('#modal');
  m.innerHTML = `
    <div class="modal__box modal__box--wide" role="dialog" aria-modal="true" aria-label="ใบสรุปงาน">
      <div class="modal__h"><h3>ใบสรุปงาน · ${esc(code)}</h3>
        <button class="btn btn--ghost btn--sm" data-close aria-label="ปิด">✕</button></div>
      <div class="modal__b"><div class="brief" id="briefBox">${esc(text)}</div>
        <p class="hint" style="margin-top:.7rem">คัดลอกข้อความนี้ส่งให้ทีมงาน พร้อมรหัสงาน แล้วรับใบเสนอราคาจริงกลับไปได้เลย</p></div>
      <div class="modal__f">
        <button class="btn btn--pri" id="copyBrief">คัดลอกข้อความ</button>
        <button class="btn" id="dlBrief">ดาวน์โหลด .txt</button>
        <button class="btn" data-close>ปิด</button>
      </div>
    </div>`;
  m.hidden = false;
  document.body.style.overflow = 'hidden';
  $('#copyBrief').onclick = async () => {
    try {
      await navigator.clipboard.writeText(text);
      toast('คัดลอกแล้ว — เอาไปวางใน LINE ได้เลย');
    } catch (e) {
      const ta = document.createElement('textarea');
      ta.value = text; document.body.appendChild(ta); ta.select();
      document.execCommand('copy'); ta.remove();
      toast('คัดลอกแล้ว');
    }
  };
  $('#dlBrief').onclick = () => {
    const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'ใบสรุปงาน-' + code + '.txt';
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
    toast('ดาวน์โหลดแล้ว');
  };
  m.querySelector('[data-close]').onclick = closeModal;
}

function closeModal() {
  const m = $('#modal');
  m.hidden = true; m.innerHTML = '';
  document.body.style.overflow = '';
}

let toastTimer = 0;
function toast(msg) {
  const el = $('#toast');
  el.textContent = msg; el.classList.add('on');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('on'), 2400);
}

/* ---------- ผูกเหตุการณ์ ---------- */
document.addEventListener('change', e => {
  const t = e.target;
  if (t.name === 'biz') { state.biz = t.value; render(); }
  if (t.type === 'checkbox' && t.closest('#modPicks')) {
    t.checked ? state.mods.add(t.value) : state.mods.delete(t.value);
    render();
  }
  if (t.type === 'checkbox' && t.closest('#chanPicks')) {
    t.checked ? state.chan.add(t.value) : state.chan.delete(t.value);
    render();
  }
  if (t.id === 'rush') { state.rush = t.checked; render(); }
});

document.addEventListener('input', e => {
  const t = e.target;
  if (t.id === 'fShop') state.shop = t.value;
  if (t.id === 'fName') state.name = t.value;
  if (t.id === 'fContact') state.contact = t.value;
  if (t.id === 'fNote') state.note = t.value;
  if (t.id === 'fShop') render();
});

document.addEventListener('click', e => {
  const step = e.target.closest('.stepper button');
  if (step) {
    const kind = step.closest('.stepper').dataset.step;
    const d = Number(step.dataset.d);
    if (kind === 'branch') state.branch = Math.min(20, Math.max(1, state.branch + d));
    if (kind === 'users') state.users = Math.min(200, Math.max(1, state.users + d));
    render();
    return;
  }
  if (e.target.closest('#pickAll')) {
    MODS.forEach(m => state.mods.add(m.id));
    drawMods(); render();
    return;
  }
  if (e.target.closest('#makeBrief')) {
    const code = codeOf();
    openModal(code, briefText(code));
    return;
  }
  if (e.target.closest('[data-close]')) { closeModal(); return; }
});

document.addEventListener('keydown', e => { if (e.key === 'Escape') closeModal(); });

/* ---------- เริ่ม ---------- */
/* ?m=<id> = มาจากหน้าสินค้า ให้เลือกโมดูลนั้นไว้ก่อน */
const wanted = new URLSearchParams(location.search).get('m');
if (wanted && MODS.some(x => x.id === wanted)) {
  state.mods.add(wanted);
  const m = MODS.find(x => x.id === wanted);
  if (m && m.name) document.title = 'ใบสั่งงาน · ' + m.name + ' — ONESYSTEM';
}

drawBiz(); drawMods(); drawChan(); render();
