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
  d.hk=hk;const diff=hk-d.kilo;d.yon=diff<-0.5?'ver':diff>0.5?'al':'koru';d.hiz=+d.hiz||0.5;const daily=d.hiz*7700/7;
  if(d.yon==='ver'){d.exGoal=Math.min(400,Math.max(150,Math.round(daily*.4/10)*10));d.hedef=Math.max(floor,Math.round((d.tdee-daily)/10)*10);d.amac='Kilo vermek'}
  else if(d.yon==='al'){d.exGoal=200;d.hedef=Math.round((d.tdee+Math.min(500,daily))/10)*10;d.amac='Kilo almak'}
  else{d.exGoal=Math.max(200,Math.round(d.tdee*.12/10)*10);d.hedef=Math.round(d.tdee/10)*10;d.amac='Kiloyu korumak'}
  d.gunluk=d.yon==='ver'?Math.round(d.tdee-d.hedef):d.yon==='al'?Math.round(d.hedef-d.tdee):0;
  d.hafta=d.yon==='koru'||d.gunluk<=0?0:Math.ceil(Math.abs(diff)*7700/(d.gunluk*7));
  if(d.hafta){const b=new Date();b.setDate(b.getDate()+d.hafta*7);d.bitis=b.toLocaleDateString('tr-TR',{month:'long',year:'numeric'})}
  d.yavas=d.yon==='ver'&&d.gunluk<daily*.9;d.hizEx=d.yon==='ver'?Math.round((d.gunluk+d.exGoal)*7/7700*100)/100:0;return d}

const AILE={kalp:'Erken yaşta kalp hastalığı',htn:'Yüksek tansiyon',kol:'Yüksek kolesterol',inme:'İnme',obez:'Obezite'};
const TER={vej:'Et yemiyor',balik:'Balık tüketmiyor',sut:'Süt ürünü tüketmiyor'};
const okImg=u=>typeof u==='string'&&/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(u);
const ini=u=>(u.ad||u.email||'?').trim().split(/\s+/).map(w=>w[0]).slice(0,2).join('').toLocaleUpperCase('tr-TR');
const avatar=u=>okImg(u.avatar)?`<img src="${u.avatar}" alt="">`:esc(ini(u));
function ago(t){if(!t)return'–';const s=(Date.now()-new Date(t))/1000;if(s<60)return'az önce';if(s<3600)return Math.floor(s/60)+' dk önce';if(s<86400)return Math.floor(s/3600)+' saat önce';const d=Math.floor(s/86400);return d===1?'dün':d+' gün önce'}
const dt=t=>t?new Date(t).toLocaleDateString('tr-TR',{day:'numeric',month:'short',year:'numeric'}):'–';

/* bağlantı */
const CFG=window.DT_CONFIG||{};
const sb=CFG.SUPABASE_URL&&window.supabase?window.supabase.createClient(CFG.SUPABASE_URL,CFG.SUPABASE_ANON_KEY):null;
function gate(title,sub,msg,cls,form){$('#gate').hidden=false;$('#dash').hidden=true;$('#gT').textContent=title;$('#gS').textContent=sub;$('#gF').hidden=!form;
  $('#gM').innerHTML=msg?`<div class="gmsg ${cls||''}">${esc(msg)}</div>`:'';$('#out').hidden=form;$('#ref').hidden=true}
$('#gF').onsubmit=async e=>{e.preventDefault();const em=$('#gE').value.trim(),pw=$('#gP').value;if(!em||!pw)return gate('Yönetim paneli','Yalnızca yetkili proje ekibi girebilir.','E-posta ve şifrenizi girin.','',true);
  const b=e.target.querySelector('.btn');b.disabled=true;const {error}=await sb.auth.signInWithPassword({email:em,password:pw});b.disabled=false;$('#gP').value='';
  if(error)return gate('Yönetim paneli','Yalnızca yetkili proje ekibi girebilir.',error.message==='Invalid login credentials'?'E-posta veya şifre hatalı.':error.message,'',true);boot()};
$('#out').onclick=async()=>{await sb.auth.signOut();USERS=[];gate('Yönetim paneli','Yalnızca yetkili proje ekibi girebilir.','','',true)};

/* veri */
let USERS=[],LOGS=null,LOGERR='',timer=null,VIEW='u',LMAX=200;
const ACTS={kayit:['Kayıt oldu','oturum'],acilis:['Uygulamayı açtı','oturum'],yetki:['Yetki değişikliği','profil'],giris:['Giriş yaptı','oturum'],cikis:['Çıkış yaptı','oturum'],hesap_silindi:['Hesabını sildi','oturum'],
  yemek_ekle:['Yemek ekledi','beslenme'],yemek_sil:['Yemek sildi','beslenme'],su:['Su','beslenme'],menu:['Plan menüsü','beslenme'],
  egz_ekle:['Egzersiz ekledi','egzersiz'],egz_sil:['Egzersiz sildi','egzersiz'],adim:['Adım ekledi','egzersiz'],
  anket:['Anket','vucut'],kilo:['Kilo kaydı','vucut'],foto:['Profil fotoğrafı','profil'],ad:['Ad değişikliği','profil'],takvim:['Takvime aktardı','profil'],pwa:['Ana ekrana ekledi','profil']};
