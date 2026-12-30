/* DengeTartı — ölçümler: fotoğraftan bel/kalça tahmini, geçmiş grafikleri, PDF rapor
   Fotoğraf yalnızca bu telefonda işlenir; hiçbir yere gönderilmez ve kaydedilmez. */
window.DTOlcum=function(cx){
const {esc,fmt,toast,iso}=cx,X=window.DTOlcumHesap,$=(q,r)=>(r||document).querySelector(q),$$=(q,r)=>[...(r||document).querySelectorAll(q)];
/* bu ölçümler kimlere gösterilmez: 18 yaş altı, hamilelik, yeme bozukluğu öyküsü, zayıf */
const uygun=d=>!!d&&d.yas>=18&&!(d.uyg||[]).some(u=>u==='gebe'||u==='yeme')&&d.vki>=18.5;
const L=()=>((cx.P()||{}).olcumler||[]).slice().sort((a,b)=>a.d<b.d?-1:1);
const gun=(d,o)=>new Date(d+'T12:00:00').toLocaleDateString('tr-TR',o||{day:'numeric',month:'short'});
const KAY={foto:'Fotoğraf tahmini',mezura:'Mezura'};
const IC={foto:'<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/></svg>',
 geri:'<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>',
 cevir:'<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 11a8 8 0 0 1 14-4l2 2M20 5v4h-4M20 13a8 8 0 0 1-14 4l-2-2M4 19v-4h4"/></svg>'};

/* ---- katman ---- */
const root=document.createElement('div');root.id='olc';document.body.appendChild(root);
function layer(html,cls){let l=$('#olcL');if(!l){l=document.createElement('div');l.id='olcL';l.setAttribute('role','dialog');l.setAttribute('aria-modal','true');l.tabIndex=-1;root.appendChild(l);document.documentElement.classList.add('gymon')}l.className='gl olc '+(cls||'');l.innerHTML=html;l.focus({preventScroll:true});return l}
function kapat(){dur();F=null;const l=$('#olcL');if(l)l.remove();if(!$('#gym .gl'))document.documentElement.classList.remove('gymon');if(POSE){try{POSE.close()}catch(e){}POSE=null;HAZ=null}}
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&$('#olcL'))kapat()});
const ust=(t,geri)=>`<div class="gtop"><button class="gib" data-o="${geri||'kapat'}" aria-label="Geri">${IC.geri}</button><b class="gtt">${t}</b><span class="gib"></span></div>`;

/* ---- grafik (uygulama içi) ---- */
function eksen(v){let a=Math.min(...v),b=Math.max(...v);const s=[1,2,5,10,20,50].find(x=>(b-a+x)/x<=4)||50;a=Math.floor(a/s)*s;b=Math.ceil(b/s)*s;if(a===b){a-=s;b+=s}const T=[];for(let i=a;i<=b+.001;i+=s)T.push(i);return{a,b,T}}
function chart(p,u,ad){if(p.length<2)return`<p class="k ocb">${p.length?'Grafik ikinci kayıttan sonra oluşur.':'Henüz kayıt yok.'}</p>`;
  const W=300,H=120,E=eksen(p.map(x=>x.v)),t0=+new Date(p[0].d),t1=+new Date(p[p.length-1].d),x=q=>(+new Date(q.d)-t0)/(t1-t0||1)*W,y=v=>H-(v-E.a)/(E.b-E.a)*H,P=p.map(q=>[x(q),y(q.v)]);
  return`<div class="och" role="img" aria-label="${ad}: ${gun(p[0].d)} ${fmt(p[0].v,1)} ${u}, ${gun(p[p.length-1].d)} ${fmt(p[p.length-1].v,1)} ${u}"><div class="ocy">${E.T.slice().reverse().map(v=>`<span>${fmt(v)}</span>`).join('')}</div>
   <svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" aria-hidden="true">${E.T.map(v=>`<path d="M0 ${y(v).toFixed(1)}H${W}" stroke="var(--line)" vector-effect="non-scaling-stroke"/>`).join('')}<path d="M${P.map(q=>q.map(z=>z.toFixed(1)).join(' ')).join('L')}" fill="none" stroke="var(--acc)" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round" vector-effect="non-scaling-stroke"/></svg>
   ${p.length<=14?`<div class="ocp">${P.map((q,i)=>`<i style="left:${(q[0]/W*100).toFixed(1)}%;top:${(q[1]/H*100).toFixed(1)}%"${p[i].k==='foto'?' class="ft"':''}></i>`).join('')}</div>`:''}
   <div class="ocx"><span>${gun(p[0].d)}</span><span>${gun(p[p.length-1].d)}</span></div></div>`}
