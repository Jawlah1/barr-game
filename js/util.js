/* ===== أدوات عامة ===== */
function esc(s){ return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];}); }
function uid(){ return Math.random().toString(36).slice(2,8)+Date.now().toString(36).slice(-4); }
function clone(o){ return JSON.parse(JSON.stringify(o)); }
function shuffle(a){ a=a.slice(); for(var i=a.length-1;i>0;i--){ var j=Math.floor(Math.random()*(i+1)),t=a[i]; a[i]=a[j]; a[j]=t; } return a; }
function sum(a){ return (a||[]).reduce(function(x,y){return x+y;},0); }
function latinDigits(s){ return String(s==null?'':s).replace(/[٠-٩]/g,function(c){return c.charCodeAt(0)-1632;}).replace(/[۰-۹]/g,function(c){return c.charCodeAt(0)-1776;}).replace(/٫/g,'.').replace(/[٬,]/g,''); }
function toNum(s){ s=latinDigits(s).trim(); return /^-?\d+(\.\d+)?$/.test(s)?parseFloat(s):null; }
function fmtNum(n){ return n==null?'—':String(Math.round(n*1000)/1000); }
/* توحيد الكتابة: "السكر" و"سكر" و"سُكّر" نفس الجواب */
function normWord(s){
  s=latinDigits(s).toLowerCase().replace(/[\u064B-\u065F\u0670\u0640]/g,'').replace(/[أإآٱ]/g,'ا').replace(/ى/g,'ي').replace(/ة/g,'ه').replace(/ؤ/g,'و').replace(/ئ/g,'ي').replace(/[^\u0621-\u064Aa-z0-9 ]/g,' ').replace(/\s+/g,' ').trim();
  return s.split(' ').map(function(w){ return w.length>4&&w.slice(0,2)==='ال'?w.slice(2):w; }).join(' ');
}
/* رابط لنفس اللعبة، مع الحفاظ على خيارات التجربة */
function appUrl(o){ var q=new URLSearchParams(location.search),p=new URLSearchParams(); Object.keys(o||{}).forEach(function(k){ p.set(k,o[k]); }); ['local','cloud','u','sw'].forEach(function(k){ if(q.has(k)&&!p.has(k)) p.set(k,q.get(k)); }); var s=p.toString(); return location.origin+location.pathname+(s?'?'+s:''); }
function copyText(t){
  function old(){ var a=document.createElement('textarea'); a.value=t; a.style.cssText='position:fixed;opacity:0'; document.body.appendChild(a); a.select(); var ok=false; try{ ok=document.execCommand('copy'); }catch(e){} a.remove(); toast(ok?'انتسخ الرابط':'ما قدرنا ننسخ. انسخ الرابط بيدك'); }
  if(navigator.clipboard&&navigator.clipboard.writeText) navigator.clipboard.writeText(t).then(function(){ toast('انتسخ الرابط'); },old); else old();
}
function shareUrl(t,url){ if(navigator.share) navigator.share({title:t,url:url}).catch(function(e){ if(e&&e.name!=='AbortError') copyText(url); }); else copyText(url); }
/* ===== تخزين على نفس الجهاز ===== */
var Store={
  get:function(k,d){ try{ var v=localStorage.getItem('barr.'+k); return v==null?d:JSON.parse(v); }catch(e){ return d; } },
  set:function(k,v){ try{ localStorage.setItem('barr.'+k,JSON.stringify(v)); return true; }catch(e){ return false; } },
  del:function(k){ try{ localStorage.removeItem('barr.'+k); }catch(e){} }
};
/* ===== تحديث الصفحة بدون ما يضيع التركيز أو الحركة ===== */
function patch(el,html){
  if(el.__h===html) return; el.__h=html;
  var t=document.createElement(el.tagName); t.innerHTML=html; patchKids(el,t);
}
function patchKids(a,b){
  var i=0,x=a.firstChild,y=b.firstChild;
  while(y){
    var ny=y.nextSibling;
    if(!x){ a.appendChild(y); y=ny; continue; }
    var k=y.nodeType===1&&y.getAttribute('data-k');
    if(x.nodeType===1&&x.getAttribute('data-k')!==(k||null)||(k&&x.nodeType!==1)){
      var f=null; if(k){ for(var z=x.nextSibling;z;z=z.nextSibling) if(z.nodeType===1&&z.getAttribute('data-k')===k){ f=z; break; } }
      if(f){ a.insertBefore(f,x); x=f; } else { a.insertBefore(y,x); y=ny; continue; }
    }
    var nx=x.nextSibling;
    if(x.nodeType!==y.nodeType||x.nodeName!==y.nodeName) a.replaceChild(y,x);
    else if(x.nodeType===3){ if(x.data!==y.data) x.data=y.data; }
    else if(x.nodeType===1){ patchAttrs(x,y); if(!x.hasAttribute('data-raw')) patchKids(x,y); }
    x=nx; y=ny;
  }
  while(x){ var n=x.nextSibling; a.removeChild(x); x=n; }
}
function patchAttrs(x,y){
  var i,at;
  for(i=x.attributes.length-1;i>=0;i--){ at=x.attributes[i]; if(!y.hasAttribute(at.name)) x.removeAttribute(at.name); }
  for(i=0;i<y.attributes.length;i++){ at=y.attributes[i]; if(x.getAttribute(at.name)!==at.value) x.setAttribute(at.name,at.value); }
  if(x===document.activeElement) return;
  if(x.nodeName==='INPUT'){ if(x.type==='checkbox'||x.type==='radio') x.checked=y.hasAttribute('checked'); else if(x.type!=='file'&&x.value!==(y.getAttribute('value')||'')) x.value=y.getAttribute('value')||''; }
  else if(x.nodeName==='TEXTAREA'){ if(x.value!==y.value) x.value=y.value; }
}
/* ===== الأصوات: نوعان، "show" أصوات التقديم و"fx" أصوات اللعب ===== */
var Snd={
  ctx:null, on:Store.get('snd',null)||{show:true,fx:true},
  defaults:function(show,fx){ if(!Store.get('snd',null)) this.on={show:show,fx:fx}; },
  set:function(k,v){ this.on[k]=v; Store.set('snd',this.on); },
  unlock:function(){ try{ if(!this.ctx) this.ctx=new (window.AudioContext||window.webkitAudioContext)(); if(this.ctx.state!=='running') this.ctx.resume(); }catch(e){} },
  tone:function(f,at,d,type,v,f2){
    var c=this.ctx,o=c.createOscillator(),g=c.createGain(),t=c.currentTime+at;
    o.type=type||'square'; o.frequency.setValueAtTime(f,t); if(f2) o.frequency.exponentialRampToValueAtTime(f2,t+d);
    g.gain.setValueAtTime(0.0001,t); g.gain.linearRampToValueAtTime(v||.06,t+.008); g.gain.exponentialRampToValueAtTime(0.0001,t+d);
    o.connect(g); g.connect(c.destination); o.start(t); o.stop(t+d+.02);
  },
  noise:function(at,d,v,fr){
    var c=this.ctx,n=Math.floor(c.sampleRate*d),b=c.createBuffer(1,n,c.sampleRate),a=b.getChannelData(0); for(var i=0;i<n;i++) a[i]=(Math.random()*2-1)*(1-i/n);
    var s=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain(); s.buffer=b; f.type='lowpass'; f.frequency.value=fr||1200; g.gain.value=v||.15; s.connect(f); f.connect(g); g.connect(c.destination); s.start(c.currentTime+at);
  },
  play:function(n){
    var m=this.map[n]; if(!m||!this.on[m[0]]||!this.ctx||this.ctx.state!=='running') return; try{ m[1].call(this); }catch(e){}
  },
  map:{
    count:['show',function(){ this.tone(440,0,.14,'square',.07); this.noise(0,.08,.12,500); }],
    go:['show',function(){ this.tone(660,0,.12,'square',.07); this.tone(990,.1,.28,'square',.07); }],
    intro:['show',function(){ var s=this; [294,370,440,587].forEach(function(f,i){ s.tone(f,i*.11,.2,'square',.05); s.noise(i*.11,.09,.16,260); }); }],
    warn:['show',function(){ this.tone(880,0,.06,'square',.05); }],
    timeup:['show',function(){ this.tone(330,0,.18,'sawtooth',.06); this.tone(220,.18,.4,'sawtooth',.06); }],
    drum:['show',function(){ for(var i=0;i<9;i++) this.noise(i*.07,.07,.08+i*.014,320); }],
    reveal:['show',function(){ this.tone(523,0,.1,'triangle',.12); this.tone(784,.09,.22,'triangle',.12); }],
    out:['show',function(){ this.tone(300,0,.22,'square',.05,120); }],
    good:['show',function(){ var s=this; [523,659,784,1047].forEach(function(f,i){ s.tone(f,i*.08,.2,'square',.06); }); }],
    bad:['show',function(){ this.tone(233,0,.2,'square',.06); this.tone(175,.2,.4,'square',.06); }],
    win:['show',function(){ var s=this; [392,523,659,784,659,784,1047].forEach(function(f,i){ s.tone(f,i*.13,.26,'square',.06); s.tone(f/2,i*.13,.26,'triangle',.08); s.noise(i*.13,.08,.12,300); }); }],
    coin:['fx',function(){ this.tone(988,0,.06,'square',.04); this.tone(1319,.05,.16,'square',.04); }],
    uncoin:['fx',function(){ this.tone(660,0,.12,'square',.035,330); }],
    tap:['fx',function(){ this.tone(520,0,.05,'triangle',.08); }],
    lock:['fx',function(){ this.noise(0,.05,.2,2000); this.tone(392,.03,.08,'square',.05); this.tone(587,.1,.16,'square',.05); }],
    turn:['fx',function(){ this.tone(587,0,.1,'triangle',.12); this.tone(880,.12,.2,'triangle',.12); }]
  }
};
/* ===== منع قفل الشاشة ===== */
var Wake={ l:null, want:false, req:function(){ var s=this; s.want=true; if(s.l||!navigator.wakeLock) return; navigator.wakeLock.request('screen').then(function(l){ s.l=l; l.addEventListener('release',function(){ s.l=null; }); }).catch(function(){}); } };
document.addEventListener('pointerdown',function(){ Snd.unlock(); if(Wake.want) Wake.req(); },true);
document.addEventListener('visibilitychange',function(){ if(!document.hidden&&Wake.want) Wake.req(); });
function qrSVG(text){
  var q=qrcode(0,'M'); q.addData(text); q.make(); var n=q.getModuleCount(),p='';
  for(var r=0;r<n;r++) for(var c=0;c<n;c++) if(q.isDark(r,c)) p+='M'+(c+3)+' '+(r+3)+'h1v1h-1z';
  return '<svg class="qr" viewBox="0 0 '+(n+6)+' '+(n+6)+'" shape-rendering="crispEdges" role="img" aria-label="باركود الدخول"><rect width="100%" height="100%" fill="#fff"/><path d="'+p+'" fill="#160d26"/></svg>';
}