const GCOL={oturum:'var(--acc)',beslenme:'var(--f)',egzersiz:'#fa2d5a',vucut:'var(--ok)',profil:'var(--mut)'};
async function load(){
  const since=dayAgo(30);
  const [pr,lg,al]=await Promise.all([
    sb.from('profiles').select('id,ad,email,avatar,form,kvkk_onay,kvkk_onay_tarihi,created_at,updated_at,is_admin'),
    sb.from('day_logs').select('user_id,day,items,water,act,updated_at').gte('day',since),
    sb.from('activity_log').select('id,user_id,email,ad,action,detail,created_at').gte('created_at',new Date(Date.now()-30*864e5).toISOString()).order('created_at',{ascending:false}).order('id',{ascending:false}).limit(3000)]);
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
  if(!me.data||!me.data.is_admin){$('#out').hidden=false;return gate('Yetkiniz yok',data.session.user.email+' hesabı yönetici olarak tanımlı değil.','Yönetici yapmak için Supabase SQL Editor\'de profiles tablosunda bu hesabın is_admin alanını true yapın.','info',false)}
  $('#gate').hidden=true;$('#dash').hidden=false;$('#out').hidden=false;$('#ref').hidden=false;
  try{await load()}catch(e){gate('Veriler alınamadı',e.message||String(e),'','',false)}
  clearInterval(timer);timer=setInterval(()=>{if(!document.hidden)load().catch(()=>{})},60000)}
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
  list();llist()}
