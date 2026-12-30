/* DengeTartı — hareket animasyonları
   Her hareket iki poz (A: başlangıç, B: bitiş) ile tanımlanır; figür eklem hesabıyla (iki kemikli ters kinematik) canlandırılır.
   Yandan görünümde figür sağa bakar. Sahne 200 x 160 birimdir, zemin y=146. */
(function(){
const R=Math.PI/180,FL=146;
const LEN={t:44,ua:22,fa:21,th:30,sh:30};
const at=(p,a,l)=>[p[0]+Math.cos(a*R)*l,p[1]+Math.sin(a*R)*l];
const lerp=(a,b,p)=>Array.isArray(a)?a.map((v,i)=>v+(b[i]-v)*p):a+(b-a)*p;
/* açı: en kısa yönden döner, kol ve gövde bedenin içinden geçmez */
const turn=(a,b,p)=>{let d=((b-a)%360+540)%360-180;return a+d*p};
function ik(r,t,a,b,s){const dx=t[0]-r[0],dy=t[1]-r[1],D=Math.hypot(dx,dy)||.01,d=Math.max(Math.abs(a-b)+.1,Math.min(a+b-.05,D)),
  g=Math.atan2(dy,dx),c=Math.acos(Math.max(-1,Math.min(1,(a*a+d*d-b*b)/(2*a*d)))),j=[r[0]+a*Math.cos(g+s*c),r[1]+a*Math.sin(g+s*c)],
  e=[r[0]+dx/D*d,r[1]+dy/D*d];return[j,e]}

/* ---- ekipman parçaları: st = sabit, dy = hareketli ---- */
const bench=(x1,x2,y)=>[['pad',x1,y,x2,y,9],['l',x1+10,y+5,x1+10,FL],['l',x2-10,y+5,x2-10,FL]];
const seat=(x,y,back)=>[['pad',x-13,y,x+15,y,8],['l',x,y+4,x,FL],['l',x-14,FL,x+16,FL]].concat(back?[['pad',back[0],back[1],back[2],back[3],8]]:[]);
const T={
 squat:{v:'s',A:{hip:[93,79.6],t:-87,foot:[94,139],hr:[5,-2]},B:{hip:[72,112],t:-56},eb:1,load:'bar@sh'},
 squatbw:{v:'s',A:{hip:[93,79.6],t:-88,foot:[94,139],ua:60,fa:40},B:{hip:[72,113],t:-58,ua:0,fa:-4}},
 goblet:{v:'s',A:{hip:[93,79.6],t:-88,foot:[94,139],hr:[17,16]},B:{hip:[74,113],t:-68},eb:1,load:'db'},
 smith:{v:'s',A:{hip:[92,80.4],t:-88,foot:[100,139],hr:[5,-2]},B:{hip:[74,112],t:-66},eb:1,load:'bar@sh',st:[['l',92,6,92,FL,3]]},
 legpress:{v:'s',A:{hip:[72,122],t:-142,foot:[106,92],hr:[30,34]},B:{foot:[118,81]},eb:-1,st:[['pad',74,133,30,99,9],['l',62,132,62,FL],['l',40,112,40,FL],['l',92,FL-6,176,32,4]],load:'sled',toe:[.72,-.7],far:0},
 hack:{v:'s',A:{hip:[84,86],t:-112,foot:[114,134],hc:[2,10]},B:{hip:[70,106],t:-112},eb:1,back2:1,st:[['l',22,16,84,FL,4],['l',98,FL,138,FL-6,6]],load:'pads',toe:[.97,-.18]},
 legext:{v:'s',A:{hip:[78,102],t:-103,th:2,sh:96,hr:[8,40]},B:{sh:8},eb:1,st:seat(84,113,[64,106,55,58]),load:'roll',stack:26},
 legcurl:{v:'s',A:{hip:[96,104],t:180,th:4,sh:6,hr:[-4,24]},B:{sh:-104},eb:-1,st:bench(40,128,117),load:'rollb',face:-1},
 legcurls:{v:'s',A:{hip:[78,102],t:-103,th:2,sh:10,hr:[8,40]},B:{sh:104},eb:1,st:seat(84,113,[64,106,55,58]),load:'rollb',stack:26},
 calf:{v:'s',z:.86,A:{hip:[91,72.6],t:-90,foot:[92,132],hr:[2,43]},B:{hip:[95,61.6],foot:[95,121]},eb:1,toeP:[104.5,130.5],st:[['box',106,140,26,10]],load:'db'},
 calfseat:{v:'s',A:{hip:[70,106],t:-90,foot:[98,135],hr:[28,28]},B:{foot:[100,125]},eb:1,toeP:[110,133],st:seat(70,117).concat([['box',112,140,22,7]]),load:'knee'},
 thrust:{v:'s',A:{hip:[93,130],t:-143,foot:[138,139],hr:[32,16]},B:{hip:[102,107],t:-176,hr:[40,-2]},eb:-1,st:[['pad',34,112,60,112,10],['l',42,117,42,FL],['l',54,117,54,FL]],load:'bar@hip',far:0},
 bridge:{v:'s',A:{hip:[104,134],t:178,foot:[137,139],hr:[42,5]},B:{hip:[101,113],t:152},eb:-1,st:[['mat',40,152]],far:0},
 deadlift:{v:'s',A:{hip:[64,103],t:-34,foot:[92,139],ua:92,fa:91},B:{hip:[91,79.6],t:-89,ua:86,fa:84},load:'bar'},
 rdl:{v:'s',A:{hip:[93,79.6],t:-89,foot:[94,139],ua:86,fa:84},B:{hip:[70,87],t:-18,ua:94,fa:94},load:'bar'},
 bench:{v:'s',A:{hip:[112,104],t:180,foot:[142,139],el:[69,83],hand:[70,62]},B:{el:[73,108],hand:[75,87]},st:bench(44,124,117),load:'bar',far:0,flip:1},
 benchdb:{v:'s',A:{hip:[112,104],t:180,foot:[142,139],el:[69,83],hand:[70,62]},B:{el:[73,109],hand:[73,89]},st:bench(44,124,117),load:'db',far:0,flip:1},
 incline:{v:'s',A:{hip:[104,118],t:-147,foot:[142,139],el:[69,73],hand:[72,52]},B:{el:[76,101],hand:[79,80]},st:[['pad',112,129,54,92,9],['l',100,128,100,FL],['l',68,106,68,FL]],load:'db',far:0,flip:1},
 chestpress:{v:'s',A:{hip:[72,112],t:-96,foot:[108,139],hand:[86,76]},B:{hand:[109,72]},eb:1,st:seat(74,123,[60,116,56,58]),load:'grip',lever:[96,14],stack:26},
 pecdeck:{v:'f',seat:1,A:{el:[41,66],ha:[45,44]},B:{el:[13,72],ha:[11,49]},st:[['pad',100,54,100,116,20]],load:'arm'},
 revdeck:{v:'f',seat:1,A:{el:[14,70],ha:[12,60]},B:{el:[36,62],ha:[56,60]},load:'grip',back:1},
 cablefly:{v:'f',A:{el:[36,58],ha:[57,48]},B:{el:[23,74],ha:[5,82]},cab:[92,14],st:[['l',8,10,8,FL,4],['l',192,10,192,FL,4]],load:'grip'},
 pushup:{v:'s',A:{hip:[103,115],t:-159,foot:[160,138],hand:[60,142]},B:{hip:[101,131],t:-173},eb:-1,st:[['mat',40,176]],load:'',face:-1,prone:1},
 dips:{v:'s',A:{hip:[92,80],t:-84,th:96,sh:168,hand:[98,78]},B:{hip:[86,100],t:-70},eb:1,st:[['l',74,80,132,80,4],['l',128,80,128,FL]],load:''},
 pulldown:{v:'f',seat:1,back:1,A:{ha:[36,20]},B:{ha:[31,56]},ik:1,cabT:[100,2],load:'long',st:[['l',60,2,140,2,4]]},
 pullup:{v:'f',z:.96,zy:4,back:1,hang:1,A:{ha:[30,14],y:3},B:{ha:[30,14],y:-15},ik:1,load:'',st:[['l',44,14,156,14,5]]},
 cablerow:{v:'s',A:{hip:[66,118],t:-76,foot:[122,118],hand:[116,86]},B:{t:-94,hand:[80,96]},eb:1,st:[['pad',48,129,90,129,8],['l',56,133,56,FL],['l',80,133,80,FL],['l',132,96,132,FL,5],['l',178,60,178,FL,4]],cab:[178,96],load:'grip',toe:[.25,-.95]},
 rowmach:{v:'s',A:{hip:[70,112],t:-88,foot:[104,139],hand:[112,78]},B:{hand:[82,86]},eb:1,st:seat(70,123).concat([['pad',88,66,88,98,8],['l',88,98,88,FL]]),load:'grip',lever:[124,140],stack:150},
 bentrow:{v:'s',A:{hip:[68,88],t:-28,foot:[92,139],hand:[110,110]},B:{hand:[92,86]},eb:1,load:'bar'},
 dbrow:{v:'s',A:{hip:[68,90],t:-22,foot:[78,139],hand:[108,116],hand2:[124,106]},B:{hand:[88,88]},eb:1,load:'db',st:[['pad',98,113,164,113,9],['l',106,118,106,FL],['l',156,118,156,FL]],one:1},
 facepull:{v:'s',A:{hip:[85,79.6],t:-93,foot:[86,139],el:[104,37],hand:[124,33]},B:{el:[70,32],hand:[88,20]},cab:[186,24],st:[['l',186,8,186,FL,4]],load:'grip'},
 straight:{v:'s',A:{hip:[80,84],t:-76,foot:[88,139],ua:-34,fa:-30},B:{ua:74,fa:70},cab:[160,10],st:[['l',160,6,160,FL,4]],load:'grip'},
 backext:{v:'s',A:{hip:[99,86],t:20,t2:58,ht:62,foot:[60,131],hc:[9,9]},B:{t:-46,t2:-50,ht:-46},eb:1,kb:-1,toe:[.62,.78],st:[['pad',93,108,110,91,11],['l',101,100,112,FL,4.4],['l',50,143,122,FL,4.4],['l',58,124,48,140,4],['pad',49,125,53,121,9]],load:''},
 press:{v:'f',z:.9,A:{ha:[25,44]},B:{ha:[19,8]},ik:1,load:'db'},
 pressm:{v:'f',seat:1,A:{ha:[27,48]},B:{ha:[22,18]},ik:1,load:'grip',st:[['pad',100,54,100,116,20],['l',58,4,58,FL,4],['l',142,4,142,FL,4]],bars:1},
 pressb:{v:'f',z:.9,A:{ha:[27,42]},B:{ha:[26,8]},ik:1,load:'barf'},
 lateral:{v:'f',A:{ua:80,fa:78},B:{ua:2,fa:-4},load:'db'},
 lateralc:{v:'f',A:{ua:80,fa:78},B:{ua:2,fa:-4},load:'grip',cab:[88,140],st:[['l',8,10,8,FL,4],['l',192,10,192,FL,4]]},
 front:{v:'s',A:{hip:[89,79.6],t:-90,foot:[90,139],ua:80,fa:76},B:{ua:-4,fa:-8},load:'db'},
 shrug:{v:'f',A:{ua:82,fa:86,su:0},B:{su:-8},load:'db'},
 curl:{v:'s',A:{hip:[89,79.6],t:-90,foot:[90,139],ua:93,fa:74},B:{ua:84,fa:-58},load:'db'},
 curlb:{v:'s',A:{hip:[89,79.6],t:-90,foot:[90,139],ua:93,fa:74},B:{ua:84,fa:-58},load:'bars'},
 curlc:{v:'s',A:{hip:[83,79.6],t:-91,foot:[84,139],ua:92,fa:66},B:{ua:84,fa:-54},load:'grip',cab:[150,138],st:[['l',152,20,152,FL,4]]},
 preacher:{v:'s',A:{hip:[68,112],t:-78,foot:[104,139],ua:42,fa:36},B:{fa:-88},st:seat(68,123).concat([['pad',84,82,108,102,9],['l',100,100,100,FL]]),load:'bars'},
 pushdown:{v:'s',A:{hip:[84,79.8],t:-84,foot:[86,139],ua:98,fa:-24},B:{fa:76},cab:[124,8],st:[['l',150,6,150,FL,4],['l',120,6,150,6,4]],load:'grip'},
 overhead:{v:'s',z:.86,A:{hip:[93,79.6],t:-90,foot:[94,139],ua:-100,fa:128},B:{ua:-88,fa:-86},load:'db'},
 skull:{v:'s',A:{hip:[112,104],t:180,foot:[142,139],ua:-102,fa:166},B:{ua:-96,fa:-92},st:bench(44,124,117),load:'bars',far:0,flip:1},
 crunch:{v:'s',A:{hip:[106,134],t:180,t2:180,ht:184,foot:[143,139],hc:[-17,-3]},B:{hip:[106,134],t:-174,t2:-139,ht:-124},eb:1,st:[['mat',36,164]],load:'',far:0,flip:1},
 crunchm:{v:'s',A:{hip:[74,112],t:-98,t2:-96,foot:[108,139],hr:[14,0]},B:{t:-74,t2:-38,hr:[16,7]},eb:1,st:seat(76,123,[58,116,54,84]),load:'pads',stack:26},
 plank:{v:'s',A:{hip:[104,121],t:-166,foot:[161,139],ua:88,fa:178},B:{hip:[104,119],t:-167},st:[['mat',36,176]],load:'',face:-1,prone:1,slow:1},
 legraise:{v:'s',z:.88,zy:4,A:{hip:[96,98],t:-92,th:92,sh:94,hand:[96,13]},B:{hip:[94,97],t:-88,th:-4,sh:6},eb:1,st:[['l',64,12,132,12,5]],load:''},
 abduct:{v:'f',seat:1,A:{kn:[10,112],ft:[11,139]},B:{kn:[34,111],ft:[38,138]},load:'kneeo',st:[['pad',100,54,100,116,20]],hold:1},
 adduct:{v:'f',seat:1,A:{kn:[34,111],ft:[38,138]},B:{kn:[10,112],ft:[11,139]},load:'kneei',st:[['pad',100,54,100,116,20]],hold:1},
 kickback:{v:'s',A:{hip:[96,83],t:-76,th:80,sh:110,hand:[138,66],foot2:[98,139]},B:{t:-66,th:146,sh:152},eb:1,st:[['l',142,44,142,FL,4]],load:'ank',cab:[150,138]},
 lunge:{v:'s',A:{hip:[96,86],t:-90,foot:[116,139],foot2:[64,137],hr:[1,42]},B:{hip:[94,108]},eb:1,load:'db'},
 bulgarian:{v:'s',A:{hip:[104,86],t:-86,foot:[116,139],foot2:[58,112],hr:[1,42]},B:{hip:[96,110],t:-74},eb:1,load:'db',st:[['pad',30,118,62,118,9],['l',38,123,38,FL],['l',54,123,54,FL]]},
 stepup:{v:'s',z:.88,A:{hip:[84,84],t:-84,foot:[116,121],foot2:[82,139],hr:[1,42]},B:{hip:[110,64],t:-88,foot2:[104,122]},eb:1,load:'db',st:[['box',118,136,44,20]]}
};

/* ---- poz → eklemler ---- */
function jointsS(t,p){const A=t.A,B=t.B||{},ANG={t:1,t2:1,ua:1,fa:1,th:1,sh:1,ht:1},g=k=>A[k]===undefined?undefined:B[k]===undefined?A[k]:(ANG[k]?turn:lerp)(A[k],B[k],p);
  /* omurga iki parça: bel (t) ve göğüs (t2); t2 yoksa düz */
  const hip=g('hip'),t1=g('t'),ta=A.t2===undefined?t1:g('t2'),mid=at(hip,t1,20),sh=at(mid,ta,24),F=t.face===-1?-1:1,j={hip,mid,sh,ta,F};
  const hd=A.ht===undefined?ta+(t.prone?-6:t.flip?0:5):g('ht');j.hd=hd;j.head=at(sh,hd,19);
  /* gövdeye bağlı el: [omuzdan kalçaya, öne] */
  const body=q=>{const u=[-Math.cos(ta*R),-Math.sin(ta*R)],v=[u[1]*F,-u[0]*F];return[sh[0]+u[0]*q[0]+v[0]*q[1],sh[1]+u[1]*q[0]+v[1]*q[1]]};
  let ft=g('foot'),kn;if(ft){[kn,ft]=ik(hip,ft,LEN.th,LEN.sh,t.kb||-1)}else{kn=at(hip,g('th'),LEN.th);ft=at(kn,g('sh'),LEN.sh)}
  j.kn=kn;j.ft=ft;
  if(t.toeP)j.toe=t.toeP;else if(t.toe)j.toe=[ft[0]+t.toe[0]*12,ft[1]+t.toe[1]*12];
  else if(t.prone)j.toe=[ft[0]+3,ft[1]+12];
  else if(A.foot)j.toe=[ft[0]+12,ft[1]];
  else{const q=Math.atan2(ft[1]-kn[1],ft[0]-kn[0])/R-(t.face===-1?-72:78);j.toe=at(ft,q,12)}
  const f2=g('foot2');if(f2){const [k2,e2]=ik(hip,f2,LEN.th,LEN.sh,-1);j.kn2=k2;j.ft2=e2;j.toe2=A.foot2[1]<130&&!B.foot2?[e2[0]-9,e2[1]+6]:A.foot2[0]<70?[e2[0]+8,e2[1]+7]:[e2[0]+12,e2[1]]}
  let ha=g('hand');const hr=g('hr'),hc=g('hc');if(hr)ha=[sh[0]+hr[0],sh[1]+hr[1]];if(hc)ha=body(hc);let el;
  const ee=g('el');if(ha&&ee){el=ee}else if(ha){[el,ha]=ik(sh,ha,LEN.ua,LEN.fa,t.eb||1)}else{el=at(sh,g('ua'),LEN.ua);ha=at(el,g('fa'),LEN.fa)}
  j.el=el;j.ha=ha;const h2=g('hand2');if(h2){[j.el2,j.ha2]=ik(sh,h2,LEN.ua,LEN.fa,1)}
  return j}
function jointsF(t,p){const A=t.A,B=t.B||{},g=k=>A[k]===undefined?undefined:B[k]===undefined?A[k]:lerp(A[k],B[k],p);
  const y=(t.hang?g('y')||0:0)+(t.seat?6:0),su=g('su')||0,j={shy:50+y+su,hipy:92+y,cx:100};
  const sh=[17,j.shy+2];j.sh=sh;
  if(t.seat){j.hipy=104;j.kn=g('kn')||[15,113];j.ft=g('ft')||[16,139]}
  else{j.kn=t.hang?[9,j.hipy+25]:[10,j.hipy+24];j.ft=t.hang?[7,j.hipy+37]:[12,139]}
  if(t.hold){j.el=[25,84];j.ha=[22,104]}
  else if(t.ik){let h=g('ha');[j.el,j.ha]=ik(sh,h,LEN.ua,LEN.fa,h[1]<sh[1]-20?1:1);
    if(j.el[0]<sh[0]+3)[j.el,j.ha]=ik(sh,h,LEN.ua,LEN.fa,-1)}
  else if(A.el){j.el=g('el');j.ha=g('ha')}
  else{j.el=at(sh,g('ua'),LEN.ua);j.ha=at(j.el,g('fa'),LEN.fa)}
  return j}

/* ---- çizim ---- */
let PAL=null,PALK='';
function pal(el){const k=document.documentElement.getAttribute('data-theme')||'light';if(PAL&&PALK===k)return PAL;const s=getComputedStyle(document.documentElement),v=n=>s.getPropertyValue(n).trim();PALK=k;
  const d=k==='dark';return PAL={body:d?'#aab4c8':'#a3aec2',shade:d?'#8a95ad':'#8793ab',far:d?'#5e6884':'#ccd3e0',farS:d?'#4d5672':'#aeb7c9',cloth:d?'#5a678a':'#36405a',hair:d?'#39415a':'#36405a',shoe:d?'#e4e9f4':'#2a3248',steel:d?'#4a5268':'#c3cad8',pad:d?'#39405a':'#6f7b93',acc:v('--acc')||'#3b6cf6',hot:v('--r1')||'#fa2d5a',gap:d?'#1b2030':'#f3f5fa',floor:d?'#333a50':'#dde2ec'}}
function taper(c,a,b,ra,rb,fill,gap){const an=Math.atan2(b[1]-a[1],b[0]-a[0]),d=Math.hypot(b[0]-a[0],b[1]-a[1])||.01,q=Math.acos(Math.max(-1,Math.min(1,(ra-rb)/d)));
  c.beginPath();c.arc(a[0],a[1],ra,an+q,an-q+2*Math.PI);c.arc(b[0],b[1],rb,an-q,an+q);c.closePath();
  if(gap){c.lineWidth=2.6;c.strokeStyle=gap;c.stroke()}c.fillStyle=fill;c.fill()}
function line(c,a,b,w,col){c.beginPath();c.moveTo(a[0],a[1]);c.lineTo(b[0],b[1]);c.lineWidth=w;c.strokeStyle=col;c.stroke()}
function disc(c,p,r,col){c.beginPath();c.arc(p[0],p[1],r,0,7);c.fillStyle=col;c.fill()}
/* ---- anatomik hatlar: [konum, ön kalınlık, arka kalınlık] ---- */
const PR={th:[[0,8.6,9],[.28,9.2,8.4],[.62,7.4,6.8],[.9,5.8,5.2],[1,5.4,5]],sh:[[0,5.2,5],[.2,4.6,6.5],[.42,4.1,6.2],[.72,3.2,3.7],[1,3,3.1]],
 ua:[[0,5.7,5.7],[.3,5.5,5.6],[.6,5.3,4.9],[1,3.9,4]],fa:[[0,4.1,4.1],[.24,4.8,4.4],[.6,3.5,3.4],[1,2.5,2.6]],
 to:[[0,7.4,9.6],[.16,7.6,9],[.38,6.9,6.3],[.6,8,7.6],[.8,10,8.8],[.94,7.8,8],[1.04,4.6,5.4]]};
PR.thF=[[0,7.6,8.6],[.3,7.4,8.4],[.7,6,6.6],[1,5,5.2]];PR.thS=[[0,8.6,8.8],[.4,8.4,8.6],[1,6.2,6.4]];PR.shF=[[0,5,5.2],[.28,5.6,5.9],[.66,3.8,4],[1,3,3.1]];PR.uaF=[[0,5.8,5.8],[.35,5.6,5.6],[.65,5,5],[1,4,4]];PR.faF=[[0,4.1,4.1],[.26,4.7,4.7],[.65,3.4,3.4],[1,2.6,2.6]];
function footF(c,f,s,P,G){skin(c,[[f[0]-3.6*s,f[1]-3],[f[0]-4.4*s,f[1]+4],[f[0]-3*s,f[1]+7.4],[f[0]+6*s,f[1]+7.4],[f[0]+7.6*s,f[1]+4],[f[0]+3.6*s,f[1]-2]],P.shoe,G)}
const unit=(a,b)=>{const x=b[0]-a[0],y=b[1]-a[1],l=Math.hypot(x,y)||.01;return[x/l,y/l,l]};
/* kapalı yumuşak eğri */
function blob(c,q){const n=q.length,m=(a,b)=>[(a[0]+b[0])/2,(a[1]+b[1])/2];let p=m(q[n-1],q[0]);c.beginPath();c.moveTo(p[0],p[1]);for(let i=0;i<n;i++){p=m(q[i],q[(i+1)%n]);c.quadraticCurveTo(q[i][0],q[i][1],p[0],p[1])}c.closePath()}
function limbPts(a,b,pr,f){const [x,y,l]=unit(a,b),n=[y*f,-x*f],A=[],B=[];pr.forEach(([t,u,v])=>{const o=[a[0]+x*l*t,a[1]+y*l*t];A.push([o[0]+n[0]*u,o[1]+n[1]*u]);B.unshift([o[0]-n[0]*v,o[1]-n[1]*v])});
  const e=pr[pr.length-1],z=pr[0],r1=(e[1]+e[2])/2,r0=(z[1]+z[2])/2;return A.concat([[b[0]+x*r1*1.1,b[1]+y*r1*1.1]],B,[[a[0]-x*r0*1.05,a[1]-y*r0*1.05]])}
function skin(c,q,fill,gap){blob(c,q);if(gap){c.lineWidth=2.2;c.strokeStyle=gap;c.stroke()}c.fillStyle=fill;c.fill()}
/* uzuv: hat + arka kenar gölgesi + (varsa) şort + kaslar */
function limb(c,a,b,pr,f,P,o={}){const q=limbPts(a,b,pr,f);skin(c,q,o.far?P.far:P.body,o.gap);const [x,y,l]=unit(a,b),n=[y*f,-x*f];
  if(o.far&&!o.short)return;c.save();blob(c,q);c.clip();
  if(!o.far&&o.gap){c.globalAlpha=.5;c.beginPath();c.moveTo(a[0]-n[0]*7.4,a[1]-n[1]*7.4);c.lineTo(b[0]-n[0]*4.6,b[1]-n[1]*4.6);c.lineWidth=5;c.strokeStyle=P.shade;c.stroke();c.globalAlpha=1}
  if(o.short){c.lineCap='butt';line(c,[a[0]-x*14,a[1]-y*14],[a[0]+x*l*.52,a[1]+y*l*.52],40,o.far?P.farS:P.cloth);c.lineCap='round'}
  (o.m||[]).forEach(([t,u,rx,ry])=>{c.globalAlpha=o.al;c.fillStyle=P.hot;c.beginPath();c.ellipse(a[0]+x*l*t+n[0]*u,a[1]+y*l*t+n[1]*u,rx,ry,Math.atan2(y,x),0,7);c.fill();c.globalAlpha=1});c.restore()}
function spine(j,t){const h=j.hip,s=j.sh,k=[2*j.mid[0]-(h[0]+s[0])/2,2*j.mid[1]-(h[1]+s[1])/2],e=t>1?t-1:0,w=Math.min(1,t),q=1-w,
  p=[q*q*h[0]+2*q*w*k[0]+w*w*s[0],q*q*h[1]+2*q*w*k[1]+w*w*s[1]],d=[2*q*(k[0]-h[0])+2*w*(s[0]-k[0]),2*q*(k[1]-h[1])+2*w*(s[1]-k[1])],l=Math.hypot(d[0],d[1])||1,x=d[0]/l,y=d[1]/l;
  return{p:[p[0]+x*44*e,p[1]+y*44*e],n:[-y*j.F,x*j.F],d:[x,y]}}
function torso(c,j,P,al,ms){const A=[],B=[];PR.to.forEach(([t,u,v])=>{const s=spine(j,t);A.push([s.p[0]+s.n[0]*u,s.p[1]+s.n[1]*u]);B.unshift([s.p[0]-s.n[0]*v,s.p[1]-s.n[1]*v])});
  const s0=spine(j,0),q=A.concat(B,[[s0.p[0]-s0.d[0]*9,s0.p[1]-s0.d[1]*9]]);skin(c,q,P.body,P.gap);c.save();blob(c,q);c.clip();
  c.globalAlpha=.5;c.beginPath();for(let i=0;i<=8;i++){const s=spine(j,i/8);c[i?'lineTo':'moveTo'](s.p[0]-s.n[0]*8.6,s.p[1]-s.n[1]*8.6)}c.lineWidth=5;c.strokeStyle=P.shade;c.stroke();c.globalAlpha=1;
  const w=spine(j,.17);c.lineCap='butt';line(c,[w.p[0]-w.d[0]*30,w.p[1]-w.d[1]*30],w.p,44,P.cloth);c.lineCap='round';
  ms.forEach(([t0,t1,u,w])=>{c.globalAlpha=al;c.beginPath();for(let i=0;i<=6;i++){const s=spine(j,t0+(t1-t0)*i/6);c[i?'lineTo':'moveTo'](s.p[0]+s.n[0]*u,s.p[1]+s.n[1]*u)}c.lineWidth=w;c.strokeStyle=P.hot;c.stroke();c.globalAlpha=1});c.restore()}
/* baş: yüz öne bakar, saç arkada */
function headS(c,j,P){const a=j.hd*R,x=Math.cos(a),y=Math.sin(a),n=[-y*j.F,x*j.F],h=j.head,o=(u,v)=>[h[0]+x*u+n[0]*v,h[1]+y*u+n[1]*v];
  taper(c,[j.sh[0]+x*1,j.sh[1]+y*1],o(-6,-.6),5.2,4.5,P.body,P.gap);
  const q=[o(9.6,-1),o(8.6,4.6),o(4.4,7.2),o(1,7.6),o(-.8,9.2),o(-3,7.6),o(-7,7.4),o(-9,4.4),o(-7.6,-1.6),o(-5,-6),o(1,-8.6),o(7,-6.6)];skin(c,q,P.body,P.gap);
  c.save();blob(c,q);c.clip();c.fillStyle=P.hair;blob(c,[o(14,-10),o(12,6),o(6.6,7),o(5,2),o(1.6,-.6),o(-2,-3),o(-5.4,-4),o(-7,-12),o(4,-16)]);c.fill();c.restore()}
/* ayakkabı: taban baldırın ters yönünde */
function shoe(c,kn,ft,toe,col,gap){const [x,y]=unit(ft,toe);let s=[-y,x];if(s[0]*(kn[0]-ft[0])+s[1]*(kn[1]-ft[1])>0)s=[y,-x];const o=(u,v)=>[ft[0]+x*u+s[0]*v,ft[1]+y*u+s[1]*v];
  const q=[o(-3.6,-2.6),o(-5.4,3),o(-4.8,6.6),o(4,6.4),o(13.6,6.8),o(14.4,3.4),o(9,.8),o(3.6,-2.8)];skin(c,q,col,gap)}
function plate(c,p,r,P,al){c.globalAlpha=al||1;disc(c,p,r,P.acc);c.globalAlpha=.28;c.beginPath();c.arc(p[0],p[1],r-1.6,0,7);c.lineWidth=2.4;c.strokeStyle='#0b1330';c.stroke();c.beginPath();c.arc(p[0],p[1],r*.55,0,7);c.lineWidth=1.5;c.strokeStyle='#fff';c.globalAlpha=.5;c.stroke();c.globalAlpha=1;disc(c,p,r*.27,'#e9edf6');disc(c,p,r*.13,'#8b96ae')}
function hexdb(c,p,P,al){c.globalAlpha=al||1;c.beginPath();for(let i=0;i<6;i++){const a=i*60*R+.5;c[i?'lineTo':'moveTo'](p[0]+Math.cos(a)*10,p[1]+Math.sin(a)*10)}c.closePath();c.fillStyle=P.acc;c.fill();disc(c,p,2.2,'#fff');c.globalAlpha=1}
function statics(c,L,P){(L||[]).forEach(s=>{if(s[0]==='l')line(c,[s[1],s[2]],[s[3],s[4]],s[5]||3.4,P.steel);
  else if(s[0]==='pad'){line(c,[s[1],s[2]],[s[3],s[4]],s[5],P.pad)}
  else if(s[0]==='box'){c.fillStyle=P.pad;c.beginPath();c.roundRect?c.roundRect(s[1]-s[3]/2,FL-s[4],s[3],s[4],2.5):c.rect(s[1]-s[3]/2,FL-s[4],s[3],s[4]);c.fill()}
  else if(s[0]==='mat')line(c,[s[1],FL-1],[s[2],FL-1],4,P.pad)})}
function stack(c,x,p,P){line(c,[x-10,22],[x-10,FL],2.4,P.steel);line(c,[x+10,22],[x+10,FL],2.4,P.steel);line(c,[x-10,22],[x+10,22],3,P.steel);
  const up=26*p;for(let i=0;i<9;i++){const sel=i<4,y=FL-6-(8-i)*7-(sel?up:0);c.fillStyle=sel?P.acc:P.steel;c.globalAlpha=sel?.95:1;c.fillRect(x-8,y-5,16,5);c.globalAlpha=1}
  line(c,[x,24],[x,FL-6-56-up-5],1.6,P.steel)}

function drawS(c,t,j,p,P,m){const G=P.gap,al=.72+.28*p,H=P.hot,off=(q,d)=>[q[0]-(d||5),q[1]-1.5],load=t.load||'',has=k=>m.includes(k);
  if(t.stack)stack(c,t.stack,p,P);statics(c,t.st,P);
  if(t.lever)line(c,t.lever,j.ha,4,P.steel);
  if(t.cab){const e=load==='ank'?j.ft:j.ha;line(c,t.cab,e,1.6,P.acc);disc(c,t.cab,5,P.pad);disc(c,t.cab,2,P.gap)}
  if(load==='sled'){const f=[j.ft[0]+7,j.ft[1]-7];line(c,[f[0]-17,f[1]-17],[f[0]+15,f[1]+15],7,P.pad);const h=[f[0]+16,f[1]-16];line(c,f,h,5,P.steel);plate(c,h,14,P)}
  const F=j.F,leg=(h,k,f,o)=>{limb(c,k,f,PR.sh,F,P,o.s);limb(c,h,k,PR.th,F,P,o.t)};
  if(t.back2)line(c,[spine(j,.02).p[0]-spine(j,.02).n[0]*14,spine(j,.02).p[1]-spine(j,.02).n[1]*14],[j.head[0]-spine(j,1).n[0]*14,j.head[1]-spine(j,1).n[1]*14],8,P.pad);
  /* uzak bacak ve kol */
  if(j.kn2){shoe(c,j.kn2,j.ft2,j.toe2,P.farS,G);leg(j.hip,j.kn2,j.ft2,{s:{far:1,gap:G},t:{far:1,gap:G,short:1}})}
  else if(t.far!==0){shoe(c,off(j.kn),off(j.ft),off(j.toe),P.farS);leg(off(j.hip),off(j.kn),off(j.ft),{s:{far:1},t:{far:1,short:1}})}
  if(j.ha2){limb(c,j.sh,j.el2,PR.ua,F,P,{far:1,gap:G});limb(c,j.el2,j.ha2,PR.fa,F,P,{far:1,gap:G});disc(c,j.ha2,3.4,P.far)}
  else{if(load==='db'&&!t.one)hexdb(c,off(j.ha,6),P,.45);limb(c,off(j.sh),off(j.el),PR.ua,F,P,{far:1});limb(c,off(j.el),off(j.ha),PR.fa,F,P,{far:1});disc(c,off(j.ha),3.4,P.far)}
  if(load==='bar@sh')plate(c,[j.sh[0]-4,j.sh[1]-3],17,P,.95);
  /* baş ve gövde */
  headS(c,j,P);
  const tm=[];if(has('gogus'))tm.push([.7,.88,6.4,9.5]);if(has('sirt'))tm.push([.46,.86,-6,9]);if(has('trapez'))tm.push([.9,1.02,-4.6,7]);if(has('bel'))tm.push([.2,.44,-5,6.6]);if(has('karin'))tm.push([.2,.58,5.2,6.4]);
  torso(c,j,P,al,tm);
  /* yakın bacak */
  const qm=[],cm=has('baldir')?[[.3,-3.4,9,4.2]]:[];if(has('quad'))qm.push([.52,4.6,12.5,4.8]);if(has('arkabacak'))qm.push([.55,-4,12,4.4]);
  shoe(c,j.kn,j.ft,j.toe,P.shoe,G);leg(j.hip,j.kn,j.ft,{s:{gap:G,m:cm,al},t:{gap:G,short:1,m:qm,al}});
  if(has('kalca')){const s=spine(j,0),[x,y]=unit(j.hip,j.kn),n=[y*F,-x*F],q=[j.hip[0]-(n[0]+s.n[0])*2.4,j.hip[1]-(n[1]+s.n[1])*2.4];c.globalAlpha=al;c.fillStyle=H;c.beginPath();c.ellipse(q[0],q[1],8,6.6,Math.atan2(-s.n[1]-n[1],-s.n[0]-n[0])+Math.PI/2,0,7);c.fill();c.globalAlpha=1}
  if(load==='bar@hip')plate(c,[j.hip[0]+2,j.hip[1]-12],17,P,.94);
  if(load==='roll'){const q=[j.ft[0]-Math.sin(Math.atan2(j.ft[1]-j.kn[1],j.ft[0]-j.kn[0]))*-8,j.ft[1]-Math.cos(Math.atan2(j.ft[1]-j.kn[1],j.ft[0]-j.kn[0]))*8];line(c,[78+30,104],q,3.6,P.steel);disc(c,q,6.4,P.pad)}
  if(load==='rollb'){const a=Math.atan2(j.ft[1]-j.kn[1],j.ft[0]-j.kn[0]),s=t.face===-1?1:-1,q=[j.ft[0]+Math.sin(a)*8*s-Math.cos(a)*3,j.ft[1]-Math.cos(a)*8*s-Math.sin(a)*3];line(c,j.kn,q,3.6,P.steel);disc(c,q,6.4,P.pad)}
  if(load==='ank'){line(c,[j.ft[0]-4,j.ft[1]-3],[j.ft[0]+4,j.ft[1]-3],6,P.acc)}
  if(load==='knee'){plate(c,[j.kn[0]+1,j.kn[1]-15],13,P,.94)}
  if(load==='pads'){const q=spine(j,1);if(t.back2)line(c,[q.p[0]+q.d[0]*4-q.n[0]*9,q.p[1]+q.d[1]*4-q.n[1]*9],[q.p[0]+q.d[0]*5+q.n[0]*7,q.p[1]+q.d[1]*5+q.n[1]*7],7,P.pad);else line(c,[j.sh[0]+q.n[0]*12+q.d[0]*3,j.sh[1]+q.n[1]*12+q.d[1]*3],[j.sh[0]+q.n[0]*12-q.d[0]*14,j.sh[1]+q.n[1]*12-q.d[1]*14],7,P.pad)}
  if(load==='bar')plate(c,j.ha,17,P,.9);if(load==='bars')plate(c,j.ha,11.5,P,.92);if(load==='db')hexdb(c,j.ha,P);
  /* yakın kol */
  const am=[],fm=has('onkol')?[[.3,0,8,4]]:[];if(has('biceps'))am.push([.56,2.8,8,3.8]);if(has('triceps'))am.push([.52,-2.8,8.6,3.8]);if(has('omuz'))am.push([.08,0,8,6.4]);
  limb(c,j.sh,j.el,PR.ua,F,P,{gap:G,m:am,al});limb(c,j.el,j.ha,PR.fa,F,P,{gap:G,m:fm,al});disc(c,j.ha,3.7,P.body);
  if(load==='grip')line(c,[j.ha[0],j.ha[1]-6],[j.ha[0],j.ha[1]+6],4.6,P.acc)}

function drawF(c,t,j,p,P,m){const G=P.gap,H=P.hot,al=.72+.28*p,cx=j.cx,load=t.load||'',has=k=>m.includes(k),mx=(q,s)=>[cx+q[0]*s,q[1]],S=[-1,1];
  statics(c,t.st,P);if(t.seat){line(c,[82,118],[118,118],9,P.pad);line(c,[100,122],[100,FL],4,P.steel);line(c,[84,FL],[116,FL],4,P.steel)}
  if(t.cab)S.forEach(s=>{line(c,[cx+t.cab[0]*s,t.cab[1]],mx(j.ha,s),1.6,P.acc);disc(c,[cx+t.cab[0]*s,t.cab[1]],5,P.pad)});
  if(t.bars)S.forEach(s=>line(c,[cx+42*s,j.ha[1]],mx(j.ha,s),4,P.steel));
  if(t.cabT)line(c,t.cabT,[cx,j.ha[1]],1.8,P.acc);
  const hip=[7.5,j.hipy];
  if(!t.seat)S.forEach(s=>{footF(c,mx(j.ft,s),s,P,G);limb(c,mx(j.kn,s),mx(j.ft,s),PR.shF,-s,P,{gap:G});limb(c,mx(hip,s),mx(j.kn,s),PR.thF,-s,P,{gap:G,short:1})});
  /* gövde */
  const y0=j.shy,y1=j.hipy,hy=y0-19,body=()=>{c.beginPath();c.moveTo(cx-4.6,y0-9);c.quadraticCurveTo(cx-6,y0-3,cx-17,y0-2);c.quadraticCurveTo(cx-22,y0,cx-21,y0+8);c.quadraticCurveTo(cx-19,y0+20,cx-12.4,y1-15);c.quadraticCurveTo(cx-12.6,y1-6,cx-16,y1+4);c.quadraticCurveTo(cx,y1+12,cx+16,y1+4);c.quadraticCurveTo(cx+12.6,y1-6,cx+12.4,y1-15);c.quadraticCurveTo(cx+19,y0+20,cx+21,y0+8);c.quadraticCurveTo(cx+22,y0,cx+17,y0-2);c.quadraticCurveTo(cx+6,y0-3,cx+4.6,y0-9);c.closePath()};
  body();c.lineWidth=2.4;c.strokeStyle=G;c.stroke();c.fillStyle=P.body;c.fill();
  c.save();body();c.clip();c.globalAlpha=.5;S.forEach(s=>line(c,[cx+22*s,y0+8],[cx+14*s,y1-12],5,P.shade));c.globalAlpha=1;c.fillStyle=P.cloth;c.fillRect(cx-24,y1-6,48,30);c.restore();
  /* baş */
  {const q=[[cx,hy-10.4],[cx+6.4,hy-8],[cx+8.4,hy-1],[cx+6.8,hy+6],[cx+2.6,hy+10],[cx-2.6,hy+10],[cx-6.8,hy+6],[cx-8.4,hy-1],[cx-6.4,hy-8]];S.forEach(s=>disc(c,[cx+7.8*s,hy+.6],1.9,P.body));skin(c,q,P.body,G);c.save();blob(c,q);c.clip();c.fillStyle=P.hair;if(t.back)c.fillRect(cx-12,hy-14,24,19);else{c.beginPath();c.moveTo(cx-12,hy-14);c.lineTo(cx+12,hy-14);c.lineTo(cx+12,hy-1);c.quadraticCurveTo(cx+6,hy-6,cx,hy-5.4);c.quadraticCurveTo(cx-6,hy-6,cx-12,hy-1);c.closePath();c.fill()}c.restore()}
  c.globalAlpha=al;c.fillStyle=H;
  if(has('gogus'))S.forEach(s=>{c.beginPath();c.ellipse(cx+8.4*s,y0+8.4,7.6,5.6,.2*s,0,7);c.fill()});
  if(has('sirt'))S.forEach(s=>{c.beginPath();c.moveTo(cx+2*s,y0+6);c.quadraticCurveTo(cx+18*s,y0+5,cx+17*s,y0+13);c.quadraticCurveTo(cx+13*s,y0+27,cx+3*s,y0+33);c.closePath();c.fill()});
  if(has('trapez')){c.beginPath();c.moveTo(cx,y0-9);c.lineTo(cx+15,y0+1);c.lineTo(cx,y0+18);c.lineTo(cx-15,y0+1);c.closePath();c.fill()}
  if(has('arkaomuz'))S.forEach(s=>disc(c,[cx+15*s,y0+3],6,H));
  c.globalAlpha=.45;if(t.back)line(c,[cx,y0+2],[cx,y1-9],1.3,P.shade);else{line(c,[cx,y0+5],[cx,y1-10],1.2,P.shade);[y0+18,y0+25].forEach(y=>line(c,[cx-5.5,y],[cx+5.5,y],1.1,P.shade))}c.globalAlpha=1;
  if(t.seat)S.forEach(s=>{footF(c,mx(j.ft,s),s,P,G);limb(c,mx(j.kn,s),mx(j.ft,s),PR.shF,-s,P,{gap:G});limb(c,mx([8,j.hipy],s),mx(j.kn,s),PR.thS,-s,P,{gap:G,short:1});
    if(has('kalca')||has('icbacak')){c.globalAlpha=al;const o=has('icbacak')?-2.5:2.5;c.beginPath();c.moveTo(cx+(9+o)*s,j.hipy);c.lineTo(cx+(j.kn[0]+o)*s,j.kn[1]);c.lineWidth=7;c.strokeStyle=H;c.stroke();c.globalAlpha=1}
    if(load==='kneeo')line(c,[cx+(j.kn[0]+9)*s,j.kn[1]-6],[cx+(j.kn[0]+9)*s,j.kn[1]+8],7,P.pad);if(load==='kneei')line(c,[cx+(j.kn[0]-8)*s,j.kn[1]-6],[cx+(j.kn[0]-8)*s,j.kn[1]+8],7,P.pad)});
  if(load==='barf'||load==='long'){const y=j.ha[1],w=load==='barf'?60:52;line(c,[cx-w,y],[cx+w,y],3.4,load==='long'?P.pad:P.steel);if(load==='barf')S.forEach(s=>{line(c,[cx+52*s,y-14],[cx+52*s,y+14],5.5,P.acc);line(c,[cx+58*s,y-9],[cx+58*s,y+9],4.5,P.acc)})}
  S.forEach(s=>{const a=mx(j.sh,s),e=mx(j.el,s),h=mx(j.ha,s);
    if(load==='db'){line(c,[h[0]-8,h[1]],[h[0]+8,h[1]],3.4,P.steel);line(c,[h[0]-9,h[1]-5],[h[0]-9,h[1]+5],5,P.acc);line(c,[h[0]+9,h[1]-5],[h[0]+9,h[1]+5],5,P.acc)}
    const am=[];if(has('biceps')||has('triceps'))am.push([.56,0,8.4,4.2]);if(has('omuz'))am.push([.06,0,8.4,6.6]);if(has('arkaomuz'))am.push([.04,0,7,6]);
    limb(c,a,e,PR.uaF,s,P,{gap:G,m:am,al});limb(c,e,h,PR.faF,s,P,{gap:G});disc(c,h,3.8,P.body);
    if(load==='grip')line(c,[h[0]-5,h[1]],[h[0]+5,h[1]],4.6,P.acc);
    if(load==='arm')line(c,[h[0]-(s*-6),h[1]-4],[h[0]+s*6,e[1]],6,P.pad)})}

/* yükün izlediği yol (büyük görünümde noktalı çizgi) */
function path(t){const L=[];for(let i=0;i<=14;i++){const p=i/14;if(t.v==='f'){const j=jointsF(t,p);if(t.hold)L.push([[j.cx+j.kn[0],j.kn[1]],[j.cx-j.kn[0],j.kn[1]]]);else if(t.hang)L.push([[j.cx,j.shy-18]]);else L.push([[j.cx+j.ha[0],j.ha[1]],[j.cx-j.ha[0],j.ha[1]]])}
  else{const j=jointsS(t,p),l=t.load||'';L.push([/roll|ank|sled/.test(l)?j.ft:/@hip/.test(l)||t===T.bridge?j.hip:/@sh|pads/.test(l)||t.prone||t===T.dips||t===T.crunch||t===T.backext||t===T.squatbw?j.sh:t===T.legraise?j.ft:j.ha])}}return L}
/* tekrar temposu: kaldır, kısa bekle, kontrollü indir */
const ease=x=>x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2;
function tempo(ms,slow){const C=slow?4200:2900,x=(ms%C)/C;return x<.34?ease(x/.34):x<.44?1:x<.9?1-ease((x-.44)/.46):0}

function paint(cv,t,p,m,big){const w=cv.clientWidth,h=cv.clientHeight;if(!w)return;const dp=Math.min(3,window.devicePixelRatio||1);if(cv.width!==Math.round(w*dp)||cv.height!==Math.round(h*dp)){cv.width=Math.round(w*dp);cv.height=Math.round(h*dp)}
  const c=cv.getContext('2d'),k=Math.min(w/200,h/160)*dp,P=pal();c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,cv.width,cv.height);c.setTransform(k,0,0,k,(cv.width-200*k)/2,(cv.height-160*k)/2);c.lineCap='round';c.lineJoin='round';
  line(c,[18,FL+2],[182,FL+2],2,P.floor);
  if(t.z){const y=t.zy===undefined?FL:t.zy;c.translate(100,y);c.scale(t.z,t.z);c.translate(-100,-y)}
  if(big){t._p=t._p||path(t);c.fillStyle=P.hot;t._p.forEach((a,i)=>a.forEach(q=>{const d=Math.abs(i/14-p);c.globalAlpha=Math.max(.16,.75-d*1.6);c.beginPath();c.arc(q[0],q[1],1.5,0,7);c.fill()}));c.globalAlpha=1}
  if(t.v==='f')drawF(c,t,jointsF(t,p),p,P,m);else drawS(c,t,jointsS(t,p),p,P,m)}

/* görünür tuvalleri tek döngüde canlandır */
const LIVE=new Set();let RAF=0,LAST=0;const QM=matchMedia('(prefers-reduced-motion:reduce)');let QUIET=QM.matches;QM.addEventListener&&QM.addEventListener('change',()=>{QUIET=QM.matches;kick()});
const IO='IntersectionObserver' in window?new IntersectionObserver(es=>es.forEach(e=>{e.target._vis=e.isIntersecting;if(e.isIntersecting)kick()}),{rootMargin:'40px'}):null;
function kick(){if(!RAF)RAF=requestAnimationFrame(loop)}
function loop(ms){RAF=0;let any=false;const skip=ms-LAST<22;if(!skip)LAST=ms;
  LIVE.forEach(cv=>{if(!cv.isConnected){if(cv._seen){LIVE.delete(cv);IO&&IO.unobserve(cv)}return}cv._seen=true;if(IO&&!cv._vis)return;const s=cv._s;if(QUIET&&s.done)return;any=true;if(skip)return;if(QUIET&&cv.clientWidth)s.done=true;
    if(s.list){const C=2900*2,i=QUIET?0:Math.floor(ms/C)%s.list.length;s.t=T[s.list[i][0]];s.m=s.list[i][1];if(s.i!==i){s.i=i;s.cb&&s.cb(i)}}
    paint(cv,s.t,QUIET?.85:tempo(ms+s.off,s.t.slow),s.m,s.big)});
  if(any)kick()}
function mount(cv,anim,muscles,o={}){if(cv._s)return;cv._s={t:T[anim]||T.chestpress,m:muscles||[],big:o.big,off:o.off||0,list:o.list,cb:o.cb};LIVE.add(cv);cv._vis=!IO;if(IO)IO.observe(cv);kick()}
new MutationObserver(()=>{PAL=null;LIVE.forEach(c=>c._s.done=false);kick()}).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});
document.addEventListener('visibilitychange',()=>{if(!document.hidden)kick()});
window.DTAnim={mount,paint,T};
})();
