/* 英造社全站搜索页（懒加载合并索引，支持 ?q= 与频道筛选） */
(function () {
  'use strict';
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function highlight(text, terms) {
    var safe = esc(text);
    terms.forEach(function (t) {
      if (!t) return;
      var re = new RegExp('(' + t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + ')', 'gi');
      safe = safe.replace(re, '<mark>$1</mark>');
    });
    return safe;
  }
  function run() {
    var input = document.getElementById('ysSearchInput');
    var listEl = document.getElementById('ysSearchResults');
    var statusEl = document.getElementById('ysSearchStatus');
    if (!input || !listEl) return;
    var data = window.YS_SEARCH_INDEX || [];
    var activeCat = 'all';

    function params() {
      try { return new URLSearchParams(window.location.search); } catch (e) { return null; }
    }

    function search() {
      data = window.YS_SEARCH_INDEX || data || [];
      var q = input.value.trim();
      var terms = q.split(/\s+/).filter(Boolean).slice(0, 5);
      var pool = data.filter(function (it) {
        if (activeCat === 'all') return true;
        return it.c === activeCat;
      });
      if (!terms.length) {
        statusEl.textContent = '输入关键词开始检索；也可点击上方频道浏览精选内容。';
        // show curated top picks when empty
        var picks = pool.filter(function (it) { return it.top; }).slice(0, 12);
        if (!picks.length) picks = pool.slice(0, 12);
        renderList(picks, []);
        return;
      }
      var scored = [];
      for (var i = 0; i < pool.length; i++) {
        var it = pool[i];
        var title = it.t || '';
        var text = it.x || '';
        var ok = true, score = 0;
        for (var j = 0; j < terms.length; j++) {
          var t = terms[j].toLowerCase();
          var ti = title.toLowerCase().indexOf(t);
          var xi = text.toLowerCase().indexOf(t);
          if (ti === -1 && xi === -1) { ok = false; break; }
          if (ti !== -1) score += 5;
          if (xi !== -1) score += 1;
        }
        if (ok) scored.push({ it: it, s: score });
      }
      scored.sort(function (a, b) { return b.s - a.s; });
      var shown = scored.slice(0, 80).map(function (x) { return x.it; });
      statusEl.textContent = '共找到 ' + scored.length + ' 条匹配内容' + (scored.length > 80 ? '（显示前 80 条）' : '') + '。';
      renderList(shown, terms);
    }

    function snippetFor(text, terms) {
      var pos = -1, hitTerm = '';
      for (var i = 0; i < terms.length; i++) {
        var p = text.indexOf(terms[i]);
        if (p !== -1 && (pos === -1 || p < pos)) { pos = p; hitTerm = terms[i]; }
      }
      if (pos === -1) return text.slice(0, 150) + (text.length > 150 ? '…' : '');
      var start = Math.max(0, pos - 40);
      return (start > 0 ? '…' : '') + text.slice(start, start + 180) + (start + 180 < text.length ? '…' : '');
    }

    function renderList(items, terms) {
      if (!items.length) {
        listEl.innerHTML = '<div class="ys-tldr">没有找到匹配内容。试试更短的关键词（如「苏轼」「温泉」「肠粉」「进士」「九龙」）。</div>';
        return;
      }
      listEl.innerHTML = items.map(function (it) {
        return '<a class="ys-sr-item" href="' + esc(it.u) + '">'
          + '<span class="ys-sr-cat">' + esc(it.c) + '</span>'
          + '<div class="ys-sr-title">' + highlight(it.t || '', terms) + '</div>'
          + '<div class="ys-sr-text">' + highlight(snippetFor(it.x || '', terms), terms) + '</div>'
          + '</a>';
      }).join('');
    }

    input.addEventListener('input', function () {
      var u = new URL(window.location.href);
      if (input.value.trim()) u.searchParams.set('q', input.value.trim());
      else u.searchParams.delete('q');
      try { history.replaceState(null, '', u.toString()); } catch (e) {}
      search();
    });

    var form = document.getElementById('ysSearchForm');
    if (form) form.addEventListener('submit', function (e) { e.preventDefault(); search(); });

    document.querySelectorAll('[data-ys-cat]').forEach(function (b) {
      b.addEventListener('click', function () {
        document.querySelectorAll('[data-ys-cat]').forEach(function (x) { x.classList.remove('is-active'); });
        b.classList.add('is-active');
        activeCat = b.getAttribute('data-ys-cat');
        search();
      });
    });

    var p = params();
    if (p && p.get('q')) input.value = p.get('q');
    statusEl.textContent = '正在加载全站索引…';
    var s = document.createElement('script');
    s.src = '/assets/search-index.js?v=20261225';
    s.onload = function () { search(); };
    s.onerror = function () { statusEl.textContent = '索引加载失败，请稍后刷新重试。'; };
    document.head.appendChild(s);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', run);
  else run();
})();
