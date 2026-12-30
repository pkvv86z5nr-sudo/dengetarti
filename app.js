/* DengeTartı — uygulama kodu */
{

const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const store={get(k,d){try{const v=localStorage.getItem(k);return v?JSON.parse(v):d}catch(e){return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
const fmt=(x,d=0)=>Number(x).toLocaleString('tr-TR',{minimumFractionDigits:d,maximumFractionDigits:d});
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

/* ---- tema ---- */
const SUN='<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>';
const MOON='<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z"/></svg>';
function setTheme(t){document.documentElement.setAttribute('data-theme',t);$('#theme').innerHTML=t==='dark'?SUN:MOON;$('#theme').setAttribute('aria-label',t==='dark'?'Gündüz moduna geç':'Gece moduna geç');store.set('dt-theme',t);const m=document.querySelector('meta[name=theme-color]');if(m)m.content=t==='dark'?'#0c1430':'#dfeafc'}
setTheme(store.get('dt-theme','light'));
$('#theme').onclick=()=>setTheme(document.documentElement.getAttribute('data-theme')==='dark'?'light':'dark');

/* ---- anket ---- */
const AILE=[["kalp","Erken yaşta kalp hastalığı (erkekte 55, kadında 65 yaş öncesi)"],["htn","Yüksek tansiyon"],["kol","Yüksek kolesterol"],["inme","İnme (felç)"],["obez","Obezite"]];
const UYG=[["gebe","Hamileyim / emziriyorum"],["kronik","Kalp, böbrek, karaciğer hastalığı veya diyabet tanım var"],["yeme","Yeme bozukluğu tanısı veya öyküsü"]];
const TER=[["vej","Et yemiyorum"],["balik","Balık tüketmiyorum"],["sut","Süt ürünü tüketmiyorum"]];
const ALJ=[["glu","Glüten (çölyak, glüten hassasiyeti)"],["sut","Süt / laktoz"],["yum","Yumurta"],["kuru","Fındık, ceviz, badem gibi kuruyemişler"],["yerf","Yer fıstığı"],["bal","Balık"],["kab","Kabuklu deniz ürünleri (karides, midye)"],["sus","Susam (tahin, humus)"]];
const SEV=[["patlican","Patlıcan"],["bamya","Bamya"],["ispanak","Ispanak"],["mantar","Mantar"],["pirasa","Pırasa"],["kereviz","Kereviz"],["lahana","Brokoli, karnabahar, lahana"],["enginar","Enginar"],["kabak","Kabak"],["baklagil","Kuru baklagiller (nohut, fasulye, mercimek)"],["kirmizi","Kırmızı et"],["tavuk","Tavuk"],["balik","Balık ve deniz ürünleri"],["sakatat","Sakatat (ciğer, işkembe)"],["yogurt","Yoğurt, ayran"],["zeytin","Zeytin"]];
const chk=(n,a)=>a.map(([v,t])=>`<label class="chip"><input type="checkbox" name="${n}" value="${v}"><span>${t}</span></label>`).join('');
$('#aile').innerHTML=chk('aile',AILE);$('#uyg').innerHTML=chk('uyg',UYG);$('#tercih').innerHTML=chk('ter',TER);$('#alj').innerHTML=chk('alj',ALJ);$('#sev').innerHTML=chk('sev',SEV);

const HDR=['Hoş geldiniz','Adım 1 / 4','Adım 2 / 4','Adım 3 / 4','Adım 4 / 4','',''];
function show(i){$$('main>section').forEach((s,j)=>s.style.display=j===i?'block':'none');$('#hdr').textContent=HDR[i];$('#tabbar').style.display=i===5?'block':'none';document.body.classList.toggle('inapp',i===5);window.scrollTo(0,0)}
$('#start').onclick=()=>show(1);
$$('[data-go]').forEach(b=>b.onclick=()=>show(+b.dataset.go));
const val=n=>{const e=document.querySelector(`input[name=${n}]:checked`);return e?e.value:null};
const vals=n=>$$(`input[name=${n}]:checked`).map(e=>e.value);
const num=id=>{const v=parseFloat(String($('#'+id).value).replace(',','.'));return isNaN(v)?null:v};
const KEYS=['yas','boy','kilo','hkilo','sure','bel','akt'],RAD=['cins','hareket','sebze','tansiyon','seker','aDiyabet'],CHK=['aile','uyg','ter','alj','sev'];
function readForm(){const d={sevx:$('#sevx').value};KEYS.forEach(k=>d[k]=$('#'+k).value);RAD.forEach(k=>d[k]=val(k));CHK.forEach(k=>d[k]=vals(k));return d}
function saveForm(){store.set('dt-form-'+(UID||'guest'),readForm())}
function fillForm(d){fillForm0(d);$('#sure').dataset.t=d&&d.sure?1:'';sureUI()}
function fillForm0(d){$$('.form input[type=number]').forEach(e=>e.value='');$('#sevx').value=d&&d.sevx||'';$$('.form input[type=radio],.form input[type=checkbox]').forEach(e=>e.checked=false);if(!d)return;KEYS.forEach(k=>{if(d[k]!=null)$('#'+k).value=d[k]});RAD.forEach(k=>{if(d[k]!=null){const e=document.querySelector(`input[name=${k}][value="${d[k]}"]`);if(e)e.checked=true}});CHK.forEach(k=>(d[k]||[]).forEach(v=>{const e=document.querySelector(`input[name=${k}][value="${v}"]`);if(e)e.checked=true}))}
$$('.form').forEach(f=>f.addEventListener('change',saveForm));
$('#scale').onclick=()=>{const t=$('#scalet');t.textContent='Bağlanıyor…';setTimeout(()=>{t.textContent='Tartıya çıkın, ölçülüyor…';setTimeout(()=>{const k=(64+Math.random()*24).toFixed(1);$('#kilo').value=k;t.textContent=`Ölçüldü: ${k.replace('.',',')} kg (örnek veri)`;saveForm()},1100)},800)};
/* ---- hedef süre: güvenli hız sınırı ---- */
const floorOf=c=>c==='e'?1500:1200;
function maxRate(p){if(p.hk-p.kilo>0.5)return 0.45;let r=Math.min(1,0.01*p.kilo);
  if(p.boy&&p.yas&&p.cins&&p.akt){const tdee=(10*p.kilo+6.25*p.boy-5*p.yas+(p.cins==='e'?5:-161))*p.akt;r=Math.min(r,(tdee-floorOf(p.cins))*7/7700)}return Math.max(0,r)}
const SURE=()=>[...$('#sure').options].map(o=>({w:+o.value,l:o.dataset.l}));
function sureInfo(){const k=num('kilo'),hk=num('hkilo');if(!k||!hk)return{bos:true};const d=Math.abs(hk-k);if(d<=0.5)return{koru:true};
  const mr=maxRate({kilo:k,hk,boy:num('boy'),yas:num('yas'),cins:val('cins'),akt:+$('#akt').value}),minW=mr>=0.05?Math.ceil(d/mr):Infinity;
  return{k,hk,d,mr,minW,ver:hk<k,w:+$('#sure').value}}
const inWeeks=w=>{const t=new Date();t.setDate(t.getDate()+w*7);return t.toLocaleDateString('tr-TR',{month:'long',year:'numeric'})};
function sureMsg(i){const ilk=SURE().find(o=>o.w>=i.minW),v=i.ver?'vermek':'almak';
  if(!ilk){const ara=i.ver?Math.ceil((i.k-i.mr*52)*2)/2:Math.floor((i.k+i.mr*52)*2)/2;
    return i.mr<0.05?'Şu anki hareket düzeyinizle yalnızca yemeği azaltarak güvenle kilo veremezsiniz; hareket düzeyinizi artırın ya da bir diyetisyenle görüşün.':`${fmt(i.d,1)} kg ${v} güvenli hızda 2 yıldan uzun sürer. Önce ara bir hedef koyun, örneğin ${fmt(ara,1)} kg.`}
  const sec=SURE().find(o=>o.w===i.w);
  return `${fmt(i.d,1)} kg'ı ${sec.l}da ${v} haftada ${fmt(i.d/i.w,1)} kg demek; sizin için güvenli sınır haftada en fazla ${fmt(i.mr,2)} kg. En az ${ilk.l} seçin.`}
function sureUI(){const sel=$('#sure'),t=$('#sureT'),i=sureInfo();
  [...sel.options].forEach(o=>{const ok=!i.minW||+o.value>=i.minW;o.disabled=!ok;o.textContent=o.dataset.l+(ok?'':' · sağlıksız hız')});
  sel.disabled=!!i.koru;t.className='';
  if(i.bos){t.textContent='Hedef kilonuzu yazınca hangi sürelerin sağlıklı olduğunu gösteririz.';return}
  if(i.koru){t.textContent='Hedefiniz kilonuzu korumak; süre seçmenize gerek yok.';return}
  if(!sel.dataset.t){const pick=SURE().find(o=>o.w>=Math.max(i.minW,Math.ceil(i.d/0.5)));if(pick){sel.value=pick.w;i.w=pick.w}}
  if(i.w<i.minW||!isFinite(i.minW)){t.className='bad';t.textContent=sureMsg(i);return}
  const r=i.d/i.w;t.className='ok';t.textContent=`Haftada ~${fmt(r,2)} kg · günde ~${fmt(Math.round(r*1100/10)*10)} kcal ${i.ver?'açık':'fazla'} · hedef ${inWeeks(i.w)}`}
['kilo','hkilo','boy','yas','akt'].forEach(id=>$('#'+id).addEventListener('input',sureUI));$$('input[name=cins]').forEach(e=>e.addEventListener('change',sureUI));
$('#sure').addEventListener('change',()=>{$('#sure').dataset.t=1;sureUI()});
function check(s){
  if(s===1){const y=num('yas'),b=num('boy'),k=num('kilo');if(!y||!b||!k||!val('cins'))return'Yaş, cinsiyet, boy ve kilo gerekli.';if(b<120||b>220)return'Boy 120–220 cm arasında olmalı.';if(k<30||k>250)return'Kilo 30–250 kg arasında olmalı.';const hk=num('hkilo');if(hk!==null&&(hk<30||hk>250))return'Hedef kilo 30–250 kg arasında olmalı.';
    if(hk!==null){const mk=Math.ceil(18.5*(b/100)**2*10)/10;if(hk<mk)return`Hedef kilonuz boyunuza göre sağlıklı aralığın altında. Boyunuz için en az ${fmt(mk,1)} kg olmalı.`;
      const i=sureInfo();if(!i.koru&&(i.w<i.minW||!isFinite(i.minW))){sureUI();return sureMsg(i)}}if(y<10||y>100)return'Geçerli bir yaş girin.'}
  if(s===2&&['hareket','sebze','tansiyon','seker'].some(n=>val(n)===null))return'Lütfen dört soruyu da yanıtlayın.';
  if(s===3&&val('aDiyabet')===null)return'Ailede diyabet sorusunu yanıtlayın (bilmiyorsanız "Yok").';
  return''}
$$('[data-next]').forEach(b=>b.onclick=()=>{const s=+b.dataset.next,m=check(s);$('#e'+s).textContent=m;if(!m)show(s+1)});

/* ---- hesaplar ---- */
function findrisc(d){let p=0;const y=d.yas;p+=y<45?0:y<55?2:y<65?3:4;p+=d.vki<25?0:d.vki<=30?1:3;
  if(d.bel!=null){const e=d.cins==='e';p+=e?(d.bel<94?0:d.bel<=102?3:4):(d.bel<80?0:d.bel<=88?3:4)}
  p+=d.hareket==='1'?0:2;p+=d.sebze==='1'?0:1;p+=d.tansiyon==='1'?2:0;p+=d.seker==='1'?5:0;p+=+d.aDiyabet;return p}
const riskLvl=p=>p<7?['Düşük','b-ok','100 kişiden yaklaşık 1’i']:p<12?['Hafif yüksek','b-ok','25 kişiden yaklaşık 1’i']:p<15?['Orta','b-warn','6 kişiden yaklaşık 1’i']:p<=20?['Yüksek','b-bad','3 kişiden yaklaşık 1’i']:['Çok yüksek','b-bad','2 kişiden yaklaşık 1’i'];
const vkiCat=v=>v<18.5?['Zayıf','b-warn']:v<25?['Normal','b-ok']:v<30?['Fazla kilolu','b-warn']:['Obez','b-bad'];
const whtrCat=r=>r<0.5?['Normal','b-ok']:r<0.6?['Dikkat','b-warn']:['Yüksek','b-bad'];
let D=null;
function compute(P){const d={...P,ter:P.ter||[],alj:P.alj||[],sev:P.sev||[],sevx:P.sevx||''};const m=d.boy/100;d.vki=d.kilo/(m*m);d.whtr=d.bel?d.bel/d.boy:null;d.fr=findrisc(d);
  d.bmr=10*d.kilo+6.25*d.boy-5*d.yas+(d.cins==='e'?5:-161);d.tdee=d.bmr*d.akt;planOf(d);
  d.stop=d.yas<18||d.uyg.length>0||d.vki<18.5;macroOf(d);return d}
function macroOf(d){const k=d.hedef,pg=d.yon==='ver'?Math.min(Math.round(1.2*d.hk),Math.round(k*.30/4)):Math.round(k*.18/4),fg=Math.round(k*.30/9);
  d.mP=pg;d.mF=fg;d.mC=Math.max(0,Math.round((k-pg*4-fg*9)/4));d.pP=Math.round(pg*4/k*100);d.pF=Math.round(fg*9/k*100);d.pC=100-d.pP-d.pF}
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

$('#finish').onclick=()=>{saveForm();
  const P={yas:num('yas'),boy:num('boy'),kilo:num('kilo'),hkilo:num('hkilo'),...(()=>{const i=sureInfo();if(!i.d)return{hiz:0.5,sure:null,hedefTarih:null};const t=new Date();t.setDate(t.getDate()+i.w*7);return{hiz:Math.round(i.d/i.w*100)/100,sure:i.w,hedefTarih:iso(t)}})(),bel:num('bel'),akt:+$('#akt').value,cins:val('cins'),hareket:val('hareket'),sebze:val('sebze'),tansiyon:val('tansiyon'),seker:val('seker'),aDiyabet:val('aDiyabet'),aile:vals('aile'),uyg:vals('uyg'),ter:vals('ter'),alj:vals('alj'),sev:vals('sev'),sevx:$('#sevx').value.trim().slice(0,200)};
  const old=PROFILE||{};logA('anket',(old.boy?'Anketi güncelledi':'Anketi doldurdu')+` · ${P.kilo} kg, hedef ${P.hkilo||'–'} kg`);P.kilo0=old.kilo0||P.kilo;P.kilolar=(old.kilolar||[]).filter(x=>x.d!==TODAY).concat([{d:TODAY,k:P.kilo}]).slice(-120);P.olcumler=old.olcumler||[];if(P.bel&&P.bel!==old.bel)P.olcumler=P.olcumler.filter(x=>x.d!==TODAY).concat([{d:TODAY,bel:P.bel,k:'mezura',fr:compute(P).fr}]).slice(-120);P.ham=readForm();PROFILE=P;persistProfile(P);D=compute(P);renderAll();show(5);tab('ozet');maybeOnboard()};

function tab(t){const ix=['ozet','risk','plan','kal','egz','kulup'].indexOf(t);if(t==='egz')renderEgz();if(t==='kulup')loadRuns();$('#tabbar').style.setProperty('--i',Math.max(ix,0));$('#tabbar').classList.toggle('noind',ix<0);if(t==='profil')renderProfil();$$('.tb').forEach(b=>b.setAttribute('aria-selected',b.dataset.t===t));$$('.pane').forEach(p=>p.classList.toggle('on',p.id==='p-'+t));$('#hdr').textContent='';window.scrollTo(0,0)}
$$('.tb').forEach(b=>b.onclick=()=>tab(b.dataset.t));

const I=c=>`<svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9" fill="none" stroke="${c}" stroke-width="2"/><path d="M12 7.5v5.5M12 16.5v.3" stroke="${c}" stroke-width="2.2" stroke-linecap="round"/></svg>`;
const T=`<svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9" fill="none" stroke="var(--ok)" stroke-width="2"/><path d="M8 12.5l2.6 2.6L16 9.6" fill="none" stroke="var(--ok)" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
function hello(){const h=new Date().getHours();return (h<12?'Günaydın':h<18?'İyi günler':'İyi akşamlar')+(NAME?', '+esc(NAME):'')}

/* ---- menü havuzu ---- */
const MEALS={
 k:[["Menemen (2 yumurta), 1 dilim tam buğday ekmeği, domates-salatalık",380,[]],["Haşlanmış yumurta, 30 g beyaz peynir, 5 zeytin, 1 dilim tam buğday ekmeği, yeşillik",390,["sut"]],["Yulaf lapası (sütle), 1 avuç ceviz, yarım muz",400,["sut"]],["Lor peynirli omlet, 1 dilim çavdar ekmeği, söğüş",370,["sut"]],["Yoğurt, 3 yemek kaşığı yulaf, mevsim meyvesi, tarçın",340,["sut"]],["Tam buğday ekmeği, 2 yemek kaşığı humus, domates, salatalık, 5 zeytin",360,[]],["Haşlanmış yumurta, yarım avokado, 1 dilim tam buğday ekmeği, roka",400,[]],["Zeytinyağlı patates-biber kavurması, domates-salatalık, yeşillik, 1 avuç kabak çekirdeği",380,[]],["Meyveli chia puding (bitkisel sütle), 1 avuç ay çekirdeği",350,[]]],
 o:[["Mercimek çorbası, bulgur pilavı (4 yk), çoban salata",520,[]],["Izgara tavuk (120 g), bulgur pilavı, mevsim salata",550,["et"]],["Zeytinyağlı taze fasulye, 1 kase yoğurt, 1 dilim tam buğday ekmeği",480,["sut"]],["Nohutlu ıspanak, cacık, 1 dilim tam buğday ekmeği",500,["sut"]],["Ton balıklı yeşil salata, 1 dilim tam buğday ekmeği",460,["balik"]],["Etli kuru fasulye, bulgur pilavı (3 yk), mevsim salata",600,["et"]],["Sebzeli kinoa salatası, 1 avuç nohut",470,[]],["Pirinçli zeytinyağlı biber dolma, mevsim salata",460,[]],["Fırında patates ve sebze, közlenmiş biber, yeşil salata",450,[]]],
 a:[["Fırında levrek (150 g), roka salatası, haşlanmış patates",520,["balik"]],["Kıymalı sebze yemeği, yoğurt, salata",540,["et","sut"]],["Izgara köfte (4 adet), piyaz, salata",580,["et"]],["Zeytinyağlı enginar, mercimek köftesi, ayran",520,["sut"]],["Fırında tavuk ve sebze, cacık",530,["et","sut"]],["Barbunya pilaki, bulgur pilavı, mevsim salata",500,[]],["Sebzeli tam buğday makarna, mevsim salata",510,[]],["Fırında tavuk göğsü, zeytinyağlı sebze, pirinç pilavı (3 yk)",520,["et"]],["Zeytinyağlı taze fasulye, pirinç pilavı, mevsim salata",480,[]]],
 s:[["1 porsiyon meyve ve 10 badem",170,[]],["1 su bardağı ayran ve 2 ceviz",160,["sut"]],["1 kase yoğurt, tarçın",120,["sut"]],["2 tam buğday galeta ve 1 dilim peynir",150,["sut"]],["1 avuç leblebi ve 1 mandalina",160,[]],["Havuç-salatalık ve 2 yemek kaşığı humus",130,[]],["1 porsiyon meyve ve 1 avuç kabak çekirdeği",170,[]],["Havuç ve salatalık dilimleri, 1 porsiyon meyve",110,[]]]};
const GUN=['Pzt','Sal','Çar','Per','Cum','Cmt','Paz'];
/* ---- alerji ve sevmediği yiyecekler: yazıdan tanıma (yaklaşık) ---- */
const SAFE=/glütensiz [^\s,()]+|bitkisel süt\S*/gi;
const ALJ_RX={
  glu:/ekmek|bulgur|yulaf|makarna|galeta|simit|poğaça|börek|pide|lavaş|lahmacun|mantı|erişte|\bkek\b|kurabiye|bisküvi|irmik|tarhana|kuskus|pizza|hamburger|sandviç|tost|açma|gözleme|baklava|köfte|kadayıf|künefe|bira|arpa|çavdar|dürüm|pişi|krep|waffle|kraker|şehriye|ezogelin|düğün çorbası|yayla çorbası|kruvasan|pasta|wrap|nugget|\btava\b|kalamar|mücver|beğendi|graten|şinitzel|schnitzel|pane|profiterol|revani|tulumba|lokma|kazandibi|mısır gevreği|granola/i,
  sut:/peynir|yoğurt|süt|ayran|kefir|cacık|haydari|labne|latte|salep|kaşar|sütlaç|kazandibi|dondurma|cheesecake|künefe|kaymak|tereyağ|\blor\b|yayla|tost|pizza|graten|börek|gözleme|poğaça|beşamel|muhallebi|krema|kremalı|mozzarella|tiramisu|profiterol|tarhana|beğendi|fırın makarna/i,
  yum:/yumurta|menemen|omlet|mayonez|\bkek\b|krep|pişi|kurabiye|pasta|waffle|mantı|erişte|profiterol|tiramisu|şinitzel|schnitzel|börek|poğaça|açma|rus salatası|mücver|fırın makarna/i,
  kuru:/ceviz|badem|fındık|antep fıstığı|kaju|baklava|kuruyemiş|pekan|pesto|kadayıf|künefe|nutella/i,
  yerf:/yer ?fıstığ|fıstık ezmesi|\bfıstık\b/i,
  bal:/balık|\bton\b|somon|levrek|çupra|hamsi|palamut|sardalya|uskumru|alabalık|lüfer|istavrit/i,
  kab:/karides|midye|kalamar|ahtapot|istakoz|yengeç|deniz ürün/i,
  sus:/susam|tahin|humus|simit|baba ?gan?nuş|falafel/i};
const SEV_RX={patlican:/patlıcan|karnıyarık|imam bayıldı|musakka|hünkâr|beğendi|şakşuka|baba ?gan?nuş/i,bamya:/bamya/i,ispanak:/ıspanak/i,mantar:/mantar/i,pirasa:/pırasa/i,kereviz:/kereviz/i,
  lahana:/brokoli|karnabahar|lahana/i,enginar:/enginar/i,kabak:/kabak(?! çekirde)/i,baklagil:/nohut|kuru fasulye|barbunya|mercimek|fava|humus|leblebi|börülce|piyaz/i,
  kirmizi:{test:n=>/kuzu|dana|biftek|kavurma|sucuk|pastırma|salam|sosis|kıyma|kebap|kebabı|iskender|pirzola|et döner|etli|lahmacun|mantı|hamburger|karnıyarık|hünkâr|köfte/i.test(n)&&!/mercimek köfte/i.test(n)},
  tavuk:/tavuk|hindi/i,balik:/balık|\bton\b|somon|levrek|çupra|hamsi|palamut|sardalya|uskumru|alabalık|karides|midye|kalamar|ahtapot/i,
  sakatat:/ciğer|işkembe|kokoreç|böbrek|beyin|paça|sakatat|uykuluk/i,yogurt:/yoğurt|ayran|cacık|haydari/i,zeytin:/zeytin(?!yağ)/i};
const lowTR=s=>s.toLocaleLowerCase('tr-TR');
const aljOf=(n,alj)=>{const t=lowTR(n).replace(SAFE,'');return (alj||[]).filter(k=>ALJ_RX[k]&&ALJ_RX[k].test(t))};
function dislikes(d){const own=String(d&&d.sevx||'').split(/[,;\n]+/).map(x=>lowTR(x.trim())).filter(x=>x.length>=3);
  const L=((d&&d.sev)||[]).map(k=>SEV_RX[k]).filter(Boolean);return n=>{const t=lowTR(n);return L.some(r=>r.test(t))||own.some(w=>t.includes(w))}}
/* glüten varsa ekmek, bulgur, yulaf ve makarna glütensiz karşılığıyla verilir */
const gfText=n=>n.replace(/tam buğday ekmeği|çavdar ekmeği/g,'glütensiz ekmek').replace(/bulgur pilavı/g,'pirinç pilavı').replace(/yulaf lapası/gi,'glütensiz yulaf lapası').replace(/(\d+ yemek kaşığı) yulaf/g,'$1 glütensiz yulaf').replace(/tam buğday makarna/g,'glütensiz makarna').replace(/tam buğday galeta/g,'pirinç patlağı');
function pool(list,d){const ter=d.ter||[],alj=d.alj||[],bad=new Set();if(ter.includes('vej')){bad.add('et');bad.add('balik')}if(ter.includes('balik'))bad.add('balik');if(ter.includes('sut'))bad.add('sut');
  const L=list.map(m=>alj.includes('glu')?[gfText(m[0]),m[1],m[2]]:m);
  const safe=L.filter(m=>!m[2].some(t=>bad.has(t))&&!aljOf(m[0],alj).length&&!(ter.includes('vej')&&SEV_RX.kirmizi.test(m[0])));
  const dis=dislikes(d),liked=safe.filter(m=>!dis(m[0]));return liked.length?liked:safe}
function week(target,d){const K=pool(MEALS.k,d),O=pool(MEALS.o,d),A=pool(MEALS.a,d),S=pool(MEALS.s,d);
  if(!K.length||!O.length||!A.length)return[];
  return GUN.map((g,i)=>{const it=[["Kahvaltı",K[i%K.length],'kahvalti'],["Öğle",O[(i+2)%O.length],'ogle'],["Akşam",A[(i+4)%A.length],'aksam']];let tot=it.reduce((a,x)=>a+x[1][1],0),j=0;
    while(S.length&&tot<target-90&&j<3){const s=S[(i+j)%S.length];it.splice(1+j*2,0,[j?"İkindi":"Ara öğün",s,'ara']);tot+=s[1];j++}
    return{g,it,tot,f:Math.min(1.3,Math.max(0.8,target/tot))}})}

/* ---- yiyecek veritabanı: ad, porsiyon, kcal, protein, karbonhidrat, yağ ---- */
const CATS=[["k","Kahvaltılık"],["c","Çorbalar"],["e","Et ve tavuk"],["b","Balık"],["s","Sebze yemekleri"],["l","Baklagiller"],["p","Pilav, makarna"],["ek","Ekmek, unlu"],["sa","Salata, meze"],["f","Fast food"],["su","Süt ürünleri"],["m","Meyveler"],["n","Kuruyemiş"],["t","Tatlılar"],["i","İçecekler"],["a","Atıştırmalık"]];
const FD={
k:[["Haşlanmış yumurta","1 adet",75,6.3,.6,5.3],["Sahanda yumurta","1 adet",110,6.5,.5,9],["Menemen","1 porsiyon (2 yumurta)",250,13,9,18],["Omlet","2 yumurtalı",200,13,1.5,16],["Sucuklu yumurta","1 porsiyon",350,18,2,30],["Beyaz peynir","1 dilim (30 g)",85,5,.5,7],["Kaşar peyniri","1 dilim (30 g)",110,8,.5,8.5],["Lor peyniri","2 yemek kaşığı (40 g)",40,5,1.5,1.5],["Siyah zeytin","5 adet",45,.3,1,4.5],["Yeşil zeytin","5 adet",40,.3,.5,4],["Bal","1 tatlı kaşığı",30,0,8,0],["Reçel","1 tatlı kaşığı",25,0,6.5,0],["Tereyağı","1 tatlı kaşığı (5 g)",36,0,0,4],["Kaymak","1 yemek kaşığı",75,.5,.5,8],["Tahin-pekmez","1 yemek kaşığı",110,2,12,6],["Fındık ezmesi","1 yemek kaşığı",95,2,4,8],["Simit","1 adet",300,9,52,6],["Poğaça (peynirli)","1 adet",250,6,28,13],["Açma","1 adet",300,6,35,15],["Su böreği","1 dilim",280,10,25,15],["Gözleme (peynirli)","1 adet",350,13,45,13],["Yulaf ezmesi","4 yemek kaşığı (40 g)",150,5,26,3],["Müsli","1 kase (50 g)",190,5,33,4],["Avokado","yarım adet",120,1.5,6,11],["Domates","1 orta",20,1,4,.2],["Salatalık","1 adet",15,.7,3,.1],["Yeşil biber","2 adet",10,.4,2,.1]],
c:[["Mercimek çorbası","1 kase",150,8,22,4],["Ezogelin çorbası","1 kase",140,6,22,3.5],["Yayla çorbası","1 kase",130,5,15,5.5],["Tarhana çorbası","1 kase",120,4,18,3.5],["Domates çorbası","1 kase",110,2.5,14,5],["Tavuk suyu çorbası","1 kase",120,8,12,4],["Sebze çorbası","1 kase",90,2.5,14,3],["Mantar çorbası","1 kase",140,3,12,9],["İşkembe çorbası","1 kase",180,12,6,12],["Düğün çorbası","1 kase",170,9,12,9]],
e:[["Izgara köfte","4 adet (120 g)",300,22,6,21],["İzmir köfte","1 porsiyon",400,22,25,23],["Izgara tavuk göğsü","1 porsiyon (150 g)",250,46,0,6],["Tavuk şiş","1 porsiyon",280,38,4,12],["Tavuk sote","1 porsiyon",300,30,10,15],["Fırın tavuk but","1 adet",280,26,0,19],["Adana kebap","1 porsiyon (lavaşsız)",500,30,6,40],["Urfa kebap","1 porsiyon (lavaşsız)",480,30,6,38],["İskender","1 porsiyon",850,40,60,48],["Et döner","1 porsiyon (150 g)",450,30,5,34],["Tavuk döner dürüm","1 adet",550,30,55,22],["Et döner dürüm","1 adet",650,32,55,32],["Kuzu pirzola","3 adet",450,30,0,36],["Kavurma","1 porsiyon (100 g)",330,25,0,25],["Tas kebabı","1 porsiyon",380,28,12,24],["Hünkâr beğendi","1 porsiyon",550,28,25,38],["Karnıyarık","1 adet",350,12,18,26],["Mantı","1 porsiyon",480,20,55,20],["Lahmacun","1 adet",280,12,38,9],["Kıymalı pide","1 adet",650,28,80,24],["Kaşarlı pide","1 adet",700,30,80,28],["İçli köfte","1 adet",230,8,20,13]],
b:[["Izgara levrek","1 porsiyon (200 g)",280,40,0,12],["Izgara çupra","1 porsiyon (200 g)",290,40,0,13],["Izgara somon","1 porsiyon (150 g)",310,32,0,20],["Hamsi tava","1 porsiyon",420,26,15,28],["Palamut ızgara","1 porsiyon",330,35,0,21],["Ton balığı (süzülmüş)","1 kutu (80 g)",100,22,0,1],["Balık ekmek","1 adet",500,28,55,18],["Midye dolma","5 adet",200,8,25,7],["Karides güveç","1 porsiyon",320,24,8,21]],
s:[["Zeytinyağlı taze fasulye","1 porsiyon",180,4,15,12],["Zeytinyağlı enginar","1 adet",160,4,15,10],["Türlü","1 porsiyon",200,5,18,12],["Ispanak yemeği","1 porsiyon",150,6,10,10],["Kabak yemeği","1 porsiyon",130,3,12,8],["Bamya","1 porsiyon",140,3,12,9],["Yaprak sarma (zeytinyağlı)","6 adet",230,4,35,8],["Biber dolma (etli)","2 adet",320,16,25,17],["İmam bayıldı","1 adet",250,3,18,18],["Patlıcan musakka","1 porsiyon",380,16,18,27],["Kıymalı patates","1 porsiyon",300,14,25,16],["Fırın sebze","1 porsiyon",160,3,18,9],["Mantar sote","1 porsiyon",120,4,6,9],["Pırasa (zeytinyağlı)","1 porsiyon",170,3,20,9],["Karnabahar graten","1 porsiyon",260,11,14,18]],
l:[["Etli kuru fasulye","1 porsiyon",320,18,40,10],["Zeytinyağlı kuru fasulye","1 porsiyon",260,13,38,7],["Nohut yemeği","1 porsiyon",280,13,38,9],["Etli nohut","1 porsiyon",340,20,36,13],["Barbunya pilaki","1 porsiyon",230,10,30,8],["Mercimek köftesi","4 adet",220,8,38,4],["Humus","2 yemek kaşığı",70,3,6,4],["Fava","1 porsiyon",180,9,20,7],["Yeşil mercimek salatası","1 kase",200,11,28,5]],
p:[["Pirinç pilavı","1 porsiyon (150 g)",250,4,45,6],["Bulgur pilavı","1 porsiyon",200,5,38,4],["Makarna (sade)","1 porsiyon",300,10,55,5],["Domates soslu makarna","1 porsiyon",350,11,60,8],["Fırın makarna","1 porsiyon",450,18,50,20],["Erişte","1 porsiyon",300,10,55,5],["Kuskus","1 porsiyon",220,7,42,3],["Patates püresi","1 porsiyon",200,4,30,8],["Haşlanmış patates","1 orta",130,3,30,.2],["Patates kızartması","1 orta porsiyon",380,4,48,19],["Kinoa","1 porsiyon (150 g)",180,6,32,3]],
ek:[["Beyaz ekmek","1 dilim (25 g)",65,2,13,.6],["Tam buğday ekmeği","1 dilim (25 g)",60,2.5,11,.8],["Çavdar ekmeği","1 dilim",55,2,10,.6],["Lavaş","1 adet",200,6,40,1.5],["Ramazan pidesi","¼ adet",180,6,36,1.5],["Bazlama","yarım adet",180,6,35,2],["Galeta","2 adet",60,2,11,1],["Grissini","3 adet",60,2,10,1.5],["Bagel","1 adet",270,10,53,1.5]],
sa:[["Çoban salata","1 kase",90,1.5,7,6],["Mevsim salata","1 kase",80,2,6,5.5],["Gavurdağı salatası","1 porsiyon",180,3,9,15],["Piyaz","1 porsiyon",220,9,25,10],["Cacık","1 kase",90,5,6,5],["Haydari","2 yemek kaşığı",90,3,2,8],["Kısır","1 porsiyon",200,4,30,8],["Acılı ezme","2 yemek kaşığı",50,1,5,3],["Patlıcan salatası","1 porsiyon",120,2,8,9],["Rus salatası","2 yemek kaşığı",140,2,8,11],["Sezar salata","1 porsiyon",350,18,15,25]],
f:[["Hamburger","1 adet",500,25,40,26],["Cheeseburger","1 adet",560,28,40,31],["Pizza (karışık)","1 dilim",280,12,30,12],["Kaşarlı tost","1 adet",330,14,35,15],["Ayvalık tostu","1 adet",550,22,50,28],["Kumpir","1 adet",750,20,80,38],["Çiğ köfte dürüm","1 adet",350,9,65,6],["Kokoreç","yarım ekmek",600,25,45,35],["Tavuk nugget","6 adet",290,15,18,18],["Sosisli sandviç","1 adet",350,12,35,18],["Islak hamburger","1 adet",300,12,30,15],["Çiğ börek","1 adet",300,10,25,18],["Tavuk wrap","1 adet",450,25,45,18]],
su:[["Yoğurt (tam yağlı)","1 kase (200 g)",120,7,9,6.5],["Yoğurt (light)","1 kase (200 g)",80,8,10,1],["Süzme yoğurt","3 yemek kaşığı",80,6,3,5],["Ayran","1 bardak (200 ml)",70,3.5,5,3.5],["Süt (tam yağlı)","1 bardak",125,6.5,9.5,7],["Süt (yarım yağlı)","1 bardak",95,6.5,9.5,3.5],["Kefir","1 bardak",110,7,9,5],["Labne","1 yemek kaşığı",50,1.5,1,4.5]],
m:[["Elma","1 orta",80,.4,21,.3],["Muz","1 orta",105,1.3,27,.4],["Portakal","1 orta",65,1.2,16,.2],["Mandalina","1 adet",45,.7,11,.3],["Armut","1 orta",100,.6,27,.2],["Üzüm","1 kase (150 g)",105,1,27,.2],["Karpuz","1 dilim (300 g)",90,1.8,23,.5],["Kavun","1 dilim (200 g)",70,1.7,16,.4],["Çilek","1 kase (150 g)",50,1,12,.5],["Kiraz","1 kase (150 g)",95,1.6,24,.3],["Şeftali","1 orta",60,1.4,15,.4],["Kayısı","3 adet",50,1.5,12,.4],["İncir","2 adet",75,.8,19,.3],["Nar","yarım adet",70,1.5,16,1],["Kivi","1 adet",45,.9,11,.4],["Ayva","yarım adet",55,.4,14,.1],["Kuru kayısı","4 adet",70,1,17,.1],["Hurma","2 adet",130,1,35,.1],["Kuru üzüm","1 yemek kaşığı",45,.5,12,.1]],
n:[["Badem","10 adet",70,2.5,2.5,6],["Ceviz","2 bütün (14 g)",90,2,2,9],["Fındık","10 adet",90,2,2.5,8.5],["Yer fıstığı","1 avuç (30 g)",170,7,5,14],["Antep fıstığı","1 avuç (30 g)",170,6,8,13.5],["Leblebi","1 avuç (30 g)",110,6,18,2],["Ay çekirdeği","1 avuç (30 g)",170,6,6,15],["Kabak çekirdeği","1 avuç (30 g)",160,8,4,14],["Kaju","1 avuç (30 g)",165,5,9,13]],
t:[["Baklava","1 dilim (40 g)",170,3,20,9],["Künefe","1 porsiyon",550,12,60,30],["Sütlaç","1 kase",250,7,40,7],["Kazandibi","1 porsiyon",280,7,45,8],["Revani","1 dilim",300,4,50,9],["Tulumba","3 adet",300,3,45,12],["Profiterol","1 porsiyon",400,6,45,22],["Aşure","1 kase",280,6,55,5],["Tahin helvası","1 dilim (40 g)",210,5,20,13],["Lokum","2 adet",90,0,23,0],["Dondurma","2 top",140,2.5,17,7],["Sütlü çikolata","4 kare (25 g)",135,2,15,7.5],["Bitter çikolata","4 kare (25 g)",140,2,10,10],["Kek","1 dilim",250,4,35,11],["Kurabiye","2 adet",140,2,18,7],["Cheesecake","1 dilim",400,7,32,28]],
i:[["Çay (şekersiz)","1 bardak",2,0,0,0],["Çay (1 şekerli)","1 bardak",22,0,5,0],["Türk kahvesi (sade)","1 fincan",5,.3,.5,0],["Türk kahvesi (orta)","1 fincan",30,.3,7,0],["Filtre kahve","1 kupa",5,.3,0,0],["Latte","orta boy",190,10,18,7],["Kola","1 kutu (330 ml)",140,0,35,0],["Kola (şekersiz)","1 kutu",1,0,0,0],["Kutu meyve suyu","1 bardak",110,.5,26,.2],["Taze portakal suyu","1 bardak",110,1.7,26,.5],["Limonata","1 bardak",120,0,30,0],["Salep","1 bardak",200,6,30,6],["Boza","1 bardak",200,2,45,1],["Smoothie (muz-çilek)","1 bardak",180,3,38,1.5],["Maden suyu","1 şişe",0,0,0,0],["Bitki çayı","1 kupa",2,0,0,0]],
a:[["Cips","küçük paket (30 g)",160,2,15,10],["Patlamış mısır","1 kase (25 g)",100,3,18,1.5],["Kraker","küçük paket (30 g)",140,2.5,20,5.5],["Protein bar","1 adet",200,20,20,7],["Granola bar","1 adet",120,2,20,4],["Pirinç patlağı","2 adet",70,1.5,15,.5],["Sade bisküvi","4 adet",140,2,22,5],["Gofret","1 adet",150,2,18,8],["Galeta ve peynir","2 galeta + 1 dilim",145,7,12,8]]};
/* ---- ek yiyecekler: kategori, ad, porsiyon, kcal, P, K, Y, [lif, şeker, doymuş yağ, sodyum, Ca, Fe, K, C vit] ---- */
const EXTRA=[
["e","Tavuk pilav (sokak usulü)","1 porsiyon",550,30,70,16,[1.5,1,4,900,40,2,450,2]],
["e","Pilav üstü tavuk","1 porsiyon",600,35,65,20,[1.5,1,5,850,40,2.2,500,2]],
["e","Pilav üstü döner","1 porsiyon",750,35,70,35,[1.5,2,12,1300,50,3,500,3]],
["l","Pilav üstü kuru fasulye","1 porsiyon",560,20,85,14,[13,3,3,950,110,4.5,950,3]],
["p","Nohutlu pilav","1 porsiyon",320,9,55,7,[4,1,3,450,40,2,250,1]],
["p","Şehriyeli pilav","1 porsiyon (150 g)",270,5,48,6,[.8,0,3,400,15,.6,70,0]],
["e","Etli pilav","1 porsiyon",450,22,50,17,[1,1,6,600,30,2.5,350,1]],
["e","Tavuk haşlama","1 porsiyon (150 g)",230,40,0,7,[0,0,2,150,15,1.2,400,0]],
["e","Tavuk kanat","6 adet",420,35,2,30,[0,0,8,700,25,1.5,300,0]],
["e","Tavuk but ızgara","2 adet",330,32,0,22,[0,0,6,300,20,1.6,350,0]],
["e","Et sote","1 porsiyon",380,32,8,24,[1.5,4,9,600,30,3.5,600,20]],
["e","Orman kebabı","1 porsiyon",420,30,20,24,[4,5,8,700,50,3.5,900,20]],
["e","Sulu köfte","1 porsiyon",350,20,22,20,[2,4,7,750,40,3,650,15]],
["e","Kadınbudu köfte","3 adet",450,22,25,29,[1,1,9,550,60,3,350,1]],
["e","Ali Nazik","1 porsiyon",550,30,15,40,[5,7,16,800,200,3.5,800,5]],
["e","Beyti sarma","1 porsiyon",700,32,45,42,[2,4,18,1100,150,4,500,3]],
["e","Tantuni","1 adet",450,25,45,18,[3,3,6,900,40,3,400,10]],
["e","Köfte ekmek","1 adet",550,25,50,27,[3,4,10,1000,80,4,400,5]],
["e","Ciğer tava","1 porsiyon",380,28,15,23,[1,1,5,600,15,9,400,2]],
["f","Kumru","1 adet",650,28,60,32,[2.5,5,13,1600,350,3,300,5]],
["f","Döner ekmek arası","yarım ekmek",600,30,55,28,[3,4,10,1300,80,3.5,450,5]],
["f","Adana dürüm","1 adet",750,35,55,42,[3,4,16,1300,80,4.5,550,8]],
["f","Hamburger menü (patates + kola)","1 menü",1150,30,140,50,[6,45,14,1300,130,5,1100,12]],
["b","Midye tava","1 porsiyon",450,18,35,26,[1.5,1,4,800,50,5,300,5]],
["p","Spagetti bolonez","1 porsiyon",500,24,60,17,[4,8,6,700,60,3.5,600,12]],
["p","Kremalı mantarlı makarna","1 porsiyon",550,15,60,27,[3,3,14,600,150,2,350,1]],
["l","Yeşil mercimek yemeği","1 porsiyon",260,15,40,5,[10,3,.8,550,50,4.5,650,5]],
["s","Etli taze fasulye","1 porsiyon",250,14,15,15,[5,6,5,550,70,2.5,500,18]],
["s","Kabak mücveri","3 adet",280,9,20,18,[2,4,4,450,100,1.5,350,15]],
["k","Kuymak","1 porsiyon",450,15,25,33,[.5,.5,18,700,350,.8,80,0]],
["k","Pişi","2 adet",300,5,35,15,[1,2,2.5,300,15,1.2,50,0]],
["k","Sigara böreği","4 adet",320,10,25,20,[1,1,7,500,150,1,60,0]],
["k","Ispanaklı börek","1 dilim",300,10,28,16,[2,1,6,500,150,2,250,10]],
["k","Patatesli börek","1 dilim",320,7,38,15,[2,1,5,450,40,1.2,300,5]],
["k","Serpme kahvaltı","1 kişilik",650,28,40,42,[5,8,16,1500,350,3,600,30]],
["k","Pankek","3 adet",350,9,45,14,[1,12,5,450,150,1.8,200,0]],
["k","Peynirli omlet","2 yumurta + peynir",290,19,2,23,[0,1,10,500,200,1.8,160,0]],
["k","Granola ve yoğurt","1 kase",320,12,45,10,[4,20,3,120,250,1.5,450,2]],
["sa","Tavuklu salata","1 porsiyon",320,30,12,17,[3,4,3,500,60,1.5,600,30]],
["sa","Ton balıklı salata","1 porsiyon",300,25,10,18,[3,3,2.5,550,50,1.8,500,25]],
["sa","Kırmızı mercimek salatası","1 porsiyon",230,10,32,7,[6,2,1,400,30,3,400,10]],
["c","Kelle paça çorbası","1 kase",200,14,4,14,[0,0,6,800,40,1.5,150,0]],
["c","Brokoli çorbası","1 kase",130,4,12,7,[3,3,3,600,80,.8,400,60]],
["t","Güllaç","1 dilim",220,6,35,6,[.5,25,3,60,150,.5,200,1]],
["t","Keşkül","1 kase",280,8,38,11,[1,30,3,100,220,.8,350,1]],
["t","Trileçe","1 dilim",350,8,45,15,[0,35,9,150,200,.5,300,1]],
["t","İrmik helvası","1 porsiyon",320,5,45,13,[1,25,6,80,60,1,120,0]],
["t","Supangle","1 kase",300,7,42,12,[2,32,7,150,180,1.5,350,0]],
["su","Whey protein (sütle)","1 ölçek + 250 ml süt",260,30,15,9,[0,14,5,250,500,.5,600,1]],
["su","Whey protein (suyla)","1 ölçek",120,24,3,1.5,[0,2,.8,100,150,.3,150,0]],
["m","Meyve salatası","1 kase",120,1.5,30,.5,[4,24,0,5,30,.5,400,60]],
["a","Yulaflı bar","1 adet",180,4,26,7,[3,10,2,60,20,1,120,0]],
["i","Şalgam suyu","1 bardak",20,.5,4,0,[.5,1,0,1200,30,.5,200,5]],
["i","Soda (sade)","1 şişe",0,0,0,0,[0,0,0,100,100,0,10,0]],
["i","Ayran (büyük)","300 ml",105,5,7.5,5,[0,7.5,3.3,650,180,.1,240,1]]];
const EXTRA_MI={};EXTRA.forEach(([c,n,u,kc,p,cb,f,mi])=>{FD[c].push([n,u,kc,p,cb,f]);EXTRA_MI[n]=mi});
const ALL=[];CATS.forEach(([k])=>FD[k].forEach(r=>ALL.push({n:r[0],u:r[1],kc:r[2],p:r[3],c:r[4],f:r[5],cat:k})));
/* ---- mikro besin verisi (yaklaşık, porsiyon başına): lif g, şeker g, doymuş yağ g, sodyum mg, kalsiyum mg, demir mg, potasyum mg, C vitamini mg ---- */
const MI_KEYS=['lif','seker','dyag','na','ca','fe','k','vc'];
const MICRO={
"Haşlanmış yumurta":[0,.6,1.6,62,25,.9,63,0],"Sahanda yumurta":[0,.4,2.5,95,28,.9,65,0],"Menemen":[2,6,5,450,70,2,450,35],"Omlet":[0,1,5,300,60,1.8,140,0],"Sucuklu yumurta":[0,1,11,950,50,2.2,250,0],"Beyaz peynir":[0,.2,4.5,330,150,.1,25,0],"Kaşar peyniri":[0,.1,5.3,200,210,.1,25,0],"Lor peyniri":[0,1.5,1,150,35,.1,40,0],"Siyah zeytin":[1,0,.6,280,15,.6,3,0],"Yeşil zeytin":[.6,0,.5,300,10,.1,4,0],"Bal":[0,8,0,0,1,0,5,0],"Reçel":[.1,6,0,3,2,0,8,1],"Tereyağı":[0,0,2.5,1,1,0,1,0],"Kaymak":[0,.5,5,5,10,0,15,0],"Tahin-pekmez":[1,10,.8,5,40,1.5,150,0],"Fındık ezmesi":[1,3,.7,10,15,.5,80,0],"Simit":[3,3,1,500,60,2.5,120,0],"Poğaça (peynirli)":[1,2,6,450,60,1,70,0],"Açma":[1,6,7,350,30,1.2,70,0],"Su böreği":[1,1,7,500,150,1,80,0],"Gözleme (peynirli)":[3,2,6,650,200,2.5,150,0],"Yulaf ezmesi":[4,.4,.5,2,20,1.7,140,0],"Müsli":[4,10,.7,40,30,1.8,200,1],"Avokado":[5,.3,1.5,5,9,.4,350,7],"Domates":[1.5,3,0,6,12,.3,290,17],"Salatalık":[1,2,0,6,20,.4,180,4],"Yeşil biber":[1,1.5,0,3,5,.2,100,40],
"Mercimek çorbası":[5,2,.6,700,30,2.5,350,2],"Ezogelin çorbası":[4,2,.5,650,30,2,300,3],"Yayla çorbası":[.5,4,3,700,150,.3,250,1],"Tarhana çorbası":[2,4,1,700,80,1.2,250,5],"Domates çorbası":[1.5,7,2,700,60,1,400,15],"Tavuk suyu çorbası":[.5,1,1,800,20,.8,200,1],"Sebze çorbası":[3,4,.5,600,40,1,350,10],"Mantar çorbası":[1,3,5,650,60,.6,300,1],"İşkembe çorbası":[0,1,5,800,40,1,100,0],"Düğün çorbası":[.5,1,4,750,40,1.5,250,1],
"Izgara köfte":[.5,1,8,600,30,3,350,0],"İzmir köfte":[3,6,8,900,50,3.5,800,20],"Izgara tavuk göğsü":[0,0,1.7,110,20,1.5,550,0],"Tavuk şiş":[.5,1,3,500,25,1.5,450,3],"Tavuk sote":[2,5,3.5,600,40,1.8,550,40],"Fırın tavuk but":[0,0,5,250,15,1.3,250,0],"Adana kebap":[.5,1,16,900,30,3.5,450,2],"Urfa kebap":[.5,1,15,800,30,3.5,450,2],"İskender":[3,5,22,1500,200,5,700,5],"Et döner":[.5,1,13,1100,30,3,400,0],"Tavuk döner dürüm":[3,4,6,1400,80,3,500,5],"Et döner dürüm":[3,4,12,1500,80,4,500,5],"Kuzu pirzola":[0,0,16,200,25,2.5,400,0],"Kavurma":[0,0,11,600,15,3,300,0],"Tas kebabı":[2,4,9,700,40,3.5,700,10],"Hünkâr beğendi":[5,6,18,1000,250,3,800,8],"Karnıyarık":[6,9,8,700,40,2,650,10],"Mantı":[2,4,9,700,200,2.5,350,2],"Lahmacun":[2,3,3,750,40,2.5,300,8],"Kıymalı pide":[3,3,9,1300,100,5,450,5],"Kaşarlı pide":[3,3,15,1400,500,4,300,0],"İçli köfte":[2,1,4,350,20,1.8,180,1],
"Izgara levrek":[0,0,2.5,150,30,.6,650,0],"Izgara çupra":[0,0,3,160,40,.7,700,0],"Izgara somon":[0,0,4,90,20,.5,550,5],"Hamsi tava":[1,.5,5,700,250,3,450,0],"Palamut ızgara":[0,0,5,100,20,2,500,0],"Ton balığı (süzülmüş)":[0,0,.3,300,10,1.2,200,0],"Balık ekmek":[3,3,4,900,80,3,600,5],"Midye dolma":[1,1,1,450,30,3,200,3],"Karides güveç":[1,4,10,1000,250,2,350,10],
"Zeytinyağlı taze fasulye":[5,6,1.8,450,70,1.5,450,20],"Zeytinyağlı enginar":[7,3,1.5,400,60,1.5,450,12],"Türlü":[6,8,1.8,500,60,1.5,700,30],"Ispanak yemeği":[4,2,2,500,200,3.5,700,20],"Kabak yemeği":[2,5,1.2,400,40,.8,450,20],"Bamya":[4,3,1.3,400,100,.8,350,25],"Yaprak sarma (zeytinyağlı)":[3,2,1.2,550,60,1.5,250,5],"Biber dolma (etli)":[3,5,6,600,50,2.5,550,80],"İmam bayıldı":[6,9,2.5,450,30,.8,600,12],"Patlıcan musakka":[5,8,10,700,60,2.5,700,8],"Kıymalı patates":[3,3,6,600,30,2.5,800,15],"Fırın sebze":[5,8,1.3,350,40,1,650,40],"Mantar sote":[1.5,2,1.5,300,10,.8,450,2],"Pırasa (zeytinyağlı)":[3,6,1.3,400,70,2,300,15],"Karnabahar graten":[3,5,10,500,300,.8,450,40],
"Etli kuru fasulye":[12,3,3,700,100,4,900,3],"Zeytinyağlı kuru fasulye":[12,3,1,550,100,3.5,850,3],"Nohut yemeği":[9,4,1.2,600,80,3.5,600,5],"Etli nohut":[9,4,4,700,80,4,650,5],"Barbunya pilaki":[9,3,1.2,500,70,3,700,5],"Mercimek köftesi":[6,2,.6,450,40,3,350,5],"Humus":[1.6,.1,.6,120,15,.8,90,0],"Fava":[5,2,1,350,40,1.8,400,2],"Yeşil mercimek salatası":[8,3,.7,350,35,3.5,500,10],
"Pirinç pilavı":[.6,0,2.5,400,15,.4,60,0],"Bulgur pilavı":[6,.5,1.5,400,20,1.2,180,0],"Makarna (sade)":[3,1,1,5,15,1.3,100,0],"Domates soslu makarna":[4,6,1.5,500,40,2,400,10],"Fırın makarna":[2.5,5,10,700,250,1.8,250,0],"Erişte":[2,1,1,300,20,1.5,80,0],"Kuskus":[3,.2,.5,200,15,.6,90,0],"Patates püresi":[3,3,5,450,60,.6,600,10],"Haşlanmış patates":[3,1.5,0,10,15,.6,620,15],"Patates kızartması":[4,.5,3,350,20,1,700,10],"Kinoa":[4,1.3,.4,10,25,2.2,260,0],
"Beyaz ekmek":[.7,1,.1,120,25,.8,30,0],"Tam buğday ekmeği":[1.8,1,.2,110,15,.7,60,0],"Çavdar ekmeği":[1.5,1,.1,150,20,.6,40,0],"Lavaş":[1.5,1,.4,450,30,2,80,0],"Ramazan pidesi":[1.5,1,.3,400,25,1.8,70,0],"Bazlama":[1.5,1,.4,400,25,1.5,70,0],"Galeta":[1,.5,.2,150,5,.5,30,0],"Grissini":[.5,.5,.3,120,5,.5,20,0],"Bagel":[2.5,6,.3,450,80,3.5,100,0],
"Çoban salata":[2,4,.9,300,25,.6,350,30],"Mevsim salata":[2.5,3,.8,250,50,1,350,25],"Gavurdağı salatası":[2.5,5,2,350,30,.8,350,40],"Piyaz":[7,2,1.5,450,60,3,500,10],"Cacık":[.5,5,3,350,180,.1,350,3],"Haydari":[.2,1.5,5,200,80,.1,100,1],"Kısır":[5,2,1.1,450,30,1.5,250,15],"Acılı ezme":[1,3,.4,300,10,.4,200,25],"Patlıcan salatası":[3,4,1.3,300,15,.4,300,5],"Rus salatası":[1,1.5,1.8,250,10,.3,120,3],"Sezar salata":[3,3,6,900,200,1.5,400,15],
"Hamburger":[2,8,10,800,100,4,350,2],"Cheeseburger":[2,8,14,1100,250,4,350,2],"Pizza (karışık)":[2,3,5,650,200,2,200,2],"Kaşarlı tost":[2,3,8,800,300,2,150,0],"Ayvalık tostu":[3,4,12,1500,250,3,300,5],"Kumpir":[6,4,15,1200,300,3,1500,30],"Çiğ köfte dürüm":[7,3,1,900,60,4,400,15],"Kokoreç":[2,2,12,1200,60,8,300,5],"Tavuk nugget":[1,0,3.5,550,15,.8,250,0],"Sosisli sandviç":[1.5,5,6,900,60,2,180,0],"Islak hamburger":[1.5,4,5,600,60,2.5,200,0],"Çiğ börek":[1,1,6,450,30,1.5,120,0],"Tavuk wrap":[3,3,5,1000,100,2.5,400,5],
"Yoğurt (tam yağlı)":[0,9,4.2,90,240,.1,310,1],"Yoğurt (light)":[0,10,.6,100,250,.1,320,1],"Süzme yoğurt":[0,3,3,40,80,.1,100,0],"Ayran":[0,5,2.2,450,120,.1,160,1],"Süt (tam yağlı)":[0,9.5,4.5,100,240,.1,320,0],"Süt (yarım yağlı)":[0,9.5,2.2,100,245,.1,330,0],"Kefir":[0,9,3,100,240,.1,320,1],"Labne":[0,1,3,60,20,0,25,0],
"Elma":[4.4,19,0,2,11,.2,195,8],"Muz":[3.1,14,.1,1,6,.3,420,10],"Portakal":[3,12,0,0,50,.1,230,70],"Mandalina":[1.6,9,0,2,30,.1,140,25],"Armut":[5.5,17,0,2,15,.3,210,7],"Üzüm":[1.4,23,.1,3,15,.5,290,5],"Karpuz":[1.2,19,.1,3,20,.7,340,24],"Kavun":[1.8,16,.1,30,18,.4,530,70],"Çilek":[3,7,0,2,24,.6,230,88],"Kiraz":[3,19,.1,0,20,.5,330,10],"Şeftali":[2.3,13,0,0,9,.4,290,10],"Kayısı":[2,9,0,1,13,.4,260,10],"İncir":[3,16,.1,1,35,.4,230,2],"Nar":[3.5,12,.1,3,9,.3,220,10],"Kivi":[2.1,6.7,0,2,23,.2,210,64],"Ayva":[1.5,10,0,3,8,.6,150,12],"Kuru kayısı":[2.2,15,0,3,15,.8,350,0],"Hurma":[3.2,32,0,1,30,.4,330,0],"Kuru üzüm":[.5,10,0,1,7,.2,100,0],
"Badem":[1.5,.5,.5,0,30,.4,85,0],"Ceviz":[1,.4,.9,0,14,.4,60,0],"Fındık":[1.4,.6,.6,0,16,.7,95,1],"Yer fıstığı":[2.5,1.3,2,5,25,1.4,200,0],"Antep fıstığı":[3,2.3,1.6,100,30,1.2,300,1],"Leblebi":[4,1,.2,5,30,1.5,250,0],"Ay çekirdeği":[2.5,.8,1.3,300,20,1.5,200,0],"Kabak çekirdeği":[2,.4,2.5,150,15,2.5,240,0],"Kaju":[1,1.7,2.3,5,10,2,190,0],
"Baklava":[1,12,4,100,15,.6,80,0],"Künefe":[1,35,17,500,300,1.5,120,0],"Sütlaç":[.3,28,4,120,200,.2,300,1],"Kazandibi":[.3,30,4.5,130,180,.3,280,0],"Revani":[.6,35,4,150,40,.8,70,0],"Tulumba":[.6,30,3,100,10,1,40,0],"Profiterol":[1.5,30,13,150,100,1.5,200,0],"Aşure":[5,30,.8,50,60,2,350,3],"Tahin helvası":[1.5,18,2.5,70,30,1.2,100,0],"Lokum":[0,20,0,5,1,0,3,0],"Dondurma":[.5,15,4.5,50,90,.1,140,0],"Sütlü çikolata":[.8,13,4.5,20,50,.6,90,0],"Bitter çikolata":[2.7,6,6,5,20,3,180,0],"Kek":[.8,20,3,250,40,1,80,0],"Kurabiye":[.5,8,4,100,8,.6,30,0],"Cheesecake":[.5,22,16,350,70,.6,120,0],
"Çay (şekersiz)":[0,0,0,3,0,0,40,0],"Çay (1 şekerli)":[0,5,0,3,0,0,40,0],"Türk kahvesi (sade)":[0,0,0,1,2,.1,90,0],"Türk kahvesi (orta)":[0,7,0,1,2,.1,90,0],"Filtre kahve":[0,0,0,5,5,0,115,0],"Latte":[0,16,4.5,150,350,.1,450,1],"Kola":[0,35,0,15,10,.1,5,0],"Kola (şekersiz)":[0,0,0,15,10,.1,10,0],"Kutu meyve suyu":[.4,24,0,10,20,.3,250,30],"Taze portakal suyu":[.5,21,.1,2,25,.5,500,120],"Limonata":[.2,28,0,10,5,0,40,10],"Salep":[.3,28,3.5,120,250,.1,350,0],"Boza":[1.5,30,.2,10,10,.5,80,0],"Smoothie (muz-çilek)":[3.5,28,.4,40,120,.6,600,60],"Maden suyu":[0,0,0,200,200,0,20,0],"Bitki çayı":[0,0,0,2,5,.1,20,0],
"Cips":[1.2,.1,1,150,8,.5,350,6],"Patlamış mısır":[3.5,.2,.2,150,2,.8,80,0],"Kraker":[1,1.5,2.5,300,10,1,40,0],"Protein bar":[3,6,3,200,150,1.5,200,0],"Granola bar":[1.5,7,1.5,80,10,.6,70,0],"Pirinç patlağı":[.8,.1,.1,40,2,.3,55,0],"Sade bisküvi":[.8,7,2.5,120,15,.8,40,0],"Gofret":[.5,12,4.5,40,15,.5,50,0],"Galeta ve peynir":[1,.5,4.5,400,150,.5,50,0]};
Object.assign(MICRO,EXTRA_MI);ALL.forEach(x=>{x.mi=MICRO[x.n]||null});
const MI_LBL={lif:['Lif','g'],seker:['Şeker','g'],dyag:['Doymuş yağ','g'],tuz:['Tuz','g'],ca:['Kalsiyum','mg'],fe:['Demir','mg'],k:['Potasyum','mg'],vc:['C vitamini','mg']};
function miTargets(){const kc=D&&!D.stop?D.hedef:2000,e=D&&D.cins==='e',genc=D&&D.yas<50;
  return{lif:{t:25,lim:false},seker:{t:Math.round(kc*.10/4),lim:true},dyag:{t:Math.round(kc*.10/9),lim:true},tuz:{t:5,lim:true},ca:{t:1000,lim:false},fe:{t:e||!genc?11:16,lim:false},k:{t:3500,lim:false},vc:{t:e?110:95,lim:false}}}
function miSum(day){const s={lif:0,seker:0,dyag:0,tuz:0,ca:0,fe:0,k:0,vc:0};let miss=0;
  day.items.forEach(x=>{if(!x.mi||x.mip)miss++;if(!x.mi)return;MI_KEYS.forEach((k,i)=>{if(k==='na')s.tuz+=x.mi[i]*2.5/1000;else s[k]+=x.mi[i]})});return{s,miss}}
const MI_IDX={lif:0,seker:1,dyag:2,tuz:3,ca:4,fe:5,k:6,vc:7};
function bestFor(key){const i=MI_IDX[key];return ALL.filter(x=>x.mi&&x.kc>=40).map(x=>[x,x.mi[i]/x.kc]).sort((a,b)=>b[1]-a[1]).slice(0,3).map(a=>a[0])}
function renderMicro(day){const T=miTargets(),{s,miss}=miSum(day),dec=v=>v<10?fmt(v,1):fmt(Math.round(v));
  const row=k=>{const t=T[k],v=s[k],p=Math.min(100,v/t.t*100),over=t.lim&&v>t.t,done=!t.lim&&v>=t.t;
    const col=t.lim?(over?'var(--bad)':v>t.t*.8?'var(--warn)':'var(--ok)'):(done?'var(--ok)':'var(--acc)');
    return `<div class="mr"><span>${MI_LBL[k][0]}</span><b>${dec(v)} <small>/ ${t.lim?'en fazla ':''}${fmt(t.t)} ${MI_LBL[k][1]}</small></b><i><u style="width:${p}%;background:${col}"></u></i></div>`};
  const pos=['lif','ca','fe','k','vc'];
  const lowN=pos.filter(k=>s[k]<T[k].t*.7).length,overN=['seker','dyag','tuz'].filter(k=>s[k]>T[k].t).length;
  $('#miSum').textContent=!day.items.length?'Öğün ekledikçe dolar':(overN?overN+' sınır aşıldı · ':'')+(lowN?lowN+' besin eksik':'Hedeflenenler iyi gidiyor');
  $('#micro').innerHTML=`<p class="mg" style="margin-top:4px">Sınırlandırılacaklar</p>${['seker','dyag','tuz'].map(row).join('')}
   <p class="mg">Hedeflenenler</p>${pos.map(row).join('')}
   ${miss?`<p class="k" style="margin-top:8px">${miss} kaydın (plandan ya da barkodla eklenen) mikro besin bilgisi eksik; toplamlar olduğundan düşük görünebilir.</p>`:''}`;
  renderDef(day)}


/* ---- öneri motoru: eksik kalan makro ve mikrolara göre ---- */
const MEAL_CATS={kahvalti:['k','su','m','ek'],ogle:['c','e','b','s','l','p','sa'],aksam:['c','e','b','s','l','p','sa'],ara:['m','n','su','a']};
const SHARE={kahvalti:.25,ogle:.35,aksam:.30,ara:.10};
const RX_ET=/köfte|kebap|döner|tavuk|kıyma|sucuk|kokoreç|iskender|pirzola|kavurma|hünkâr|karnıyarık|pide|lahmacun|mantı|hamburger|nugget|sosisli|etli|tas kebabı|işkembe|düğün çorbası|wrap/i;
const RX_BALIK=/balık|ton |somon|levrek|çupra|hamsi|palamut|midye|karides/i;
const RX_SUT=/peynir|yoğurt|süt|ayran|kefir|cacık|haydari|labne|latte|salep|kaşar|sütlaç|kazandibi|dondurma|cheesecake|künefe|kaymak|tereyağı|lor |yayla|tost|pizza|graten|börek|gözleme|poğaça/i;
function allowed(x){const t=D?D.ter:[];if(D&&(aljOf(x.n,D.alj).length||(D.dis||(D.dis=dislikes(D)))(x.n)))return false;if(t.includes('vej')&&(x.cat==='e'||x.cat==='b'||RX_ET.test(x.n)||RX_BALIK.test(x.n)))return false;
  if(t.includes('balik')&&(x.cat==='b'||RX_BALIK.test(x.n)))return false;if(t.includes('sut')&&(x.cat==='su'||RX_SUT.test(x.n)))return false;return true}
function needs(day){const T=miTargets(),{s}=miSum(day),mt=D?{p:D.mP}:{p:90},P=day.items.reduce((a,x)=>a+(x.p||0),0);
  const pos=[['p','Protein','g',P,mt.p],['lif','Lif','g',s.lif,T.lif.t],['ca','Kalsiyum','mg',s.ca,T.ca.t],['fe','Demir','mg',s.fe,T.fe.t],['k','Potasyum','mg',s.k,T.k.t],['vc','C vitamini','mg',s.vc,T.vc.t]];
  const lim={seker:Math.max(0,T.seker.t-s.seker),dyag:Math.max(0,T.dyag.t-s.dyag),tuz:Math.max(0,T.tuz.t-s.tuz)};
  return{pos:pos.map(([k,n,u,v,t])=>({k,n,u,v,t,rem:Math.max(0,t-v),r:v/t})),lim,T}}
const nv=(x,k)=>k==='p'?x.p:x.mi?x.mi[MI_IDX[k]]:0;
function score(x,N){let v=0;N.pos.forEach(n=>{if(n.rem>0)v+=Math.min(nv(x,n.k),n.rem)/n.t});
  if(x.mi){const sk=x.mi[1],dy=x.mi[2],tz=x.mi[3]*2.5/1000;v-=Math.max(0,sk-N.lim.seker)/N.T.seker.t*2+Math.max(0,dy-N.lim.dyag)/N.T.dyag.t*2+Math.max(0,tz-N.lim.tuz)/N.T.tuz.t*2;v-=(sk/N.T.seker.t+dy/N.T.dyag.t+tz/N.T.tuz.t)*.25}
  return v}
let SUGUSED=new Set();
function mealSuggest(day,o){if(!D||D.stop||CUR!==TODAY)return null;
  const tgt=D.hedef,A=day.act.reduce((a,x)=>a+x.kc,0),E=day.items.reduce((a,x)=>a+x.kc,0),R=tgt+A-E;
  const empty=OGUN.map(m=>m[0]).filter(m=>!day.items.some(x=>x.o===m));if(!empty.includes(o)||R<60)return null;
  const budget=R*SHARE[o]/empty.reduce((a,m)=>a+SHARE[m],0);if(budget<50)return null;
  const N=needs(day);const c=ALL.filter(x=>x.mi&&MEAL_CATS[o].includes(x.cat)&&allowed(x)&&x.kc<=budget*1.15&&x.kc>=Math.min(60,budget*.3));
  const top=c.filter(x=>!SUGUSED.has(x.n)).map(x=>[x,score(x,N)]).sort((a,b)=>b[1]-a[1]).slice(0,3).map(a=>a[0]);top.forEach(x=>SUGUSED.add(x.n));
  return top.length?{budget:Math.round(budget/10)*10,top}:null}
function nowMeal(){const h=new Date().getHours();return h<11?'kahvalti':h<15?'ogle':h<18?'ara':'aksam'}
function renderDef(day){const box=$('#defs');if(!box)return;
  if(CUR!==TODAY||!day.items.length){box.hidden=true;return}box.hidden=false;
  const N=needs(day),low=N.pos.filter(n=>n.r<.7).sort((a,b)=>a.r-b.r).slice(0,3);
  if(!low.length){box.innerHTML=`<div class="tip">${T}<span>Bugün makro ve mikro besinleriniz dengeli gidiyor. Böyle devam!</span></div>`;return}
  const pickFor=n=>ALL.filter(x=>x.mi&&x.kc>=40&&allowed(x)).map(x=>[x,nv(x,n.k)/x.kc-score(x,N)*0]).sort((a,b)=>b[1]-a[1]).slice(0,3).map(a=>a[0]);
  const f=(v,u)=>u==='g'?fmt(v,v<10?1:0):fmt(Math.round(v));
  box.innerHTML=`<p class="mg">Eksik kalanlar için öneriler</p>`+low.map(n=>`<div class="def"><p><b>${n.n}</b> ${f(n.v,n.u)} / ${f(n.t,n.u)} ${n.u} · <span class="k">${f(n.rem,n.u)} ${n.u} eksik</span></p><div>${pickFor(n).map(x=>`<button data-sg="${esc(x.n)}">${esc(x.n)}<em>${fmt(x.kc)} kcal</em></button>`).join('')}</div></div>`).join('');
  box.querySelectorAll('[data-sg]').forEach(b=>b.onclick=()=>{const i=ALL.findIndex(x=>x.n===b.dataset.sg);openSheet(nowMeal());if(i>=0)pick(i)})}
const OGUN=[["kahvalti","Kahvaltı"],["ogle","Öğle"],["aksam","Akşam"],["ara","Ara öğün"]];
/* su küresi: alınan kalori kadar dolar. Yazı iki katlıdır; suyun içinde kalan bölümü beyaz görünür */
const ORB=new WeakMap(),ORBK={};
const DALGA=(y,g,c,o)=>{let d=`M0 ${y}`;for(let i=0;i<4;i++)d+=`q50 ${-g} 100 0t100 0`;return `<svg viewBox="0 0 800 460" preserveAspectRatio="none" aria-hidden="true"><path d="${d}V460H0z" fill="${c}" opacity="${o}"/></svg>`};
function orbHTML(id){const g='su-'+id,t='<div class="oi"><strong></strong><span></span></div>';return `<div class="ot">${t}</div><div class="wt">${DALGA(24,16,'var(--w2)',.5)}${DALGA(32,20,`url(#${g})`,1).replace('<path','<defs><linearGradient id="'+g+'" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="var(--w2)"/><stop offset="1" stop-color="var(--w1)"/></linearGradient></defs><path')}</div><div class="ot w" aria-hidden="true">${t}</div>`}
const azHareket=()=>matchMedia('(prefers-reduced-motion:reduce)').matches;
function drawOrb(el,pct,left){if(!el)return;const id=el.id,eski=ORBK[id]||{p:.04,n:null},p=.05+.9*Math.max(0,Math.min(1,pct)),n=Math.abs(left),
    /* yazı su çizgisine denk gelmesin: az doluysa suyun üstünde, çok doluysa içinde durur */ kay=p<.46?Math.min(0,1-p-.24-.5):Math.max(0,1-p+.19-.5);
  if(!el.firstChild){el.innerHTML=orbHTML(id);el.style.setProperty('--p',eski.p);el.style.setProperty('--ky',(eski.kay||0)*100+'%')}
  el.classList.toggle('asim',left<0);el.setAttribute('role','img');el.setAttribute('aria-label',`${fmt(n)} ${left<0?'kalori fazla':'kalori kaldı'}`);
  const st=el.querySelectorAll('strong'),yaz=v=>st.forEach(x=>x.textContent=fmt(v));
  el.querySelectorAll('.ot span').forEach(x=>x.textContent=left<0?'kcal fazla':'kcal kaldı');yaz(n);
  requestAnimationFrame(()=>requestAnimationFrame(()=>{el.style.setProperty('--p',p);el.style.setProperty('--ky',(kay*100).toFixed(1)+'%')}));
  const tok={};ORB.set(el,tok);ORBK[id]={p,n,kay};
  if(eski.n!==null&&eski.n!==n&&!azHareket()&&!document.hidden&&el.offsetParent){const t0=performance.now(),ms=700,f=t=>{if(ORB.get(el)!==tok)return;const k=Math.min(1,Math.max(0,(t-t0)/ms)),e=1-Math.pow(1-k,4);yaz(Math.round(eski.n+(n-eski.n)*e));if(k<1)requestAnimationFrame(f)};requestAnimationFrame(f)}}
/* kilo grafiği: düz çizgi geçmiş, noktalı çizgi hedefe kalan yol */
function kgChart(wl,w0,hk){const koru=D.yon==='koru',ks=(wl.length>1?wl.map(x=>x.k):[w0,D.kilo]),all=koru?ks:[...ks,hk],mn=Math.min(...all),mx=Math.max(...all),sp=Math.max(mx-mn,1),W=320,X=koru?W-10:190,Y=k=>12+(mx-k)/sp*54;
  const pts=ks.map((k,i)=>[6+i/(ks.length-1)*(X-6),Y(k)]),[lx,ly]=pts[pts.length-1],hy=koru?0:Y(hk);
  return `<svg class="kch" viewBox="0 0 ${W} 92" role="img" aria-label="Kilo grafiği: ${fmt(ks[0],1)} kilodan ${fmt(D.kilo,1)} kiloya${koru?'':`, hedef ${fmt(hk,1)}`}">${koru?'':`<path d="M6 ${hy}H${W-6}" stroke="var(--mut)" stroke-width="1" stroke-dasharray="3 5" opacity=".5"/><path d="M${lx+9} ${(ly+(hy-ly)*.05).toFixed(1)}Q${lx+70} ${(ly+(hy-ly)*.62).toFixed(1)} ${W-12} ${hy}" fill="none" stroke="var(--acc)" stroke-width="2.5" stroke-dasharray=".1 7" stroke-linecap="round" opacity=".7"/>`}<path class="ck" pathLength="1" d="M${pts.map(p=>p.map(v=>v.toFixed(1)).join(' ')).join('L')}" fill="none" stroke="var(--acc)" stroke-width="3.5" stroke-linejoin="round" stroke-linecap="round"/><circle cx="${lx.toFixed(1)}" cy="${ly.toFixed(1)}" r="6" fill="var(--acc)" stroke="#fff" stroke-width="2.5"/><text x="6" y="89">${wl.length>1?new Date(wl[0].d+'T12:00:00').toLocaleDateString('tr-TR',{day:'numeric',month:'short'}):'Başlangıç'}</text><text x="${lx.toFixed(1)}" y="89" text-anchor="${koru?'end':'middle'}">Bugün</text>${koru?'':`<text x="${W-6}" y="89" text-anchor="end">${D.bitis||'Hedef'}</text>`}</svg>`}
function goalCard(){if(!D)return'';const P0=PROFILE||{},w0=P0.kilo0||D.kilo,wl=(P0.kilolar||[]).slice(-30),hk=D.hk;
  const span=Math.abs(w0-hk),done=D.yon==='koru'?1:span?Math.max(0,Math.min(1,(D.yon==='ver'?w0-D.kilo:D.kilo-w0)/span)):1;
  return `<div class="card goal"><div class="kgt"><strong>${fmt(D.kilo,1)}</strong><span>kg${D.yon==='koru'?'':`, hedef ${fmt(hk,1)}`}</span><button class="btn sec mini" id="wTog">Kilo gir</button></div>
  ${kgChart(wl,w0,hk)}
  <p class="k" style="margin-top:8px">${D.yon==='koru'?'Kilonuzu korumaya odaklanıyorsunuz.':`Yolun %${Math.round(done*100)} kadarı tamam. Tahmini varış ${D.bitis}.${D.yon==='ver'&&D.hizEx?` Egzersizle haftada ~${fmt(D.hizEx,1)} kg.`:''}${D.yavas?' Güvenli alt sınır nedeniyle biraz daha yavaş.':''}`}</p>${D.yon!=='koru'&&D.hedefTarih?`<p class="k" style="margin-top:4px">Seçtiğiniz hedef tarihi: <b>${new Date(D.hedefTarih+'T12:00:00').toLocaleDateString('tr-TR',{day:'numeric',month:'long',year:'numeric'})}</b> · bunun için haftada ~${fmt(D.hiz,2)} kg${D.hizSinir?'. Kalan sürede yetişmek güvenli hızı aşıyor; hızı güvenli sınırda tuttuk.':''}</p>`:''}
  ${D.hedefUyari?`<p class="amsg info" style="margin:8px 0 0">${esc(D.hedefUyari)}</p>`:''}
  <div id="wRow" hidden><div class="actrow2" style="margin-top:12px"><input id="wIn" type="number" inputmode="decimal" step="0.1" placeholder="Bugünkü kilonuz (kg)" aria-label="Bugünkü kilonuz"><button class="btn sm" id="wSave">Kaydet</button></div>
  <button class="link" id="wScale">Tartıdan ölç (örnek veri)</button></div></div>`}
function wireGoal(){const s=$('#wSave');if(!s)return;
  $('#wTog').onclick=()=>{const r=$('#wRow');r.hidden=!r.hidden;if(!r.hidden)$('#wIn').focus()};
  s.onclick=()=>{const k=parseFloat(String($('#wIn').value).replace(',','.'));if(!(k>=30&&k<=250)){toast('30–250 kg arasında bir değer girin');return}
    const P={...PROFILE};P.kilo=Math.round(k*10)/10;P.kilolar=(P.kilolar||[]).filter(x=>x.d!==TODAY).concat([{d:TODAY,k:P.kilo}]).slice(-120);if(!P.kilo0)P.kilo0=D.kilo;
    if(P.ham)P.ham={...P.ham,kilo:String(P.kilo)};PROFILE=P;persistProfile(P);D=compute(P);fillForm(P.ham||null);renderAll();logA('kilo',fmt(P.kilo,1)+' kg');toast('Kilonuz kaydedildi')};
  $('#wScale').onclick=()=>{const b=$('#wScale');b.textContent='Ölçülüyor…';setTimeout(()=>{$('#wIn').value=(D.kilo+(Math.random()-.6)*.8).toFixed(1);b.textContent='Ölçüldü (örnek veri) — Kaydet\'e basın'},900)}}
function animRings(root){requestAnimationFrame(()=>requestAnimationFrame(()=>$$(root+' .rg').forEach(c=>c.style.strokeDashoffset=c.dataset.o)))}
const FOLD=new Set();
document.addEventListener('toggle',e=>{const d=e.target;if(d.dataset&&d.dataset.f){d.open?FOLD.add(d.dataset.f):FOLD.delete(d.dataset.f)}},true);
const fo=k=>FOLD.has(k)?' open':'';
/* ---- egzersiz ---- */
const ACT=[
["Yürüyüş (yavaş)",2.8,"k"],["Yürüyüş (normal)",3.5,"k"],["Tempolu yürüyüş",5,"k"],["Koşu (8 km/s)",8.3,"k"],["Koşu (10 km/s)",9.8,"k"],["Koşu bandı",7,"k"],["Bisiklet (rahat)",4,"k"],["Bisiklet (orta)",7,"k"],["Kondisyon bisikleti",6.8,"k"],["Eliptik",5,"k"],["İp atlama",11,"k"],["Yüzme",6,"k"],["Merdiven çıkma",8,"k"],["Step aerobik",7,"k"],["HIIT",8,"k"],["Kürek makinesi",7,"k"],["Zumba / dans",6.5,"k"],
["Ağırlık (orta)",3.5,"g"],["Ağırlık (yoğun)",6,"g"],["Vücut ağırlığı (şınav, mekik)",3.8,"g"],["Crossfit",8,"g"],["Kettlebell",6,"g"],["Pilates",3,"g"],
["Futbol",7,"s"],["Basketbol",6.5,"s"],["Voleybol",4,"s"],["Tenis",7.3,"s"],["Masa tenisi",4,"s"],["Badminton",5.5,"s"],["Boks",7.8,"s"],["Dövüş sanatları",10,"s"],
["Ev temizliği",3.3,"d"],["Bahçe işi",4,"d"],["Çocukla oyun",3.5,"d"],["Alışveriş (yürüyerek)",2.5,"d"],["Araba yıkama",3.5,"d"],
["Yoga",2.5,"e"],["Esneme",2.3,"e"],["Tai chi",3,"e"]];
const ACAT=[["k","Kardiyo"],["g","Güç"],["s","Spor"],["d","Günlük işler"],["e","Esneme"]];
const INT=[["Hafif",.8],["Orta",1],["Yoğun",1.2]];
let ECAT='k',ESEL=null,EMIN=30,EINT=1;
const kgNow=()=>D?D.kilo:70;
const exGoal=()=>D&&!D.stop?D.exGoal:250;
function daySums(k){const d=LOG[k]||{items:[],act:[]},A=(d.act||[]).reduce((a,x)=>a+(x.kc||0),0),M=(d.act||[]).filter(x=>!x.adim).reduce((a,x)=>a+(x.m||0),0),S=(d.act||[]).reduce((a,x)=>a+(x.adim||0),0),E=(d.items||[]).reduce((a,x)=>a+(x.kc||0),0);return{A,M,S,E}}
function ring(r,c,p,w){const L=2*Math.PI*r,o=L*(1-Math.min(1,p));return `<circle cx="100" cy="100" r="${r}" fill="none" stroke="${c}" stroke-opacity=".16" stroke-width="${w}"/><circle class="rg" cx="100" cy="100" r="${r}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-dasharray="${L.toFixed(1)}" stroke-dashoffset="${L.toFixed(1)}" data-o="${o.toFixed(1)}" transform="rotate(-90 100 100)"/>`}
function renderEgz(){const box=$('#p-egz');if(!box)return;const day=getDay(CUR),{A,M,S,E}=daySums(CUR),G=exGoal(),tdee=D?D.tdee:2000;
  const pA=A/G,pM=M/30,pS=S/8000,net=Math.round(tdee+A-E);
  const days=[];for(let i=6;i>=0;i--){const d=new Date(CUR+'T12:00:00');d.setDate(d.getDate()-i);days.push(iso(d))}
  const wk=days.map(k=>daySums(k).A),mx=Math.max(G*1.3,...wk),met=wk.filter(v=>v>=G).length,tot=wk.reduce((a,b)=>a+b,0);
  const need=D&&D.yon==='ver'?D.gunluk:0;
  box.innerHTML=`<p class="hi span">Egzersiz</p><p class="sub span">${D&&!D.stop?`Günlük hedef ${fmt(G)} kcal · ${D.yon==='ver'?'kilo verme planınızın parçası':D.yon==='al'?'kas kazanımını destekler':'formunuzu korur'}`:'Günlük hareketinizi takip edin.'}</p>
  <div class="dnav span"><button id="ePrev" aria-label="Önceki gün">‹</button><b>${lbl(CUR)}</b><button id="eNext" aria-label="Sonraki gün" ${CUR===TODAY?'disabled style="opacity:.35"':''}>›</button></div>
  ${CUR===TODAY&&GYM?GYM.section(fo):''}
  ${CUR===TODAY&&MODE==='cloud'?walkCard():''}
  <div class="card rings"><div class="rwrap"><svg viewBox="0 0 200 200" role="img" aria-label="Hareket halkaları">${ring(86,'var(--r1)',pA,18)}${ring(62,'var(--r2)',pM,18)}${ring(38,'var(--r3)',pS,18)}</svg>
     <div class="rc"><strong>${fmt(A)}</strong><span class="k">kcal</span></div></div>
   <div class="rleg">
     <div><i style="--c:var(--r1)"></i><span>Yakılan</span><b>${fmt(A)} / ${fmt(G)} kcal</b><small>${pA>=1?'Tamam ✓':'%'+Math.round(pA*100)}</small></div>
     <div><i style="--c:var(--r2)"></i><span>Süre</span><b>${fmt(M)} / 30 dk</b><small>${pM>=1?'Tamam ✓':'%'+Math.round(pM*100)}</small></div>
     <div><i style="--c:var(--r3)"></i><span>Adım</span><b>${fmt(S)} / 8.000</b><small>${pS>=1?'Tamam ✓':'%'+Math.round(pS*100)}</small></div></div>
   <div class="efoot"><div><span>Alınan</span><b>${fmt(E)}</b></div><div><span>Harcanan</span><b>${fmt(Math.round(tdee+A))}</b></div><div class="${net>=0?'ok':'wn'}"><span>${net>=0?'Açık':'Fazla'}${need?' · hedef '+fmt(need):''}</span><b>${fmt(Math.abs(net))}</b></div></div></div>
  <div class="card"><div class="mh"><h3>${CUR===TODAY?'Bugünün hareketleri':'Hareketler'}</h3><button class="btn mini" id="eOpen">+ Ekle</button></div>
   ${day.act.length?day.act.map((x,i)=>`<div class="li"><span>${esc(x.n)}<small>${x.adim?fmt(x.adim)+' adım':x.m+' dakika'}</small></span><em>${fmt(x.kc)}</em><button class="x" data-ead="${i}" aria-label="Sil">✕</button></div>`).join(''):'<p class="empty">Henüz hareket eklenmedi. Yürüyüş, spor ya da adım sayınızı ekleyin.</p>'}</div>
  <details class="card fold" data-f="ewk"${fo('ewk')}><summary><span><b>Son 7 gün</b><small>${fmt(tot)} kcal · ${met}/7 gün hedefte</small></span></summary>
   <div class="week"><div class="t" style="bottom:${G/mx*100}%"></div>${days.map((k,i)=>`<div class="wb ${k===CUR?'today':''}"><i style="height:${wk[i]/mx*100}%;background:${wk[i]>=G?'var(--r1)':'var(--r1s)'}"></i>${new Date(k+'T12:00:00').toLocaleDateString('tr-TR',{weekday:'short'})}</div>`).join('')}</div><p class="k">Kesikli çizgi günlük hedefiniz.</p></details>`;
  animRings('#p-egz');
  $('#ePrev').onclick=()=>{shift(-1)};$('#eNext').onclick=()=>{shift(1)};$('#eOpen').onclick=openE;walkBind();if(GYM)GYM.bind(box);
  $$('[data-ead]').forEach(b=>b.onclick=()=>{const r=day.act.splice(+b.dataset.ead,1)[0];if(r)logA('egz_sil',r.n+dayTag());saveLog();refreshDay()})}
/* ---- ağırlık antrenmanı (gym.js) ---- */
const GYM=window.DTGym&&window.DTGymData&&window.DTAnim?window.DTGym({esc,fmt,store,toast,openG,closeG,get sb(){return sb},cloud:()=>MODE==='cloud',key:()=>MODE==='cloud'?UID:MODE?'guest':'',kg:kgNow,stop:()=>!!(D&&D.stop),
  log:logA,refresh(){if(MODE&&$('#p-egz').classList.contains('on'))renderEgz()},
  addAct(d,o){const k=iso(d);getDay(k).act.push(o);saveLog(k);refreshDay()},
  delAct(d,gid){const k=iso(d),L=LOG[k]&&LOG[k].act,i=L?L.findIndex(x=>x.gid===gid):-1;if(i>=0){L.splice(i,1);saveLog(k);refreshDay()}}}):null;
/* ---- ölçümler ve barkod (olcum.js, barkod.js) ---- */
const OLC=window.DTOlcum&&window.DTOlcumHesap?window.DTOlcum({esc,fmt,toast,iso:d=>iso(d),D:()=>D,P:()=>PROFILE,LOG:()=>LOG,ad:()=>NAME,risk:f=>riskLvl(f)[0],log:logA,
  save(o){const P={...PROFILE};P.bel=Math.round(o.bel);if(P.ham)P.ham={...P.ham,bel:String(P.bel)};D=compute(P);o.fr=D.fr;P.olcumler=(P.olcumler||[]).filter(x=>x.d!==o.d).concat([o]).slice(-120);PROFILE=P;persistProfile(P,'Ölçümünüz kaydedildi');fillForm(P.ham||null);renderAll();logA('olcum',`Bel ${fmt(o.bel,1)} cm · ${o.k==='foto'?'fotoğraf tahmini':'mezura'}`)},
  sil(d){const P={...PROFILE};P.olcumler=(P.olcumler||[]).filter(x=>x.d!==d);PROFILE=P;persistProfile(P,'Ölçüm silindi');renderAll()},
  oyku(){const AL=Object.fromEntries(AILE),d=D;return[['Ailede',[...(+d.aDiyabet>0?['Diyabet ('+(d.aDiyabet==='5'?'birinci':'ikinci')+' derece)']:[]),...(d.aile||[]).map(a=>AL[a].replace(/ \(.*\)/,''))].join(', ')||'Belirtilmedi'],['Tansiyon ilacı',d.tansiyon==='1'?'Kullanıyor':'Kullanmıyor'],['Daha önce yüksek şeker',d.seker==='1'?'Evet':'Hayır'],['Alerji / intolerans',(d.alj||[]).map(x=>Object.fromEntries(ALJ)[x].replace(/ \(.*\)/,'')).join(', ')||'Belirtilmedi'],['Düzenli hareket',d.hareket==='1'?'Her gün en az 30 dk':'Günde 30 dk altı']]}}):null;
const BAR=window.DTBarkod?window.DTBarkod({esc,fmt,toast,store,ogun:OGUN,key:()=>MODE==='cloud'?UID:'guest',og:()=>OG,alj:()=>(D&&D.alj)||[],aljOf:n=>D?aljOf(n,D.alj):[],aljAd:{glu:'Glüten',sut:'Süt / laktoz',yum:'Yumurta',kuru:'Kuruyemiş',yerf:'Yer fıstığı',bal:'Balık',kab:'Kabuklu deniz ürünü',sus:'Susam'},
  ekle(x){getDay(CUR).items.push(x);saveLog();logA('yemek_ekle',`${OGUN.find(m=>m[0]===x.o)[1]}: ${x.n} · ${x.kc} kcal · barkod${dayTag()}`);closeSheet();refreshDay();toast(x.n+' eklendi')}}):null;
/* ---- yürüyüş: başlat / bitir, izin verilirse başlangıç ve bitiş noktası yönetimle paylaşılır ---- */
let WALK=null,WTICK=null;
const wKey=()=>'dt-walk-'+UID;
const wMin=()=>WALK?Math.max(0,Math.round((Date.now()-new Date(WALK.start))/60000)):0;
const wKc=m=>Math.round(3.5*kgNow()*m/60);
function wClock(){if(!WALK)return'';const s=Math.max(0,Math.floor((Date.now()-new Date(WALK.start))/1000)),h=Math.floor(s/3600),m=Math.floor(s%3600/60),x=s%60;return(h?h+':'+String(m).padStart(2,'0'):m)+':'+String(x).padStart(2,'0')}
function walkCard(){
  if(WALK)return`<div class="card wcard on span" id="wCard"><div class="wrow"><span class="wic" aria-hidden="true">🚶</span><span><b>Yürüyüştesiniz</b><small>${WALK.loc?'📍 Başlangıç noktası yönetimle paylaşıldı':'Konum paylaşılmadı'}</small></span><b class="wt" id="wT" aria-live="off">${wClock()}</b></div>
    <div class="row2"><button class="btn sec" id="wX">İptal</button><button class="btn" id="wEnd">Bitir</button></div></div>`;
  return`<div class="card wcard span" id="wCard"><div class="wrow"><span class="wic" aria-hidden="true">🚶</span><span><b>Yürüyüş</b><small>Başlatın, bitirince süre ve kalori otomatik eklensin</small></span><button class="btn" id="wGo">Başla</button></div>
    <p class="k wnote">📍 Başlarken telefon konum izni ister.</p></div>`}
function walkBind(){clearInterval(WTICK);if(!$('#wCard'))return;
  if(WALK){WTICK=setInterval(()=>{const t=$('#wT');if(!t){clearInterval(WTICK);return}t.textContent=wClock()},1000);
    $('#wEnd').onclick=walkEnd;$('#wX').onclick=walkCancel;return}
  $('#wGo').onclick=walkStart}
function walkStart(){walkGo(true)}
function getPos(t){return new Promise((ok,no)=>{if(!navigator.geolocation)return no({code:0});navigator.geolocation.getCurrentPosition(ok,no,{enableHighAccuracy:true,timeout:t||12000,maximumAge:30000})})}
const r6=v=>Math.round(v*1e6)/1e6;
async function walkGo(share){const b=$('#wGo');if(b){b.disabled=true;b.textContent=share?'Konum alınıyor…':'Başlıyor…'}
  let pos=null;
  if(share){try{pos=await getPos()}catch(e){toast(e&&e.code===1?'Konum izni verilmedi; yürüyüş konumsuz başladı':'Konum alınamadı; yürüyüş konumsuz başladı');
    if(e&&e.code===1)setTimeout(()=>openG('Konum izni kapalı',`<p>Yürüyüşte konum paylaşmak için izin gerekiyor:</p><ol class="ist"><li><span>1</span><p>${isIOS()?'Ayarlar → Gizlilik ve Güvenlik → Konum Servisleri → Safari Web Siteleri (ya da DengeTartı)':'Adres çubuğundaki kilit simgesi → Site ayarları → Konum'}</p></li><li><span>2</span><p><b>Uygulamayı Kullanırken</b> / <b>İzin ver</b>'i seçin, sonra yeniden başlatın.</p></li></ol>`),1500)}}
  const row=pos?{lat:r6(pos.coords.latitude),lng:r6(pos.coords.longitude),acc:Math.min(99999,Math.round(pos.coords.accuracy||0))}:{};
  let {data,error}=await sb.from('walks').insert(row).select('id,started_at').single();
  if(error&&/walks_one_open|duplicate/i.test(error.message||'')){const o=await sb.from('walks').select('id,started_at,lat').eq('user_id',UID).is('ended_at',null).maybeSingle();if(o.data){data=o.data;row.lat=o.data.lat;error=null;toast('Açık bir yürüyüşünüz vardı, oradan devam ediliyor')}}
  if(error){if(b){b.disabled=false;b.textContent='Başla'}return toast(/walks|relation|schema cache/i.test(error.message||'')?'Bu özellik henüz kurulmadı':trErr(error))}
  WALK={id:data.id,start:data.started_at,loc:row.lat!=null};store.set(wKey(),WALK);
  logA('yuruyus',WALK.loc?'Yürüyüşe başladı · konum paylaşıldı':'Yürüyüşe başladı');renderEgz();if(D)renderOzet()}
async function walkEnd(){if(!WALK)return;const b=$('#wEnd');b.disabled=true;b.textContent='Kaydediliyor…';
  const m=Math.max(1,wMin()),kc=wKc(m),up={ended_at:new Date().toISOString(),minutes:Math.min(1440,m),kc};
  if(WALK.loc){try{const p=await getPos(8000);up.end_lat=r6(p.coords.latitude);up.end_lng=r6(p.coords.longitude);up.end_acc=Math.min(99999,Math.round(p.coords.accuracy||0))}catch(e){}}
  const {error}=await sb.from('walks').update(up).eq('id',WALK.id).eq('user_id',UID);
  if(error){b.disabled=false;b.textContent='Bitir';return toast(trErr(error))}
  const k=iso(new Date(WALK.start));getDay(k).act.push({n:'Yürüyüş',m,kc,cat:'k',wid:WALK.id});saveLog(k);
  logA('yuruyus_bitir',`Yürüyüşü bitirdi · ${m} dk · ${kc} kcal`);WALK=null;store.set(wKey(),null);clearInterval(WTICK);
  toast(`Yürüyüş kaydedildi · ${m} dk · ${fmt(kc)} kcal`);refreshDay()}
async function walkCancel(){if(!WALK)return;if(!confirm('Yürüyüş iptal edilsin mi? Süre kaydedilmez.'))return;
  await sb.from('walks').delete().eq('id',WALK.id).eq('user_id',UID);logA('yuruyus_iptal','Yürüyüşü iptal etti');WALK=null;store.set(wKey(),null);clearInterval(WTICK);renderEgz();if(D)renderOzet()}
async function walkSync(){WALK=store.get(wKey(),null);try{const {data,error}=await sb.from('walks').select('id,started_at,lat').eq('user_id',UID).is('ended_at',null).maybeSingle();
  if(error)return;WALK=data?{id:data.id,start:data.started_at,loc:data.lat!=null}:null;store.set(wKey(),WALK);if($('#p-egz.on')||WALK)renderEgz()}catch(e){}}

function refreshDay(){renderKal();renderEgz();if(D)renderOzet()}
function openE(){ESEL=null;drawE();$('#esheet').classList.add('on');document.body.style.overflow='hidden'}
function closeE(){$('#esheet').classList.remove('on');document.body.style.overflow=''}
function drawE(){
  $('#ecats').innerHTML=ACAT.map(([k,n])=>`<button class="cat" data-ec="${k}" aria-pressed="${k===ECAT}">${n}</button>`).join('');
  $('#ebody').innerHTML=`${ESEL!==null?`<div class="epick"><div class="mh"><b>${ACT[ESEL][0]}</b><strong id="eKc">${fmt(Math.round(ACT[ESEL][1]*kgNow()*EMIN/60*EINT))} kcal</strong></div>
     <label class="k" for="eMin">Süre: <b id="eMinV">${EMIN} dakika</b></label><input type="range" id="eMin" min="5" max="180" step="5" value="${EMIN}">
     <div class="seg3">${INT.map(([n,v])=>`<button data-int="${v}" aria-pressed="${v===EINT}">${n}</button>`).join('')}</div>
     <button class="btn" id="eAdd">${lbl(CUR)==='Bugün'?'Bugüne':lbl(CUR)+' gününe'} ekle</button></div>`:''}
   <div class="agrid">${ACT.map((a,i)=>[a,i]).filter(([a])=>a[2]===ECAT).map(([a,i])=>`<button class="ab" data-ai="${i}" aria-pressed="${ESEL===i}"><span>${a[0]}</span><small>${fmt(Math.round(a[1]*kgNow()*30/60))} kcal / 30 dk</small></button>`).join('')}</div>
   <div class="steps"><label class="k" for="eStep">Adım sayısı</label><div class="actrow2"><input id="eStep" type="number" inputmode="numeric" placeholder="ör. 6500"><button class="btn sm" id="eStepAdd">Adım ekle</button></div></div>`;
  $$('[data-ec]').forEach(b=>b.onclick=()=>{ECAT=b.dataset.ec;ESEL=null;drawE()});
  $$('[data-ai]').forEach(b=>b.onclick=()=>{ESEL=+b.dataset.ai;drawE();$('#ebody').scrollTo({top:0,behavior:'smooth'})});
  const upd=()=>{$('#eKc').textContent=fmt(Math.round(ACT[ESEL][1]*kgNow()*EMIN/60*EINT))+' kcal';$('#eMinV').textContent=EMIN+' dakika'};
  if(ESEL!==null){$('#eMin').oninput=e=>{EMIN=+e.target.value;upd()};
    $$('[data-int]').forEach(b=>b.onclick=()=>{EINT=+b.dataset.int;$$('[data-int]').forEach(x=>x.setAttribute('aria-pressed',x===b));upd()});
    $('#eAdd').onclick=()=>{const a=ACT[ESEL],kc=Math.round(a[1]*kgNow()*EMIN/60*EINT),lv=INT.find(x=>x[1]===EINT)[0];getDay(CUR).act.push({n:a[0]+(EINT!==1?' · '+lv.toLocaleLowerCase('tr-TR'):''),m:EMIN,kc,cat:a[2]});saveLog();logA('egz_ekle',`${a[0]} · ${EMIN} dk · ${kc} kcal${dayTag()}`);ESEL=null;closeE();toast(`${fmt(kc)} kcal eklendi`);refreshDay()}}
  $('#eStepAdd').onclick=()=>{const n=Math.round(+$('#eStep').value||0);if(n<100||n>60000){toast('Geçerli bir adım sayısı girin');return}
    const kc=Math.round(n*kgNow()*.00057);getDay(CUR).act.push({n:'Adım',adim:n,m:0,kc});saveLog();logA('adim',`${n} adım · ${kc} kcal${dayTag()}`);closeE();toast(`${fmt(n)} adım · ${fmt(kc)} kcal eklendi`);refreshDay()}}
$$('#esheet [data-close]').forEach(b=>b.onclick=closeE);

/* ---- render: özet / sağlık / plan ---- */
function renderAll(){renderOzet();renderRisk();renderPlan();renderKal();renderEgz()}
const ICO={food:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M7 3v8M4 3v5a3 3 0 0 0 6 0V3M7 11v10M17 21V3c-2.2 1.6-3 4-3 7h3"/></svg>',
  run:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="14" cy="4.5" r="2"/><path d="M8 21l3-6 3 2v5M6 12l3-4 4 1 3 4 3 1M11 15l-2-3"/></svg>',
  water:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3s6 6.5 6 11a6 6 0 0 1-12 0c0-4.5 6-11 6-11z"/></svg>'};
function renderOzet(){const day=getDay(TODAY),{A,E}=daySums(TODAY),st=D.stop,tgt=st?2000:D.hedef,G=exGoal(),XA=st?0:Math.round(Math.max(0,A-G)/2),left=tgt+XA-E;
  const [vc,vcl]=vkiCat(D.vki),[rl,rcl]=riskLvl(D.fr),w=D.whtr?whtrCat(D.whtr):null;
  const dt=new Date().toLocaleDateString('tr-TR',{weekday:'long',day:'numeric',month:'long'});
  const pl=(g,n,v,t)=>`<button class="pl" data-gt="${g}"><span>${n}</span><b>${v}</b><small> / ${t}</small></button>`;
  $('#p-ozet').innerHTML=`${installBanner()}<p class="hi span">${hello()}</p><p class="date span">${dt}</p>${MODE==='cloud'&&UID?pushCard('ozet'):''}
  <section class="oz today" aria-label="Bugün"><div class="ozt"><div class="orb" id="oOrb"></div><div class="ozp">${pl('kal','Yenen',fmt(E),fmt(tgt+XA))}${pl('egz','Yakılan',fmt(A),fmt(G))}${pl('kal','Su',day.water,8)}</div></div>
   <div class="qa"><button data-qa="yemek">${ICO.food}Yemek</button><button data-qa="egz">${ICO.run}Egzersiz</button><button data-qa="su">${ICO.water}Su +1</button></div></section>
  ${goalCard()}${MODE==='cloud'&&UID?miniCard():''}
  <button class="card hs" data-gt="risk"><span class="mh"><h3>Sağlık göstergeleri</h3><span class="k">›</span></span>
   <span class="hsg"><span><span class="k">VKİ</span><b>${fmt(D.vki,1)}</b><span class="badge ${vcl}">${vc}</span></span>
   <span><span class="k">Bel / boy</span><b>${D.whtr?fmt(D.whtr,2):'–'}</b>${w?`<span class="badge ${w[1]}">${w[0]}</span>`:''}</span>
   <span><span class="k">Diyabet riski</span><b>${D.fr}</b><span class="badge ${rcl}">${rl}</span></span></span></button>`;
  drawOrb($('#oOrb'),E/(tgt+XA||1),left);wireGoal();wireInstall();
  $$('#p-ozet [data-gt]').forEach(b=>b.onclick=()=>tab(b.dataset.gt));
  $$('#p-ozet [data-qa]').forEach(b=>b.onclick=()=>quick(b.dataset.qa))}
function quick(a){if(!D)return;CUR=TODAY;
  if(a==='yemek'){tab('kal');renderKal();openSheet(nowMeal())}
  else if(a==='egz'){tab('egz');renderEgz();openE()}
  else if(a==='su'){const d=getDay(TODAY);d.water=Math.min(12,d.water+1);saveLog(TODAY);logA('su',d.water+' bardak');refreshDay();toast(`${d.water}. bardak eklendi`)}
  else if(a==='kilo'){tab('ozet');const r=$('#wRow');if(r){r.hidden=false;$('#wIn').focus()}}
  else if(a==='destek')openSupport();else if(a==='kulup')tab('kulup');else if(a==='bildirim')openN()}
function renderRisk(){const [rl,rcl,rtxt]=riskLvl(D.fr),pos=Math.min(1,D.fr/26);
  const notes={kalp:'Ailede erken yaşta kalp hastalığı var: tansiyon ve kolesterol kontrolü için aile hekiminizle görüşmeniz iyi olur.',htn:'Ailede yüksek tansiyon var: tansiyonunuzu ara ara ölçtürün; planınızda tuz daha az tutuldu.',kol:'Ailede yüksek kolesterol var: kan yağlarınızı ölçtürmeniz önerilir; planda doymuş yağ azaltıldı.',inme:'Ailede inme öyküsü var: tansiyon takibi önemli, hekiminize danışabilirsiniz.',obez:'Ailede obezite var: düzenli tartı ve bel ölçümüyle kendinizi takip etmeniz yeterli bir başlangıç.'};
  const t=[];if(+D.aDiyabet>0)t.push([I('var(--warn)'),`Ailede diyabet var (${D.aDiyabet==='5'?'birinci derece':'ikinci derece'} akraba): yılda bir kan şekeri kontrolü için aile hekiminize danışın.`]);
  D.aile.forEach(a=>t.push([I('var(--warn)'),notes[a]]));
  if(D.seker==='1')t.push([I('var(--bad)'),'Daha önce kan şekeriniz yüksek çıkmış: bunu hekiminizle konuşmanız önemli.']);
  if(D.fr>=15)t.push([I('var(--bad)'),'Diyabet risk skorunuz yüksek: kan şekeri ölçümü için yakın zamanda hekiminize başvurun.']);
  if(D.whtr&&D.whtr>=0.5)t.push([I('var(--warn)'),'Bel çevreniz boyunuzun yarısından fazla: karın bölgesindeki fazlalığı azaltmak kalp sağlığına iyi gelir.']);
  const g=[];if(D.hareket==='1')g.push('Her gün hareket ediyorsunuz');if(D.sebze==='1')g.push('Her gün sebze-meyve yiyorsunuz');if(D.vki>=18.5&&D.vki<25)g.push('Kilonuz boyunuza uygun');if(D.whtr&&D.whtr<0.5)g.push('Bel ölçünüz sağlıklı aralıkta');
  $('#p-risk').innerHTML=`<p class="hi">Sağlık göstergeleriniz</p><p>Amaç korkutmak değil, neye dikkat edebileceğinizi görmek.</p>
  ${g.length?`<div class="card good"><h3>İyi gidenler</h3>${g.map(x=>`<div class="tip">${T}<span>${x}</span></div>`).join('')}</div>`:''}
  <div class="card"><h3>Tip 2 diyabet risk skoru (FINDRISC)</h3><div class="big"><strong>${D.fr}</strong><span class="k">/ 26 puan</span><span class="badge ${rcl}">${rl}</span></div>
  <div class="bar"><i style="left:${Math.round(pos*100)}%"></i></div><div class="scale"><span>Düşük</span><span>Orta</span><span>Yüksek</span></div>
  <p style="margin-top:12px">Bu skordaki kişilerin <b>${rtxt}</b> önümüzdeki 10 yılda tip 2 diyabet geliştirir. Beslenme ve hareketle bu risk azaltılabilir.</p>${D.bel==null?'<p class="k" style="margin-top:6px">Bel ölçüsü girilmediği için skor eksik hesaplandı.</p>':''}</div>
  ${OLC?OLC.card():''}
  <button class="card nlink" id="toBell"><span>${t.length?`<b>${t.length} dikkat noktası</b> bildirimlerinizde`:'Öykünüzde öne çıkan bir risk yok'}</span><span class="k">Bildirimleri aç</span></button>`;
  $('#p-risk').insertAdjacentHTML('beforeend','<p class="foot">DengeTartı tanı koymaz. Sonuçlar bilgilendirme amaçlıdır; sağlık sorunlarınız için hekiminize, beslenme planınız için bir diyetisyene danışın.</p>');
  NOTES=t.map(x=>({ic:x[0],tx:x[1]}));renderBell();if(OLC)OLC.bind($('#p-risk'));$('#toBell').onclick=openN}
let W=[];
function renderPlan(){
  if(D.stop){const why=D.yas<18?'18 yaşından küçükler':D.vki<18.5?'Vücut kitle indeksi 18,5’in altında olanlar':'Hamilelik, kronik hastalık ya da yeme bozukluğu öyküsü olanlar';
    $('#p-plan').innerHTML=`<p class="hi">Beslenme planı</p><p>&nbsp;</p><div class="stop"><h3>Planınızı bir uzmanla hazırlayalım</h3><p>${why} için genel bir beslenme planı uygun değildir. Size özel planı bir diyetisyenin hazırlaması gerekir. Özet ve sağlık sonuçlarınızı görüşmeye götürebilirsiniz.</p></div>`;return}
  const r=[];if(D.fr>=12||+D.aDiyabet>0)r.push('Şekerli içecek ve beyaz un yerine tam tahıl; her öğünde lifli sebze');
  if(D.aile.includes('htn')||D.tansiyon==='1')r.push('Tuz günde 5 g’ın (1 tatlı kaşığı) altında; turşu ve hazır çorbayı azaltın');
  if(D.aile.includes('kol')||D.aile.includes('kalp'))r.push('Kızartma yerine fırın ve ızgara; haftada 2 kez balık veya baklagil');
  if(D.vki>=25)r.push('Günlük harcamanın yaklaşık 500 kcal altında; haftada 0,5 kg civarı sağlıklı kayıp');
  r.push('Günde 8–10 bardak su; haftada en az 150 dakika tempolu yürüyüş');
  const AJ=Object.fromEntries(ALJ),aj=D.alj.filter(k=>k!=='glu').map(k=>AJ[k].replace(/ \(.*\)/,'').toLocaleLowerCase('tr-TR'));
  if(D.alj.includes('glu'))r.push('Glüten: ekmek, makarna ve yulaf glütensiz karşılığıyla verildi. Paketli ürünlerde “glütensiz” ibaresini arayın; ortak tezgâh, tost makinesi ve kızartma yağından bulaşmaya dikkat edin');
  if(aj.length)r.push(`${aj.join(', ').replace(/^./,c=>c.toLocaleUpperCase('tr-TR'))} içeren öğünler planınızdan çıkarıldı. Hazır ürünlerde içindekiler listesini mutlaka okuyun`);
  if(D.sev.length||D.sevx)r.push('Sevmediğiniz yiyecekler planınıza konmadı; kalori takibinde öneri olarak da çıkmaz');
  W=week(D.hedef,D);
  if(!W.length){$('#p-plan').innerHTML=`<p class="hi">Beslenme planı</p><p>&nbsp;</p><div class="stop"><h3>Bu kısıtlarla otomatik plan çıkaramadık</h3><p>Seçtiğiniz alerji ve tercihler birlikte örnek menü havuzumuzdaki öğünlerin neredeyse hepsini dışarıda bırakıyor. Size uygun bir planı bir diyetisyenin hazırlaması daha doğru olur. Anketten tercihlerinizi de güncelleyebilirsiniz.</p></div>`;return}
  $('#p-plan').innerHTML=`<p class="hi">Haftalık plan</p><p class="sub">Boyunuza, kilonuza ve hedefinize göre hazırlandı.</p>
  <div class="card"><span class="k">Günlük hedef</span><div class="big"><strong>${fmt(D.hedef)}</strong><span class="k">kcal</span></div>
  <div class="macro"><i style="width:${D.pC}%;background:var(--c)"></i><i style="width:${D.pP}%;background:var(--p)"></i><i style="width:${D.pF}%;background:var(--f)"></i></div>
  <div class="legend"><span style="--cc:var(--c)">Karbonhidrat ${D.mC} g</span><span style="--cc:var(--p)">Protein ${D.mP} g</span><span style="--cc:var(--f)">Yağ ${D.mF} g</span></div></div>
  <div class="card calc" id="calCard"><div class="mh"><span class="cico">${CALI}</span><h3>Takvime aktar</h3></div>
   <p class="k">Menünüz ve hatırlatmalar telefonunuzun takvimine eklenir. Yarından başlar.</p>
   <div class="opts"><label class="chk"><input type="checkbox" id="cM" checked>Öğünler</label><label class="chk"><input type="checkbox" id="cE" checked>Egzersiz hatırlatması · 18:30</label><label class="chk"><input type="checkbox" id="cT" checked>Haftalık tartılma · 07:45</label></div>
   <div class="actrow2"><select id="cW" aria-label="Süre"><option value="1">1 hafta</option><option value="4" selected>4 hafta</option></select><button class="btn sm" id="cGo">Takvime aktar</button></div>
   <p class="k fine">iPhone'da açılan ekranda "Tümünü Ekle"ye dokunun. Android'de dosyayı takvim uygulamasıyla açın.</p></div>
  <div class="days">${W.map((d,i)=>`<button class="day" data-d="${i}" aria-pressed="${i===0}"><span>${d.g}</span><b>${i+1}</b></button>`).join('')}</div>
  <div class="card" id="dayc"></div>
  <button class="btn sec" id="toLog">Bu günün menüsünü kalori takibine ekle</button>
  <details class="card fold" data-f="kural"${fo('kural')}><summary><span><b>Size özel kurallar</b><small>${r.length} öneri</small></span></summary>${r.map(x=>`<div class="tip">${T}<span>${x}</span></div>`).join('')}</details>
  <p class="k fine">Örnek menü; prototipte diyetisyen onaylı öğün havuzu kullanılacaktır.</p>`;
  $('#cGo').onclick=()=>{const o={meals:$('#cM').checked,ex:$('#cE').checked,tart:$('#cT').checked,weeks:+$('#cW').value};if(!o.meals&&!o.ex&&!o.tart){toast('En az bir seçenek işaretleyin');return}sendICS(buildICS(o));logA('takvim',`Planı takvime aktardı · ${o.weeks} hafta`);toast('Takvim dosyası hazırlandı')};
  let cur=0;const sd=i=>{cur=i;const d=W[i];$$('.day').forEach(b=>b.setAttribute('aria-pressed',b.dataset.d==i));
    $('#dayc').innerHTML=d.it.map(([n,m])=>`<div class="meal"><span class="k">${n}</span><span>${m[0]}</span><em>${fmt(Math.round(m[1]*d.f/10)*10)} kcal</em></div>`).join('')+`<div class="meal"><span class="k">Toplam</span><span>${Math.abs(d.f-1)>.04?'Porsiyonlar yaklaşık '+fmt(d.f,2)+' katına ayarlandı':'Porsiyonlar standart'}</span><em>${fmt(Math.round(d.tot*d.f/10)*10)} kcal</em></div>`};
  $$('.day').forEach(b=>b.onclick=()=>sd(+b.dataset.d));sd(0);
  $('#toLog').onclick=()=>{const d=W[cur],day=getDay(TODAY);d.it.forEach(([n,m,o])=>{const kc=Math.round(m[1]*d.f/5)*5;day.items.push({n:m[0].split(',')[0],u:'plandan',kc,p:Math.round(kc*.18/4),c:Math.round(kc*.5/4),f:Math.round(kc*.32/9),o})});saveLog(TODAY);logA('menu',`${W[cur].g} menüsü kalori takibine eklendi`);toast('Menü kalori takibine eklendi');CUR=TODAY;refreshDay();tab('kal')}}

/* ---- kalori takibi ---- */
const iso=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
const TODAY=iso(new Date());let CUR=TODAY;
let LOG={};
const getDay=k=>LOG[k]||(LOG[k]={items:[],water:0,act:[]});
const saveLog=(k=CUR)=>persistDay(k);
function shift(n){const d=new Date(CUR+'T12:00:00');d.setDate(d.getDate()+n);const k=iso(d);if(k>TODAY)return;CUR=k;renderKal();renderEgz()}
$('#dPrev').onclick=()=>shift(-1);$('#dNext').onclick=()=>shift(1);
function lbl(k){if(k===TODAY)return'Bugün';const d=new Date(k+'T12:00:00'),y=new Date();y.setDate(y.getDate()-1);if(k===iso(y))return'Dün';return d.toLocaleDateString('tr-TR',{day:'numeric',month:'long',weekday:'short'})}
function nextMeal(day){if(CUR!==TODAY)return null;const ord=['kahvalti','ogle','ara','aksam'],i=ord.indexOf(nowMeal()),em=o=>!day.items.some(x=>x.o===o);return ord.slice(i).find(em)||(em('ara')&&new Date().getHours()<22?'ara':null)}
function renderKal(){const day=getDay(CUR),tgt=D&&!D.stop?D.hedef:2000;
  const E=day.items.reduce((a,x)=>a+x.kc,0),A=day.act.reduce((a,x)=>a+x.kc,0),XA=D&&!D.stop?Math.round(Math.max(0,A-D.exGoal)/2):A,left=tgt+XA-E;
  const sum=k=>day.items.reduce((a,x)=>a+(x[k]||0),0);
  $('#dLbl').textContent=lbl(CUR);$('#dNext').disabled=CUR===TODAY;$('#dNext').style.opacity=CUR===TODAY?.35:1;
  const pct=Math.max(0,Math.min(1,E/(tgt+XA||1)));drawOrb($('#kOrb'),pct,left);$('#eqEx').onclick=()=>tab('egz');
  $('#eT').textContent=fmt(tgt);$('#eE').textContent=fmt(E);$('#eA').textContent='+'+fmt(XA);
  const mt=D?{p:D.mP,c:D.mC,f:D.mF}:{p:90,c:250,f:70};
  $('#mb').innerHTML=[['c','Karbonhidrat','var(--c)'],['p','Protein','var(--p)'],['f','Yağ','var(--f)']].map(([k,n,col])=>`<div><span>${n}</span><b>${fmt(sum(k))} / ${mt[k]} g</b><i><u style="width:${Math.min(100,sum(k)/mt[k]*100)}%;background:${col}"></u></i></div>`).join('');renderMicro(day);
  /*msg*/const msg=E===0?'Güne bir kahvaltıyla başlayın; eklemek için öğünlerin yanındaki + düğmesine dokunun.':left<0?'Hedefin biraz üstündesiniz; sorun değil, akşam kısa bir yürüyüş iyi gelir.':pct>.85?'Hedefe çok yaklaştınız, harika gidiyorsunuz.':'Güzel gidiyor. Su içmeyi unutmayın.';
  $('#kMsg').textContent=msg;
  SUGUSED=new Set();const nm=nextMeal(day);$('#meals').innerHTML=`<div class="mh" style="margin-bottom:4px"><h3>Öğünler</h3><span class="k">${fmt(E)} kcal</span></div>`+OGUN.map(([o,n])=>{const it=day.items.map((x,i)=>[x,i]).filter(([x])=>x.o===o),s=it.reduce((a,[x])=>a+x.kc,0);
    return `<div class="mrow"><div class="mh"><b class="mt">${n}</b><span class="k">${s?fmt(s)+' kcal':''}</span><button class="plus" data-add="${o}" aria-label="${n} için ekle">+</button></div>${it.map(([x,i])=>`<div class="li"><span>${esc(x.n)}<small>${esc(x.u)}</small></span><em>${fmt(x.kc)}</em><button class="x" data-del="${i}" aria-label="Sil">✕</button></div>`).join('')}${o===nm?(()=>{const g=mealSuggest(day,o);return g?`<div class="sgl"><span>Öneri · ~${fmt(g.budget)} kcal</span>${g.top.map(x=>`<button data-ms="${o}" data-sg="${esc(x.n)}">${esc(x.n)}<em>${fmt(x.kc)}</em></button>`).join('')}</div>`:''})():''}</div>`}).join('');
  $$('#meals [data-ms]').forEach(b=>b.onclick=()=>{const i=ALL.findIndex(x=>x.n===b.dataset.sg);openSheet(b.dataset.ms);if(i>=0)pick(i)});
  $$('[data-add]').forEach(b=>b.onclick=()=>openSheet(b.dataset.add));
  $$('[data-del]').forEach(b=>b.onclick=()=>{const r=day.items.splice(+b.dataset.del,1)[0];if(r)logA('yemek_sil',r.n+dayTag());saveLog();refreshDay()});
  $('#water').innerHTML=Array.from({length:8},(_,i)=>`<button class="glass" data-w="${i}" aria-pressed="${i<day.water}" aria-label="${i+1}. bardak"></button>`).join('');
  $('#wTxt').textContent=`${day.water} / 8 bardak`;
  $$('[data-w]').forEach(b=>b.onclick=()=>{const i=+b.dataset.w;day.water=day.water===i+1?i:i+1;saveLog();logA('su',day.water+' bardak'+dayTag());renderKal();if(D&&CUR===TODAY)renderOzet()});
  if(MODE)renderBell();
  const days=[];for(let i=6;i>=0;i--){const d=new Date(CUR+'T12:00:00');d.setDate(d.getDate()-i);days.push(iso(d))}
  const vals=days.map(k=>(LOG[k]?LOG[k].items.reduce((a,x)=>a+x.kc,0):0)),mx=Math.max(tgt*1.25,...vals);
  const lg=vals.filter(v=>v>0);$('#wkSum').textContent=lg.length?`Ortalama ${fmt(Math.round(lg.reduce((a,b)=>a+b,0)/lg.length))} kcal · ${lg.filter(v=>v<=tgt).length}/${lg.length} gün hedefte`:'Henüz kayıt yok';
  $('#week').innerHTML=`<div class="t" style="bottom:${tgt/mx*100}%"></div>`+days.map((k,i)=>`<div class="wb ${k===CUR?'today':''}"><i style="height:${vals[i]/mx*100}%;${vals[i]>tgt?'background:var(--f)':''}"></i>${new Date(k+'T12:00:00').toLocaleDateString('tr-TR',{weekday:'short'})}</div>`).join('')}

/* ---- yiyecek ekleme paneli ---- */
let OG='kahvalti',CAT='',SEL=null,QTY=1;
$('#ogunSel').innerHTML=OGUN.map(([v,n])=>`<option value="${v}">${n}</option>`).join('');
$('#cats').innerHTML=`<button class="cat" data-c="" aria-pressed="true">Tümü</button>`+CATS.map(([k,n])=>`<button class="cat" data-c="${k}" aria-pressed="false">${n}</button>`).join('');
$$('#cats .cat').forEach(b=>b.onclick=()=>{CAT=b.dataset.c;$$('#cats .cat').forEach(x=>x.setAttribute('aria-pressed',x===b));list()});
const norm=s=>s.toLocaleLowerCase('tr-TR').replace(/[âî]/g,c=>({â:'a',î:'i'}[c]));
function aljWarn(n,long){if(!D||!D.alj||!D.alj.length)return'';const a=aljOf(n,D.alj);if(!a.length)return'';const N={glu:'glüten',sut:'süt',yum:'yumurta',kuru:'kuruyemiş',yerf:'yer fıstığı',bal:'balık',kab:'kabuklu deniz ürünü',sus:'susam'};
  const t=a.map(k=>N[k]).join(', ');return long?`⚠ ${t} içerebilir; alerji / intolerans listenizde var.`:`<br><span class="alw">⚠ ${t} içerebilir</span>`}
function list(){const q=norm($('#q').value.trim());const r=ALL.filter(x=>(!CAT||x.cat===CAT)&&(!q||norm(x.n).includes(q)));
  $('#flist').innerHTML=r.length?r.map(x=>`<button class="fi" data-i="${ALL.indexOf(x)}"><span>${x.n}${aljWarn(x.n)}</span><small>${x.u} · P ${fmt(x.p,0)} · K ${fmt(x.c,0)} · Y ${fmt(x.f,0)} g</small><em>${fmt(x.kc)} kcal</em></button>`).join(''):'<p class="empty">Sonuç bulunamadı. Farklı bir kelime deneyin.</p>';
  $$('.fi').forEach(b=>b.onclick=()=>pick(+b.dataset.i))}
function pick(i){SEL=ALL[i];QTY=1;drawPick();$('.pb').scrollTo({top:0,behavior:'smooth'})}
function drawPick(){if(!SEL){$('#pick').innerHTML='';return}const x=SEL,q=QTY;
  $('#pick').innerHTML=`<div class="pick"><h4>${x.n}</h4><span class="k">${x.u}</span>${aljWarn(x.n)?`<p class="alw" style="display:block;margin:6px 0 0">${aljWarn(x.n,1)}</p>`:''}
  <div class="step"><button id="qm" aria-label="Azalt">−</button><b>${fmt(q,1)} porsiyon</b><button id="qp" aria-label="Artır">+</button><span style="margin-left:auto;font-weight:700">${fmt(Math.round(x.kc*q))} kcal</span></div>
  <div class="pm"><span>Protein ${fmt(x.p*q,1)} g</span><span>Karbonhidrat ${fmt(x.c*q,1)} g</span><span>Yağ ${fmt(x.f*q,1)} g</span></div>${x.mi?`<div class="pm" style="margin-top:4px"><span>Lif ${fmt(x.mi[0]*q,1)} g</span><span>Şeker ${fmt(x.mi[1]*q,1)} g</span><span>Tuz ${fmt(x.mi[3]*q*2.5/1000,1)} g</span><span>Kalsiyum ${fmt(x.mi[4]*q)} mg</span><span>Demir ${fmt(x.mi[5]*q,1)} mg</span><span>C vit. ${fmt(x.mi[7]*q)} mg</span></div>`:''}
  <button class="btn sm" id="addIt" style="margin-top:12px">${{kahvalti:'Kahvaltıya',ogle:'Öğle yemeğine',aksam:'Akşam yemeğine',ara:'Ara öğüne'}[OG]} ekle</button></div>`;
  $('#qm').onclick=()=>{QTY=Math.max(.5,QTY-.5);drawPick()};$('#qp').onclick=()=>{QTY=Math.min(5,QTY+.5);drawPick()};
  $('#addIt').onclick=()=>{const day=getDay(CUR);day.items.push({n:x.n,u:(QTY===1?'':fmt(QTY,1)+' × ')+x.u,kc:Math.round(x.kc*QTY),p:x.p*QTY,c:x.c*QTY,f:x.f*QTY,mi:x.mi?x.mi.map(v=>Math.round(v*QTY*10)/10):null,o:OG});
    const rc=store.get('dt-recent-'+(UID||'guest'),[]).filter(n=>n!==x.n);rc.unshift(x.n);store.set('dt-recent-'+(UID||'guest'),rc.slice(0,8));saveLog();logA('yemek_ekle',`${OGUN.find(m=>m[0]===OG)[1]}: ${x.n}${QTY!==1?' ×'+fmt(QTY,1):''} · ${Math.round(x.kc*QTY)} kcal${dayTag()}`);closeSheet();refreshDay()}}
function recent(){const rc=store.get('dt-recent-'+(UID||'guest'),[]);$('#recent').innerHTML=rc.length?rc.map(n=>`<button data-rn="${esc(n)}">${esc(n)}</button>`).join(''):'';$('#recent').style.display=rc.length?'flex':'none';
  $$('[data-rn]').forEach(b=>b.onclick=()=>{const i=ALL.findIndex(x=>x.n===b.dataset.rn);if(i>=0)pick(i)})}
function openSheet(o){OG=o;$('#ogunSel').value=o;SEL=null;$('#q').value='';CAT='';$$('#cats .cat').forEach(x=>x.setAttribute('aria-pressed',x.dataset.c===''));drawPick();list();recent();$('#sheet').classList.add('on');document.body.style.overflow='hidden';setTimeout(()=>$('#q').focus(),60)}
function closeSheet(){$('#sheet').classList.remove('on');document.body.style.overflow=''}
$('#ogunSel').onchange=e=>{OG=e.target.value;drawPick()};
if(BAR)$('#bkAc').onclick=BAR.ac;else $('#bkAc').hidden=true;$('#q').oninput=list;$('#close').onclick=closeSheet;$('#scrim').onclick=closeSheet;
document.addEventListener('keydown',e=>{if(e.key==='Escape'){closeSheet();closeE();closeG();closeChat()}});
$('#ph').onchange=e=>{const f=e.target.files&&e.target.files[0];if(!f)return;const s=$('#phs');s.textContent='';const img=document.createElement('img');img.src=URL.createObjectURL(f);img.alt='Seçilen yemek fotoğrafı';const t=document.createElement('span');t.textContent='Fotoğraf alındı. Demoda yemeği aşağıdaki listeden seçin.';s.append(img,t)};


/* =========================================================
   Hesap ve veri katmanı (Supabase ya da misafir modu)
   ========================================================= */
const CFG=window.DT_CONFIG||{};
const START_HASH=location.hash;let RECOVERY=/type=recovery/.test(START_HASH);
const READY=!!(CFG.SUPABASE_URL&&CFG.SUPABASE_ANON_KEY&&!/YOUR|BURAYA/i.test(CFG.SUPABASE_URL+CFG.SUPABASE_ANON_KEY));
const sb=READY&&window.supabase?window.supabase.createClient(CFG.SUPABASE_URL,CFG.SUPABASE_ANON_KEY,{auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:true}}):null;
let MODE=null,UID=null,EMAIL='',NAME='',META={},NOTES=[],PROFILE=null,INBOX=[],NCH=null,NPOLL=null,NOFF=false;
let toastT;function toast(m){const t=$('#toast');t.textContent=m;t.classList.add('on');clearTimeout(toastT);toastT=setTimeout(()=>t.classList.remove('on'),2600)}
const TR={'Invalid login credentials':'E-posta veya şifre hatalı.','Email not confirmed':'E-posta adresiniz henüz onaylanmadı. Gelen kutunuzu kontrol edin.','User already registered':'Bu e-posta ile zaten bir hesap var. Giriş yapmayı deneyin.','Unable to validate email address: invalid format':'Geçerli bir e-posta adresi girin.','Failed to fetch':'Sunucuya ulaşılamadı. İnternet bağlantınızı kontrol edin.'};
function trErr(e){const m=(e&&e.message)||String(e);if(TR[m])return TR[m];if(/rate limit|too many/i.test(m))return'Çok fazla deneme yapıldı. Biraz sonra tekrar deneyin.';if(/password/i.test(m)&&/characters|short|weak/i.test(m))return'Şifre yeterince güçlü değil (en az 8 karakter).';if(/same.*password|different from the old/i.test(m))return'Yeni şifre eskisinden farklı olmalı.';return'Bir sorun oluştu: '+m}

/* ---- kalıcılık ---- */
async function loadData(){
  if(MODE==='guest'){LOG=store.get('dt-log-guest',{});META.avatar=store.get('dt-avatar-guest',null);NAME=store.get('dt-name-guest','');const p=store.get('dt-profile-guest',null);return p}
  const since=new Date();since.setDate(since.getDate()-60);
  const [pr,lg]=await Promise.all([
    sb.from('profiles').select('ad,form,avatar,email,created_at,kvkk_onay_tarihi,is_admin').eq('id',UID).maybeSingle(),
    sb.from('day_logs').select('day,items,water,act').eq('user_id',UID).gte('day',iso(since))]);
  let prd=pr;if(pr.error&&/column|does not exist/i.test(pr.error.message||'')){prd=await sb.from('profiles').select('ad,form,created_at,kvkk_onay_tarihi').eq('id',UID).maybeSingle();META.eski=true}
  if(prd.error)throw prd.error;if(lg.error)throw lg.error;
  if(prd.data){if(prd.data.ad)NAME=prd.data.ad;META.avatar=prd.data.avatar||null;META.created=prd.data.created_at;META.kvkk=prd.data.kvkk_onay_tarihi;META.admin=!!prd.data.is_admin}
  const pr2=prd;
  LOG={};(lg.data||[]).forEach(r=>LOG[r.day]={items:r.items||[],water:r.water||0,act:r.act||[]});
  return pr2.data?pr2.data.form:null}
async function persistProfile(P,msg){
  if(MODE==='guest'){store.set('dt-profile-guest',P);if(msg)toast(msg);return}
  const now=new Date().toISOString();let {data,error}=await sb.from('profiles').update({form:P,updated_at:now}).eq('id',UID).select('id');
  if(!error&&(!data||!data.length))({error}=await sb.from('profiles').insert({id:UID,ad:NAME||null,form:P,updated_at:now}));
  toast(error?'Kaydedilemedi: internet bağlantınızı kontrol edin':msg||'Profiliniz kaydedildi')}
const pend={};
function persistDay(k){
  if(MODE==='guest'){store.set('dt-log-guest',LOG);return}
  clearTimeout(pend[k]);pend[k]=setTimeout(async()=>{const d=getDay(k);
    const {error}=await sb.from('day_logs').upsert({user_id:UID,day:k,items:d.items,water:d.water,act:d.act,updated_at:new Date().toISOString()},{onConflict:'user_id,day'});
    if(error)toast('Kaydedilemedi: internet bağlantınızı kontrol edin')},600)}

/* ---- oturum ---- */
async function enter(mode,user){
  MODE=mode;UID=user?user.id:null;EMAIL=user?user.email:'';NAME=user&&user.user_metadata?user.user_metadata.ad||'':'';
  META={};NOTES=[];$('#acct').hidden=false;$('#bell').hidden=false;$('#cardBtn').hidden=mode!=='cloud';
  let form=null;
  try{form=await loadData()}catch(e){toast(trErr(e))}
  if(MODE==='cloud'&&EMAIL){const pk='dt-pav-'+EMAIL.toLowerCase(),pa=store.get(pk,null);if(pa&&okImg(pa)){try{localStorage.removeItem(pk)}catch(e){}if(!META.avatar){META.avatar=pa;saveMeta({avatar:pa},'Profil fotoğrafınız eklendi')}}}
  RUNS=null;if(MODE==='cloud')loadRuns(true);if(GYM)GYM.load();
  INBOX=[];NOFF=false;SUPN=0;fabDraw();if(MODE==='cloud'){loadInbox(true);inboxLive();supCount();fabTip();walkSync();if(store.get('dt-push-'+UID,false))pushSync(false).catch(()=>{})}
  if(MODE==='cloud'&&UID&&store.get('dt-open-'+UID,'')!==TODAY){store.set('dt-open-'+UID,TODAY);logA('acilis','Uygulamayı açtı')}
  drawAvatar();
  CUR=TODAY;
  if(form&&form.boy){PROFILE=form;fillForm(form.ham||null);D=compute(form);renderAll();show(5);tab('ozet');if(ACT0){const a=ACT0;ACT0=null;setTimeout(()=>quick(a),250)}else maybeOnboard()}
  else{fillForm(store.get('dt-form-'+(UID||'guest'),null));D=null;show(0)}
  renderBell()}
function leave(){if(GYM)GYM.stop();if(OLC)OLC.kapat();if(BAR)BAR.kapat();inboxStop();INBOX=[];SUPN=0;closeSupport();clearTimeout(FTIP);$('#sfabTip').hidden=true;$('#sfab').hidden=true;MODE=null;UID=null;EMAIL='';NAME='';D=null;LOG={};META={};NOTES=[];PROFILE=null;$('#acct').hidden=true;$('#bell').hidden=true;$('#cardBtn').hidden=true;closeN();authView('login');show(6)}

/* ---- giriş ekranı ---- */
function amsg(t,c){$('#aMsg').innerHTML=t?`<div class="amsg ${c||'bad'}">${esc(t)}</div>`:''}
function authView(v){['login','signup','forgot','reset'].forEach(x=>$('#f'+x[0].toUpperCase()+x.slice(1)).hidden=x!==v);
  $('#aSeg').hidden=!(v==='login'||v==='signup');$$('#aSeg button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.av===v));
  $('#guestBox').hidden=v==='reset';
  $('#aTitle').textContent={login:"DengeTartı'ya hoş geldiniz",signup:'Hesap oluşturun',forgot:'Şifrenizi mi unuttunuz?',reset:'Yeni şifrenizi belirleyin'}[v];
  $('#aSub').textContent={login:'Vücut ölçümleriniz, sağlık göstergeleriniz ve beslenmeniz tek yerde.',signup:'Birkaç saniye sürer.',forgot:'E-posta adresinizi yazın, size bir sıfırlama bağlantısı gönderelim.',reset:'Hesabınız için yeni bir şifre seçin.'}[v];amsg('')}
$$('[data-av]').forEach(b=>b.onclick=()=>authView(b.dataset.av));
const busy=(f,on)=>{const b=f.querySelector('.btn');b.disabled=on};
const needCfg=()=>{if(!sb){amsg('Veritabanı bağlantısı ayarlanmadığı için şu an hesapla giriş yapılamıyor. "Hesap açmadan dene" ile devam edebilirsiniz.','info');return true}return false};
$('#fLogin').onsubmit=async e=>{e.preventDefault();if(needCfg())return;const f=e.target,em=$('#lEmail').value.trim(),pw=$('#lPass').value;
  if(!em||!pw)return amsg('E-posta ve şifrenizi girin.');busy(f,true);
  const {data,error}=await sb.auth.signInWithPassword({email:em,password:pw});busy(f,false);if(error)return amsg(trErr(error));$('#lPass').value='';enter('cloud',data.user)};
$('#fSignup').onsubmit=async e=>{e.preventDefault();if(needCfg())return;const f=e.target,ad=$('#sAd').value.trim(),em=$('#sEmail').value.trim(),pw=$('#sPass').value;
  if(!ad||!em||!pw)return amsg('Adınızı, e-postanızı ve şifrenizi girin.');if(pw.length<8)return amsg('Şifre en az 8 karakter olmalı.');if(!$('#sKvkk').checked)return amsg('Devam etmek için açık rıza kutusunu işaretleyin.');
  busy(f,true);const {data,error}=await sb.auth.signUp({email:em,password:pw,options:{data:{ad,kvkk:true},emailRedirectTo:location.origin+location.pathname}});busy(f,false);
  if(error)return amsg(trErr(error));$('#sPass').value='';if(SAV)store.set('dt-pav-'+em.toLowerCase(),SAV);
  if(data.session){enter('cloud',data.user)}else{authView('login');$('#lEmail').value=em;amsg('Hesabınız oluşturuldu. E-postanıza gelen onay bağlantısına tıkladıktan sonra giriş yapabilirsiniz.','ok')}};
$('#fForgot').onsubmit=async e=>{e.preventDefault();if(needCfg())return;const f=e.target,em=$('#fEmail').value.trim();if(!em)return amsg('E-posta adresinizi girin.');
  busy(f,true);const {error}=await sb.auth.resetPasswordForEmail(em,{redirectTo:location.origin+location.pathname});busy(f,false);
  if(error)return amsg(trErr(error));amsg('Bu adrese kayıtlı bir hesap varsa sıfırlama bağlantısı gönderildi. Gelen kutunuzu kontrol edin.','ok')};
$('#fReset').onsubmit=async e=>{e.preventDefault();const f=e.target,pw=$('#rPass').value;if(pw.length<8)return amsg('Şifre en az 8 karakter olmalı.');
  busy(f,true);const {data,error}=await sb.auth.updateUser({password:pw});busy(f,false);if(error)return amsg(trErr(error));$('#rPass').value='';toast('Şifreniz güncellendi');enter('cloud',data.user)};
$('#guest').onclick=()=>{store.set('dt-mode','guest');enter('guest',null)};

/* ---- avatar, bildirimler, profil ---- */
function initials(){const n=(NAME||(MODE==='guest'?'Misafir':'')||EMAIL||'?').trim();return n.split(/\s+/).map(w=>w[0]).slice(0,2).join('').toLocaleUpperCase('tr-TR')}
const okImg=u=>typeof u==='string'&&/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(u);
function avatarHTML(){return okImg(META.avatar)?`<img src="${META.avatar}" alt="Profil fotoğrafı">`:`<span class="ini">${esc(initials())}</span>`}
function drawAvatar(){$('#acct').innerHTML=avatarHTML()}
function dailyNotes(){const out=[];if(!D||MODE===null)return out;const day=getDay(TODAY),h=new Date().getHours();
  if(h>=12&&!day.items.length)out.push({ic:I('var(--acc)'),tx:'Bugün henüz öğün eklemediniz. Kalori sekmesinden ekleyebilirsiniz.'});
  if(h>=15&&day.water<4)out.push({ic:I('var(--acc)'),tx:`Bugün ${day.water} bardak su içtiniz; hedefiniz 8 bardak.`});
  (RUNS||[]).forEach(r=>{const t=new Date(r.starts_at),dd=(t-Date.now())/864e5;if(r.cancelled||dd<0||dd>7)return;
    if(r.katildim){if(dd<1.5)out.push({ic:I('var(--r1)'),tx:`Koşu hatırlatması: ${r.title} · ${runWhen(t)} · ${r.location}`})}
    else out.push({ic:I('var(--r1)'),tx:`Yeni koşu: ${r.title} · ${runWhen(t)}. Kulüp sekmesinden katılabilirsiniz.`})});
  (RUNS||[]).filter(unread).forEach(r=>out.push({ic:I('var(--r1)'),tx:`${r.title} sohbetinde yeni mesaj var.`,k:r.son_mesaj}));
  if(h>=18&&!D.stop){const A=daySums(TODAY).A;if(A<D.exGoal)out.push({ic:I('var(--r1)'),tx:`Bugünkü egzersiz hedefinize ${fmt(D.exGoal-A)} kcal kaldı. Kısa bir yürüyüş yeter.`})}
  return out}
const allNotes=()=>NOTES.concat(dailyNotes());
/* yöneticinin bu üyeye özel gönderdiği bildirimler (007_ozel_bildirim.sql) */
const BELLI='<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="var(--acc)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15z"/><path d="M10 20.5a2 2 0 0 0 4 0"/></svg>';
function nAgo(t){const s=(Date.now()-new Date(t))/1000;if(s<60)return'az önce';if(s<3600)return Math.floor(s/60)+' dk önce';if(s<86400)return Math.floor(s/3600)+' saat önce';const d=Math.floor(s/86400);return d===1?'dün':d<7?d+' gün önce':new Date(t).toLocaleDateString('tr-TR',{day:'numeric',month:'long'})}
const inboxHTML=()=>INBOX.slice(0,30).map(x=>`<div class="tip im${x.read_at?'':' new'}">${BELLI}<span><b>${esc(x.title)}</b><span class="ib">${esc(x.body)}</span><small>DengeTartı ekibi · ${nAgo(x.created_at)}</small></span></div>`).join('');
async function loadInbox(first){if(MODE!=='cloud'||!sb||!UID||NOFF)return;const uid=UID;
  const {data,error}=await sb.from('notifications').select('id,title,body,created_at,read_at').eq('user_id',uid).order('id',{ascending:false}).limit(50);
  if(uid!==UID)return;if(error){if(/notifications|relation|schema cache|does not exist/i.test(error.message||''))NOFF=true;return}
  const old=new Set(INBOX.map(x=>x.id)),yeni=(data||[]).filter(x=>!x.read_at&&!old.has(x.id));INBOX=data||[];renderBell();
  if(!first&&yeni.length)gotNew(yeni)}
function gotNew(L){supCount();toast(L.length>1?`${L.length} yeni bildiriminiz var`:'Yeni bildirim: '+L[0].title);if($('#npanel').classList.contains('on'))inboxRead()}
function inboxLive(){inboxStop();if(MODE!=='cloud'||!sb||!UID)return;const uid=UID;
  try{NCH=sb.channel('dt-bildirim-'+uid).on('postgres_changes',{event:'INSERT',schema:'public',table:'notifications',filter:'user_id=eq.'+uid},p=>{const n=p&&p.new;if(!n||uid!==UID||INBOX.some(x=>x.id===n.id))return;INBOX.unshift(n);renderBell();gotNew([n])}).subscribe()}catch(e){NCH=null}
  NPOLL=setInterval(()=>{if(!document.hidden)loadInbox()},60000)}
function inboxStop(){clearInterval(NPOLL);NPOLL=null;if(NCH&&sb){try{sb.removeChannel(NCH)}catch(e){}}NCH=null}
async function inboxRead(){const ids=INBOX.filter(x=>!x.read_at).map(x=>x.id);if(!ids.length||!sb)return;const now=new Date().toISOString();INBOX.forEach(x=>{if(!x.read_at)x.read_at=now});
  const {error}=await sb.from('notifications').update({read_at:now}).in('id',ids);if(!error)logA('bildirim',ids.length>1?ids.length+' bildirimi okudu':'Bildirimi okudu')}
addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible'&&MODE==='cloud')loadInbox()});
const nKey=()=>'dt-seen-'+(UID||'guest');
function renderBell(){const n=allNotes(),seen=store.get(nKey(),[]),unread=n.filter(x=>!seen.includes(x.tx+(x.k||''))).length+INBOX.filter(x=>!x.read_at).length;
  $('#bellDot').hidden=!unread;$('#bellDot').textContent=unread>9?'9+':unread;
  try{if(navigator.setAppBadge){unread?navigator.setAppBadge(unread).catch(()=>{}):navigator.clearAppBadge().catch(()=>{})}}catch(e){}
  $('#nList').innerHTML=pushCard('bell')+inboxHTML()+(n.length?n.map(x=>`<div class="tip">${x.ic}<span>${esc(x.tx)}</span></div>`).join(''):INBOX.length?'':`<div class="tip">${T}<span>Şu an yeni bir bildiriminiz yok.</span></div>`)}
function openN(){renderBell();$('#npanel').classList.add('on');store.set(nKey(),allNotes().map(x=>x.tx+(x.k||'')));$('#bellDot').hidden=true;
  try{if(navigator.clearAppBadge)navigator.clearAppBadge().catch(()=>{})}catch(e){}inboxRead()}
function closeN(){$('#npanel').classList.remove('on')}
$('#bell').onclick=openN;$('#npanel').onclick=e=>{if(e.target.id==='npanel')closeN()};$('#nClose').onclick=closeN;
document.addEventListener('keydown',e=>{if(e.key==='Escape')closeN()});

$('#acct').onclick=()=>{show(5);$('#tabbar').style.display=D?'block':'none';tab('profil')};
async function saveMeta(patch,msg){
  if(MODE==='guest'){if('avatar' in patch)store.set('dt-avatar-guest',patch.avatar);if('ad' in patch)store.set('dt-name-guest',patch.ad);toast(msg);return}
  if(META.eski&&'avatar' in patch){toast('Fotoğraf için veritabanı güncellemesi (SQL) gerekiyor');return}
  const {error}=await sb.from('profiles').update({...patch,updated_at:new Date().toISOString()}).eq('id',UID);
  toast(error?'Kaydedilemedi: '+trErr(error):msg)}
function shrink(file){return new Promise((res,rej)=>{const img=new Image();img.onload=()=>{const S=256,c=document.createElement('canvas');c.width=c.height=S;const x=c.getContext('2d'),m=Math.min(img.width,img.height);
  x.drawImage(img,(img.width-m)/2,(img.height-m)/2,m,m,0,0,S,S);URL.revokeObjectURL(img.src);res(c.toDataURL('image/jpeg',.82))};img.onerror=rej;img.src=URL.createObjectURL(file)})}
const AKT={1.2:'Masa başı',1.375:'Hafif hareketli',1.55:'Orta hareketli',1.725:'Çok hareketli'};
function renderProfil(){const d=D,AL=Object.fromEntries(AILE),TL=Object.fromEntries(TER);
  const row=(k,v)=>`<div class="pr"><span>${k}</span><b>${v}</b></div>`;
  const since=META.created?new Date(META.created).toLocaleDateString('tr-TR',{day:'numeric',month:'long',year:'numeric'}):(MODE==='guest'?'Bu cihazda':'–');
  const aile=d?[...(+d.aDiyabet>0?['Diyabet ('+(d.aDiyabet==='5'?'birinci derece':'ikinci derece')+')']:[]),...d.aile.map(a=>AL[a])]:[];
  $('#p-profil').innerHTML=`
  <div class="phead"><label class="pav">${avatarHTML()}<input type="file" accept="image/*" id="avIn" aria-label="Profil fotoğrafı seç"><span class="cam"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/></svg></span></label>
   <div class="pname"><input id="nmIn" value="${esc(NAME)}" placeholder="Adınız" aria-label="Adınız" maxlength="40"><span class="k">${MODE==='guest'?'Misafir · veriler bu cihazda':esc(EMAIL)}</span></div></div>
  <div class="card"><h3>Vücut bilgileri</h3>${d?row('Yaş',d.yas)+row('Cinsiyet',d.cins==='e'?'Erkek':'Kadın')+row('Boy',fmt(d.boy)+' cm')+row('Kilo',fmt(d.kilo,1)+' kg')+row('Bel çevresi',d.bel?fmt(d.bel)+' cm':'–')+row('Vücut kitle indeksi',fmt(d.vki,1))+row('Hareket düzeyi',AKT[d.akt]||'–')+row('Günlük hedef',d.stop?'Uzmanla belirlenmeli':fmt(d.hedef)+' kcal')+row('Amaç',d.amac):'<p class="k">Henüz anket doldurulmadı.</p>'}
   <button class="btn sec sm" id="pEdit" style="margin-top:12px">${d?'Bilgilerimi güncelle':'Anketi doldur'}</button></div>
  <div class="card"><h3>Sağlık öyküsü</h3>${row('Ailede',aile.length?esc(aile.join(', ')):'Belirtilmedi')}${d?row('Tansiyon ilacı',d.tansiyon==='1'?'Evet':'Hayır')+row('Beslenme tercihi',d.ter.length?d.ter.map(x=>TL[x]).join(', '):'Yok')+row('Alerji / intolerans',d.alj.length?d.alj.map(x=>Object.fromEntries(ALJ)[x].replace(/ \(.*\)/,'')).join(', '):'Yok')+row('Sevmedikleri',esc([...d.sev.map(x=>Object.fromEntries(SEV)[x]),...(d.sevx?[d.sevx]:[])].join(', ')||'Belirtilmedi')):''}</div>
  <div class="card"><h3>Uygulama</h3>
   <button class="pr prb" id="pInst"><span>Ana ekrana ekle</span><b>${standalone()?'Eklendi ✓':'›'}</b></button>
   <button class="pr prb" id="pCal"><span>Haftalık planı takvime aktar</span><b>›</b></button>
   <button class="pr prb" data-kart><span>Üye kartı · Apple Wallet</span><b>›</b></button>
   <button class="pr prb" data-push><span>Telefon bildirimleri</span><b>${pushState()==='on'?'Açık · kapat ›':pushState()==='install'?'Ana ekrana ekleyin ›':'Kapalı ›'}</b></button>
   <button class="pr prb" data-destek><span>Yetkiliyle görüş${SUPN?`<span class="supb">${SUPN}</span>`:''}</span><b>›</b></button>
   <a class="pr prb" href="avantajlar" target="_blank" rel="noopener" style="text-decoration:none;color:inherit"><span>Üyelik avantajları · indirimler</span><b>›</b></a></div>
  <div class="card"><h3>Hesap</h3>${row('Üyelik',since)}${MODE==='cloud'?row('KVKK onayı',META.kvkk?new Date(META.kvkk).toLocaleDateString('tr-TR'):'–'):''}
   ${META.admin?`<a class="btn sm" href="admin" style="margin-top:12px;text-decoration:none">Admin paneline git</a>`:''}
   ${MODE==='cloud'?`<button class="pr prb" id="pPw" style="margin-top:8px"><span>Şifreyi değiştir</span><b>›</b></button><div id="pPwBox"></div>`:''}
   <div class="prow"><button class="btn sec sm" id="pOut">Çıkış yap</button><button class="btn sec sm dgb" id="pDel">${MODE==='guest'?'Verileri sil':'Hesabı sil'}</button></div><div id="pDelBox"></div></div>`;
  $('#avIn').onchange=async e=>{const f=e.target.files&&e.target.files[0];if(!f)return;try{META.avatar=await shrink(f);drawAvatar();renderProfil();saveMeta({avatar:META.avatar},'Fotoğrafınız güncellendi');logA('foto','Profil fotoğrafını değiştirdi')}catch(err){toast('Bu fotoğraf okunamadı')}};
  $('#nmIn').onchange=e=>{const v=e.target.value.trim().slice(0,40);if(!v){e.target.value=NAME;return}NAME=v;drawAvatar();if(D)renderOzet();saveMeta({ad:v},'Adınız güncellendi');logA('ad','Adını değiştirdi: '+v)};
  $('#pEdit').onclick=()=>show(1);
  $('#pInst').onclick=()=>{if(standalone()){toast('DengeTartı zaten ana ekranınızda');return}doInstall()};
  $('#pCal').onclick=()=>{if(!D||D.stop){toast('Önce anketi tamamlayın');return}tab('plan');setTimeout(()=>{const c=$('#calCard');if(c)c.scrollIntoView({behavior:'smooth',block:'center'})},80)};
  if($('#pPw'))$('#pPw').onclick=pwOpen;
  $('#pOut').onclick=async()=>{if(MODE==='cloud'&&sb){logA('cikis','Çıkış yaptı');await flushA();await sb.auth.signOut()}store.set('dt-mode',null);leave()};
  $('#pDel').onclick=()=>{$('#pDelBox').innerHTML=`<div class="stop" style="margin:12px 0 0"><p style="margin:0 0 10px;font-size:14px">${MODE==='guest'?'Bu cihazdaki anket ve kalori kayıtları silinecek.':'Hesabınız ve tüm verileriniz kalıcı olarak silinecek. Bu işlem geri alınamaz.'}</p><div class="row2"><button class="btn sec sm" id="dNo">Vazgeç</button><button class="btn sm" id="dYes" style="background:var(--bad)">Sil</button></div></div>`;
    $('#dNo').onclick=()=>{$('#pDelBox').innerHTML=''};$('#dYes').onclick=async()=>{
      if(MODE==='guest'){if(GYM)GYM.wipe();['dt-profile-guest','dt-log-guest','dt-form-guest','dt-recent-guest','dt-bar-guest','dt-avatar-guest','dt-name-guest','dt-seen-guest','dt-mode'].forEach(k=>{try{localStorage.removeItem(k)}catch(e){}});toast('Veriler silindi');leave();return}
      const {error}=await sb.rpc('delete_my_account');if(error){toast(trErr(error));return}
      if(GYM)GYM.wipe();['dt-form-'+UID,'dt-recent-'+UID,'dt-seen-'+UID,'dt-bar-'+UID].forEach(k=>{try{localStorage.removeItem(k)}catch(e){}});await sb.auth.signOut();toast('Hesabınız silindi');store.set('dt-mode',null);leave()}}}

/* şifre değiştirme: önce mevcut şifre doğrulanır, sonra yenisi kaydedilir */
function pwOpen(){const box=$('#pPwBox');if(!box)return;if(box.innerHTML){box.innerHTML='';return}
  box.innerHTML=`<form class="pwf" id="pwF" novalidate><input type="email" autocomplete="username" value="${esc(EMAIL)}" hidden>
   <div class="f"><label class="l" for="pw0">Mevcut şifre</label><input id="pw0" type="password" autocomplete="current-password"></div>
   <div class="f"><label class="l" for="pw1">Yeni şifre</label><input id="pw1" type="password" autocomplete="new-password"><small>En az 8 karakter</small></div>
   <div class="f"><label class="l" for="pw2">Yeni şifre (tekrar)</label><input id="pw2" type="password" autocomplete="new-password"></div>
   <label class="pwshow"><input type="checkbox" id="pwS"> Şifreleri göster</label>
   <p class="pwm" id="pwM" role="alert"></p>
   <div class="row2"><button class="btn sec sm" type="button" id="pwX">Vazgeç</button><button class="btn sm" type="submit">Şifreyi kaydet</button></div>
   <button class="link" type="button" id="pwF2" style="margin-top:6px">Mevcut şifremi hatırlamıyorum</button></form>`;
  const msg=(t,ok)=>{const m=$('#pwM');m.textContent=t||'';m.className='pwm'+(ok?' ok':'')};
  $('#pwS').onchange=e=>['pw0','pw1','pw2'].forEach(i=>$('#'+i).type=e.target.checked?'text':'password');
  $('#pwX').onclick=()=>{box.innerHTML=''};
  $('#pwF2').onclick=async()=>{const b=$('#pwF2');b.disabled=true;const {error}=await sb.auth.resetPasswordForEmail(EMAIL,{redirectTo:location.origin+location.pathname});b.disabled=false;
    if(error)return msg(trErr(error));msg(EMAIL+' adresine sıfırlama bağlantısı gönderildi. Bağlantıyı bu cihazda açın.',true)};
  $('#pw0').focus();
  $('#pwF').onsubmit=async e=>{e.preventDefault();const f=e.target,a=$('#pw0').value,b=$('#pw1').value,c=$('#pw2').value;
    if(!a)return msg('Mevcut şifrenizi girin.');if(b.length<8)return msg('Yeni şifre en az 8 karakter olmalı.');if(b!==c)return msg('Yeni şifreler birbiriyle aynı değil.');if(a===b)return msg('Yeni şifre eskisinden farklı olmalı.');
    busy(f,true);msg('');
    const r1=await sb.auth.signInWithPassword({email:EMAIL,password:a});
    if(r1.error){busy(f,false);return msg(/Invalid login/i.test(r1.error.message)?'Mevcut şifre hatalı.':trErr(r1.error))}
    const {error}=await sb.auth.updateUser({password:b});busy(f,false);
    if(error)return msg(trErr(error));
    logA('sifre','Şifresini değiştirdi');box.innerHTML='';toast('Şifreniz değiştirildi')}}

/* ---- etkinlik kaydı (admin paneli için) ---- */
const LQ=[];let LT=null,LOFF=false;
const dayTag=()=>CUR!==TODAY?' ('+lbl(CUR)+' için)':'';
const SRV=new Set(['anket','kilo','yemek_ekle','yemek_sil','egz_ekle','egz_sil','adim','su','foto','ad','menu']);/* bunları veritabanı tetikleyicileri yazar */
function logA(action,detail){if(MODE!=='cloud'||!sb||!UID||LOFF||SRV.has(action))return;const d=detail==null?null:String(detail).slice(0,300),last=LQ[LQ.length-1];
  if(last&&last.action===action&&action==='su')last.detail=d;else LQ.push({user_id:UID,action,detail:d});clearTimeout(LT);LT=setTimeout(flushA,2000)}
async function flushA(){clearTimeout(LT);if(!LQ.length||!sb)return;const b=LQ.splice(0);try{const {error}=await sb.from('activity_log').insert(b);if(error&&/activity_log|relation|schema cache|does not exist/i.test(error.message||''))LOFF=true}catch(e){}}
addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden')flushA()});
let SAV=null;
$('#sAv').onchange=async e=>{const f=e.target.files&&e.target.files[0];if(!f)return;try{SAV=await shrink(f);$('#sAvP').innerHTML=`<img src="${SAV}" alt="Seçilen profil fotoğrafı">`;$('#sAvT').textContent='Fotoğraf seçildi · değiştirmek için dokunun'}catch(err){toast('Bu fotoğraf okunamadı')}};

/* ---- koşu kulübü ---- */
let RUNS=null,RUNERR='',RBUSY=false;
const MON=['Oca','Şub','Mar','Nis','May','Haz','Tem','Ağu','Eyl','Eki','Kas','Ara'];
function runWhen(t){const d=new Date(t),n=new Date(),tm=d.toLocaleTimeString('tr-TR',{hour:'2-digit',minute:'2-digit'}),k=iso(d),y=new Date();y.setDate(n.getDate()+1);
  return (k===iso(n)?'Bugün':k===iso(y)?'Yarın':d.toLocaleDateString('tr-TR',{day:'numeric',month:'long',weekday:'long'}))+' '+tm}
function runIn(t){const m=(new Date(t)-Date.now())/6e4;if(m<0)return'';if(m<60)return Math.round(m)+' dk sonra';if(m<1440)return Math.round(m/60)+' saat sonra';return Math.round(m/1440)+' gün sonra'}
async function loadRuns(quiet){
  if(MODE!=='cloud'||!sb){RUNS=[];RUNERR='guest';if(!quiet)renderKulup();return}
  if(!quiet&&RUNS===null)renderKulup();
  const {data,error}=await sb.rpc('run_list');
  if(error){RUNS=[];RUNERR=/run_list|function|schema cache|does not exist/i.test(error.message||'')?'setup':error.message}else{RUNS=data||[];RUNERR=''}
  renderKulup();if(MODE)renderBell()}
const RI={pin:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/></svg>',
  km:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 18c3-8 13-4 16-12"/><circle cx="4" cy="18" r="1.5"/><circle cx="20" cy="6" r="1.5"/></svg>',
  ppl:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="8" r="3"/><path d="M3 20c.6-3.4 3-5 6-5s5.4 1.6 6 5M16 5.5a3 3 0 0 1 0 5.5M18 15c1.7.6 2.7 2.1 3 5"/></svg>'};
function runCard(r,next){const t=new Date(r.starts_at),past=t<new Date(),full=r.capacity&&r.katilimci>=r.capacity,
  lvl={Herkes:'b-ok','Başlangıç':'b-ok',Orta:'b-warn','İleri':'b-bad'}[r.level]||'b-ok';
  const added=past&&r.katildim&&Object.values(LOG).some(d=>(d.act||[]).some(a=>a.rid===r.id));
  let act='';
  if(r.cancelled)act='';
  else if(!past)act=r.katildim?`<button class="btn joined" data-rl="${r.id}">✓ Katılıyorsunuz · Vazgeç</button><button class="btn ghost" data-rc="${r.id}" aria-label="Takvime ekle">${CALI}</button>`
    :full?`<button class="btn" disabled>Kontenjan doldu</button>`:`<button class="btn" data-rj="${r.id}" style="background:var(--r1)">Katıl</button><button class="btn ghost" data-rc="${r.id}" aria-label="Takvime ekle">${CALI}</button>`;
  else if(r.katildim&&Date.now()-t<4*864e5&&r.distance_km)act=added?'<span class="badge b-ok">Egzersizlerinize eklendi ✓</span>':`<button class="btn sec" data-ra="${r.id}">Koşuyu egzersizlerime ekle · ~${fmt(Math.round(kgNow()*r.distance_km))} kcal</button>`;
  if(r.katildim&&r.chat&&r.chat!=='kapali'&&!r.cancelled)act+=`<button class="btn ghost chb" data-ch="${r.id}">${CHI} Sohbet${unread(r)?'<span class="udot" aria-label="Yeni mesaj"></span>':''}</button>`;
  if(r.map_url&&!past&&!r.cancelled)act+=`<a class="btn ghost" href="${esc(r.map_url)}" target="_blank" rel="noopener" aria-label="Haritada aç">${RI.pin}</a>`;
  return `<div class="card rev${next?' next':''}${r.cancelled||past?' off':''}">
   <div class="rtop"><div class="rdate"><b>${t.getDate()}</b><span>${MON[t.getMonth()]}</span></div><div><h3>${esc(r.title)}</h3><span class="k">${runWhen(t)}${!past&&!r.cancelled?' · '+runIn(t):''}</span></div>
    ${r.cancelled?'<span class="badge b-bad">İptal</span>':`<span class="badge ${lvl}">${esc(r.level)}</span>`}</div>
   <div class="rmeta"><span>${RI.pin}${esc(r.location)}</span>${r.distance_km?`<span>${RI.km}${fmt(r.distance_km,r.distance_km%1?1:0)} km</span>`:''}<span>${RI.ppl}${r.katilimci}${r.capacity?' / '+r.capacity:''} kişi</span></div>
   ${pplRow(r)}
   ${r.capacity&&!past&&!r.cancelled?`<div class="cap"><u style="width:${Math.min(100,r.katilimci/r.capacity*100)}%"></u></div>`:''}
   ${r.description&&(next||!past)?`<p class="rdesc">${esc(r.description)}</p>`:''}
   ${act?`<div class="ract">${act}</div>`:''}</div>`}
function faceIn(k){const src=k.ben&&okImg(META.avatar)?META.avatar:okImg(k.foto)?k.foto:null;
  return src?`<img src="${src}" alt="">`:`<i>${esc(k.ben?initials():(k.ad||'Ü')[0].toLocaleUpperCase('tr-TR'))}</i>`}
const blurName=n=>esc(n).replace(/\*\*\*/g,'<span class="bl" aria-hidden="true">xqmrt</span>');
function pplRow(r){const K=r.kisiler||[];if(!K.length||r.cancelled)return'';const sh=K.slice().sort((a,b)=>b.ben-a.ben),nm=sh.slice(0,2).map(k=>esc(k.ad)),rest=r.katilimci-nm.length;
  return `<div class="rppl"><span class="stack">${K.slice(0,6).map((k,i)=>`<button class="fc" data-pf="${r.id}:${i}" aria-label="${esc(k.ad)} profilini aç">${faceIn(k)}</button>`).join('')}${r.katilimci>6?`<button class="fc more" data-rp="${r.id}" aria-label="Tüm katılımcılar">+${r.katilimci-6}</button>`:''}</span>
   <button class="rn" data-rp="${r.id}">${nm.join(', ')}${rest>0?` ve ${rest} kişi daha`:''}${new Date(r.starts_at)<new Date()?' katıldı':' katılıyor'} ›</button></div>`}
function showPpl(r){const K=r.kisiler||[];openG(`Katılımcılar · ${r.katilimci} kişi`,`<div class="plist">${K.map((k,i)=>`<button class="pli" data-pf="${r.id}:${i}"><span class="fc">${faceIn(k)}</span><span><b>${k.ben?'Siz':blurName(k.ad)}</b><small>${k.yas?k.yas+' yaş · ':''}${k.kosu||0} kulüp koşusu</small></span><span class="k">›</span></button>`).join('')}</div>${r.katilimci>K.length?`<p class="k">ve ${r.katilimci-K.length} kişi daha</p>`:''}<p class="k fine">Gizlilik için adlar kısaltılarak gösterilir.</p>`);wirePf()}
function showP(r,i){const k=(r.kisiler||[])[i];if(!k)return;const ben=k.ben,ad=ben?esc(NAME||'Siz'):blurName(k.ad),yas=ben&&D?D.yas:k.yas,src=ben&&okImg(META.avatar)?META.avatar:okImg(k.foto)?k.foto:null;
  openG(ben?'Profiliniz':'Kulüp üyesi',`<div class="pv"><button class="pvimg" id="pvImg" aria-label="Fotoğrafı büyüt">${src?`<img src="${src}" alt="Profil fotoğrafı">`:`<i>${esc(ben?initials():(k.ad||'Ü')[0].toLocaleUpperCase('tr-TR'))}</i>`}</button>
   <h2 class="pvn">${ad}</h2>
   <div class="pvs"><div><b>${yas||'–'}</b><span>yaş</span></div><div><b>${k.kosu||0}</b><span>kulüp koşusu</span></div><div><b>${r.distance_km?fmt(r.distance_km,r.distance_km%1?1:0):'–'}</b><span>km · bu koşu</span></div></div>
   <p class="k" style="text-align:center">${esc(r.title)} · ${runWhen(new Date(r.starts_at))}</p>
   ${(r.kisiler||[]).length>1?`<button class="link" id="pvAll" style="justify-self:center">Tüm katılımcılar</button>`:''}
   ${ben?'':'<p class="k fine" style="text-align:center">Gizlilik için ad kısaltılmıştır.</p>'}</div>`);
  $('#pvImg').onclick=()=>{if(src)$('#pvImg').classList.toggle('zoom')};const a=$('#pvAll');if(a)a.onclick=()=>showPpl(r)}
function wirePf(){$$('[data-pf]').forEach(b=>b.onclick=e=>{e.stopPropagation();const [id,i]=b.dataset.pf.split(':'),r=RUNS.find(x=>x.id==id);if(r)showP(r,+i)})}
function renderKulup(){const box=$('#p-kulup');if(!box)return;
  const head=`<p class="hi span">Koşu kulübü</p><p class="sub span">Birlikte koşalım. Kulübün planladığı koşulara buradan katılın.</p>`;
  if(RUNERR==='guest'){box.innerHTML=head+`<div class="card span"><h3>Hesabınızla giriş yapın</h3><p class="k" style="margin:6px 0 12px">Koşu kulübüne katılmak için üye olmanız gerekiyor. Misafir modunda koşular gösterilmez.</p><button class="btn" id="kOut">Giriş yap / Kayıt ol</button></div>`;$('#kOut').onclick=()=>{store.set('dt-mode',null);leave()};return}
  if(RUNS===null){box.innerHTML=head+'<div class="card span"><p class="k">Koşular yükleniyor…</p></div>';return}
  if(RUNERR){box.innerHTML=head+`<div class="card span"><p class="k">${RUNERR==='setup'?'Koşu kulübü henüz kurulmadı (veritabanı güncellemesi bekleniyor).':'Koşular alınamadı: '+esc(RUNERR)}</p></div>`;return}
  const now=new Date(),up=RUNS.filter(r=>new Date(r.starts_at)>=now),past=RUNS.filter(r=>new Date(r.starts_at)<now&&r.katildim).reverse(),act=up.filter(r=>!r.cancelled);
  const nx=act[0],rest=up.filter(r=>r!==nx),mine=act.filter(r=>r.katildim).length;
  box.innerHTML=head+(nx?`<p class="lbl2">Sıradaki koşu</p>${runCard(nx,true)}`:`<div class="card span"><h3>Şu an planlanmış koşu yok</h3><p class="k" style="margin-top:6px">Yeni bir koşu eklendiğinde bildirimlerde göreceksiniz.</p></div>`)+
   (rest.length?`<p class="lbl2">Yaklaşan koşular</p>${rest.map(r=>runCard(r)).join('')}`:'')+
   (past.length?`<details class="card fold span" data-f="rpast"${fo('rpast')}><summary><span><b>Katıldığım koşular</b><small>${past.length} koşu · ${fmt(past.reduce((a,r)=>a+(+r.distance_km||0),0),1)} km</small></span></summary><div style="display:grid;gap:10px;margin-top:6px">${past.map(r=>runCard(r)).join('')}</div></details>`:'')+
   `<p class="k fine span">${mine?`${mine} koşuya katılıyorsunuz. `:''}Katılımcıların adları kısaltılarak gösterilir.</p>`;
  $$('#p-kulup [data-rj]').forEach(b=>b.onclick=()=>runAct(b,'run_join'));
  $$('#p-kulup [data-rp]').forEach(b=>b.onclick=()=>{const r=RUNS.find(x=>x.id==b.dataset.rp);if(r)showPpl(r)});
  wirePf();$$('#p-kulup [data-ch]').forEach(b=>b.onclick=()=>openChat(+b.dataset.ch));
  $$('#p-kulup [data-rl]').forEach(b=>b.onclick=()=>runAct(b,'run_leave'));
  $$('#p-kulup [data-rc]').forEach(b=>b.onclick=()=>{const r=RUNS.find(x=>x.id==b.dataset.rc);if(r){sendICS(runICS(r));logA('takvim','Koşuyu takvime ekledi: '+r.title)}});
  $$('#p-kulup [data-ra]').forEach(b=>b.onclick=()=>{const r=RUNS.find(x=>x.id==b.dataset.ra);if(!r)return;const k=iso(new Date(r.starts_at)),km=+r.distance_km,kc=Math.round(kgNow()*km);
    getDay(k).act.push({n:'Kulüp koşusu · '+r.title+' · '+fmt(km,km%1?1:0)+' km',m:Math.round(km*6.5),kc,cat:'k',rid:r.id});saveLog(k);toast(`${fmt(kc)} kcal egzersizlerinize eklendi`);refreshDay();renderKulup()})}
async function runAct(b,fn){if(RBUSY)return;RBUSY=true;b.disabled=true;const id=+(b.dataset.rj||b.dataset.rl);
  const {data,error}=await sb.rpc(fn,{eid:id});RBUSY=false;
  if(error){toast('İşlem yapılamadı: '+trErr(error));b.disabled=false;return}
  toast(fn==='run_leave'?'Katılımınız iptal edildi':({ok:'Koşuya katıldınız, görüşmek üzere!',dolu:'Üzgünüz, kontenjan doldu',gecmis:'Bu koşunun zamanı geçti',iptal:'Bu koşu iptal edildi',yok:'Koşu bulunamadı'})[data]||'Tamam');
  loadRuns(true)}
function runICS(r){const p=n=>String(n).padStart(2,'0'),z=d=>`${d.getUTCFullYear()}${p(d.getUTCMonth()+1)}${p(d.getUTCDate())}T${p(d.getUTCHours())}${p(d.getUTCMinutes())}00Z`,
  s=new Date(r.starts_at),e=new Date(s.getTime()+Math.max(45,Math.round((+r.distance_km||5)*7.5)+20)*6e4),st=z(new Date());
  const L=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//DengeTarti//Kulup//TR','METHOD:PUBLISH','BEGIN:VEVENT',`UID:kosu-${r.id}@dengetarti`,'DTSTAMP:'+st,'DTSTART:'+z(s),'DTEND:'+z(e),
    'SUMMARY:'+icsEsc('Koşu · '+r.title),'LOCATION:'+icsEsc(r.location),'DESCRIPTION:'+icsEsc((r.distance_km?fmt(r.distance_km,1)+' km · ':'')+r.level+(r.description?'\n'+r.description:'')+(r.map_url?'\n'+r.map_url:'')),
    'BEGIN:VALARM','ACTION:DISPLAY','DESCRIPTION:'+icsEsc(r.title),'TRIGGER:-PT1H','END:VALARM','END:VEVENT','END:VCALENDAR'];
  return L.map(icsFold).join('\r\n')+'\r\n'}

/* ---- koşu sohbeti ---- */
const CHI='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 5h16v11H9l-5 4z"/></svg>';
const seenKey=id=>'dt-chat-'+UID+'-'+id;
const unread=r=>!!(r&&r.katildim&&r.chat&&r.chat!=='kapali'&&r.son_mesaj&&r.son_mesaj>store.get(seenKey(r.id),0));
let CH=null,CMSG=[],CPPL={},CPOLL=null,CPULL=false;
/* canlı: yazıyor göstergesi, anlık mesaj ve çevrimiçi sayısı (Supabase Realtime, veritabanına yazmaz) */
const SID=Math.random().toString(36).slice(2,10);let RT=null,RTOK=false,TYP={},TYT=0,TYI=null;
const maskN=n=>{const w=(n||'').trim().split(/\s+/).filter(Boolean);return w.length?w[0].slice(0,2)+'***'+(w.length>1?' '+w[w.length-1][0]+'***':''):'Üye'};
function rtJoin(eid){rtLeave();if(!sb||!sb.channel)return;
  try{RT=sb.channel('dt-kosu-'+eid,{config:{broadcast:{self:false},presence:{key:SID}}});
    RT.on('broadcast',{event:'typing'},({payload:p})=>{if(p&&p.id&&p.id!==SID){TYP[p.id]={ad:String(p.ad||'Üye').slice(0,40),adm:!!p.adm,t:Date.now()};drawTyp()}})
      .on('broadcast',{event:'stop'},({payload:p})=>{if(p&&TYP[p.id]){delete TYP[p.id];drawTyp()}})
      .on('broadcast',{event:'msg'},({payload:p})=>{if(p&&TYP[p.id])delete TYP[p.id];drawTyp();pullChat()})
      .on('presence',{event:'sync'},()=>{try{const n=Object.keys(RT.presenceState()).length;$('#cOn').textContent=n>1?`${n} kişi şu an sohbette`:''}catch(e){}})
      .subscribe(st=>{RTOK=st==='SUBSCRIBED';if(RTOK)try{RT.track({at:Date.now()})}catch(e){}})}catch(e){RT=null}
  clearInterval(TYI);TYI=setInterval(()=>{const n=Date.now();let ch=false;for(const k in TYP)if(n-TYP[k].t>5000){delete TYP[k];ch=true}if(ch)drawTyp()},1000)}
function rtLeave(){clearInterval(TYI);TYP={};drawTyp();RTOK=false;$('#cOn').textContent='';if(RT){try{rtSend('stop');sb.removeChannel(RT)}catch(e){}RT=null}}
function rtSend(ev){if(!RT||!RTOK)return;try{RT.send({type:'broadcast',event:ev,payload:{id:SID,ad:META.admin?'Kulüp yöneticisi':maskN(NAME),adm:!!META.admin}})}catch(e){}}
function drawTyp(){const el=$('#cTyp');if(!el)return;const L=Object.values(TYP);el.classList.toggle('on',L.length>0);if(!L.length){el.innerHTML='';return}
  el.innerHTML=`<span class="dots"><i></i><i></i><i></i></span><span>${L.length>2?L.length+' kişi':L.slice(0,2).map(x=>`<b>${x.adm?'Kulüp yöneticisi':blurName(x.ad)}</b>`).join(' ve ')} yazıyor…</span>`}
async function openChat(id){const r=(RUNS||[]).find(x=>x.id===id);if(!r||!sb)return;CH=r;CMSG=[];CPPL={};
  $('#cTitle').textContent=r.title;$('#cSub').textContent=`${r.katilimci} katılımcı · ${r.chat==='herkes'?'herkes yazabilir':'yalnızca yönetici yazabilir'}`;
  const can=r.chat==='herkes';$('#cForm').hidden=!can;$('#cNote').hidden=can;$('#cNote').textContent='Bu sohbette yalnızca kulüp yöneticisi yazabilir. Duyuruları buradan takip edin.';
  $('#cBody').innerHTML='<p class="cempty">Mesajlar yükleniyor…</p>';$('#csheet').classList.add('on');document.body.style.overflow='hidden';
  rtJoin(r.id);await pullChat();clearInterval(CPOLL);CPOLL=setInterval(()=>{if(!document.hidden&&CH)pullChat()},RT?10000:4000)}
function closeChat(){const c=$('#csheet');if(!c||!c.classList.contains('on'))return;c.classList.remove('on');document.body.style.overflow='';clearInterval(CPOLL);rtLeave();CH=null;renderKulup();renderBell()}
$$('#csheet [data-close]').forEach(b=>b.onclick=closeChat);
async function pullChat(){if(!CH||CPULL)return;CPULL=true;const eid=CH.id,after=CMSG.length?CMSG[CMSG.length-1].id:0;
  try{const {data,error}=await sb.rpc('run_chat',{eid,after_id:after});
    if(error){if(!CMSG.length)$('#cBody').innerHTML=`<p class="cempty">${/run_chat|function|schema cache/i.test(error.message||'')?'Sohbet henüz kurulmadı (veritabanı güncellemesi bekleniyor).':'Mesajlar alınamadı.'}</p>`;return}
    if(!CH||CH.id!==eid)return;
    if(data&&data.length){const nk=data.some(m=>!m.yonetici&&!m.ben&&!(m.k in CPPL));
      if(nk){const p=await sb.rpc('run_chat_people',{eid});(p.data||[]).forEach(x=>CPPL[x.k]=x.foto);data.forEach(m=>{if(!(m.k in CPPL))CPPL[m.k]=null})}
      CMSG=CMSG.concat(data);store.set(seenKey(eid),CMSG[CMSG.length-1].id);CH.son_mesaj=Math.max(CH.son_mesaj||0,CMSG[CMSG.length-1].id)}
    if(!CMSG.length||data.length||after===0)drawChat()}finally{CPULL=false}}
function drawChat(){const b=$('#cBody'),near=b.scrollHeight-b.scrollTop-b.clientHeight<80;
  if(!CMSG.length){b.innerHTML=`<p class="cempty">${CH.chat==='herkes'?'Henüz mesaj yok. Koşu öncesi buluşma, tempo ya da ulaşım için ilk mesajı siz yazın.':'Henüz duyuru yok.'}</p>`;return}
  let out='',pd='';CMSG.forEach(m=>{const t=new Date(m.created_at),dk=iso(t);if(dk!==pd){out+=`<span class="cday">${lbl(dk)}</span>`;pd=dk}
    const av=m.yonetici?`<span class="fc" style="background:var(--r1);color:#fff">${CHI.replace('<svg','<svg width="16" height="16"')}</span>`:m.ben?'':`<span class="fc">${faceIn({ad:m.ad,foto:CPPL[m.k]})}</span>`;
    out+=`<div class="cm${m.ben?' me':''}${m.yonetici?' adm':''}">${av}<div class="bub">${m.ben?'':`<span class="who">${m.yonetici?'Kulüp yöneticisi':blurName(m.ad)}</span>`}${esc(m.body)}<time>${t.toLocaleTimeString('tr-TR',{hour:'2-digit',minute:'2-digit'})}</time></div></div>`});
  b.innerHTML=out;if(near||b.dataset.first!=='1'){b.scrollTop=b.scrollHeight;b.dataset.first='1'}}
$('#cIn').addEventListener('input',e=>{e.target.style.height='auto';e.target.style.height=Math.min(120,e.target.scrollHeight)+'px';
  if(!e.target.value.trim()){if(TYT){TYT=0;rtSend('stop')}return}const n=Date.now();if(n-TYT>2500){TYT=n;rtSend('typing')}});
$('#cIn').addEventListener('blur',()=>{if(TYT){TYT=0;rtSend('stop')}});
$('#cIn').addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.shiftKey&&!e.isComposing){e.preventDefault();$('#cForm').requestSubmit()}});
$('#cForm').onsubmit=async e=>{e.preventDefault();if(!CH)return;const v=$('#cIn').value.trim();if(!v)return;const btn=$('#cSend');btn.disabled=true;
  const {data,error}=await sb.rpc('run_send',{eid:CH.id,msg:v});btn.disabled=false;
  if(error){toast('Gönderilemedi: '+trErr(error));return}
  if(data==='ok'){TYT=0;rtSend('msg');$('#cIn').value='';$('#cIn').style.height='';$('#cBody').dataset.first='';await pullChat();$('#cBody').scrollTop=1e9;return}
  toast({hizli:'Biraz yavaş: art arda mesaj gönderilemez',kapali:'Bu sohbette şu an yalnızca yönetici yazabilir',katilimci_degil:'Sohbete yazmak için koşuya katılın',gecersiz:'Mesaj boş ya da çok uzun (en fazla 500 karakter)',yok:'Koşu bulunamadı'}[data]||'Gönderilemedi');
  if(data==='kapali'){CH.chat='yonetici';$('#cForm').hidden=true;$('#cNote').hidden=false;loadRuns(true)}};

/* ---- takvim (.ics) ---- */
const CALI='<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="5" width="16" height="16" rx="3"/><path d="M8 3v4M16 3v4M4 10h16M9 14h2M13 14h2M9 17h2"/></svg>';
const icsEsc=t=>String(t).replace(/\\/g,'\\\\').replace(/;/g,'\;').replace(/,/g,'\\,').replace(/\r?\n/g,'\\n');
function icsFold(line){const enc=new TextEncoder();let out='',n=0;for(const ch of line){const b=enc.encode(ch).length;if(n+b>74){out+='\r\n ';n=1}out+=ch;n+=b}return out}
function buildICS(o){const p=n=>String(n).padStart(2,'0'),dt=(d,mins)=>{mins=Math.min(mins,23*60+59);return `${d.getFullYear()}${p(d.getMonth()+1)}${p(d.getDate())}T${p(Math.floor(mins/60))}${p(mins%60)}00`};
  const stamp=new Date().toISOString().replace(/[-:]/g,'').replace(/\.\d+/,''),L=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//DengeTarti//Plan//TR','CALSCALE:GREGORIAN','METHOD:PUBLISH','X-WR-CALNAME:DengeTartı'];
  const rr=o.weeks>1?'RRULE:FREQ=WEEKLY;COUNT='+o.weeks:null;let uid=0;
  const ev=(d,s,e,sum,desc,alarm)=>{L.push('BEGIN:VEVENT',`UID:dt${stamp}-${uid++}@dengetarti`,'DTSTAMP:'+stamp,'DTSTART:'+dt(d,s),'DTEND:'+dt(d,e),'SUMMARY:'+icsEsc(sum));if(desc)L.push('DESCRIPTION:'+icsEsc(desc));if(rr)L.push(rr);
    if(alarm)L.push('BEGIN:VALARM','ACTION:DISPLAY','DESCRIPTION:'+icsEsc(sum),'TRIGGER:-PT0M','END:VALARM');L.push('END:VEVENT')};
  const TM={'Kahvaltı':[480,30],'Ara öğün':[630,15],'Öğle':[780,40],'İkindi':[990,15],'Akşam':[1170,40]};
  const G=exGoal(),mins=Math.max(15,Math.min(90,Math.round(G/(5*kgNow()/60)/5)*5)),start=new Date();start.setHours(12,0,0,0);start.setDate(start.getDate()+1);
  if(!W.length)W=week(D.hedef,D);
  for(let i=0;i<7;i++){const d=new Date(start);d.setDate(start.getDate()+i);const P=W[(d.getDay()+6)%7];
    if(o.meals)P.it.forEach(([n,m])=>{const t=TM[n]||[720,30],kc=Math.round(m[1]*P.f/10)*10;ev(d,t[0],t[0]+t[1],`${n} · ${m[0].split(',')[0]}`,`${m[0]}\nYaklaşık ${kc} kcal. DengeTartı'da Kalori sekmesinden kaydedebilirsiniz.`,false)});
    if(o.ex)ev(d,1110,1110+mins,`Egzersiz · ${fmt(G)} kcal`,`Günlük hedefiniz ${fmt(G)} kcal yakmak. Örnek: ${mins} dakika tempolu yürüyüş. Yaptığınızı DengeTartı'da Egzersiz sekmesine ekleyin.`,true)}
  if(o.tart)ev(start,465,480,'Haftalık tartılma','Sabah aç karnına, tuvaletten sonra tartılın ve kilonuzu DengeTartı Özet ekranından kaydedin.',true);
  L.push('END:VCALENDAR');return L.map(icsFold).join('\r\n')+'\r\n'}
function sendICS(txt){
  if(/^https?:$/.test(location.protocol)&&!/^(localhost|127\.|\[::1\])/.test(location.hostname)){const f=document.createElement('form');f.method='POST';f.action='/api/ics';f.style.display='none';
    const i=document.createElement('textarea');i.name='ics';i.value=txt;f.append(i);document.body.append(f);f.submit();f.remove();return}
  const u=URL.createObjectURL(new Blob([txt],{type:'text/calendar;charset=utf-8'})),a=document.createElement('a');a.href=u;a.download='dengetarti-plan.ics';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),5000)}