const SERI={kilo:{ad:'Kilo',u:'kg',f:()=>((cx.P()||{}).kilolar||[]).map(x=>({d:x.d,v:x.k}))},bel:{ad:'Bel',u:'cm',f:()=>L().filter(x=>x.bel).map(x=>({d:x.d,v:x.bel,k:x.k}))},risk:{ad:'Diyabet riski',u:'puan',f:()=>L().filter(x=>x.fr!=null).map(x=>({d:x.d,v:x.fr}))}};
let SR='kilo';

/* ---- Sağlık ekranındaki kart ---- */
function card(){const d=cx.D();if(!d||(d.uyg||[]).includes('yeme')||d.yas<18)return'';const ok=uygun(d),l=L(),s=l[l.length-1],q=SERI[SR].f();
  return`<div class="card ocard"><div class="mh"><h3>Ölçüm geçmişi</h3>${l.length?'<button class="link" data-o="liste">Kayıtlar ›</button>':''}</div>
   ${ok?`<div class="ocv"><span><span class="k">Bel</span><b>${d.bel?fmt(d.bel)+' <small>cm</small>':'–'}</b></span><span><span class="k">Kalça</span><b>${s&&s.kalca?fmt(s.kalca)+' <small>cm</small>':'–'}</b></span><span><span class="k">Son ölçüm</span><b class="t">${s?gun(s.d):'–'}</b></span></div>
   ${s&&s.k==='foto'?`<p class="k" style="margin:0 0 10px">Fotoğraftan tahmin; birkaç santimetre sapabilir.</p>`:''}`:''}
   <div class="ocs" role="group" aria-label="Grafik">${Object.entries(SERI).filter(([k])=>ok||k==='kilo').map(([k,v])=>`<button data-os="${k}" aria-pressed="${k===SR}">${v.ad}</button>`).join('')}</div>
   <div id="ocG">${chart(q,SERI[SR].u,SERI[SR].ad)}</div>
   ${ok?`<div class="row2" style="margin-top:14px"><button class="btn sm" data-o="foto">${IC.foto}Fotoğrafla ölç</button><button class="btn sec sm" data-o="mezura">Mezurayla gir</button></div>`:''}
   <button class="btn sec sm" style="margin-top:10px" data-o="rapor">Doktorum için PDF rapor</button></div>`}
function bind(box){$$('[data-os]',box).forEach(b=>b.onclick=()=>{SR=b.dataset.os;$$('[data-os]',box).forEach(z=>z.setAttribute('aria-pressed',z===b));$('#ocG',box).innerHTML=chart(SERI[SR].f(),SERI[SR].u,SERI[SR].ad)})}
document.addEventListener('click',e=>{const b=e.target.closest('[data-o]');if(!b)return;const f=ACT[b.dataset.o];if(f){e.preventDefault();f(b)}});

/* ---- kaydet ---- */
function kaydet(bel,kalca,k){const o={d:iso(new Date()),bel:Math.round(bel*10)/10,k};if(kalca)o.kalca=Math.round(kalca*10)/10;cx.save(o)}
const oku=(id,a,b)=>{const v=parseFloat(String($(id).value).replace(',','.'));return v>=a&&v<=b?v:null};
const ACT={kapat,foto:giris,
 mezura(){const l=layer(ust('Mezurayla ölçüm')+`<div class="gscroll"><ol class="oad"><li>Mezurayı göbek hizasından, yere paralel geçirin.</li><li>Nefes verin, karnınızı içeri çekmeden okuyun.</li><li>Kalçayı en geniş yerinden ölçün.</li></ol>${alan(cx.D().bel,'')}<p class="amsg bad" id="oH" role="alert" hidden></p><button class="btn" data-o="mkay" style="margin-top:16px">Kaydet</button></div>`)},
 mkay(){topla('mezura')},fkay(){topla('foto')},
 liste(){const l=L().reverse();layer(ust('Ölçüm kayıtları')+`<div class="gscroll">${l.length?l.map(x=>`<div class="ol"><span><b>${gun(x.d,{day:'numeric',month:'long',year:'numeric'})}</b><small>${KAY[x.k]||''}${x.fr!=null?` · risk ${x.fr} puan`:''}</small></span><em>${x.bel?fmt(x.bel,1)+' cm':'–'}<small>${x.kalca?'kalça '+fmt(x.kalca,1):''}</small></em><button class="x" data-o="sil" data-d="${x.d}" aria-label="Kaydı sil">✕</button></div>`).join(''):'<p class="k">Henüz kayıt yok.</p>'}</div>`)},
 sil(b){if(!confirm(gun(b.dataset.d,{day:'numeric',month:'long'})+' ölçümü silinsin mi?'))return;cx.sil(b.dataset.d);ACT.liste()},
 on(){cekim('on')},basla(){cekim('on')},tekrar(b){cekim(b.dataset.f)},cevir(){YON=YON==='user'?'environment':'user';kamera()},cek(){geri()},
 sure(b){SN=+b.dataset.s;$$('[data-o=sure]').forEach(z=>z.setAttribute('aria-pressed',z===b))},giris,rapor,paylas};
