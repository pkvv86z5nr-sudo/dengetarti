/* DengeTartı — yönetim (admin) paneli */
{
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const store={get(k,d){try{const v=localStorage.getItem(k);return v?JSON.parse(v):d}catch(e){return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
const fmt=(x,d=0)=>Number(x).toLocaleString('tr-TR',{minimumFractionDigits:d,maximumFractionDigits:d});
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const iso=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
const TODAY=iso(new Date());
const dayAgo=n=>{const d=new Date();d.setDate(d.getDate()-n);return iso(d)};

/* tema */
const SUN='<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>';
const MOON='<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z"/></svg>';
function setTheme(t){document.documentElement.setAttribute('data-theme',t);$('#theme').innerHTML=t==='dark'?SUN:MOON;store.set('dt-theme',t)}
setTheme(store.get('dt-theme','light'));$('#theme').onclick=()=>setTheme(document.documentElement.getAttribute('data-theme')==='dark'?'light':'dark');

/* hesaplar (uygulamayla aynı) */
function findrisc(d){let p=0;const y=d.yas;p+=y<45?0:y<55?2:y<65?3:4;p+=d.vki<25?0:d.vki<=30?1:3;
  if(d.bel!=null){const e=d.cins==='e';p+=e?(d.bel<94?0:d.bel<=102?3:4):(d.bel<80?0:d.bel<=88?3:4)}
  p+=d.hareket==='1'?0:2;p+=d.sebze==='1'?0:1;p+=d.tansiyon==='1'?2:0;p+=d.seker==='1'?5:0;p+=+d.aDiyabet||0;return p}
const riskLvl=p=>p<7?['Düşük','b-ok']:p<12?['Hafif yüksek','b-ok']:p<15?['Orta','b-warn']:p<=20?['Yüksek','b-bad']:['Çok yüksek','b-bad'];
const vkiCat=v=>v<18.5?['Zayıf','b-warn']:v<25?['Normal','b-ok']:v<30?['Fazla kilolu','b-warn']:['Obez','b-bad'];
function compute(P){if(!P||!P.boy||!P.kilo)return null;const d={...P,aile:P.aile||[],uyg:P.uyg||[],ter:P.ter||[]};const m=d.boy/100;d.vki=d.kilo/(m*m);d.whtr=d.bel?d.bel/d.boy:null;d.fr=findrisc(d);
  d.tdee=(10*d.kilo+6.25*d.boy-5*d.yas+(d.cins==='e'?5:-161))*(d.akt||1.2);planOf(d);d.stop=d.yas<18||d.uyg.length>0||d.vki<18.5;return d}
function planOf(d){const m2=(d.boy/100)**2,floor=d.cins==='e'?1500:1200;
  let hk=d.hkilo||(d.vki>=25?Math.round(24.9*m2):d.kilo);const minK=Math.ceil(18.5*m2*10)/10;d.hedefUyari='';
  if(hk<minK){hk=minK;d.hedefUyari='Hedef kilonuz sağlıklı aralığın altındaydı; '+String(minK).replace('.',',')+' kg olarak ayarlandı.'}
  d.hk=hk;const diff=hk-d.kilo;d.yon=diff<-0.5?'ver':diff>0.5?'al':'koru';d.hiz=+d.hiz||0.5;
  if(d.hedefTarih&&d.yon!=='koru'){const wl=Math.max(1,(new Date(d.hedefTarih+'T12:00:00')-Date.now())/6048e5);d.hiz=Math.abs(diff)/wl}
  const lim=d.yon==='al'?0.45:Math.max(0.1,Math.min(1,0.01*d.kilo));d.hizSinir=d.hiz>lim+0.005;d.hiz=Math.min(d.hiz,lim);const daily=d.hiz*7700/7;
  if(d.yon==='ver'){d.exGoal=Math.min(400,Math.max(150,Math.round(daily*.4/10)*10));d.hedef=Math.max(floor,Math.round((d.tdee-daily)/10)*10);d.amac='Kilo vermek'}
  else if(d.yon==='al'){d.exGoal=200;d.hedef=Math.round((d.tdee+Math.min(500,daily))/10)*10;d.amac='Kilo almak'}
  else{d.exGoal=Math.max(200,Math.round(d.tdee*.12/10)*10);d.hedef=Math.round(d.tdee/10)*10;d.amac='Kiloyu korumak'}
  d.gunluk=d.yon==='ver'?Math.round(d.tdee-d.hedef):d.yon==='al'?Math.round(d.hedef-d.tdee):0;
  d.hafta=d.yon==='koru'||d.gunluk<=0?0:Math.ceil(Math.abs(diff)*7700/(d.gunluk*7));
  if(d.hafta){const b=new Date();b.setDate(b.getDate()+d.hafta*7);d.bitis=b.toLocaleDateString('tr-TR',{month:'long',year:'numeric'})}
  d.yavas=d.yon==='ver'&&d.gunluk<daily*.9;d.hizEx=d.yon==='ver'?Math.round((d.gunluk+d.exGoal)*7/7700*100)/100:0;return d}

const AILE={kalp:'Erken yaşta kalp hastalığı',htn:'Yüksek tansiyon',kol:'Yüksek kolesterol',inme:'İnme',obez:'Obezite'};
const TER={vej:'Et yemiyor',balik:'Balık tüketmiyor',sut:'Süt ürünü tüketmiyor'};
const ALJ={glu:'Glüten',sut:'Süt / laktoz',yum:'Yumurta',kuru:'Kuruyemiş',yerf:'Yer fıstığı',bal:'Balık',kab:'Kabuklu deniz ürünleri',sus:'Susam'};
const SEV={patlican:'Patlıcan',bamya:'Bamya',ispanak:'Ispanak',mantar:'Mantar',pirasa:'Pırasa',kereviz:'Kereviz',lahana:'Brokoli, karnabahar, lahana',enginar:'Enginar',kabak:'Kabak',baklagil:'Kuru baklagiller',kirmizi:'Kırmızı et',tavuk:'Tavuk',balik:'Balık ve deniz ürünleri',sakatat:'Sakatat',yogurt:'Yoğurt, ayran',zeytin:'Zeytin'};
const okImg=u=>typeof u==='string'&&/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(u);
const ini=u=>(u.ad||u.email||'?').trim().split(/\s+/).map(w=>w[0]).slice(0,2).join('').toLocaleUpperCase('tr-TR');
const avatar=u=>okImg(u.avatar)?`<img src="${u.avatar}" alt="">`:esc(ini(u));
function ago(t){if(!t)return'–';const s=(Date.now()-new Date(t))/1000;if(s<60)return'az önce';if(s<3600)return Math.floor(s/60)+' dk önce';if(s<86400)return Math.floor(s/3600)+' saat önce';const d=Math.floor(s/86400);return d===1?'dün':d+' gün önce'}
const memberCode=id=>'DT-'+String(id).replace(/-/g,'').slice(0,8).toUpperCase();
const dt=t=>t?new Date(t).toLocaleDateString('tr-TR',{day:'numeric',month:'short',year:'numeric'}):'–';

/* bağlantı */
const CFG=window.DT_CONFIG||{};
const sb=CFG.SUPABASE_URL&&window.supabase?window.supabase.createClient(CFG.SUPABASE_URL,CFG.SUPABASE_ANON_KEY):null;
function gate(title,sub,msg,cls,form){$('#gate').hidden=false;$('#dash').hidden=true;$('#gT').textContent=title;$('#gS').textContent=sub;$('#gF').hidden=!form;
  $('#gM').innerHTML=msg?`<div class="gmsg ${cls||''}">${esc(msg)}</div>`:'';$('#out').hidden=form;$('#pw').hidden=true;$('#ref').hidden=true}
$('#gF').onsubmit=async e=>{e.preventDefault();const em=$('#gE').value.trim(),pw=$('#gP').value;if(!em||!pw)return gate('Yönetim paneli','Yalnızca yetkili proje ekibi girebilir.','E-posta ve şifrenizi girin.','',true);
  const b=e.target.querySelector('.btn');b.disabled=true;const {error}=await sb.auth.signInWithPassword({email:em,password:pw});b.disabled=false;$('#gP').value='';
  if(error)return gate('Yönetim paneli','Yalnızca yetkili proje ekibi girebilir.',error.message==='Invalid login credentials'?'E-posta veya şifre hatalı.':error.message,'',true);boot()};
$('#out').onclick=async()=>{await sb.auth.signOut();USERS=[];gate('Yönetim paneli','Yalnızca yetkili proje ekibi girebilir.','','',true)};

/* veri */
const SID=Math.random().toString(36).slice(2,10);let ART=null,AOK=false,ATYP={},ATT=0,ATI=null;
const blurN=n=>esc(n).replace(/\*\*\*/g,'<span class="bl" aria-hidden="true">xqmr</span>');
function artJoin(eid){artLeave();if(!sb.channel)return;try{ART=sb.channel('dt-kosu-'+eid,{config:{broadcast:{self:false},presence:{key:SID}}});
  ART.on('broadcast',{event:'typing'},({payload:p})=>{if(p&&p.id){ATYP[p.id]={ad:String(p.ad||'Üye').slice(0,40),adm:!!p.adm,t:Date.now()};adrawT()}})
   .on('broadcast',{event:'stop'},({payload:p})=>{if(p){delete ATYP[p.id];adrawT()}})
   .on('broadcast',{event:'msg'},({payload:p})=>{if(p)delete ATYP[p.id];adrawT();apull()})
   .on('presence',{event:'sync'},()=>{try{const n=Object.keys(ART.presenceState()).length,el=$('#acOn');if(el)el.textContent=n>1?`${n-1} kişi şu an sohbette`:''}catch(e){}})
   .subscribe(st=>{AOK=st==='SUBSCRIBED';if(AOK)try{ART.track({at:Date.now()})}catch(e){}})}catch(e){ART=null}
  clearInterval(ATI);ATI=setInterval(()=>{const n=Date.now();let c=false;for(const k in ATYP)if(n-ATYP[k].t>5000){delete ATYP[k];c=true}if(c)adrawT()},1000)}
function artLeave(){clearInterval(ATI);ATYP={};if(ART){try{asend('stop');sb.removeChannel(ART)}catch(e){}ART=null}AOK=false}
function asend(ev){if(ART&&AOK)try{ART.send({type:'broadcast',event:ev,payload:{id:SID,ad:'Kulüp yöneticisi',adm:true}})}catch(e){}}
function adrawT(){const el=$('#acTyp');if(!el)return;const L=Object.values(ATYP);el.innerHTML=L.length?`<span class="dots"><i></i><i></i><i></i></span> ${L.length>2?L.length+' kişi':L.slice(0,2).map(x=>`<b>${x.adm?'Yönetici':blurN(x.ad)}</b>`).join(' ve ')} yazıyor…`:''}
let PUSHC={},TPLS=[],TSEL=null,PUSHSET={genel:true,bildirim:true,destek:true,kosu:true},PUSHN=null,PUSHERR='',SUPM=null,SERR='',SSEL=null,SRT=null,SPT=null,PARTNERS=null,PERR='',AEDIT=null,NOTIFS=null,NOTERR='',SEL=new Set(),BOPEN=new Set(),MSGC={},ACH=null,APOLL=null,RUNS=null,PARTS=[],RUNERR='',EDIT=null,USERS=[],LOGS=null,LOGERR='',timer=null,VIEW='u',LMAX=200;
const ACTS={kosu_katil:['Koşuya katıldı','kulup'],kosu_ayril:['Koşudan ayrıldı','kulup'],kosu_olustur:['Koşu oluşturdu','kulup'],kosu_duzenle:['Koşu düzenlendi','kulup'],kayit:['Kayıt oldu','oturum'],antrenman:['Ağırlık antrenmanı yaptı','egzersiz'],yuruyus:['Yürüyüşe başladı','egzersiz'],yuruyus_bitir:['Yürüyüşü bitirdi','egzersiz'],yuruyus_iptal:['Yürüyüşü iptal etti','egzersiz'],acilis:['Uygulamayı açtı','oturum'],yetki:['Yetki değişikliği','profil'],sifre:['Şifresini değiştirdi','oturum'],giris:['Giriş yaptı','oturum'],cikis:['Çıkış yaptı','oturum'],hesap_silindi:['Hesabını sildi','oturum'],
  yemek_ekle:['Yemek ekledi','beslenme'],yemek_sil:['Yemek sildi','beslenme'],su:['Su','beslenme'],menu:['Plan menüsü','beslenme'],
  egz_ekle:['Egzersiz ekledi','egzersiz'],egz_sil:['Egzersiz sildi','egzersiz'],adim:['Adım ekledi','egzersiz'],
  anket:['Anket','vucut'],kilo:['Kilo kaydı','vucut'],olcum:['Bel ve kalça ölçümü','vucut'],rapor:['PDF rapor','vucut'],foto:['Profil fotoğrafı','profil'],ad:['Ad değişikliği','profil'],takvim:['Takvime aktardı','profil'],bildirim:['Bildirimi okudu','profil'],push:['Telefon bildirimlerini açtı','profil'],destek:['Destek ekranı','profil'],wallet:['Wallet kartı ekledi','profil'],pwa:['Ana ekrana ekledi','profil']};
const GCOL={kulup:'#fa2d5a',oturum:'var(--acc)',beslenme:'var(--f)',egzersiz:'#fa2d5a',vucut:'var(--ok)',profil:'var(--mut)'};
async function load(){
  const since=dayAgo(30);
  const [pr,lg,al,re,rp,rm,nt,pt,sm,ps,pu,wk]=await Promise.all([
    sb.from('profiles').select('id,ad,email,avatar,form,kvkk_onay,kvkk_onay_tarihi,created_at,updated_at,is_admin'),
    sb.from('day_logs').select('user_id,day,items,water,act,updated_at').gte('day',since),
    sb.from('activity_log').select('id,user_id,email,ad,action,detail,created_at').gte('created_at',new Date(Date.now()-30*864e5).toISOString()).order('created_at',{ascending:false}).order('id',{ascending:false}).limit(3000),
    sb.from('run_events').select('*').order('starts_at',{ascending:false}),
    sb.from('run_participants').select('event_id,user_id,joined_at'),
    sb.from('run_messages').select('event_id'),
    sb.from('notifications').select('id,user_id,title,body,created_at,read_at').order('id',{ascending:false}).limit(2000),
    sb.from('partners').select('*').order('sort').order('name'),
    sb.from('support_messages').select('id,user_id,from_admin,body,created_at,read_at').order('id',{ascending:false}).limit(3000),
    sb.from('app_settings').select('key,value').in('key',['push','sablonlar']),
    sb.from('push_subs').select('user_id'),
    sb.from('walks').select('id,user_id,started_at,ended_at,lat,lng,acc,end_lat,end_lng,minutes,kc').gte('started_at',new Date(Date.now()-31*864e5).toISOString()).order('started_at',{ascending:false}).limit(2000)]);
  wset(wk);
  if(!ps.error&&ps.data){const g=k=>(ps.data.find(r=>r.key===k)||{}).value;if(g('push'))PUSHSET={...PUSHSET,...g('push')};TPLS=Array.isArray(g('sablonlar'))?g('sablonlar'):[]}
  tdraw();
  if(pu.error){PUSHN=null;PUSHERR=/push_subs|relation|schema cache|does not exist/i.test(pu.error.message||'')?'setup':pu.error.message}else{PUSHN=new Set((pu.data||[]).map(x=>x.user_id));PUSHC={};(pu.data||[]).forEach(x=>PUSHC[x.user_id]=(PUSHC[x.user_id]||0)+1);PUSHERR=''}
  ssetData(sm);
  if(pt.error){PARTNERS=null;PERR=/partners|relation|schema cache|does not exist/i.test(pt.error.message||'')?'setup':pt.error.message}else{PARTNERS=pt.data||[];PERR=''}
  if(nt.error){NOTIFS=null;NOTERR=/notifications|relation|schema cache|does not exist/i.test(nt.error.message||'')?'setup':nt.error.message}else{NOTIFS=nt.data||[];NOTERR=''}
  MSGC={};if(!rm.error)(rm.data||[]).forEach(m=>MSGC[m.event_id]=(MSGC[m.event_id]||0)+1);
  if(re.error){RUNS=null;RUNERR=/run_events|relation|schema cache|does not exist/i.test(re.error.message||'')?'setup':re.error.message}else{RUNS=re.data||[];PARTS=rp.error?[]:(rp.data||[]);RUNERR=''}
  if(al.error){LOGS=null;LOGERR=/activity_log|relation|schema cache|does not exist/i.test(al.error.message||'')?'setup':al.error.message}else{LOGS=al.data||[];LOGERR=''}
  if(pr.error)throw pr.error;if(lg.error)throw lg.error;
  const logs={};(lg.data||[]).forEach(r=>{(logs[r.user_id]=logs[r.user_id]||{})[r.day]=r});
  USERS=(pr.data||[]).map(p=>{const d=compute(p.form),L=logs[p.id]||{};
    const kc=k=>L[k]?(L[k].items||[]).reduce((a,x)=>a+(x.kc||0),0):0;
    const last=[p.updated_at,...Object.values(L).map(r=>r.updated_at)].filter(Boolean).sort().pop()||p.created_at;
    const days7=[...Array(7)].map((_,i)=>dayAgo(i)),act7=days7.filter(k=>L[k]&&(L[k].items||[]).length).length;
    const avg7=act7?Math.round(days7.reduce((a,k)=>a+kc(k),0)/act7):0;
    return{...p,d,L,last,today:kc(TODAY),act7,avg7,risk:d?riskLvl(d.fr)[0]:'-'}});
  $('#upd').innerHTML=`<span class="live"></span>${new Date().toLocaleTimeString('tr-TR',{hour:'2-digit',minute:'2-digit'})}`;
  render()}
async function boot(){
  if(!sb)return gate('Bağlantı yok','config.js içindeki Supabase ayarları eksik.','','info',false);
  const {data}=await sb.auth.getSession();
  if(!data.session)return gate('Yönetim paneli','Yalnızca yetkili proje ekibi girebilir.','','',true);
  const me=await sb.from('profiles').select('is_admin').eq('id',data.session.user.id).maybeSingle();
  if(me.error&&/column|does not exist/i.test(me.error.message||''))return gate('Kurulum eksik','Veritabanına 2. güncelleme (002_profil_admin.sql) henüz uygulanmamış.','','info',false);
  if(!me.data||!me.data.is_admin){$('#out').hidden=false;$('#pw').hidden=false;return gate('Yetkiniz yok',data.session.user.email+' hesabı yönetici olarak tanımlı değil.','Yönetici yapmak için Supabase SQL Editor\'de profiles tablosunda bu hesabın is_admin alanını true yapın.','info',false)}
  $('#gate').hidden=true;$('#dash').hidden=false;$('#out').hidden=false;$('#pw').hidden=false;$('#ref').hidden=false;
  try{await load()}catch(e){gate('Veriler alınamadı',e.message||String(e),'','',false)}
  clearInterval(timer);timer=setInterval(()=>{if(!document.hidden)load().catch(()=>{})},60000);
  const v0=new URLSearchParams(location.search).get('v');if(v0&&/^[ulkbasy]$/.test(v0)){const bt=$(`.seg button[data-v="${v0}"]`);if(bt)bt.click()}
  if(location.search)try{history.replaceState(null,'',location.pathname)}catch(e){}}
$('#ref').onclick=()=>load().catch(e=>alert(e.message));

/* çizim */
function render(){
  const U=USERS,done=U.filter(u=>u.d),act=U.filter(u=>u.L[TODAY]),a7=U.filter(u=>u.act7>0),hi=done.filter(u=>u.d.fr>=15);
  const avgV=done.length?done.reduce((a,u)=>a+u.d.vki,0)/done.length:0;
  $('#sub').textContent=`${U.length} üye · veriler son 30 günü kapsar · her dakika yenilenir`;
  const K=[['Toplam üye',U.length,`${U.filter(u=>new Date(u.created_at)>=new Date(dayAgo(7))).length} yeni (7 gün)`,1],['Anketi tamamlayan',done.length,U.length?`%${Math.round(done.length/U.length*100)}`:'–'],['Bugün aktif',act.length,'kayıt giren üye'],['Son 7 gün aktif',a7.length,'en az 1 gün'],['Ortalama VKİ',done.length?fmt(avgV,1):'–',done.length?vkiCat(avgV)[0]:''],['Yüksek diyabet riski',hi.length,'FINDRISC ≥ 15']];
  $('#kpis').innerHTML=K.map(([n,v,s,h])=>`<div class="card kpi${h?' hl':''}"><span class="k">${n}</span><strong>${v}</strong><small>${s}</small></div>`).join('');
  const days=[...Array(14)].map((_,i)=>dayAgo(13-i)),cnt=days.map(k=>U.filter(u=>u.L[k]&&(u.L[k].items||[]).length).length),mx=Math.max(1,...cnt);
  $('#cAct').innerHTML=days.map((k,i)=>`<div><i style="height:${cnt[i]/mx*100}%">${cnt[i]?`<b>${cnt[i]}</b>`:''}</i>${new Date(k+'T12:00').toLocaleDateString('tr-TR',{day:'numeric'})}</div>`).join('');
  const dist=(el,labels,get,cols)=>{const c=labels.map(l=>done.filter(u=>get(u)===l).length),t=Math.max(1,done.length);
    $(el).innerHTML=labels.map((l,i)=>`<div class="dr"><span>${l}</span><i><u style="width:${c[i]/t*100}%;background:${cols[i]}"></u></i><b>${c[i]}</b></div>`).join('')+(done.length?'':'<p class="k">Henüz anket dolduran yok.</p>')};
  dist('#cRisk',['Düşük','Hafif yüksek','Orta','Yüksek','Çok yüksek'],u=>u.risk,['var(--ok)','#8bc34a','var(--warn)','var(--bad)','#a83232']);
  dist('#cVki',['Zayıf','Normal','Fazla kilolu','Obez'],u=>vkiCat(u.d.vki)[0],['var(--warn)','var(--ok)','var(--f)','var(--bad)']);
  list();llist();klist();blist();alist();slist()}
$$('.seg button').forEach(b=>b.onclick=()=>{VIEW=b.dataset.v;try{const g=b.parentElement;g.scrollTo({left:b.offsetLeft-g.clientWidth/2+b.clientWidth/2,behavior:'smooth'})}catch(e){}$$('.seg button').forEach(x=>x.setAttribute('aria-pressed',x===b));$('#vU').hidden=VIEW!=='u';$('#vL').hidden=VIEW!=='l';$('#vK').hidden=VIEW!=='k';$('#vB').hidden=VIEW!=='b';$('#vA').hidden=VIEW!=='a';$('#vS').hidden=VIEW!=='s';$('#vY').hidden=VIEW!=='y';$('#csv').hidden=['k','b','a','s','y'].includes(VIEW);$('#vT').textContent={u:'Üye takibi',l:'Etkinlik akışı',k:'Koşu kulübü',b:'Bildirimler',a:'Üyelik avantajları',s:'Destek',y:'Yürüyüşler'}[VIEW];LMAX=200;llist();klist();blist();alist();slist();spoll();ylist()});
const MON=['Oca','Şub','Mar','Nis','May','Haz','Tem','Ağu','Eyl','Eki','Kas','Ara'];
const OPEN=new Set();
function kmsg(t,c){$('#kM').innerHTML=t?`<div class="gmsg ${c||''}">${esc(t)}</div>`:''}
function klist(){if(VIEW!=='k')return;
  if(RUNERR){$('#kk').innerHTML='';$('#klist').innerHTML=`<div class="card"><p class="empty">${RUNERR==='setup'?'Koşu kulübü için veritabanı güncellemesi gerekiyor: Supabase SQL Editor\'de <b>supabase/004_kosu_kulubu.sql</b> dosyasını çalıştırın.':'Koşular alınamadı: '+esc(RUNERR)}</p></div>`;$('#kSave').disabled=RUNERR==='setup';return}
  $('#kSave').disabled=false;const R=RUNS||[],now=new Date(),up=R.filter(r=>new Date(r.starts_at)>=now).reverse(),past=R.filter(r=>new Date(r.starts_at)<now);
  const cnt=id=>PARTS.filter(p=>p.event_id===id).length,upA=up.filter(r=>!r.cancelled);
  $('#kk').innerHTML=[['Yaklaşan koşu',upA.length],['Toplam katılım',PARTS.length],['Katılan üye',new Set(PARTS.map(p=>p.user_id)).size],['Ort. katılım',R.length?fmt(PARTS.length/R.length,1):'–']].map(([n,v])=>`<div class="card kpi"><span class="k">${n}</span><strong>${v}</strong></div>`).join('');
  const card=r=>{const t=new Date(r.starts_at),ps=PARTS.filter(p=>p.event_id===r.id).sort((a,b)=>String(a.joined_at).localeCompare(String(b.joined_at))),n=ps.length,isPast=t<now;
    return `<div class="card ke${r.cancelled||isPast?' off':''}"><div class="keh"><div class="kd"><b>${t.getDate()}</b><span>${MON[t.getMonth()]}</span></div>
      <div><h3>${esc(r.title)}</h3><span class="k">${t.toLocaleString('tr-TR',{weekday:'long',day:'numeric',month:'long',hour:'2-digit',minute:'2-digit'})}</span></div>
      ${r.cancelled?'<span class="badge b-bad">İptal</span>':isPast?'<span class="badge b-n">Geçti</span>':`<span class="badge b-ok">${esc(r.level)}</span>`}</div>
     <div class="km"><span>📍 ${esc(r.location)}</span>${r.distance_km?`<span>${fmt(r.distance_km,1)} km</span>`:''}<span><b style="color:var(--ink)">${n}</b>${r.capacity?' / '+r.capacity:''} katılımcı</span>${r.map_url?`<a href="${esc(r.map_url)}" target="_blank" rel="noopener">Harita</a>`:''}</div>
     ${r.description?`<p class="k" style="margin:0">${esc(r.description)}</p>`:''}
     <div class="kb"><button class="btn sec" data-kp="${r.id}">${OPEN.has(r.id)?'Katılımcıları gizle':'Katılımcılar ('+n+')'}</button>${isPast?'':`<button class="btn sec" data-ke="${r.id}">Düzenle</button><button class="btn sec" data-kc="${r.id}">${r.cancelled?'Yeniden aç':'İptal et'}</button>`}<button class="btn sec dg" data-kd="${r.id}">Sil</button>${r.chat!==undefined?`<select class="kchat" data-km="${r.id}" aria-label="Sohbet modu"><option value="kapali"${r.chat==='kapali'?' selected':''}>Sohbet kapalı</option><option value="yonetici"${r.chat==='yonetici'?' selected':''}>Sadece yönetici yazar</option><option value="herkes"${r.chat==='herkes'?' selected':''}>Herkes yazar</option></select><button class="btn sec" data-kch="${r.id}">Sohbet${MSGC[r.id]?' ('+MSGC[r.id]+')':''}</button>`:''}${n?`<button class="btn sec" data-kx="${r.id}">CSV</button>`:''}</div>
     ${OPEN.has(r.id)?`<div class="kp">${n?ps.map(p=>{const u=USERS.find(x=>x.id===p.user_id)||{ad:'Silinmiş üye'};return `<div class="it kpu" data-uid="${esc(p.user_id)}" role="button" tabindex="0"><span class="who"><span class="av">${avatar(u)}</span><span><b>${esc(u.ad||'İsimsiz')}</b><small>${esc(u.email||'')}</small></span></span><span class="k">${ago(p.joined_at)}</span></div>`}).join(''):'<p class="k">Henüz katılan yok.</p>'}</div>`:''}</div>`};
  $('#klist').innerHTML=(up.length?`<p class="k" style="margin:4px 0 10px;font-weight:600">YAKLAŞAN</p>`+up.map(card).join(''):'<div class="card"><p class="empty">Yaklaşan koşu yok. Soldaki formdan ilk koşuyu oluşturun.</p></div>')+(past.length?`<p class="k" style="margin:18px 0 10px;font-weight:600">GEÇMİŞ</p>`+past.map(card).join(''):'');
  $$('[data-km]').forEach(sl=>sl.onchange=async()=>{const {error}=await sb.from('run_events').update({chat:sl.value}).eq('id',+sl.dataset.km);if(error){alert(error.message);return}const r=RUNS.find(x=>x.id===+sl.dataset.km);if(r)r.chat=sl.value});
  $$('[data-kch]').forEach(b=>b.onclick=()=>achat(+b.dataset.kch));
  $$('#klist .kpu').forEach(b=>b.onclick=()=>{if(USERS.find(x=>x.id===b.dataset.uid))detail(b.dataset.uid)});
  $$('[data-kp]').forEach(b=>b.onclick=()=>{const id=+b.dataset.kp;OPEN.has(id)?OPEN.delete(id):OPEN.add(id);klist()});
  $$('[data-ke]').forEach(b=>b.onclick=()=>kedit(RUNS.find(r=>r.id===+b.dataset.ke)));
  $$('[data-kc]').forEach(b=>b.onclick=async()=>{const r=RUNS.find(x=>x.id===+b.dataset.kc);if(!r.cancelled&&!confirm(`"${r.title}" iptal edilsin mi? Katılımcılar uygulamada "İptal" olarak görür.`))return;
    const {error}=await sb.from('run_events').update({cancelled:!r.cancelled}).eq('id',r.id);if(error)return alert(error.message);load()});
  $$('[data-kd]').forEach(b=>b.onclick=async()=>{const r=RUNS.find(x=>x.id===+b.dataset.kd);if(!confirm(`"${r.title}" ve katılım kayıtları kalıcı olarak silinsin mi?`))return;
    const {error}=await sb.from('run_events').delete().eq('id',r.id);if(error)return alert(error.message);load()});
  $$('[data-kx]').forEach(b=>b.onclick=()=>{const r=RUNS.find(x=>x.id===+b.dataset.kx),ps=PARTS.filter(p=>p.event_id===r.id);
    const cell=v=>{let s=String(v??'');if(/^[=+\-@]/.test(s))s="'"+s;return /[";\n]/.test(s)?'"'+s.replace(/"/g,'""')+'"':s};
    const rows=[['Ad','E-posta','Katılım zamanı'],...ps.map(p=>{const u=USERS.find(x=>x.id===p.user_id)||{};return[u.ad,u.email,new Date(p.joined_at).toLocaleString('tr-TR')]})];
    const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['\ufeff'+rows.map(x=>x.map(cell).join(';')).join('\n')],{type:'text/csv;charset=utf-8'}));a.download=`kosu-${r.id}-katilimcilar.csv`;a.click()})}
function kedit(r){EDIT=r?r.id:null;$('#kFT').textContent=r?'Koşuyu düzenle':'Yeni koşu';$('#kSave').textContent=r?'Değişiklikleri kaydet':'Koşuyu yayınla';$('#kCancel').hidden=!r;kmsg('');
  const t=r?new Date(r.starts_at):null;$('#kTitle').value=r?r.title:'';$('#kDate').value=t?iso(t):'';$('#kTime').value=t?t.toTimeString().slice(0,5):'08:00';
  $('#kLoc').value=r?r.location:'';$('#kMap').value=r&&r.map_url||'';$('#kKm').value=r&&r.distance_km||'';$('#kLvl').value=r?r.level:'Herkes';$('#kCap').value=r&&r.capacity||'';$('#kDesc').value=r&&r.description||'';
  if(r)$('#kF').scrollIntoView({behavior:'smooth',block:'start'})}
$('#kCancel').onclick=()=>kedit(null);
$('#kF').onsubmit=async e=>{e.preventDefault();const title=$('#kTitle').value.trim(),d=$('#kDate').value,tm=$('#kTime').value,loc=$('#kLoc').value.trim(),map=$('#kMap').value.trim(),km=$('#kKm').value,cap=$('#kCap').value,desc=$('#kDesc').value.trim();
  if(title.length<2)return kmsg('Bir başlık yazın.');if(!d||!tm)return kmsg('Tarih ve saat seçin.');if(loc.length<2)return kmsg('Buluşma yerini yazın.');
  const at=new Date(d+'T'+tm);if(isNaN(at))return kmsg('Tarih geçersiz.');if(!EDIT&&at<new Date())return kmsg('Geçmiş bir tarihe koşu oluşturulamaz.');
  if(map&&!/^https:\/\//.test(map))return kmsg('Harita bağlantısı https:// ile başlamalı.');
  if(km&&!(+km>=0.5&&+km<=100))return kmsg('Mesafe 0,5–100 km arasında olmalı.');if(cap&&!(+cap>=1&&+cap<=1000))return kmsg('Kontenjan 1–1000 arasında olmalı.');
  const row={title,starts_at:at.toISOString(),location:loc,map_url:map||null,distance_km:km?+km:null,level:$('#kLvl').value,capacity:cap?Math.round(+cap):null,description:desc||null};
  const b=$('#kSave');b.disabled=true;const {error}=EDIT?await sb.from('run_events').update(row).eq('id',EDIT):await sb.from('run_events').insert(row);b.disabled=false;
  if(error)return kmsg('Kaydedilemedi: '+error.message);const was=EDIT;kedit(null);
  let pj=null;if(!was&&PUSHSET.kosu)pj=await pushSend({all:true,title:'Yeni koşu: '+title,body:at.toLocaleString('tr-TR',{weekday:'long',day:'numeric',month:'long',hour:'2-digit',minute:'2-digit'})+' · '+loc,url:'/?a=kulup',tag:'kosu'});
  kmsg(was?'Koşu güncellendi.':'Koşu yayınlandı. Üyeler Kulüp sekmesinde görebilir.'+pushTxt(pj),'info');load()};
const tm=t=>new Date(t).toLocaleTimeString('tr-TR',{hour:'2-digit',minute:'2-digit'});
const dayH=t=>{const k=iso(new Date(t));return k===TODAY?'Bugün':k===dayAgo(1)?'Dün':new Date(t).toLocaleDateString('tr-TR',{day:'numeric',month:'long',weekday:'long'})};
function lfilter(){if(!LOGS)return[];const q=$('#lq').value.trim().toLocaleLowerCase('tr-TR'),g=$('#lg').value,dd=+$('#ld').value,from=dd?Date.now()-dd*864e5:new Date(TODAY+'T00:00:00').getTime();
  return LOGS.filter(l=>new Date(l.created_at).getTime()>=from&&(!g||(ACTS[l.action]||[0,'profil'])[1]===g)&&(!q||[l.ad,l.email,l.detail].some(v=>(v||'').toLocaleLowerCase('tr-TR').includes(q))))}
function lrow(l){const u=USERS.find(x=>x.id===l.user_id),a=ACTS[l.action]||[l.action,'profil'],nm=(u&&u.ad)||l.ad||(l.user_id?'İsimsiz':'Silinmiş üye');
  return `<div class="lr"><time>${tm(l.created_at)}</time><button class="who" ${u?`data-uid="${esc(u.id)}"`:'disabled'}><span class="av">${u?avatar(u):esc(ini({ad:l.ad,email:l.email}))}</span><span><b>${esc(nm)}</b><small>${esc(l.email||'')}</small></span></button>
   <span class="ab" style="--c:${GCOL[a[1]]}"><i></i>${esc(a[0])}</span><span class="dt">${esc(l.detail||'')}</span></div>`}
function llist(){if(VIEW!=='l')return;
  if(LOGERR){$('#lk').innerHTML='';$('#llist').innerHTML=`<p class="empty">${LOGERR==='setup'?'Etkinlik kaydı için veritabanı güncellemesi gerekiyor: Supabase SQL Editor\'de <b>supabase/003_etkinlik_kaydi.sql</b> dosyasını çalıştırın.':'Etkinlikler alınamadı: '+esc(LOGERR)}</p>`;return}
  const L=lfilter(),who=new Set(L.map(l=>l.user_id||l.email)),c=g=>L.filter(l=>(ACTS[l.action]||[0,''])[1]===g).length;
  $('#lk').innerHTML=[['Etkinlik',L.length],['Farklı üye',who.size],['Yemek / su kaydı',c('beslenme')],['Egzersiz kaydı',c('egzersiz')]].map(([n,v])=>`<div class="card kpi"><span class="k">${n}</span><strong>${fmt(v)}</strong></div>`).join('');
  if(!L.length){$('#llist').innerHTML='<p class="empty">Bu aralıkta etkinlik yok.</p>';return}
  let out='',prev='';L.slice(0,LMAX).forEach(l=>{const h=dayH(l.created_at);if(h!==prev){out+=`<div class="ldh">${esc(h)}</div>`;prev=h}out+=lrow(l)});
  if(L.length>LMAX)out+=`<button class="more" id="lmore">Daha fazla göster (${fmt(L.length-LMAX)})</button>`;
  $('#llist').innerHTML=out;$$('#llist [data-uid]').forEach(b=>b.onclick=()=>detail(b.dataset.uid));const m=$('#lmore');if(m)m.onclick=()=>{LMAX+=300;llist()}}
['#lq','#lg','#ld'].forEach(x=>$(x).addEventListener('input',()=>{LMAX=200;llist()}));
function list(){
  const q=$('#q').value.trim().toLocaleLowerCase('tr-TR'),fr=$('#fRisk').value,so=$('#sort').value;
  let L=USERS.filter(u=>(!q||(u.ad||'').toLocaleLowerCase('tr-TR').includes(q)||(u.email||'').toLowerCase().includes(q)||memberCode(u.id).toLowerCase().includes(q.replace(/\s/g,'')))&&(!fr||u.risk===fr));
  const S={act:(a,b)=>String(b.last).localeCompare(String(a.last)),new:(a,b)=>String(b.created_at).localeCompare(String(a.created_at)),risk:(a,b)=>(b.d?b.d.fr:-1)-(a.d?a.d.fr:-1),vki:(a,b)=>(b.d?b.d.vki:0)-(a.d?a.d.vki:0)};L.sort(S[so]);
  $('#list').innerHTML=`<div class="uh"><span>Üye</span><span class="hm">Kayıt</span><span>Son aktivite</span><span>VKİ</span><span>Diyabet riski</span><span>Bugün</span><span class="hm">7 gün ort.</span></div>`+
   (L.length?L.map(u=>{const r=u.d?riskLvl(u.d.fr):null,v=u.d?vkiCat(u.d.vki):null,tg=u.d&&!u.d.stop?u.d.hedef:0;
    return `<button class="ur" data-id="${esc(u.id)}"><span class="who"><span class="av">${avatar(u)}</span><span><b>${esc(u.ad||'İsimsiz')} ${pushB(u)}${u.is_admin?' <span class="badge b-n">admin</span>':''}</b><small>${esc(u.email||'')}</small></span></span>
     <span class="hm">${dt(u.created_at)}</span><span>${ago(u.last)}</span><span>${u.d?fmt(u.d.vki,1):'–'}</span>
     <span>${r?`<span class="badge ${r[1]}">${r[0]} · ${u.d.fr}</span>`:'<span class="badge b-n">Anket yok</span>'}</span>
     <span>${fmt(u.today)}${tg?` / ${fmt(tg)} kcal<span class="mini"><u style="width:${Math.min(100,u.today/tg*100)}%"></u></span>`:' kcal'}</span>
     <span class="hm">${u.avg7?fmt(u.avg7)+' kcal':'–'}</span></button>`}).join(''):'<p class="empty">Bu filtreye uyan üye yok.</p>');
  $$('.ur').forEach(b=>b.onclick=()=>detail(b.dataset.id))}
['#q','#fRisk','#sort'].forEach(s=>$(s).addEventListener('input',list));

function detail(id){const u=USERS.find(x=>x.id===id);if(!u)return;const d=u.d,row=(k,v)=>`<div class="pr"><span>${k}</span><b>${v}</b></div>`;
  const days=[...Array(14)].map((_,i)=>dayAgo(13-i)),kc=days.map(k=>u.L[k]?(u.L[k].items||[]).reduce((a,x)=>a+(x.kc||0),0):0),tg=d&&!d.stop?d.hedef:0,mx=Math.max(tg*1.2,1,...kc);
  const t=u.L[TODAY],items=t?(t.items||[]):[],sum=k=>items.reduce((a,x)=>a+(x[k]||0),0);
  const aile=d?[...(+d.aDiyabet>0?['Diyabet ('+(d.aDiyabet==='5'?'1. derece':'2. derece')+')']:[]),...d.aile.map(a=>AILE[a])]:[];
  const myRuns=(RUNS||[]).filter(r=>PARTS.some(p=>p.event_id===r.id&&p.user_id===u.id));
  $('#dpanel').innerHTML=`<div class="dh"><button class="av big" id="dAv" aria-label="Fotoğrafı büyüt">${avatar(u)}</button><div><h2>${esc(u.ad||'İsimsiz')}</h2><span class="k">${esc(u.email||'')}</span><span class="badge b-n" style="margin-top:6px;font-family:ui-monospace,monospace;letter-spacing:.06em">${memberCode(u.id)}</span>${PUSHERR||!PUSHN?'':pushOn(u)?`<span class="pst on">📲 Bildirim açık${PUSHC[u.id]>1?` · ${PUSHC[u.id]} cihaz`:''}</span>`:`<span class="pst" title="Üye, ana ekrandaki uygulamadan Profil → Telefon bildirimleri → Aç demeli">📵 Bildirim kapalı</span>`}</div><button class="x" id="dx" aria-label="Kapat">✕</button></div>
  <div class="card" id="dN">${dnotes(u)}</div>
  <div class="card"><h3>Vücut ve risk</h3>${d?row('Yaş / cinsiyet',`${d.yas} · ${d.cins==='e'?'Erkek':'Kadın'}`)+row('Boy / kilo',`${fmt(d.boy)} cm · ${fmt(d.kilo,1)} kg`)+row('VKİ',`${fmt(d.vki,1)} · ${vkiCat(d.vki)[0]}`)+row('Bel / boy oranı',d.whtr?fmt(d.whtr,2):'–')+row('FINDRISC',`${d.fr} · ${riskLvl(d.fr)[0]}`)+row('Günlük hedef',d.stop?'Uzmana yönlendirildi':fmt(d.hedef)+' kcal')+row('Kilo hedefi',`${fmt(d.kilo,1)} → ${fmt(d.hk,1)} kg · ${d.amac}`)+row('Egzersiz hedefi',fmt(d.exGoal)+' kcal/gün')+(d.hafta?row('Tahmini süre',d.hafta+' hafta ('+d.bitis+')'):''):'<p class="k">Anket doldurulmamış.</p>'}</div>
  <div class="card"><h3>Öykü ve tercihler</h3>${row('Ailede',aile.length?esc(aile.join(', ')):'Belirtilmedi')}${d?row('Tansiyon ilacı',d.tansiyon==='1'?'Evet':'Hayır')+row('Daha önce yüksek şeker',d.seker==='1'?'Evet':'Hayır')+row('Tercih',d.ter.length?d.ter.map(x=>TER[x]).join(', '):'Yok')+row('Alerji / intolerans',(d.alj||[]).length?d.alj.map(x=>ALJ[x]||x).join(', '):'Yok')+row('Sevmedikleri',esc([...(d.sev||[]).map(x=>SEV[x]||x),...(d.sevx?[d.sevx]:[])].join(', ')||'Belirtilmedi'))+row('Uygunluk',d.uyg.length?'Uzmana yönlendirilecek durum var':'Uygun'):''}</div>
  <div class="card"><h3>Son 14 gün · kalori</h3><div class="bars tl">${tg?`<span class="t" style="bottom:${tg/mx*100}%"></span>`:''}${days.map((k,i)=>`<div><i style="height:${kc[i]/mx*100}%;${tg&&kc[i]>tg?'background:var(--f)':''}"></i>${new Date(k+'T12:00').toLocaleDateString('tr-TR',{day:'numeric'})}</div>`).join('')}</div>${tg?'<p class="k">Kesikli çizgi günlük hedef.</p>':''}</div>
  <div class="card"><h3>Bugün</h3>${row('Kalori',`${fmt(sum('kc'))}${tg?' / '+fmt(tg):''} kcal`)+row('Karbonhidrat / protein / yağ',`${fmt(sum('c'))} / ${fmt(sum('p'))} / ${fmt(sum('f'))} g`)+row('Su',(t?t.water:0)+' / 8 bardak')+row('Hareket',(t&&t.act?t.act.reduce((a,x)=>a+x.kc,0):0)+' kcal')}
   ${items.length?'<div style="margin-top:8px">'+items.map(x=>`<div class="it"><span>${esc(x.n)} <span class="k">${esc(x.u||'')}</span></span><b>${fmt(x.kc)}</b></div>`).join('')+'</div>':'<p class="k">Bugün kayıt yok.</p>'}</div>
  <div class="card"><h3>Koşu kulübü</h3>${myRuns.length?myRuns.map(r=>`<div class="it"><span>${esc(r.title)} <span class="k">${new Date(r.starts_at).toLocaleDateString('tr-TR',{day:'numeric',month:'short'})}${r.distance_km?' · '+fmt(r.distance_km,1)+' km':''}</span></span><span class="k">${r.cancelled?'iptal':new Date(r.starts_at)<new Date()?'katıldı':'katılacak'}</span></div>`).join(''):'<p class="k">Kulüp koşusuna katılmadı.</p>'}</div>
  <div class="card"><h3>Son etkinlikler</h3>${LOGS?(()=>{const m=LOGS.filter(l=>l.user_id===u.id).slice(0,15);return m.length?m.map(l=>`<div class="it"><span><b style="font-weight:600">${esc((ACTS[l.action]||[l.action])[0])}</b> <span class="k">${esc(l.detail||'')}</span></span><span class="k" style="white-space:nowrap">${ago(l.created_at)}</span></div>`).join(''):'<p class="k">Son 30 günde etkinlik yok.</p>'})():'<p class="k">Etkinlik kaydı kurulmamış (003_etkinlik_kaydi.sql).</p>'}</div>
  <div class="card"><h3>Hesap</h3>${row('Kayıt',dt(u.created_at))+row('Son aktivite',ago(u.last))+row('KVKK onayı',u.kvkk_onay?dt(u.kvkk_onay_tarihi):'Yok')+row('Son 7 günde aktif gün',u.act7)}</div>`;
  $('#drawer').classList.add('on');$('#dx').onclick=closeD;dnBind(u);
  $('#dAv').onclick=()=>{if(!okImg(u.avatar))return;const z=document.createElement('div');z.className='lbx';z.innerHTML=`<img src="${u.avatar}" alt="${esc(u.ad||'')}">`;z.onclick=()=>z.remove();document.body.append(z)}}
function closeD(){$('#drawer').classList.remove('on');clearInterval(APOLL);artLeave();ACH=null}
async function achat(eid){const r=RUNS.find(x=>x.id===eid);if(!r)return;ACH=eid;
  $('#dpanel').innerHTML=`<div class="dh"><div style="flex:1;min-width:0"><h2 style="font-size:20px">${esc(r.title)}</h2><span class="k">${PARTS.filter(p=>p.event_id===eid).length} katılımcı · ${new Date(r.starts_at).toLocaleString('tr-TR',{day:'numeric',month:'long',hour:'2-digit',minute:'2-digit'})}</span><small class="aon" id="acOn"></small></div><button class="x" id="dx" aria-label="Kapat">✕</button></div>
   <div class="card" style="padding:12px 14px"><label class="k" style="display:flex;align-items:center;gap:10px;justify-content:space-between">Sohbet modu<select id="acMode" style="min-height:40px"><option value="kapali">Kapalı</option><option value="yonetici">Sadece yönetici yazar</option><option value="herkes">Herkes yazar</option></select></label></div>
   <div class="card achat" id="acList"><p class="k">Yükleniyor…</p></div>
   <div class="atyp" id="acTyp" aria-live="polite"></div>
   <form class="card acin" id="acF"><textarea id="acIn" rows="2" maxlength="500" placeholder="Katılımcılara mesaj yazın (Kulüp yöneticisi olarak görünür)"></textarea><button class="btn" type="submit">Gönder</button></form>
   <p class="k">Üyeler birbirlerinin adını kısaltılmış görür; burada tam adlar görünür. Uygunsuz mesajı çöp kutusuyla silebilirsiniz.</p>`;
  $('#acMode').value=r.chat||'kapali';$('#acMode').onchange=async e=>{const {error}=await sb.from('run_events').update({chat:e.target.value}).eq('id',eid);if(error)return alert(error.message);r.chat=e.target.value;klist()};
  $('#drawer').classList.add('on');$('#dx').onclick=closeD;
  $('#acF').onsubmit=async e=>{e.preventDefault();const v=$('#acIn').value.trim();if(!v)return;const {data,error}=await sb.rpc('run_send',{eid,msg:v});if(error||data!=='ok')return alert(error?error.message:'Gönderilemedi: '+data);ATT=0;asend('msg');$('#acIn').value='';apull(true)};
  $('#acIn').addEventListener('input',e=>{if(!e.target.value.trim()){if(ATT){ATT=0;asend('stop')}return}const n=Date.now();if(n-ATT>2500){ATT=n;asend('typing')}});
  $('#acIn').addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.shiftKey&&!e.isComposing){e.preventDefault();$('#acF').requestSubmit()}});
  artJoin(eid);await apull(true);clearInterval(APOLL);APOLL=setInterval(()=>{if(ACH===eid&&!document.hidden)apull()},ART?10000:5000)}
async function apull(scroll){const eid=ACH;if(!eid)return;const {data,error}=await sb.from('run_messages').select('id,user_id,yonetici,body,created_at').eq('event_id',eid).order('id',{ascending:true}).limit(500);
  if(ACH!==eid)return;const box=$('#acList');if(!box)return;
  if(error){box.innerHTML=`<p class="k">${/run_messages|relation|schema cache/i.test(error.message||'')?'Sohbet için Supabase\'de 006_kosu_sohbet.sql dosyasını çalıştırın.':esc(error.message)}</p>`;return}
  const M=data||[];MSGC[eid]=M.length;const near=box.scrollHeight-box.scrollTop-box.clientHeight<80;
  box.innerHTML=M.length?M.map(m=>{const u=USERS.find(x=>x.id===m.user_id)||{ad:'Silinmiş üye'};return `<div class="am${m.yonetici?' adm':''}"><span class="av">${avatar(u)}</span><div><div class="amh"><b>${esc(u.ad||'İsimsiz')}</b>${m.yonetici?'<span class="badge b-n">yönetici</span>':''}<span class="k">${new Date(m.created_at).toLocaleString('tr-TR',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'})}</span><button class="amd" data-md="${m.id}" aria-label="Mesajı sil">🗑</button></div><p>${esc(m.body)}</p></div></div>`}).join(''):'<p class="k">Henüz mesaj yok.</p>';
  if(scroll||near)box.scrollTop=box.scrollHeight;
  $$('#acList [data-md]').forEach(b=>b.onclick=async()=>{if(!confirm('Bu mesaj silinsin mi?'))return;const {error}=await sb.from('run_messages').delete().eq('id',+b.dataset.md);if(error)return alert(error.message);apull()})}
/* telefon bildirimleri (web push) */
async function pushSend(o){if(PUSHSET.genel===false)return{kapali:true};try{const {data}=await sb.auth.getSession();if(!data.session)return null;
  const r=await fetch('/api/push',{method:'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer '+data.session.access_token},body:JSON.stringify(o)});
  const j=await r.json().catch(()=>({}));if(r.status===501)return{kurulum:true,hata:j.hata};if(j.kapali)return{kapali:true};if(!r.ok)return{hata:j.hata||('Hata '+r.status)};return j}catch(e){return{hata:e.message||String(e)}}}
const pushTxt=j=>!j?'':j.kapali?' Telefon bildirimleri kapalı olduğu için yalnızca uygulamadaki zile gitti.':j.kurulum?' Telefon bildirimi kurulmadı (Vercel anahtarları / 010_push.sql).':j.hata?' Telefon bildirimi gönderilemedi: '+j.hata:` ${j.gonderildi} telefona bildirim gitti.`;
function pset(){const box=$('#pSet');if(!box)return;const on=PUSHSET.genel!==false;
  $$('[data-ps]').forEach(c=>{c.checked=c.dataset.ps==='genel'?on:!!PUSHSET[c.dataset.ps];c.disabled=!!PUSHERR||(c.dataset.ps!=='genel'&&!on)});
  box.classList.toggle('off',!on);$('#pBan').hidden=on||!!PUSHERR;$('#pMs').textContent=on?'Açık · üyelerin telefonuna gidiyor':'Kapalı · hiçbir üyenin telefonuna gönderilmiyor';
  $('#bPush').checked=on&&!!PUSHSET.bildirim;$('#bPush').disabled=!on;$('#bPushL').classList.toggle('dis',!on);$('#bPushK').textContent=on?'(bildirimleri açmış üyelere)':'(telefon bildirimleri kapalı)';
  $('#pNote').innerHTML=PUSHERR==='setup'?'Telefon bildirimleri için Supabase\'de <b>supabase/010_push.sql</b> dosyasını çalıştırın.':PUSHERR?esc(PUSHERR):`Şu an <b>${PUSHN?PUSHN.size:0}</b> / ${USERS.length} üye telefon bildirimlerini açmış. <button type="button" class="tsv" id="pWho">Açmayanları göster</button>`;
  const pw=$('#pWho');if(pw)pw.onclick=()=>{$('#bR').value='pushyok';bpick();const l=$('#bList');if(l)l.scrollIntoView({behavior:'smooth',block:'center'})}}
$$('[data-ps]').forEach(c=>c.onchange=async()=>{
  if(c.dataset.ps==='genel'&&!c.checked&&!confirm('Tüm telefon bildirimleri durdurulsun mu?\n\nDuyurular, destek yanıtları ve koşu haberleri hiçbir üyenin telefonuna gitmez. Uygulamadaki zil bildirimleri çalışmaya devam eder. İstediğiniz an yeniden açabilirsiniz.')){c.checked=true;return}
  PUSHSET={...PUSHSET,[c.dataset.ps]:c.checked};
  const {error}=await sb.from('app_settings').upsert({key:'push',value:PUSHSET,updated_at:new Date().toISOString()});if(error){alert('Kaydedilemedi: '+error.message);c.checked=!c.checked;PUSHSET[c.dataset.ps]=c.checked}pset()});
$('#pBanG').onclick=()=>{$('.seg button[data-v="b"]').click();setTimeout(()=>{const c=$('#pSet');if(c)c.scrollIntoView({behavior:'smooth',block:'center'})},60)};
/* ---- yürüyüşler: üyelerin paylaştığı başlangıç / bitiş noktaları ---- */
let WALKS=[],WERR='',YMAP=null,YLAY=null,YMK={},YRT=null,YLD=null;
function wset(r){if(!r)return;if(r.error){WALKS=null;WERR=/walks|relation|schema cache|does not exist/i.test(r.error.message||'')?'setup':r.error.message}else{WALKS=r.data||[];WERR=''}
  const a=(WALKS||[]).filter(wOpen).length,t=$('#yTab');if(t)t.innerHTML='Yürüyüşler'+(a?`<em>${a}</em>`:'');ylist();ylive()}
const wOpen=w=>!w.ended_at&&Date.now()-new Date(w.started_at)<12*3600e3;
const wDur=w=>wOpen(w)?Math.max(0,Math.round((Date.now()-new Date(w.started_at))/60000)):(w.minutes||0);
const hm=t=>new Date(t).toLocaleTimeString('tr-TR',{hour:'2-digit',minute:'2-digit'});
const dhm=t=>{const d=new Date(t),td=new Date();return(d.toDateString()===td.toDateString()?'Bugün':d.toDateString()===new Date(td-864e5).toDateString()?'Dün':d.toLocaleDateString('tr-TR',{day:'numeric',month:'short'}))+' '+hm(t)};
const mapUrl=(la,ln)=>/iphone|ipad|macintosh/i.test(navigator.userAgent)?`https://maps.apple.com/?ll=${la},${ln}&q=${la},${ln}`:`https://www.google.com/maps/search/?api=1&query=${la},${ln}`;
function ylive(){if(YRT||!sb.channel||WALKS===null)return;try{YRT=sb.channel('dt-yuruyus-admin').on('postgres_changes',{event:'*',schema:'public',table:'walks'},()=>{clearTimeout(YLD);YLD=setTimeout(yload,400)}).subscribe()}catch(e){YRT=null}}
async function yload(){const r=await sb.from('walks').select('id,user_id,started_at,ended_at,lat,lng,acc,end_lat,end_lng,minutes,kc').gte('started_at',new Date(Date.now()-31*864e5).toISOString()).order('started_at',{ascending:false}).limit(2000);wset(r)}
function leafletReady(){if(window.L)return Promise.resolve();if(leafletReady.p)return leafletReady.p;
  const c=document.createElement('link');c.rel='stylesheet';c.href='/lib/leaflet/leaflet.css';document.head.appendChild(c);
  return leafletReady.p=new Promise((ok,no)=>{const sc=document.createElement('script');sc.src='/lib/leaflet/leaflet.js';sc.onload=ok;sc.onerror=no;document.head.appendChild(sc)})}
function yrows(){const d=+($('#yR')||{}).value||7,since=Date.now()-d*864e5,start=new Date();start.setHours(0,0,0,0);
  return (WALKS||[]).filter(w=>wOpen(w)||(d===1?new Date(w.started_at)>=start:new Date(w.started_at)>=since)).sort((a,b)=>(wOpen(b)-wOpen(a))||String(b.started_at).localeCompare(a.started_at))}
function ylist(){if(VIEW!=='y')return;const box=$('#yList');if(!box)return;
  if(WALKS===null){$('#yKpi').innerHTML='';box.innerHTML=`<div class="gmsg">${WERR==='setup'?'Yürüyüşler için Supabase\'de <b>supabase/011_yuruyus.sql</b> dosyasını çalıştırın.':esc(WERR)}</div>`;return}
  const L=yrows(),act=(WALKS||[]).filter(wOpen),td=new Date();td.setHours(0,0,0,0);const tod=WALKS.filter(w=>new Date(w.started_at)>=td),wk=WALKS.filter(w=>new Date(w.started_at)>=Date.now()-7*864e5);
  $('#yKpi').innerHTML=[['Şu an yürüyen',act.length],['Bugünkü yürüyüş',tod.length],['7 günde dakika',fmt(wk.reduce((a,w)=>a+wDur(w),0))],['Konum paylaşan (7 gün)',(wk.length?Math.round(wk.filter(w=>w.lat!=null).length/wk.length*100):0)+'%']].map(([n,v],i)=>`<div class="card kpi"><span class="k">${n}</span><strong${i===0&&act.length?' style="color:#16a34a"':''}>${v}</strong></div>`).join('');
  box.innerHTML=L.length?L.map(w=>{const u=USERS.find(x=>x.id===w.user_id)||{id:w.user_id},o=wOpen(w);
    return `<button class="yi" data-yw="${w.id}"><span class="av">${avatar(u)}</span><span><b>${esc(u.ad||u.email||'Üye')}</b><small>${dhm(w.started_at)}${o?'':` · ${wDur(w)} dk · ${fmt(w.kc||0)} kcal`}${w.lat!=null?' · 📍':' · konum yok'}</small></span>${o?`<span class="badge b-ok" style="background:#dcfce7;color:#15803d">Yürüyor · ${wDur(w)} dk</span>`:!w.ended_at?'<span class="badge b-n">Bitirilmedi</span>':''}</button>`}).join(''):'<p class="empty">Bu dönemde yürüyüş yok.</p>';
  $$('[data-yw]').forEach(b=>b.onclick=()=>yfocus(+b.dataset.yw));
  ymap(L)}
async function ymap(L){try{await leafletReady()}catch(e){$('#yMap').innerHTML='<p class="empty">Harita yüklenemedi.</p>';return}
  if(VIEW!=='y')return;
  if(!YMAP){YMAP=window.L.map('yMap',{zoomControl:true,attributionControl:true}).setView([41.015,28.979],11);
    window.L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:19,attribution:'© <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a>'}).addTo(YMAP);YLAY=window.L.layerGroup().addTo(YMAP);YMAP.attributionControl.setPrefix('<a href="https://leafletjs.com" target="_blank" rel="noopener">Leaflet</a>')}
  setTimeout(()=>YMAP.invalidateSize(),60);YLAY.clearLayers();YMK={};const pts=[];
  L.filter(w=>w.lat!=null).forEach(w=>{const u=USERS.find(x=>x.id===w.user_id)||{},o=wOpen(w),nm=esc(u.ad||u.email||'Üye');
    const pop=`<b>${nm}</b><br>${o?`<span style="color:#15803d;font-weight:600">Şu an yürüyor · ${wDur(w)} dk</span>`:`${dhm(w.started_at)}${w.ended_at?' – '+hm(w.ended_at):''} · ${wDur(w)} dk · ${fmt(w.kc||0)} kcal`}<br><span style="color:#6b7280">Başlangıç${w.acc?` · ±${fmt(w.acc)} m`:''}</span><br><a href="${mapUrl(w.lat,w.lng)}" target="_blank" rel="noopener">Haritalarda aç ↗</a>`;
    const m=o?window.L.marker([w.lat,w.lng],{icon:window.L.divIcon({className:'',html:'<div class="ypin" style="position:relative"></div>',iconSize:[18,18],iconAnchor:[9,9]}),zIndexOffset:1000,title:nm}):window.L.circleMarker([w.lat,w.lng],{radius:7,color:'#fff',weight:2,fillColor:'#3b6cf6',fillOpacity:1});
    m.bindPopup(pop).addTo(YLAY);YMK[w.id]=m;pts.push([w.lat,w.lng]);
    if(w.end_lat!=null){window.L.polyline([[w.lat,w.lng],[w.end_lat,w.end_lng]],{color:'#3b6cf6',weight:2,dashArray:'4 6',opacity:.7}).addTo(YLAY);
      window.L.circleMarker([w.end_lat,w.end_lng],{radius:5,color:'#fff',weight:2,fillColor:'#9aa3b2',fillOpacity:1}).bindPopup(`<b>${nm}</b><br>Bitiş · ${hm(w.ended_at)}<br><a href="${mapUrl(w.end_lat,w.end_lng)}" target="_blank" rel="noopener">Haritalarda aç ↗</a>`).addTo(YLAY);pts.push([w.end_lat,w.end_lng])}});
  if(!ymap.fit&&pts.length){YMAP.fitBounds(pts,{padding:[30,30],maxZoom:15});ymap.fit=true}}
