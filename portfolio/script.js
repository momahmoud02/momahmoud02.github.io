/* Mohamed Mahmoud portfolio: interactions
   Small, dependency-free, transform/opacity only. */
(function () {
  'use strict';

  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  var doc = document.documentElement;

  if (/[?&]static\b/.test(location.search)) doc.classList.add('no-anim');

  /* ---------- hero name: fit the two words to the width ---------- */
  var heroName = document.querySelector('.hero-name');
  var heroStage = document.querySelector('.hero-stage');

  function fitHeroName() {
    if (!heroName || !heroStage) return;
    if (window.innerWidth <= 900) { heroName.style.removeProperty('--name-size'); return; }
    heroName.style.setProperty('--name-size', '100px');
    var words = heroName.querySelectorAll('span');
    var natural = 0;
    for (var i = 0; i < words.length; i++) natural += words[i].getBoundingClientRect().width;
    if (!natural) return;
    var avail = heroStage.clientWidth;
    var gap = Math.max(200, avail * 0.235);
    var size = Math.min(200, ((avail - gap) / natural) * 100);
    heroName.style.setProperty('--name-size', size.toFixed(1) + 'px');
  }

  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(fitHeroName);
  } else {
    window.addEventListener('load', fitHeroName);
  }
  fitHeroName();
  var rz;
  window.addEventListener('resize', function () {
    clearTimeout(rz);
    rz = setTimeout(fitHeroName, 120);
  });

  /* ---------- nav ---------- */
  var nav = document.getElementById('nav');
  var toggle = document.getElementById('navToggle');
  var menu = document.getElementById('navMenu');

  var lightSections = [].slice.call(document.querySelectorAll('.about, .work, .certs, .edu'));

  function onScrollNav() {
    if (!nav) return;
    if (window.scrollY > 24) nav.classList.add('is-solid');
    else nav.classList.remove('is-solid');
    var probe = 46, light = false;
    for (var i = 0; i < lightSections.length; i++) {
      var r = lightSections[i].getBoundingClientRect();
      if (r.top <= probe && r.bottom >= probe) { light = true; break; }
    }
    nav.classList.toggle('on-light', light);
  }
  onScrollNav();

  if (toggle && menu) {
    toggle.addEventListener('click', function () {
      var open = toggle.getAttribute('aria-expanded') === 'true';
      toggle.setAttribute('aria-expanded', String(!open));
      toggle.setAttribute('aria-label', open ? 'Open menu' : 'Close menu');
      menu.hidden = open;
    });
    menu.addEventListener('click', function (e) {
      if (e.target.closest('a')) {
        toggle.setAttribute('aria-expanded', 'false');
        toggle.setAttribute('aria-label', 'Open menu');
        menu.hidden = true;
      }
    });
  }

  /* ---------- reveal on scroll ---------- */
  var items = [].slice.call(document.querySelectorAll('.reveal'));
  items.forEach(function (el) {
    var d = el.getAttribute('data-delay');
    if (d) el.style.setProperty('--d', d + 'ms');
  });

  if (!('IntersectionObserver' in window) || reduce) {
    items.forEach(function (el) { el.classList.add('in'); });
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('in');
          io.unobserve(entry.target);
        }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    items.forEach(function (el) { io.observe(el); });
  }

  /* ---------- count-up on the stat chips ---------- */
  var counters = [].slice.call(document.querySelectorAll('.stat-num[data-count]'));
  function runCount(el) {
    var target = parseInt(el.getAttribute('data-count'), 10);
    if (!target) return;
    var suf = el.getAttribute('data-suffix') || '';
    if (reduce) { el.textContent = String(target) + suf; return; }
    var start = null, dur = 1150;
    function step(ts) {
      if (start === null) start = ts;
      var p = Math.min((ts - start) / dur, 1);
      var eased = 1 - Math.pow(1 - p, 3);
      el.textContent = String(Math.round(target * eased)) + suf;
      if (p < 1) requestAnimationFrame(step);
    }
    el.textContent = '0';
    requestAnimationFrame(step);
  }
  if (counters.length) {
    if (!('IntersectionObserver' in window)) {
      counters.forEach(runCount);
    } else {
      var cio = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) { runCount(entry.target); cio.unobserve(entry.target); }
        });
      }, { threshold: 0.6 });
      counters.forEach(function (el) { cio.observe(el); });
    }
  }

  /* ---------- scroll: nav state + hero parallax ---------- */
  var hero = document.querySelector('.hero');
  var portrait = document.getElementById('heroPortrait');
  var glow = document.querySelector('.hero-glow');
  var ticking = false;

  function frame() {
    ticking = false;
    onScrollNav();
    if (reduce || !hero) return;
    var y = window.scrollY;
    if (!portrait) return;
    if (window.innerWidth <= 900) { portrait.style.transform = ''; return; }
    if (y > window.innerHeight * 1.1) return;
    portrait.style.transform = 'translate3d(-50%,' + (y * 0.10) + 'px,0)';
    if (glow) glow.style.transform = 'translate(-50%,-50%) translate3d(0,' + (y * -0.06) + 'px,0)';
  }
  window.addEventListener('scroll', function () {
    if (!ticking) { ticking = true; requestAnimationFrame(frame); }
  }, { passive: true });

  /* ---------- pointer tilt on project screenshots ---------- */
  if (fine && !reduce) {
    document.querySelectorAll('.panel').forEach(function (panel) {
      var shot = panel.querySelector('.panel-shot img');
      if (!shot) return;
      var raf = null;
      panel.addEventListener('pointermove', function (e) {
        if (raf) return;
        raf = requestAnimationFrame(function () {
          raf = null;
          var r = panel.getBoundingClientRect();
          var px = (e.clientX - r.left) / r.width - 0.5;
          var py = (e.clientY - r.top) / r.height - 0.5;
          shot.style.transform = 'perspective(1400px) rotateY(' + (px * 5).toFixed(2) + 'deg) rotateX(' + (-py * 4).toFixed(2) + 'deg) scale(1.012)';
        });
      });
      panel.addEventListener('pointerleave', function () {
        shot.style.transform = '';
      });
    });

    /* ---------- magnetic buttons ---------- */
    document.querySelectorAll('.btn-light, .btn-fill').forEach(function (btn) {
      btn.addEventListener('pointermove', function (e) {
        var r = btn.getBoundingClientRect();
        var x = (e.clientX - r.left - r.width / 2) * 0.14;
        var y = (e.clientY - r.top - r.height / 2) * 0.22;
        btn.style.transform = 'translate(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px)';
      });
      btn.addEventListener('pointerleave', function () { btn.style.transform = ''; });
    });
  }

  /* ---------- marquee: pause when offscreen (saves battery on phones) ---------- */
  var track = document.querySelector('.marquee-track');
  if (track && 'IntersectionObserver' in window) {
    var mio = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        track.style.animationPlayState = e.isIntersecting ? 'running' : 'paused';
      });
    });
    mio.observe(track);
  }

  /* ---------- keep the current section in the nav ---------- */
  var sections = [].slice.call(document.querySelectorAll('main section[id]'));
  var links = [].slice.call(document.querySelectorAll('.nav-links a'));
  if (sections.length && links.length && 'IntersectionObserver' in window) {
    var sio = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        var id = entry.target.id;
        links.forEach(function (a) {
          a.classList.toggle('is-active', a.getAttribute('href') === '#' + id);
        });
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    sections.forEach(function (s) { sio.observe(s); });
  }
})();
