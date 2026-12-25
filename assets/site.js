/* 英造社全站公共交互（外部脚本，兼容严格 CSP） */
(function () {
  'use strict';
  function ready(fn) {
    if (document.readyState !== 'loading') fn();
    else document.addEventListener('DOMContentLoaded', fn);
  }
  ready(function () {
    // 移动端菜单展开/收起
    var btn = document.querySelector('.ys-menu-btn');
    var panel = document.getElementById('ysMobilePanel');
    if (btn && panel) {
      btn.addEventListener('click', function () {
        var open = panel.classList.toggle('open');
        btn.setAttribute('aria-expanded', open ? 'true' : 'false');
        btn.textContent = open ? '×' : '☰';
      });
      panel.querySelectorAll('a').forEach(function (a) {
        a.addEventListener('click', function () {
          panel.classList.remove('open');
          btn.setAttribute('aria-expanded', 'false');
          btn.textContent = '☰';
        });
      });
      document.addEventListener('keydown', function (e) {
        if (e.key === 'Escape' && panel.classList.contains('open')) {
          panel.classList.remove('open');
          btn.setAttribute('aria-expanded', 'false');
          btn.textContent = '☰';
        }
      });
    }

    // 顶部锚点平滑滚动（兼容固定导航偏移）
    document.querySelectorAll('a[href^="#"]').forEach(function (a) {
      var href = a.getAttribute('href');
      if (!href || href === '#') return;
      a.addEventListener('click', function (e) {
        var target = document.getElementById(decodeURIComponent(href.slice(1)));
        if (target) {
          e.preventDefault();
          var off = document.querySelector('.ys-tea-subnav') ? 104 : 66;
          var top = target.getBoundingClientRect().top + window.pageYOffset - off;
          window.scrollTo({ top: Math.max(0, top), behavior: 'smooth' });
          try { history.replaceState(null, '', href); } catch (err) {}
        }
      });
    });

    // 为页面内所有锚点补充固定顶栏滚动偏移（避免跳转被遮住）
    if (!document.getElementById('ysAnchorOffsetStyle')) {
      var st = document.createElement('style');
      st.id = 'ysAnchorOffsetStyle';
      st.textContent = '[id] { scroll-margin-top: 66px; } .ys-tea-subnav ~ * [id] { scroll-margin-top: 104px; }';
      document.head.appendChild(st);
    }
  });
})();
