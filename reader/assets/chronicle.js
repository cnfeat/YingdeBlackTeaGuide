/* 英德大事记：关键词 + 朝代筛选（外部脚本） */
(function () {
  'use strict';

  function init() {
    var input = document.querySelector('[data-chron-q]');
    var dynSel = document.querySelector('[data-chron-dyn]');
    var countEl = document.querySelector('[data-chron-count]');
    var items = document.querySelectorAll('.chrono-item');
    if (!items.length) return;

    function run() {
      var q = input ? input.value.trim().toLowerCase() : '';
      var dyn = dynSel ? dynSel.value : '';
      var shown = 0;
      items.forEach(function (it) {
        var ok = true;
        if (dyn && it.getAttribute('data-dyn') !== dyn) ok = false;
        if (ok && q && it.textContent.toLowerCase().indexOf(q) === -1) ok = false;
        it.classList.toggle('tr-hidden', !ok);
        if (ok) shown++;
      });
      // hide dynasty/year group headings and era sections with no visible items
      document.querySelectorAll('[data-chron-group]').forEach(function (g) {
        var vis = g.querySelectorAll('.chrono-item:not(.tr-hidden)').length > 0;
        g.classList.toggle('tr-hidden', !vis);
      });
      document.querySelectorAll('[data-chron-era]').forEach(function (eraEl) {
        var vis = eraEl.querySelectorAll('.chrono-item:not(.tr-hidden)').length > 0;
        eraEl.classList.toggle('tr-hidden', !vis);
      });
      if (countEl) countEl.textContent = '当前显示 ' + shown + ' / ' + items.length + ' 条大事记';
    }

    if (input) input.addEventListener('input', run);
    if (dynSel) dynSel.addEventListener('change', run);
  }

  if (document.readyState !== 'loading') init();
  else document.addEventListener('DOMContentLoaded', init);
})();