/* ---- ana ekrana ekleme (PWA) ---- */
let BIP=null,ACT0=new URLSearchParams(location.search).get('a');
if(ACT0||/[?&]src=/.test(location.search))try{history.replaceState(null,'',location.pathname+location.hash)}catch(e){}
addEventListener('beforeinstallprompt',e=>{e.preventDefault();BIP=e;if(D&&MODE)renderOzet()});
addEventListener('appinstalled',()=>{BIP=null;logA('pwa','Ana ekrana ekledi');toast('DengeTartı ana ekrana eklendi');if(D)renderOzet()});
const standalone=()=>matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;
const isIOS=()=>/iphone|ipad|ipod/i.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
function installBanner(){if(standalone()||store.get('dt-inst-x',false)||(!BIP&&!isIOS()))return'';
  return `<div class="card inst span"><img src="icons/icon-192.png" alt=""><span><b>Ana ekrana ekleyin</b><small>Uygulama gibi tek dokunuşla açılır</small></span><button class="btn mini" id="instGo">Ekle</button><button class="x" id="instX" aria-label="Gizle">✕</button></div>`}
function wireInstall(){const g=$('#instGo');if(!g)return;g.onclick=doInstall;$('#instX').onclick=()=>{store.set('dt-inst-x',true);renderOzet()}}
function doInstall(){if(BIP){BIP.prompt();BIP.userChoice.then(()=>{BIP=null;if(D)renderOzet()});return}
  const ios=isIOS(),sh='<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="vertical-align:-3px"><path d="M12 3v12M8 7l4-4 4 4"/><path d="M6 11H5v10h14V11h-1"/></svg>';
  openG('Ana ekrana ekleyin',ios?`<ol class="ist"><li><span>1</span><p>Safari'de alttaki ${sh} <b>Paylaş</b> düğmesine dokunun.</p></li><li><span>2</span><p>Listeyi kaydırıp <b>Ana Ekrana Ekle</b>'yi seçin.</p></li><li><span>3</span><p>Sağ üstteki <b>Ekle</b>'ye dokunun.</p></li></ol><p class="k">DengeTartı kendi simgesiyle, tam ekran açılır. Bildirim rozeti de simgede görünür.</p>`
   :`<ol class="ist"><li><span>1</span><p>Tarayıcı menüsünü (⋮) açın.</p></li><li><span>2</span><p><b>Ana ekrana ekle</b> ya da <b>Uygulamayı yükle</b>'yi seçin.</p></li></ol><p class="k">Android'de simgeye basılı tutunca Yemek, Egzersiz, Su ve Kilo kısayolları çıkar.</p>`)}