$$('.seg button').forEach(b=>b.onclick=()=>{VIEW=b.dataset.v;$$('.seg button').forEach(x=>x.setAttribute('aria-pressed',x===b));$('#vU').hidden=VIEW!=='u';$('#vL').hidden=VIEW!=='l';$('#vT').textContent=VIEW==='u'?'Üye takibi':'Etkinlik akışı';LMAX=200;llist()});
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
  let L=USERS.filter(u=>(!q||(u.ad||'').toLocaleLowerCase('tr-TR').includes(q)||(u.email||'').toLowerCase().includes(q))&&(!fr||u.risk===fr));
  const S={act:(a,b)=>String(b.last).localeCompare(String(a.last)),new:(a,b)=>String(b.created_at).localeCompare(String(a.created_at)),risk:(a,b)=>(b.d?b.d.fr:-1)-(a.d?a.d.fr:-1),vki:(a,b)=>(b.d?b.d.vki:0)-(a.d?a.d.vki:0)};L.sort(S[so]);
  $('#list').innerHTML=`<div class="uh"><span>Üye</span><span class="hm">Kayıt</span><span>Son aktivite</span><span>VKİ</span><span>Diyabet riski</span><span>Bugün</span><span class="hm">7 gün ort.</span></div>`+
   (L.length?L.map(u=>{const r=u.d?riskLvl(u.d.fr):null,v=u.d?vkiCat(u.d.vki):null,tg=u.d&&!u.d.stop?u.d.hedef:0;
    return `<button class="ur" data-id="${esc(u.id)}"><span class="who"><span class="av">${avatar(u)}</span><span><b>${esc(u.ad||'İsimsiz')}${u.is_admin?' <span class="badge b-n">admin</span>':''}</b><small>${esc(u.email||'')}</small></span></span>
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
  $('#dpanel').innerHTML=`<div class="dh"><span class="av">${avatar(u)}</span><div><h2>${esc(u.ad||'İsimsiz')}</h2><span class="k">${esc(u.email||'')}</span></div><button class="x" id="dx" aria-label="Kapat">✕</button></div>
  <div class="card"><h3>Vücut ve risk</h3>${d?row('Yaş / cinsiyet',`${d.yas} · ${d.cins==='e'?'Erkek':'Kadın'}`)+row('Boy / kilo',`${fmt(d.boy)} cm · ${fmt(d.kilo,1)} kg`)+row('VKİ',`${fmt(d.vki,1)} · ${vkiCat(d.vki)[0]}`)+row('Bel / boy oranı',d.whtr?fmt(d.whtr,2):'–')+row('FINDRISC',`${d.fr} · ${riskLvl(d.fr)[0]}`)+row('Günlük hedef',d.stop?'Uzmana yönlendirildi':fmt(d.hedef)+' kcal')+row('Kilo hedefi',`${fmt(d.kilo,1)} → ${fmt(d.hk,1)} kg · ${d.amac}`)+row('Egzersiz hedefi',fmt(d.exGoal)+' kcal/gün')+(d.hafta?row('Tahmini süre',d.hafta+' hafta ('+d.bitis+')'):''):'<p class="k">Anket doldurulmamış.</p>'}</div>
  <div class="card"><h3>Öykü ve tercihler</h3>${row('Ailede',aile.length?esc(aile.join(', ')):'Belirtilmedi')}${d?row('Tansiyon ilacı',d.tansiyon==='1'?'Evet':'Hayır')+row('Daha önce yüksek şeker',d.seker==='1'?'Evet':'Hayır')+row('Tercih',d.ter.length?d.ter.map(x=>TER[x]).join(', '):'Yok')+row('Uygunluk',d.uyg.length?'Uzmana yönlendirilecek durum var':'Uygun'):''}</div>
  <div class="card"><h3>Son 14 gün · kalori</h3><div class="bars tl">${tg?`<span class="t" style="bottom:${tg/mx*100}%"></span>`:''}${days.map((k,i)=>`<div><i style="height:${kc[i]/mx*100}%;${tg&&kc[i]>tg?'background:var(--f)':''}"></i>${new Date(k+'T12:00').toLocaleDateString('tr-TR',{day:'numeric'})}</div>`).join('')}</div>${tg?'<p class="k">Kesikli çizgi günlük hedef.</p>':''}</div>
  <div class="card"><h3>Bugün</h3>${row('Kalori',`${fmt(sum('kc'))}${tg?' / '+fmt(tg):''} kcal`)+row('Karbonhidrat / protein / yağ',`${fmt(sum('c'))} / ${fmt(sum('p'))} / ${fmt(sum('f'))} g`)+row('Su',(t?t.water:0)+' / 8 bardak')+row('Hareket',(t&&t.act?t.act.reduce((a,x)=>a+x.kc,0):0)+' kcal')}
   ${items.length?'<div style="margin-top:8px">'+items.map(x=>`<div class="it"><span>${esc(x.n)} <span class="k">${esc(x.u||'')}</span></span><b>${fmt(x.kc)}</b></div>`).join('')+'</div>':'<p class="k">Bugün kayıt yok.</p>'}</div>
  <div class="card"><h3>Son etkinlikler</h3>${LOGS?(()=>{const m=LOGS.filter(l=>l.user_id===u.id).slice(0,15);return m.length?m.map(l=>`<div class="it"><span><b style="font-weight:600">${esc((ACTS[l.action]||[l.action])[0])}</b> <span class="k">${esc(l.detail||'')}</span></span><span class="k" style="white-space:nowrap">${ago(l.created_at)}</span></div>`).join(''):'<p class="k">Son 30 günde etkinlik yok.</p>'})():'<p class="k">Etkinlik kaydı kurulmamış (003_etkinlik_kaydi.sql).</p>'}</div>
  <div class="card"><h3>Hesap</h3>${row('Kayıt',dt(u.created_at))+row('Son aktivite',ago(u.last))+row('KVKK onayı',u.kvkk_onay?dt(u.kvkk_onay_tarihi):'Yok')+row('Son 7 günde aktif gün',u.act7)}</div>`;
  $('#drawer').classList.add('on');$('#dx').onclick=closeD}
function closeD(){$('#drawer').classList.remove('on')}
$('#dscrim').onclick=closeD;document.addEventListener('keydown',e=>{if(e.key==='Escape')closeD()});

$('#csv').onclick=()=>{if(VIEW==='l')return logCsv();const h=['Ad','E-posta','Kayıt','Son aktivite','Yaş','Cinsiyet','Boy','Kilo','Bel','VKİ','FINDRISC','Risk','Hedef kcal','Bugün kcal','7 gün ort. kcal','Aktif gün (7)','KVKK onayı'];
  const r=USERS.map(u=>{const d=u.d;return[u.ad,u.email,u.created_at,u.last,d?d.yas:'',d?(d.cins==='e'?'E':'K'):'',d?d.boy:'',d?d.kilo:'',d&&d.bel?d.bel:'',d?d.vki.toFixed(1):'',d?d.fr:'',u.risk,d&&!d.stop?d.hedef:'',u.today,u.avg7,u.act7,u.kvkk_onay?'Evet':'Hayır']});
  const cell=v=>{let s=String(v??'');if(/^[=+\-@]/.test(s))s="'"+s;return /[";\n]/.test(s)?'"'+s.replace(/"/g,'""')+'"':s};
  const csv='﻿'+[h,...r].map(x=>x.map(cell).join(';')).join('\n');
  const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([csv],{type:'text/csv;charset=utf-8'}));a.download=`dengetarti-uyeler-${TODAY}.csv`;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)};

function logCsv(){const L=lfilter(),cell=v=>{let s=String(v??'');if(/^[=+\-@]/.test(s))s="'"+s;return /[";\n]/.test(s)?'"'+s.replace(/"/g,'""')+'"':s};
  const rows=[['Zaman','Ad','E-posta','Etkinlik','Ayrıntı'],...L.map(l=>[new Date(l.created_at).toLocaleString('tr-TR'),l.ad,l.email,(ACTS[l.action]||[l.action])[0],l.detail])];
  const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['\ufeff'+rows.map(r=>r.map(cell).join(';')).join('\n')],{type:'text/csv;charset=utf-8'}));a.download=`dengetarti-etkinlik-${TODAY}.csv`;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)}
boot();
}