const alan=(b,k)=>`<div class="oin"><label>Bel çevresi<span><input id="oB" type="number" inputmode="decimal" step="0.1" value="${b||''}" placeholder="ör. 92"><i>cm</i></span></label><label>Kalça çevresi<span><input id="oK" type="number" inputmode="decimal" step="0.1" value="${k||''}" placeholder="isteğe bağlı"><i>cm</i></span></label></div>`;
function topla(k){const b=oku('#oB',45,200),q=$('#oK').value?oku('#oK',55,220):0;if(!b||q===null){const m=$('#oH');m.hidden=false;m.textContent=!b?'Bel çevresi 45–200 cm arasında olmalı.':'Kalça çevresi 55–220 cm arasında olmalı.';return}
  /* tahmini elle düzelttiyse kaynak mezuradır */
  if(k==='foto'&&R&&Math.abs(b-Math.round(R.bel))>.4)k='mezura';kaydet(b,q,k);kapat()}

/* ---- model: ilk kullanımda yüklenir, telefonda çalışır ---- */
let POSE=null,HAZ=null;
const script=u=>new Promise((ok,no)=>{if($(`script[src="${u}"]`))return ok();const s=document.createElement('script');s.src=u;s.onload=ok;s.onerror=()=>{s.remove();no(Error('yukleme'))};document.head.appendChild(s)});
function hazirla(){if(HAZ)return HAZ;HAZ=(async()=>{await script('/lib/pose/pose.js');const p=new window.Pose({locateFile:f=>'/lib/pose/'+f});POSE=p;
   p.setOptions({modelComplexity:1,enableSegmentation:true,smoothLandmarks:false,smoothSegmentation:false,staticImageMode:true,minDetectionConfidence:.5});await p.initialize();return p})();HAZ.catch(()=>{HAZ=null;POSE=null});return HAZ}
async function coz(cv){const p=await hazirla();return new Promise((ok,no)=>{const t=setTimeout(()=>no(Error('sure')),45000);
   p.onResults(r=>{clearTimeout(t);if(!r.poseLandmarks||!r.segmentationMask)return ok({lm:null});const c=document.createElement('canvas');c.width=cv.width;c.height=cv.height;const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(r.segmentationMask,0,0,c.width,c.height);
     const d=x.getImageData(0,0,c.width,c.height).data,a=new Uint8Array(c.width*c.height);for(let i=0,j=3;i<a.length;i++,j+=4)a[i]=d[j];ok({m:{w:c.width,h:c.height,a},lm:r.poseLandmarks.map(q=>({x:q.x,y:q.y,visibility:q.visibility})),cv})});
   try{p.reset();p.send({image:cv}).catch(no)}catch(e){no(e)}})}

