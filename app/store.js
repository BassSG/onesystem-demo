/* store.js — ข้อมูลตัวอย่าง + การเก็บสถานะของเดโม (เจ้าของ: หัวหน้าแชต)
   createStore(bizId) -> { state, save(), reset(), setBiz(id) } */

const KEY = id => 'os.v6.' + id;

/* ---------- สุ่มแบบกำหนดเมล็ดได้ (ผลซ้ำเดิมทุกครั้ง) ---------- */
function hash(s) { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
function rng(seed) { let s = seed || 1; return () => { s = (s * 1664525 + 1013904223) % 4294967296; return s / 4294967296; }; }

/* ---------- ข้อมูลตั้งต้นของแต่ละธุรกิจ ---------- */
/* สินค้า: [ชื่อ, ราคา, ต้นทุน, คงเหลือ, จุดสั่งซื้อ, หมวด] */
const SEEDS = {
  cafe: {
    shop: 'อรุณคาเฟ่', branch: 'สาขาสุขุมวิท 33', taxId: '0105566012345',
    staff: [['พี่หนุ่ม', 'บาริสต้า'], ['น้องมิ้นท์', 'แคชเชียร์'], ['น้องเจมส์', 'พนักงานเสิร์ฟ']],
    products: [
      ['อเมริกันร้อน', 65, 22, 48, 10, 'กาแฟ'],
      ['ลาเต้เย็น', 85, 31, 36, 10, 'กาแฟ'],
      ['มัทฉะลาเต้', 95, 38, 6, 8, 'กาแฟ'],
      ['ชาไทยเย็น', 60, 18, 40, 10, 'ชา'],
      ['โกโก้เย็น', 70, 24, 3, 6, 'ชา'],
      ['ครัวซองต์เนย', 75, 30, 14, 6, 'เบเกอรี่'],
      ['เค้กช็อกโกแลต', 120, 52, 9, 4, 'เบเกอรี่'],
      ['ชุดคู่รัก 2 แก้ว', 165, 64, 20, 5, 'โปรโมชั่น']
    ],
    members: [['คุณฟ้า', '081-234-5678', 'gold', 320, 4280], ['คุณต้น', '089-771-2244', 'silver', 180, 2340],
      ['คุณแนน', '086-401-9932', 'gold', 410, 6120], ['คุณโอ๊ต', '092-118-7733', 'member', 60, 890],
      ['คุณจูน', '084-552-1177', 'silver', 150, 1980], ['คุณบีม', '095-330-4488', 'member', 45, 560]],
    jobs: [['คุณฟ้า', 'ชุดคู่รัก + ครัวซองต์', 'new'], ['คุณต้น', 'ลาเต้เย็น 2 แก้ว', 'doing'],
      ['สั่งล่วงหน้า 20 แก้ว', 'ออฟฟิศชั้น 12', 'doing'], ['คุณแนน', 'เค้กวันเกิด', 'done'],
      ['คุณโอ๊ต', 'มัทฉะลาเต้', 'sent'], ['คุณจูน', 'ชาไทยเย็น 4 แก้ว', 'sent']],
    services: ['ตัดเค้ก', 'ห่อของขวัญ', 'จัดชุดของขวัญ', 'จองโต๊ะ', 'จองคิวชงกาแฟ', 'เดลิเวอรี']
  },
  clinic: {
    shop: 'คลินิกผิวดี', branch: 'สาขาอารีย์', taxId: '0105566023456',
    staff: [['พญ.อร', 'แพทย์'], ['พี่นก', 'พยาบาล'], ['น้องแพร', 'พนักงานต้อนรับ']],
    products: [
      ['ฉีดโบลดริ้วรอย', 3900, 1200, 999, 0, 'หัตถการ'],
      ['เลเซอร์หน้าใส', 2500, 600, 999, 0, 'หัตถการ'],
      ['ทรีตเมนต์ผิว', 1800, 450, 999, 0, 'หัตถการ'],
      ['ตรวจผิวกับแพทย์', 600, 100, 999, 0, 'ตรวจ'],
      ['เมโสหน้าใส', 4500, 1400, 999, 0, 'หัตถการ'],
      ['มาส์กฟื้นฟู', 900, 200, 999, 0, 'บำรุง'],
      ['คลีนซิ่ง Facial', 1200, 300, 999, 0, 'บำรุง']
    ],
    members: [['คุณพลอย', '081-552-7788', 'gold', 520, 18400], ['คุณเอิร์น', '089-230-1144', 'gold', 480, 15200],
      ['คุณมิ้น', '086-777-3399', 'silver', 240, 6800], ['คุณว่าน', '092-441-2200', 'member', 90, 2100],
      ['คุณกวาง', '084-119-8833', 'silver', 210, 5900], ['คุณตาล', '095-882-5511', 'member', 60, 1450]],
    jobs: [['คุณพลอย', 'เลเซอร์หน้าใส', 'new'], ['คุณเอิร์น', 'ฉีดโบ', 'doing'],
      ['คุณมิ้น', 'ทรีตเมนต์ผิว', 'doing'], ['คุณว่าน', 'ตรวจผิว', 'done'],
      ['คุณกวาง', 'เมโสหน้าใส', 'sent'], ['คุณตาล', 'มาส์กฟื้นฟู', 'sent']],
    services: ['นัดแพทย์', 'ปรึกษาผิว', 'ฉีดวิตามิน', 'ทำทรีตเมนต์', 'ติดตามผล', 'เลื่อนนัด']
  },
  auto: {
    shop: 'ช่างยนต์พาร์ท', branch: 'สาขาบางนา', taxId: '0105566034567',
    staff: [['ช่างเล็ก', 'ช่างเครื่อง'], ['ช่างบอย', 'ช่างไฟฟ้า'], ['น้องจอย', 'แคชเชียร์']],
    products: [
      ['น้ำมันเครื่อง 5W-30', 1250, 980, 12, 6, 'น้ำมัน'],
      ['ไส้กรองน้ำมันเครื่อง', 350, 210, 6, 8, 'ไส้กรอง'],
      ['ผ้าเบรกหน้า', 1850, 1180, 7, 4, 'เบรก'],
      ['แบตเตอรี่ 60Ah', 3200, 2450, 4, 3, 'ไฟฟ้า'],
      ['ยาง 195/65R15', 2900, 2200, 16, 8, 'ยาง'],
      ['ค่าแรงเปลี่ยนถ่าย', 500, 0, 999, 0, 'ค่าแรง'],
      ['ยางใน', 180, 95, 22, 10, 'ยาง']
    ],
    members: [['คุณเอก', '081-334-9911', 'gold', 380, 12600], ['คุณหนิง', '089-552-3300', 'silver', 190, 5400],
      ['คุณบิ๊ก', '086-119-4477', 'member', 70, 1800], ['คุณตั้ม', '092-777-6622', 'silver', 160, 4900],
      ['คุณแอน', '084-330-1188', 'member', 55, 1200], ['คุณกอล์ฟ', '095-441-2299', 'gold', 420, 15800]],
    jobs: [['คุณเอก', 'เปลี่ยนถ่ายน้ำมันเครื่อง', 'new'], ['คุณหนิง', 'เปลี่ยนผ้าเบรกหน้า', 'doing'],
      ['คุณบิ๊ก', 'เปลี่ยนแบตเตอรี่', 'doing'], ['คุณตั้ม', 'ยาง 4 เส้น', 'done'],
      ['คุณแอน', 'ไส้กรอง + น้ำมัน', 'sent'], ['คุณกอล์ฟ', 'เช็กช่วงล่าง', 'sent']],
    services: ['เช็กสภาพรถ', 'เปลี่ยนถ่ายน้ำมัน', 'ตั้งศูนย์ถ่วงล้อ', 'ปะยาง', 'เรียก service', 'นัดรับรถ']
  },
  service: {
    shop: 'เดอะบาร์เบอร์', branch: 'สาขาทองหล่อ', taxId: '0105566045678',
    staff: [['ช่างบีม', 'ช่างตัดผม'], ['ช่างโจ', 'ช่างสี'], ['น้องใบเตย', 'พนักงานต้อนรับ']],
    products: [
      ['ตัดผม', 350, 60, 999, 0, 'ผม'],
      ['กันทรง', 250, 40, 999, 0, 'ผม'],
      ['สระ + ไดร์', 300, 50, 999, 0, 'ผม'],
      ['ย้อมสี', 1500, 420, 999, 0, 'สีผม'],
      ['ดัดผม', 2200, 650, 999, 0, 'ผม'],
      ['ทรีตเมนต์', 800, 180, 999, 0, 'บำรุง']
    ],
    members: [['คุณเตอร์', '081-998-2211', 'gold', 460, 9800], ['คุณสปาย', '089-112-3344', 'silver', 220, 4600],
      ['คุณภูมิ', '086-556-8899', 'member', 80, 1500], ['คุณกิ่ง', '092-334-7711', 'gold', 390, 8200],
      ['คุณเฟิร์ส', '084-778-2200', 'silver', 175, 3500], ['คุณนัท', '095-662-1177', 'member', 65, 1100]],
    jobs: [['คุณเตอร์', 'ตัดผม + กันทรง', 'new'], ['คุณสปาย', 'ย้อมสี', 'doing'],
      ['คุณภูมิ', 'ตัดผม', 'doing'], ['คุณกิ่ง', 'ดัดผม', 'done'],
      ['คุณเฟิร์ส', 'ทรีตเมนต์', 'sent'], ['คุณนัท', 'สระ + ไดร์', 'sent']],
    services: ['จองคิวช่าง', 'ปรึกษาเรื่องผม', 'ย้อมสี', 'ดัดผม', 'ทรีตเมนต์', 'เลื่อนนัด']
  }
};

/* รูปเมนู (AI-generated, ใช้ในเดโมเท่านั้น) — วางไฟล์ไว้ที่ assets/img */
const IMG = {
  'อเมริกันร้อน': 'cafe-americano.jpg', 'ลาเต้เย็น': 'cafe-latte.jpg', 'มัทฉะลาเต้': 'cafe-matcha.jpg',
  'ชาไทยเย็น': 'cafe-thaitea.jpg', 'โกโก้เย็น': 'cafe-cocoa.jpg', 'ครัวซองต์เนย': 'cafe-croissant.jpg',
  'เค้กช็อกโกแลต': 'cafe-cake.jpg', 'ชุดคู่รัก 2 แก้ว': 'cafe-couple.jpg',
  'น้ำมันเครื่อง 5W-30': 'auto-oil.jpg', 'ไส้กรองน้ำมันเครื่อง': 'auto-filter.jpg',
  'ผ้าเบรกหน้า': 'auto-brake.jpg', 'แบตเตอรี่ 60Ah': 'auto-battery.jpg', 'ยาง 195/65R15': 'auto-tire.jpg',
  'ค่าแรงเปลี่ยนถ่าย': 'auto-labor.jpg', 'ยางใน': 'auto-tube.jpg'
};

const RULES = [
  ['ยืนยันคิวก่อนถึงเวลา', 'ส่งข้อความ LINE ลูกค้าล่วงหน้า 1 ชม.', true],
  ['ขอบคุณหลังชำระเงิน', 'ส่งข้อความขอบคุณ + คะแนนสะสม', true],
  ['เตือนของใกล้หมด', 'แจ้งเจ้าของร้านเมื่อสต็อกต่ำกว่าจุดสั่งซื้อ', true],
  ['ตามลูกค้าไม่ได้มา 30 วัน', 'ส่งโปรโมชั่นกลับมาซื้อซ้ำ', false],
  ['สรุปยอดขายปิดวัน', 'ส่งยอดขายและกำไรให้เจ้าของตอน 21:00', true]
];

/* ---------- สร้างข้อมูล ---------- */
function build(bizId) {
  const b = SEEDS[bizId] || SEEDS.cafe;
  const rnd = rng(hash(bizId));
  const products = b.products.map(([name, price, cost, stock, min, cat]) =>
    ({ id: 'p_' + hash(name).toString(36), name, price, cost, stock, min, cat, img: IMG[name] || null }));
  const members = b.members.map(([name, phone, tier, points, spent]) =>
    ({ id: 'm_' + hash(phone).toString(36), name, phone, tier, points, spent }));
  const staff = b.staff.map(([name, role], i) => ({ id: 's_' + i, name, role }));
  const today = new Date();

  /* ใบเสร็จย้อนหลัง 28 วัน */
  const receipts = [];
  const nowHour = today.getHours();
  for (let d = 27; d >= 0; d--) {
    /* 14-21 บิลต่อวัน — ให้ยอดขายรายวันดูสมจริงสำหรับร้าน SME */
    const n = 14 + Math.floor(rnd() * 8);
    for (let k = 0; k < n; k++) {
      const dt = new Date(today); dt.setDate(dt.getDate() - d);
      const lastHour = d === 0 ? Math.max(9, Math.min(20, nowHour)) : 20;
      dt.setHours(8 + Math.floor(rnd() * Math.max(1, lastHour - 8)), Math.floor(rnd() * 60), 0, 0);
      if (d === 0 && dt > today) dt.setHours(Math.max(8, nowHour - 1), Math.floor(rnd() * 60), 0, 0);
      const count = 2 + Math.floor(rnd() * 2);
      const lines = [];
      for (let i = 0; i < count; i++) {
        const p = products[Math.floor(rnd() * products.length)];
        if (lines.some(l => l.name === p.name)) continue;
        lines.push({ name: p.name, price: p.price, cost: p.cost, qty: 1 + Math.floor(rnd() * 2) });
      }
      if (!lines.length) continue;
      const subtotal = lines.reduce((a, l) => a + l.price * l.qty, 0);
      const isMember = rnd() > 0.55;
      const discount = isMember ? Math.round(subtotal * 0.05) : 0;
      const total = subtotal - discount;
      const vat = Math.round(total * 7 / 107);
      const mem = members[Math.floor(rnd() * members.length)];
      const ymd = String(dt.getFullYear()).slice(2) + String(dt.getMonth() + 1).padStart(2, '0') + String(dt.getDate()).padStart(2, '0');
      receipts.push({
        no: 'RC-' + ymd + '-' + String(receipts.length + 1).padStart(3, '0'),
        at: dt.getTime(), customer: isMember ? mem.name : 'ลูกค้าทั่วไป',
        lines, subtotal, discount, base: total - vat, vat, total,
        pay: ['QR PromptPay', 'เงินสด', 'บัตรเครดิต'][Math.floor(rnd() * 3)]
      });
    }
  }
  /* เรียงตามเวลาแล้วออกรหัส Running ต่อวัน (001, 002, …) จากนั้นกลับมาล่าสุดก่อน */
  receipts.sort((a, b2) => a.at - b2.at);
  const perDay = {};
  receipts.forEach(r => {
    const d = new Date(r.at);
    const ymd = String(d.getFullYear()).slice(2) + String(d.getMonth() + 1).padStart(2, '0') + String(d.getDate()).padStart(2, '0');
    perDay[ymd] = (perDay[ymd] || 0) + 1;
    r.no = 'RC-' + ymd + '-' + String(perDay[ymd]).padStart(3, '0');
  });
  receipts.sort((a, b2) => b2.at - a.at);

  /* คิววันนี้ */
  const slots = ['09:00', '09:30', '10:00', '10:30', '11:00', '13:00', '14:00', '15:30', '16:00', '17:30'];
  const bookings = slots.slice(0, 7).map((t, i) => ({
    id: 'B' + (101 + i), date: ymdOf(today), time: t,
    customer: members[i % members.length].name,
    service: products[i % products.length].name,
    staff: staff[i % staff.length].name,
    status: i < 2 ? 'done' : (i < 5 ? 'confirmed' : 'booked')
  }));

  /* งาน */
  const jobs = b.jobs.map(([customer, item, status], i) => ({
    id: 'J-' + (1001 + i), customer, item, status,
    staff: staff[i % staff.length].name,
    amount: products[i % products.length].price,
    due: ymdOf(new Date(today.getTime() + (i - 1) * 86400000))
  }));

  return {
    bizId, role: 'owner', cart: [],
    products, members, staff, receipts, bookings, jobs,
    rules: RULES.map(([name, desc, on], i) => ({ id: 'r' + i, name, desc, on })),
    settings: { shop: b.shop, branch: b.branch, taxId: b.taxId, vat: 7, discountMember: 5, promptpay: '081-234-5678' },
    integrations: { line: false, sheet: false, promptpay: true, printer: false },
    services: b.services
  };
}

function ymdOf(d) {
  return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
}

/* ---------- สาธารณะ ---------- */
export function createStore(bizId0) {
  const state = build(bizId0 || 'cafe');

  function load() {
    try {
      const raw = localStorage.getItem(KEY(state.bizId));
      if (!raw) return;
      const saved = JSON.parse(raw);
      if (saved && saved.bizId === state.bizId) Object.assign(state, saved);
    } catch (e) { /* เก็บไม่ได้ก็ใช้ค่าตั้งต้น */ }
  }

  function save() {
    try {
      const copy = JSON.parse(JSON.stringify(state));
      localStorage.setItem(KEY(state.bizId), JSON.stringify(copy));
      localStorage.setItem('os.biz', state.bizId);
    } catch (e) { /* โหมดส่วนตัวบางเบราว์เซอร์เขียนไม่ได้ */ }
  }

  function reset() {
    const fresh = build(state.bizId);
    Object.assign(state, fresh);
    save();
  }

  function setBiz(id) {
    if (!SEEDS[id]) return;
    state.bizId = id;
    Object.assign(state, build(id));
    save();
  }

  load();
  return { state, save, reset, setBiz };
}
