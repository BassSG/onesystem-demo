/* build-industries.mjs — สร้างหน้า "สำหรับธุรกิจของคุณ" 4 หน้า (/for/<id>/)
   ใช้: node tools/build-industries.mjs */
import { mkdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { INDUSTRIES } from '../data/industries.js';
import { PRODUCTS } from '../data/products.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const money = n => '฿' + n.toLocaleString('th-TH');
const UP = '../../';

const ICONS = {
  cup: '<path d="M4 8h12v5a6 6 0 0 1-12 0V8Z"/><path d="M16 9h2a2.5 2.5 0 0 1 0 5h-2"/><path d="M7 3v2M11 3v2"/>',
  heart: '<path d="M12 20s-7-4.3-7-9.2A3.8 3.8 0 0 1 12 8a3.8 3.8 0 0 1 7 2.8C19 15.7 12 20 12 20Z"/>',
  wrench: '<path d="M14.7 6.3a4 4 0 0 0 5 5l-9.4 9.4-2.6-2.6 9.4-9.4Z"/><path d="M4 20l3-3"/><path d="M9 5l2 2M5 9l2 2"/>',
  scissors: '<circle cx="6" cy="6" r="2.6"/><circle cx="6" cy="18" r="2.6"/><path d="M8.2 7.8 20 18M20 6 8.2 16.2"/>',
  arrow: '<path d="M5 12h13M12.5 5.5 19 12l-6.5 6.5"/>',
  check: '<path d="m5 12.5 4.5 4.5L19 6.5"/>',
  cart: '<path d="M3 4h2l2.4 11h10L20 7H6"/><circle cx="9" cy="19" r="1.6"/><circle cx="17" cy="19" r="1.6"/>',
  calendar: '<rect x="3.5" y="5" width="17" height="15.5" rx="2.5"/><path d="M3.5 10h17M8 3v4M16 3v4"/>',
  kanban: '<rect x="3.5" y="4" width="5" height="16" rx="1.6"/><rect x="10" y="4" width="5" height="10" rx="1.6"/><rect x="16.5" y="4" width="4" height="13" rx="1.6"/>',
  users: '<circle cx="9" cy="8" r="3.2"/><path d="M3 20c0-3.3 2.7-5.4 6-5.4s6 2.1 6 5.4"/><path d="M16 5.5a3 3 0 0 1 0 5.6M17.5 20c0-2.4-.8-4.2-2-5.2"/>',
  box: '<path d="M3 7.5 12 3l9 4.5v9L12 21l-9-4.5v-9Z"/><path d="M3 7.5 12 12l9-4.5M12 12v9"/>',
  receipt: '<path d="M6 3h12v18l-3-2-3 2-3-2-3 2V3Z"/><path d="M9.5 8h5M9.5 12h5M9.5 16h3"/>',
  chart: '<path d="M4 20V4"/><path d="M4 20h16"/><path d="M8 16v-4M12.5 16V8M17 16v-6"/>',
  bell: '<path d="M6 10a6 6 0 1 1 12 0c0 4 1.6 5.4 2 5.8H4c.4-.4 2-1.8 2-5.8Z"/><path d="M10 19a2 2 0 0 0 4 0"/>',
  settings: '<circle cx="12" cy="12" r="3"/><path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5.2 5.2l2.1 2.1M16.7 16.7l2.1 2.1M18.8 5.2l-2.1 2.1M7.3 16.7l-2.1 2.1"/>',
  plug: '<path d="M9 3v6M15 3v6"/><path d="M6 9h12v3a6 6 0 0 1-12 0V9Z"/><path d="M12 18v3"/>'
};
const ICON = (n, s = 20) =>
  `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"
    stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[n] || ICONS.check}</svg>`;

const NAV = `
<header class="lpnav">
  <div class="lp lpnav__in">
    <a class="lpnav__brand" href="${UP}index.html"><span class="lpnav__mark">${ICON('check', 16)}</span> ONESYSTEM</a>
    <nav class="lpnav__links" aria-label="เมนูหลัก">
      <a href="${UP}index.html#products">ระบบทั้งหมด</a>
      <a href="${UP}index.html#industries">ตามธุรกิจ</a>
      <a href="${UP}index.html#bundle">แพ็กเกจรวม</a>
      <a href="${UP}quote/">ใบสั่งงาน</a>
    </nav>
    <os-theme></os-theme>
    <a class="btn btn--pri btn--sm" href="${UP}quote/">ขอใบเสนอราคา</a>
  </div>
</header>`;

const page = ind => `<!doctype html>
<html lang="th">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>ระบบสำหรับ${ind.name} — ONESYSTEM</title>
<meta name="description" content="${ind.headline} — ดูระบบที่ร้านแบบนี้ใช้จริง พร้อมเดโมที่ลองได้ทันที">
<meta name="theme-color" content="#0B1220">
<link rel="stylesheet" href="${UP}assets/common.css">
<link rel="stylesheet" href="${UP}assets/landing.css">
<link rel="stylesheet" href="${UP}assets/motion.css">
<link rel="stylesheet" href="${UP}assets/theme.css">
<script src="${UP}assets/theme.js"></script>
<script defer src="${UP}assets/motion.js"></script>
</head>
<body>
${NAV}
<main>
  <section class="phero mesh grain" style="--pc:${ind.color}">
    <div class="lp phero__in">
      <div>
        <a class="phero__back" href="${UP}index.html#industries">${ICON('arrow', 14)} ทุกธุรกิจ</a>
        <div class="phero__eyebrow">${ICON(ind.icon, 14)} สำหรับ${ind.name}</div>
        <h1>${ind.headline}</h1>
        <p class="phero__p">${ind.lead}</p>
        <div class="phero__cta">
          <a class="btn btn--pri btn--lg" href="${UP}app/?biz=${ind.id}">เปิดระบบในโหมด${ind.name} ${ICON('arrow', 16)}</a>
          <a class="btn btn--ghost btn--lg" href="${UP}quote/">ขอใบเสนอราคา</a>
        </div>
        <p class="phero__note">ข้อมูลตัวอย่างถูกตั้งค่าสำหรับธุรกิจนี้แล้ว — เปลี่ยนธุรกิจได้ตลอดในแถบด้านบน</p>
      </div>
      <div class="pshot float--slow" data-tilt>
        <div class="pshot__bar"><span></span><span></span><span></span><i>${ind.name}</i></div>
        <img src="${UP}assets/img/app-dashboard.jpg" width="1280" height="800" alt="ภาพรวมระบบในโหมด${ind.name}">
      </div>
    </div>
  </section>

  <section class="lpsec lp">
    <div class="lphead">
      <span class="eyebrow">ปัญหาที่เจอบ่อย</span>
      <h2>ร้านแบบนี้เจอเรื่องนี้ทุกวัน</h2>
    </div>
    <div class="paingrid">
      ${ind.pains.map((t, i) => `<div class="paincard lift reveal" style="--pc:${ind.color}; --d:${i * 90}ms">
        <span class="paincard__r">ปัญหา ${i + 1}</span><p>${t}</p></div>`).join('')}
    </div>
  </section>

  <section class="lpsec lp" style="padding-top:0">
    <div class="lphead">
      <span class="eyebrow">ระบบที่ร้านแบบนี้ใช้จริง</span>
      <h2>เลือกเฉพาะที่แก้ปัญหาเหล่านี้</h2>
      <p>กด “ลองเดโม” เพื่อเปิดระบบนั้นในโหมดร้านคุณเลย</p>
    </div>
    <div class="pgrid pgrid--4">
      ${ind.picks.map(([pid, why], pi) => {
        const p = PRODUCTS.find(x => x.id === pid);
        if (!p) return '';
        return `<div class="pcard lift sheen reveal" style="--pc:${p.color}; --d:${pi * 70}ms">
          <span class="pcard__i">${ICON(p.icon, 22)}</span>
          <span class="pcard__n"><b>${p.name}</b><small>${why}</small></span>
          <span class="pcard__f">
            <a class="btn btn--sm btn--quiet" href="${UP}demo/${p.demo}/?biz=${ind.id}">ลองเดโม</a>
            <a class="btn btn--sm btn--ghost" href="${UP}p/${p.id}/">รายละเอียด ${ICON('arrow', 13)}</a>
          </span>
        </div>`;
      }).join('')}
    </div>
  </section>

  <section class="lpsec lp" style="padding-top:0">
    <div class="pband" style="--pc:${ind.color}">
      <div>
        <h2>อยากเห็นทั้งระบบในโหมด${ind.name}?</h2>
        <p>เปิดระบบเต็มที่มีทุกโมดูล — ข้อมูลตัวอย่างถูกตั้งเป็นร้าน${ind.name}ให้แล้ว</p>
      </div>
      <div class="row" style="gap:.6rem;flex-wrap:wrap">
        <a class="btn btn--pri btn--lg" href="${UP}app/?biz=${ind.id}">เปิดระบบเต็ม</a>
        <a class="btn btn--ghost btn--lg" href="${UP}quote/" style="color:#D7E2F2;border-color:rgba(255,255,255,.25)">ขอใบเสนอราคา</a>
      </div>
    </div>
  </section>

  <section class="lpsec lp" style="padding-top:0">
    <div class="pwho">
      <div><span class="eyebrow">เริ่มจากเท่าไร</span><p>เริ่มต้น ${money(4900)} ต่อระบบ หรือ ${money(49000)} สำหรับครบ 10 ระบบ</p></div>
      <div><span class="eyebrow">ธุรกิจอื่น</span><p>${INDUSTRIES.filter(x => x.id !== ind.id).map(x => `<a href="${UP}for/${x.id}/">${x.name}</a>`).join(' · ')}</p></div>
    </div>
  </section>
</main>
<footer class="lfoot"><div class="lp lfoot__in"><div>
  <div class="lpnav__brand" style="font-size:.95rem"><span class="lpnav__mark" style="width:26px;height:26px;border-radius:8px">${ICON('check', 14)}</span> ONESYSTEM</div>
  <p style="margin-top:.5rem;max-width:32rem">ระบบสำหรับร้านค้าไทย — ซื้อเฉพาะที่ต้องใช้ หรือเอาไปทั้งชุด</p>
</div></div></footer>
</body>
</html>`;

let n = 0;
for (const ind of INDUSTRIES) {
  const dir = path.join(ROOT, 'for', ind.id);
  mkdirSync(dir, { recursive: true });
  writeFileSync(path.join(dir, 'index.html'), page(ind), 'utf8');
  n++;
}
console.log(`สร้างหน้าธุรกิจ ${n} หน้า`);