function yfocus(id){const m=YMK[id];if(!m){const w=(WALKS||[]).find(x=>x.id===id);alert(w&&w.lat==null?'Bu yürüyüşte üye konum paylaşmadı.':'Konum bulunamadı.');return}
  if(innerWidth<900)$('#yMap').scrollIntoView({behavior:'smooth',block:'center'});YMAP.flyTo(m.getLatLng(),16,{duration:.6});setTimeout(()=>m.openPopup(),650)}
$('#yR').onchange=()=>{ymap.fit=false;ylist()};
setInterval(()=>{if(VIEW==='y'&&!document.hidden&&(WALKS||[]).some(wOpen))ylist()},60000);
/* kişiye özel bildirimler */
const NSET='Bildirimler için veritabanı güncellemesi gerekiyor: Supabase SQL Editor\'de <b>supabase/007_ozel_bildirim.sql</b> dosyasını çalıştırın.';
const nname=id=>{const u=USERS.find(x=>x.id===id);return u?(u.ad||u.email||'İsimsiz'):'Silinmiş üye'};
const SBTN='min-height:36px;padding:0 12px;font-size:14px';
function bmsg(t,c){$('#bM').innerHTML=t?`<div class="gmsg ${c||''}">${esc(t)}</div>`:''}
async function nsend(uids,title,body){const {data,error}=await sb.rpc('notify_send',{uids,baslik:title,mesaj:body});if(error)throw error;return data||0}
/* telefon bildirimi durumu işareti */
const pushOn=u=>!!(PUSHN&&PUSHN.has(u.id));
function pushB(u){if(PUSHERR||!PUSHN)return'';const n=PUSHC[u.id]||0;
  return n?`<span class="pb on" title="Telefon bildirimi açık · ${n} cihaz" aria-label="Telefon bildirimi açık">📲</span>`:`<span class="pb" title="Telefon bildirimi kapalı" aria-label="Telefon bildirimi kapalı">📵</span>`}