/* ---- çekim akışı ---- */
let F=null,R=null,YON='user',SN=10,ST=null,GS=null,AC=null;
const HATA={kisi:'Fotoğrafta bir kişi bulamadık. Işığı artırıp sade bir duvarın önünde yeniden deneyin.',ayak:'Ayaklarınız görünmüyor. Biraz geri çekilin ya da telefonu alçaltın.',bas:'Başınız karenin dışında kalmış. Biraz geri çekilin.',uzak:'Çok uzaktasınız. Boyunuz karenin yarısından fazlasını kaplasın.',dik:'Dik durun ve telefonu yere dik tutun.',onden:'Yüzünüz ve gövdeniz tam kameraya dönük olsun.',yandan:'Tam yan dönün; omuzlarınız üst üste gelsin.',olmadi:'Bel hizası net ayrılmadı. Dar kıyafetle, sade bir arka plan önünde yeniden deneyin.'};
const KOL={on:'Kollarınız gövdenize değiyor. İki yana biraz açın.',yan:'Kolunuz bel hizasını kapatıyor. İki kolunuzu da öne, omuz hizasına uzatın.'};
const poz=(id,f)=>{const c=$(id);if(!c||!window.DTAnim)return;const T=window.DTAnim.T,t=f==='on'?{...T.lateral,load:''}:{...T.front,load:''};requestAnimationFrame(()=>window.DTAnim.paint(c,t,f==='on'?.42:1,[],false))};
function giris(){if(!uygun(cx.D()))return;dur();F={};R=null;hazirla().catch(()=>{});
  layer(ust('Fotoğrafla ölçüm')+`<div class="gscroll"><p class="olead">İki fotoğraftan bel ve kalça çevrenizi tahmin ederiz. Boyunuz: <b>${fmt(cx.D().boy)} cm</b></p>
   <div class="opz"><figure><canvas id="oP1"></canvas><figcaption><b>1. Önden</b>Kollar yanlarda, biraz açık</figcaption></figure><figure><canvas id="oP2"></canvas><figcaption><b>2. Yandan</b>Kollar öne, omuz hizasında</figcaption></figure></div>
   <ul class="oad"><li>Dar kıyafet giyin, ayakkabılarınızı çıkarın.</li><li>Telefonu bel yüksekliğinde bir yere dik yerleştirin.</li><li>2–3 metre geri çekilin; baş ve ayaklar görünsün.</li><li>Sade bir duvar ve iyi ışık seçin.</li></ul>
   <p class="opr"><b>Fotoğraflarınız telefonunuzdan çıkmaz.</b> Burada işlenir ve hemen silinir. Yalnızca santimetre değerleri kaydedilir.</p>
   <button class="btn" data-o="basla">Başla</button><p class="k" style="margin-top:12px">İlk kullanımda yaklaşık 16 MB indirilir. Sonuç bir tahmindir, tanı değildir.</p></div>`);poz('#oP1','on');poz('#oP2','yan')}
function dur(){clearInterval(GS);GS=null;if(ST){ST.getTracks().forEach(t=>t.stop());ST=null}}
function cekim(f){if(!F)F={};F.adim=f;const o=f==='on';
  layer(ust(o?'1 / 2 · Önden':'2 / 2 · Yandan','giris')+`<div class="ocam"><video id="oV" playsinline muted autoplay></video><div class="okl" aria-hidden="true"></div><div class="osy" id="oS" hidden></div><p class="oer" id="oE" hidden></p></div>
   <div class="oalt"><p>${o?'Yüzünüz kameraya dönük, kollar yanlarda ve biraz açık.':'Yan dönün, iki kolunuzu öne uzatın.'}</p><p class="amsg bad" id="oH" role="alert" hidden></p>
    <div class="osr" role="group" aria-label="Geri sayım">${[5,10,15].map(s=>`<button data-o="sure" data-s="${s}" aria-pressed="${s===SN}">${s} sn</button>`).join('')}</div>
    <div class="obt"><label class="gib" aria-label="Galeriden seç">${IC.foto}<input type="file" accept="image/*" id="oD"></label><button class="btn" id="oC" data-o="cek">Çek</button><button class="gib" data-o="cevir" aria-label="Kamerayı çevir">${IC.cevir}</button></div></div>`,'okm');
  $('#oD').onchange=async e=>{const d=e.target.files&&e.target.files[0];e.target.value='';if(!d)return;const im=new Image();im.onload=()=>{URL.revokeObjectURL(im.src);incele(im,im.naturalWidth,im.naturalHeight)};im.onerror=()=>uyar('Bu fotoğraf okunamadı.');im.src=URL.createObjectURL(d)};
  kamera()}