/* ---- üye kartı ve Apple Wallet ---- */
const memberCode=id=>'DT-'+String(id).replace(/-/g,'').slice(0,8).toUpperCase();
const KARTI='<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="3"/><path d="M3 10h18M7 15h4"/></svg>';
const LOGOW='<svg viewBox="88 120 336 280" aria-hidden="true"><g fill="none" stroke="#fff" stroke-linecap="round" stroke-width="28"><rect x="104" y="136" width="304" height="248" rx="72"/><path d="M180 236a76 76 0 0 1 152 0M256 236l34-34"/></g><circle cx="196" cy="320" r="18" fill="#fff"/><circle cx="316" cy="320" r="18" fill="#fff"/></svg>';
const WALI='<svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><rect x="2" y="4" width="20" height="16" rx="4" fill="#fff"/><rect x="2" y="4" width="20" height="6" rx="3" fill="#34c759"/><rect x="2" y="7" width="20" height="6" rx="3" fill="#ffcc00"/><rect x="2" y="10" width="20" height="6" rx="3" fill="#ff3b30"/><rect x="2" y="13" width="20" height="7" rx="3" fill="#e5e5ea"/></svg>';
function qrSVG(t){if(typeof qrcode!=='function')return'';const q=qrcode(0,'M');q.addData(t);q.make();const n=q.getModuleCount();let d='';
  for(let r=0;r<n;r++)for(let c=0;c<n;c++)if(q.isDark(r,c))d+=`M${c} ${r}h1v1h-1z`;
  return `<svg viewBox="-3 -3 ${n+6} ${n+6}" shape-rendering="crispEdges" role="img" aria-label="Üye kodu QR: ${t}"><rect x="-3" y="-3" width="${n+6}" height="${n+6}" fill="#fff"/><path d="${d}" fill="#111"/></svg>`}