const BGRP={pushyok:u=>!pushOn(u),pushvar:u=>pushOn(u),yuksek:u=>u.d&&u.d.fr>=15,anketyok:u=>!u.d,bugunyok:u=>!(u.L[TODAY]&&(u.L[TODAY].items||[]).length),pasif7:u=>u.act7===0};
function bfilter(){const q=$('#bQ').value.trim().toLocaleLowerCase('tr-TR'),g=BGRP[$('#bR').value];
  return USERS.filter(u=>(!g||g(u))&&(!q||(u.ad||'').toLocaleLowerCase('tr-TR').includes(q)||(u.email||'').toLowerCase().includes(q)))
    .sort((a,b)=>(a.ad||a.email||'').localeCompare(b.ad||b.email||'','tr'))}
function bpick(){[...SEL].forEach(id=>{if(!USERS.some(u=>u.id===id))SEL.delete(id)});
  const box=$('#bList'),st=box.scrollTop,L=bfilter();
  box.innerHTML=L.length?L.map(u=>{const r=u.d?riskLvl(u.d.fr):null;return `<label class="bu"><input type="checkbox" data-bu="${esc(u.id)}"${SEL.has(u.id)?' checked':''}><span class="av">${avatar(u)}</span><span><b>${esc(u.ad||'İsimsiz')} ${pushB(u)}</b><small>${esc(u.email||'')}</small></span>${r?`<span class="badge ${r[1]}">${r[0]}</span>`:'<span class="badge b-n">Anket yok</span>'}</label>`}).join(''):'<p class="empty">Bu aramaya uyan üye yok.</p>';
  box.scrollTop=st;
  $$('#bList [data-bu]').forEach(c=>c.onchange=()=>{c.checked?SEL.add(c.dataset.bu):SEL.delete(c.dataset.bu);bchips()});
  bchips()}