async function kamera(){dur();const v=$('#oV');if(!v)return;const e=$('#oE');e.hidden=true;
  try{if(!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia)throw{name:'yok'};const s=await navigator.mediaDevices.getUserMedia({audio:false,video:{facingMode:YON,width:{ideal:1280},height:{ideal:1920}}});if($('#oV')!==v){s.getTracks().forEach(t=>t.stop());return}ST=s;v.srcObject=s;v.classList.toggle('ay',YON==='user');await v.play().catch(()=>{});$('#oC').disabled=false}
  catch(x){const k=$('.okl');if(k)k.hidden=true;e.hidden=false;e.textContent=x&&x.name==='NotAllowedError'?'Kamera izni kapalı. Telefon ayarlarından izin verin ya da soldaki düğmeyle galeriden fotoğraf seçin.':'Kamera açılamadı. Soldaki düğmeyle galeriden fotoğraf seçebilirsiniz.';$('#oC').disabled=true}}
function bip(f,s){try{AC=AC||new(window.AudioContext||window.webkitAudioContext)();AC.resume&&AC.resume();const o=AC.createOscillator(),g=AC.createGain();o.frequency.value=f;g.gain.setValueAtTime(.18,AC.currentTime);g.gain.exponentialRampToValueAtTime(.001,AC.currentTime+s);o.connect(g);g.connect(AC.destination);o.start();o.stop(AC.currentTime+s)}catch(e){}}
function geri(){const b=$('#oC'),s=$('#oS');if(GS){clearInterval(GS);GS=null;s.hidden=true;b.textContent='Çek';return}
  let n=SN;s.hidden=false;s.textContent=n;b.textContent='Vazgeç';$('#oH').hidden=true;bip(660,.1);
  GS=setInterval(()=>{n--;if(!$('#oV')){clearInterval(GS);GS=null;return}if(n>0){s.textContent=n;bip(n<=3?880:660,.1);return}clearInterval(GS);GS=null;s.hidden=true;b.textContent='Çek';bip(1320,.35);const v=$('#oV');if(v.videoWidth)incele(v,v.videoWidth,v.videoHeight);else uyar('Kamera henüz hazır değil.')},1000)}
function uyar(t){const m=$('#oH');if(m){m.textContent=t;m.hidden=false}}
function kare(src,w,h){const k=Math.min(1,1280/Math.max(w,h)),c=document.createElement('canvas');c.width=Math.round(w*k);c.height=Math.round(h*k);c.getContext('2d').drawImage(src,0,0,c.width,c.height);return c}
async function incele(src,w,h){const f=F.adim,b=$('#oC'),s=$('#oS');const c=kare(src,w,h);b.disabled=true;s.hidden=false;s.className='osy yz';s.textContent=POSE?'İnceleniyor…':'Hazırlanıyor…';
  let r;try{r=await coz(c)}catch(e){if(!F)return;s.hidden=true;s.className='osy';b.disabled=!ST;uyar(e.message==='yukleme'?'Ölçüm modeli indirilemedi. İnternet bağlantınızı kontrol edin.':'Bu telefonda ölçüm modeli çalışmadı. Ölçülerinizi mezurayla girebilirsiniz.');return}
  if(!F||!$('#oC'))return;s.hidden=true;s.className='osy';b.disabled=!ST;
  const h1=X.denetle(r,f==='yan');if(h1){uyar(h1==='kol'?KOL[f]:HATA[h1]||HATA.olmadi);return}
  F[f]=r;if(f==='on'){toast('Önden fotoğraf tamam');cekim('yan');return}
  R=X.tahmin(F.on,F.yan,cx.D().boy);if(R.hata){const g=R.foto;if(g==='on'){cekim('on')}uyar(R.hata==='kol'?KOL[g]:HATA[R.hata]||HATA.olmadi);return}
  sonuc()}
function ciz(id,p,q,L){const c=$(id);if(!c)return;const k=2,W=c.clientWidth*k,H=c.clientHeight*k;c.width=W;c.height=H;const x=c.getContext('2d'),ct=q.merkez(.55),bh=q.H*1.16,s=H/bh,oy=q.top-q.H*.07,ox=ct-W/s/2;x.fillStyle='#10141f';x.fillRect(0,0,W,H);x.setTransform(s,0,0,s,-ox*s,-oy*s);x.globalAlpha=.55;x.drawImage(p.cv,0,0);x.globalAlpha=1;
  const m=document.createElement('canvas');m.width=p.m.w;m.height=p.m.h;const d=new ImageData(p.m.w,p.m.h);for(let i=0;i<p.m.a.length;i++)if(p.m.a[i]>127){d.data[i*4]=124;d.data[i*4+1]=157;d.data[i*4+2]=255;d.data[i*4+3]=110}m.getContext('2d').putImageData(d,0,0);x.drawImage(m,0,0);
  L.forEach(([f,col])=>{const r=q.satir(f);if(!r)return;x.strokeStyle=col;x.lineWidth=5/s;x.lineCap='round';x.beginPath();x.moveTo(r.l,r.y);x.lineTo(r.r,r.y);x.stroke()});x.setTransform(1,0,0,1,0,0)}
