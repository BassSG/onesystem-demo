/* tools/gate.mjs — ประตูตรวจรับงานของ ONESYSTEM
   ใช้: node tools/gate.mjs [baseUrl]
   ตรวจ: ไฟล์ครบ · โมดูล import ได้ · หน้าเว็บตอบ 200 · DOM มีเนื้อหาจริง · ไม่มีคำหลุด */

import { existsSync } from 'node:fs';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const run = promisify(execFile);
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const BASE = process.argv[2] || 'http://127.0.0.1:8100';
const CHROME = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';

const results = [];
const pass = (n, d = '') => results.push({ ok: true, n, d });
const fail = (n, d = '') => results.push({ ok: false, n, d });

/* 1) ไฟล์ครบ */
const FILES = [
  'index.html', 'README.md', 'serve.mjs', 'start.cmd', 'CONTRACT.md',
  'assets/common.css', 'assets/landing.css', 'assets/fonts/Inter-VF.ttf', 'assets/fonts/NotoSansThai-VF.ttf',
  'app/index.html', 'app/shell.js', 'app/store.js', 'app/icons.js', 'app/ui.js', 'app/views.css', 'app/biz-config.js',
  'quote/index.html', 'quote/quote.js',
  ...['dashboard', 'pos', 'queue', 'jobs', 'members', 'stock', 'documents', 'reports', 'automation', 'settings', 'integrations']
    .map(v => `app/views/${v}.js`),
  'app/micro.js', 'app/micro.css', 'data/products.js',
  ...['pos', 'queue', 'jobs', 'members', 'stock', 'documents', 'reports', 'automation', 'settings', 'integrations']
    .flatMap(v => [`demo/${v}/index.html`, `p/${v}/index.html`, `assets/img/p-${v}.jpg`]),
  'data/industries.js',
  ...['cafe', 'clinic', 'auto', 'service'].map(v => `for/${v}/index.html`)
];
const missing = FILES.filter(f => !existsSync(path.join(ROOT, f)));
missing.length ? fail('ไฟล์ครบ', 'ขาด: ' + missing.join(', ')) : pass('ไฟล์ครบ', FILES.length + ' ไฟล์');

/* 2) โมดูล import ได้ + มี meta/render/mount */
for (const id of ['dashboard', 'pos', 'queue', 'jobs', 'members', 'stock', 'documents', 'reports', 'automation', 'settings', 'integrations']) {
  try {
    const m = await import('file://' + path.join(ROOT, 'app/views', id + '.js').replace(/\\/g, '/'));
    const okShape = m.meta && m.meta.id === id && typeof m.render === 'function' && typeof m.mount === 'function';
    okShape ? pass('view ' + id, 'meta/render/mount ครบ') : fail('view ' + id, 'สัญญาไม่ครบ');
  } catch (e) { fail('view ' + id, e.message.slice(0, 90)); }
}
for (const f of ['app/ui.js', 'app/icons.js', 'app/biz-config.js']) {
  try { await import('file://' + path.join(ROOT, f).replace(/\\/g, '/')); pass('module ' + f); }
  catch (e) { fail('module ' + f, e.message.slice(0, 90)); }
}

/* 3) หน้าเว็บตอบ 200 */
const PAGES = ['/', '/p/pos/', '/p/queue/', '/for/cafe/', '/for/clinic/',
  '/demo/pos/?biz=cafe', '/demo/queue/?biz=clinic', '/app/?biz=cafe', '/app/?biz=clinic', '/quote/'];
for (const p of PAGES) {
  try {
    const r = await fetch(BASE + p);
    r.status === 200 ? pass('HTTP ' + p, r.status) : fail('HTTP ' + p, 'สถานะ ' + r.status);
  } catch (e) { fail('HTTP ' + p, e.message.slice(0, 80)); }
}

/* 4) DOM ที่เบราว์เซอร์เรนเดอร์จริง */
async function dom(url) {
  const { stdout } = await run(CHROME, ['--headless=new', '--disable-gpu', '--virtual-time-budget=4000', '--dump-dom', url],
    { maxBuffer: 24 * 1024 * 1024 });
  return stdout;
}

const CASES = [
  { url: BASE + '/', must: ['ONESYSTEM', 'ซื้อเฉพาะระบบ', '10 ระบบ', 'เริ่มต้น'], name: 'หน้าร้านค้า' },
  { url: BASE + '/p/pos/', must: ['ขายสินค้าและบริการ', 'ลองเดโมระบบนี้', 'เริ่มต้น'], name: 'หน้าสินค้า · ขาย' },
  { url: BASE + '/p/queue/', must: ['จองคิว / นัดหมาย', 'ได้อะไรกลับไป', 'ขอใบเสนอราคา'], name: 'หน้าสินค้า · คิว' },
  { url: BASE + '/for/cafe/', must: ['คาเฟ่', 'ปัญหาที่เจอบ่อย', 'ลองเดโม'], name: 'ตามธุรกิจ · คาเฟ่' },
  { url: BASE + '/for/clinic/', must: ['คลินิก', 'ระบบที่ร้านแบบนี้ใช้จริง', 'ตารางคิว'], name: 'ตามธุรกิจ · คลินิก' },
  { url: BASE + '/demo/pos/?biz=cafe', must: ['ขายหน้าร้าน', 'ตะกร้า', 'ชำระเงิน'], name: 'เดโม · ขาย' },
  { url: BASE + '/demo/queue/?biz=clinic', must: ['คิว / นัดหมาย', 'ตารางเวลาวันนี้', 'คิวถัดไป'], name: 'เดโม · คิว' },
  { url: BASE + '/app/?biz=cafe', must: ['ภาพรวมร้าน', 'ยอดขายวันนี้', 'ต้องทำวันนี้', 'บิลล่าสุด'], name: 'ระบบเต็ม · ภาพรวม' },
  { url: BASE + '/quote/', must: ['ใบสั่งงาน', 'สร้างใบสรุปงาน', 'ประเมิน'], name: 'ใบสั่งงาน' }
];

for (const c of CASES) {
  try {
    const html = await dom(c.url);
    const miss = c.must.filter(s => !html.includes(s));
    const dirty = /undefined|NaN/.test(html.replace(/<script[\s\S]*?<\/script>/g, ''));
    if (miss.length) fail(c.name, 'ขาดข้อความ: ' + miss.join(' | '));
    else if (dirty) fail(c.name, 'มี undefined/NaN ในหน้าที่เรนเดอร์');
    else pass(c.name, html.length.toLocaleString('en-US') + ' ตัวอักษร');
  } catch (e) { fail(c.name, e.message.slice(0, 90)); }
}

/* สรุป */
const ok = results.filter(r => r.ok).length;
console.log('\n=== ONESYSTEM GATE ===');
for (const r of results) console.log((r.ok ? 'PASS  ' : 'FAIL  ') + r.n + (r.d ? '  ·  ' + r.d : ''));
console.log(`\n${ok}/${results.length} PASS`);
process.exit(ok === results.length ? 0 : 1);