function bchips(){const ids=[...SEL],n=ids.length;$('#bCnt').textContent=n?`${n} üye seçildi`:'Seçilen yok';
  $('#bChips').innerHTML=ids.slice(0,12).map(id=>`<button type="button" class="bchip" data-bc="${esc(id)}" aria-label="${esc(nname(id))} seçimini kaldır">${esc(nname(id))}<i aria-hidden="true">✕</i></button>`).join('')+(n>12?`<span class="k">+${n-12} kişi</span>`:'');
  $$('[data-bc]').forEach(b=>b.onclick=()=>{SEL.delete(b.dataset.bc);bpick()});
  $('#bS').textContent=n>1?`${n} üyeye gönder`:'Gönder'}
function bgroups(N){const G=new Map();N.forEach(x=>{const k=x.created_at+'|'+x.title;let g=G.get(k);if(!g){g={k,title:x.title,body:x.body,at:x.created_at,rows:[]};G.set(k,g)}g.rows.push(x)});return[...G.values()]}
function blist(){if(VIEW!=='b')return;pset();
  if(NOTERR){$('#bk').innerHTML='';$('#bList').innerHTML='';$('#bH').innerHTML=`<div class="card"><p class="empty">${NOTERR==='setup'?NSET:esc('Bildirimler alınamadı: '+NOTERR)}</p></div>`;$('#bS').disabled=true;return}
  $('#bS').disabled=false;bpick();
  const N=NOTIFS||[],m30=Date.now()-30*864e5,R=N.filter(x=>new Date(x.created_at).getTime()>=m30),rd=R.filter(x=>x.read_at).length;
  $('#bk').innerHTML=[['Gönderilen (30 gün)',fmt(R.length)],['Okunma oranı',R.length?'%'+Math.round(rd/R.length*100):'–'],['Okunmamış',fmt(N.filter(x=>!x.read_at).length)],['Bildirim alan üye',fmt(new Set(R.map(x=>x.user_id)).size)]]
    .map(([n,v])=>`<div class="card kpi"><span class="k">${n}</span><strong>${v}</strong></div>`).join('');
  const G=bgroups(N);
  $('#bH').innerHTML=G.length?`<p class="k" style="margin:4px 0 10px;font-weight:600">GÖNDERİLENLER</p>`+G.slice(0,60).map((g,i)=>{const r=g.rows.filter(x=>x.read_at).length,n=g.rows.length,op=BOPEN.has(g.k);
    return `<div class="card bn"><div class="bnh"><div><h3>${esc(g.title)}</h3><span class="k">${new Date(g.at).toLocaleString('tr-TR',{day:'numeric',month:'long',hour:'2-digit',minute:'2-digit'})} · ${ago(g.at)}</span></div><span class="badge ${r===n?'b-ok':r?'b-warn':'b-n'}">${n===1?(r?'Okundu':'Okunmadı'):`${r} / ${n} okudu`}</span></div>
     <p class="bnb">${esc(g.body)}</p>
     <div class="bnm"><button class="btn sec" style="${SBTN}" data-bo="${i}">${op?'Alıcıları gizle':n===1?esc(nname(g.rows[0].user_id)):'Alıcılar ('+n+')'}</button><button class="btnx" data-bx="${i}">Geri çek</button></div>
     ${op?`<div class="bnr">${g.rows.map(x=>{const u=USERS.find(y=>y.id===x.user_id);return `<div class="it${u?' kpu':''}" ${u?`data-uid="${esc(u.id)}" role="button" tabindex="0"`:''}><span class="who"><span class="av">${u?avatar(u):'?'}</span><span><b>${esc(nname(x.user_id))}</b><small>${esc(u&&u.email||'')}</small></span></span><span class="k" style="white-space:nowrap">${x.read_at?'Okudu · '+ago(x.read_at):'Okumadı'}</span></div>`}).join('')}</div>`:''}</div>`}).join('')
    :'<div class="card"><p class="empty">Henüz bildirim gönderilmedi. Soldan alıcı seçip ilk bildirimi gönderin.</p></div>';
  $$('[data-bo]').forEach(b=>b.onclick=()=>{const k=G[+b.dataset.bo].k;BOPEN.has(k)?BOPEN.delete(k):BOPEN.add(k);blist()});
  $$('#bH [data-uid]').forEach(b=>{b.onclick=()=>detail(b.dataset.uid);b.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();detail(b.dataset.uid)}}});
  $$('[data-bx]').forEach(b=>b.onclick=async()=>{const g=G[+b.dataset.bx];if(!g)return;
    if(!confirm(`"${g.title}" bildirimi${g.rows.length>1?' '+g.rows.length+' üyeden':''} geri çekilsin mi? Üyenin bildirim listesinden kaldırılır.`))return;
    const {error}=await sb.from('notifications').delete().in('id',g.rows.map(x=>x.id));if(error)return alert(error.message);load()})}