function miniCard(){const k=memberCode(UID);return `<button class="mkart span" data-kart aria-label="Üye kartımı göster"><span><small>ÜYE KARTIM</small><b>${esc(NAME||EMAIL||'Üye')}</b><code>${k}</code></span><span class="go"><span class="qr">${qrSVG(k)}</span>Göster</span></button>`}
function openCard(){
  if(MODE!=='cloud'||!UID){openG('Üye kartı',`<p>Üye kartı hesabınıza bağlıdır. Misafir modunda kart oluşturulamaz.</p><button class="btn" id="mcOut" style="width:100%;margin-top:12px">Giriş yap / Kayıt ol</button>`);$('#mcOut').onclick=()=>{closeG();store.set('dt-mode',null);leave()};return}
  const k=memberCode(UID),since=META.created?new Date(META.created).toLocaleDateString('tr-TR',{month:'long',year:'numeric'}):'–',apple=isIOS()||/Macintosh/.test(navigator.userAgent);
  openG('Üye kartı',`<div class="mcard" id="mcard"><span class="mholo" aria-hidden="true"></span><div class="mch"><span class="mcl">${LOGOW}</span><b>DengeTartı</b><em>ÜYE KARTI</em></div>
    <div><small>ÜYE</small><b class="mcn">${esc(NAME||EMAIL||'Üye')}</b></div>
    <div class="mcr"><span><small>ÜYE KODU</small><b>${k}</b></span><span><small>ÜYELİK</small><b>${esc(since)}</b></span></div>
    <div class="mcq">${qrSVG(k)}<span>${k}</span></div></div>
   <a class="mav" href="avantajlar" target="_blank" rel="noopener"><span>🎁</span><span><b>Üyelik avantajları</b><small>Anlaşmalı yerlerde indirim · kartınızı gösterin</small></span><span>›</span></a>
   <p class="mtip" id="mTip">Hologramı görmek için telefonu hafifçe eğin ya da kartın üzerinde parmağınızı gezdirin</p>
   <p class="k" style="text-align:center;margin:10px 0 0">Kulüp koşularına ve etkinliklere gelirken bu kodu görevliye gösterin.</p>
   <button class="awb" id="awAdd">${WALI}<span>Apple Wallet'a Ekle</span></button>
   <p class="k" id="awM" style="text-align:center;margin:8px 0 0">${apple?'Kart iPhone\'unuzun Cüzdan uygulamasına eklenir; kilit ekranından tek dokunuşla açılır.':'Apple Wallet iPhone ve Mac\'te çalışır. Android\'de kartı buradan gösterebilir ya da ekran görüntüsünü alabilirsiniz.'}</p>`);
  $('#awAdd').onclick=addWallet;holo($('#mcard'))}
