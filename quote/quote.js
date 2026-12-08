/* quote.js — ใบสั่งงาน + ประเมินงบ (เจ้าของ: หัวหน้าแชต) */
import { BIZ, BIZ_LIST } from '../app/biz-config.js';

/* ---------- ตัวเลขตั้งต้น (ตัวอย่าง — แก้ที่เดียว) ---------- */
const RATE = {
  base: 15000,          // เว็บร้าน + หลังบ้านพื้นฐาน
  modMin: 2500, modMax: 3500,   // ต่อโมดูลเพิ่ม
  branch: 4500,         // ต่อสาขาเพิ่ม
  userPack: 1500,       // ต่อผู้ใช้ 5 คน
  rush: 0.2             // งานด่วน +20%
};

const MODS = [
  { id: 'dashboard', name: 'ภาพรวมร้าน', desc: 'ยอดขายวันนี้ · กำไร · ของใกล้หมด', core: true },
  { id: 'pos', name: 'ขายหน้าร้าน', desc: 'ขาย ตัดสต็อก ออกใบเสร็จ', core: true },
  { id: 'stock', name: 'สต็อก & ต้นทุน', desc: 'ต้นทุน กำไรต่อชิ้น', core: true },
  { id: 'documents', name: 'ใบเสร็จ / ภาษี', desc: 'ใบกำกับภาษีเต็มรูป พิมพ์ได้', core: true },
  { id: 'queue', name: 'คิว / นัดหมาย', desc: 'ตารางคิว กดช่องว่างเพื่อจอง' },
  { id: 'jobs', name: 'งาน / ออเดอร์', desc: 'บอร์ด 4 สถานะ' },
  { id: 'members', name: 'ลูกค้า / สมาชิก', desc: 'ประวัติ คะแนน ระดับสมาชิก' },
  { id: 'reports', name: 'ยอดขาย & รายงาน', desc: '7/30 วัน ส่งออก CSV' },
  { id: 'automation', name: 'แจ้งเตือนอัตโนมัติ', desc: 'กฎ LINE 5 ข้อ' },
  { id: 'settings', name: 'ตั้งร้าน & ทีมงาน', desc: 'สาขา ภาษี สิทธิ์ทีม' },
  { id: 'integrations', name: 'เชื่อมต่อระบบ', desc: 'LINE, Sheets, PromptPay' }
];
const CHANNELS = [
  { id: 'web', name: 'เว็บร้าน', desc: 'บังคับมีอยู่แล้ว', on: true, min: 0, max: 0 },
  { id: 'line', name: 'LINE OA / แชท', desc: 'ทักแชท สั่งซื้อ แจ้งเตือน', min: 4500, max: 4500 },
  { id: 'sheet', name: 'Google Sheets', desc: 'ข้อมูลออกเป็นตาราง', min: 3500, max: 3500 },
  { id: 'app', name: 'แอปมือถือ', desc: 'ติดตั้งบนเครื่องลูกค้า', min: 12000, max: 12000 }
];

const $ = s => document.querySelector(s);
const money = n => '฿' + Math.round(n).toLocaleString('th-TH');
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const round1k = n => Math.round(n / 1000) * 1000;

const state = {
  biz: 'cafe', mods: new Set(MODS.filter(m => m.core).map(m => m.id)),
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
    <label class="pick ${m.core ? 'pick--core' : ''}">
      <input type="checkbox" value="${m.id}" ${state.mods.has(m.id) ? 'checked' : ''} ${m.core ? 'disabled' : ''}>
      <span><b>${esc(m.name)}${m.core ? ' · รวมในราคาเริ่มต้น' : ''}</b><span>${esc(m.desc)}</span></span>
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
  const extra = [...state.mods].filter(id => !MODS.find(m => m.id === id)?.core).length;
  let min = RATE.base + extra * RATE.modMin;
  let max = RATE.base + extra * RATE.modMax;

  const extraBranch = Math.max(0, state.branch - 1);
  min += extraBranch * RATE.branch; max += extraBranch * RATE.branch;

  const extraUsers = Math.max(0, Math.ceil((state.users - 3) / 5));
  min += extraUsers * RATE.userPack; max += extraUsers * RATE.userPack;

  CHANNELS.filter(c => state.chan.has(c.id) && !c.on).forEach(c => { min += c.min; max += c.max; });

  if (state.rush) { min *= 1 + RATE.rush; max *= 1 + RATE.rush; }

  let weeks = 2 + Math.ceil(extra / 3);
  if (state.chan.has('app')) weeks += 2;
  if (state.branch > 1) weeks += 1;

  return { min: round1k(min), max: round1k(max), weeks, extra };
}

function render() {
  const c = calc();
  const b = BIZ[state.biz];
  const chanNames = [...state.chan].map(id => CHANNELS.find(x => x.id === id).name);
  $('#sBiz').textContent = b.label;
  $('#sMods').textContent = state.mods.size + ' / ' + MODS.length;
  $('#sScale').textContent = state.branch + ' / ' + state.users;
  $('#sChan').textContent = chanNames.join(', ');
  $('#sWeeks').textContent = c.weeks + ' สัปดาห์' + (state.rush ? ' (ด่วน)' : '');
  $('#sPrice').textContent = money(c.min) + ' – ' + money(c.max);
  $('#branchVal').textContent = state.branch;
  $('#usersVal').textContent = state.users;
  $('#makeBrief').disabled = !state.shop.trim();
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
  const modNames = MODS.filter(m => state.mods.has(m.id)).map(m => m.name);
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
    'โมดูลที่เลือก (' + modNames.length + '):',
    modNames.map((n, i) => '  ' + (i + 1) + '. ' + n).join('\n'),
    '',
    'ขนาด: ' + state.branch + ' สาขา · ' + state.users + ' ผู้ใช้',
    'ช่องทาง: ' + chanNames.join(', '),
    'ระยะเวลาประเมิน: ' + c.weeks + ' สัปดาห์' + (state.rush ? ' (งานด่วน)' : ''),
    'งบประมาณประเมิน: ' + money(c.min) + ' – ' + money(c.max),
    '',
    state.note ? 'หมายเหตุ: ' + state.note : '',
    '────────────────────────',
    'ตัวเลขนี้เป็นการประเมินเพื่อคุยงบ ไม่ใช่ใบเสนอราคา',
    'ทีมงานจะยืนยันราคาจริงหลังคุยรายละเอียดและดูข้อมูลร้านจริง'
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
