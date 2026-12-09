/* motion.js — เปิดตัวเมื่อเลื่อนถึง · ตัวเลขวิ่ง · เงาใต้หัวเว็บ
   ไม่มีไลบรารี ใช้ IntersectionObserver ตัวเดียว */

(function () {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* 1) เผยเนื้อหาเมื่อเลื่อนถึง */
  const items = document.querySelectorAll('.reveal');
  if (!reduce && 'IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach(e => {
        if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    items.forEach(el => io.observe(el));
  } else {
    items.forEach(el => el.classList.add('in'));
  }

  /* 2) ตัวเลขวิ่ง — <b data-count="10" data-suffix=" ระบบ"> */
  const nums = document.querySelectorAll('[data-count]');
  const runCount = (el) => {
    const to = Number(el.dataset.count) || 0;
    const dur = Number(el.dataset.dur) || 1100;
    const prefix = el.dataset.prefix || '';
    const suffix = el.dataset.suffix || '';
    const dec = Number(el.dataset.dec || 0);
    if (reduce) { el.textContent = prefix + to.toLocaleString('th-TH') + suffix; return; }
    const t0 = performance.now();
    const final = prefix + to.toLocaleString('th-TH', { minimumFractionDigits: dec, maximumFractionDigits: dec }) + suffix;
    const tick = (t) => {
      const p = Math.min(1, (t - t0) / dur);
      const eased = 1 - Math.pow(1 - p, 3);
      const v = to * eased;
      el.textContent = prefix + v.toLocaleString('th-TH', { minimumFractionDigits: dec, maximumFractionDigits: dec }) + suffix;
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
    /* กันเลขค้างกลางทาง (แท็บพื้นหลัง/เครื่องช้า) */
    setTimeout(() => { el.textContent = final; }, dur + 350);
  };
  if ('IntersectionObserver' in window) {
    const io2 = new IntersectionObserver((entries) => {
      entries.forEach(e => { if (e.isIntersecting) { runCount(e.target); io2.unobserve(e.target); } });
    }, { threshold: 0.4 });
    nums.forEach(el => io2.observe(el));
  } else {
    nums.forEach(runCount);
  }

  /* 3) เงาใต้หัวเว็บ */
  const nav = document.querySelector('.lpnav');
  if (nav) {
    const onScroll = () => nav.classList.toggle('is-scrolled', window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
  }

  /* 4) เอียงเบา ๆ ตามเมาส์ให้ภาพฮีโร่ (เฉพาะจอใหญ่) */
  const tilt = document.querySelector('[data-tilt]');
  if (tilt && !reduce && window.matchMedia('(pointer:fine)').matches) {
    const box = tilt.parentElement;
    box.addEventListener('mousemove', (e) => {
      const r = box.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5;
      const y = (e.clientY - r.top) / r.height - 0.5;
      tilt.style.transform = `perspective(1200px) rotateY(${x * 4}deg) rotateX(${-y * 3}deg)`;
    });
    box.addEventListener('mouseleave', () => { tilt.style.transform = ''; });
  }
})();
