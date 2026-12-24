/* 读本门户按需加载全文搜索（纯外部脚本） */
(function () {
  'use strict';

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  function escapeReg(s) {
    return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  }

  function highlightSnippet(text, terms, radius) {
    var t = String(text || '');
    var lower = t.toLowerCase();
    var firstIdx = -1;
    for (var i = 0; i < terms.length; i++) {
      var idx = lower.indexOf(terms[i].toLowerCase());
      if (idx !== -1 && (firstIdx === -1 || idx < firstIdx)) firstIdx = idx;
    }
    var start = 0;
    if (firstIdx > radius) start = firstIdx - Math.floor(radius / 2);
    var end = Math.min(t.length, start + radius * 2);
    var slice = t.slice(start, end);
    var html = (start > 0 ? '…' : '') + esc(slice) + (end < t.length ? '…' : '');
    terms.forEach(function (term) {
      if (!term) return;
      var re = new RegExp('(' + escapeReg(esc(term)) + ')', 'gi');
      html = html.replace(re, '<mark>$1</mark>');
    });
    return html;
  }

  function init() {
    var input = document.querySelector('[data-search-input]');
    var resultsEl = document.querySelector('[data-search-results]');
    var statusEl = document.querySelector('[data-search-status]');
    if (!input || !resultsEl) return;

    var loading = false, loaded = false, timer = null;

    function loadIndex(cb) {
      if (window.YD_SEARCH_DATA) { loaded = true; cb(); return; }
      if (loading) { setTimeout(function () { loadIndex(cb); }, 150); return; }
      loading = true;
      if (statusEl) statusEl.textContent = '正在加载全文索引…';
      var s = document.createElement('script');
      s.src = '/reader/assets/search-data.js';
      s.onload = function () { loaded = true; loading = false; cb(); };
      s.onerror = function () {
        loading = false;
        if (statusEl) statusEl.textContent = '索引加载失败，请检查网络后重试，或直接浏览下方目录。';
      };
      document.head.appendChild(s);
    }

    function runSearch() {
      var q = input.value.trim();
      if (!q) {
        resultsEl.innerHTML = '';
        if (statusEl) statusEl.textContent = loaded ? '输入关键词检索原文库，支持人名、地名、事件、官职、诗文等。' : '';
        return;
      }
      var terms = q.split(/[\s,，]+/).filter(Boolean).slice(0, 4);
      var data = window.YD_SEARCH_DATA || [];
      var matched = [];
      for (var i = 0; i < data.length; i++) {
        var item = data[i];
        var hay = (item.title + ' ' + item.cat + ' ' + item.text).toLowerCase();
        var ok = true;
        for (var j = 0; j < terms.length; j++) {
          if (hay.indexOf(terms[j].toLowerCase()) === -1) { ok = false; break; }
        }
        if (ok) matched.push(item);
      }
      // Rank: title match first
      matched.sort(function (a, b) {
        var at = terms.every(function (t) { return a.title.toLowerCase().indexOf(t.toLowerCase()) !== -1; }) ? 0 : 1;
        var bt = terms.every(function (t) { return b.title.toLowerCase().indexOf(t.toLowerCase()) !== -1; }) ? 0 : 1;
        return at - bt;
      });
      if (statusEl) {
        statusEl.textContent = matched.length
          ? '找到 ' + matched.length + ' 条相关内容' + (matched.length > 50 ? '（显示前50条，可补充关键词缩小范围）' : '') + '：'
          : '没有找到包含全部关键词「' + q + '」的内容，试试减少关键词或更换近义词。';
      }
      var out = [];
      for (var k = 0; k < Math.min(matched.length, 50); k++) {
        var m = matched[k];
        out.push('<a class="sr-item" href="' + esc(m.url) + '">'
          + '<div class="sr-title">' + esc(m.title) + '<span class="sr-cat">' + esc(m.cat) + '</span></div>'
          + '<div class="sr-snip">' + highlightSnippet(m.text, terms, 38) + '</div></a>');
      }
      resultsEl.innerHTML = out.join('');
    }

    function onInput() {
      clearTimeout(timer);
      timer = setTimeout(function () {
        loadIndex(runSearch);
      }, 180);
    }
    input.addEventListener('input', onInput);
    input.addEventListener('focus', function () {
      loadIndex(function () {
        if (input.value.trim()) runSearch();
        else if (statusEl) statusEl.textContent = '可搜索苏轼、熊真沛、鱼湾暴动、文峰塔、英德进士、农历节庆等。';
      });
    });

    // Support ?q= keyword from URL
    try {
      var m = location.search.match(/[?&]q=([^&]+)/);
      if (m) {
        input.value = decodeURIComponent(m[1].replace(/\+/g, ' '));
        loadIndex(runSearch);
      }
    } catch (e) {}
  }

  if (document.readyState !== 'loading') init();
  else document.addEventListener('DOMContentLoaded', init);
})();
