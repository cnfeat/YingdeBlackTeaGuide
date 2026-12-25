/* 英造社 · Google Tag Manager 接入（外部脚本，兼容严格 CSP）
 * 容器 ID：GTM-5PN4LK8L
 * GA4 等标签在 GTM 容器内配置；本脚本只负责加载容器并推送自定义事件。
 * 与百度统计事件共用 baidu-analytics.js 的 track()，保证双端事件一一对应。
 */
(function () {
  'use strict';

  var GTM_ID = 'GTM-5PN4LK8L';

  window.dataLayer = window.dataLayer || [];
  window.dataLayer.push({ 'gtm.start': new Date().getTime(), event: 'gtm.js' });

  function gtag() { window.dataLayer.push(arguments); }
  window.gtag = window.gtag || gtag;
  window.gtag('js', new Date());

  var s = document.createElement('script');
  s.async = true;
  s.src = 'https://www.googletagmanager.com/gtm.js?id=' + encodeURIComponent(GTM_ID);
  var first = document.getElementsByTagName('script')[0];
  if (first && first.parentNode) first.parentNode.insertBefore(s, first);
  else document.head.appendChild(s);

  // 与百度统计事件一一对应的 GTM dataLayer 事件名
  var MAP = {
    '点击小红书': 'click_xiaohongshu',
    '点击文创购买': 'click_buy',
    '点击文创': 'click_creative',
    '点击关于': 'click_about',
    '点击搜索入口': 'click_search',
    '站内搜索': 'search',
    '阅读到底': 'scroll_bottom',
    '展开FAQ': 'open_faq'
  };

  window.__gtmTrack = function (category, action, label) {
    try {
      var name = MAP[action] || 'custom_event';
      var payload = { event: name, event_category: category, event_label: label || '' };
      if (action === '站内搜索') payload.search_term = label || '';
      if (action === '展开FAQ') payload.faq_question = label || '';
      window.dataLayer.push(payload);
    } catch (e) {}
  };
})();
