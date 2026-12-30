/* DengeTartı — barkodla yiyecek ekleme
   Kod telefonda okunur; ürün bilgisi Open Food Facts'ten (açık veri, ODbL) gelir. Bulunamayan ürünü üye kendi listesine ekler. */
window.DTBarkod=function(cx){
const {esc,fmt,toast,store}=cx,$=(q,r)=>(r||document).querySelector(q),$$=(q,r)=>[...(r||document).querySelectorAll(q)];
const GERI='<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>',FT='<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/></svg>';
const FMTS=['EAN13','EAN8','UPCA','UPCE'],BD=['ean_13','ean_8','upc_a','upc_e'];
const OGUN=cx.ogun,key=()=>'dt-bar-'+(cx.key()||'guest');
let ST=null,DON=0,OKU=null,U=null,G=100,NO=0;
const root=document.createElement('div');root.id='brk';document.body.appendChild(root);
function layer(html,cls){let l=$('#brkL');if(!l){l=document.createElement('div');l.id='brkL';l.setAttribute('role','dialog');l.setAttribute('aria-modal','true');l.setAttribute('aria-label','Barkod okut');l.tabIndex=-1;root.appendChild(l);document.documentElement.classList.add('gymon')}l.className='gl olc '+(cls||'');l.innerHTML=html;l.focus({preventScroll:true});return l}
function dur(){NO++;clearTimeout(DON);if(ST){ST.getTracks().forEach(t=>t.stop());ST=null}}
function kapat(){dur();const l=$('#brkL');if(l)l.remove();if(!$('#gym .gl')&&!$('#olcL'))document.documentElement.classList.remove('gymon')}
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&$('#brkL')){e.stopImmediatePropagation();kapat()}},true);
const ust=(t,g)=>`<div class="gtop"><button class="gib" data-b="${g||'kapat'}" aria-label="Geri">${GERI}</button><b class="gtt">${t}</b><span class="gib"></span></div>`;
document.addEventListener('click',e=>{const b=e.target.closest('[data-b]');if(b&&ACT[b.dataset.b]){e.preventDefault();ACT[b.dataset.b](b)}});

/* ---- okuyucu: tarayıcının kendisi varsa o, yoksa ZXing ---- */
const script=u=>new Promise((ok,no)=>{if($(`script[src="${u}"]`))return ok();const s=document.createElement('script');s.src=u;s.onload=ok;s.onerror=()=>{s.remove();no(Error('yukleme'))};document.head.appendChild(s)});
function okuyucu(){if(OKU)return OKU;OKU=(async()=>{
  if('BarcodeDetector' in window){try{const s=await BarcodeDetector.getSupportedFormats();if(s.includes('ean_13')){const d=new BarcodeDetector({formats:BD.filter(f=>s.includes(f))});return async c=>{const r=await d.detect(c);return r[0]?r[0].rawValue:''}}}catch(e){}}
  await script('/lib/zxing/zxing.js');window.ZXingWASM.prepareZXingModule({overrides:{locateFile:(p,x)=>p.endsWith('.wasm')?'/lib/zxing/'+p:x+p}});
  return async c=>{const r=await window.ZXingWASM.readBarcodes(c.getContext('2d',{willReadFrequently:true}).getImageData(0,0,c.width,c.height),{formats:FMTS,tryHarder:true,maxNumberOfSymbols:1});return r[0]&&r[0].isValid!==false?r[0].text:''}})();OKU.catch(()=>{OKU=null});return OKU}
/* denetim basamağı */
function gecerli(k){if(!/^(\d{8}|\d{12,13})$/.test(k))return false;const d=k.split('').map(Number),c=d.pop();return(10-d.reverse().reduce((a,x,i)=>a+x*(i%2?1:3),0)%10)%10===c}

const ACT={kapat,ac,elle(){yaz($('#bK').value)},ekle,yeni(){form(U&&U.kod||'')},kaydet:formKaydet,
 g(b){G=Math.max(5,Math.min(2000,G+ +b.dataset.v));urunCiz()},gs(b){G=+b.dataset.v;urunCiz()}};
