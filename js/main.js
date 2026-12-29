(function(){
  var q=new URLSearchParams(location.search),root=document.getElementById('app'),code=(q.get('r')||'').replace(/\D/g,'');
  Scene(document.getElementById('scene'),!code||q.get('s')==='1');
  document.documentElement.classList.toggle('isp',!!code&&q.get('s')!=='1');
  if(code&&!IS_LOCAL&&!fireReady()) root.innerHTML='<main class="center gate"><h1 class="logo">لعبة البر</h1><p class="lead">اللعبة ما انربطت بـ Firebase للحين.</p></main>';
  else if(code) ClientApp(root,code,q.get('s')==='1'); else HostApp(root);
  if('serviceWorker' in navigator&&(location.protocol==='https:'||q.has('sw'))) navigator.serviceWorker.register('sw.js').catch(function(){});
})();
