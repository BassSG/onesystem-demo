/* build-products.mjs — สร้างหน้าร้านค้า (index.html) และหน้าสินค้า 10 หน้า (p/<id>/)
   ใช้: node tools/build-products.mjs */
import { mkdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { PRODUCTS, BUNDLE } from '../data/products.js';
import { INDUSTRIES } from '../data/industries.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const money = n => '฿' + n.toLocaleString('th-TH');

const HEAD = (title, desc, up = '') => `<!doctype html>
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
<script src="${up}assets/theme.js"></script>
<script defer src="${up}assets/motion.js"></script>
</head>
<body>`;

const NAV = (up = '') => `
<header class="lpnav">
  <div class="lp lpnav__in">
    <a class="lpnav__brand" href="${up}index.html">
      <span class="lpnav__mark">${ICON('box', 16)}</span> ONESYSTEM
    </a>
    <nav class="lpnav__links" aria-label="เมนูหลัก">
      <a href="${up}index.html#products">ระบบทั้งหมด</a>
      <a href="${up}index.html#industries">ตามธุรกิจ</a>
      <a href="${up}index.html#bundle">แพ็กเกจรวม</a>
      <a href="${up}quote/">ใบสั่งงาน</a>
      <a href="${up}app/">ระบบเต็ม</a>
    </nav>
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
  check: '<path d="m5 12.5 4.5 4.5L19 6.5"/>'
};
const ICON = (n, s = 20) =>
  `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"
    stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[n] || ICONS.box}</svg>`;

/* ---------- หน้าสินค้า ---------- */
function productPage(p, i) {
  const UP = '../../';   /* จาก /p/<id>/ ต้องถอย 2 ชั้นถึงรากเว็บ */
  return HEAD(
    `${p.name} — ONESYSTEM`,
    `${p.promise} เริ่มต้น ${money(p.price)} — ลองเดโมได้ทันที ไม่ต้องสมัคร`,
    UP
  ) + NAV(UP) + `
<main>
  <section class="phero mesh grain" style="--pc:${p.color}">
    <div class="lp phero__in">
      <div>
        <a class="phero__back" href="${UP}index.html#products">${ICON('arrow', 14)} ระบบทั้งหมด</a>
        <div class="phero__eyebrow">ระบบที่ ${i + 1} จาก ${PRODUCTS.length}</div>
        <h1>${p.name}</h1>
        <p class="phero__p">${p.promise}</p>
        <div class="phero__price">
          <span>เริ่มต้น</span><b>${money(p.price)}</b><span>ครั้งเดียว · ดูแลรายเดือนเริ่ม ฿590</span>
        </div>
        <div class="phero__cta">
          <a class="btn btn--pri btn--lg" href="${UP}demo/${p.demo}/?biz=cafe">ลองเดโมระบบนี้ ${ICON('arrow', 16)}</a>
          <a class="btn btn--ghost btn--lg" href="${UP}quote/?m=${p.id}">ขอใบเสนอราคา</a>
        </div>
        <p class="phero__note">ไม่ต้องสมัคร ไม่ต้องติดตั้ง — เปิดในเบราว์เซอร์ได้เลย</p>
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
  const total = PRODUCTS.reduce((a, p) => a + p.price, 0);
  return HEAD(
    'ONESYSTEM — 10 ระบบสำหรับร้านค้าไทย',
    'ขายหน้าร้าน คิว งาน สมาชิก สต็อก เอกสาร รายงาน แจ้งเตือน ตั้งร้าน และเชื่อมต่อ — ซื้อเฉพาะที่ร้านต้องใช้',
    ''
  ) + NAV('') + `
<main>
  <section class="hero mesh grain">
    <div class="lp hero__in">
      <div>
        <span class="hero__eyebrow">${ICON('check', 13)} 10 ระบบแยกชิ้น สำหรับร้านค้าไทย</span>
        <h1>ซื้อเฉพาะระบบ<br><em>ที่ร้านคุณต้องใช้</em></h1>
        <p class="hero__p">ไม่ต้องซื้อทั้งระบบแพง ๆ — แต่ละระบบทำงานของมันเองครบ จ่ายครั้งเดียว ใช้ได้ทุกเครื่อง
          และถ้าอยากได้ครบทั้ง 10 ก็มีราคาชุดให้</p>
        <div class="hero__cta">
          <a class="btn btn--pri btn--lg" href="#products">ดูทั้ง 10 ระบบ ${ICON('arrow', 16)}</a>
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
          <span>เริ่มต้น ฿4,900<small>ซื้อเฉพาะระบบที่ต้องใช้</small></span></span>
      </div>
    </div>
  </section>

  <section class="lp" style="margin-top:-1.6rem; position:relative; z-index:3">
    <div class="statband reveal">
      <div class="statband__i"><b class="count">10</b><span>ระบบที่ซื้อแยกได้</span></div>
      <div class="statband__i"><b class="count">4</b><span>ประเภทธุรกิจที่มีเดโมของตัวเอง</span></div>
      <div class="statband__i"><b class="count">฿4,900</b><span>ราคาเริ่มต้นต่อระบบ</span></div>
      <div class="statband__i"><b>ฟรี</b><span>ลองกดได้ทุกปุ่ม ไม่ต้องสมัคร</span></div>
    </div>
  </section>

  <section class="lpsec lp" id="products">
    <div class="lphead reveal">
      <span class="eyebrow">สินค้าทั้งหมด</span>
      <h2>10 ระบบที่แยกกันได้ ซื้อแยกหรือเอาไปทั้งชุด</h2>
      <p>กดเข้าไปดูได้ทุกอัน — แต่ละอันมีเดโมของตัวเองที่เปิดเฉพาะระบบนั้น</p>
    </div>
    <div class="pgrid">
      ${PRODUCTS.map((p, i) => `
        <a class="pcard lift sheen reveal" href="p/${p.id}/" style="--pc:${p.color}; --d:${i * 60}ms">
          <span class="pcard__i">${ICON(p.icon, 22)}</span>
          <span class="pcard__n"><b>${p.name}</b><small>${p.pain}</small></span>
          <span class="pcard__f"><span>เริ่มต้น <b>${money(p.price)}</b></span>${ICON('arrow', 15)}</span>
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
        <h2>${BUNDLE.name} — ${money(BUNDLE.price)}</h2>
        <p>ซื้อแยกทั้ง 10 รวม ${money(total)} · ${BUNDLE.note} · ได้ระบบเต็มพร้อมเมนูครบเหมือนในเดโม</p>
      </div>
      <div class="row" style="gap:.6rem;flex-wrap:wrap">
        <a class="btn btn--pri btn--lg" href="app/">เปิดระบบเต็ม</a>
        <a class="btn btn--ghost btn--lg" href="quote/" style="color:#D7E2F2;border-color:rgba(255,255,255,.25)">ขอใบเสนอราคาชุด</a>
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
</main>` + FOOT('');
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