async function ac(){U=null;layer(ust('Barkod okut')+`<div class="ocam bcam"><video id="bV" playsinline muted autoplay></video><div class="bkr" aria-hidden="true"></div><p class="oer" id="bE" hidden></p></div>
  <div class="oalt"><p id="bD" aria-live="polite">Barkodu çerçevenin içine getirin.</p><p class="bnt">Yalnızca barkod numarası Open Food Facts veritabanına sorulur.</p><form class="actrow2" id="bF"><input id="bK" inputmode="numeric" autocomplete="off" placeholder="Barkod numarası" aria-label="Barkod numarası"><button class="btn sm">Ara</button></form>
  <label class="btn sec sm" style="margin-top:10px;position:relative">${FT}Fotoğraftan oku<input type="file" accept="image/*" id="bI" class="gizi"></label></div>`,'okm');
  $('#bF').onsubmit=e=>{e.preventDefault();yaz($('#bK').value)};
  $('#bI').onchange=e=>{const f=e.target.files&&e.target.files[0];e.target.value='';if(!f)return;const im=new Image();im.onload=async()=>{URL.revokeObjectURL(im.src);durum('Okunuyor…');const k=Math.min(1,1600/Math.max(im.naturalWidth,im.naturalHeight)),c=document.createElement('canvas');c.width=im.naturalWidth*k;c.height=im.naturalHeight*k;c.getContext('2d').drawImage(im,0,0,c.width,c.height);let t='';try{t=await(await okuyucu())(c)}catch(x){}if(t&&gecerli(t))bul(t);else durum('Fotoğrafta barkod okunamadı. Daha yakından ve net çekin.')};im.onerror=()=>durum('Bu fotoğraf okunamadı.');im.src=URL.createObjectURL(f)};
  dur();const no=NO,v=$('#bV');
  try{if(!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia)throw{};const s=await navigator.mediaDevices.getUserMedia({audio:false,video:{facingMode:'environment',width:{ideal:1920},height:{ideal:1080}}});if(no!==NO||$('#bV')!==v){s.getTracks().forEach(t=>t.stop());return}ST=s;v.srcObject=s;await v.play().catch(()=>{})}
  catch(x){if(no!==NO)return;const e=$('#bE');if(e){e.hidden=false;e.textContent=x&&x.name==='NotAllowedError'?'Kamera izni kapalı. Telefon ayarlarından izin verin ya da numarayı yazın.':'Kamera açılamadı. Numarayı yazabilir ya da fotoğraf seçebilirsiniz.'}return}
  let rd;try{rd=await okuyucu()}catch(x){durum('Barkod okuyucu yüklenemedi. Numarayı yazabilirsiniz.');return}
  const c=document.createElement('canvas');const tur=async()=>{if(no!==NO)return;if(v.videoWidth){const W=v.videoWidth,H=v.videoHeight,w=Math.round(W*.92),h=Math.round(Math.min(H*.5,w*.75)),k=Math.min(1,1100/w);c.width=w*k;c.height=h*k;c.getContext('2d',{willReadFrequently:true}).drawImage(v,(W-w)/2,(H-h)/2,w,h,0,0,c.width,c.height);try{const t=await rd(c);if(no===NO&&t&&gecerli(t)){if(navigator.vibrate)navigator.vibrate(60);bul(t);return}}catch(e){}}DON=setTimeout(tur,140)};tur()}
function durum(t){const d=$('#bD');if(d)d.textContent=t}
function yaz(k){k=String(k).replace(/\D/g,'');if(!gecerli(k)){durum('Bu numara geçerli bir barkod değil. Rakamları kontrol edin.');return}bul(k)}

/* ---- ürün ---- */
const AL={'en:gluten':'glu','en:milk':'sut','en:eggs':'yum','en:nuts':'kuru','en:peanuts':'yerf','en:fish':'bal','en:crustaceans':'kab','en:molluscs':'kab','en:sesame-seeds':'sus'};
const s=v=>{const n=parseFloat(v);return isFinite(n)&&n>=0?n:null};
function cevir(k,p){const n=p.nutriments||{},kj=s(n['energy_100g']),kc=s(n['energy-kcal_100g'])??(kj!=null?kj/4.184:null),ad=String(p.product_name_tr||p.product_name||'').trim();if(!ad||kc==null||kc>950)return{kod:k,ad,eksik:1};
  const mi={lif:s(n['fiber_100g']),seker:s(n['sugars_100g']),dyag:s(n['saturated-fat_100g']),na:s(n['salt_100g'])!=null?s(n['salt_100g'])*400:null},al=t=>[...new Set((t||[]).map(x=>AL[x]).filter(Boolean))];
  return{kod:k,ad:ad.slice(0,60),marka:String(p.brands||'').split(',')[0].trim().slice(0,30),kc,p:s(n['proteins_100g']),c:s(n['carbohydrates_100g']),f:s(n['fat_100g']),mi:Object.values(mi).some(x=>x!=null)?[mi.lif||0,mi.seker||0,mi.dyag||0,mi.na||0,0,0,0,0]:null,por:s(p.serving_quantity),sivi:/\b(ml|cl|l|lt)\b/i.test(String(p.quantity||'').replace(/(\d)([a-z])/gi,'$1 $2')),pk:s(p.product_quantity),al:al(p.allergens_tags),iz:al(p.traces_tags),alv:!!(p.allergens_tags||[]).length||!!String(p.ingredients_text||p.ingredients_text_tr||'').trim(),kay:'off'}}
