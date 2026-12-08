# CONTRACT — ระบบเดโม "ONESYSTEM" (ทุกคนในทีมยึดไฟล์นี้)

## เป้าหมาย
เดโมขายระบบให้ SME ไทย ใช้เปิดให้ลูกค้าดูสด ๆ แล้วลูกค้า "อยากได้" — ต้องดูเป็นระบบจริงที่ใช้งานได้
ไม่ใช่หน้าโฆษณาเดียวไถลง. ลูกค้ากดจากเว็บขาย → เข้าสู่ **ระบบของจริง** ที่มีเมนูของมันเอง แต่ละโมดูลเป็นหน้าของตัวเอง มี URL ของตัวเอง กด back ของเบราว์เซอร์ได้

มาตรฐานอ้างอิง (ลอก *แบบแผน* ไม่ลอกงาน): Sonnet POS (เมนู Dashboard/Products/POS/Reports แยกหน้า), Posbang (Demo POS / Guest menu / Live reports คนละแอป + guided workflow), Applantics (พอร์ทัลเลือกอุตสาหกรรม), Posnic (สลับบทบาท)

## โครงไฟล์
```
system-demo/
  index.html                 หน้าแรกขาย            (หัวหน้าแชตowns)
  demo/index.html            พอร์ทัลเลือกธุรกิจ      (หัวหน้าแชต)
  website/index.html         ตัวสร้างหน้าเว็บร้าน    (หัวหน้าแชต)
  quote/index.html           สั่งงาน + ประเมินงบ     (หัวหน้าแชต)
  assets/
    common.css               ดีไซน์โทเคน + คอมโพเนนต์กลาง (หัวหน้าแชต owns — ห้ามแก้)
    landing.css              (หัวหน้าแชต)
  app/
    index.html               เชลล์ของระบบ: sidebar + topbar + #screen (หัวหน้าแชต owns)
    shell.js                 เราเตอร์ + env                      (หัวหน้าแชต owns)
    icons.js                 ไอคอน SVG inline                    (worker owns)
    store.js                 state + seed + persist               (worker owns)
    views.css                สไตล์เฉพาะโมดูล                     (worker owns)
    views/
      dashboard.js pos.js queue.js jobs.js members.js stock.js
      documents.js reports.js automation.js settings.js integrations.js
    preview.html             ฮาร์เนสให้ worker เปิดดูเองได้       (worker owns)
  research/competitor-demos.md  (scout)
```

## สัญญาของ view module (สำคัญที่สุด — ต้องตรงเป๊ะ)
ทุกไฟล์ใน `app/views/` เป็น ES module:

```js
export const meta = {
  id: 'pos',                    // ต้องตรงกับ route: /app/#/pos
  title: 'ขายหน้าร้าน',
  sub: 'กดสินค้า → ชำระเงิน → ใบเสร็จออกทันที',
  group: 'งานประจำวัน',          // ใช้จัดกลุ่มใน sidebar
  icon: 'cart'                  // ชื่อไอคอนใน icons.js
};
export function render(env) { return `<!-- HTML ของทั้งหน้า -->`; }
export function mount(root, env) { /* ผูก event; root = element ที่มี HTML จาก render() */ }
```

- `render` คืน HTML เป็น string เท่านั้น (ไม่แตะ DOM)
- `mount` ถูกเรียกทันทีหลังต่อ HTML เข้า DOM แล้ว; ถ้าไม่ต้องผูก event ให้ export เป็นฟังก์ชันว่าง
- ห้ามมี state ของตัวเองนอก `env.state` (เพื่อให้สลับหน้าแล้วข้อมูลยังอยู่)
- หลังแก้ state ต้องเรียก `env.save()` และ `env.refresh()` เองเมื่อต้องวาดใหม่

