/* 《英德历史文化普及读本》原文库通用交互（外部脚本，符合 CSP） */
(function () {
  'use strict';

  function ready(fn) {
    if (document.readyState !== 'loading') fn();
    else document.addEventListener('DOMContentLoaded', fn);
  }

  ready(function () {
    // Back to top
    var btn = document.getElementById('backToTop');
    if (btn) {
      if (!btn.classList.contains('back-to-top')) btn.classList.add('back-to-top');
      window.addEventListener('scroll', function () {
        btn.classList.toggle('visible', window.scrollY > 300);
      }, { passive: true });
      btn.addEventListener('click', function (e) {
        e.preventDefault();
        window.scrollTo({ top: 0, behavior: 'smooth' });
      });
    }

    // Font size controls
    var FS_KEY = 'yd_reader_font_size';
    var minFs = 14, maxFs = 23, defFs = 17;
    function setFs(v) {
      v = Math.max(minFs, Math.min(maxFs, v));
      document.documentElement.style.setProperty('--reader-fs', v + 'px');
      try { localStorage.setItem(FS_KEY, String(v)); } catch (e) {}
      var label = document.querySelector('[data-font-label]');
      if (label) label.textContent = v + 'px';
    }
    try {
      var saved = parseInt(localStorage.getItem(FS_KEY), 10);
      if (saved >= minFs && saved <= maxFs) setFs(saved);
    } catch (e) {}
    document.querySelectorAll('[data-font-step]').forEach(function (el) {
      el.addEventListener('click', function () {
        var step = parseInt(el.getAttribute('data-font-step'), 10) || 0;
        var cur = parseInt(getComputedStyle(document.documentElement).getPropertyValue('--reader-fs'), 10) || defFs;
        setFs(cur + step);
      });
    });
    document.querySelectorAll('[data-font-reset]').forEach(function (el) {
      el.addEventListener('click', function () { setFs(defFs); });
    });

    // Jump dropdowns
    document.querySelectorAll('[data-jump-select]').forEach(function (sel) {
      sel.addEventListener('change', function () {
        var val = sel.value;
        if (!val || val.charAt(0) !== '#') return;
        var target = document.getElementById(val.slice(1));
        if (target) {
          target.scrollIntoView({ behavior: 'smooth', block: 'start' });
          history.replaceState(null, '', val);
        }
        sel.selectedIndex = 0;
      });
    });

    // Lightbox for images
    var overlay = document.createElement('div');
    overlay.className = 'lightbox-overlay';
    overlay.hidden = true;
    overlay.innerHTML = '<button type="button" class="lightbox-close" aria-label="关闭">×</button><img src="" alt=""><div class="lightbox-caption"></div>';
    document.body.appendChild(overlay);
    var ovImg = overlay.querySelector('img');
    var ovCap = overlay.querySelector('.lightbox-caption');

    function closeLb() {
      overlay.hidden = true;
      ovImg.src = '';
      document.body.style.overflow = '';
    }
    overlay.addEventListener('click', function (e) {
      if (e.target === overlay || e.target.classList.contains('lightbox-close')) closeLb();
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && !overlay.hidden) closeLb();
    });
    document.querySelectorAll('a.lightbox-link').forEach(function (link) {
      link.addEventListener('click', function (e) {
        e.preventDefault();
        var im = link.querySelector('img');
        ovImg.src = link.getAttribute('href');
        ovImg.alt = im ? im.alt : '';
        var cap = '';
        var fig = link.closest('.fig-item');
        if (fig) {
          var fc = fig.querySelector('figcaption');
          if (fc) cap = fc.textContent;
        }
        if (!cap && link.closest('.fig-group')) {
          var gc = link.closest('.fig-group').querySelector('.group-cap');
          if (gc) cap = gc.textContent;
        }
        ovCap.textContent = cap || ovImg.alt || '';
        overlay.hidden = false;
        document.body.style.overflow = 'hidden';
      });
    });
  });
})();