async function bul(k){dur();const no=NO,own=store.get(key(),{})[k];if(own){goster({...own,kod:k,kay:'ben'});return}
  layer(ust('Ürün aranıyor','ac')+`<div class="gscroll"><p class="k">${esc(k)} için ürün bilgisi alınıyor…</p></div>`);
  let r=null,hata=false;try{const c=new AbortController(),t=setTimeout(()=>c.abort(),12000);const q=await fetch(`https://world.openfoodfacts.org/api/v2/product/${k}.json?fields=product_name,product_name_tr,brands,quantity,product_quantity,serving_quantity,allergens_tags,traces_tags,ingredients_text,ingredients_text_tr,nutriments`,{signal:c.signal});clearTimeout(t);if(q.ok){const j=await q.json();if(j.status===1||j.status==='success')r=j.product}else if(q.status!==404)hata=true}catch(e){hata=true}
  if(no!==NO||!$('#brkL'))return;U=r?cevir(k,r):{kod:k,ad:'',eksik:1};
  if(hata){layer(ust('Bağlantı kurulamadı','ac')+`<div class="gscroll"><p>Ürün veritabanına ulaşılamadı. İnternetinizi kontrol edip yeniden okutun ya da etiketteki değerleri kendiniz girin.</p><button class="btn" data-b="ac">Yeniden okut</button><button class="btn sec" data-b="yeni" style="margin-top:10px">Etiketten gir</button></div>`);return}
  if(U.eksik){form(k,U.ad);return}goster(U)}
function goster(u){U=u;G=u.por&&u.por>=5&&u.por<=1000?Math.round(u.por):100;urunCiz()}
const b=()=>U.sivi?'ml':'g';
function uyariHTML(){const L=cx.alj();if(!L.length)return'';const N=cx.aljAd,v=[...new Set((U.al||[]).concat(cx.aljOf(U.ad)))].filter(x=>L.includes(x)),z=(U.iz||[]).filter(x=>L.includes(x)&&!v.includes(x));let h='';
  if(v.length)h+=`<p class="amsg bad"><b>${esc(v.map(x=>N[x]).join(', '))}</b> içerir. Alerji / intolerans listenizde var.</p>`;if(z.length)h+=`<p class="amsg bad">Eser miktarda <b>${esc(z.map(x=>N[x]).join(', '))}</b> içerebilir.</p>`;
  return h+`<p class="amsg info">${U.alv?'Alerjen bilgisi eksik olabilir.':'Bu ürünün alerjen bilgisi yok.'} Yemeden önce paketin etiketini okuyun.</p>`}
const mk=(v,k)=>v==null?'–':fmt(v*k,1);/* veritabanında yoksa 0 değil, çizgi */
function urunCiz(){const k=G/100,l=$('#brkL .gscroll'),y=l&&$('#bA')?l.scrollTop:0,og=$('#bO')?$('#bO').value:cx.og();
  layer(ust('Ürün','ac')+`<div class="gscroll"><h2 class="bad" id="bA">${esc(U.ad)}</h2><p class="k" style="margin:2px 0 14px">${U.marka?esc(U.marka)+' · ':''}100 ${b()}: ${fmt(Math.round(U.kc))} kcal</p>${uyariHTML()}
   <div class="step bst"><button data-b="g" data-v="-10" aria-label="Azalt">−</button><label><input id="bG" type="number" inputmode="numeric" value="${G}" aria-label="Miktar"><i>${b()}</i></label><button data-b="g" data-v="10" aria-label="Artır">+</button></div>
   <div class="gchips">${[...new Map([[U.por?Math.round(U.por):0,'1 porsiyon'],[50,''],[100,''],[U.pk&&U.pk<=1000?Math.round(U.pk):0,'Paketin tamamı']].filter(x=>x[0]>=5)).entries()].map(([v,t])=>`<button class="cat" data-b="gs" data-v="${v}" aria-pressed="${v===G}">${t?t+' · ':''}${v} ${b()}</button>`).join('')}</div>
   <div class="orv b4"><div><span class="k">Enerji</span><b>${fmt(Math.round(U.kc*k))}</b><small>kcal</small></div><div><span class="k">Protein</span><b>${mk(U.p,k)}</b><small>g</small></div><div><span class="k">Karb.</span><b>${mk(U.c,k)}</b><small>g</small></div><div><span class="k">Yağ</span><b>${mk(U.f,k)}</b><small>g</small></div></div>
   ${[U.p,U.c,U.f].some(v=>v==null)?'<p class="k" style="margin-top:8px">Çizgi olan değer veritabanında yok, toplamlara 0 olarak girer. Etiketten düzeltebilirsiniz.</p>':''}
   <label class="l" for="bO" style="margin-top:16px;display:block">Öğün</label><select id="bO">${OGUN.map(([v,n])=>`<option value="${v}"${v===og?' selected':''}>${n}</option>`).join('')}</select>
   <button class="btn" data-b="ekle" style="margin-top:16px">Ekle</button><button class="btn sec" data-b="yeni" style="margin-top:10px">Değerler yanlış, düzelt</button>
   <p class="k" style="margin-top:14px">${U.kay==='ben'?'Bu ürünü siz eklediniz.':'Ürün bilgisi: <a href="https://world.openfoodfacts.org/product/'+U.kod+'" target="_blank" rel="noopener">Open Food Facts</a> (gönüllü katkısı, ODbL). Etiketle karşılaştırın.'}</p></div>`);
  $('#brkL .gscroll').scrollTop=y;$('#bG').onchange=e=>{const v=Math.round(+e.target.value);G=v>=5&&v<=2000?v:G;urunCiz()}}
