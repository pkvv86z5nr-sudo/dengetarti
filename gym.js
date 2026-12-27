/* DengeTartı — ağırlık antrenmanı: hareket seç, set set kilo ve tekrar gir, gelişimini gör */
window.DTGym=function(cx){
const {G,E,M,X,P}=window.DTGymData,A=window.DTAnim,{esc,fmt,store,toast,openG,closeG}=cx;
const $=(s,r)=>(r||document).querySelector(s),$$=(s,r)=>[...(r||document).querySelectorAll(s)];
const fk=k=>Number(k||0).toLocaleString('tr-TR',{maximumFractionDigits:2});
const num=v=>{const n=parseFloat(String(v==null?'':v).replace(',','.'));return isFinite(n)?n:null};
const uid=()=>crypto.randomUUID?crypto.randomUUID():'10000000-1000-4000-8000-100000000000'.replace(/[018]/g,c=>(c^crypto.getRandomValues(new Uint8Array(1))[0]&15>>c/4).toString(16));
const low=s=>String(s).toLocaleLowerCase('tr-TR').replace(/ı/g,'i').normalize('NFD').replace(/[\u0300-\u036f]/g,'');
const GN=Object.fromEntries(G),EN=Object.fromEntries(E),GA={gogus:['chestpress','gogus'],sirt:['pulldown','sirt'],omuz:['pressm','omuz'],kol:['curl','biceps'],bacak:['legpress','quad'],kalca:['bridge','kalca'],karin:['crunchm','karin']};
const TY={n:['','Normal set',''],w:['I','Isınma','Hacme ve rekora sayılmaz'],d:['D','Drop set','Kiloyu düşürüp ara vermeden devam'],f:['T','Tükeniş','Son tekrarı zor yaptığınız set']};
const IC={down:'<path d="M6 9l6 6 6-6"/>',x:'<path d="M6 6l12 12M18 6L6 18"/>',ok:'<path class="tk" pathLength="1" d="M5 12.5l4.5 4.5L19 7.5"/>',dots:'<circle cx="5" cy="12" r="1.3"/><circle cx="12" cy="12" r="1.3"/><circle cx="19" cy="12" r="1.3"/>',plus:'<path d="M12 5v14M5 12h14"/>',back:'<path d="M15 5l-7 7 7 7"/>',find:'<circle cx="11" cy="11" r="6.5"/><path d="M16 16l4 4"/>'};
const ic=(k,s=22)=>`<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${IC[k]}</svg>`;

let KEY='guest',W=null,H=[],ROUT=[],CUST=[],REST=null,TICK=null,OFF=false,LOCK=null,AC=null,SYN=null;
const sk=s=>'dt-gym-'+s+'-'+KEY;
const ex=id=>X.find(x=>x.id===id)||CUST.find(x=>x.id===id)||{id,n:'Hareket',g:'kol',eq:'makine',k:'w',an:'curl',m:[],st:2.5,how:[],tip:'',al:''};
const mkCust=c=>({id:c.id,n:c.n,g:c.g,eq:c.eq,k:c.k,al:'',an:(GA[c.g]||GA.kol)[0],m:[(GA[c.g]||GA.kol)[1]],st:c.eq==='dumbbell'?2:2.5,how:[],tip:'',own:1});
const saveW=()=>store.set(sk('w'),W);

/* ---- hesap: önceki set, rekor, hacim ---- */
const work=s=>s.t!=='w';
const e1=(k,r)=>r===1?k:k*(1+r/30);
const vol=xs=>xs.reduce((a,x)=>a+x.s.reduce((b,s)=>b+(work(s)&&s.k&&s.r?s.k*s.r:0),0),0);
const lastOf=id=>{for(const w of H){const x=w.ex.find(x=>x.e===id);if(x)return{w,s:x.s}}return null};
function bestOf(id,extra){const b={k:0,e:0,r:0,s:0,n:0};const add=s=>{if(!work(s))return;b.n++;if(s.k!=null){if(s.r)b.k=Math.max(b.k,s.k);if(s.r&&s.r<=12)b.e=Math.max(b.e,e1(s.k,s.r))}else if(s.r)b.r=Math.max(b.r,s.r);if(s.s)b.s=Math.max(b.s,s.s)};
  H.forEach(w=>w.ex.forEach(x=>{if(x.e===id)x.s.forEach(add)}));const hist=b.n;(extra||[]).forEach(add);b.hist=hist;return b}
function prOf(id,s,before){if(!work(s))return'';const b=bestOf(id,before);if(!b.hist)return'';const k=ex(id).k;
  if(k==='t')return s.s>b.s?'En uzun süre':'';if(k==='b')return s.r>b.r?'En çok tekrar':'';
  if(s.k>b.k)return'En ağır set';if(s.r<=12&&s.k>0&&e1(s.k,s.r)>b.e+.01)return'En güçlü set';return''}
const show=(x,s)=>x.k==='t'?`${s.s} sn`:x.k==='b'?`${s.r} tekrar`:`${fk(s.k)} kg × ${s.r}`;
function hint(x,i){const l=lastOf(x.id);if(!l)return x.k==='w'&&i===W.ex.findIndex(e=>ex(e.e).k==='w'&&!lastOf(e.e))?'İlk kez yaptığınız harekette hafif başlayın: 12 tekrarı formunuz bozulmadan tamamlayabildiğiniz bir kilo seçin.':'';
  const s=l.s.filter(work);if(x.k==='w'&&!cx.stop()&&s.length>1&&s.every(q=>q.r>=12&&q.k===s[0].k))return`Geçen sefer ${s.length} setin hepsinde 12 tekrara ulaştınız. Bugün ${fk(s[0].k+(x.st||2.5))} kg deneyebilirsiniz.`;return''}
const bw=(x,s)=>x.k!=='w'?{t:s.t,r:s.r,s:s.s}:s;

/* ---- kalıcılık: önce telefona, internet varsa hesaba ---- */
const saveH=()=>store.set(sk('h'),H.slice(0,300));
const q=()=>store.get(sk('q'),{up:[],del:[],pref:false}),setQ=v=>store.set(sk('q'),v);
const missing=e=>/workouts|gym_prefs|relation|schema cache|does not exist/i.test((e&&e.message)||'')&&/exist|cache|relation|find/i.test(e.message);
function sync(){if(!cx.cloud())return Promise.resolve();const was=OFF;return SYN=SYN||doSync().catch(()=>{}).finally(()=>{SYN=null;if(OFF!==was)cx.refresh()})}
async function doSync(){const key=KEY,sb=cx.sb;let k=q();const same=()=>key===KEY;
  for(const id of[...k.del]){const {error}=await sb.from('workouts').delete().eq('id',id);if(!same())return;if(error){OFF=missing(error);if(OFF)return;break}k=q();k.del=k.del.filter(x=>x!==id);setQ(k)}
  for(const id of[...k.up]){const w=H.find(x=>x.id===id);if(w){const {error}=await sb.from('workouts').upsert({id:w.id,user_id:key,title:w.title,started_at:w.start,ended_at:w.end,minutes:w.min,kc:w.kc,volume:Math.round(w.vol*10)/10,sets:w.sets,data:{ex:w.ex}},{onConflict:'id'});if(!same())return;if(error){OFF=missing(error);if(OFF)return;break}}
    k=q();k.up=k.up.filter(x=>x!==id);setQ(k)}
  if(k.pref){const {error}=await sb.from('gym_prefs').upsert({user_id:key,routines:ROUT,custom:CUST.map(({id,n,g,eq,k})=>({id,n,g,eq,k})),updated_at:new Date().toISOString()},{onConflict:'user_id'});if(!same())return;if(error){OFF=missing(error);if(OFF)return}else{k=q();k.pref=false;setQ(k)}}
  const [a,b]=await Promise.all([sb.from('workouts').select('id,title,started_at,ended_at,minutes,kc,volume,sets,data').eq('user_id',key).order('started_at',{ascending:false}).limit(300),sb.from('gym_prefs').select('routines,custom').eq('user_id',key).maybeSingle()]);
  if(!same())return;if(a.error){OFF=missing(a.error);return}OFF=false;k=q();
  const loc=H.filter(w=>k.up.includes(w.id)),del=new Set(k.del),ids=new Set(loc.map(w=>w.id));
  H=loc.concat((a.data||[]).filter(r=>!del.has(r.id)&&!ids.has(r.id)).map(r=>({id:r.id,title:r.title,start:r.started_at,end:r.ended_at,min:r.minutes,kc:r.kc,vol:+r.volume,sets:r.sets,ex:(r.data&&r.data.ex)||[]}))).sort((x,y)=>new Date(y.start)-new Date(x.start));saveH();
  if(!b.error&&b.data&&!k.pref){ROUT=b.data.routines||[];CUST=(b.data.custom||[]).map(mkCust);store.set(sk('r'),ROUT);store.set(sk('c'),CUST)}
  cx.refresh()}
function prefDirty(){store.set(sk('r'),ROUT);store.set(sk('c'),CUST);const k=q();k.pref=true;setQ(k);sync()}
addEventListener('online',()=>{if(cx.key())sync()});

/* ---- katmanlar ---- */
const root=document.createElement('div');root.id='gym';document.body.appendChild(root);
function layer(name,html,cls){let l=$('#gl-'+name);const isNew=!l;if(isNew){l=document.createElement('div');l.id='gl-'+name;l.className='gl '+(cls||'');l.setAttribute('role','dialog');l.setAttribute('aria-modal','true');root.appendChild(l)}
  l.innerHTML=html;document.documentElement.classList.add('gymon');anims(l);if(isNew)l.tabIndex=-1,l.focus({preventScroll:true});return l}
function drop(name){const l=$('#gl-'+name);if(!l)return;l.id='';l.classList.add('bye');const end=()=>{l.remove();if(!root.children.length)document.documentElement.classList.remove('gymon')};if(matchMedia('(prefers-reduced-motion:reduce)').matches)end();else setTimeout(end,240)}
function closeAll(){[...root.children].forEach(l=>l.remove());document.documentElement.classList.remove('gymon')}
const cv=(x,cls,off)=>`<canvas class="gcv ${cls||''}" data-an="${x.an}" data-m="${x.m.join(' ')}" data-off="${off||0}" aria-hidden="true"></canvas>`;
function anims(r){$$('canvas[data-an]',r).forEach(c=>A.mount(c,c.dataset.an,c.dataset.m.split(' '),{big:c.classList.contains('big'),off:+c.dataset.off}));
  $$('canvas[data-list]',r).forEach(c=>{const L=c.dataset.list.split(',').map(ex);A.mount(c,L[0].an,L[0].m,{big:c.classList.contains('big'),list:L.map(x=>[x.an,x.m]),cb:i=>{const n=c.parentElement.querySelector('.gcap');if(n)n.textContent=L[i].n}})})}

/* ---- kutlama ---- */
function burst(x,y,n){if(matchMedia('(prefers-reduced-motion:reduce)').matches)return;const c=document.createElement('canvas');c.className='gburst';document.body.appendChild(c);const d=Math.min(2,devicePixelRatio||1),w=c.width=innerWidth*d,h=c.height=innerHeight*d,g=c.getContext('2d'),cs=getComputedStyle(document.documentElement),col=['--acc','--r1','--r2','--f'].map(v=>cs.getPropertyValue(v).trim());
  const ps=Array.from({length:n},(_,i)=>{const a=-Math.PI/2+(Math.random()-.5)*2.4,v=(5+Math.random()*9)*d;return{x:x*d,y:y*d,vx:Math.cos(a)*v,vy:Math.sin(a)*v,r:Math.random()*6,vr:(Math.random()-.5)*.4,s:(4+Math.random()*4)*d,c:col[i%4],o:i%3}});let t=0;
  (function f(){g.clearRect(0,0,w,h);t++;ps.forEach(p=>{p.vy+=.34*d;p.vx*=.985;p.x+=p.vx;p.y+=p.vy;p.r+=p.vr;g.save();g.globalAlpha=Math.max(0,1-t/80);g.translate(p.x,p.y);g.rotate(p.r);g.fillStyle=p.c;if(p.o){g.fillRect(-p.s/2,-p.s/4,p.s,p.s/2)}else{g.beginPath();g.arc(0,0,p.s/2,0,7);g.lineWidth=p.s/3;g.strokeStyle=p.c;g.stroke()}g.restore()});if(t<80)requestAnimationFrame(f);else c.remove()})()}
function beep(){try{if(!AC)return;[0,.18,.36].forEach((t,i)=>{const o=AC.createOscillator(),g=AC.createGain();o.frequency.value=i===2?1175:880;g.gain.setValueAtTime(.0001,AC.currentTime+t);g.gain.exponentialRampToValueAtTime(.28,AC.currentTime+t+.02);g.gain.exponentialRampToValueAtTime(.0001,AC.currentTime+t+.15);o.connect(g).connect(AC.destination);o.start(AC.currentTime+t);o.stop(AC.currentTime+t+.17)})}catch(e){}}
const buzz=p=>{try{navigator.vibrate&&navigator.vibrate(p)}catch(e){}};
async function awake(on){try{if(on&&!LOCK&&navigator.wakeLock&&!document.hidden){LOCK=await navigator.wakeLock.request('screen');LOCK.addEventListener('release',()=>{LOCK=null})}else if(!on&&LOCK){await LOCK.release();LOCK=null}}catch(e){LOCK=null}}
document.addEventListener('visibilitychange',()=>{if(!document.hidden){if($('#gl-w'))awake(true);tick()}});

/* ---- süre ---- */
const clock=ms=>{const s=Math.max(0,Math.floor(ms/1000)),h=Math.floor(s/3600),m=Math.floor(s%3600/60);return(h?h+':'+String(m).padStart(2,'0'):m)+':'+String(s%60).padStart(2,'0')};
function tick(){if(!W&&!REST){clearInterval(TICK);TICK=null;return}if(!TICK)TICK=setInterval(tick,250);
  if(W)$$('[data-gclock]').forEach(e=>{const t=clock(Date.now()-new Date(W.start));if(e.textContent!==t)e.textContent=t});
  const b=$('#gRest');if(REST){const left=REST.end-Date.now();if(left<=0){const late=left<-4000;REST=null;if(b){b.classList.add('done');$('#gRT').textContent='Dinlenme bitti';$('#gRF').style.transform='scaleX(0)';setTimeout(()=>{if(!REST)b.classList.remove('on','done')},2600)}if(!late){beep();buzz([180,90,180])}if(!b)toast('Dinlenme bitti, sıradaki set')}
    else if(b){$('#gRT').textContent=clock(left+999);$('#gRF').style.transform=`scaleX(${Math.min(1,left/REST.dur)})`}}}
function rest(sec){if(!sec){REST=null;const b=$('#gRest');if(b)b.classList.remove('on');return}REST={end:Date.now()+sec*1000,dur:sec*1000};const b=$('#gRest');if(b){b.classList.remove('done');b.classList.add('on')}tick()}

/* ---- antrenman ---- */
function plan(list){return list.map(([id,n,r])=>{const x=ex(id),l=lastOf(id),c=n||(l?Math.max(1,l.s.filter(work).length):3);return{e:id,rest:x.k==='w'?90:60,g:r||0,s:Array.from({length:c},()=>({t:'n'}))}})}
function start(title,list,rid){if(W){open();return}W={id:uid(),title:title||'Antrenman',start:new Date().toISOString(),rid:rid||null,ex:plan(list||[])};saveW();open();cx.refresh();if(!W.ex.length)setTimeout(()=>picker('add'),260)}
function open(){if(!W)return;layer('w',`<div class="gtop"><button class="gib" data-g="min" aria-label="Küçült">${ic('down')}</button><button class="gtt" data-g="name"><b>${esc(W.title)}</b></button><button class="btn gfin" data-g="fin">Bitir</button></div>
   <div class="gst"><div><span>Süre</span><b data-gclock>0:00</b></div><div><span>Hacim</span><b id="gVol">0 kg</b></div><div><span>Set</span><b id="gSets">0</b></div></div>
   <div class="gprog"><i id="gPr"></i></div>
   <div class="gscroll" id="gList"></div>
   <div class="grest" id="gRest" role="timer" aria-label="Dinlenme"><i id="gRF"></i><button data-g="r-" aria-label="15 saniye azalt">−15</button><span><b id="gRT"></b></span><button data-g="r+" aria-label="15 saniye ekle">+15</button><button data-g="rx">Geç</button></div>`,'gwk');
  drawList();stats();if(REST)$('#gRest').classList.add('on');tick();awake(true)}
const EMPTY=()=>`<div class="gempty"><canvas class="gcv big" data-list="chest-press,lat-pulldown,leg-press"></canvas><b>İlk hareketinizi ekleyin</b><p>Makineyi ya da hareketi seçin, sonra her sette kaç kilo ve kaç tekrar yaptığınızı yazın.</p></div>`;
function drawList(){const L=$('#gList');if(!L)return;L.innerHTML=(W.ex.length?W.ex.map(card).join(''):EMPTY())+`<button class="btn gadd" data-g="add">${ic('plus',20)} Hareket ekle</button><button class="link gcan" data-g="cancel">Antrenmanı iptal et</button>`;anims(L)}
function drawCard(i){const o=$(`#gList [data-x="${i}"]`);if(!o)return drawList();const t=document.createElement('div');t.innerHTML=card(W.ex[i],i);const n=t.firstElementChild;n.style.animation='none';o.replaceWith(n);anims(n)}
function card(e,i){const x=ex(e.e),done=e.s.length&&e.s.every(s=>s.d),h=done?'':hint(x,i);
  return`<article class="gx${done?' fin':''}" data-x="${i}"><div class="gxh"><button class="gth" data-g="det" aria-label="${esc(x.n)} nasıl yapılır">${cv(x,'',i*430)}</button><button class="gxn" data-g="det"><b>${esc(x.n)}</b><small>${EN[x.eq]||''}${e.rest?`, ${e.rest} sn dinlenme`:', dinlenme sayacı kapalı'}</small></button><button class="gib" data-g="menu" aria-label="${esc(x.n)} seçenekleri">${ic('dots')}</button></div>
   ${h?`<p class="ghint">${esc(h)}</p>`:''}
   <div class="gt ${x.k}" role="table" aria-label="Setler"><div class="gr gh" role="row"><span>Set</span><span>Önceki</span>${x.k==='w'?'<span>Kg</span>':''}<span>${x.k==='t'?'Saniye':'Tekrar'}</span><span></span></div>${e.s.map((s,j)=>row(x,e,s,j)).join('')}</div>
   <button class="gset" data-g="set">${ic('plus',18)} Set ekle</button></article>`}
function ph(x,e,j){const l=lastOf(x.id),b=e.s.slice(0,j).filter(s=>s.d&&s.t!=='w').pop(),p=l&&l.s[j];const o={};
  const s=p||b||(l&&l.s[l.s.length-1])||{};o.k=s.k;o.r=e.g&&x.k!=='t'&&!p?e.g:s.r||(x.k!=='t'?e.g||undefined:undefined);o.s=s.s||(x.k==='t'?e.g||30:undefined);if(b&&!p)o.k=b.k;return{o,p}}
function row(x,e,s,j){const {o,p}=ph(x,e,j),nn=e.s.slice(0,j+1).filter(q=>q.t==='n').length,lab=s.t==='n'?nn:TY[s.t][0],v=(a,b)=>a!=null?fk(a):'';
  const inp=(f,lb,mode)=>`<span class="gc"><input data-f="${f}" type="text" inputmode="${mode}" enterkeyhint="done" autocomplete="off" maxlength="6" value="${v(s[f])}" placeholder="${o[f]!=null?fk(o[f]):'–'}" aria-label="${nn}. set ${lb}"></span>`;
  return`<div class="gr${s.d?' ok':''}" role="row" data-j="${j}"><button class="gty t-${s.t}" data-g="type" aria-label="Set ${lab}: ${TY[s.t][1]}, değiştir">${lab}</button><button class="gpv" data-g="fill" ${p?'':'disabled'}>${p?(x.k==='w'?`${fk(p.k)} × ${p.r}`:show(x,p)):'–'}</button>${x.k==='w'?inp('k','kilo','decimal'):''}${x.k==='t'?inp('s','saniye','numeric'):inp('r','tekrar','numeric')}<button class="gck" data-g="ck" aria-pressed="${!!s.d}" aria-label="${s.d?'Tamamlandı, geri al':'Seti tamamla'}">${ic('ok',20)}</button>${s.d&&s.pr?`<em class="gpr">Rekor: ${esc(s.pr.toLocaleLowerCase('tr-TR'))}</em>`:''}</div>`}
function stats(){if(!W||!$('#gVol'))return;const d=W.ex.map(e=>({e:e.e,s:e.s.filter(s=>s.d)})),n=d.reduce((a,e)=>a+e.s.length,0),t=W.ex.reduce((a,e)=>a+e.s.length,0);$('#gVol').textContent=fmt(vol(d))+' kg';$('#gSets').textContent=n+(t?' / '+t:'');$('#gPr').style.transform=`scaleX(${t?n/t:0})`}
function read(i,j){const r=$(`#gList [data-x="${i}"] [data-j="${j}"]`),s=W.ex[i].s[j];if(!r)return;$$('input',r).forEach(n=>{const v=num(n.value),f=n.dataset.f;s[f]=v==null?undefined:f==='k'?Math.min(999,Math.max(0,Math.round(v*100)/100)):Math.min(f==='s'?7200:999,Math.max(0,Math.round(v)))})}
function check(i,j,btn){const e=W.ex[i],s=e.s[j],x=ex(e.e);if(!AC)try{AC=new(window.AudioContext||window.webkitAudioContext)()}catch(_){}if(AC&&AC.state==='suspended')AC.resume();
  if(s.d){s.d=false;s.pr='';saveW();drawCard(i);stats();return}
  read(i,j);const {o}=ph(x,e,j),need=x.k==='w'?['k','r']:x.k==='t'?['s']:['r'];
  for(const f of need){if(s[f]==null&&o[f]!=null)s[f]=o[f];if(s[f]==null||(f!=='k'&&!s[f])){const n=$(`#gList [data-x="${i}"] [data-j="${j}"] input[data-f="${f}"]`);n.closest('.gc').classList.remove('no');void n.offsetWidth;n.closest('.gc').classList.add('no');n.focus();toast(f==='k'?'Kaç kilo kaldırdığınızı yazın':f==='s'?'Kaç saniye durduğunuzu yazın':'Kaç tekrar yaptığınızı yazın');return}}
  s.pr=prOf(e.e,s,W.ex.filter(q=>q.e===e.e).flatMap(q=>q.s).filter(q=>q!==s&&q.d));s.d=true;s.at=Date.now();document.activeElement&&document.activeElement.blur&&document.activeElement.blur();saveW();drawCard(i);stats();buzz(18);
  const r=$(`#gList [data-x="${i}"] [data-j="${j}"]`);if(r){r.classList.add('now');const b=$('.gck',r).getBoundingClientRect();if(s.pr){burst(b.left+b.width/2,b.top,46);buzz([30,60,30])}}
  if(W.ex.some(q=>q.s.some(z=>!z.d)))rest(e.rest);else rest(0)}

root.addEventListener('input',ev=>{const n=ev.target;if(n.dataset&&n.dataset.f){const c=n.closest('[data-x]'),r=n.closest('[data-j]');const v=n.value.replace(/[^\d.,]/g,'');if(v!==n.value)n.value=v;read(+c.dataset.x,+r.dataset.j);const s=W.ex[+c.dataset.x].s[+r.dataset.j];if(s.d)s.pr='';saveW();stats()}});
root.addEventListener('focusin',ev=>{if(ev.target.dataset&&ev.target.dataset.f)setTimeout(()=>{try{ev.target.select()}catch(e){}},0)});
root.addEventListener('keydown',ev=>{if(ev.key==='Enter'&&ev.target.dataset&&ev.target.dataset.f){const r=ev.target.closest('[data-j]'),L=$$('input',r),i=L.indexOf(ev.target);if(L[i+1])L[i+1].focus();else ev.target.blur()}
  if(ev.key==='Escape'&&!$('.sheet.on')){const l=root.lastElementChild;if(l&&l.id)l.id==='gl-w'?minimize():drop(l.id.slice(3))}});
root.addEventListener('click',ev=>{const b=ev.target.closest('[data-g]');if(!b)return;const a=b.dataset.g,c=b.closest('[data-x]'),r=b.closest('[data-j]'),i=c?+c.dataset.x:-1,j=r?+r.dataset.j:-1;
  if(ACT[a])ACT[a](i,j,b)});
function minimize(){drop('w');awake(false);cx.refresh()}
const ACT={min:minimize,name(){openG('Antrenmanın adı',`<div class="f"><input type="text" id="gN" maxlength="60" value="${esc(W.title)}" aria-label="Antrenmanın adı"></div><button class="btn" id="gNs">Kaydet</button>`);$('#gNs').onclick=()=>{W.title=$('#gN').value.trim()||'Antrenman';saveW();closeG();$('.gtt b').textContent=W.title}},
  add(){picker('add')},det(i){detail(W.ex[i].e)},ck:check,
  set(i){const e=W.ex[i];e.s.push({t:'n'});saveW();drawCard(i);stats();const n=$(`#gList [data-x="${i}"] .gr:last-child`);n&&n.classList.add('new')},
  fill(i,j){const e=W.ex[i],x=ex(e.e),{p}=ph(x,e,j);if(!p||e.s[j].d)return;['k','r','s'].forEach(f=>{if(p[f]!=null)e.s[j][f]=p[f]});saveW();drawCard(i)},
  type(i,j){const e=W.ex[i];openG('Set türü',`<div class="gopt">${Object.entries(TY).map(([k,t])=>`<button data-t="${k}" aria-pressed="${e.s[j].t===k}"><i class="gty t-${k}">${t[0]||j+1}</i><span><b>${t[1]}</b><small>${t[2]||'Sayılan çalışma seti'}</small></span></button>`).join('')}<button data-del class="dgb"><i class="gty">${ic('x',16)}</i><span><b>Bu seti sil</b></span></button></div>`);
    $$('#gBody [data-t]').forEach(b=>b.onclick=()=>{e.s[j].t=b.dataset.t;e.s[j].pr='';saveW();closeG();drawCard(i);stats()});$('#gBody [data-del]').onclick=()=>{e.s.splice(j,1);if(!e.s.length)W.ex.splice(i,1);saveW();closeG();drawList();stats()}},
  menu(i){const e=W.ex[i],x=ex(e.e);openG(x.n,`<p class="k" style="margin:0 0 8px">Setler arası dinlenme</p><div class="gchips">${[0,30,60,90,120,180].map(s=>`<button class="cat" data-r="${s}" aria-pressed="${e.rest===s}">${s?s<120?s+' sn':s/60+' dk':'Kapalı'}</button>`).join('')}</div><div class="gopt"><button data-m="det"><span><b>Nasıl yapılır, gelişim</b></span></button>${i?'<button data-m="up"><span><b>Yukarı taşı</b></span></button>':''}${i<W.ex.length-1?'<button data-m="dn"><span><b>Aşağı taşı</b></span></button>':''}<button data-m="rm" class="dgb"><span><b>Antrenmandan çıkar</b></span></button></div>`);
    $$('#gBody [data-r]').forEach(b=>b.onclick=()=>{e.rest=+b.dataset.r;saveW();closeG();drawCard(i)});
    $$('#gBody [data-m]').forEach(b=>b.onclick=()=>{const m=b.dataset.m;closeG();if(m==='det')return detail(e.e);if(m==='rm'){if(e.s.some(s=>s.d)&&!confirm('Bu harekete girdiğiniz setler silinecek. Çıkarılsın mı?'))return;W.ex.splice(i,1)}else{const k=m==='up'?i-1:i+1;W.ex.splice(k,0,W.ex.splice(i,1)[0])}saveW();drawList();stats()})},
  'r-'(){if(REST){REST.end-=15000;tick()}},'r+'(){if(REST){REST.end+=15000;REST.dur=Math.max(REST.dur,REST.end-Date.now());tick()}},rx(){rest(0)},
  cancel(){if(W.ex.some(e=>e.s.some(s=>s.d))&&!confirm('Antrenman iptal edilsin mi? Girdiğiniz setler silinir.'))return;W=null;REST=null;saveW();minimize()},
  fin:finish,back(i,j,b){drop(b.closest('.gl').id.slice(3))}};

/* ---- bitirme ve özet ---- */
function finish(){const d=W.ex.map(e=>({e:e.e,s:e.s.filter(s=>s.d)})).filter(e=>e.s.length),n=d.reduce((a,e)=>a+e.s.length,0),open_=W.ex.reduce((a,e)=>a+e.s.filter(s=>!s.d).length,0);
  if(!n){toast('Önce en az bir seti ✓ ile tamamlayın');return}
  const st=+new Date(W.start),last=Math.max(...W.ex.flatMap(e=>e.s.map(s=>s.at||0))),end=Date.now()-last>20*60e3?last+2*60e3:Date.now();let m=Math.max(1,Math.min(720,Math.round((end-st)/60e3)));
  openG('Antrenmanı bitir',`<div class="f"><label class="l" for="gN">Adı</label><input type="text" id="gN" maxlength="60" value="${esc(W.title)}"></div><div class="gdur"><span>Süre</span><button id="gm-" aria-label="5 dakika azalt">−</button><b id="gm"></b><button id="gm+" aria-label="5 dakika ekle">+</button></div>${open_?`<p class="ghint">İşaretlemediğiniz ${open_} set kaydedilmeyecek.</p>`:''}<button class="btn" id="gOk">Antrenmanı kaydet</button>`);
  const dr=()=>$('#gm').textContent=m+' dk';dr();document.getElementById('gm-').onclick=()=>{m=Math.max(1,m-5);dr()};document.getElementById('gm+').onclick=()=>{m=Math.min(720,m+5);dr()};
  $('#gOk').onclick=()=>{const kc=Math.round(3.5*cx.kg()*m/60),prs=[];
    d.forEach(e=>e.s.forEach(s=>{if(s.pr)prs.push([e.e,s.pr,show(ex(e.e),s)])}));
    const w={id:W.id,title:$('#gN').value.trim().slice(0,60)||'Antrenman',start:W.start,end:new Date(st+m*60e3).toISOString(),min:m,kc,vol:vol(d),sets:n,ex:d.map(e=>({e:e.e,s:e.s.map(s=>{const o={t:s.t};['k','r','s','pr'].forEach(f=>{if(s[f])o[f]=s[f]});if(ex(e.e).k==='w')o.k=s.k||0;return o})}))};
    H.unshift(w);saveH();if(cx.cloud()){const k=q();k.up.push(w.id);setQ(k)}
    cx.addAct(new Date(w.start),{n:w.title,m,kc,cat:'g',gid:w.id});cx.log('antrenman',`${w.title} · ${m} dk · ${n} set · ${fmt(w.vol)} kg`);
    const rid=W.rid;W=null;REST=null;saveW();closeG();awake(false);summary(w,prs,rid);const l=$('#gl-w');if(l)l.remove();cx.refresh();sync()}}
function muscles(ws){const c={};ws.forEach(w=>w.ex.forEach(e=>{const g=ex(e.e).g;c[g]=(c[g]||0)+e.s.filter(work).length}));return G.map(([k,n])=>[n,c[k]||0]).filter(x=>x[1]).sort((a,b)=>b[1]-a[1])}
const bars=L=>{const m=Math.max(1,...L.map(x=>x[1]));return`<div class="gbars">${L.map(([n,v],i)=>`<div><span>${n}</span><i><u style="width:${v/m*100}%;animation-delay:${i*60}ms"></u></i><b>${v} set</b></div>`).join('')}</div>`};
function summary(w,prs,rid){const best={};prs.forEach(p=>best[p[0]]=p);const pl=Object.values(best),ids=w.ex.map(e=>e.e).join(',');
  const l=layer('s',`<div class="gscroll gsum"><div class="gstage"><canvas class="gcv big" data-list="${ids}"></canvas><span class="gcap"></span></div><h2>Antrenman tamam</h2><p class="k">${esc(w.title)}</p>
   <div class="gbig"><div><b data-to="${w.min}">0</b><span>dakika</span></div><div><b data-to="${Math.round(w.vol)}">0</b><span>kg toplam</span></div><div><b data-to="${w.sets}">0</b><span>set</span></div><div><b data-to="${w.kc}">0</b><span>kcal, yaklaşık</span></div></div>
   ${pl.length?`<div class="card gprs"><h3>${pl.length===1?'Yeni rekor':pl.length+' yeni rekor'}</h3>${pl.map(p=>`<div class="li"><span>${esc(ex(p[0]).n)}<small>${esc(p[1])}</small></span><em>${p[2]}</em></div>`).join('')}</div>`:''}
   <div class="card"><h3>Çalışan kaslar</h3>${bars(muscles([w]))}</div>
   ${rid?'':'<button class="btn sec" data-g="keep">Bunu programım olarak kaydet</button>'}<button class="btn" data-g="back">Tamam</button></div>`,'gsl');
  ACT.keep=(i,j,b)=>{ROUT.unshift({id:'r-'+Date.now().toString(36),n:w.title,ex:w.ex.map(e=>[e.e,e.s.length,(e.s[0].r||e.s[0].s||0)])});ROUT=ROUT.slice(0,30);prefDirty();b.disabled=true;b.textContent='Programlarınıza eklendi';cx.refresh()};
  const t0=performance.now(),still=matchMedia('(prefers-reduced-motion:reduce)').matches;(function f(t){const p=still?1:Math.min(1,(t-t0)/1100),e=1-Math.pow(1-p,4);$$('[data-to]',l).forEach(b=>b.textContent=fmt(Math.round(b.dataset.to*e)));if(p<1)requestAnimationFrame(f)})(t0);
  setTimeout(()=>burst(innerWidth/2,innerHeight*.34,pl.length?120:70),260)}

/* ---- hareket seçici ---- */
let PS=null;
function picker(mode){PS={mode,q:'',g:'',e:'',sel:[]};layer('p',`<div class="gtop"><button class="gib" data-g="back" aria-label="Geri">${ic('back')}</button><b class="gtt">${mode==='add'?'Hareket ekle':'Hareketler'}</b><button class="link" data-g="own">Kendi hareketim</button></div>
   <div class="gfil"><label class="gq">${ic('find',18)}<input id="gQ" type="search" placeholder="Makine ya da hareket ara" autocomplete="off" aria-label="Hareket ara"></label>
   <div class="gchips" data-k="g">${[['','Tümü'],...G].map(([k,n])=>`<button class="cat" data-v="${k}" aria-pressed="${!k}">${n}</button>`).join('')}</div>
   <div class="gchips" data-k="e">${[['','Her ekipman'],...E].map(([k,n])=>`<button class="cat" data-v="${k}" aria-pressed="${!k}">${n}</button>`).join('')}</div></div>
   <div class="gscroll" id="gPL"></div><div class="gcta" id="gCta"><button class="btn" data-g="addsel"></button></div>`,'gpk');
  $('#gQ').oninput=e=>{PS.q=e.target.value;plist()};$$('#gl-p .gchips button').forEach(b=>b.onclick=()=>{PS[b.parentElement.dataset.k]=b.dataset.v;$$('button',b.parentElement).forEach(z=>z.setAttribute('aria-pressed',z===b));plist()});plist()}
function plist(){const L=$('#gPL');if(!L)return;const w=low(PS.q).split(/\s+/).filter(Boolean),all=CUST.concat(X).filter(x=>(!PS.g||x.g===PS.g)&&(!PS.e||x.eq===PS.e)&&w.every(t=>low(`${x.n} ${x.al} ${GN[x.g]} ${EN[x.eq]}`).includes(t)));
  L.innerHTML=(all.length?G.map(([k,n])=>{const l=all.filter(x=>x.g===k);return l.length?`<h3 class="gsec">${n}</h3>`+l.map((x,i)=>{const p=lastOf(x.id),b=p&&p.s.filter(work).sort((a,c)=>(c.k||c.r||c.s||0)-(a.k||a.r||a.s||0))[0];return`<div class="gpi" data-e="${x.id}"><button class="gth" data-g="pdet" aria-label="${esc(x.n)} nasıl yapılır">${cv(x,'',i*370)}</button><button class="gxn" data-g="psel" ${PS.mode==='add'?`aria-pressed="${PS.sel.includes(x.id)}"`:''}><b>${esc(x.n)}</b><small>${x.m.map(m=>M[m]).join(', ')}</small>${b?`<small class="glast">Son: ${show(x,b)}</small>`:''}</button>${PS.mode==='add'?`<i class="gsel" aria-hidden="true">${ic('ok',18)}</i>`:''}</div>`}).join(''):''}).join(''):`<div class="gempty"><b>Sonuç yok</b><p>Salonunuzdaki makine listede yoksa kendi hareketiniz olarak ekleyebilirsiniz.</p><button class="btn sec" data-g="own">Kendi hareketimi ekle</button></div>`);anims(L);cta()}
function cta(){const c=$('#gCta'),n=PS.sel.length;c.classList.toggle('on',PS.mode==='add'&&n>0);$('button',c).textContent=n>1?n+' hareketi ekle':'Hareketi ekle'}
Object.assign(ACT,{pdet(i,j,b){detail(b.closest('[data-e]').dataset.e)},psel(i,j,b){const r=b.closest('[data-e]'),id=r.dataset.e;if(PS.mode!=='add')return detail(id);const k=PS.sel.indexOf(id);k<0?PS.sel.push(id):PS.sel.splice(k,1);b.setAttribute('aria-pressed',k<0);buzz(8);cta()},
  addsel(){if(!W)return;const n=W.ex.length;W.ex.push(...plan(PS.sel.map(id=>[id])));saveW();drop('p');drawList();stats();setTimeout(()=>{const c=$(`#gList [data-x="${n}"]`);c&&c.scrollIntoView({behavior:'smooth',block:'start'})},260)},
  own(){openG('Kendi hareketim',`<div class="f"><label class="l" for="gN">Makinenin ya da hareketin adı</label><input type="text" id="gN" maxlength="40" placeholder="Örneğin: salondaki kalça makinesi"></div><div class="f"><label class="l" for="gG">Kas grubu</label><select id="gG">${G.map(([k,n])=>`<option value="${k}" ${PS&&PS.g===k?'selected':''}>${n}</option>`).join('')}</select></div><div class="f"><label class="l" for="gE">Ekipman</label><select id="gE">${E.map(([k,n])=>`<option value="${k}">${n}</option>`).join('')}</select></div><div class="f"><label class="l" for="gK">Ne kaydedeceksiniz?</label><select id="gK"><option value="w">Kilo ve tekrar</option><option value="b">Yalnızca tekrar</option><option value="t">Süre (saniye)</option></select></div><button class="btn" id="gOk">Hareketi ekle</button>`);
    $('#gOk').onclick=()=>{const n=$('#gN').value.trim();if(!n){$('#gN').focus();return toast('Harekete bir ad verin')}const c=mkCust({id:'c-'+Date.now().toString(36),n,g:$('#gG').value,eq:$('#gE').value,k:$('#gK').value});CUST.unshift(c);CUST=CUST.slice(0,60);prefDirty();closeG();if(PS.mode==='add')PS.sel.push(c.id);PS.q='';PS.g='';PS.e='';$('#gQ').value='';$$('#gl-p .gchips button').forEach(b=>b.setAttribute('aria-pressed',!b.dataset.v));plist();toast('Hareketiniz eklendi')}}});

/* ---- hareket detayı ---- */
function chart(x){const pts=H.map(w=>{const e=w.ex.find(e=>e.e===x.id);if(!e)return;const v=Math.max(...e.s.filter(work).map(s=>x.k==='w'?s.k||0:x.k==='t'?s.s||0:s.r||0),-1);return v<0?null:[w.start,v]}).filter(Boolean).slice(0,12).reverse();
  if(pts.length<2)return`<p class="k">${pts.length?'Bir antrenman daha yapınca gelişim çizginiz burada görünür.':'Bu hareketi ilk kez yaptığınızda kayıtlarınız burada birikir.'}</p>`;
  const u=x.k==='w'?'kg':x.k==='t'?'sn':'tekrar',vs=pts.map(p=>p[1]),lo=Math.min(...vs),hi=Math.max(...vs),r=(hi-lo)||Math.max(1,hi*.1),X0=14,X1=286,xx=i=>X0+(X1-X0)*i/(pts.length-1),yy=v=>92-(v-lo+(hi===lo?r/2:0))/r*58,dd=t=>new Date(t).toLocaleDateString('tr-TR',{day:'numeric',month:'short'}),n=pts.length-1;
  return`<svg class="gch" viewBox="0 0 300 122" role="img" aria-label="Son ${pts.length} antrenmanda en iyi set: ${fk(vs[0])} ${u} değerinden ${fk(vs[n])} ${u} değerine"><line x1="8" x2="292" y1="100" y2="100"/><path pathLength="1" d="M${pts.map((p,i)=>xx(i).toFixed(1)+' '+yy(p[1]).toFixed(1)).join('L')}"/>${pts.map((p,i)=>`<circle cx="${xx(i)}" cy="${yy(p[1])}" r="${i===n?5:3}"/>`).join('')}<text x="${X0}" y="${yy(vs[0])-10}">${fk(vs[0])}</text><text class="b" x="${X1}" y="${yy(vs[n])-11}" text-anchor="end">${fk(vs[n])} ${u}</text><text x="${X0}" y="117">${dd(pts[0][0])}</text><text x="${X1}" y="117" text-anchor="end">${dd(pts[n][0])}</text></svg>`}
function detail(id){const x=ex(id),b=bestOf(id),rec=x.k==='w'?[['En ağır',b.k?fk(b.k)+' kg':''],['Tahmini tek tekrar',b.e?fk(Math.round(b.e*2)/2)+' kg':'']]:x.k==='t'?[['En uzun',b.s?b.s+' sn':'']]:[['En çok tekrar',b.r||'']];
  const past=H.map(w=>[w,w.ex.find(e=>e.e===id)]).filter(p=>p[1]).slice(0,5);
  layer('d',`<div class="gtop"><button class="gib" data-g="back" aria-label="Geri">${ic('back')}</button><b class="gtt">${esc(x.n)}</b><span class="gib"></span></div><div class="gscroll gdet">
   <div class="gstage">${cv(x,'big')}</div><p class="gmus">${x.m.map((m,i)=>`<span${i?'':' class="a"'}>${M[m]}</span>`).join('')}<span class="e">${EN[x.eq]}</span></p>
   ${x.how.length?`<ol class="ghow">${x.how.map(h=>`<li>${h}</li>`).join('')}</ol><p class="ghint">${x.tip}${x.eq==='dumbbell'?' Kiloyu tek dumbbell için yazın.':''}</p>`:'<p class="k">Kendi eklediğiniz hareket. Animasyon aynı kas grubundan bir örnektir.</p>'}
   <div class="card"><h3>Gelişim</h3>${rec.some(r=>r[1])?`<div class="grec">${rec.filter(r=>r[1]).map(r=>`<div><span>${r[0]}</span><b>${r[1]}</b></div>`).join('')}</div>`:''}${chart(x)}</div>
   ${past.length?`<div class="card"><h3>Son antrenmanlar</h3>${past.map(([w,e])=>`<div class="li"><span>${new Date(w.start).toLocaleDateString('tr-TR',{day:'numeric',month:'long'})}<small>${e.s.map(s=>show(x,s)).join(', ')}</small></span></div>`).join('')}</div>`:''}
   ${x.own?'<button class="btn sec dgb" data-g="delown" data-e="'+x.id+'">Bu hareketi sil</button>':''}<p class="k gsafe">Keskin ağrı, baş dönmesi ya da göğüs ağrısı olursa durun. Emin olmadığınız makinede salon görevlisinden yardım isteyin.</p></div>`)}
ACT.delown=(i,j,b)=>{if(W&&W.ex.some(e=>e.e===b.dataset.e))return toast('Bu hareket şu anki antrenmanınızda');if(H.some(w=>w.ex.some(e=>e.e===b.dataset.e)))return toast('Geçmiş antrenmanlarınızda kullanıldığı için silinemez');if(!confirm('Bu hareket silinsin mi?'))return;CUST=CUST.filter(c=>c.id!==b.dataset.e);ROUT.forEach(r=>r.ex=r.ex.filter(e=>e[0]!==b.dataset.e));ROUT=ROUT.filter(r=>r.ex.length);prefDirty();drop('d');plist();cx.refresh()};

/* ---- program ve geçmiş ---- */
function prog(id){const r=ROUT.find(x=>x.id===id)||P.find(x=>x.id===id);if(!r)return;const own=ROUT.includes(r);
  layer('g',`<div class="gtop"><button class="gib" data-g="back" aria-label="Geri">${ic('back')}</button><b class="gtt">${esc(r.n)}</b><span class="gib"></span></div><div class="gscroll">${cx.stop()?'<p class="ghint">Ankette belirttiğiniz bilgilere göre ağırlık antrenmanına başlamadan önce doktorunuza danışın.</p>':''}
   ${r.ex.map(([e,n,k],i)=>{const x=ex(e);return`<div class="gpi" data-e="${e}"><button class="gth" data-g="pdet" aria-label="${esc(x.n)} nasıl yapılır">${cv(x,'',i*430)}</button><button class="gxn" data-g="pdet"><b>${esc(x.n)}</b><small>${n} set${k?` × ${k} ${x.k==='t'?'saniye':'tekrar'}`:''}</small></button></div>`}).join('')}
   ${own?'<button class="link gcan" data-g="delr">Bu programı sil</button>':''}</div><div class="gcta on"><button class="btn" data-g="go">${W?'Süren antrenmana dön':'Antrenmanı başlat'}</button></div>`);
  ACT.go=()=>{const l=$('#gl-g');start(r.n,r.ex,r.id);l&&setTimeout(()=>l.remove(),300)};ACT.delr=()=>{if(!confirm('Program silinsin mi? Geçmiş antrenmanlarınız kalır.'))return;ROUT=ROUT.filter(z=>z!==r);prefDirty();drop('g');cx.refresh()}}
function past(id){const w=H.find(x=>x.id===id);if(!w)return;
  layer('h',`<div class="gtop"><button class="gib" data-g="back" aria-label="Geri">${ic('back')}</button><b class="gtt">${esc(w.title)}</b><span class="gib"></span></div><div class="gscroll"><p class="k" style="margin:0 0 12px">${new Date(w.start).toLocaleDateString('tr-TR',{weekday:'long',day:'numeric',month:'long'})}, ${w.min} dakika, ${fmt(w.vol)} kg, ${w.sets} set</p>
   ${w.ex.map((e,i)=>{const x=ex(e.e);let n=0;return`<article class="gx"><div class="gxh" data-e="${e.e}"><button class="gth" data-g="pdet" aria-label="${esc(x.n)} nasıl yapılır">${cv(x,'',i*430)}</button><button class="gxn" data-g="pdet"><b>${esc(x.n)}</b></button></div>${e.s.map(s=>`<div class="gl1"><i class="gty t-${s.t}">${s.t==='n'?++n:TY[s.t][0]}</i><span>${show(x,s)}</span>${s.pr?'<em>Rekor</em>':''}</div>`).join('')}</article>`}).join('')}
   <button class="link gcan" data-g="delw">Bu antrenmanı sil</button></div><div class="gcta on"><button class="btn" data-g="again">${W?'Süren antrenmana dön':'Aynısını tekrar yap'}</button></div>`);
  ACT.again=()=>{const l=$('#gl-h');start(w.title,w.ex.map(e=>[e.e,e.s.length]),'x');l&&setTimeout(()=>l.remove(),300)};
  ACT.delw=()=>{if(!confirm('Bu antrenman silinsin mi?'))return;H=H.filter(z=>z!==w);saveH();if(cx.cloud()){const k=q();k.up=k.up.filter(z=>z!==id);k.del.push(id);setQ(k);sync()}cx.delAct(new Date(w.start),id);drop('h');cx.refresh();toast('Antrenman silindi')}}

/* ---- egzersiz sekmesindeki bölüm ---- */
function section(fold){const wk=H.filter(w=>Date.now()-new Date(w.start)<7*864e5),n=W?W.ex.reduce((a,e)=>a+e.s.filter(s=>s.d).length,0):0,t=W?W.ex.reduce((a,e)=>a+e.s.length,0):0;
  const ids=W&&W.ex.length?W.ex.map(e=>e.e):['bench-press','lat-pulldown','leg-press','lateral','cable-row','squat'];
  const wd=d=>new Date(d).toLocaleDateString('tr-TR',{day:'numeric',month:'short',weekday:'short'});
  return`<section class="ghero span${W?' on':''}" aria-label="Ağırlık antrenmanı"><div class="gstage"><canvas class="gcv big" data-list="${ids.join(',')}" aria-hidden="true"></canvas><span class="gcap" aria-hidden="true"></span></div>
   ${W?`<div class="ghb"><h3>${esc(W.title)}</h3><p><span data-gclock></span> sürüyor, ${n} / ${t} set tamam</p><button class="btn" data-gym="open">Antrenmana dön</button></div>`
   :`<div class="ghb"><h3>Ağırlık antrenmanı</h3><p>Makinenizi seçin, her set kilonuzu ve tekrarınızı yazın. Gelecek sefer karşınıza gelsin.</p><div class="gact"><button class="btn" data-gym="new">Antrenmana başla</button><button class="btn sec" data-gym="lib">Hareketler</button></div></div>`}</section>
  ${W?'':`<div class="gps span"><h3>Programlar</h3><div class="gpr-l">${ROUT.concat(P).map((r,i)=>`<button data-gym="prog" data-id="${r.id}"><canvas class="gcv" data-list="${r.ex.map(e=>e[0]).join(',')}" data-off="${i*500}" aria-hidden="true"></canvas><b>${esc(r.n)}</b><small>${r.d?r.d:r.ex.length+' hareket, sizin programınız'}</small></button>`).join('')}</div></div>`}
  ${H.length?`<details class="card fold span" data-f="gym"${fold('gym')}><summary><span><b>Antrenman geçmişi</b><small>${wk.length?`Son 7 günde ${wk.length} antrenman, ${fmt(wk.reduce((a,w)=>a+w.vol,0))} kg`:'Bu hafta henüz antrenman yok'}</small></span></summary>${wk.length?`<p class="k" style="margin:4px 0 8px">Son 7 günde kas gruplarına düşen set</p>${bars(muscles(wk))}`:''}
   ${H.slice(0,8).map(w=>`<button class="gpast" data-gym="past" data-id="${w.id}"><span><b>${esc(w.title)}</b><small>${wd(w.start)}, ${w.min} dk, ${w.sets} set</small></span><em>${fmt(w.vol)} kg</em></button>`).join('')}${OFF&&cx.cloud()?'<p class="k" style="margin:10px 0 0">Antrenmanlarınız şimdilik yalnızca bu telefonda saklanıyor.</p>':''}</details>`:''}`}
function bind(box){anims(box);tick();$$('[data-gym]',box).forEach(b=>b.onclick=()=>{const a=b.dataset.gym;if(a==='open')open();else if(a==='new'){if(cx.stop()&&!store.get(sk('ok'),false)){openG('Başlamadan önce','<p style="margin:0 0 14px">Ankette belirttiğiniz bilgilere göre ağırlık antrenmanına başlamadan önce doktorunuza danışmanız gerekir.</p><button class="btn" id="gOk">Danıştım, başla</button>');$('#gOk').onclick=()=>{store.set(sk('ok'),true);closeG();start()}}else start()}else if(a==='lib')picker('see');else if(a==='prog')prog(b.dataset.id);else past(b.dataset.id)})}

return{section,bind,
  load(){closeAll();KEY=cx.key();REST=null;OFF=false;W=store.get(sk('w'),null);H=store.get(sk('h'),[]);ROUT=store.get(sk('r'),[]);CUST=store.get(sk('c'),[]).map(mkCust);if(cx.cloud())sync()},
  stop(){closeAll();awake(false);W=null;REST=null;H=[];ROUT=[];CUST=[];KEY=''},
  wipe(){['w','h','r','c','q','ok'].forEach(s=>{try{localStorage.removeItem(sk(s))}catch(e){}})}}};
