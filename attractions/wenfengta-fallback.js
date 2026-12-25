
  // 加载失败兜底：任何资源/运行错误都给出明确提示，不再静默卡在"加载中"
  window.__fail = function(msg){
    var el = document.getElementById('loader');
    if(!el) return;
    el.classList.remove('hide');
    el.innerHTML = '<div style="max-width:340px;text-align:center;line-height:1.9">'
      + '模型加载失败<br><span style="font-size:12px;opacity:.85">' + (msg||'未知错误') + '</span>'
      + '<br><span style="font-size:12px;opacity:.7">请确认 attractions/vendor/ 已随本页一同部署</span></div>';
  };
  window.addEventListener('error', function(e){
    if(e && e.target && (e.target.tagName==='SCRIPT' || e.target.tagName==='LINK'))
      window.__fail('资源加载失败：' + (e.target.src || e.target.href || ''));
  });
  window.addEventListener('unhandledrejection', function(e){
    window.__fail('运行错误：' + ((e.reason && e.reason.message) || e.reason || ''));
  });
  setTimeout(function(){
    var el = document.getElementById('loader');
    if(el && !el.classList.contains('hide')) window.__fail('加载超时，请检查 vendor 资源是否部署');
  }, 10000);