function sonuc(){dur();const d=cx.D(),es=d.bel,fk=es&&Math.abs(R.bel-es)>=8,w=R.bel/d.boy,yg=d.yas>=20?X.rfm(d.boy,R.bel,d.cins):null;
  layer(ust('Tahmini ölçüleriniz','giris')+`<div class="gscroll"><div class="opz ors"><figure><canvas id="oR1"></canvas><figcaption>Önden</figcaption></figure><figure><canvas id="oR2"></canvas><figcaption>Yandan</figcaption></figure></div><p class="ley"><i style="background:#ff4d73"></i>Bel <i style="background:#ffd166"></i>Kalça</p>
   ${alan(Math.round(R.bel),Math.round(R.kalca))}<p class="k" style="margin-top:8px">Bu bir tahmindir ve gerçek kişilerle henüz doğrulanmadı. Kıyafet ve duruş sonucu değiştirir. Mezuranız varsa kontrol edip düzeltin.</p>
   ${fk?`<p class="amsg info" style="margin-top:12px">Kayıtlı bel ölçünüz ${fmt(es)} cm. Fark ${fmt(Math.abs(R.bel-es))} cm; kaydetmeden önce mezurayla kontrol edin.</p>`:''}
   <div class="orv"><div><span class="k">Bel / boy oranı</span><b>${fmt(w,2)}</b><small>0,50 altı önerilir</small></div>${yg!=null?`<div><span class="k">Vücut yağı</span><b>~%${fmt(Math.round(yg))}</b><small>Boy ve belden, kaba tahmin</small></div>`:''}</div>
   <p class="amsg bad" id="oH" role="alert" hidden></p><button class="btn" data-o="fkay" style="margin-top:16px">Kaydet</button><button class="btn sec" data-o="basla" style="margin-top:10px">Yeniden çek</button><p class="k" style="margin-top:14px">Vücut yağı: RFM formülü (Woolcott ve Bergman, 2018). Bu ekran tanı koymaz.</p></div>`);
  const LN=[[X.BEL,'#ff4d73'],[R.kf,'#ffd166']];ciz('#oR1',F.on,R.qa,LN);ciz('#oR2',F.yan,R.qb,LN);F={};R={bel:R.bel}}/* fotoğraf ve siluet bellekten bırakılır */

