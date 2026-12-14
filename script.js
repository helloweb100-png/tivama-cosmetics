/* ==========================================================
   Tivama Cosmetic's · «El Camerino Dorado»
   Vanilla JS. anime.js 3.2.2 es solo una mejora opcional.
   ========================================================== */
(function () {
  'use strict';
  window.__tivama = true;

  /* ---------- WhatsApp: ÚNICA fuente de números ---------- */
  const SUCURSALES = {
    oriente:   { nombre: 'Emiliano Zapata Oriente', wa: '529997383133' },
    juanpablo: { nombre: 'Juan Pablo II',           wa: '529991520193' }
  };

  /* ---------- Utilidades ---------- */
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const root = document.documentElement;
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const ease = t => (t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);
  const RM = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const FINE = window.matchMedia('(pointer: fine)').matches && window.matchMedia('(hover: hover)').matches;
  const mqPin = window.matchMedia('(min-width: 900px)');
  const mqSmall = window.matchMedia('(max-width: 700px)');
  if (RM) root.classList.add('rm');

  const pointer = { x: -999, y: -999, in: false };
  const tasks = [];
  let heroOn = true, closeOn = false;

  /* ==========================================================
     WhatsApp
     ========================================================== */
  const hasWA = Object.values(SUCURSALES).some(s => s.wa);
  const defSuc = () => (SUCURSALES.oriente.wa ? 'oriente' : (SUCURSALES.juanpablo.wa ? 'juanpablo' : null));
  function waURL(suc, msg) {
    const s = SUCURSALES[suc];
    if (!s || !s.wa) return null;
    return 'https://wa.me/' + s.wa + '?text=' + encodeURIComponent(msg);
  }
  function setWA(el) {
    const suc = el.dataset.suc || defSuc();
    const url = suc ? waURL(suc, el.dataset.msg || 'Hola Tivama Cosmetics, quiero información.') : null;
    if (!url) { el.hidden = true; el.style.display = 'none'; return; }
    el.href = url; el.target = '_blank'; el.rel = 'noopener';
  }
  function initWA() {
    if (!hasWA) {
      $$('[data-wa]').forEach(el => { el.hidden = true; el.style.display = 'none'; });
      const f = $('#waFloat'); if (f) f.classList.add('is-off');
      return;
    }
    $$('[data-wa]').forEach(setWA);
    const btn = $('#waBtn'), pop = $('#waPop'), bubble = $('#waBubble');
    if (!btn) return;
    btn.addEventListener('click', e => {
      e.stopPropagation();
      const open = pop.hidden;
      pop.hidden = !open;
      btn.setAttribute('aria-expanded', String(open));
      bubble.classList.remove('show');
    });
    document.addEventListener('click', e => {
      if (!pop.hidden && !e.target.closest('#waFloat')) { pop.hidden = true; btn.setAttribute('aria-expanded', 'false'); }
    });
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape' && !pop.hidden) { pop.hidden = true; btn.setAttribute('aria-expanded', 'false'); btn.focus(); }
    });
    setTimeout(() => {
      if (pop.hidden) { bubble.classList.add('show'); setTimeout(() => bubble.classList.remove('show'), 5000); }
    }, 7000);
  }

  /* ==========================================================
     Cargador
     ========================================================== */
  function runLoader() {
    const loader = $('#loader');
    const bulbs = $$('.ld__b');
    const pctEl = $('#ldPct'), line = $('#ldLine');
    let finished = false;
    const finish = () => {
      if (finished) return; finished = true;
      if (loader) loader.remove();
      root.classList.remove('is-loading');
      root.classList.add('is-ready');
      onReady();
    };
    if (!loader) { finish(); return; }
    const start = performance.now();
    const dur = RM ? 500 : 1500;
    (function tick(now) {
      if (finished) return;
      const t = now - start;
      const pct = Math.min(100, Math.round(t / dur * 100));
      if (pctEl) pctEl.textContent = pct;
      if (line) line.style.transform = 'scaleX(' + pct / 100 + ')';
      bulbs.forEach((b, i) => { if (t > i * 110) b.classList.add('on'); });
      if (t < dur + 50) requestAnimationFrame(tick);
    })(start);
    if (RM) { setTimeout(finish, 600); return; }
    setTimeout(() => loader.classList.add('flash'), 1500);
    setTimeout(() => loader.classList.add('open'), 1700);
    setTimeout(finish, 2300);
  }

  /* ==========================================================
     Separar titulares en palabras
     ========================================================== */
  function splitWords(el) {
    const nodes = Array.from(el.childNodes);
    let n = 0;
    const frag = document.createDocumentFragment();
    const wrap = child => {
      const w = document.createElement('span'); w.className = 'w';
      const inner = document.createElement('span'); inner.style.setProperty('--wi', n++);
      inner.appendChild(child); w.appendChild(inner); return w;
    };
    nodes.forEach(node => {
      if (node.nodeType === 3) {
        node.textContent.split(/(\s+)/).forEach(part => {
          if (!part) return;
          if (/^\s+$/.test(part)) frag.appendChild(document.createTextNode(' '));
          else frag.appendChild(wrap(document.createTextNode(part)));
        });
      } else if (node.nodeType === 1 && node.classList.contains('sr-only')) {
        frag.appendChild(node);
      } else {
        frag.appendChild(wrap(node));
      }
    });
    el.textContent = '';
    el.appendChild(frag);
  }

  /* ==========================================================
     Revelados (IntersectionObserver + respaldo por geometría)
     ========================================================== */
  let revealItems = [];
  function reveal(el) {
    if (el.classList.contains('is-in')) return;
    el.classList.add('is-in');
    if (el.classList.contains('stat')) runCounter(el);
    if (el.classList.contains('frame') && !root.classList.contains('pins')) {
      el.classList.add('is-open');
      setTimeout(() => el.classList.add('spots-on'), 1300);
    }
  }
  function sweepReveal(all) {
    const vh = window.innerHeight;
    revealItems.forEach(el => {
      if (el.classList.contains('is-in')) return;
      if (all) { reveal(el); return; }
      const r = el.getBoundingClientRect();
      if (r.top < vh * .94 && r.bottom > 0) reveal(el);
    });
  }
  function initReveal() {
    $$('[data-split]').forEach(splitWords);
    revealItems = $$('[data-reveal], [data-split], [data-io]').filter(el => !el.hasAttribute('data-hero'));
    $$('.branch').forEach((b, i) => b.style.setProperty('--bi', i));
    if (RM) { revealItems.forEach(reveal); return; }
    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver(entries => {
        entries.forEach(e => { if (e.isIntersecting) { reveal(e.target); io.unobserve(e.target); } });
      }, { threshold: .12, rootMargin: '0px 0px -6% 0px' });
      revealItems.forEach(el => io.observe(el));
    }
    setTimeout(() => sweepReveal(false), 2000);
    setTimeout(() => sweepReveal(true), 6000);
  }

  /* ==========================================================
     Contadores (anime.js opcional)
     ========================================================== */
  function runCounter(stat) {
    const el = $('[data-count]', stat);
    if (!el) return;
    const target = parseInt(el.dataset.count, 10);
    if (RM || !window.anime) { el.textContent = target; return; }
    const o = { v: 0 };
    el.textContent = '0';
    window.anime({ targets: o, v: target, duration: 1600, easing: 'easeOutExpo', round: 1,
      update: () => { el.textContent = o.v; }, complete: () => { el.textContent = target; } });
    setTimeout(() => { el.textContent = target; }, 2400);
  }

  /* ==========================================================
     Ráfaga de destellos en botones (anime.js opcional)
     ========================================================== */
  function burst(btn) {
    if (RM || !window.anime) return;
    for (let i = 0; i < 10; i++) {
      const s = document.createElement('i'); s.className = 'sp-burst'; btn.appendChild(s);
      const ang = Math.random() * Math.PI * 2, d = 40 + Math.random() * 60;
      window.anime({ targets: s, translateX: Math.cos(ang) * d, translateY: Math.sin(ang) * d * .6, scale: [1.3, 0], opacity: [1, 0], rotate: 180,
        duration: 650 + Math.random() * 400, easing: 'easeOutQuad', complete: () => s.remove() });
    }
  }
  function initBursts() {
    $$('[data-burst]').forEach(b => {
      let t = 0;
      b.addEventListener('pointerenter', () => { const n = Date.now(); if (n - t > 900) { t = n; burst(b); } });
      b.addEventListener('click', () => burst(b));
    });
  }

  /* ==========================================================
     Partículas de polvo dorado y destellos (canvas)
     ========================================================== */
  class Particles {
    constructor(cv, nDust, nStars) {
      this.cv = cv; this.ctx = cv.getContext('2d'); this.nDust = nDust; this.nStars = nStars;
      this.dust = []; this.stars = []; this.fx = []; this.w = 0; this.h = 0; this.resize();
    }
    resize() {
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      const r = this.cv.getBoundingClientRect();
      this.w = r.width; this.h = r.height;
      this.cv.width = Math.max(1, Math.round(r.width * dpr));
      this.cv.height = Math.max(1, Math.round(r.height * dpr));
      this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (!this.dust.length && this.w) this.seed();
    }
    seed() {
      for (let i = 0; i < this.nDust; i++) this.dust.push({
        x: Math.random() * this.w, y: Math.random() * this.h, r: .5 + Math.random() * 1.7, a: .2 + Math.random() * .7,
        ph: Math.random() * 6.28, sp: .6 + Math.random() * 1.6, vy: -(8 + Math.random() * 22), vx: 0, vyx: 0
      });
      for (let i = 0; i < this.nStars; i++) this.stars.push({
        x: Math.random() * this.w, y: Math.random() * this.h, s: 4 + Math.random() * 7, rot: Math.random() * 6.28,
        vr: (Math.random() - .5) * .8, vy: -(6 + Math.random() * 12), a: .3 + Math.random() * .6, ph: Math.random() * 6.28
      });
    }
    burst(x, y) {
      for (let i = 0; i < 24; i++) {
        const ang = Math.random() * 6.28, sp = 60 + Math.random() * 160;
        this.fx.push({ x, y, vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp, life: 1, s: 4 + Math.random() * 6, rot: Math.random() * 6.28 });
      }
    }
    star(x, y, s, rot, a) {
      const c = this.ctx;
      c.save(); c.translate(x, y); c.rotate(rot); c.globalAlpha = a; c.fillStyle = '#F7E1A1';
      c.beginPath(); c.moveTo(0, -s); c.quadraticCurveTo(s * .12, -s * .12, s, 0); c.quadraticCurveTo(s * .12, s * .12, 0, s);
      c.quadraticCurveTo(-s * .12, s * .12, -s, 0); c.quadraticCurveTo(-s * .12, -s * .12, 0, -s); c.fill(); c.restore();
    }
    step(t, dt) {
      const c = this.ctx, w = this.w, h = this.h;
      if (!w || !h) return;
      c.clearRect(0, 0, w, h);
      const r = this.cv.getBoundingClientRect();
      const px = pointer.x - r.left, py = pointer.y - r.top;
      const useP = FINE && pointer.in;
      this.dust.forEach(p => {
        if (useP) {
          const dx = p.x - px, dy = p.y - py, d = Math.hypot(dx, dy);
          if (d < 120 && d > .1) { const f = (1 - d / 120) * 260 * dt; p.vx += dx / d * f; p.vyx += dy / d * f; }
        }
        p.vx *= .94; p.vyx *= .94;
        p.y += (p.vy + p.vyx) * dt; p.x += (p.vx + Math.sin(t * .0005 * p.sp + p.ph) * 8) * dt;
        if (p.y < -10) { p.y = h + 10; p.x = Math.random() * w; }
        if (p.x < -10) p.x = w + 10; else if (p.x > w + 10) p.x = -10;
        c.globalAlpha = p.a * (.55 + .45 * Math.sin(t * .002 * p.sp + p.ph));
        c.fillStyle = '#F2D48C'; c.beginPath(); c.arc(p.x, p.y, p.r, 0, 6.283); c.fill();
      });
      this.stars.forEach(s => {
        s.y += s.vy * dt; s.rot += s.vr * dt;
        if (s.y < -20) { s.y = h + 20; s.x = Math.random() * w; }
        this.star(s.x, s.y, s.s, s.rot, s.a * (.5 + .5 * Math.sin(t * .0015 + s.ph)));
      });
      for (let i = this.fx.length - 1; i >= 0; i--) {
        const f = this.fx[i];
        f.x += f.vx * dt; f.y += f.vy * dt; f.vx *= .96; f.vy *= .96; f.life -= dt * .9; f.rot += dt * 3;
        if (f.life <= 0) { this.fx.splice(i, 1); continue; }
        this.star(f.x, f.y, f.s * f.life + 1, f.rot, f.life);
      }
      c.globalAlpha = 1;
    }
  }

  /* ==========================================================
     Hero: bombillas, rotor de palabras, inclinación 3D
     ========================================================== */
  function buildBulbs() {
    const box = $('#bulbs'); if (!box) return;
    const N = 28, frag = document.createDocumentFragment();
    for (let i = 0; i < N; i++) {
      const a = (i / N) * Math.PI * 2 - Math.PI / 2;
      const b = document.createElement('i');
      b.style.setProperty('--i', i);
      b.style.left = (50 + 50 * Math.cos(a)) + '%';
      b.style.top = (50 + 50 * Math.sin(a)) + '%';
      frag.appendChild(b);
    }
    box.appendChild(frag);
  }

  function initRotor() {
    const rotor = $('#rotor'); if (!rotor) return;
    const first = $('.rotor__w', rotor);
    const words = ['brillante', 'luminosa', 'única'];
    words.forEach(w => {
      const s = document.createElement('span');
      s.className = 'rotor__w script is-wait'; s.setAttribute('aria-hidden', 'true'); s.textContent = w;
      rotor.appendChild(s);
    });
    const list = $$('.rotor__w', rotor);
    let idx = 0;
    const setW = () => {
      const pad = parseFloat(getComputedStyle(rotor).paddingLeft) || 0;
      rotor.style.width = (list[idx].offsetWidth + pad * 2) + 'px';
    };
    setW();
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(setW);
    window.addEventListener('resize', setW);
    if (RM) return;
    setInterval(() => {
      if (document.hidden || !heroOn) return;
      const cur = list[idx], nextI = (idx + 1) % list.length, next = list[nextI];
      cur.classList.remove('is-on'); cur.classList.add('is-out');
      next.classList.remove('is-wait', 'is-out'); next.classList.add('is-on');
      idx = nextI; setW();
      setTimeout(() => {
        cur.classList.add('no-t'); cur.classList.remove('is-out'); cur.classList.add('is-wait');
        requestAnimationFrame(() => requestAnimationFrame(() => cur.classList.remove('no-t')));
      }, 800);
    }, 2600);
    void first;
  }

  function initScene(particles) {
    const hero = $('#inicio'), scene = $('#scene'), stage = $('#stage');
    if (!hero || !scene) return;
    if (FINE && !RM) {
      let rx = 0, ry = 0, tx = 0, ty = 0;
      hero.addEventListener('pointermove', e => {
        const r = hero.getBoundingClientRect();
        ty = ((e.clientX - r.left) / r.width - .5) * 14;
        tx = -((e.clientY - r.top) / r.height - .5) * 14;
      });
      hero.addEventListener('pointerleave', () => { tx = 0; ty = 0; });
      tasks.push(() => {
        if (!heroOn) return;
        rx = lerp(rx, tx, .08); ry = lerp(ry, ty, .08);
        scene.style.transform = 'rotateX(' + rx.toFixed(2) + 'deg) rotateY(' + ry.toFixed(2) + 'deg)';
      });
    }
    if (stage && particles) {
      stage.addEventListener('pointerdown', e => {
        const r = particles.cv.getBoundingClientRect();
        particles.burst(e.clientX - r.left, e.clientY - r.top);
      });
    }
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(es => {
        heroOn = es[0].isIntersecting;
        hero.classList.toggle('is-paused', !heroOn);
      }, { threshold: 0 }).observe(hero);
      const cl = $('#cierre');
      if (cl) new IntersectionObserver(es => { closeOn = es[0].isIntersecting; }, { threshold: 0 }).observe(cl);
    }
    document.addEventListener('visibilitychange', () => hero.classList.toggle('is-paused', document.hidden || !heroOn));
  }

  /* ==========================================================
     Marquesina reactiva al scroll
     ========================================================== */
  function initMarquee() {
    const box = $('#marquee'), track = $('#mqTrack');
    if (!box || !track || RM) return;
    box.classList.add('is-driven');
    let x = 0, dir = 1, dirT = 1, smooth = 0, lastY = window.scrollY, on = true, half = track.scrollWidth / 2;
    const upd = () => { half = track.scrollWidth / 2; };
    window.addEventListener('resize', upd); window.addEventListener('load', upd);
    if ('IntersectionObserver' in window) new IntersectionObserver(es => { on = es[0].isIntersecting; }, { rootMargin: '100px' }).observe(box);
    tasks.push((t, dt) => {
      const y = window.scrollY, vel = y - lastY; lastY = y;
      smooth = lerp(smooth, vel, .1);
      if (smooth < -.8) dirT = -1; else if (smooth > .8) dirT = 1;
      dir = lerp(dir, dirT, .08);
      if (!on) return;
      x += (60 + Math.abs(smooth) * 14) * dir * dt;
      if (half) x = ((x % half) + half) % half;
      const skew = clamp(smooth * -.4, -8, 8);
      track.style.transform = 'translate3d(' + (-x).toFixed(1) + 'px,0,0) skewX(' + skew.toFixed(2) + 'deg)';
    });
  }

  /* ==========================================================
     Motor de scroll (--p y --e) + ganchos por sección
     ========================================================== */
  const scrubs = [];
  let catsTrack, catsEl, catsBar, catsCount, shopFrame, chaps, manifestWords = [], threadP, comet, stepEls = [], threadLen = 0;

  function isPinned(s) { return s.pin && root.classList.contains('pins'); }

  const hooks = {
    manifest(s, p, e, pinned) {
      const N = manifestWords.length; if (!N) return;
      const q = pinned ? p : clamp((p - .22) / .4);
      manifestWords.forEach((w, i) => w.style.setProperty('--on', clamp(q * (N + 2) - i).toFixed(3)));
    },
    cats(s, p, e, pinned) {
      if (!pinned) return;
      const idx = Math.min(3, Math.floor(p * 4));
      if (catsBar) catsBar.parentNode.style.setProperty('--bar', p.toFixed(3));
      if (catsBar) catsBar.style.setProperty('--bar', p.toFixed(3));
      if (catsCount) catsCount.textContent = '0' + (idx + 1) + ' / 04';
    },
    shop(s, p, e, pinned) {
      if (!shopFrame) return;
      if (pinned) {
        const k = clamp(p / .4);
        shopFrame.style.setProperty('--k', k.toFixed(3));
        shopFrame.classList.toggle('spots-on', k > .9);
        shopFrame.classList.add('is-in');
        const act = p >= .82 ? 2 : p >= .62 ? 1 : p >= .42 ? 0 : -1;
        chaps.forEach((c, i) => c.classList.toggle('is-on', i === act || (act === -1 && i === 0 && p < .42 && false)));
      } else {
        shopFrame.style.removeProperty('--k');
        chaps.forEach(c => c.classList.add('is-on'));
      }
    },
    dual(s, p) { s.el.style.setProperty('--ee', clamp((p - .1) / .3).toFixed(3)); },
    steps(s) {
      const list = $('#stepsList'); if (!list || !threadP) return;
      const r = list.getBoundingClientRect();
      const q = clamp((window.innerHeight * .6 - r.top) / r.height);
      threadP.style.strokeDashoffset = (1 - q).toFixed(4);
      if (threadLen && comet) {
        const pt = threadP.getPointAtLength(q * threadLen);
        comet.style.left = pt.x + '%'; comet.style.top = (pt.y / 10) + '%';
        comet.style.opacity = q > .005 && q < .995 ? 1 : 0;
      }
      stepEls.forEach((st, i) => st.classList.toggle('is-lit', q >= (i * 2 + 1) / 6 - .03));
    }
  };

  function updateScrub() {
    const vh = window.innerHeight;
    scrubs.forEach(s => {
      const r = s.el.getBoundingClientRect();
      const pinned = isPinned(s);
      let p;
      if (pinned) p = clamp(-r.top / Math.max(1, r.height - vh));
      else p = clamp((vh - r.top) / (vh + r.height));
      const e = ease(p);
      const st = s.el.style;
      st.setProperty('--p', p.toFixed(4));
      st.setProperty('--e', e.toFixed(4));
      st.setProperty('--t', Math.sin(Math.PI * p).toFixed(4));
      if (hooks[s.type]) hooks[s.type](s, p, e, pinned);
    });
    // progreso de página
    const doc = root.scrollHeight - vh;
    const pp = doc > 0 ? clamp(window.scrollY / doc) : 0;
    root.style.setProperty('--page-p', pp.toFixed(4));
    const tt = $('#toTop'); if (tt) tt.classList.toggle('is-visible', window.scrollY > 700);
  }

  function updatePins() {
    const want = mqPin.matches && !RM;
    root.classList.toggle('pins', want);
    if (want && catsTrack && catsEl) {
      const dist = Math.max(0, catsTrack.scrollWidth - window.innerWidth);
      catsEl.style.setProperty('--dist', dist + 'px');
    }
  }

  function initScrub() {
    $$('[data-scrub]').forEach(el => scrubs.push({ el, type: el.dataset.scrub, pin: el.hasAttribute('data-pin') }));
    catsEl = $('#categorias'); catsTrack = $('#catsTrack'); catsBar = $('#catsBar'); catsCount = $('#catsCount');
    shopFrame = $('#frame'); chaps = $$('#chaps .chap');
    threadP = $('#threadP'); comet = $('#comet'); stepEls = $$('.step');
    if (threadP) threadLen = threadP.getTotalLength();

    // Manifiesto: cada palabra en un span
    const mp = $('#manifestP');
    if (mp) {
      const frag = document.createDocumentFragment();
      Array.from(mp.childNodes).forEach(n => {
        if (n.nodeType === 3) {
          n.textContent.split(/(\s+)/).forEach(part => {
            if (!part) return;
            if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(' ')); return; }
            const s = document.createElement('span'); s.className = 'mw'; s.textContent = part; frag.appendChild(s);
          });
        } else { n.classList.add('mw'); frag.appendChild(n); }
      });
      mp.textContent = ''; mp.appendChild(frag);
      manifestWords = $$('.mw', mp);
    }

    // Categorías en móvil: barra de progreso según el deslizamiento
    if (catsTrack) {
      const cards = $$('.pcard', catsTrack);
      catsTrack.addEventListener('scroll', () => {
        if (root.classList.contains('pins')) return;
        const max = catsTrack.scrollWidth - catsTrack.clientWidth;
        const f = max > 0 ? catsTrack.scrollLeft / max : 0;
        catsBar.style.setProperty('--bar', Math.max(.25, f).toFixed(3));
        catsBar.parentNode.style.setProperty('--bar', Math.max(.25, f).toFixed(3));
        const idx = Math.min(cards.length - 1, Math.round(f * (cards.length - 1)));
        catsCount.textContent = '0' + (idx + 1) + ' / 04';
      }, { passive: true });
    }

    updatePins();
    updateScrub();
  }

  /* ==========================================================
     Header, menú y scroll-spy
     ========================================================== */
  function initHeader() {
    const hdr = $('#hdr'), burger = $('#burger'), menu = $('#menu');
    let lastY = window.scrollY;
    const navLinks = $$('.nav a');
    const spyIds = navLinks.map(a => a.getAttribute('href').slice(1));
    const onScroll = () => {
      const y = window.scrollY;
      hdr.classList.toggle('is-small', y > 80);
      if (!root.classList.contains('menu-open')) {
        if (y > lastY + 4 && y > 300) hdr.classList.add('is-hidden');
        else if (y < lastY - 4 || y < 300) hdr.classList.remove('is-hidden');
      }
      lastY = y;
      let cur = null;
      spyIds.forEach(id => { const el = document.getElementById(id); if (el && el.getBoundingClientRect().top <= window.innerHeight * .4) cur = id; });
      navLinks.forEach(a => {
        const on = a.getAttribute('href') === '#' + cur;
        a.classList.toggle('is-active', on);
        if (on) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
      });
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    const setMenu = open => {
      root.classList.toggle('menu-open', open);
      burger.setAttribute('aria-expanded', String(open));
      burger.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú');
      menu.setAttribute('aria-hidden', String(!open));
    };
    burger.addEventListener('click', () => setMenu(!root.classList.contains('menu-open')));
    $$('a', menu).forEach(a => a.addEventListener('click', () => setMenu(false)));
    document.addEventListener('keydown', e => { if (e.key === 'Escape') setMenu(false); });
    mqPin.addEventListener && mqPin.addEventListener('change', () => { if (mqPin.matches) setMenu(false); });
  }

  /* ==========================================================
     Cursor, magnetismo, tilt y luz que sigue al puntero
     ========================================================== */
  function initPointerFx() {
    window.addEventListener('pointermove', e => { pointer.x = e.clientX; pointer.y = e.clientY; pointer.in = true; }, { passive: true });
    document.addEventListener('pointerleave', () => { pointer.in = false; });

    // Luz que sigue al cursor en tarjetas
    $$('[data-spot]').forEach(c => c.addEventListener('pointermove', e => {
      const r = c.getBoundingClientRect();
      c.style.setProperty('--mx', (e.clientX - r.left) + 'px'); c.style.setProperty('--my', (e.clientY - r.top) + 'px');
    }));

    if (!FINE || RM) return;
    root.classList.add('has-cursor');

    // Halo dorado + destellos
    const cur = document.createElement('div'); cur.className = 'cursor'; cur.setAttribute('aria-hidden', 'true'); document.body.appendChild(cur);
    let cx = -100, cy = -100, s = 1, sT = 1, alive = 0, lastSpark = 0;
    document.addEventListener('pointerover', e => {
      sT = e.target.closest && e.target.closest('a, button, summary, label, [role="radio"], input, textarea') ? 1.9 : 1;
      cur.classList.toggle('is-big', sT > 1);
    });
    tasks.push(() => {
      cx = lerp(cx, pointer.x, .15); cy = lerp(cy, pointer.y, .15); s = lerp(s, sT, .15);
      cur.style.setProperty('--x', cx.toFixed(1) + 'px'); cur.style.setProperty('--y', cy.toFixed(1) + 'px'); cur.style.setProperty('--s', s.toFixed(3));
    });
    window.addEventListener('pointermove', e => {
      const now = performance.now();
      if (now - lastSpark < 70 || alive >= 6) return;
      lastSpark = now; alive++;
      const sp = document.createElement('i'); sp.className = 'cur-spark';
      sp.style.left = (e.clientX + (Math.random() - .5) * 10) + 'px'; sp.style.top = (e.clientY + (Math.random() - .5) * 10) + 'px';
      sp.addEventListener('animationend', () => { sp.remove(); alive--; });
      document.body.appendChild(sp);
    }, { passive: true });

    // Botones magnéticos
    $$('[data-magnet]').forEach(b => {
      b.addEventListener('pointermove', e => {
        const r = b.getBoundingClientRect();
        const dx = (e.clientX - (r.left + r.width / 2)) / (r.width / 2), dy = (e.clientY - (r.top + r.height / 2)) / (r.height / 2);
        b.style.transform = 'translate(' + (clamp(dx, -1, 1) * 8).toFixed(1) + 'px,' + (clamp(dy, -1, 1) * 8).toFixed(1) + 'px)';
      });
      b.addEventListener('pointerleave', () => { b.style.transform = ''; });
    });

    // Tarjetas con inclinación 3D
    $$('.tilt').forEach(c => {
      c.addEventListener('pointermove', e => {
        const r = c.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width - .5, py = (e.clientY - r.top) / r.height - .5;
        c.style.transform = 'perspective(900px) rotateX(' + (-py * 16).toFixed(2) + 'deg) rotateY(' + (px * 16).toFixed(2) + 'deg)';
        c.style.setProperty('--mx', (e.clientX - r.left) + 'px'); c.style.setProperty('--my', (e.clientY - r.top) + 'px');
      });
      c.addEventListener('pointerleave', () => { c.style.transform = ''; });
    });
  }

  /* ==========================================================
     Mood: selector de tono
     ========================================================== */
  function initMood() {
    const sec = $('#mood'), grp = $('#swatches'); if (!sec || !grp) return;
    const btns = $$('button', grp), desc = $('#moodDesc'), cta = $('#moodCta'), bullet = $('#lipBullet'), vis = $('#lipWrap');
    const pick = b => {
      btns.forEach(x => { x.setAttribute('aria-checked', String(x === b)); x.tabIndex = x === b ? 0 : -1; });
      sec.style.setProperty('--mood', b.dataset.c);
      desc.innerHTML = '';
      const strong = document.createElement('b'); strong.textContent = b.dataset.n;
      desc.appendChild(strong); desc.appendChild(document.createTextNode(' — ' + b.dataset.d));
      if (cta) { cta.dataset.msg = 'Hola Tivama Cosmetics, busco algo en tono "' + b.dataset.n + '". ¿Qué me recomiendan?'; if (hasWA) setWA(cta); }
      if (bullet && !RM) { bullet.classList.remove('pop'); void bullet.getBoundingClientRect(); bullet.classList.add('pop'); }
    };
    btns.forEach((b, i) => {
      b.tabIndex = b.getAttribute('aria-checked') === 'true' ? 0 : -1;
      b.addEventListener('click', () => pick(b));
      b.addEventListener('keydown', e => {
        let n = null;
        if (e.key === 'ArrowRight' || e.key === 'ArrowDown') n = btns[(i + 1) % btns.length];
        if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') n = btns[(i - 1 + btns.length) % btns.length];
        if (n) { e.preventDefault(); pick(n); n.focus(); }
      });
    });
    if (vis && FINE && !RM) {
      const lip = $('.lip', vis);
      vis.addEventListener('pointermove', e => {
        const r = vis.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width - .5, py = (e.clientY - r.top) / r.height - .5;
        lip.style.transform = 'rotateY(' + (px * 22).toFixed(1) + 'deg) rotateX(' + (-py * 14).toFixed(1) + 'deg)';
      });
      vis.addEventListener('pointerleave', () => { lip.style.transform = ''; });
    }
  }

  /* ==========================================================
     Puntos calientes de la foto
     ========================================================== */
  function initSpots() {
    const spots = $$('.spot');
    spots.forEach(s => s.addEventListener('click', e => {
      e.stopPropagation();
      const on = s.classList.contains('is-active');
      spots.forEach(x => x.classList.remove('is-active'));
      if (!on) s.classList.add('is-active');
    }));
    document.addEventListener('click', () => spots.forEach(x => x.classList.remove('is-active')));
  }

  /* ==========================================================
     Horarios y estado «Abierto ahora» (America/Merida)
     ========================================================== */
  const HORARIOS = {
    oriente:   { 1: [600, 1200], 2: [600, 1200], 3: [600, 1200], 4: [600, 1200], 5: [600, 1200], 6: [600, 1200] },
    juanpablo: { 1: [600, 1200], 2: [600, 1200], 3: [600, 1200], 4: [600, 1200], 5: [600, 1200], 6: [600, 1140] }
  };
  const DIAS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
  function nowMerida() {
    try {
      const f = new Intl.DateTimeFormat('en-US', { timeZone: 'America/Merida', weekday: 'short', hour: '2-digit', minute: '2-digit', hour12: false });
      const parts = {}; f.formatToParts(new Date()).forEach(p => { parts[p.type] = p.value; });
      const map = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };
      return { d: map[parts.weekday], m: (parseInt(parts.hour, 10) % 24) * 60 + parseInt(parts.minute, 10) };
    } catch (err) {
      const n = new Date(); return { d: n.getDay(), m: n.getHours() * 60 + n.getMinutes() };
    }
  }
  function fmt(min) {
    const h = Math.floor(min / 60), m = min % 60, h12 = h % 12 === 0 ? 12 : h % 12;
    return h12 + ':' + String(m).padStart(2, '0') + (h >= 12 ? ' p. m.' : ' a. m.');
  }
  function estado(key) {
    const now = nowMerida(), H = HORARIOS[key], today = H[now.d];
    if (!today) {
      for (let i = 1; i <= 7; i++) {
        const d = (now.d + i) % 7;
        if (H[d]) return { open: false, text: 'Cerrado hoy · abre ' + (i === 1 ? 'mañana' : 'el ' + DIAS[d]) + ' ' + fmt(H[d][0]) };
      }
      return { open: false, text: 'Cerrado hoy' };
    }
    if (now.m >= today[0] && now.m < today[1]) return { open: true, text: 'Abierto ahora · cierra a las ' + fmt(today[1]) };
    if (now.m < today[0]) return { open: false, text: 'Cerrado · abre hoy ' + fmt(today[0]) };
    for (let i = 1; i <= 7; i++) {
      const d = (now.d + i) % 7;
      if (H[d]) return { open: false, text: 'Cerrado · abre ' + (i === 1 ? 'mañana' : 'el ' + DIAS[d]) + ' ' + fmt(H[d][0]) };
    }
    return { open: false, text: 'Cerrado' };
  }
  function initHours() {
    const upd = () => {
      let any = false;
      $$('[data-open]').forEach(b => {
        const st = estado(b.dataset.open);
        $('span', b).textContent = st.text;
        b.classList.toggle('is-closed', !st.open);
        if (st.open) any = true;
      });
      const ho = $('#heroOpen'), dot = $('#heroDot');
      if (ho) { ho.textContent = '· ' + (any ? 'Abierto ahora' : 'Cerrado ahora'); ho.classList.toggle('is-closed', !any); }
      if (dot) dot.classList.toggle('is-closed', !any);
    };
    upd(); setInterval(upd, 60000);
  }

  /* ==========================================================
     Preguntas frecuentes (acordeón animado)
     ========================================================== */
  function initFaq() {
    $$('.qa').forEach(d => {
      d.classList.add('qa--js');
      d.setAttribute('open', '');
      const sum = $('summary', d);
      sum.setAttribute('role', 'button');
      sum.setAttribute('aria-expanded', 'false');
      sum.addEventListener('click', e => {
        e.preventDefault();
        const open = d.classList.toggle('is-open');
        sum.setAttribute('aria-expanded', String(open));
      });
    });
  }

  /* ==========================================================
     Formulario → WhatsApp
     ========================================================== */
  function initForm() {
    const form = $('#form'); if (!form) return;
    const name = $('#fName'), err = $('#fNameErr'), btn = $('#fBtn'), status = $('#fStatus'), noWA = $('#fNoWA');
    if (!hasWA) { btn.hidden = true; btn.style.display = 'none'; if (noWA) noWA.hidden = false; }
    name.addEventListener('input', () => { if (name.value.trim()) { err.textContent = ''; name.parentNode.classList.remove('is-bad'); name.removeAttribute('aria-invalid'); } });
    name.addEventListener('blur', () => { if (name.value.trim() === '' && name.dataset.touched) validate(); });
    name.addEventListener('focus', () => { name.dataset.touched = '1'; });
    function validate() {
      const ok = name.value.trim().length > 0;
      err.textContent = ok ? '' : 'Cuéntanos tu nombre para saludarte.';
      name.parentNode.classList.toggle('is-bad', !ok);
      if (!ok) name.setAttribute('aria-invalid', 'true');
      return ok;
    }
    form.addEventListener('submit', e => {
      e.preventDefault();
      if (!hasWA) return;
      if (!validate()) { name.focus(); return; }
      const suc = (form.querySelector('input[name="suc"]:checked') || {}).value || defSuc();
      const ints = $$('input[name="int"]:checked', form).map(i => i.value);
      const msg = $('#fMsg').value.trim();
      let text = 'Hola Tivama Cosmetics 👋 Soy ' + name.value.trim() + '.';
      if (ints.length) text += ' Me interesa: ' + ints.join(', ') + '.';
      if (msg) text += ' ' + msg + (/[.!?]$/.test(msg) ? '' : '.');
      const s = SUCURSALES[suc];
      if (s) text += ' Los visito en la sucursal ' + s.nombre + '.';
      const url = waURL(suc, text);
      if (!url) { status.textContent = 'Esa sucursal no tiene WhatsApp disponible por ahora.'; return; }
      window.open(url, '_blank', 'noopener');
      const label = $('span', btn), old = label.textContent;
      label.textContent = '¡Abriendo WhatsApp!';
      status.textContent = 'Se abrió WhatsApp con tu mensaje listo para enviar.';
      burst(btn);
      setTimeout(() => { label.textContent = old; }, 4000);
    });
  }

  /* ==========================================================
     Volver arriba
     ========================================================== */
  function initToTop() {
    const b = $('#toTop'); if (!b) return;
    b.addEventListener('click', () => window.scrollTo({ top: 0, behavior: RM ? 'auto' : 'smooth' }));
  }

  /* ==========================================================
     Arranque
     ========================================================== */
  let cvHero = null, cvClose = null;
  function onReady() {
    const h1 = $('#h1');
    if (h1) h1.classList.add('is-in');
    updateScrub();
  }

  function init() {
    initWA();
    buildBulbs();
    initReveal();
    initScrub();
    initHeader();
    initMood();
    initSpots();
    initHours();
    initFaq();
    initForm();
    initToTop();
    initBursts();
    initPointerFx();
    initRotor();
    initMarquee();

    // Contadores sin animación si no hay JS de anime (valores finales ya en el HTML)
    // Partículas
    const small = mqSmall.matches;
    const c1 = $('#cvHero'), c2 = $('#cvClose');
    if (c1 && !RM) cvHero = new Particles(c1, small ? 32 : 70, small ? 6 : 12);
    if (c2 && !RM) cvClose = new Particles(c2, small ? 16 : 34, small ? 4 : 8);
    initScene(cvHero);
    tasks.push((t, dt) => {
      if (cvHero && heroOn) cvHero.step(t, dt);
      if (cvClose && closeOn) cvClose.step(t, dt);
    });

    // Scroll / resize con rAF
    let ticking = false;
    const queue = () => {
      if (ticking) return; ticking = true;
      requestAnimationFrame(() => { ticking = false; updateScrub(); sweepReveal(false); });
    };
    window.addEventListener('scroll', queue, { passive: true });
    window.addEventListener('resize', () => {
      updatePins();
      if (cvHero) cvHero.resize();
      if (cvClose) cvClose.resize();
      queue();
    });
    window.addEventListener('load', () => { updatePins(); updateScrub(); if (cvHero) cvHero.resize(); if (cvClose) cvClose.resize(); });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { updatePins(); updateScrub(); });
    setTimeout(() => { updatePins(); updateScrub(); }, 2000);

    // Bucle maestro
    let last = performance.now();
    (function loop(t) {
      const dt = Math.min(.05, (t - last) / 1000); last = t;
      if (!document.hidden) { for (let i = 0; i < tasks.length; i++) tasks[i](t, dt); }
      requestAnimationFrame(loop);
    })(last);

    runLoader();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
