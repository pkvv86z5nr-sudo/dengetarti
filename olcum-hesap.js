/* DengeTartı — fotoğraftan çevre tahmini: yalnızca hesap (arayüz olcum.js'te)
   Girdi: önden ve yandan siluet (0-255 opaklık), MediaPipe noktaları ve kişinin boyu.
   Yöntem: boy ölçek alınır, bel ve kalça hizasında genişlik (önden) ve derinlik (yandan) cm'ye çevrilir,
   çevre elips yaklaşımıyla bulunur. Katsayılar MakeHuman gövdeleriyle ayarlandı; gerçek kişilerle doğrulanmadı. */
(function(root){
const BEL=.605,KAL=[.465,.545],AYAK=.039;            /* boya göre yükseklikler: göbek, kalça aralığı, ayak bileği */
const KB=1.03,KK=1.029;                                /* elipsten mezuraya düzeltme */
const elips=(w,d)=>{const a=w/2,b=d/2,h=((a-b)/(a+b))**2;return Math.PI*(a+b)*(1+3*h/(10+Math.sqrt(4-3*h)))};
/* y satırında, x'i içeren kesintisiz parça */
function run(m,y,x){y=Math.round(y);x=Math.round(x);if(y<0||y>=m.h)return null;const o=y*m.w,on=i=>i>=0&&i<m.w&&m.a[o+i]>127;
  if(!on(x)){let k=1;while(k<m.w*.03&&!on(x-k)&&!on(x+k))k++;if(on(x-k))x-=k;else if(on(x+k))x+=k;else return null}
  const gap=Math.max(1,Math.round(m.w*.003));let l=x,r=x;
  for(;;){let k=1;while(k<=gap&&!on(l-k))k++;if(k>gap)break;l-=k}for(;;){let k=1;while(k<=gap&&!on(r+k))k++;if(k>gap)break;r+=k}return[l,r]}
/* tek fotoğraf: tepe, taban, ölçek ve uygunluk */
function hazirla(p,yan){const {m,lm}=p;if(!lm)return{hata:'kisi'};
  const P=i=>({x:lm[i].x*m.w,y:lm[i].y*m.h,v:lm[i].visibility==null?1:lm[i].visibility}),mid=(a,b)=>({x:(a.x+b.x)/2,y:(a.y+b.y)/2});
  const om=mid(P(11),P(12)),ka=mid(P(23),P(24)),L=P(27),R=P(28),ay=yan?(L.v>R.v?L:R):mid(L,R),nose=P(0);
  if(Math.max(L.v,R.v)<.3||ay.y>m.h*.985)return{hata:'ayak'};
  /* baş tepesi: burun hizasından yukarı, silüet bitene kadar */
  let y=Math.round(nose.y),miss=0,top=y;while(y>0&&miss<m.h*.006){const r=run(m,y,nose.x);if(r&&r[1]-r[0]>m.w*.008){top=y;miss=0}else miss++;y--}
  if(top<=2)return{hata:'bas'};
  const H=(ay.y-top)/(1-AYAK);if(H<m.h*.42)return{hata:'uzak'};
  const dik=Math.abs(om.x-ay.x)/H;if(dik>.12)return{hata:'dik'};
  const omG=Math.abs(P(11).x-P(12).x)/H;                       /* omuz açıklığı: yön denetimi */
  if(!yan&&omG<.15)return{hata:'onden'};if(yan&&omG>.115)return{hata:'yandan'};
  return{m,H,top,taban:top+H,om,ka,P,omG}}
const satir=(q,f)=>q.taban-f*q.H,merkez=(q,y)=>{const t=Math.max(0,Math.min(1.35,(y-q.om.y)/(q.ka.y-q.om.y||1)));return q.om.x+(q.ka.x-q.om.x)*t};
function gen(q,f,boy){const L=[];for(let k=-3;k<=3;k++){const y=satir(q,f+k*.0025),r=run(q.m,y,merkez(q,y));if(r)L.push(r[1]-r[0]+1)}if(L.length<4)return null;L.sort((a,b)=>a-b);return L[L.length>>1]/q.H*boy}
/* kol gövdeye değiyor mu: bilek ya da dirsek, ölçülen parçanın içindeyse */
function kolDeger(q,f){const y=satir(q,f),r=run(q.m,y,merkez(q,y));if(!r)return true;const W=(r[1]-r[0])/q.H;if(W>.36)return true;
  return[[13,15],[14,16],[15,19],[16,20]].some(([a,b])=>{const A=q.P(a),B=q.P(b);if((A.y-y)*(B.y-y)>0)return false;const t=(y-A.y)/(B.y-A.y||1),x=A.x+(B.x-A.x)*t;return x>r[0]&&x<r[1]})}
/* yandan: ön kol ya da el, ölçüm hizasında gövdenin önüne/arkasına taşıyorsa derinliği bozar */
function kolYan(q,f){const y=satir(q,f),cx=merkez(q,y),pay=.03*q.H;return[[13,15,19],[14,16,20]].some(([a,b,c])=>{const A=q.P(a),B=q.P(b),C=q.P(c),U={x:C.x+(C.x-B.x)*.5,y:C.y+(C.y-B.y)*.5};
  return[[A,B],[B,U]].some(([m,n])=>{for(let t=0;t<=1;t+=.1){const px=m.x+(n.x-m.x)*t,py=m.y+(n.y-m.y)*t;if(Math.abs(py-y)<pay&&Math.abs(px-cx)>.04*q.H)return true}return false})})}
function tahmin(on,yan,boy){const a=hazirla(on,false);if(a.hata)return{hata:a.hata,foto:'on'};const b=hazirla(yan,true);if(b.hata)return{hata:b.hata,foto:'yan'};
  if(kolDeger(a,BEL)||kolDeger(a,.5))return{hata:'kol',foto:'on'};if(kolYan(b,BEL)||kolYan(b,.52))return{hata:'kol',foto:'yan'};
  const w=gen(a,BEL,boy),d=gen(b,BEL,boy);if(!w||!d)return{hata:'olmadi',foto:w?'yan':'on'};
  let kal=0,kw=0,kd=0,kf=.5;for(let f=KAL[0];f<=KAL[1];f+=.01){const x=gen(a,f,boy),z=gen(b,f,boy);if(!x||!z)continue;const c=elips(x,z);if(c>kal){kal=c;kw=x;kd=z;kf=f}}
  const bel=elips(w,d)*KB;kal*=KK;
  if(bel<45||bel>190||kal<55||kal>200||d/w<.45||d/w>1.35)return{hata:'olmadi',foto:'on'};
  const dis=q=>({top:q.top,H:q.H,merkez:g=>merkez(q,satir(q,g)),satir:g=>{const y=satir(q,g),r=run(q.m,y,merkez(q,y));return r&&{y,l:r[0],r:r[1]}}});return{bel,kalca:kal,w,d,kw,kd,kf,qa:dis(a),qb:dis(b)}}
/* tek fotoğrafı çekim anında denetler: hata kodu ya da boş */
function denetle(p,yan){const q=hazirla(p,yan);if(q.hata)return q.hata;return(yan?kolYan(q,BEL)||kolYan(q,.52):kolDeger(q,BEL)||kolDeger(q,.5))?'kol':''}
/* RFM: Woolcott ve Bergman, Scientific Reports 2018. Boy ve bel çevresinden yaklaşık vücut yağ oranı (yetişkin) */
const rfm=(boy,bel,cins)=>64-20*boy/bel+(cins==='k'?12:0);
root.DTOlcumHesap={tahmin,denetle,hazirla,elips,rfm,run,satir,merkez,BEL};
})(typeof window==='undefined'?globalThis:window);
