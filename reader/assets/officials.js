/* 历代县署官员表：子表切换 + 关键词/朝代筛选（外部脚本） */
(function () {
  'use strict';

  function init() {
    var input = document.querySelector('[data-off-input]');
    var eraSel = document.querySelector('[data-off-era]');
    var tabs = document.querySelectorAll('[data-off-tab]');
    var sections = document.querySelectorAll('[data-off-section]');
    var countEl = document.querySelector('[data-off-count]');
    if (!sections.length) return;

    var activeKey = 'all';

    function filterRows() {
      var q = input ? input.value.trim().toLowerCase() : '';
      var era = eraSel ? eraSel.value : '';
      var totalShown = 0;
      sections.forEach(function (sec) {
        var key = sec.getAttribute('data-off-section');
        var secMatchTab = (activeKey === 'all' || activeKey === key);
        var secShown = 0;
        sec.querySelectorAll('tbody tr').forEach(function (tr) {
          var text = tr.textContent.toLowerCase();
          var rowEra = tr.getAttribute('data-era') || '';
          var ok = secMatchTab;
          if (ok && q && text.indexOf(q) === -1) ok = false;
          if (ok && era && rowEra !== era) ok = false;
          tr.classList.toggle('tr-hidden', !ok);
          if (ok) secShown++;
        });
        // hide table wrapper if 0 shown inside a visible section
        sec.querySelectorAll('.off-table-block').forEach(function (blk) {
          var anyVis = blk.querySelectorAll('tbody tr:not(.tr-hidden)').length > 0;
          blk.style.display = anyVis ? '' : 'none';
        });
        var showSec = secMatchTab && secShown > 0;
        sec.classList.toggle('tr-hidden', !showSec);
        totalShown += secShown;
      });
      if (countEl) {
        countEl.textContent = totalShown > 0
          ? '当前显示 ' + totalShown + ' 条官员记录'
          : '未找到符合条件的记录，请调整关键词或筛选条件。';
      }
    }

    tabs.forEach(function (tab) {
      tab.addEventListener('click', function () {
        activeKey = tab.getAttribute('data-off-tab');
        tabs.forEach(function (t) { t.classList.toggle('active', t === tab); });
        filterRows();
      });
    });
    if (input) input.addEventListener('input', filterRows);
    if (eraSel) eraSel.addEventListener('change', filterRows);
  }

  if (document.readyState !== 'loading') init();
  else document.addEventListener('DOMContentLoaded', init);
})();