/* hologram: eğim (jiroskop), dokunma/fare ya da kendiliğinden yavaş parıltı */
function holo(el){if(!el)return;const red=matchMedia('(prefers-reduced-motion: reduce)').matches;let last=0,raf=0,gy=false;
  const set=(x,y)=>{x=Math.min(1,Math.max(0,x));y=Math.min(1,Math.max(0,y));el.style.setProperty('--mx',x.toFixed(3));el.style.setProperty('--my',y.toFixed(3));
    if(!red){el.style.setProperty('--ry',((x-.5)*16).toFixed(2)+'deg');el.style.setProperty('--rx',((.5-y)*12).toFixed(2)+'deg')}};
  const pt=e=>{const r=el.getBoundingClientRect();last=Date.now();set((e.clientX-r.left)/r.width,(e.clientY-r.top)/r.height)};
  el.addEventListener('pointermove',pt);el.addEventListener('pointerdown',pt);
  el.addEventListener('pointerleave',()=>{last=Date.now()-1500;if(!red){el.style.setProperty('--rx','0deg');el.style.setProperty('--ry','0deg')}});
  const ori=e=>{if(e.gamma==null)return;gy=true;last=Date.now();set(.5+e.gamma/50,.5+(e.beta-45)/60)};
  const listen=()=>addEventListener('deviceorientation',ori);
  const D=window.DeviceOrientationEvent;
  if(D&&typeof D.requestPermission==='function'){el.addEventListener('click',()=>{if(gy)return;D.requestPermission().then(r=>{if(r==='granted'){listen();const t=$('#mTip');if(t)t.textContent='Telefonu eğdikçe hologram hareket eder'}}).catch(()=>{})},{once:true})}
  else if(D)listen();
  const loop=t=>{if(!el.isConnected||!$('#gsheet').classList.contains('on')){removeEventListener('deviceorientation',ori);return}
    if(Date.now()-last>2000){const x=.5+.38*Math.sin(t/1700),y=.35+.22*Math.cos(t/2300);el.style.setProperty('--mx',x.toFixed(3));el.style.setProperty('--my',y.toFixed(3))}
    raf=requestAnimationFrame(loop)};
  if(!red)raf=requestAnimationFrame(loop)}