/* ---- PDF rapor: A4 sayfa tuvale çizilir, tek görüntülü PDF'e konur ---- */
let PDF=null;
function sayfa(){const W=1240,H=1754,S=1.5,c=document.createElement('canvas');c.width=W*S;c.height=H*S;const x=c.getContext('2d');x.scale(S,S);x.fillStyle='#fff';x.fillRect(0,0,W,H);
  const d=cx.D(),P=cx.P(),ok=uygun(d),l=L(),IN='#16181d',MU='#5d6675',LI='#dfe3ea',AC='#2f5fea',F=(z,w)=>x.font=`${w||400} ${z}px Inter, system-ui, sans-serif`,
   T=(s,X0,y,z,w,col,al)=>{F(z,w);x.fillStyle=col||IN;x.textAlign=al||'left';x.fillText(s,X0,y)},hr=y=>{x.fillStyle=LI;x.fillRect(80,y,W-160,2)},
   wrap=(s,X0,y,mw,z,lh,col,mx)=>{F(z);x.fillStyle=col||MU;x.textAlign='left';let q='',n=0;for(const k of s.split(' ')){if(x.measureText(q+k).width>mw){n++;if(mx&&n===mx){let t=q.trim();while(x.measureText(t+'…').width>mw)t=t.slice(0,-1);x.fillText(t+'…',X0,y);return y+lh}x.fillText(q.trim(),X0,y);y+=lh;q=''}q+=k+' '}x.fillText(q.trim(),X0,y);return y+lh};
  const bug=new Date(),rl=cx.risk(d.fr);
  T('DengeTartı',80,112,40,700,AC);T('Sağlık takip özeti',80,152,26,400,MU);T(bug.toLocaleDateString('tr-TR',{day:'numeric',month:'long',year:'numeric'}),W-80,112,26,600,IN,'right');hr(184);
  T(cx.ad()||'Üye',80,240,34,700);T(`${d.yas} yaşında · ${d.cins==='e'?'Erkek':'Kadın'} · Boy ${fmt(d.boy)} cm`,80,280,26,400,MU);
  const s=l[l.length-1],K=[['Kilo',fmt(d.kilo,1)+' kg'],['Vücut kitle indeksi',fmt(d.vki,1)]];if(ok)K.push(['Bel çevresi',d.bel?fmt(d.bel)+' cm':'–'],['Bel / boy',d.whtr?fmt(d.whtr,2):'–']);K.push(['FINDRISC',`${d.fr} / 26 · ${rl}`]);
  const bw=(W-160)/K.length;K.forEach(([a,b],i)=>{T(a,80+i*bw,346,22,400,MU);T(b,80+i*bw,386,K.length>4&&i===4?25:31,700)});if(ok&&s&&s.k==='foto')T('Bel çevresi telefon fotoğrafından tahmindir; mezurayla doğrulanmadı.',80,424,21,400,MU);hr(450);
  const G=(p,X0,y,w,h,t,u)=>{T(t,X0,y,27,700);const gy=y+34;if(p.length<2){T(p.length?`Tek kayıt: ${fmt(p[0].v,1)} ${u} (${gun(p[0].d)})`:'Kayıt yok',X0,gy+40,23,400,MU);return}
    const E=eksen(p.map(q=>q.v)),t0=+new Date(p[0].d),t1=+new Date(p[p.length-1].d),L0=X0+62,ww=w-62,Y=v=>gy+h-(v-E.a)/(E.b-E.a)*h,XX=q=>L0+(+new Date(q.d)-t0)/(t1-t0||1)*ww;
    E.T.forEach(v=>{x.fillStyle=LI;x.fillRect(L0,Y(v),ww,1.5);T(fmt(v),L0-12,Y(v)+8,21,400,MU,'right')});x.strokeStyle=AC;x.lineWidth=4;x.lineJoin='round';x.beginPath();p.forEach((q,i)=>x[i?'lineTo':'moveTo'](XX(q),Y(q.v)));x.stroke();
    if(p.length<=16)p.forEach(q=>{x.beginPath();x.arc(XX(q),Y(q.v),7,0,7);x.fillStyle=q.k==='foto'?'#fff':AC;x.fill();x.lineWidth=3;x.stroke()});T(gun(p[0].d,{day:'numeric',month:'short',year:'numeric'}),L0,gy+h+36,21,400,MU);T(gun(p[p.length-1].d,{day:'numeric',month:'short',year:'numeric'}),L0+ww,gy+h+36,21,400,MU,'right')};
  G(SERI.kilo.f(),80,500,ok?510:1080,190,'Kilo (kg)','kg');if(ok){const q=SERI.bel.f();G(q,650,500,510,190,'Bel çevresi (cm)','cm');if(q.length>1&&q.some(z=>z.k==='foto'))T('İçi boş nokta: fotoğraf tahmini',1160,500,20,400,MU,'right')}hr(790);
  /* son 30 gün */
  const LG=cx.LOG(),G30=[];for(let i=0;i<30;i++){const q=new Date();q.setDate(q.getDate()-i);const r=LG[iso(q)];if(r)G30.push(r)}const yem=G30.filter(r=>(r.items||[]).length),su=G30.filter(r=>r.water>0),ex=G30.reduce((a,r)=>a+(r.act||[]).reduce((z,q)=>z+(q.kc||0),0),0),kc=yem.length?Math.round(yem.reduce((a,r)=>a+r.items.reduce((z,q)=>z+(q.kc||0),0),0)/yem.length):null;
  T('Son 30 gün',80,838,27,700);let y=880;const sat=(a,b)=>{T(a,80,y,24,400,MU);T(b,480,y,24,600);y+=37};
  sat('Öğün kaydı olan gün',`${yem.length} gün`);sat('Ortalama enerji alımı',kc?`${fmt(kc)} kcal / gün${d.stop?'':` (hedef ${fmt(d.hedef)})`}`:'Kayıt yok');sat('Ortalama su',su.length?`${fmt(su.reduce((a,r)=>a+r.water,0)/su.length,1)} bardak / gün`:'Kayıt yok');sat('Egzersizle yakılan',ex?`${fmt(ex)} kcal toplam`:'Kayıt yok');
  hr(y-6);y+=44;T('Kişinin beyan ettiği bilgiler',80,y,27,700);y+=42;cx.oyku().forEach(([a,b])=>{T(a,80,y,24,400,MU);y=Math.max(y+37,wrap(b,480,y,W-560,24,32,IN,2)+5)});
  if(ok&&l.length){hr(y-6);y+=44;T('Bel ve kalça ölçümleri',80,y,27,700);y+=42;[['Tarih',80],['Bel',400],['Kalça',580],['Yöntem',760]].forEach(([a,q])=>T(a,q,y,21,400,MU));y+=36;const n=Math.max(0,Math.min(7,Math.floor((H-130-y)/34)+1));l.slice(-n).reverse().forEach(q=>{T(gun(q.d,{day:'numeric',month:'long',year:'numeric'}),80,y,23);T(q.bel?fmt(q.bel,1)+' cm':'–',400,y,23,600);T(q.kalca?fmt(q.kalca,1)+' cm':'–',580,y,23,600);T(KAY[q.k]||'',760,y,23,400,MU);y+=34})}
  hr(H-118);wrap('Bu belge kullanıcının DengeTartı uygulamasına girdiği verilerden oluşturuldu. Bilgilendirme amaçlıdır, tanı yerine geçmez. FINDRISC: tip 2 diyabet için 10 yıllık risk anketi (Lindström ve Tuomilehto, 2003).',80,H-80,W-160,20,28);return c}
