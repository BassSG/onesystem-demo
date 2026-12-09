/* build-demos.mjs — สร้างหน้าเดโมรายโมดูล (ไฟล์ละหน้า ไม่มีเมนูข้าง)
   ใช้: node tools/build-demos.mjs */
import { mkdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const MODULES = ['pos', 'queue', 'jobs', 'members', 'stock', 'documents', 'reports', 'automation', 'settings', 'integrations'];

const page = id => `<!doctype html>
<html lang="th" data-biz="cafe">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>เดโม · ${id} — ONESYSTEM</title>
<meta name="description" content="ลองใช้งานระบบ ${id} ของ ONESYSTEM — เดโมจริง กดได้ทุกปุ่ม ไม่ต้องสมัคร">
<meta name="theme-color" content="#0B1220">
<link rel="stylesheet" href="../../assets/common.css">
<link rel="stylesheet" href="../../app/views.css">
<link rel="stylesheet" href="../../app/micro.css">
<link rel="stylesheet" href="../../assets/theme.css">
<script src="../../assets/theme.js"></script>
</head>
<body class="micro" data-module="${id}">
<main class="screen" id="screen"></main>
<div class="modal" id="modal" hidden></div>
<div class="toast" id="toast" role="status" aria-live="polite"></div>
<script type="module" src="../../app/micro.js"></script>
</body>
</html>
`;

let n = 0;
for (const id of MODULES) {
  const dir = path.join(ROOT, 'demo', id);
  mkdirSync(dir, { recursive: true });
  writeFileSync(path.join(dir, 'index.html'), page(id), 'utf8');
  n++;
}
console.log(`สร้างหน้าเดโม ${n} หน้า: ${MODULES.join(', ')}`);