async function addWallet(){const b=$('#awAdd'),m=$('#awM');b.disabled=true;m.className='k';m.textContent='Kart hazırlanıyor…';
  try{const {data}=await sb.auth.getSession(),tok=data&&data.session&&data.session.access_token;if(!tok)throw new Error('Oturumunuz kapanmış; yeniden giriş yapın.');
    const r=await fetch('/api/pass',{method:'POST',headers:{Authorization:'Bearer '+tok}});
    if(r.status===501){m.textContent='Apple Wallet kartı çok yakında. Şimdilik bu ekrandaki kodu gösterebilirsiniz.';b.disabled=false;return}
    const j=await r.json().catch(()=>({}));if(!r.ok||!j.url)throw new Error(j.hata||'Kart oluşturulamadı.');
    logA('wallet','Üye kartını Apple Wallet\'a ekledi');m.textContent='Açılan ekranda sağ üstteki “Ekle”ye dokunun.';location.href=j.url}
  catch(e){m.className='k alw';m.textContent=e.message||String(e)}b.disabled=false}
document.addEventListener('click',e=>{if(e.target.closest&&e.target.closest('[data-kart]'))openCard()});
/* ---- telefon bildirimleri (web push, 010_push.sql + api/push.js) ---- */
const VAPID=CFG.VAPID_PUBLIC_KEY||'BN_hmLrgS8M8TwKIO3L6j4eK8uQ-sKO2A3elrpHOE4NUhn5JJ9a5kq8k3dwRgPobN_rO90U9NOWjls3pxyTC7Ko';
const pushOK=()=>'serviceWorker' in navigator&&'PushManager' in window&&'Notification' in window&&location.protocol==='https:';
function pushState(){if(MODE!=='cloud')return'guest';if(isIOS()&&!standalone())return'install';if(!pushOK())return'unsupported';if(Notification.permission==='denied')return'denied';return Notification.permission==='granted'&&store.get('dt-push-'+UID,false)?'on':'off'}
function b64u(s){const p='='.repeat((4-s.length%4)%4),b=atob((s+p).replace(/-/g,'+').replace(/_/g,'/'));return Uint8Array.from(b,c=>c.charCodeAt(0))}
async function pushSync(ask){if(!pushOK()||MODE!=='cloud'||!UID)return false;
  if(ask){const r=await Notification.requestPermission();if(r!=='granted')return false}else if(Notification.permission!=='granted')return false;
  const reg=await navigator.serviceWorker.ready;let sub=await reg.pushManager.getSubscription();
  if(!sub)sub=await reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:b64u(VAPID)});
  const j=sub.toJSON(),{data,error}=await sb.rpc('push_save',{ep:j.endpoint,k:j.keys.p256dh,a:j.keys.auth,agent:navigator.userAgent.slice(0,200)});
  if(error||data!=='ok')throw new Error(error&&/push_save|function|schema cache/i.test(error.message||'')?'Bu özellik henüz kurulmadı':'Kaydedilemedi');
  store.set('dt-push-'+UID,true);return true}