function pdf(c){const j=atob(c.toDataURL('image/jpeg',.9).split(',')[1]),n=j.length,B=[],off=[];let len=0;const w=s=>{const u=typeof s==='string'?Uint8Array.from(s,q=>q.charCodeAt(0)&255):s;B.push(u);len+=u.length},ob=(i,s)=>{off[i]=len;w(`${i} 0 obj\n${s}\nendobj\n`)};
  w('%PDF-1.4\n%\xe2\xe3\xcf\xd3\n');ob(1,'<</Type/Catalog/Pages 2 0 R/Lang(tr-TR)>>');ob(2,'<</Type/Pages/Kids[3 0 R]/Count 1>>');ob(3,'<</Type/Page/Parent 2 0 R/MediaBox[0 0 595.28 841.89]/Resources<</XObject<</I 4 0 R>>>>/Contents 5 0 R>>');
  off[4]=len;w(`4 0 obj\n<</Type/XObject/Subtype/Image/Width ${c.width}/Height ${c.height}/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode/Length ${n}>>\nstream\n`);w(Uint8Array.from(j,q=>q.charCodeAt(0)));w('\nendstream\nendobj\n');const s='q 595.28 0 0 841.89 0 0 cm /I Do Q';ob(5,`<</Length ${s.length}>>\nstream\n${s}\nendstream`);
  const x=len;w(`xref\n0 6\n0000000000 65535 f \n${off.slice(1).map(o=>String(o).padStart(10,'0')+' 00000 n \n').join('')}trailer\n<</Size 6/Root 1 0 R>>\nstartxref\n${x}\n%%EOF`);return new Blob(B,{type:'application/pdf'})}
async function rapor(){try{await Promise.all([400,600,700].map(w=>document.fonts.load(w+' 24px Inter','ğşıİ')))}catch(e){}const c=sayfa();PDF=new File([pdf(c)],`DengeTarti-rapor-${iso(new Date())}.pdf`,{type:'application/pdf'});
  layer(ust('PDF rapor')+`<div class="gscroll"><img class="orp" alt="Rapor önizlemesi" src="${c.toDataURL('image/jpeg',.8)}"><button class="btn" data-o="paylas" style="margin-top:16px">Paylaş veya indir</button><p class="k" style="margin-top:12px">Raporda sağlık bilgileriniz var. Yalnızca güvendiğiniz kişilere gönderin.</p></div>`);cx.log('rapor','PDF rapor oluşturdu')}
async function paylas(){if(!PDF)return;try{if(navigator.canShare&&navigator.canShare({files:[PDF]})&&/iphone|ipad|android/i.test(navigator.userAgent)){await navigator.share({files:[PDF],title:'DengeTartı sağlık özeti'});return}}catch(e){if(e.name==='AbortError')return}
  const a=document.createElement('a');a.href=URL.createObjectURL(PDF);a.download=PDF.name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),30000)}
return{card,bind,uygun,kapat,_:{coz,pdf,sayfa}}};