function ekle(){const v=Math.round(+$('#bG').value);if(v>=5&&v<=2000)G=v;const k=G/100;cx.ekle({n:U.ad,u:`${G} ${b()}${U.marka?' · '+U.marka:''}`,kc:Math.round(U.kc*k),p:(U.p||0)*k,c:(U.c||0)*k,f:(U.f||0)*k,mi:U.mi?U.mi.map(x=>Math.round(x*k*10)/10):null,mip:1,bk:U.kod,o:$('#bO').value});kapat()}
function form(k,ad){const u=U&&!U.eksik?U:{ad:ad||''},i=(id,t,v,p)=>`<label>${t}<span><input id="${id}" type="number" inputmode="decimal" step="0.1" value="${v!=null?Math.round(v*10)/10:''}" placeholder="${p||'0'}"><i>${id==='fK'?'kcal':'g'}</i></span></label>`;
  layer(ust(U&&!U.eksik?'Ürünü düzelt':'Ürünü siz ekleyin','ac')+`<div class="gscroll">${U&&!U.eksik?'':`<p>${ad?'Bu ürünün besin değerleri eksik.':'Bu barkod veritabanında yok.'} Etiketteki <b>100 g</b> değerlerini girin, bir sonraki okutmada hazır olsun.</p>`}
   <label class="l" for="fA">Ürün adı</label><input id="fA" maxlength="60" value="${esc(u.ad||'')}" placeholder="ör. Yulaf ezmesi"><div class="oin" style="margin-top:14px">${i('fK','Enerji',u.kc,'ör. 372')}${i('fP','Protein',u.p)}${i('fC','Karbonhidrat',u.c)}${i('fF','Yağ',u.f)}</div>
   <label class="pwshow" style="margin-top:14px"><input type="checkbox" id="fS"${u.sivi?' checked':''}> İçecek (100 ml değerleri)</label><p class="amsg bad" id="fH" role="alert" hidden></p><button class="btn" data-b="kaydet" style="margin-top:16px">Kaydet ve devam et</button><p class="k" style="margin-top:12px">Ürün yalnızca bu telefonda, kendi listenize kaydedilir.</p></div>`);$('#brkL').dataset.k=k}
function formKaydet(){const n=q=>{const v=$(q).value;return v===''?0:parseFloat(String(v).replace(',','.'))},ad=$('#fA').value.trim(),kc=n('#fK'),p=n('#fP'),c=n('#fC'),f=n('#fF'),h=t=>{const m=$('#fH');m.textContent=t;m.hidden=false};
  if(!ad)return h('Ürün adını yazın.');if($('#fK').value===''||!(kc>=0&&kc<=950))return h('Enerji 0–950 kcal arasında olmalı.');if([p,c,f].some(x=>!(x>=0&&x<=100))||p+c+f>105)return h('Protein, karbonhidrat ve yağın toplamı 100 gramı geçemez.');
  const k=$('#brkL').dataset.k,L=store.get(key(),{}),o={ad,kc,p,c,f,sivi:$('#fS').checked,mi:null,marka:U&&U.marka||'',por:U&&U.por||null,pk:U&&U.pk||null,al:U&&U.al||[],iz:U&&U.iz||[],alv:!!(U&&U.alv)};L[k]=o;const ks=Object.keys(L);if(ks.length>200)delete L[ks[0]];store.set(key(),L);goster({...o,kod:k,kay:'ben'})}
return{ac,kapat,_:{cevir,gecerli,okuyucu}}};
