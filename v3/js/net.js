/* ===== الاتصال =====
   كل طريقة اتصال تعطي نفس الدوال: set / on / child / off / bye / connected / now
   FireNet: خادم Firebase. LocalNet: للتجربة بين تبويبات نفس المتصفح (?local=1). */
function fireReady(){ return typeof FIREBASE_CONFIG!=='undefined'&&!!FIREBASE_CONFIG.apiKey&&!!FIREBASE_CONFIG.databaseURL; }
var IS_LOCAL=/[?&]local=1/.test(location.search);
var LU=IS_LOCAL||(typeof FIREBASE_CONFIG!=='undefined'&&FIREBASE_CONFIG.emulator)?(new URLSearchParams(location.search).get('u')||''):'';   /* هوية تجريبية لصفحة tests/multi.html */
function loadScript(src){ return new Promise(function(ok,no){ var s=document.createElement('script'); s.src=src; s.onload=ok; s.onerror=function(){ s.remove(); no(new Error('load')); }; document.head.appendChild(s); }); }

function FireNet(){
  var V='https://www.gstatic.com/firebasejs/10.12.2/firebase-',db,off=0,cbs=[],isOn=false,hid=0;
  var app,me={ uid:null, app:'host',
    start:function(){
      return loadScript(V+'app-compat.js').then(function(){ return Promise.all([loadScript(V+'auth-compat.js'),loadScript(V+'database-compat.js')]); }).then(function(){
        /* اسم مستقل لكل دور، عشان تبويب اللاعب على نفس الجهاز ما ياخذ هوية المقدم */
        app=firebase.initializeApp(FIREBASE_CONFIG,me.app); db=app.database();
        if(FIREBASE_CONFIG.emulator){ app.auth().useEmulator('http://127.0.0.1:9099'); db.useEmulator('127.0.0.1',9000); }
        return new Promise(function(ok){ var u=app.auth().onAuthStateChanged(function(x){ u(); ok(x); }); });
      }).then(function(x){ return x?{user:x}:app.auth().signInAnonymously(); }).then(function(r){
        me.uid=r.user.uid;
        db.ref('.info/serverTimeOffset').on('value',function(s){ off=s.val()||0; });
        db.ref('.info/connected').on('value',function(s){ isOn=!!s.val(); cbs.forEach(function(f){ f(isOn); }); });
        /* الجوال إذا انقفل ورجع: نعيد الاتصال فورًا بدل ما ننتظر */
        document.addEventListener('visibilitychange',function(){ if(document.hidden) hid=Date.now(); else if(hid&&Date.now()-hid>4000){ db.goOffline(); db.goOnline(); } });
        window.addEventListener('online',function(){ db.goOffline(); db.goOnline(); });
      });
    },
    set:function(p,v){ return db.ref(p).set(v); },
    on:function(p,f,err){ var r=db.ref(p),g=r.on('value',function(s){ f(s.val()); },function(e){ if(err) err(e); }); return function(){ r.off('value',g); }; },
    child:function(p,f){ var r=db.ref(p),g=function(s){ f(s.key,s.val()); },h=function(s){ f(s.key,null); }; r.on('child_added',g); r.on('child_changed',g); r.on('child_removed',h); return function(){ r.off('child_added',g); r.off('child_changed',g); r.off('child_removed',h); }; },
    bye:function(p,v){ return db.ref(p).onDisconnect().set(v); },
    connected:function(f){ cbs.push(f); f(isOn); },
    now:function(){ return Date.now()+off; }
  };
  return me;
}
function LocalNet(){
  var ch=new BroadcastChannel('barr'),subs=[],P='barrdb/';
  function get(p){ var o=null; for(var i=0;i<localStorage.length;i++){ var k=localStorage.key(i); if(k===P+p) return JSON.parse(localStorage.getItem(k)); if(k.indexOf(P+p+'/')===0){ o=o||{}; o[k.slice((P+p+'/').length)]=JSON.parse(localStorage.getItem(k)); } } return o; }
  function fire(p){ subs.slice().forEach(function(s){ if(s.p===p&&!s.c) s.f(get(p)); else if(s.c&&p.indexOf(s.p+'/')===0) s.f(p.slice(s.p.length+1),get(p)); }); }
  ch.onmessage=function(e){ fire(e.data); };
  function put(p,v){
    if(v===null){ var ks=[]; for(var i=0;i<localStorage.length;i++){ var k=localStorage.key(i); if(k===P+p||k.indexOf(P+p+'/')===0) ks.push(k.slice(P.length)); } ks.forEach(function(k){ localStorage.removeItem(P+k); ch.postMessage(k); setTimeout(function(){ fire(k); },0); }); }
    else if(typeof v==='object') Object.keys(v).forEach(function(k){ put(p+'/'+k,v[k]); });
    else { localStorage.setItem(P+p,JSON.stringify(v)); ch.postMessage(p); setTimeout(function(){ fire(p); },0); }
  }
  var me={ uid:null,
    start:function(){ me.uid=LU||sessionStorage.getItem('barr.uid')||('L'+uid()); if(!LU) sessionStorage.setItem('barr.uid',me.uid); return Promise.resolve(); },
    set:function(p,v){ put(p,v); return Promise.resolve(); },
    on:function(p,f){ var s={p:p,f:f}; subs.push(s); setTimeout(function(){ if(subs.indexOf(s)>=0) f(get(p)); },0); return function(){ subs=subs.filter(function(x){return x!==s;}); }; },
    child:function(p,f){ var s={p:p,f:f,c:1}; subs.push(s); setTimeout(function(){ var o=get(p)||{}; Object.keys(o).forEach(function(k){ f(k,o[k]); }); },0); return function(){ subs=subs.filter(function(x){return x!==s;}); }; },
    bye:function(p,v){ window.addEventListener('pagehide',function(){ put(p,v); }); return Promise.resolve(); },
    connected:function(f){ setTimeout(function(){ f(true); },0); },
    now:function(){ return Date.now(); }
  };
  return me;
}
function makeNet(){ return IS_LOCAL?LocalNet():FireNet(); }