/* hazır mesajlar */
const TPL0=[
  {i:'💧',n:'Su içme',t:'Su içmeyi unutma 💧',b:'Bir bardak su içme zamanı. Gün boyunca 8–10 bardak hedefle; suyunu uygulamaya eklemeyi unutma.',g:''},
  {i:'⚖️',n:'Tartılma',t:'Tartılma zamanı ⚖️',b:'Sabah, aç karnına ve tuvaletten sonra tartıl; kilonu uygulamaya gir. Her gün aynı saatte tartılmak en doğru sonucu verir.',g:''},
  {i:'📝',n:'Kayıt girmedin',t:'Bugün henüz kayıt girmedin 📝',b:'Öğünlerini ve suyunu birkaç saniyede ekleyebilirsin. Düzenli kayıt hedefine daha hızlı ulaştırır.',g:'bugunyok'},
  {i:'🔙',n:'Seni özledik',t:'Seni özledik 👋',b:'Birkaç gündür kayıt girmedin. Kaldığın yerden devam etmek için bugün tek bir öğün eklemen yeterli.',g:'pasif7'},
  {i:'📋',n:'Anketi doldur',t:'Anketini tamamla 📋',b:'Kısa anketi doldurursan kalori hedefin ve yemek önerilerin sana göre ayarlanır. 2 dakika sürer.',g:'anketyok'},
  {i:'🥗',n:'Öğün',t:'Öğün vakti 🥗',b:'Tabağının yarısını sebzeyle doldur, proteini atlama. Yediklerini uygulamaya eklemeyi unutma.',g:''},
  {i:'🚶',n:'Hareket',t:'Biraz hareket 🚶',b:'Uzun süre oturduysan 10 dakikalık kısa bir yürüyüş yap. Adımların ve egzersizin hedefine sayılır.',g:''},
  {i:'🏃',n:'Koşu yarın',t:'Koşu yarın 🏃',b:'Yarınki kulüp koşusunu unutma. Rahat ayakkabını ve suyunu al, üye kartını göstermeyi unutma.',g:''},
  {i:'😴',n:'Uyku',t:'İyi uykular 😴',b:'Düzenli 7–8 saat uyku iştahı ve kilo kontrolünü destekler. Ekranları yatmadan önce bırakmayı dene.',g:''},
  {i:'🎉',n:'Tebrik',t:'Harika gidiyorsun 🎉',b:'Bu haftaki düzenin için tebrikler! Küçük adımlar büyük sonuçlar getirir, böyle devam.',g:''}];
