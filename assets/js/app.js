/* =========================================================
   陆地航母 · 系统安全分析 / 交互脚本
   ========================================================= */
(function () {
  'use strict';

  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var progress = document.getElementById('progress');
  var nav = document.getElementById('nav');

  /* ---------- 滚动进度 & 导航态 ---------- */
  function onScroll() {
    var h = document.documentElement;
    var max = h.scrollHeight - h.clientHeight;
    var p = max > 0 ? (h.scrollTop || document.body.scrollTop) / max : 0;
    if (progress) progress.style.width = (p * 100).toFixed(2) + '%';
    if (nav) nav.classList.toggle('scrolled', (h.scrollTop || document.body.scrollTop) > 24);
    if (backTop) backTop.classList.toggle('show', (h.scrollTop || document.body.scrollTop) > 600);
  }
  window.addEventListener('scroll', onScroll, { passive: true });

  /* ---------- 数字与条形动画 ---------- */
  function apply(el) {
    if (el.hasAttribute('data-count')) return countUp(el);
    var w = el.getAttribute('data-w');
    if (w) el.style.width = w + '%';
  }

  function countUp(el) {
    if (el.dataset.done) return;
    el.dataset.done = '1';
    var target = parseFloat(el.getAttribute('data-count'));
    var prefix = el.getAttribute('data-prefix') || '';
    var suffix = el.getAttribute('data-suffix') || '';
    var dec = String(target).indexOf('.') > -1 ? 1 : 0;
    if (reduce) {
      el.textContent = prefix + (dec ? target.toFixed(1) : target.toLocaleString('en-US')) + suffix;
      return;
    }
    var dur = 1300, start = null;
    function step(ts) {
      if (!start) start = ts;
      var p = Math.min((ts - start) / dur, 1);
      var e = 1 - Math.pow(1 - p, 3);
      var v = target * e;
      el.textContent = prefix + (dec ? v.toFixed(1) : Math.round(v).toLocaleString('en-US')) + suffix;
      if (p < 1) requestAnimationFrame(step);
      else el.textContent = prefix + (dec ? target.toFixed(1) : Math.round(target).toLocaleString('en-US')) + suffix;
    }
    requestAnimationFrame(step);
  }

  /* ---------- 进场 ---------- */
  var revealEls = [].slice.call(document.querySelectorAll('.reveal'));
  if (!('IntersectionObserver' in window) || reduce) {
    revealEls.forEach(function (el) { el.classList.add('in'); });
    [].slice.call(document.querySelectorAll('.fill[data-w], .bar i[data-w]')).forEach(apply);
  } else {
    var ro = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        e.target.classList.add('in');
        ro.unobserve(e.target);
        [].slice.call(e.target.querySelectorAll('.fill[data-w], .bar i[data-w], [data-count]')).forEach(apply);
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -8% 0px' });
    revealEls.forEach(function (el) { ro.observe(el); });
  }

  /* ---------- 首屏计数器 ---------- */
  function heroCounters() {
    [].slice.call(document.querySelectorAll('.hero-stat [data-count]')).forEach(function (el, i) {
      setTimeout(function () { countUp(el); }, 240 + i * 90);
    });
    [].slice.call(document.querySelectorAll('.hero .fill[data-w]')).forEach(apply);
  }
  if (document.readyState === 'complete') heroCounters();
  else window.addEventListener('load', heroCounters);

  /* ---------- 当前章节高亮 ---------- */
  var sections = [].slice.call(document.querySelectorAll('main section[id]'));
  var links = [].slice.call(document.querySelectorAll('.nav nav a'));
  if ('IntersectionObserver' in window && sections.length) {
    var so = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        links.forEach(function (a) {
          a.classList.toggle('active', a.getAttribute('href') === '#' + e.target.id);
        });
      });
    }, { rootMargin: '-45% 0px -50% 0px', threshold: 0 });
    sections.forEach(function (s) { so.observe(s); });
  }

  /* ---------- 危险清单筛选 ---------- */
  var filterTabs = [].slice.call(document.querySelectorAll('.tab[data-filter]'));
  var rows = [].slice.call(document.querySelectorAll('#hazard-table tbody tr'));

  function applyFilter(f) {
    rows.forEach(function (tr) {
      var risk = tr.getAttribute('data-risk');
      var show = f === 'all' || risk === f;
      tr.style.display = show ? '' : 'none';
    });
  }

  filterTabs.forEach(function (t) {
    t.addEventListener('click', function () {
      filterTabs.forEach(function (x) { x.classList.remove('active'); });
      t.classList.add('active');
      applyFilter(t.getAttribute('data-filter'));
    });
  });

  /* ---------- 回到顶部 ---------- */
  var backTop = document.createElement('button');
  backTop.setAttribute('aria-label', '回到顶部');
  backTop.textContent = '↑';
  backTop.style.cssText = 'position:fixed;right:26px;bottom:26px;z-index:80;width:42px;height:42px;border-radius:50%;' +
    'background:rgba(10,16,24,.9);border:1px solid rgba(255,176,74,.35);color:#ffb04a;font-size:17px;cursor:pointer;' +
    'opacity:0;pointer-events:none;transition:.25s;backdrop-filter:blur(8px)';
  backTop.addEventListener('click', function () {
    window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
  });
  document.body.appendChild(backTop);

  var st = document.createElement('style');
  st.textContent = '.show{opacity:1 !important;pointer-events:auto !important}';
  document.head.appendChild(st);

  onScroll();
})();