## env ที่เชลล์ส่งให้ (ใช้ได้ทุกตัว ห้ามสร้างเอง)
```js
env = {
  state,          // state สด (ดูด้านล่าง)
  biz,            // ข้อมูลธุรกิจปัจจุบัน: { id, name, kind, accent, shop, branch, itemWord, jobWord, products, members, ... }
  money(n),       // 1234 -> "฿1,234"
  fmt(n),         // 1234 -> "1,234"
  esc(s),         // escape HTML
  thaiDate(d?)    // "8 ธ.ค. 2569" (ค่าเริ่มต้น = วันนี้)
  go(id),         // เปลี่ยนหน้า เช่น go('reports')
  toast(msg),     // แจ้งเตือนลอยล่างจอ
  modal({ title, body, footer, wide })  // เปิดหน้าต่าง; body/footer เป็น HTML
  closeModal(),
  save(),         // เขียน state ลง localStorage
  refresh()       // วาดหน้าเดิมใหม่ (เรียก render+mount ใหม่)
}
```

## รูปแบบ state
```js
state = {
  bizId,                       // 'cafe' | 'clinic' | 'auto' | 'service'
  role: 'owner' | 'staff',     // สลับบทบาทได้ (ซ่อนเมนูบางตัวเมื่อเป็น staff)
  cart: [],                    // [{ key, name, price, cost, qty }]
  products: [], members: [], bookings: [], jobs: [], receipts: [], notifications: [],
  settings: { shop, branch, taxId, vat: 7, discountMember: 5, promptpay }
}
```
- `store.js` เป็นเจ้าของการสร้าง `state` เริ่มต้น (seed) จาก `window.BIZ` ที่ inject มาใน `preview.html`/`index.html`
- seed ต้องเป็นข้อมูลไทยจริงจัง: ชื่อคนไทย, เมนู/บริการจริง, ราคาเป็นจำนวนเต็มบาท, วันที่ย้อนหลัง 30 วันแบบไม่ซ้ำรูปแบบ
- ตัวเลขทุกตัวที่แสดงต้องมาจาก state (ห้าม hardcode ใน HTML)

## กติกาการเงิน (ห้ามพลาด)
- ราคาสินค้ารวม VAT แล้ว; VAT 7% = `round(total * 7 / 107)`
- ส่วนลดสมาชิก 5% คิดก่อน VAT และ **ต้องแสดงบรรทัดส่วนลดในใบเสร็จ**
- ใบเสร็จต้องมี: ยอดรวมสินค้า → ส่วนลด (ถ้ามี) → รวมเป็นเงินก่อน VAT → VAT 7% → ยอดสุทธิ และ **บวกกันลงตัวทุกบรรทัด**
- ชำระเงินแล้ว: ตัดสต็อก, เพิ่มใน receipts, ล้าง cart, เปิดใบเสร็จ, ปุ่มพิมพ์ทำงาน (`window.print` กับ `@media print`)

## กติกาดีไซน์
- ใช้ตัวแปรใน `assets/common.css` เท่านั้น (`var(--ink)`, `var(--accent)`, `var(--line)` …) ห้ามใส่สี hex ใหม่เอง
- ใช้คลาสกลางที่มีให้: `.card .btn .btn--pri .btn--ghost .input .select .table .badge .kpi .empty .tabs .chip .stat .toolbar .grid`
- ไอคอน: `import { icon } from '../icons.js'` แล้ว `icon('cart')` — ห้าม emoji, ห้าม CDN
- ตัวเลขในตารางใช้ `font-variant-numeric: tabular-nums` (มีคลาส `.num`)
- ทุกหน้ามี 1 `h1` (ชื่อโมดูล) + คำอธิบายสั้น 1 บรรทัด + ปุ่มหลัก 1 ปุ่ม
- ความกว้างขั้นต่ำที่ต้องใช้ได้: 360px — ตารางที่กว้างให้ครอบด้วย `.table-wrap{overflow-x:auto}`
- ต้องมี focus ที่มองเห็นได้ (`:focus-visible` มีใน common.css แล้ว) และปุ่มไอคอนต้องมี `aria-label`
- ภาษาไทยทั้งหมด อ่านรู้เรื่อง ไม่มี lorem, ไม่มีคำอังกฤษเกินจำเป็น

