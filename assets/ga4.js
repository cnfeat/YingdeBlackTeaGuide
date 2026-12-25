/* 英造社 · Google Analytics 4 接入（外部脚本，兼容严格 CSP）
 * 使用方法：把下方 GA4_ID 替换为 GA4 后台「管理 → 数据流 → 网站」中的衡量 ID（G- 开头）。
 * 未填写 ID 时本脚本不做任何网络请求；页面浏览由 gtag('config') 自动上报。
 * 自定义事件由 baidu-analytics.js 的 track() 统一分发到 window.__ga4Track。
 */
(function () {
  'use strict';

  var GA4_ID = ''; // 例如 'G-XXXXXXXXXX'

  window.dataLayer = window.dataLayer || [];
  function gtag() { window.dataLayer.push(arguments); }
  window.gtag = window.gtag || gtag;

  if (GA4_ID) {
    var s = document.createElement('script');
    s.async = true;
    s.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(GA4_ID);
    document.head.appendChild(s);
    window.gtag('js', new Date());
    window.gtag('config', GA4_ID, { send_page_view: true });
  }

  // 与百度统计事件一一对应的 GA4 事件名（GA4 事件名建议小写蛇形）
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

  window.__ga4Track = function (category, action, label) {
    try {
      if (!GA4_ID || !window.gtag) return;
      var name = MAP[action] || 'custom_event';
      var params = { event_category: category, event_label: label || '' };
      if (action === '站内搜索') params.search_term = label || '';
      if (action === '展开FAQ') params.faq_question = label || '';
      window.gtag('event', name, params);
    } catch (e) {}
  };
})();
