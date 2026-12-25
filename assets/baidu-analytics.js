/* 英造社 · 百度统计接入（外部脚本，兼容严格 CSP）
 * 使用方法：把下方 ID 替换为百度统计「代码获取」中 hm.js? 后面的字符串，例如 'a1b2c3d4e5f6...'。
 * 未填写 ID 时本脚本不做任何网络请求。
 */
(function () {
  'use strict';

  var BAIDU_ID = '0c56d24d87324c8bfeb934ed675f5bcc'; // 百度统计站点 ID（hm.js? 后面的 32 位字符串）

  window._hmt = window._hmt || [];

  if (BAIDU_ID) {
    var hm = document.createElement('script');
    hm.src = 'https://hm.baidu.com/hm.js?' + BAIDU_ID;
    hm.async = true;
    var first = document.getElementsByTagName('script')[0];
    if (first && first.parentNode) first.parentNode.insertBefore(hm, first);
    else document.head.appendChild(hm);
  }

  function track(category, action, label) {
    try {
      if (window._hmt && window._hmt.push) {
        window._hmt.push(['_trackEvent', category, action, label || '']);
      }
    } catch (e) {}
    try {
      if (typeof window.__ga4Track === 'function') window.__ga4Track(category, action, label || '');
    } catch (e) {}
  }

  function textOf(el, max) {
    return (el && el.textContent ? el.textContent : '').replace(/\s+/g, ' ').trim().slice(0, max || 30);
  }

  // 1) 转化与站内点击
  document.addEventListener('click', function (e) {
    var a = e.target && e.target.closest ? e.target.closest('a') : null;
    if (!a) return;
    var href = a.getAttribute('href') || '';
    if (href.indexOf('xiaohongshu.com') > -1) {
      track('转化', '点击小红书', textOf(a, 30));
    } else if (href.indexOf('/creative/where-to-buy') > -1) {
      track('转化', '点击文创购买', textOf(a, 30));
    } else if (href.indexOf('/creative/') > -1) {
      track('转化', '点击文创', textOf(a, 30));
    } else if (href.indexOf('/about/') > -1) {
      track('互动', '点击关于', textOf(a, 30));
    } else if (href.indexOf('/search.html') > -1) {
      track('搜索', '点击搜索入口', location.pathname);
    }
  }, true);

  // 2) 站内搜索提交
  document.addEventListener('submit', function (e) {
    var f = e.target;
    if (!f || !f.action || f.action.indexOf('/search.html') === -1) return;
    var q = f.querySelector('input[name="q"]');
    track('搜索', '站内搜索', ((q && q.value) || '').trim().slice(0, 40));
  }, true);

  // 3) 阅读到底（滚动 90%）
  var reached = false;
  window.addEventListener('scroll', function () {
    if (reached) return;
    var doc = document.documentElement;
    var max = doc.scrollHeight - window.innerHeight;
    if (max > 400 && window.pageYOffset / max > 0.9) {
      reached = true;
      track('互动', '阅读到底', location.pathname);
    }
  }, { passive: true });

  // 4) FAQ 展开
  document.addEventListener('toggle', function (e) {
    var d = e.target;
    if (d && d.tagName === 'DETAILS' && d.open) {
      var s = d.querySelector('summary');
      track('互动', '展开FAQ', textOf(s, 40));
    }
  }, true);
})();