async function enablePush(){const st=pushState();
  if(st==='install'){closeN();if($('#onb'))return;toast('iPhone\'da bildirim için önce uygulamayı ana ekrana ekleyin');doInstall();return}
  if(st==='unsupported'){toast('Bu tarayıcı telefon bildirimlerini desteklemiyor');return}
  if(st==='denied'){openG('Bildirimler kapalı',`<p>Bildirim izni daha önce reddedilmiş. Açmak için:</p><ol class="ist"><li><span>1</span><p>${isIOS()?'Ayarlar → Bildirimler → DengeTartı':'Tarayıcı adres çubuğundaki kilit simgesi → Site ayarları → Bildirimler'}</p></li><li><span>2</span><p><b>Bildirimlere izin ver</b>'i açın, sonra uygulamaya dönün.</p></li></ol>`);return}
  try{const ok=await pushSync(true);if(!ok){toast('Bildirim izni verilmedi');return}
    toast('Telefon bildirimleri açıldı');logA('push','Telefon bildirimlerini açtı');
    const {data}=await sb.auth.getSession();if(data&&data.session)fetch('/api/push',{method:'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer '+data.session.access_token},body:'{"test":true}'}).catch(()=>{});
    renderBell();if(D)renderOzet();if($('#p-profil').classList.contains('on'))renderProfil();if($('#onb'))openOnb()}catch(e){toast(e.message||'Bildirimler açılamadı')}}