const GRPN={bugunyok:'Bugün kayıt girmemiş',pasif7:'7 gündür kayıt yok',anketyok:'Anketi doldurmamış'};
function tdraw(){const box=$('#tList');if(!box)return;const all=[...TPL0.map((x,i)=>({...x,k:'h'+i})),...TPLS.map((x,i)=>({...x,i:'⭐',k:'o'+i,own:i}))];
  box.innerHTML=all.map(x=>`<button type="button" class="tch${TSEL===x.k?' on':''}" data-tk="${x.k}" title="${esc(x.t)}">${x.i} ${esc(x.n)}${x.own!=null?`<span class="tx" data-td="${x.own}" role="button" aria-label="${esc(x.n)} şablonunu sil">×</span>`:''}</button>`).join('');
  $$('#tList [data-tk]').forEach(b=>b.onclick=e=>{if(e.target.closest('[data-td]'))return;const x=all.find(y=>y.k===b.dataset.tk);
    const T=$('#bT'),B=$('#bB');if((T.value.trim()||B.value.trim())&&(T.value!==x.t||B.value!==x.b)&&!confirm('Yazdığınız başlık ve mesaj, seçtiğiniz hazır mesajla değiştirilsin mi?'))return;
    T.value=x.t;B.value=x.b;$('#bBn').textContent=x.b.length+' / 600';TSEL=x.k;tdraw();
    if(x.g&&$('#bR').value!==x.g){$('#bR').value=x.g;bpick();bmsg(`Liste "${GRPN[x.g]}" üyelerine göre süzüldü. "Tümünü seç" ile hepsini ekleyebilirsiniz.`,'info')}else bmsg('')});
  const on=box.querySelector('.on');if(on)try{box.scrollTo({left:on.offsetLeft-box.clientWidth/2+on.clientWidth/2,behavior:'smooth'})}catch(e){}
  $$('#tList [data-td]').forEach(b=>b.onclick=async e=>{e.stopPropagation();const i=+b.dataset.td,x=TPLS[i];if(!x||!confirm(`"${x.n}" hazır mesajı silinsin mi?`))return;
    const nx=TPLS.filter((_,j)=>j!==i);if(await tsave(nx)){TPLS=nx;TSEL=null;tdraw()}})}
