/* home-v2.js — homepage interactions: mobile menu, sticky CTA, responsive demo player */
(() => {
  const body = document.body;
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- mobile menu ---------- */
  const menuBtn = document.querySelector('.lpnav__menu');
  const drawer = document.getElementById('mobile-nav');
  if (menuBtn && drawer) {
    let lastFocus = null;

    const openMenu = () => {
      lastFocus = document.activeElement;
      drawer.hidden = false;
      body.classList.add('mnav-open');
      menuBtn.setAttribute('aria-expanded', 'true');
      menuBtn.setAttribute('aria-label', 'ปิดเมนู');
      requestAnimationFrame(() => {
        const closeBtn = drawer.querySelector('.mnav__close');
        if (closeBtn) closeBtn.focus();
      });
    };

    const closeMenu = () => {
      if (drawer.hidden) return;
      drawer.hidden = true;
      body.classList.remove('mnav-open');
      menuBtn.setAttribute('aria-expanded', 'false');
      menuBtn.setAttribute('aria-label', 'เปิดเมนู');
      if (lastFocus && typeof lastFocus.focus === 'function') lastFocus.focus();
    };

    menuBtn.addEventListener('click', () => (drawer.hidden ? openMenu() : closeMenu()));
    drawer.querySelectorAll('[data-mnav-close]').forEach(el => el.addEventListener('click', closeMenu));
    drawer.querySelectorAll('.mnav__links a').forEach(a => a.addEventListener('click', closeMenu));

    const drawerLine = drawer.querySelector('[data-line-open]');
    if (drawerLine) drawerLine.addEventListener('click', closeMenu);

    document.addEventListener('keydown', event => {
      if (drawer.hidden) return;
      if (event.key === 'Escape') {
        event.preventDefault();
        closeMenu();
        return;
      }
      if (event.key !== 'Tab') return;
      const items = Array.from(drawer.querySelectorAll('a[href], button:not([disabled])'))
        .filter(el => el.offsetParent !== null);
      if (!items.length) return;
      const first = items[0];
      const last = items[items.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    });

    window.matchMedia('(min-width: 1121px)').addEventListener('change', event => {
      if (event.matches) closeMenu();
    });
  }

  /* ---------- sticky mobile CTA ---------- */
  const cta = document.querySelector('.mcta');
  const footer = document.querySelector('.lfoot');
  const videoPlayer = document.querySelector('[data-video-player]');
  if (cta) {
    let scheduled = false;
    const updateCta = () => {
      scheduled = false;
      const footerNear = footer ? footer.getBoundingClientRect().top <= window.innerHeight - 70 : false;
      const playerRect = videoPlayer ? videoPlayer.getBoundingClientRect() : null;
      const playerNear = playerRect ? (playerRect.top < window.innerHeight - 80 && playerRect.bottom > 80) : false;
      const show = window.scrollY > 540 && !footerNear && !playerNear && !body.classList.contains('mnav-open') && !body.classList.contains('line-oa-open');
      cta.classList.toggle('is-on', show);
      cta.setAttribute('aria-hidden', String(!show));
    };
    const schedule = () => {
      if (scheduled) return;
      scheduled = true;
      requestAnimationFrame(updateCta);
    };
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    window.addEventListener('mnavchange', schedule);
    updateCta();
  }

  /* ---------- responsive demo player ---------- */
  const video = document.getElementById('demo-video');
  const player = document.querySelector('[data-video-player]');
  if (video && player) {
    const playBtn = player.querySelector('[data-video-play]');
    const chapters = Array.from(document.querySelectorAll('.vf2__ch'));
    const mobileQuery = window.matchMedia('(max-width: 820px)');
    const srcDesktop = video.dataset.srcDesktop;
    const srcMobile = video.dataset.srcMobile;
    const posterDesktop = video.dataset.posterDesktop;
    const posterMobile = video.dataset.posterMobile;
    let started = false;

    const applySource = (keepTime = false) => {
      const src = mobileQuery.matches ? srcMobile : srcDesktop;
      if (video.getAttribute('poster') !== (mobileQuery.matches ? posterMobile : posterDesktop)) {
        video.setAttribute('poster', mobileQuery.matches ? posterMobile : posterDesktop);
      }
      if (src && video.getAttribute('src') !== src) {
        const time = keepTime ? video.currentTime : 0;
        video.setAttribute('src', src);
        video.load();
        if (keepTime && time) {
          try { video.currentTime = time; } catch {}
        }
      }
    };

    const playAt = seek => {
      started = true;
      applySource();
      video.controls = true;
      player.classList.add('is-playing');

      const start = () => {
        if (typeof seek === 'number') {
          try { video.currentTime = seek; } catch {}
        } else if (video.ended) {
          try { video.currentTime = 0; } catch {}
        }
        const promise = video.play();
        if (promise && typeof promise.catch === 'function') promise.catch(() => {});
      };

      if (video.readyState >= 1) {
        start();
      } else {
        video.addEventListener('loadedmetadata', start, { once: true });
        const promise = video.play();
        if (promise && typeof promise.catch === 'function') promise.catch(() => {});
      }
    };

    applySource();
    if (playBtn) playBtn.addEventListener('click', () => playAt());

    chapters.forEach(btn => {
      btn.addEventListener('click', () => {
        const seek = Number(btn.dataset.seek);
        playAt(Number.isFinite(seek) ? seek : 0);
      });
    });

    chapters.forEach(btn => btn.classList.toggle('is-active', btn === chapters[0]));

    video.addEventListener('timeupdate', () => {
      const time = video.currentTime;
      let active = chapters[0] || null;
      chapters.forEach(btn => {
        const start = Number(btn.dataset.seek);
        if (Number.isFinite(start) && time >= start - 0.15) active = btn;
      });
      chapters.forEach(btn => btn.classList.toggle('is-active', btn === active));
    });

    video.addEventListener('ended', () => {
      player.classList.remove('is-playing');
      const label = playBtn && playBtn.querySelector('b');
      if (label) label.textContent = 'เล่นอีกครั้ง';
    });

    mobileQuery.addEventListener('change', () => {
      if (!started) {
        applySource();
        return;
      }
      const wasPlaying = !video.paused && !video.ended;
      video.pause();
      applySource(true);
      if (wasPlaying) {
        const promise = video.play();
        if (promise && typeof promise.catch === 'function') promise.catch(() => {});
      }
    });

    const lineOpeners = document.querySelectorAll('[data-line-open]');
    lineOpeners.forEach(el => el.addEventListener('click', () => {
      window.dispatchEvent(new Event('mnavchange'));
    }));
  }

  /* ---------- back to top ---------- */
  document.querySelectorAll('[data-backtop]').forEach(link => {
    link.addEventListener('click', event => {
      event.preventDefault();
      window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
    });
  });
})();
