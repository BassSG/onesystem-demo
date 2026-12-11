/* build-products.mjs — สร้างหน้าร้านค้า (index.html) และหน้าสินค้า 10 หน้า (p/<id>/)
   ใช้: node tools/build-products.mjs */
import { mkdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { PRODUCTS, BUNDLE } from '../data/products.js';
import { INDUSTRIES } from '../data/industries.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const money = n => '฿' + n.toLocaleString('th-TH');

const FAVICON = `<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Crect width='32' height='32' rx='8' fill='%230B1220'/%3E%3Cpath d='M7 11.5 16 7l9 4.5v9L16 25l-9-4.5v-9Z' fill='none' stroke='%23F0D49D' stroke-width='2'/%3E%3Cpath d='M7 11.5 16 16l9-4.5M16 16v9' fill='none' stroke='%23F0D49D' stroke-width='2'/%3E%3C/svg%3E">`;

const HEAD = (title, desc, up = '', extraHead = '') => `<!doctype html>
<html lang="th">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title}</title>
<meta name="description" content="${desc}">
<meta name="theme-color" content="#0B1220">
<link rel="stylesheet" href="${up}assets/common.css">
<link rel="stylesheet" href="${up}assets/landing.css">
<link rel="stylesheet" href="${up}assets/motion.css">
<link rel="stylesheet" href="${up}assets/theme.css">
${extraHead}${extraHead ? '\n' : ''}<script src="${up}assets/theme.js"></script>
<script defer src="${up}assets/motion.js"></script>
</head>
<body>`;

const NAV = (up = '', withContact = false) => `
<header class="lpnav${withContact ? ' lpnav--home' : ''}">
  <div class="lp lpnav__in">
    <a class="lpnav__brand" href="${up}index.html">
      <span class="lpnav__mark">${ICON('box', 16)}</span> ONESYSTEM
    </a>
    <nav class="lpnav__links" aria-label="เมนูหลัก">
      <a href="${up}index.html#products">ระบบทั้งหมด</a>
      <a href="${up}index.html#industries">ตามธุรกิจ</a>
      <a href="${up}index.html#bundle">เริ่มทีละงาน</a>
      <a href="${up}quote/">ใบสั่งงาน</a>
      <a href="${up}app/">ระบบเต็ม</a>
    </nav>${withContact ? LINE_CONTACT : ''}
    <os-theme></os-theme>
    <a class="btn btn--pri btn--sm" href="${up}quote/">ขอใบเสนอราคา</a>
  </div>
</header>`;

const FOOT = (up = '') => `
<footer class="lfoot">
  <div class="lp lfoot__in">
    <div>
      <div class="lpnav__brand" style="font-size:.95rem">
        <span class="lpnav__mark" style="width:26px;height:26px;border-radius:8px">${ICON('box', 14)}</span> ONESYSTEM
      </div>
      <p style="margin-top:.5rem;max-width:32rem">10 ระบบสำหรับร้านค้าไทย — ซื้อเฉพาะที่ต้องใช้ หรือเอาไปทั้งชุด
        ข้อมูลตัวอย่างทั้งหมดอยู่ในเครื่องผู้เปิด ไม่มีอะไรถูกส่งออกไปที่อื่น</p>
    </div>
    <div class="stack--sm">
      <b class="strong" style="color:var(--ink)">ระบบ</b>
      ${PRODUCTS.slice(0, 5).map(p => `<a href="${up}p/${p.id}/">${p.short}</a>`).join('')}
    </div>
    <div class="stack--sm">
      <b class="strong" style="color:var(--ink)">&nbsp;</b>
      ${PRODUCTS.slice(5).map(p => `<a href="${up}p/${p.id}/">${p.short}</a>`).join('')}
    </div>
  </div>
</footer>
</body>
</html>`;

const ICONS = {
  cart: '<path d="M3 4h2l2.4 11h10L20 7H6"/><circle cx="9" cy="19" r="1.6"/><circle cx="17" cy="19" r="1.6"/>',
  calendar: '<rect x="3.5" y="5" width="17" height="15.5" rx="2.5"/><path d="M3.5 10h17M8 3v4M16 3v4"/>',
  kanban: '<rect x="3.5" y="4" width="5" height="16" rx="1.6"/><rect x="10" y="4" width="5" height="10" rx="1.6"/><rect x="16.5" y="4" width="4" height="13" rx="1.6"/>',
  users: '<circle cx="9" cy="8" r="3.2"/><path d="M3 20c0-3.3 2.7-5.4 6-5.4s6 2.1 6 5.4"/><path d="M16 5.5a3 3 0 0 1 0 5.6M17.5 20c0-2.4-.8-4.2-2-5.2"/>',
  box: '<path d="M3 7.5 12 3l9 4.5v9L12 21l-9-4.5v-9Z"/><path d="M3 7.5 12 12l9-4.5M12 12v9"/>',
  receipt: '<path d="M6 3h12v18l-3-2-3 2-3-2-3 2V3Z"/><path d="M9.5 8h5M9.5 12h5M9.5 16h3"/>',
  chart: '<path d="M4 20V4"/><path d="M4 20h16"/><path d="M8 16v-4M12.5 16V8M17 16v-6"/>',
  bell: '<path d="M6 10a6 6 0 1 1 12 0c0 4 1.6 5.4 2 5.8H4c.4-.4 2-1.8 2-5.8Z"/><path d="M10 19a2 2 0 0 0 4 0"/>',
  settings: '<circle cx="12" cy="12" r="3"/><path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5.2 5.2l2.1 2.1M16.7 16.7l2.1 2.1M18.8 5.2l-2.1 2.1M7.3 16.7l-2.1 2.1"/>',
  plug: '<path d="M9 3v6M15 3v6"/><path d="M6 9h12v3a6 6 0 0 1-12 0V9Z"/><path d="M12 18v3"/>',
  arrow: '<path d="M5 12h13M12.5 5.5 19 12l-6.5 6.5"/>',
  check: '<path d="m5 12.5 4.5 4.5L19 6.5"/>',
  phone: '<path d="M6.8 3.5h3.1l1.2 4.2-2.1 1.4a13.4 13.4 0 0 0 5.9 5.9l1.4-2.1 4.2 1.2v3.1a2.3 2.3 0 0 1-2.6 2.3C10.4 18.8 5.2 13.6 4.5 6.1a2.3 2.3 0 0 1 2.3-2.6Z"/>',
  expand: '<path d="M14 3h7v7M21 3l-8 8M10 21H3v-7M3 21l8-8"/>',
  x: '<path d="M6 6l12 12M18 6 6 18"/>'
};
const ICON = (n, s = 20) =>
  `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"
    stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[n] || ICONS.box}</svg>`;

/* LINE OA + เบอร์โทรของร้าน ใช้เฉพาะหน้าแรก (ไม่กระทบ NAV ของหน้าสินค้าเดิม) */
const LINE_PHONE_DISPLAY = '085-566-6744';
const LINE_PHONE_HREF = 'tel:0855666744';

const LINE_CONTACT = `
    <div class="lpnav__contact" aria-label="ช่องทางติดต่อร้าน">
      <button class="lpcontact lpcontact--line" type="button" data-line-open aria-haspopup="dialog" aria-controls="line-oa-modal" aria-expanded="false" aria-label="เปิด QR LINE OA เพื่อสแกนเพิ่มเพื่อน">
        <span class="lpcontact__qr"><img src="assets/line-oa-qr.png" width="574" height="574" alt="" loading="lazy"></span>
        <span class="lpcontact__copy"><b><span class="line-dot" aria-hidden="true"></span>LINE OA</b><small>สแกนเพิ่มเพื่อน</small></span>
        <span class="lpcontact__zoom" aria-hidden="true">${ICON('expand', 13)}</span>
      </button>
      <a class="lpcontact lpcontact--tel" href="${LINE_PHONE_HREF}" aria-label="โทร ${LINE_PHONE_DISPLAY}">
        <span class="lpcontact__ph" aria-hidden="true">${ICON('phone', 15)}</span>
        <span class="lpcontact__copy"><b>${LINE_PHONE_DISPLAY}</b><small>โทรสอบถาม</small></span>
      </a>
    </div>`;

const LINE_MODAL = `
<div class="line-oa-modal" id="line-oa-modal" role="dialog" aria-modal="true" aria-labelledby="line-oa-title" hidden>
  <div class="line-oa-modal__backdrop" data-line-close aria-hidden="true"></div>
  <div class="line-oa-modal__dialog">
    <button class="line-oa-modal__close" type="button" data-line-close aria-label="ปิดหน้าต่าง QR LINE OA">${ICON('x', 18)}</button>
    <div class="line-oa-modal__head">
      <span class="line-oa-modal__kicker"><span class="line-dot" aria-hidden="true"></span>LINE OA</span>
      <h2 id="line-oa-title">สแกน QR เพิ่มเพื่อน</h2>
      <p>เปิดแอป LINE แล้วสแกน QR ด้านล่างเพื่อคุยกับร้านโดยตรง</p>
    </div>
    <div class="line-oa-modal__qr"><img src="assets/line-oa-qr.png" width="574" height="574" alt="QR Code LINE OA ร้านนิติ รีดเรียบ"></div>
    <a class="line-oa-modal__tel" href="${LINE_PHONE_HREF}">
      <span class="line-oa-modal__telicon" aria-hidden="true">${ICON('phone', 18)}</span>
      <span><small>โทรสอบถามโดยตรง</small><b>${LINE_PHONE_DISPLAY}</b></span>
    </a>
    <p class="line-oa-modal__foot">กด Esc หรือคลิกพื้นหลังเพื่อปิด</p>
  </div>
</div>
<script defer src="assets/line-contact.js"></script>`;

/* ตราเฉพาะของทั้ง 10 ระบบ — ใช้รูปทรงสองชั้นและสีประจำโมดูลแทนไอคอนสำเร็จรูป */
const PRODUCT_MARKS = {
  pos: '<rect x="15" y="12" width="34" height="40" rx="9" fill="#282116" stroke="#F1D6A3" stroke-width="1.8"/><rect x="20" y="17" width="24" height="13" rx="3.5" fill="url(#accent-pos)"/><path d="M24 25h7l3-4h5" fill="none" stroke="#FFF5E3" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><rect x="20" y="35" width="7" height="7" rx="2" fill="#F1D6A3"/><rect x="29" y="35" width="7" height="7" rx="2" fill="#806A45"/><rect x="38" y="35" width="6" height="7" rx="2" fill="#806A45"/><path d="M24 47h16" stroke="#F1D6A3" stroke-width="2" stroke-linecap="round"/><circle cx="48" cy="15" r="5" fill="#F1D6A3"/><path d="m46.5 15 1 1 2-2" fill="none" stroke="#211B12" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/>',
  queue: '<rect x="13" y="15" width="38" height="36" rx="8" fill="#20232A" stroke="#DCE9F3" stroke-width="1.8"/><path d="M14 24h36" stroke="#9DBFD1" stroke-width="2"/><path d="M22 12v7M42 12v7" stroke="#F3D59B" stroke-width="3" stroke-linecap="round"/><rect x="19" y="30" width="10" height="6" rx="2" fill="#588EA7"/><rect x="33" y="30" width="12" height="6" rx="2" fill="#354F5B"/><rect x="19" y="40" width="8" height="6" rx="2" fill="#354F5B"/><circle cx="42" cy="43" r="8" fill="url(#accent-queue)" stroke="#EAF6FA" stroke-width="1.5"/><path d="M42 38v5l3 2" fill="none" stroke="#FFF" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/>',
  jobs: '<rect x="12" y="13" width="40" height="38" rx="8" fill="#26211C" stroke="#E9D1A4" stroke-width="1.8"/><path d="M12 23h40" stroke="#655943" stroke-width="1.5"/><circle cx="18" cy="18" r="1.3" fill="#F3D59B"/><circle cx="23" cy="18" r="1.3" fill="#B79660"/><rect x="18" y="28" width="10" height="6" rx="2" fill="#E0B86F"/><rect x="18" y="37" width="10" height="8" rx="2" fill="#59472C"/><rect x="32" y="28" width="12" height="9" rx="2" fill="#745F41"/><rect x="32" y="40" width="12" height="6" rx="2" fill="url(#accent-jobs)"/><path d="M46 31h2v14h-2" fill="none" stroke="#E9D1A4" stroke-width="1.6" stroke-linecap="round"/><path d="m45 27 3 3 3-3" fill="none" stroke="#F3D59B" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>',
  members: '<rect x="12" y="15" width="40" height="31" rx="7" fill="#27202B" stroke="#E6D6F1" stroke-width="1.8"/><path d="M13 24h38" stroke="#80689C" stroke-width="2"/><circle cx="24" cy="34" r="6" fill="url(#accent-members)"/><path d="M18 43c1-4 3-6 6-6s5 2 6 6" fill="#8C70A9"/><path d="M35 31h10M35 36h8" stroke="#E9DFF0" stroke-width="1.8" stroke-linecap="round"/><circle cx="44" cy="45" r="8" fill="#F0D29A" stroke="#FFF7E9" stroke-width="1.5"/><path d="m44 40 1.5 3 3.3.5-2.4 2.3.6 3.3-3-1.6-3 1.6.6-3.3-2.4-2.3 3.3-.5z" fill="#654C22"/>',
  stock: '<path d="m32 12 18 9v21l-18 10-18-10V21z" fill="#202923" stroke="#DCE9DC" stroke-width="1.8" stroke-linejoin="round"/><path d="m14 21 18 10 18-10M32 31v21" fill="none" stroke="#DCE9DC" stroke-width="1.8" stroke-linejoin="round"/><path d="m22 17 18 10v8l-8 5-18-10v-8z" fill="url(#accent-stock)" stroke="#F4E7C9" stroke-width="1.5" stroke-linejoin="round"/><path d="m22 17 10-5 18 9-10 6" fill="#E3BD7D" fill-opacity=".32" stroke="#F4E7C9" stroke-width="1.4" stroke-linejoin="round"/><circle cx="45" cy="44" r="5" fill="#F1D49D"/><path d="m43 44 1.5 1.5L47 42.5" fill="none" stroke="#263026" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>',
  documents: '<path d="M19 11h18l9 9v30H19z" fill="#27231D" stroke="#F0DDB8" stroke-width="1.8" stroke-linejoin="round"/><path d="M37 11v10h9" fill="#685539" stroke="#F0DDB8" stroke-width="1.6" stroke-linejoin="round"/><path d="M25 28h14M25 34h14M25 40h8" stroke="#E9DEC9" stroke-width="2" stroke-linecap="round"/><circle cx="42" cy="43" r="8" fill="url(#accent-documents)" stroke="#FFF3D8" stroke-width="1.4"/><path d="m38.5 43 2.2 2.2 4.8-5" fill="none" stroke="#FFF" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>',
  reports: '<path d="M15 48V16M15 48h36" fill="none" stroke="#E4E7F5" stroke-width="2" stroke-linecap="round"/><rect x="21" y="36" width="7" height="12" rx="2" fill="#6959A4"/><rect x="32" y="29" width="7" height="19" rx="2" fill="#8E80CE"/><rect x="43" y="23" width="7" height="25" rx="2" fill="url(#accent-reports)"/><path d="m21 31 10-7 8 2 11-11" fill="none" stroke="#F4D9A0" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"/><path d="M44 15h6v6" fill="none" stroke="#F4D9A0" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"/><circle cx="31" cy="24" r="2.2" fill="#F4D9A0"/>',
  automation: '<circle cx="17" cy="20" r="5" fill="#5C342B" stroke="#F3D9A1" stroke-width="1.6"/><circle cx="47" cy="18" r="5" fill="#5C342B" stroke="#F3D9A1" stroke-width="1.6"/><circle cx="32" cy="47" r="5" fill="#5C342B" stroke="#F3D9A1" stroke-width="1.6"/><path d="M22 20h7l6-2h7M20 24l9 16M44 23l-9 17" fill="none" stroke="#E7BE74" stroke-width="2" stroke-linecap="round"/><path d="m33 23-6 11h6l-2 8 8-12h-6l3-7z" fill="url(#accent-automation)" stroke="#FFF0CC" stroke-width="1.2" stroke-linejoin="round"/><circle cx="17" cy="20" r="1.5" fill="#FFF4D8"/><circle cx="47" cy="18" r="1.5" fill="#FFF4D8"/>',
  settings: '<path d="M12 28 16 17h32l4 11" fill="#765C35" stroke="#F1D6A3" stroke-width="1.8" stroke-linejoin="round"/><path d="M12 28h40v5a6 6 0 0 1-10 4 6 6 0 0 1-10 0 6 6 0 0 1-10 0 6 6 0 0 1-10-4z" fill="url(#accent-settings)" stroke="#FFF0D4" stroke-width="1.7" stroke-linejoin="round"/><path d="M17 38v13h30V38M27 51V41h10v10" fill="#29231B" stroke="#F1D6A3" stroke-width="1.8" stroke-linejoin="round"/><path d="m21 20 2 6M31 20v6M41 20l-2 6" stroke="#F9E6C2" stroke-width="1.8" stroke-linecap="round"/><circle cx="47" cy="15" r="5" fill="#F4D69D"/><path d="M47 12v6M44 15h6" stroke="#4A371D" stroke-width="1.4" stroke-linecap="round"/>',
  integrations: '<path d="M18 23 31 31M46 22 33 31M21 44l10-9M44 43l-10-8" fill="none" stroke="#DCD6F2" stroke-width="2.2" stroke-linecap="round"/><circle cx="16" cy="20" r="7" fill="#302547" stroke="#E8D9FF" stroke-width="1.8"/><circle cx="48" cy="19" r="7" fill="#302547" stroke="#E8D9FF" stroke-width="1.8"/><circle cx="18" cy="47" r="7" fill="#302547" stroke="#E8D9FF" stroke-width="1.8"/><circle cx="47" cy="46" r="7" fill="#302547" stroke="#E8D9FF" stroke-width="1.8"/><circle cx="32" cy="32" r="10" fill="url(#accent-integrations)" stroke="#FFF0D7" stroke-width="1.8"/><path d="M29 28v8M35 28v8M27 32h10M32 36v3" fill="none" stroke="#FFF" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/><circle cx="16" cy="20" r="2" fill="#F5D99F"/><circle cx="48" cy="19" r="2" fill="#F5D99F"/><circle cx="18" cy="47" r="2" fill="#F5D99F"/><circle cx="47" cy="46" r="2" fill="#F5D99F"/>'
};
const PRODUCT_MARK = (p, size = 56) => `<svg class="product-mark" width="${size}" height="${size}" viewBox="0 0 64 64" fill="none" aria-hidden="true" focusable="false">
  <defs>
    <linearGradient id="accent-${p.id}" x1="12" y1="10" x2="52" y2="54" gradientUnits="userSpaceOnUse"><stop stop-color="#F0D49D"/><stop offset="1" stop-color="${p.color}"/></linearGradient>
    <linearGradient id="panel-${p.id}" x1="8" y1="5" x2="57" y2="60" gradientUnits="userSpaceOnUse"><stop stop-color="#302A20"/><stop offset="1" stop-color="#11100E"/></linearGradient>
  </defs>
  <rect x="2" y="2" width="60" height="60" rx="18" fill="url(#panel-${p.id})" stroke="${p.color}" stroke-opacity=".8" stroke-width="1.4"/>
  <circle cx="49" cy="13" r="11" fill="${p.color}" fill-opacity=".12"/>
  ${PRODUCT_MARKS[p.id] || PRODUCT_MARKS.pos}
</svg>`;

/* ---------- หน้าสินค้า ---------- */
function productPage(p, i) {
  const UP = '../../';   /* จาก /p/<id>/ ต้องถอย 2 ชั้นถึงรากเว็บ */
  return HEAD(
    `${p.name} — ONESYSTEM`,
    `${p.promise} งานเล็กเริ่ม ${money(p.price)} — ลองเดโมได้ทันที ไม่ต้องสมัคร`,
    UP
  ) + NAV(UP) + `
<main>
  <section class="phero mesh grain" style="--pc:${p.color}">
    <div class="lp phero__in">
      <div>
        <a class="phero__back" href="${UP}index.html#products">${ICON('arrow', 14)} ระบบทั้งหมด</a>
        <div class="phero__eyebrow"><span class="phero__mark">${PRODUCT_MARK(p, 64)}</span><span>ระบบที่ ${i + 1} จาก ${PRODUCTS.length}</span></div>
        <h1>${p.name}</h1>
        <p class="phero__p">${p.promise}</p>
        <div class="phero__price">
          <span>งานย่อยเริ่มต้น · ประมาณ 2–4 ชั่วโมง</span><b>${money(p.price)}</b>
        </div>
        <div class="phero__cta">
          <a class="btn btn--pri btn--lg" href="${UP}demo/${p.demo}/?biz=cafe">ลองเดโมระบบนี้ ${ICON('arrow', 16)}</a>
          <a class="btn btn--ghost btn--lg" href="${UP}quote/?m=${p.id}">ขอใบเสนอราคา</a>
        </div>
        <p class="phero__note">ตัวอย่างขอบเขตงานเริ่มต้น: ${p.starterScope} งานที่ใช้เวลาหรือขอบเขตกว้างกว่านี้ จะสรุปราคาและเวลาก่อนเริ่ม</p>
      </div>
      <div class="pshot float--slow" data-tilt>
        <div class="pshot__bar"><span></span><span></span><span></span><i>${p.short}</i></div>
        <img src="${UP}assets/img/p-${p.id}.jpg" width="1280" height="800" loading="eager"
          alt="หน้าจอระบบ${p.name}ของ ONESYSTEM">
      </div>
    </div>
  </section>

  <section class="lpsec lp">
    <div class="pgrid2 reveal">
      <div class="ppain card">
        <div class="card__b">
          <span class="eyebrow">ปัญหาที่ระบบนี้แก้</span>
          <p class="ppain__q">“${p.pain}”</p>
        </div>
      </div>
      <div class="plist">
        <h2>ได้อะไรกลับไป</h2>
        <ul class="bullets">
          ${p.bullets.map(b => `<li>${ICON('check', 16)}<span>${b}</span></li>`).join('')}
        </ul>
      </div>
    </div>
  </section>

  <section class="lpsec lp" style="padding-top:0">
    <div class="lphead">
      <span class="eyebrow">ใครเจ็บตรงไหน</span>
      <h2>ปัญหาเดียวกัน แต่เจ็บคนละแบบ</h2>
      <p>ระบบนี้ถูกออกแบบจากปัญหาของคนในร้านจริง ไม่ใช่จากฟีเจอร์</p>
    </div>
    <div class="paingrid">
      ${p.pains.map(([role, text], pi) => `
        <div class="paincard lift reveal" style="--d:${pi * 90}ms">
          <span class="paincard__r">${role}</span>
          <p>${text}</p>
        </div>`).join('')}
    </div>
  </section>

  <section class="lpsec lp" style="padding-top:0">
    <div class="outgrid reveal">
      ${p.outcomes.map(([n, label]) => `
        <div class="out">
          <b>${n}</b>
          <span>${label}</span>
        </div>`).join('')}
    </div>
    <div class="replaces">
      <span class="replaces__k">แทนที่ของเดิม</span>
      ${p.replaces.map(r => `<span class="chip2">${r}</span>`).join('')}
    </div>
  </section>

  <section class="lpsec lp" style="padding-top:0">
    <div class="lphead">
      <span class="eyebrow">ต่อยอดได้อีก</span>
      <h2>เริ่มจากระบบเดียว แล้วค่อยขยาย</h2>
      <p>ลูกค้าส่วนใหญ่เริ่มจากระบบที่เจ็บที่สุด แล้วค่อยเพิ่มเมื่อพร้อม</p>
    </div>
    <div class="extgrid reveal">
      ${p.extendsTo.map(([id, why]) => {
        const x = PRODUCTS.find(y => y.id === id);
        if (!x) return '';
        return `<a class="extcard" href="${UP}p/${x.id}/" style="--pc:${x.color}">
          <span class="extcard__i">${ICON(x.icon, 18)}</span>
          <span><b>${x.short}</b><small>${why}</small></span>
          ${ICON('arrow', 15)}
        </a>`;
      }).join('')}
    </div>
  </section>

  <section class="lpsec lp" style="padding-top:0">
    <div class="lphead"><span class="eyebrow">คำถามที่ลูกค้าถามบ่อย</span><h2>ก่อนตัดสินใจ</h2></div>
    <div class="faq2 reveal">
      ${p.faq.map(([q, a]) => `
        <details class="faqrow">
          <summary>${q}</summary>
          <p>${a}</p>
        </details>`).join('')}
    </div>
  </section>

  <section class="lpsec lp" style="padding-top:0">
    <div class="pband" style="--pc:${p.color}">
      <div>
        <h2>ลองกดเองเลย — ระบบนี้ทำงานจริง</h2>
        <p>เดโมเปิดเฉพาะระบบนี้ ไม่มีเมนูของระบบอื่นกวนใจ · ใช้ข้อมูลตัวอย่างของร้านจริง</p>
      </div>
      <div class="row" style="gap:.6rem;flex-wrap:wrap">
        <a class="btn btn--pri btn--lg" href="${UP}demo/${p.demo}/?biz=cafe">เปิดเดโม</a>
        <a class="btn btn--ghost btn--lg" href="${UP}quote/?m=${p.id}" style="color:#D7E2F2;border-color:rgba(255,255,255,.25)">ขอใบเสนอราคา</a>
      </div>
    </div>
  </section>

  <section class="lpsec lp" style="padding-top:0">
    <div class="pwho">
      <div>
        <span class="eyebrow">ใครควรใช้</span>
        <p>${p.who}</p>
      </div>
      <div>
        <span class="eyebrow">ใช้ร่วมกับ</span>
        <p>${PRODUCTS.filter(x => x.id !== p.id).slice(0, 3).map(x => `<a href="${UP}p/${x.id}/">${x.short}</a>`).join(' · ')}</p>
      </div>
    </div>
  </section>
</main>` + FOOT(UP);
}

/* ---------- หน้าร้านค้า ---------- */
function storefront() {
  const entryPrice = Math.min(...PRODUCTS.map(p => p.price));
  return HEAD(
    'ONESYSTEM — 10 ระบบสำหรับร้านค้าไทย',
    'ระบบจัดการร้าน ONESYSTEM เลือกเริ่มจากงานย่อยที่ต้องการ พร้อมทดลองเดโมได้ทันที',
    '',
    FAVICON
  ) + NAV('', true) + `
<main>
  <section class="hero mesh grain">
    <div class="lp hero__in">
      <div>
        <span class="hero__eyebrow">${ICON('check', 13)} 10 ระบบแยกชิ้น สำหรับร้านค้าไทย</span>
        <h1>ซื้อเฉพาะระบบ<br><em>ที่ร้านคุณต้องใช้</em></h1>
        <p class="hero__p">เริ่มจากงานเล็กที่อยากจัดการให้คล่องขึ้น เลือกทีละระบบ แล้วค่อยต่อยอดเมื่อร้านพร้อม</p>
        <div class="hero__cta">
          <a class="btn btn--pri btn--lg" href="#products">เลือกงานที่อยากเริ่ม ${ICON('arrow', 16)}</a>
          <a class="btn btn--ghost btn--lg" href="app/">เปิดระบบเต็ม</a>
        </div>
        <div class="hero__trust">
          <span>${ICON('check', 13)} ไม่ต้องสมัคร</span>
          <span>${ICON('check', 13)} ลองกดได้ทุกปุ่ม</span>
          <span>${ICON('check', 13)} เริ่มต้น ${money(Math.min(...PRODUCTS.map(p => p.price)))}</span>
        </div>
      </div>
      <div class="hero__media">
        <div class="shot float--slow" data-tilt>
          <div class="shot__bar"><span class="shot__dot"></span><span class="shot__dot"></span><span class="shot__dot"></span>
            <span class="shot__url">onesystem / ภาพรวมร้าน</span></div>
          <img class="shot__img" src="assets/img/app-dashboard.jpg" width="1280" height="800" alt="ภาพรวมระบบ ONESYSTEM">
        </div>
        <span class="badge-float float" style="top:-20px;right:28px">
          <span class="dot-live"></span><span>เดโมพร้อมใช้<small>ไม่ต้องสมัคร ไม่ต้องติดตั้ง</small></span></span>
        <span class="badge-float float float--delay" style="bottom:-20px;left:22px">
          <span>งานเล็กเริ่ม ${money(entryPrice)}<small>เลือกทำทีละเรื่อง</small></span></span>
      </div>
    </div>
  </section>

  <section class="lp video-feature" id="video" aria-labelledby="vf-title">
    <div class="vf-head">
      <span class="eyebrow">ดูของจริงก่อนตัดสินใจ</span>
      <h2 id="vf-title">36 วินาที เห็นครบทั้งร้าน</h2>
      <p>จากหน้าร้านถึงหลังบ้าน — ระบบเดียวที่ต่อกันครบ 10 โมดูล</p>
    </div>
    <figure class="vf-frame">
      <video class="vf-video" controls preload="metadata" playsinline poster="assets/video/onesystem-demo-poster.jpg" width="1280" height="720">
        <source src="assets/video/onesystem-demo.mp4" type="video/mp4">
        เบราว์เซอร์ของคุณไม่รองรับการเล่นวิดีโอ — <a href="assets/video/onesystem-demo.mp4">ดาวน์โหลดวิดีโอ</a>
      </video>
      <figcaption><span>วิดีโอตัวอย่าง · ข้อมูลสมมติจากร้าน นิติ รีดเรียบ</span><a href="demo/pos/?biz=cafe">ลองเดโมด้วยตัวเอง →</a></figcaption>
    </figure>
  </section>

  <section class="lp" style="margin-top:-1.6rem; position:relative; z-index:3">
    <div class="statband reveal">
      <div class="statband__i"><b class="count">10</b><span>ระบบที่ซื้อแยกได้</span></div>
      <div class="statband__i"><b class="count">4</b><span>ประเภทธุรกิจที่มีเดโมของตัวเอง</span></div>
      <div class="statband__i"><b class="count">${money(entryPrice)}</b><span>ราคาเริ่มต้นต่องานย่อย</span></div>
      <div class="statband__i"><b>ฟรี</b><span>ลองกดได้ทุกปุ่ม ไม่ต้องสมัคร</span></div>
    </div>
  </section>

  <section class="lpsec lp" id="products">
    <div class="lphead reveal">
      <span class="eyebrow">สินค้าทั้งหมด</span>
      <h2>เลือกเริ่มจากงานเล็กของร้านคุณ</h2>
      <p>การ์ดแต่ละใบมีภาพหน้าจอจริงและตัวอย่างขอบเขตงาน ราคาเริ่มต้นเป็นงานเล็กประมาณ 2–4 ชั่วโมง</p>
    </div>
    <div class="pgrid">
      ${PRODUCTS.map((p, i) => `
        <a class="pcard lift sheen reveal" href="p/${p.id}/" style="--pc:${p.color}; --d:${i * 60}ms">
          <span class="pcard__media">
            <img src="assets/img/p-${p.id}.jpg" width="1280" height="800" loading="lazy" alt="">
            <span class="pcard__i">${PRODUCT_MARK(p)}</span>
            <span class="pcard__caption">ภาพหน้าจอจากเดโม</span>
          </span>
          <span class="pcard__n"><b>${p.name}</b><small>${p.pain}</small><span class="pcard__scope">${p.starterScope}</span></span>
          <span class="pcard__f"><span><small>งานย่อยเริ่มต้น</small><b>${money(p.price)}</b></span>${ICON('arrow', 15)}</span>
        </a>`).join('')}
    </div>
  </section>

  <section class="lpsec lp" id="industries">
    <div class="lphead">
      <span class="eyebrow">ตามประเภทธุรกิจ</span>
      <h2>ร้านพี่เบสเป็นแบบไหน — เริ่มตรงนั้นเลย</h2>
      <p>แต่ละธุรกิจเจ็บคนละเรื่อง หน้าธุรกิจจะพาไปดูระบบที่ร้านแบบนั้นใช้จริง พร้อมเดโมที่ตั้งค่าให้แล้ว</p>
    </div>
    <div class="indgrid">
      ${INDUSTRIES.map(x => `
        <a class="indcard lift sheen reveal" href="for/${x.id}/" style="--pc:${x.color}">
          <span class="indcard__i">${ICON(x.icon, 20)}</span>
          <b>${x.name}</b>
          <small>${x.headline}</small>
          <span class="indcard__go">ดูระบบที่ร้านแบบนี้ใช้ ${ICON('arrow', 14)}</span>
        </a>`).join('')}
    </div>
  </section>

  <section class="lpsec lp" id="bundle" style="padding-top:0">
    <div class="pband pband--bundle">
      <div>
        <span class="eyebrow">${BUNDLE.name}</span>
        <h2>เริ่มจากงานเดียวที่ร้านอยากให้คล่องขึ้น</h2>
        <p>${BUNDLE.note} ราคาเริ่มต้นแต่ละระบบครอบคลุมขอบเขตงานเล็กประมาณ 2–4 ชั่วโมง งานใหญ่ หลายสาขา หรือเชื่อมระบบเพิ่มเติม จะสรุปขอบเขต ราคา และเวลาก่อนเริ่ม</p>
      </div>
      <div class="row" style="gap:.6rem;flex-wrap:wrap">
        <a class="btn btn--pri btn--lg" href="app/">เปิดระบบเต็ม</a>
        <a class="btn btn--ghost btn--lg" href="quote/" style="color:#D7E2F2;border-color:rgba(255,255,255,.25)">เลือกงานให้ประเมิน</a>
      </div>
    </div>
  </section>

  <section class="lpsec lp" style="padding-top:0">
    <div class="steps3">
      <div class="step3"><h3>เลือกระบบที่ต้องใช้</h3><p>เปิดเดโมของระบบนั้น ลองกดขาย จองคิว หรือออกใบเสร็จจริง ๆ ด้วยข้อมูลตัวอย่าง</p></div>
      <div class="step3"><h3>บอกขนาดร้าน</h3><p>กี่สาขา กี่คน ใช้ช่องทางไหน — ระบบประเมินงบให้ทันทีในหน้าใบสั่งงาน</p></div>
      <div class="step3"><h3>ได้ระบบไปใช้</h3><p>ติดตั้งและย้ายข้อมูลให้ พร้อมสอนทีมงาน — ใช้งานบนมือถือได้ทันที</p></div>
    </div>
  </section>
</main>` + LINE_MODAL + FOOT('');
}

/* ---------- เขียนไฟล์ ---------- */
let n = 0;
PRODUCTS.forEach((p, i) => {
  const dir = path.join(ROOT, 'p', p.id);
  mkdirSync(dir, { recursive: true });
  writeFileSync(path.join(dir, 'index.html'), productPage(p, i), 'utf8');
  n++;
});
writeFileSync(path.join(ROOT, 'index.html'), storefront(), 'utf8');
console.log(`สร้างหน้าร้านค้า + หน้าสินค้า ${n} หน้า`);