async function tsave(v){const {error}=await sb.from('app_settings').upsert({key:'sablonlar',value:v,updated_at:new Date().toISOString()});if(error){alert('Kaydedilemedi: '+error.message);return false}return true}
$('#tSave').onclick=async()=>{const t=$('#bT').value.trim(),b=$('#bB').value.trim();if(!t||!b)return bmsg('Kaydetmek için önce başlık ve mesajı yazın.');
  if(TPLS.length>=30)return bmsg('En fazla 30 hazır mesaj kaydedilebilir; birini silin.');
  let n=prompt('Hazır mesaja kısa bir ad verin (ör. Pazar tartısı):',t.replace(/[^\p{L}\p{N} ]/gu,'').trim().slice(0,20));if(n==null)return;n=n.trim().slice(0,24);if(!n)return;
  const nx=[...TPLS,{n,t,b}];if(await tsave(nx)){TPLS=nx;TSEL='o'+(nx.length-1);tdraw();bmsg(`"${n}" hazır mesajlara eklendi.`,'info')}};
$('#bT').addEventListener('input',()=>{if(TSEL){TSEL=null;tdraw()}});
$('#bQ').addEventListener('input',bpick);$('#bR').addEventListener('input',bpick);
$('#bAll').onclick=()=>{bfilter().forEach(u=>SEL.add(u.id));bpick()};
$('#bNone').onclick=()=>{SEL.clear();bpick()};
$('#bB').addEventListener('input',()=>{if(TSEL){TSEL=null;tdraw()}$('#bBn').textContent=$('#bB').value.length+' / 600'});
$('#bF').onsubmit=async e=>{e.preventDefault();const t=$('#bT').value.trim(),m=$('#bB').value.trim(),ids=[...SEL];
  if(!ids.length)return bmsg('En az bir alıcı seçin.');if(!t)return bmsg('Bir başlık yazın.');if(!m)return bmsg('Mesajı yazın.');
  if(ids.length>500)return bmsg('Tek seferde en fazla 500 üyeye gönderilebilir.');
  if(ids.length>1&&!confirm(`Bu bildirim ${ids.length} üyeye gönderilsin mi?`))return;
  const b=$('#bS');b.disabled=true;
  try{const n=await nsend(ids,t,m),pj=$('#bPush').checked?await pushSend({uids:ids,title:t,body:m,url:'/?a=bildirim'}):null;$('#bT').value='';$('#bB').value='';$('#bBn').textContent='0 / 600';SEL.clear();TSEL=null;tdraw();bmsg(`Bildirim ${n} üyeye gönderildi.`+pushTxt(pj),'info');await load()}
  catch(err){bmsg('Gönderilemedi: '+(err.message||err))}b.disabled=false};
function dnotes(u){if(NOTERR)return `<h3>Bildirimler</h3><p class="k">${NOTERR==='setup'?NSET:esc(NOTERR)}</p>`;
  const M=(NOTIFS||[]).filter(x=>x.user_id===u.id);
  return `<div class="bnh" style="align-items:center"><h3 style="margin:0">Bildirimler</h3><span style="display:flex;gap:6px"><button class="btn sec" style="${SBTN}" id="dnC">Mesajlaş</button><button class="btn sec" style="${SBTN}" id="dnT">Bildirim yaz</button></span></div>
   <form class="dnf" id="dnF" hidden novalidate><input id="dnTi" maxlength="80" placeholder="Başlık" aria-label="Bildirim başlığı"><textarea id="dnB" rows="3" maxlength="600" placeholder="${esc((u.ad||'Üye').split(' ')[0])} için mesajınız" aria-label="Bildirim mesajı"></textarea><div id="dnM"></div><button class="btn" type="submit">Gönder</button></form>
   ${M.length?M.slice(0,8).map(x=>`<div class="it dni"><span><b style="font-weight:600">${esc(x.title)}</b> <span class="k">${esc(x.body.length>90?x.body.slice(0,90)+'…':x.body)}</span></span><span class="k">${ago(x.created_at)} · ${x.read_at?'<span style="color:var(--ok)">okundu</span>':'okunmadı'}</span></div>`).join(''):'<p class="k" style="margin-top:6px">Bu üyeye henüz bildirim gönderilmedi.</p>'}`}
function dnBind(u){const c=$('#dnC');if(c)c.onclick=()=>{closeD();sopen(u.id)};const t=$('#dnT');if(!t)return;
  t.onclick=()=>{const f=$('#dnF');f.hidden=!f.hidden;t.textContent=f.hidden?'Bildirim yaz':'Vazgeç';if(!f.hidden)$('#dnTi').focus()};
  $('#dnF').onsubmit=async e=>{e.preventDefault();const ti=$('#dnTi').value.trim(),m=$('#dnB').value.trim(),msg=x=>{$('#dnM').innerHTML=x?`<div class="gmsg">${esc(x)}</div>`:''};
    if(!ti)return msg('Bir başlık yazın.');if(!m)return msg('Mesajı yazın.');const b=e.target.querySelector('.btn');b.disabled=true;
    try{await nsend([u.id],ti,m);if(PUSHSET.bildirim)pushSend({uids:[u.id],title:ti,body:m,url:'/?a=bildirim'});await load();const box=$('#dN');if(box){box.innerHTML=dnotes(u);dnBind(u);box.querySelector('.bnh').insertAdjacentHTML('afterend','<div class="gmsg info" style="margin:8px 0 0">Bildirim gönderildi.</div>')}}
    catch(err){b.disabled=false;msg('Gönderilemedi: '+(err.message||err))}}}
/* üyelik avantajları (anlaşmalı yerler) */
function amsg(t,c){$('#aM').innerHTML=t?`<div class="gmsg ${c||''}">${esc(t)}</div>`:''}
function alist(){if(VIEW!=='a')return;
  if(PERR){$('#ak').innerHTML='';$('#aL').innerHTML=`<div class="card"><p class="empty">${PERR==='setup'?'Avantajlar için veritabanı güncellemesi gerekiyor: Supabase SQL Editor\'de <b>supabase/008_avantajlar.sql</b> dosyasını çalıştırın.':esc(PERR)}</p></div>`;$('#aSave').disabled=true;return}
  $('#aSave').disabled=false;const P=PARTNERS||[];
  $('#ak').innerHTML=[['Anlaşmalı yer',P.length],['Yayında',P.filter(p=>p.active).length],['Kategori',new Set(P.map(p=>p.category)).size],['Taslak',P.filter(p=>!p.active).length]].map(([n,v])=>`<div class="card kpi"><span class="k">${n}</span><strong>${v}</strong></div>`).join('');
  $('#aL').innerHTML=P.length?P.map(p=>`<div class="card ke${p.active?'':' off'}"><div class="keh" style="grid-template-columns:minmax(0,1fr) auto"><div><h3>${esc(p.name)}</h3><span class="k">${esc(p.category)}${p.address?' · '+esc(p.address):''}</span></div><span class="badge ${p.active?'b-ok':'b-n'}">${esc(p.discount)}</span></div>
    ${p.note?`<p class="k" style="margin:0">${esc(p.note)}</p>`:''}
    <div class="kb"><button class="btn sec" data-ae="${p.id}">Düzenle</button><button class="btn sec" data-aa="${p.id}">${p.active?'Yayından kaldır':'Yayına al'}</button><button class="btn sec dg" data-ad="${p.id}">Sil</button></div></div>`).join('')
    :'<div class="card"><p class="empty">Henüz anlaşmalı yer yok. Soldaki formdan ilkini ekleyin.</p></div>';
  $$('[data-ae]').forEach(b=>b.onclick=()=>aedit(P.find(x=>x.id===+b.dataset.ae)));
  $$('[data-aa]').forEach(b=>b.onclick=async()=>{const p=P.find(x=>x.id===+b.dataset.aa);const {error}=await sb.from('partners').update({active:!p.active}).eq('id',p.id);if(error)return alert(error.message);load()});
  $$('[data-ad]').forEach(b=>b.onclick=async()=>{const p=P.find(x=>x.id===+b.dataset.ad);if(!confirm(`"${p.name}" silinsin mi?`))return;const {error}=await sb.from('partners').delete().eq('id',p.id);if(error)return alert(error.message);if(AEDIT===p.id)aedit(null);load()})}
function aedit(p){AEDIT=p?p.id:null;$('#aFT').textContent=p?'Anlaşmalı yeri düzenle':'Yeni anlaşmalı yer';$('#aSave').textContent=p?'Kaydet':'Ekle';$('#aCancel').hidden=!p;amsg('');
  $('#aName').value=p?p.name:'';$('#aDisc').value=p?p.discount:'';$('#aCat').value=p?p.category:'Spor';$('#aAddr').value=p&&p.address||'';$('#aMap').value=p&&p.map_url||'';$('#aNote').value=p&&p.note||'';$('#aSort').value=p?p.sort:0;$('#aAct').checked=p?p.active:true;
  if(p)$('#aF').scrollIntoView({behavior:'smooth',block:'start'})}