function pushCard(where){const st=pushState();if(st==='on'||st==='guest'||st==='unsupported')return'';if(where==='ozet'&&(st==='install'||store.get('dt-pushx-'+UID,false)))return'';
  const t=st==='install'?'Önce uygulamayı ana ekrana ekleyin, sonra bildirimleri açın':st==='denied'?'Bildirim izni kapalı · nasıl açılır':'Duyurular, yetkili yanıtları ve yeni koşular telefonuna gelsin';
  return `<div class="card pcard${where==='ozet'?' span':''}"><span class="pci">🔔</span><span><b>${where==='bell'?'Bildirimleri aç':'Telefon bildirimlerini aç'}</b><small>${t}</small></span><button class="btn mini" data-push>${st==='install'?'Ekle':'Aç'}</button>${where==='ozet'?'<button class="x" data-pushx aria-label="Gizle">✕</button>':''}</div>`}
/* ---- yeni üyeye kurulum penceresi: ana ekrana ekle + bildirimleri aç ---- */
const mobile=()=>isIOS()||/Android/i.test(navigator.userAgent);
function onbNeeded(){if(MODE!=='cloud'||!UID||!mobile())return false;const st=pushState();return !standalone()||(st==='off')}
function maybeOnboard(){if(!onbNeeded())return;const k='dt-onb-'+UID,c=store.get(k,0);if(c>=3)return;
  const cr=META.created?new Date(META.created):null;if(cr&&Date.now()-cr>30*864e5&&c>0)return;
  setTimeout(()=>{if(!$('.sheet.on')&&!$('#npanel').classList.contains('on'))openOnb()},1200)}
function openOnb(){const ios=isIOS(),inst=standalone(),st=pushState(),pOn=st==='on',sh='<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="vertical-align:-3px"><path d="M12 3v12M8 7l4-4 4 4"/><path d="M6 11H5v10h14V11h-1"/></svg>';
  const s1=inst?`<p class="k">DengeTartı ana ekranınızda, uygulama gibi açılıyor.</p>`
    :ios?`<ol class="ist"><li><span>1</span><p>Safari'de alttaki ${sh} <b>Paylaş</b> düğmesine dokunun.</p></li><li><span>2</span><p>Listeyi kaydırıp <b>Ana Ekrana Ekle</b>'yi seçin, sağ üstte <b>Ekle</b>'ye dokunun.</p></li><li><span>3</span><p>Ana ekrandaki <b>DengeTartı</b> simgesinden açın. Bildirimleri orada açacağız.</p></li></ol>`
    :BIP?`<button class="btn" id="onbInst" style="width:100%">Ana ekrana ekle</button>`
    :`<ol class="ist"><li><span>1</span><p>Tarayıcı menüsünü (⋮) açın.</p></li><li><span>2</span><p><b>Ana ekrana ekle</b> ya da <b>Uygulamayı yükle</b>'yi seçin.</p></li></ol>`;
  const can2=!(ios&&!inst)&&st!=='unsupported';
  const s2=pOn?`<p class="k">Duyurular, yetkili yanıtları ve yeni koşular telefonunuza gelecek.</p>`
    :st==='denied'?`<p class="k">İzin daha önce reddedilmiş. ${ios?'Ayarlar → Bildirimler → DengeTartı':'Site ayarları → Bildirimler'} bölümünden açabilirsiniz.</p>`
    :can2?`<button class="btn" data-push style="width:100%">Bildirimleri aç</button>`:`<p class="k">${ios?'iPhone bildirim iznini yalnızca ana ekrana eklenmiş uygulamaya verir. Önce 1. adımı tamamlayın.':'Bu tarayıcı bildirimleri desteklemiyor.'}</p>`;
  openG('DengeTartı\'yı telefonunuza kurun',`<div id="onb" class="onb">
    <p style="margin:0 0 12px">İki kısa adımda koşu duyurularını, yetkili yanıtlarını ve hatırlatmaları kaçırmayın.</p>
    <div class="onbs${inst?' ok':''}"><div class="onbh"><span class="onbn">${inst?'✓':'1'}</span><b>Ana ekrana ekleyin</b></div>${s1}</div>
    <div class="onbs${pOn?' ok':''}${!can2&&!pOn?' off':''}"><div class="onbh"><span class="onbn">${pOn?'✓':'2'}</span><b>Bildirimleri açın</b></div>${s2}</div>
    <button class="btn sec" id="onbLater" style="width:100%;margin-top:4px">${inst&&pOn?'Tamam':'Daha sonra'}</button></div>`);
  const k='dt-onb-'+UID;$('#onbLater').onclick=()=>{store.set(k,inst&&pOn?3:store.get(k,0)+1);closeG()};
  const ib=$('#onbInst');if(ib)ib.onclick=()=>{if(!BIP)return;BIP.prompt();BIP.userChoice.then(()=>{BIP=null;openOnb()})}}
/* telefon bildirimlerini kapatma: abonelik silinir, uygulama içi zil bildirimleri sürer */
function askPushOff(){openG('Telefon bildirimleri',`<p style="margin:0 0 12px">Telefon bildirimleri şu an <b>açık</b>. Kapatırsanız duyurular, yetkili yanıtları ve koşu haberleri telefonunuza gelmez; uygulamadaki 🔔 zil bildirimleri ise görünmeye devam eder.</p>
  <div class="row2"><button class="btn sec" id="poNo">Açık kalsın</button><button class="btn" id="poYes" style="background:var(--bad)">Kapat</button></div><p class="k" style="margin:12px 0 0">İstediğiniz zaman Profil → Telefon bildirimleri'nden yeniden açabilirsiniz.</p>`);
  $('#poNo').onclick=closeG;$('#poYes').onclick=async()=>{const b=$('#poYes');b.disabled=true;try{await disablePush();closeG();toast('Telefon bildirimleri kapatıldı')}catch(e){b.disabled=false;toast(e.message||'Kapatılamadı')}}}
async function disablePush(){store.set('dt-push-'+UID,false);
  if(pushOK()){const reg=await navigator.serviceWorker.ready,sub=await reg.pushManager.getSubscription();
    if(sub){try{await sb.rpc('push_remove',{ep:sub.endpoint})}catch(e){}await sub.unsubscribe().catch(()=>{})}}
  logA('push','Telefon bildirimlerini kapattı');renderBell();if(D)renderOzet();if($('#p-profil').classList.contains('on'))renderProfil()}
document.addEventListener('click',e=>{if(!e.target.closest)return;if(e.target.closest('[data-push]')){if(pushState()==='on')askPushOff();else enablePush()}else if(e.target.closest('[data-pushx]')){store.set('dt-pushx-'+UID,true);if(D)renderOzet()}});

/* ---- yetkiliyle görüş (destek sohbeti, 009_destek.sql) ---- */
let SUP=[],SUPN=0,SCH=null,SPOLL=null,SBUSY=false;
async function supCount(){if(MODE!=='cloud'||!sb||!UID)return;const {count,error}=await sb.from('support_messages').select('id',{count:'exact',head:true}).eq('user_id',UID).eq('from_admin',true).is('read_at',null);if(!error){SUPN=count||0;fabDraw()}}
/* sağ alttaki "Yetkiliyle görüş" baloncuğu: giriş yapmış üyeye her ekranda görünür; ilk açılışlarda kısa bir ipucu çıkar */
let FTIP=null;
function fabDraw(){const f=$('#sfab');if(!f)return;f.hidden=!(MODE==='cloud'&&UID);const n=$('#sfabN');n.hidden=!SUPN;n.textContent=SUPN>9?'9+':SUPN}
function fabTip(){const k='dt-fabtip-'+(UID||''),c=store.get(k,0);if(c>=3||MODE!=='cloud')return;store.set(k,c+1);
  clearTimeout(FTIP);FTIP=setTimeout(()=>{const t=$('#sfabTip');if(!t||$('#sfab').hidden)return;t.hidden=false;FTIP=setTimeout(()=>{t.hidden=true},7000)},1500)}
function drawSup(){const b=$('#dBody');if(!b)return;const near=b.scrollHeight-b.scrollTop-b.clientHeight<80;
  if(!SUP.length){b.innerHTML='<p class="cempty">Planınız, sağlık sonuçlarınız, koşu kulübü ya da uygulama hakkında sorunuzu yazın. Ekip buradan yanıt verir; yanıt gelince zilde bildirim görürsünüz.</p>';return}
  let out='',pd='';SUP.forEach(m=>{const t=new Date(m.created_at),dk=iso(t);if(dk!==pd){out+=`<span class="cday">${lbl(dk)}</span>`;pd=dk}
    out+=`<div class="cm${m.from_admin?' adm':' me'}">${m.from_admin?`<span class="fc" style="background:var(--acc);color:#fff;display:grid;place-items:center;font-size:12px;font-weight:700">DT</span>`:''}<div class="bub">${m.from_admin?'<span class="who">DengeTartı ekibi</span>':''}${esc(m.body)}<time>${t.toLocaleTimeString('tr-TR',{hour:'2-digit',minute:'2-digit'})}</time></div></div>`});
  const lastMe=[...SUP].reverse().find(m=>!m.from_admin);if(lastMe&&lastMe===SUP[SUP.length-1]&&lastMe.read_at)out+='<span class="cseen">Görüldü</span>';
  b.innerHTML=out;if(near||b.dataset.first!=='0'){b.scrollTop=b.scrollHeight;b.dataset.first='0'}}
async function pullSup(){if(SBUSY||!sb||!UID)return;SBUSY=true;try{const {data,error}=await sb.from('support_messages').select('id,from_admin,body,created_at,read_at').eq('user_id',UID).order('id',{ascending:true}).limit(300);
  if(error){$('#dBody').innerHTML=`<p class="cempty">${/support_messages|relation|schema cache/i.test(error.message||'')?'Bu özellik henüz kurulmadı (veritabanı güncellemesi bekleniyor).':'Mesajlar alınamadı. İnternet bağlantınızı kontrol edin.'}</p>`;return}
  const yeni=(data||[]).some(m=>m.from_admin&&!m.read_at);SUP=data||[];drawSup();
  if(yeni){await sb.rpc('support_read',{uid:null});SUP.forEach(m=>{if(m.from_admin&&!m.read_at)m.read_at=new Date().toISOString()});SUPN=0;fabDraw()}}finally{SBUSY=false}}
function openSupport(){closeN();clearTimeout(FTIP);$('#sfabTip').hidden=true;if(UID)store.set('dt-fabtip-'+UID,3);
  if(MODE!=='cloud'||!UID){openG('Yetkiliyle görüş','<p>Ekiple yazışmak için hesabınızla giriş yapmanız gerekiyor. Misafir modunda mesaj gönderilemez.</p>');return}
  const b=$('#dBody');b.dataset.first='1';b.innerHTML='<p class="cempty">Mesajlar yükleniyor…</p>';$('#dsheet').classList.add('on');document.body.style.overflow='hidden';
  pullSup();clearInterval(SPOLL);SPOLL=setInterval(()=>{if(!document.hidden)pullSup()},SCH?15000:6000);
  try{if(SCH)sb.removeChannel(SCH);SCH=sb.channel('dt-destek-'+UID).on('postgres_changes',{event:'*',schema:'public',table:'support_messages',filter:'user_id=eq.'+UID},()=>pullSup()).subscribe()}catch(e){SCH=null}
  setTimeout(()=>$('#dIn').focus(),300);logA('destek','Yetkiliyle görüş ekranını açtı')}
function closeSupport(){const d=$('#dsheet');if(!d.classList.contains('on'))return;d.classList.remove('on');document.body.style.overflow='';clearInterval(SPOLL);if(SCH){try{sb.removeChannel(SCH)}catch(e){}SCH=null}if($('#p-profil').classList.contains('on'))renderProfil()}
$$('#dsheet [data-close]').forEach(b=>b.onclick=closeSupport);
document.addEventListener('keydown',e=>{if(e.key==='Escape')closeSupport()});
document.addEventListener('click',e=>{if(e.target.closest&&e.target.closest('[data-destek]'))openSupport()});
$('#dIn').addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.shiftKey&&!e.isComposing){e.preventDefault();$('#dForm').requestSubmit()}});
$('#dIn').addEventListener('input',e=>{e.target.style.height='auto';e.target.style.height=Math.min(140,e.target.scrollHeight)+'px'});
$('#dForm').onsubmit=async e=>{e.preventDefault();const t=$('#dIn'),v=t.value.trim();if(!v)return;t.value='';t.style.height='auto';
  SUP.push({id:0,from_admin:false,body:v,created_at:new Date().toISOString(),read_at:null});drawSup();
  const {data,error}=await sb.rpc('support_send',{mesaj:v});
  if(error||data!=='ok'){SUP=SUP.filter(m=>m.id!==0);drawSup();t.value=v;toast(data==='hizli'?'Biraz yavaş: art arda mesaj gönderilemez':error&&/support_send|function|schema cache/i.test(error.message||'')?'Bu özellik henüz kurulmadı':'Gönderilemedi, tekrar deneyin');return}
  pullSup()};
function openG(t,h){$('#gTitle').textContent=t;$('#gBody').innerHTML=h;$('#gsheet').classList.add('on')}
function closeG(){const g=$('#gsheet');if(g)g.classList.remove('on')}
$$('#gsheet [data-close]').forEach(b=>b.onclick=closeG);
if('serviceWorker' in navigator&&location.protocol==='https:')addEventListener('load',()=>navigator.serviceWorker.register('/sw.js').catch(()=>{}));

/* ---- açılış ---- */
(async function boot(){
  if(!sb)$('#cfgNote').hidden=false;
  if(sb){
    sb.auth.onAuthStateChange((ev,session)=>{if(ev==='PASSWORD_RECOVERY'){RECOVERY=true;show(6);authView('reset')}if(ev==='SIGNED_OUT'&&MODE==='cloud')leave()});
    const {data}=await sb.auth.getSession();
    if(RECOVERY){show(6);authView('reset');return}
    if(data.session){enter('cloud',data.session.user);return}}
  if(store.get('dt-mode',null)==='guest'){enter('guest',null);return}
  authView('login');show(6)})();
}

