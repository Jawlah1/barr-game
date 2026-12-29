/* ===== الشاشات المشتركة: شاشة العرض، والجوال، ومنتصف شاشة المقدم ===== */
function V_nm(v,id){ var p=v.pl.find(function(x){return x.id===id;}); return p?p.n:''; }
function coins(n,max){ var h=''; for(var i=0;i<(max||n);i++) h+='<i class="coin'+(i<n?'':' no')+'"></i>'; return '<span class="coins">'+h+'</span>'; }
function starsH(n){ var h=''; for(var i=0;i<n;i++) h+='<i class="star"></i>'; return '<span class="stars" aria-label="'+n+' نجوم">'+(h||'<i class="star no"></i>')+'</span>'; }
function timerH(T,cls){ return T?'<b class="timer '+(cls||'')+'" data-raw '+(T.end?'data-end="'+T.end+'"':'data-left="'+T.left+'"')+'></b>':''; }
function topBar(v,mine){
  function plate(t){ var game=v.g&&v.phase!=='final'; return '<div class="plate t'+t+(mine===t?' mine':'')+'"><span class="pn">'+esc(v.teams[t].n)+'</span>'+(game?'<b class="px pscore">'+v.score[t]+'</b>':'')+starsH(v.stars[t])+'</div>'; }
  return '<header class="top">'+plate(0)+'<div class="mid">'+(v.paused?'<span class="pausedTag">موقفة</span>':'')+timerH(v.T)+'</div>'+plate(1)+'</header>';
}
function progress(v){
  if(!v.rounds.length) return '';
  var g=v.g&&v.phase!=='final'?TYPES[v.g.t].name:'';
  return '<footer class="prog"><span class="pg">'+(g?esc(g)+(v.qi>=0&&v.phase!=='gameEnd'?' <b class="px">'+(v.qi+1)+'/'+v.rounds[v.ri].n+'</b>':''):'')+'</span><span class="sqs">'+v.rounds.map(function(r,i){
    var h=''; for(var q=0;q<r.n;q++){ var d=i<v.ri||(i===v.ri&&(q<v.qi||v.phase==='gameEnd'||(q===v.qi&&v.s&&v.s.done)))||v.phase==='final'; h+='<i class="'+(d?'d':(i===v.ri&&q===v.qi?'c':''))+'"></i>'; }
    return '<span class="grp'+(i===v.ri&&v.phase!=='final'?' cur':'')+'" title="'+esc(TYPES[r.t].name)+'">'+h+'</span>'; }).join('')+'</span></footer>';
}
function modeChip(q){ return q.mode==='diff'?'<span class="mode diff">لا تكررون بعض</span>':'<span class="mode same">اكتبوا نفس الجواب</span>'; }
function qH(v,small){ var q=v.s.q; return '<h2 class="q'+(small?' sm':'')+'">'+esc(q.q)+'</h2>'; }
function chips(v,t){ var s=v.s; return '<div class="chips">'+s.r[t].map(function(p){ var ok=s.ok&&s.ok.indexOf(p)>=0; return '<span class="chip t'+t+(ok?' ok':'')+'">'+(ok?'✓ ':'')+esc(V_nm(v,p))+'</span>'; }).join('')+'</div>'; }
function two(f){ return '<div class="two"><section class="tm t0">'+f(0)+'</section><section class="tm t1">'+f(1)+'</section></div>'; }
/* أعمدة ازهلني */
function columns(v,o){
  var opts=v.s.q.opts,t=v.s.teams[0];
  return '<div class="cols t'+t+'">'+opts.map(function(x,i){
    var n=o.d?o.d[i]:0,h=''; for(var k=4;k>0;k--) h+='<i class="cell'+(k<=n?' on':'')+'"></i>';
    var hit=o.pick===i; return '<div class="col'+(hit?' hit':'')+(o.pick!=null&&!hit?' dim':'')+'"><span class="px pc">'+(n?n*25+'%':'')+'</span><div class="cells">'+h+'</div><span class="cl">'+esc(x)+'</span>'+(hit?'<span class="tag">جواب '+esc(V_nm(v,v.s.star))+'</span>':'')+(o.m?marksH(v,o.m,i):'')+'</div>'; }).join('')+'</div>';
}
function marksH(v,m,i){ var a=Object.keys(m||{}).filter(function(p){return m[p].indexOf(i)>=0;}); return a.length?'<span class="marks">'+a.map(function(p){return '<em>'+esc(V_nm(v,p))+'</em>';}).join('')+'</span>':''; }
function moneyRows(v,o){ return '<div class="rows">'+v.s.q.opts.map(function(x,i){ var out=o.out&&o.out.indexOf(i)>=0; return '<div class="row'+(out?' out':'')+(o.ans===i?' right':'')+'" data-k="o'+i+'"><span class="rt">'+esc(x)+'</span>'+(o.m?marksH(v,o.m,i):'')+(o.d?'<span class="rc">'+(o.d[i]?coins(o.d[i]):'')+'<b class="px">'+o.d[i]+'</b></span>':'')+'</div>'; }).join('')+'</div>'; }
function confetti(){ var h=''; for(var i=0;i<26;i++) h+='<i style="--x:'+((i*37)%100)+'%;--d:'+((i*13)%17)/10+'s;--c:var(--c'+(i%4)+')"></i>'; return '<div class="confetti" aria-hidden="true">'+h+'</div>'; }
/* وسط الشاشة. team = توزيع الفريق المباشر (لشاشة الفريق وجوالاته)، side = رقم الفريق أو null */
function stage(v,team,side){
  var s=v.s,ph=v.phase,q=s&&s.q;
  if(ph==='lobby') return '<div class="center"><h1 class="logo">لعبة البر</h1><p class="lead">المقدم يجهز اللعبة…</p>'+two(function(t){ return '<h3>'+esc(v.teams[t].n)+'</h3><div class="chips">'+v.pl.filter(function(p){return p.t===t&&!p.out;}).map(function(p){ return '<span class="chip t'+t+(p.on?' ok':'')+'">'+(v.teams[t].ld===p.id?'<i class="crown" title="القائد"></i>':'')+esc(p.n)+'</span>'; }).join('')+'</div>'; })+'</div>';
  if(ph==='intro') return '<div class="center introS"><span class="kick">اللعبة <b class="px">'+(v.ri+1)+'</b> من <b class="px">'+v.rounds.length+'</b></span><h1 class="title">'+esc(TYPES[v.g.t].name)+'</h1><ol class="rules">'+TYPES[v.g.t].lines.map(function(l,i){return '<li><b class="px">'+(i+1)+'</b><span>'+esc(l)+'</span></li>';}).join('')+'</ol>'+(v.g.o.pct?'<p class="need">النسبة المطلوبة <b class="px">'+v.g.o.pct+'%</b></p>':'')+'</div>';
  if(ph==='count') return '<div class="center"><span class="kick">'+(s&&s.type==='azh'?'سؤال '+esc(v.teams[s.teams[0]].n):'السؤال <b class="px">'+(v.qi+1)+'</b>')+'</span><b class="cnt px" data-raw '+(v.A?(v.A.end?'data-cnt="'+v.A.end+'"':'data-cleft="'+v.A.left+'"'):'')+'></b></div>';
  if(ph==='gameEnd') return '<div class="center endS">'+confetti()+'<span class="kick">انتهت '+esc(TYPES[v.g.t].name)+'</span>'+(v.win===2?'<h1 class="title">تعادل!</h1><p class="lead">نجمة لكل فريق</p>':'<h1 class="title tc'+v.win+'">'+esc(v.teams[v.win].n)+'</h1><p class="lead">فازوا باللعبة وأخذوا نجمة</p>')+two(function(t){ return '<h3>'+esc(v.teams[t].n)+'</h3><b class="px big">'+v.score[t]+'</b>'+starsH(v.stars[t]); })+'</div>';
  if(ph==='final'){ var a=v.stars[0],b=v.stars[1],w=a===b?2:(a>b?0:1); return '<div class="center endS">'+confetti()+'<span class="kick">النتيجة النهائية</span><h1 class="title huge'+(w<2?' tc'+w:'')+'">'+(w===2?'تعادل!':esc(v.teams[w].n))+'</h1>'+(w<2?'<p class="lead">أبطال البر</p>':'<p class="lead">الفريقين كفو</p>')+two(function(t){return '<h3>'+esc(v.teams[t].n)+'</h3>'+starsH(v.stars[t]);})+'<div class="log">'+(v.log||[]).map(function(l){ return '<span><em>'+esc(TYPES[l.type].name)+'</em><b class="px tc0">'+l.score[0]+'</b><b class="px tc1">'+l.score[1]+'</b></span>'; }).join('')+'</div></div>'; }
  if(!s||!q) return '';
  var rv=ph==='reveal', msg=ph==='judge'?'المقدم يحكم على الأجوبة…':ph==='locked'?'الكل قفّل، الكشف الحين':ph==='decide'?'انتهى الوقت، القرار عند المقدم':'';
  if(s.type==='tele'||s.type==='who'){
    var head='<span class="kick">'+(s.type==='tele'?modeChip(q):'كل واحد يصوّت لواحد من فريقه')+'</span>'+qH(v,rv);
    if(!rv) return '<div class="center">'+head+two(function(t){return '<h3>'+esc(v.teams[t].n)+'</h3>'+chips(v,t);})+'<p class="note">'+(msg||(s.type==='tele'?'يكتبون أجوبتهم…':'يصوّتون…'))+'</p></div>';
    return '<div class="center">'+head+two(function(t){ var a=s.a[t]; if(!a) return '<h3>'+esc(v.teams[t].n)+'</h3><div class="hide">؟</div>';
      return '<h3>'+esc(v.teams[t].n)+'</h3><div class="ansl'+(a.l.length>5?' many':'')+'">'+a.l.map(function(x,i){return '<div class="ans'+(x.h?' hit':'')+(x.x?' x':'')+'" style="--i:'+i+'"><span>'+esc(V_nm(v,x.p))+'</span><b>'+(esc(x.v)||'—')+'</b></div>';}).join('')+'</div><div class="pts pop"><b class="px">+'+a.pts+'</b><span><b class="px">'+a.pct+'%</b> '+(s.type==='tele'&&q.mode==='diff'?'اختلاف':'اتفاق')+'</span></div>'; })+'</div>';
  }
  if(s.type==='money'){
    if(rv) return '<div class="center">'+qH(v,true)+two(function(t){ return '<h3>'+esc(v.teams[t].n)+(s.pts?' <b class="px gain">+'+s.pts[t]+'</b>':'')+'</h3>'+moneyRows(v,{d:s.d[t],out:s.out,ans:s.ans}); })+'</div>';
    var live=team&&team.k===s.k;
    return '<div class="center">'+qH(v)+(live?'<div class="live t'+side+'">'+moneyRows(v,{d:team.d,m:team.m})+'</div>':'<div class="grid2">'+moneyRows(v,{})+'</div>')+'<div class="two stat">'+[0,1].map(function(t){return '<section class="tm t'+t+(s.lk[t]?' lk':'')+'"><h3>'+esc(v.teams[t].n)+'</h3><span>'+(s.lk[t]?'✓ قفّلوا':'يوزعون…')+'</span></section>';}).join('')+'</div>'+(msg?'<p class="note">'+msg+'</p>':'')+'</div>';
  }
  if(s.type==='num'){
    if(!rv&&ph==='play') return '<div class="center">'+qH(v)+two(function(t){ var p=s.ord[t][s.turn],act=s.act.indexOf(p)>=0; return '<h3>'+esc(V_nm(v,p))+'</h3><p>'+(act?(s.turn?'يعدّل رقم زميله…':'يحدد رقمه…'):'✓ قفّل رقمه')+'</p><div class="dots">'+Array.apply(null,{length:s.n}).map(function(_,i){return '<i class="'+(i<s.turn||(i===s.turn&&!act)?'d':i===s.turn?'c':'')+'"></i>';}).join('')+'</div>'; })+'</div>';
    return '<div class="center numR">'+qH(v,true)+'<div class="three">'+[0,'a',1].map(function(t){
      if(t==='a') return '<div class="answer"><span>الجواب</span><b class="px'+(s.ans!=null?' pop':'')+'">'+(s.ans!=null?fmtNum(s.ans):'؟')+'</b><span>'+esc(q.unit||'')+'</span></div>';
      var w=s.res&&s.res[t].pts; return '<section class="tm t'+t+(w?' winr':s.res?' lose':'')+'"><h3>'+esc(v.teams[t].n)+'</h3>'+(s.v?s.v[t].map(function(x,i){ var pv=i?s.v[t][i-1].n:null,d=i&&pv!=null&&x.n!=null?x.n-pv:null; return '<div class="step'+(i===s.v[t].length-1?' last':'')+'"><span>'+esc(V_nm(v,x.p))+'</span><b class="px">'+fmtNum(x.n)+'</b>'+(d!==null?'<small class="px" dir="ltr">'+(d?(d>0?'+':'−')+fmtNum(Math.abs(d)):'=')+'</small>':'')+'</div>';}).join(''):s.ord[t].map(function(p){return '<div class="step hid"><span>'+esc(V_nm(v,p))+'</span></div>';}).join(''))+(s.res?'<p class="off">'+(s.res[t].off==null?'بدون جواب':s.res[t].off===0?'بالضبط!':'بعيد بـ <b class="px">'+fmtNum(s.res[t].off)+'</b>')+'</p>':'')+'</section>'; }).join('')+'</div>'+(msg?'<p class="note">'+msg+'</p>':'')+'</div>';
  }
  if(s.type==='azh'){
    var t=s.teams[0],pc=s.pts&&s.pts[t],star=esc(V_nm(v,s.star)),by=esc(V_nm(v,s.by[t])),lv=team&&team.k===s.k&&side===t;
    var info=rv?'<b class="px big'+(s.pts?' pop':'')+'">'+(s.pts?pc+'%':'؟')+'</b><span>تطابق</span>'+(s.pts?'<p class="verdict">'+(pc===100?'يعرفونه أكثر من نفسه':pc>=50?'يعرفونه زين':pc>0?'يعرفونه شوي':'ما يعرفونه أبد')+'</p>':'')
      :'<h3>'+(s.sub==='pick'?star:by)+'</h3><p>'+(msg||(s.sub==='pick'?'يختار جوابه بالسر…':'يوزع على اختيار '+star))+'</p>'+(s.sub==='dist'?'<span class="sealed">اختيار '+star+' مقفول</span>':'');
    return '<div class="center"><span class="kick tc'+t+'">سؤال '+esc(v.teams[t].n)+' عن '+star+'</span>'+qH(v,rv)+'<div class="azh"><aside class="panel t'+t+'">'+info+'</aside>'+columns(v,{d:rv?s.d[t]:lv?team.d:null,pick:s.pick,m:lv&&!rv?team.m:null})+'</div></div>';
  }
  return '';
}
/* ===== واجهة اللعب في الجوال ===== */
function draftFor(me,team){
  var d={k:me.k,v:null,lock:false,m:[]};
  if(me.role==='tele') d.v=me.v||''; if(me.role==='num') d.v=me.lock?String(me.v):(me.prev==null?'':String(me.prev));
  if(me.role==='pick') d.v=me.v==null?-1:me.v; if(me.role==='who') d.v=me.v||'';
  if(me.role==='dist') d.v=team&&team.d?team.d.slice():null;
  return d;
}
function player(v,me,D,team){
  var s=v.s,q=s&&s.q,r=me.role; if(!r||!q) return '';
  var can=v.phase==='play'||(r==='tele'&&v.phase==='judge'&&me.re&&!me.lock);
  if(!can||v.phase==='count') return '';
  if(me.lock||D.lock){ if(r!=='mark') return '<div class="act sent"><b class="ck">✓</b><h2>'+(me.lock?'وصل جوابك':'يرسل جوابك…')+'</h2>'+(r==='tele'?'<p class="mine">'+esc(D.v||me.v)+'</p>':'')+'<p>'+(me.x?'المقدم ألغى هذا الجواب':r==='pick'?'لا تلمّح لفريقك!':'انتظر الباقين')+'</p></div>'; }
  if(me.x) return '<div class="act sent"><h2>المقدم ألغى جوابك</h2></div>';
  var go=function(ok,t){ return '<button class="btn main wide" data-a="p-lock"'+(ok?'':' disabled')+'>'+t+'</button>'; }, dis=v.paused?' disabled':'';
  if(r==='tele') return '<div class="act">'+(me.re?'<p class="note">المقدم طلب منك تكتب من جديد</p>':'')+modeChip(q)+qH(v)+'<input class="inp" id="ptxt" data-p="v" maxlength="40" autocomplete="off" autocorrect="off" enterkeyhint="done" placeholder="اكتب جوابك" aria-label="جوابك" value="'+esc(D.v)+'">'+go(String(D.v).trim()&&!v.paused,'أكّد الجواب')+'</div>';
  if(r==='who'){ var t=v.pl.find(function(p){return p.id===me.pid;}).t; return '<div class="act">'+qH(v)+'<div class="picks">'+s.r[t].map(function(p){return '<button class="opt'+(D.v===p?' sel':'')+'" data-a="p-set" data-v="'+p+'"'+dis+'>'+esc(V_nm(v,p))+(p===me.pid?' (أنا)':'')+'</button>';}).join('')+'</div>'+go(D.v&&!v.paused,'أكّد صوتك')+'</div>'; }
  if(r==='pick') return '<div class="act"><span class="kick">السؤال عنك أنت، اختر بالسر</span>'+qH(v)+'<div class="picks">'+q.opts.map(function(o,i){return '<button class="opt'+(D.v===i?' sel':'')+'" data-a="p-set" data-v="'+i+'"'+dis+'>'+esc(o)+'</button>';}).join('')+'</div>'+go(D.v>=0&&!v.paused,'أكّد اختيارك')+'</div>';
  if(r==='num') return '<div class="act">'+qH(v)+(me.first?'<p>أنت أول واحد، حط رقمك</p>':'<p class="prev">رقم '+esc(me.from)+': <b class="px">'+fmtNum(me.prev)+'</b></p>')+'<div class="numI"><button class="btn sq" data-a="p-add" data-v="-1" aria-label="نقص واحد">−</button><input class="inp px" id="pnum" data-p="v" inputmode="decimal" autocomplete="off" placeholder="0" aria-label="الرقم" value="'+esc(D.v)+'"><button class="btn sq" data-a="p-add" data-v="1" aria-label="زد واحد">+</button></div><div class="numQ">'+[-100,-10,10,100].map(function(n){return '<button class="btn ghost px" data-a="p-add" data-v="'+n+'" dir="ltr">'+(n>0?'+':'−')+Math.abs(n)+'</button>';}).join('')+'</div>'+(q.unit?'<p>'+esc(q.unit)+'</p>':'')+go(toNum(D.v)!==null&&!v.paused,!me.first&&toNum(D.v)===me.prev?'ثبّت رقم زميلك':'اعتمد الرقم')+'</div>';
  if(r==='dist'||r==='mark'){
    var lead=r==='dist',d=lead?(D.v||(team&&team.d)||q.opts.map(function(){return 0;})):((team&&team.d)||q.opts.map(function(){return 0;})),left=s.tot-sum(d),mon=s.type==='money';
    return '<div class="act">'+qH(v)+(s.type==='azh'?'<p>وش اختار <b>'+esc(V_nm(v,s.star))+'</b>؟</p>':'')+
      '<div class="left'+(left?'':' zero')+'">'+(mon?coins(left,s.tot):'')+'<span>'+(left?'باقي <b class="px">'+(mon?left:left*25+'%')+'</b>':'توزع كل شي')+'</span></div>'+
      '<div class="rows dist">'+q.opts.map(function(o,i){ var amt=mon?d[i]:d[i]*25+'%';
        if(lead) return '<div class="row'+(d[i]?' has':'')+'" data-k="o'+i+'"><button class="btn sq" data-a="p-dec" data-v="'+i+'" aria-label="شيل من '+esc(o)+'"'+(d[i]&&!v.paused?'':' disabled')+'>−</button><span class="rt">'+esc(o)+marksH(v,team&&team.m,i)+'</span><b class="px">'+amt+'</b><button class="btn sq plus" data-a="p-inc" data-v="'+i+'" aria-label="حط على '+esc(o)+'"'+(left&&!v.paused?'':' disabled')+'>+</button></div>';
        var on=D.m.indexOf(i)>=0; return '<button class="row mk'+(on?' sel':'')+'" data-k="o'+i+'" data-a="p-mark" data-v="'+i+'" aria-pressed="'+on+'"><i class="flag"></i><span class="rt">'+esc(o)+marksH(v,team&&team.m,i)+'</span><b class="px">'+amt+'</b></button>'; }).join('')+'</div>'+
      (lead?go(!left&&!v.paused,'اعتمد التوزيع'):'<p class="note">'+(s.lk[v.pl.find(function(p){return p.id===me.pid;}).t]?'✓ القائد اعتمد التوزيع':'علّم على اللي تشوفه صح، و'+esc(V_nm(v,s.by[v.pl.find(function(p){return p.id===me.pid;}).t]))+' يوزع')+'</p>')+'</div>';
  }
  return '';
}
/* تعديل المسودة من ضغطات اللاعب. يرجع true إذا تغير شي */
function playAct(a,val,v,me,D,team){
  var q=v.s&&v.s.q,i=+val; if(!q||v.paused||(D.lock&&me.role!=='mark')) return false;
  if(a==='p-lock'){ D.lock=true; Snd.play('lock'); return true; }
  if(a==='p-set'){ D.v=me.role==='who'?val:i; Snd.play('tap'); return true; }
  if(a==='p-add'){ D.v=String(Math.round(((toNum(D.v)||0)+i)*1000)/1000); Snd.play('tap'); return true; }
  if(a==='p-mark'){ var x=D.m.indexOf(i); if(x>=0) D.m.splice(x,1); else D.m.push(i); Snd.play('tap'); return true; }
  if(a==='p-inc'||a==='p-dec'){ if(!D.v) D.v=(team&&team.d?team.d.slice():q.opts.map(function(){return 0;})); if(a==='p-inc'){ if(sum(D.v)>=v.s.tot) return false; D.v[i]++; Snd.play('coin'); } else { if(!D.v[i]) return false; D.v[i]--; Snd.play('uncoin'); } return true; }
  return false;
}
/* ===== الساعات ===== */
var Clock={ now:function(){return Date.now();}, last:{} };
setInterval(function(){
  document.querySelectorAll('[data-end],[data-left]').forEach(function(e){
    var ms=e.dataset.end?e.dataset.end-Clock.now():+e.dataset.left, s=Math.max(0,Math.ceil(ms/1000)), t=Math.floor(s/60)+':'+('0'+s%60).slice(-2);
    if(e.textContent!==t){ e.textContent=t; e.classList.toggle('low',s<=5); if(s<=5&&s>0&&e.dataset.end&&Clock.last.w!==e.dataset.end+s){ Clock.last.w=e.dataset.end+s; Snd.play('warn'); } }
  });
  document.querySelectorAll('[data-cnt],[data-cleft]').forEach(function(e){
    var ms=e.dataset.cnt?e.dataset.cnt-Clock.now():+e.dataset.cleft, n=Math.min(3,Math.max(1,Math.ceil(ms/1000)))+'';
    if(e.textContent!==n){ e.textContent=n; e.classList.remove('hitc'); void e.offsetWidth; e.classList.add('hitc'); if(Clock.last.c!==e.dataset.cnt+n){ Clock.last.c=e.dataset.cnt+n; Snd.play('count'); } }
  });
},120);
function soundPanel(){ return '<div class="setl"><label class="sw"><span><b>أصوات التقديم</b><small>العد التنازلي والكشف والفوز</small></span><input type="checkbox" data-snd="show"'+(Snd.on.show?' checked':'')+'><i></i></label><label class="sw"><span><b>أصوات اللعب</b><small>القروش والضغطات والتنبيه بالدور</small></span><input type="checkbox" data-snd="fx"'+(Snd.on.fx?' checked':'')+'><i></i></label></div>'; }
document.addEventListener('change',function(e){ var k=e.target.dataset&&e.target.dataset.snd; if(k){ Snd.set(k,e.target.checked); Snd.play(k==='fx'?'coin':'reveal'); } });
function toast(t){ var b=document.getElementById('toasts'),d=document.createElement('div'); d.className='toast'; d.textContent=t; b.appendChild(d); setTimeout(function(){ d.remove(); },3600); }