$('#aCancel').onclick=()=>aedit(null);
$('#aF').onsubmit=async e=>{e.preventDefault();const name=$('#aName').value.trim(),discount=$('#aDisc').value.trim(),map=$('#aMap').value.trim();
  if(name.length<2)return amsg('İşletme adını yazın.');if(!discount)return amsg('İndirimi yazın (ör. %15 indirim).');if(map&&!/^https:\/\//.test(map))return amsg('Harita bağlantısı https:// ile başlamalı.');
  const row={name,discount,category:$('#aCat').value,address:$('#aAddr').value.trim()||null,map_url:map||null,note:$('#aNote').value.trim()||null,sort:Math.max(0,Math.min(999,+$('#aSort').value||0)),active:$('#aAct').checked};
  const b=$('#aSave');b.disabled=true;const {error}=AEDIT?await sb.from('partners').update(row).eq('id',AEDIT):await sb.from('partners').insert(row);b.disabled=false;
  if(error)return amsg('Kaydedilemedi: '+error.message);const was=AEDIT;aedit(null);amsg(was?'Güncellendi.':'Eklendi. /avantajlar sayfasında görünür.','info');load()};
/* destek sohbetleri (yetkiliyle görüş) */
function ssetData(r){if(r.error){SUPM=null;SERR=/support_messages|relation|schema cache|does not exist/i.test(r.error.message||'')?'setup':r.error.message}else{SUPM=(r.data||[]).slice().sort((a,b)=>a.id-b.id);SERR='';slive()}stab()}
function sthreads(){const T=new Map();(SUPM||[]).forEach(m=>{let t=T.get(m.user_id);if(!t){t={uid:m.user_id,msgs:[],un:0};T.set(m.user_id,t)}t.msgs.push(m);if(!m.from_admin&&!m.read_at)t.un++});
  return[...T.values()].map(t=>({...t,last:t.msgs[t.msgs.length-1]})).sort((a,b)=>b.last.id-a.last.id)}
function stab(){const n=(SUPM||[]).filter(m=>!m.from_admin&&!m.read_at).length,b=$('#sTab');if(b)b.innerHTML='Destek'+(n?`<em>${n>99?'99+':n}</em>`:'')}
async function sload(){const r=await sb.from('support_messages').select('id,user_id,from_admin,body,created_at,read_at').order('id',{ascending:false}).limit(3000);ssetData(r);slist()}
function spoll(){clearInterval(SPT);if(VIEW==='s')SPT=setInterval(()=>{if(!document.hidden&&VIEW==='s')sload()},SRT?20000:5000)}
function slive(){if(SRT||!sb.channel)return;try{SRT=sb.channel('dt-destek-admin').on('postgres_changes',{event:'INSERT',schema:'public',table:'support_messages'},()=>sload()).subscribe()}catch(e){SRT=null}}
function slist(){if(VIEW!=='s')return;
  if(SERR){$('#sThreads').innerHTML='';$('#sConv').innerHTML=`<p class="empty">${SERR==='setup'?'Destek için veritabanı güncellemesi gerekiyor: Supabase SQL Editor\'de <b>supabase/009_destek.sql</b> dosyasını çalıştırın.':esc(SERR)}</p>`;return}
  slive();const q=($('#sq').value||'').trim().toLocaleLowerCase('tr-TR');
  const T=sthreads().filter(t=>{const u=USERS.find(x=>x.id===t.uid)||{};return !q||(u.ad||'').toLocaleLowerCase('tr-TR').includes(q)||(u.email||'').toLowerCase().includes(q)});
  $('#sThreads').innerHTML=T.length?T.map(t=>{const u=USERS.find(x=>x.id===t.uid)||{ad:'Silinmiş üye'};
    return `<button class="stt" data-st="${esc(t.uid)}" aria-current="${t.uid===SSEL}"><span class="av">${avatar(u)}</span><span><b>${esc(u.ad||u.email||'İsimsiz')}</b><small>${t.last.from_admin?'Siz: ':''}${esc(t.last.body)}</small></span><span><i>${ago(t.last.created_at)}</i>${t.un?`<br><em>${t.un}</em>`:''}</span></button>`}).join('')
    :'<p class="empty">Henüz mesaj yok. Üyeler uygulamada "Yetkiliyle görüş"ten yazınca burada görünür.</p>';
  $$('[data-st]').forEach(b=>b.onclick=()=>sopen(b.dataset.st));
  if(SSEL)sconv()}
$('#sq').addEventListener('input',slist);
async function sopen(uid){SSEL=uid;if(VIEW!=='s'){$$('.seg button').forEach(x=>{if(x.dataset.v==='s')x.click()})}slist();
  const un=(SUPM||[]).some(m=>m.user_id===uid&&!m.from_admin&&!m.read_at);
  if(un){await sb.rpc('support_read',{uid});(SUPM||[]).forEach(m=>{if(m.user_id===uid&&!m.from_admin&&!m.read_at)m.read_at=new Date().toISOString()});stab();slist()}
  const c=$('#sConv');if(c&&innerWidth<900)c.scrollIntoView({behavior:'smooth',block:'start'});
  const t=$('#sIn');if(t&&innerWidth>=900)t.focus()}
function sconv(){const box=$('#sConv'),uid=SSEL,u=USERS.find(x=>x.id===uid)||{ad:'Silinmiş üye'},M=(SUPM||[]).filter(m=>m.user_id===uid);
  const old=$('#sBody'),near=!old||old.scrollHeight-old.scrollTop-old.clientHeight<80,draft=$('#sIn')?$('#sIn').value:'';
  let out='',pd='';M.forEach(m=>{const t=new Date(m.created_at),dk=iso(t);if(dk!==pd){out+=`<span class="sday">${esc(dayH(m.created_at))}</span>`;pd=dk}
    out+=`<div class="sm${m.from_admin?' adm':''}"><div class="bb">${esc(m.body)}</div><time>${tm(m.created_at)}${m.from_admin?(m.read_at?' · görüldü':''):''}</time></div>`});
  box.innerHTML=`<div class="sch"><button class="av" data-uid="${esc(uid)}" style="border:0;cursor:pointer">${avatar(u)}</button><div style="min-width:0"><b>${esc(u.ad||'İsimsiz')}</b><div class="k">${esc(u.email||'')}${u.id?' · '+memberCode(u.id):''}</div></div></div>
    <div class="sbody" id="sBody">${out||'<p class="empty">Mesaj yok.</p>'}</div>
    <form class="sform" id="sForm"><textarea id="sIn" rows="1" maxlength="1000" placeholder="${esc((u.ad||'Üye').split(' ')[0])} için yanıt yazın" title="Enter gönderir, Shift+Enter yeni satır"></textarea><button class="btn" type="submit">Gönder</button></form>`;
  $('#sIn').value=draft;const b=$('#sBody');if(near)b.scrollTop=b.scrollHeight;
  const hb=box.querySelector('[data-uid]');if(hb&&USERS.find(x=>x.id===uid))hb.onclick=()=>detail(uid);
  $('#sIn').addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.shiftKey&&!e.isComposing){e.preventDefault();$('#sForm').requestSubmit()}});
  $('#sForm').onsubmit=async e=>{e.preventDefault();const v=$('#sIn').value.trim();if(!v)return;$('#sIn').value='';
    const {data,error}=await sb.rpc('support_reply',{uid,mesaj:v});if(error||data!=='ok'){$('#sIn').value=v;return alert(error?error.message:'Gönderilemedi: '+data)}
    if(PUSHSET.destek)pushSend({uids:[uid],title:'Yetkili yanıt verdi',body:v,url:'/?a=destek',tag:'destek'});
    await sload();const bb=$('#sBody');if(bb)bb.scrollTop=bb.scrollHeight}}
$('#dscrim').onclick=closeD;document.addEventListener('keydown',e=>{if(e.key==='Escape')closeD()});

$('#csv').onclick=()=>{if(VIEW==='l')return logCsv();const h=['Ad','E-posta','Kayıt','Son aktivite','Yaş','Cinsiyet','Boy','Kilo','Bel','VKİ','FINDRISC','Risk','Hedef kcal','Bugün kcal','7 gün ort. kcal','Aktif gün (7)','KVKK onayı'];
  const r=USERS.map(u=>{const d=u.d;return[u.ad,u.email,u.created_at,u.last,d?d.yas:'',d?(d.cins==='e'?'E':'K'):'',d?d.boy:'',d?d.kilo:'',d&&d.bel?d.bel:'',d?d.vki.toFixed(1):'',d?d.fr:'',u.risk,d&&!d.stop?d.hedef:'',u.today,u.avg7,u.act7,u.kvkk_onay?'Evet':'Hayır']});
  const cell=v=>{let s=String(v??'');if(/^[=+\-@]/.test(s))s="'"+s;return /[";\n]/.test(s)?'"'+s.replace(/"/g,'""')+'"':s};
  const csv='﻿'+[h,...r].map(x=>x.map(cell).join(';')).join('\n');
  const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([csv],{type:'text/csv;charset=utf-8'}));a.download=`dengetarti-uyeler-${TODAY}.csv`;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)};

function logCsv(){const L=lfilter(),cell=v=>{let s=String(v??'');if(/^[=+\-@]/.test(s))s="'"+s;return /[";\n]/.test(s)?'"'+s.replace(/"/g,'""')+'"':s};
  const rows=[['Zaman','Ad','E-posta','Etkinlik','Ayrıntı'],...L.map(l=>[new Date(l.created_at).toLocaleString('tr-TR'),l.ad,l.email,(ACTS[l.action]||[l.action])[0],l.detail])];
  const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['\ufeff'+rows.map(r=>r.map(cell).join(';')).join('\n')],{type:'text/csv;charset=utf-8'}));a.download=`dengetarti-etkinlik-${TODAY}.csv`;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)}
/* ana ekrana ekleme (yönetim paneli ayrı bir uygulama olarak kurulur) */
let BIP=null;const standalone=()=>matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;
const isIOS=()=>/iphone|ipad|ipod/i.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
function instShow(){$('#inst').hidden=standalone()||(!BIP&&!isIOS()&&!/Android/i.test(navigator.userAgent))}
addEventListener('beforeinstallprompt',e=>{e.preventDefault();BIP=e;instShow()});
addEventListener('appinstalled',()=>{BIP=null;instShow();$('#imod').hidden=true});
$('#inst').onclick=()=>{if(BIP){BIP.prompt();BIP.userChoice.then(()=>{BIP=null;instShow()});return}
  const sh='<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="vertical-align:-3px"><path d="M12 3v12M8 7l4-4 4 4"/><path d="M6 11H5v10h14V11h-1"/></svg>';
  $('#imB').innerHTML=isIOS()?`<ol><li><span>1</span><p style="margin:0">Safari'de ${sh} <b>Paylaş</b>'a dokunun.</p></li><li><span>2</span><p style="margin:0"><b>Ana Ekrana Ekle</b>'yi seçin.</p></li><li><span>3</span><p style="margin:0">Sağ üstte <b>Ekle</b>. Simgenin adı <b>DT Yönetim</b> olur; üyelerin DengeTartı uygulamasından ayrıdır.</p></li></ol>`
    :`<ol><li><span>1</span><p style="margin:0">Tarayıcı menüsünü (⋮) açın.</p></li><li><span>2</span><p style="margin:0"><b>Ana ekrana ekle</b> ya da <b>Uygulamayı yükle</b>'yi seçin.</p></li></ol><p class="k" style="margin:10px 0 0">Simgeye basılı tutunca Destek, Bildirim ve Koşu kısayolları çıkar.</p>`;
  $('#imod').hidden=false};
$$('[data-ic]').forEach(b=>b.onclick=()=>{$('#imod').hidden=true});
/* şifre değiştirme */
function pwm(t,ok){const m=$('#pwM');m.innerHTML=t?`<div class="gmsg${ok?' ok':''}">${esc(t)}</div>`:''}
$('#pw').onclick=()=>{$('#pwF').reset();pwm('');$('#pwmod').hidden=false;setTimeout(()=>$('#pw0').focus(),50)};
$$('[data-pc]').forEach(b=>b.onclick=()=>{$('#pwmod').hidden=true});
$('#pwS').onchange=e=>['pw0','pw1','pw2'].forEach(i=>$('#'+i).type=e.target.checked?'text':'password');
$('#pwR').onclick=async()=>{const {data}=await sb.auth.getUser(),em=data&&data.user&&data.user.email;if(!em)return pwm('Oturum bulunamadı, yeniden giriş yapın.');
  const {error}=await sb.auth.resetPasswordForEmail(em,{redirectTo:location.origin+'/'});pwm(error?error.message:em+' adresine sıfırlama bağlantısı gönderildi.',!error)};
$('#pwF').onsubmit=async e=>{e.preventDefault();const a=$('#pw0').value,b=$('#pw1').value,c=$('#pw2').value;
  if(!a)return pwm('Mevcut şifrenizi girin.');if(b.length<8)return pwm('Yeni şifre en az 8 karakter olmalı.');if(b!==c)return pwm('Yeni şifreler birbiriyle aynı değil.');if(a===b)return pwm('Yeni şifre eskisinden farklı olmalı.');
  const bt=$('#pwK');bt.disabled=true;pwm('');
  try{const {data}=await sb.auth.getUser(),em=data&&data.user&&data.user.email;if(!em)throw new Error('Oturum bulunamadı, yeniden giriş yapın.');
    const r1=await sb.auth.signInWithPassword({email:em,password:a});if(r1.error)throw new Error(/Invalid login/i.test(r1.error.message)?'Mevcut şifre hatalı.':r1.error.message);
    const {error}=await sb.auth.updateUser({password:b});if(error)throw new Error(/same|different/i.test(error.message)?'Yeni şifre eskisinden farklı olmalı.':/weak|short|characters/i.test(error.message)?'Şifre yeterince güçlü değil.':error.message);
    $('#pwF').reset();pwm('Şifreniz değiştirildi. Yeni şifre DengeTartı uygulamasında da geçerli.',true);setTimeout(()=>{$('#pwmod').hidden=true},1800)}
  catch(err){pwm(err.message||String(err))}bt.disabled=false};
instShow();
if('serviceWorker' in navigator&&location.protocol==='https:')navigator.serviceWorker.register('/sw.js').catch(()=>{});
boot();
}