## 11 โมดูล + สิ่งที่ต้องมีในแต่ละหน้า
| id | ชื่อ | ต้องมี |
|---|---|---|
| dashboard | ภาพรวมร้าน | KPI 4 ใบ (ยอดขายวันนี้, บิล, กำไร, ของใกล้หมด) + กราฟ 7 วัน (SVG) + ตารางบิลล่าสุด 5 แถว + รายการ "ต้องทำวันนี้" |
| pos | ขายหน้าร้าน | ค้นหา/กรองหมวด, การ์ดสินค้า (ราคา+คงเหลือ), ตะกร้าด้านขวา (บวก/ลบ/ลบทั้งบรรทัด), ส่วนลดสมาชิก, ช่องทางชำระ, ปุ่มชำระเงิน → ใบเสร็จ |
| queue | คิว / นัดหมาย | ตารางคิวรายวัน, กดช่องว่างเพื่อจอง, ยืนยัน/ยกเลิก/เสร็จสิ้น, จำนวนคิวค้าง |
| jobs | งาน / ออเดอร์ | บอร์ด 4 คอลัมน์ (ใหม่/กำลังทำ/เสร็จ/ส่งแล้ว) + ปุ่มเลื่อนสถานะ + มอบหมายช่าง |
| members | ลูกค้า / สมาชิก | ตารางค้นหาได้, ระดับสมาชิก, คะแนน, ยอดใช้จ่ายสะสม, เพิ่มลูกค้าใหม่ |
| stock | สต็อก & ต้นทุน | ตารางสินค้า + ต้นทุน/กำไรต่อชิ้น + ปุ่มรับเข้า/ปรับ -, ของใกล้หมดไฮไลต์, มูลค่าสต็อกรวม |
| documents | ใบเสร็จ / ใบกำกับภาษี | รายการเอกสารย้อนหลัง, เปิดดูซ้ำ, พิมพ์, สรุป VAT ที่ต้องนำส่ง |
| reports | ยอดขาย & รายงาน | เปลี่ยนช่วง 7/30 วัน, กราฟแท่ง, สินค้าขายดี 5 อันดับ, ช่องทางชำระ, ปุ่มส่งออก CSV |
| automation | แจ้งเตือนอัตโนมัติ | การ์ดกฎ 5 ข้อ เปิด/ปิดได้ + ตัวอย่างข้อความ LINE ที่ลูกค้าจะได้รับ |
| settings | ตั้งร้าน & ทีมงาน | ข้อมูลร้าน/สาขา/เลขภาษี, VAT, ส่วนลดสมาชิก, รายชื่อทีม + สิทธิ์, ปุ่มบันทึก |
| integrations | เชื่อมต่อระบบ | LINE OA, Google Sheets, PromptPay, เครื่องพิมพ์ — การ์ดสถานะ เชื่อม/ไม่เชื่อม + คำอธิบายสั้น |

## เดโมโครม (ต้องมีทุกหน้า — อยู่ในเชลล์แล้ว แต่ view ต้องไม่ทับ)
- แถบ "เดโม · ข้อมูลตัวอย่าง" + ปุ่ม **รีเซ็ตเดโม** + สลับบทบาท (เจ้าของ/พนักงาน) — อยู่ใน topbar ของเชลล์
- ข้อมูลไม่เคยออกนอกเครื่อง, ไม่มี backend

## ทำเสร็จเมื่อ (done-test)
1. `node --check` ผ่านทุกไฟล์ JS (หรือ `node -e "import('./app/views/pos.js')"` ไม่ error)
2. เปิด `app/preview.html` ใน Chrome แล้วกดได้ทั้ง 11 โมดูล ไม่มี error ใน console
3. POS: กดสินค้า 3 อย่าง → ยอดตรง → ชำระเงิน → ใบเสร็จมี 5 บรรทัดเงินบวกกันลงตัว → สต็อกลดจริง
4. เพิ่มคิว/เลื่อนงาน/ปรับสต็อก แล้วรีเฟรชหน้า (F5) ข้อมูลยังอยู่
5. ไม่มี request ออกนอกเครื่อง (ดู Network tab: 0)
6. ความกว้าง 360px ไม่มีแถบเลื่อนแนวนอนของหน้า

## ห้าม
- ห้ามแตะไฟล์ที่หัวหน้าแชต owns (index.html, demo/, website/, quote/, assets/common.css, app/index.html, app/shell.js)
- ห้ามใช้ framework/CDN/ฟอนต์ออนไลน์
- ห้ามใส่ตัวเลขปลอมที่คำนวณไม่ตรงกัน (เช่น KPI ประกาศ 100 บาท แต่ตารางรวมได้ 120)
