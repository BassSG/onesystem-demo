/* views/jobs.js — งาน / ออเดอร์ */
import { icon } from '../icons.js';
import { pageHead, kpiRich } from '../ui.js';

export const meta = {
  id: 'jobs', title: 'งาน / ออเดอร์',
  sub: 'งานไหลเป็นสถานะ — เลื่อนด้วยการกดครั้งเดียว',
  group: 'งานประจำวัน', icon: 'kanban'
};

const COLS = [
  { id: 'new', name: 'ใหม่', tone: 'info', hint: 'รอเริ่มงาน' },
  { id: 'doing', name: 'กำลังทำ', tone: 'warn', hint: 'ช่างกำลังทำ' },
  { id: 'done', name: 'เสร็จแล้ว', tone: 'accent', hint: 'รอส่ง/รอรับ' },
  { id: 'sent', name: 'ส่งแล้ว', tone: 'ok', hint: 'ปิดงาน' }
];

const dayDiff = iso => {
  const d = new Date(iso + 'T00:00:00');
  const t = new Date(); t.setHours(0, 0, 0, 0);
  return Math.round((d - t) / 86400000);
};

export function render(env) {
  const s = env.state;
  const total = s.jobs.reduce((a, j) => a + (j.amount || 0), 0);
  const open = s.jobs.filter(j => j.status === 'new' || j.status === 'doing');
  const openValue = open.reduce((a, j) => a + (j.amount || 0), 0);
  const late = s.jobs.filter(j => j.status !== 'sent' && dayDiff(j.due) < 0).length;

  return pageHead(
    'งาน / ออเดอร์',
    `${s.jobs.length} งานในระบบ · มูลค่ารวม ${env.money(total)}`,
    `<button class="btn" data-go="queue">${icon('calendar')} ดูคิว</button>`
  ) + `
  <div class="grid kpis" style="grid-template-columns:repeat(4,1fr);margin-bottom:1rem">
    ${kpiRich({ label: 'งานค้าง', value: String(open.length), icon: icon('kanban'), tone: 'accent',
      sub: 'มูลค่า ' + env.money(openValue) })}
    ${kpiRich({ label: 'เลยกำหนด', value: String(late), icon: icon('alert'),
      sub: late ? 'ต้องตามงานก่อน' : 'ไม่มีงานเลยกำหนด' })}
    ${kpiRich({ label: 'ปิดแล้ว', value: String(s.jobs.length - open.length), icon: icon('check'),
      sub: 'เสร็จหรือส่งถึงลูกค้า' })}
    ${kpiRich({ label: 'มูลค่างาน', value: env.money(total), icon: icon('chart'), sub: 'จากราคารายการ' })}
  </div>

  <div class="board">
    ${COLS.map(c => {
      const items = s.jobs.filter(j => j.status === c.id);
      const value = items.reduce((a, j) => a + (j.amount || 0), 0);
      return `<section class="bcol bcol--${c.tone}">
        <div class="bcol__h">
          <span class="bcol__dot"></span>${c.name}
          <span class="badge badge--${c.tone === 'accent' ? 'accent' : c.tone}">${items.length}</span>
          <span class="spacer"></span>
          <span class="micro muted">${env.money(value)}</span>
        </div>
        <p class="bcol__hint">${c.hint}</p>
        ${items.map(j => {
          const d = dayDiff(j.due);
          const dueTone = d < 0 ? 'bad' : d === 0 ? 'warn' : '';
          const dueText = d < 0 ? 'เลย ' + Math.abs(d) + ' วัน' : d === 0 ? 'วันนี้' : 'อีก ' + d + ' วัน';
          return `<article class="jcard" data-job="${j.id}">
            <div class="jcard__top">
              <span class="avatar" style="width:26px;height:26px;font-size:.7rem">${j.customer === 'ลูกค้าทั่วไป' ? icon('user') : env.esc(j.customer.replace(/^คุณ/, '').slice(0, 1))}</span>
              <span class="jcard__who"><b>${env.esc(j.customer)}</b><small>${env.esc(j.item)}</small></span>
            </div>
            <div class="jcard__meta">
              <span class="badge ${dueTone ? 'badge--' + dueTone : ''}">${icon('clock')} ${dueText}</span>
              <span class="jcard__amt num">${env.money(j.amount)}</span>
            </div>
            <div class="jcard__foot">
              <span class="micro muted">${icon('user')} ${env.esc(j.staff)}</span>
              <span class="row" style="gap:.2rem;margin-left:auto">
                ${c.id !== 'new' ? `<button class="btn btn--sm btn--ghost" data-move="${j.id}" data-dir="-1" aria-label="ย้อนสถานะ">${icon('arrowLeft')}</button>` : ''}
                ${c.id !== 'sent' ? `<button class="btn btn--sm btn--quiet" data-move="${j.id}" data-dir="1">${icon('arrowRight')}</button>` : ''}
              </span>
            </div>
          </article>`;
        }).join('') || `<div class="empty bcol__empty"><span>ไม่มีงานในคอลัมน์นี้</span></div>`}
      </section>`;
    }).join('')}
  </div>`;
}

export function mount(root, env) {
  const s = env.state;

  root.addEventListener('click', e => {
    const mv = e.target.closest('[data-move]');
    if (mv) {
      e.stopPropagation();
      const j = s.jobs.find(x => x.id === mv.dataset.move);
      if (!j) return;
      const i = COLS.findIndex(c => c.id === j.status);
      const next = Math.min(COLS.length - 1, Math.max(0, i + Number(mv.dataset.dir)));
      j.status = COLS[next].id;
      env.save(); env.refresh();
      env.toast('ย้ายงานเป็น “' + COLS[next].name + '” แล้ว');
      return;
    }

    const card = e.target.closest('[data-job]');
    if (!card) return;
    const j = s.jobs.find(x => x.id === card.dataset.job);
    if (!j) return;
    const d = dayDiff(j.due);
    env.modal({
      title: j.customer + ' · ' + j.id,
      body: `<div class="stack--sm">
        <div class="row" style="justify-content:space-between"><span class="muted">รายการ</span><b>${env.esc(j.item)}</b></div>
        <div class="row" style="justify-content:space-between"><span class="muted">ผู้รับผิดชอบ</span><b>${env.esc(j.staff)}</b></div>
        <div class="row" style="justify-content:space-between"><span class="muted">กำหนดส่ง</span><b>${new Date(j.due).toLocaleDateString('th-TH', { day: 'numeric', month: 'short' })}${d < 0 ? ' (เลยกำหนด)' : ''}</b></div>
        <div class="row" style="justify-content:space-between"><span class="muted">มูลค่า</span><b>${env.money(j.amount)}</b></div>
        <div class="row" style="justify-content:space-between"><span class="muted">สถานะ</span><b>${COLS.find(c => c.id === j.status).name}</b></div>
      </div>`,
      footer: `${COLS.filter(c => c.id !== j.status).map(c =>
        `<button class="btn ${c.id === 'sent' ? 'btn--pri' : ''}" data-set="${c.id}">ย้ายไป “${c.name}”</button>`).join('')}
        <button class="btn btn--ghost" data-close>ปิด</button>`
    });
    root.querySelectorAll('#modal [data-set]').forEach(b => {
      b.onclick = () => {
        j.status = b.dataset.set;
        env.save(); env.closeModal(); env.refresh();
        env.toast('ย้ายงานเป็น “' + COLS.find(c => c.id === j.status).name + '” แล้ว');
      };
    });
  });
}
