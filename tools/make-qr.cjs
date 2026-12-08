/* make-qr.cjs — สร้างไฟล์ QR (PNG) จาก URL ที่ระบุ และตรวจตัวเองด้วยการถอดรหัสกลับ
   ใช้:  node tools/make-qr.cjs "http://192.168.1.53:8080/" ../qr-demo.png 900        */
const fs = require('fs');
const path = require('path');
const zlib = require('zlib');
const qrcode = require('../assets/qr.js');
const jsQR = require('jsqr');   // ติดตั้งไว้ใน tools/node_modules (npm install jsqr)

const url = process.argv[2];
if (!url) { console.error('ต้องระบุ URL'); process.exit(1); }
const out = path.resolve(__dirname, process.argv[3] || '../qr-demo.png');
const target = Number(process.argv[4] || 900);

/* --- 1) สร้างเมทริกซ์ QR --- */
const q = qrcode(0, 'M');
q.addData(url);
q.make();
const n = q.getModuleCount();
const quiet = 4;                                  // ขอบขาวตามมาตรฐาน 4 โมดูล
const scale = Math.max(1, Math.floor(target / (n + quiet * 2)));
const size = (n + quiet * 2) * scale;

/* --- 2) วาดลงพิกเซลเทา (0 = ดำ) แล้วถอดรหัสกลับเพื่อยืนยัน --- */
const px = Buffer.alloc(size * size, 255);
for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
  if (!q.isDark(y, x)) continue;
  const x0 = (x + quiet) * scale, y0 = (y + quiet) * scale;
  for (let dy = 0; dy < scale; dy++) px.fill(0, (y0 + dy) * size + x0, (y0 + dy) * size + x0 + scale);
}
const rgba = Buffer.alloc(size * size * 4);
for (let i = 0; i < size * size; i++) {
  rgba[i * 4] = rgba[i * 4 + 1] = rgba[i * 4 + 2] = px[i];
  rgba[i * 4 + 3] = 255;
}
const decoded = jsQR(new Uint8ClampedArray(rgba), size, size);
const ok = !!decoded && decoded.data === url;

/* --- 3) เขียน PNG (เทา 8 บิต ไม่ต้องพึ่งไลบรารีภายนอก) --- */
const table = (() => { const t = new Int32Array(256); for (let i = 0; i < 256; i++) { let c = i; for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; t[i] = c; } return t; })();
const crc32 = buf => { let c = 0xFFFFFFFF; for (const b of buf) c = table[(c ^ b) & 0xFF] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; };
const chunk = (type, data) => {
  const len = Buffer.alloc(4); len.writeUInt32BE(data.length);
  const td = Buffer.concat([Buffer.from(type, 'ascii'), data]);
  const crc = Buffer.alloc(4); crc.writeUInt32BE(crc32(td));
  return Buffer.concat([len, td, crc]);
};
const ihdr = Buffer.alloc(13);
ihdr.writeUInt32BE(size, 0); ihdr.writeUInt32BE(size, 4);
ihdr[8] = 8; ihdr[9] = 0; ihdr[10] = 0; ihdr[11] = 0; ihdr[12] = 0;
const raw = Buffer.alloc((size + 1) * size);
for (let y = 0; y < size; y++) { raw[y * (size + 1)] = 0; px.copy(raw, y * (size + 1) + 1, y * size, (y + 1) * size); }
const png = Buffer.concat([
  Buffer.from([0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A]),
  chunk('IHDR', ihdr), chunk('IDAT', zlib.deflateSync(raw, { level: 9 })), chunk('IEND', Buffer.alloc(0))
]);
fs.writeFileSync(out, png);

console.log(JSON.stringify({
  url, file: out, bytes: png.length, modules: n, scale, size,
  decode: decoded ? decoded.data : null, match: ok
}, null, 1));
if (!ok) process.exit(2);
