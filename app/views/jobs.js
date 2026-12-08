/* views/jobs.js — งาน / ออเดอร์ */
import { icon } from '../icons.js';
import { pageHead, kpi } from '../ui.js';

export const meta = {
  id: 'jobs', title: 'งาน / ออเดอร์',
  sub: 'งานไหลเป็นสถานะ — เลื่อนด้วยการกดครั้งเดียว',
  group: 'งานประจำวัน', icon: 'kanban'
};

const COLS = [
  { id: 'new', name: 'ใหม่', tone: 'info' },
  { id: 'doing', name: 'กำลังทำ', tone: 'warn' },
  { id: 'done', name: 'เสร็จแล้ว', tone: 'accent' },
  { id: 'sent', name: 'ส่งแล้ว', tone: 'ok' }
];

export function render(env) {
  const s = env.state;
  const total = s.jobs.reduce((a, j) => a + (j.amount || 0), 0);
  const done = s.jobs.filter(j => j.status === 'done' || j.status === 'sent').length;

  return pageHead(
    'งาน / ออเดอร์',
    `${s.jobs.length} งานในระบบ · มูลค่ารวม ${env.money(total)}`,
    `<button class="btn" data-go="queue">${icon('calendar')} ดูคิว</button>`
  ) + `
  <div class="grid kpis" style="grid-template-columns:repeat(4,1fr);margin-bottom:1rem">
    ${kpi('งานทั้งหมด', String(s.jobs.length), 'ในบอร์ดนี้', 'accent')}
    ${kpi('งานค้าง', String(s.jobs.length - done), 'ยังไม่ปิดงาน')}
    ${kpi('ปิดแล้ว', String(done), 'เสร็จหรือส่งถึงลูกค้า')}
    ${kpi('มูลค่างาน', env.money(total), 'จากราคารายการ')}
  </div>
  <div class="board">
    ${COLS.map(c => {
      const items = s.jobs.filter(j => j.status === c.id);
      return `<section class="bcol">
        <div class="bcol__h">${c.name}<span class="badge badge--${c.tone}">${items.length}</span></div>
        ${items.map(j => `
          <article class="jcard">
            <b>${env.esc(j.customer)}</b>
            <small>${env.esc(j.item)}</small>
            <small>${icon('user')} ${env.esc(j.staff)} · ${env.money(j.amount)}</small>
            <small>${icon('clock')} กำหนด ${new Date(j.due).toLocaleDateString('th-TH', { day: 'numeric', month: 'short' })}</small>
            <div class="jcard__f">
              ${c.id !== 'new' ? `<button class="btn btn--sm btn--quiet" data-move="${j.id}" data-dir="-1" aria-label="ย้อนสถานะ">${icon('arrowLeft')}</button>` : ''}
              ${c.id !== 'sent' ? `<button class="btn btn--sm btn--pri" data-move="${j.id}" data-dir="1">เลื่อนสถานะ ${icon('arrowRight')}</button>` : ''}
            </div>
          </article>`).join('') || `<div class="empty" style="padding:1rem"><span>ไม่มีงานในคอลัมน์นี้</span></div>`}
      </section>`;
    }).join('')}
  </div>`;
}

export function mount(root, env) {
  const s = env.state;
  root.addEventListener('click', e => {
    const b = e.target.closest('[data-move]');
    if (!b) return;
    const j = s.jobs.find(x => x.id === b.dataset.move);
    if (!j) return;
    const i = COLS.findIndex(c => c.id === j.status);
    const next = Math.min(COLS.length - 1, Math.max(0, i + Number(b.dataset.dir)));
    j.status = COLS[next].id;
    env.save(); env.refresh();
    env.toast('ย้ายงานเป็น “' + COLS[next].name + '” แล้ว');
  });
}
