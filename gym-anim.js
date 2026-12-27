/* DengeTartı — hareket animasyonları
   Her hareket iki poz (A: başlangıç, B: bitiş) ile tanımlanır; figür eklem hesabıyla (iki kemikli ters kinematik) canlandırılır.
   Yandan görünümde figür sağa bakar. Sahne 200 x 160 birimdir, zemin y=146. */
(function(){
const R=Math.PI/180,FL=146;
const LEN={t:44,ua:22,fa:21,th:30,sh:30};
const at=(p,a,l)=>[p[0]+Math.cos(a*R)*l,p[1]+Math.sin(a*R)*l];
const lerp=(a,b,p)=>Array.isArray(a)?a.map((v,i)=>v+(b[i]-v)*p):a+(b-a)*p;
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
 hack:{v:'s',A:{hip:[84,86],t:-112,foot:[112,136],hr:[4,3]},B:{hip:[72,106],t:-112},eb:1,st:[['l',30,16,92,FL,4],['l',98,FL,134,FL-8,5]],load:'pads',toe:[.95,-.2]},
 legext:{v:'s',A:{hip:[78,102],t:-103,th:2,sh:96,hr:[8,40]},B:{sh:8},eb:1,st:seat(84,113,[64,106,55,58]),load:'roll',stack:26},
 legcurl:{v:'s',A:{hip:[96,104],t:180,th:4,sh:6,hr:[-4,24]},B:{sh:-104},eb:-1,st:bench(40,128,117),load:'rollb',face:-1},
 legcurls:{v:'s',A:{hip:[78,102],t:-103,th:2,sh:10,hr:[8,40]},B:{sh:104},eb:1,st:seat(84,113,[64,106,55,58]),load:'rollb',stack:26},
 calf:{v:'s',z:.88,A:{hip:[89.5,79.6],t:-90,foot:[90,139],hr:[2,43]},B:{hip:[93,69.6],foot:[93,129]},eb:1,toeP:[104,142],st:[['box',98,140,28,7]],load:'db'},
 calfseat:{v:'s',A:{hip:[70,108],t:-90,foot:[98,139],hr:[28,28]},B:{foot:[100,129]},eb:1,toeP:[111,142],st:seat(70,119).concat([['box',106,140,24,7]]),load:'knee'},
 thrust:{v:'s',A:{hip:[93,130],t:-143,foot:[138,139],hr:[32,16]},B:{hip:[102,107],t:-176,hr:[40,-2]},eb:-1,st:[['pad',34,112,60,112,10],['l',42,117,42,FL],['l',54,117,54,FL]],load:'bar@hip',far:0},
 bridge:{v:'s',A:{hip:[96,134],t:178,foot:[136,139],hr:[42,4]},B:{hip:[100,114],t:153},eb:-1,st:[['mat',40,152]],far:0},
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
 pullup:{v:'f',z:.96,zy:4,back:1,hang:1,A:{ha:[30,14],y:14},B:{ha:[30,14],y:-15},ik:1,load:'',st:[['l',44,14,156,14,5]]},
 cablerow:{v:'s',A:{hip:[66,118],t:-76,foot:[122,118],hand:[116,86]},B:{t:-94,hand:[80,96]},eb:1,st:[['pad',48,129,90,129,8],['l',56,133,56,FL],['l',80,133,80,FL],['l',132,96,132,FL,5],['l',178,60,178,FL,4]],cab:[178,96],load:'grip',toe:[.25,-.95]},
 rowmach:{v:'s',A:{hip:[70,112],t:-88,foot:[104,139],hand:[112,78]},B:{hand:[82,86]},eb:1,st:seat(70,123).concat([['pad',88,66,88,98,8],['l',88,98,88,FL]]),load:'grip',lever:[124,140],stack:150},
 bentrow:{v:'s',A:{hip:[68,88],t:-28,foot:[92,139],hand:[110,110]},B:{hand:[92,86]},eb:1,load:'bar'},
 dbrow:{v:'s',A:{hip:[68,90],t:-22,foot:[78,139],hand:[108,116],hand2:[124,106]},B:{hand:[88,88]},eb:1,load:'db',st:[['pad',98,113,164,113,9],['l',106,118,106,FL],['l',156,118,156,FL]],one:1},
 facepull:{v:'s',A:{hip:[85,79.6],t:-92,foot:[86,139],el:[104,40],hand:[125,43]},B:{el:[66,33],hand:[90,29]},cab:[186,36],st:[['l',186,8,186,FL,4]],load:'grip'},
 straight:{v:'s',A:{hip:[80,84],t:-76,foot:[88,139],ua:-34,fa:-30},B:{ua:74,fa:70},cab:[160,10],st:[['l',160,6,160,FL,4]],load:'grip'},
 backext:{v:'s',A:{hip:[96,88],t:52,foot:[60,134],hr:[4,17]},B:{t:-38},eb:1,kb:1,st:[['pad',84,101,104,96,10],['l',96,102,112,FL,4],['l',52,142,92,FL,4]],load:'',face:1},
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
 overhead:{v:'s',z:.88,A:{hip:[93,79.6],t:-90,foot:[94,139],ua:-104,fa:128},B:{ua:-92,fa:-86},load:'db'},
 skull:{v:'s',A:{hip:[112,104],t:180,foot:[142,139],ua:-94,fa:172},B:{fa:-86},st:bench(44,124,117),load:'bars',far:0,flip:1},
 crunch:{v:'s',A:{hip:[104,133],t:180,foot:[146,139],hr:[-15,-7]},B:{t:-146,hr:[-8,-15]},eb:1,st:[['mat',36,164]],load:'',far:0,flip:1},
 crunchm:{v:'s',A:{hip:[74,112],t:-98,foot:[108,139],hr:[14,0]},B:{t:-52,hr:[16,6]},eb:1,st:seat(76,123,[58,116,54,84]),load:'pads',stack:26},
 plank:{v:'s',A:{hip:[104,121],t:-166,foot:[161,139],ua:88,fa:178},B:{hip:[104,119],t:-167},st:[['mat',36,176]],load:'',face:-1,prone:1,slow:1},
 legraise:{v:'s',z:.88,zy:4,A:{hip:[96,98],t:-92,th:92,sh:94,hand:[96,13]},B:{hip:[94,97],t:-88,th:-4,sh:6},eb:1,st:[['l',64,12,132,12,5]],load:''},
 abduct:{v:'f',seat:1,A:{kn:[10,112],ft:[11,139]},B:{kn:[34,111],ft:[38,138]},load:'kneeo',st:[['pad',100,54,100,116,20]],hold:1},
 adduct:{v:'f',seat:1,A:{kn:[34,111],ft:[38,138]},B:{kn:[10,112],ft:[11,139]},load:'kneei',st:[['pad',100,54,100,116,20]],hold:1},
 kickback:{v:'s',A:{hip:[96,83],t:-76,th:84,sh:96,hand:[138,66],foot2:[98,139]},B:{t:-66,th:146,sh:152},eb:1,st:[['l',142,44,142,FL,4]],load:'ank',cab:[150,138]},
 lunge:{v:'s',A:{hip:[96,86],t:-90,foot:[116,139],foot2:[64,137],hr:[1,42]},B:{hip:[94,108]},eb:1,load:'db'},
 bulgarian:{v:'s',A:{hip:[104,86],t:-86,foot:[116,139],foot2:[58,112],hr:[1,42]},B:{hip:[96,110],t:-74},eb:1,load:'db',st:[['pad',30,118,62,118,9],['l',38,123,38,FL],['l',54,123,54,FL]]},
 stepup:{v:'s',z:.88,A:{hip:[84,84],t:-84,foot:[116,121],foot2:[82,139],hr:[1,42]},B:{hip:[110,64],t:-88,foot2:[104,122]},eb:1,load:'db',st:[['box',118,136,44,20]]}
};

/* ---- poz → eklemler ---- */
function jointsS(t,p){const A=t.A,B=t.B||{},g=k=>A[k]===undefined?undefined:B[k]===undefined?A[k]:lerp(A[k],B[k],p);
  const hip=g('hip'),ta=g('t'),sh=at(hip,ta,LEN.t),face=t.flip?1:1,j={hip,sh,ta};
  j.head=at(sh,ta+(t.prone?-6:t.flip?0:4),18);
  let ft=g('foot'),kn;if(ft){[kn,ft]=ik(hip,ft,LEN.th,LEN.sh,t.kb||-1)}else{kn=at(hip,g('th'),LEN.th);ft=at(kn,g('sh'),LEN.sh)}
  j.kn=kn;j.ft=ft;
  if(t.toeP)j.toe=t.toeP;else if(t.toe)j.toe=[ft[0]+t.toe[0]*12,ft[1]+t.toe[1]*12];
  else if(t.prone)j.toe=[ft[0]+2,ft[1]+7];
  else if(A.foot)j.toe=[ft[0]+12,ft[1]+3];
  else{const a=Math.atan2(ft[1]-kn[1],ft[0]-kn[0])/R-(t.face===-1?-72:78);j.toe=at(ft,a,11)}
  const f2=g('foot2');if(f2){const [k2,e2]=ik(hip,f2,LEN.th,LEN.sh,-1);j.kn2=k2;j.ft2=e2;j.toe2=A.foot2[1]<130&&!B.foot2?[e2[0]-9,e2[1]+3]:A.foot2[0]<70?[e2[0]+8,e2[1]+6]:[e2[0]+12,e2[1]+3]}
  let ha=g('hand');const hr=g('hr');if(hr)ha=[sh[0]+hr[0],sh[1]+hr[1]];let el;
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
  const d=k==='dark';return PAL={body:d?'#cdd4e3':'#3b4456',far:d?'#6d7690':'#9aa4b7',steel:d?'#4a5268':'#c3cad8',pad:d?'#39405a':'#7d889f',acc:v('--acc')||'#3b6cf6',hot:v('--r1')||'#fa2d5a',gap:d?'#1b2030':'#f3f5fa',floor:d?'#333a50':'#dde2ec'}}
function taper(c,a,b,ra,rb,fill,gap){const an=Math.atan2(b[1]-a[1],b[0]-a[0]),d=Math.hypot(b[0]-a[0],b[1]-a[1])||.01,q=Math.acos(Math.max(-1,Math.min(1,(ra-rb)/d)));
  c.beginPath();c.arc(a[0],a[1],ra,an+q,an-q+2*Math.PI);c.arc(b[0],b[1],rb,an-q,an+q);c.closePath();
  if(gap){c.lineWidth=2.6;c.strokeStyle=gap;c.stroke()}c.fillStyle=fill;c.fill()}
function line(c,a,b,w,col){c.beginPath();c.moveTo(a[0],a[1]);c.lineTo(b[0],b[1]);c.lineWidth=w;c.strokeStyle=col;c.stroke()}
function disc(c,p,r,col){c.beginPath();c.arc(p[0],p[1],r,0,7);c.fillStyle=col;c.fill()}
/* kas: uzuvun bir yanında kabaran şerit. side: +1 ön, -1 arka (yön a→b) */
function belly(c,a,b,f0,f1,off,w,col,al){const dx=b[0]-a[0],dy=b[1]-a[1],L=Math.hypot(dx,dy)||1,nx=dy/L*off,ny=-dx/L*off;c.globalAlpha=al;
  c.beginPath();c.moveTo(a[0]+dx*f0+nx,a[1]+dy*f0+ny);c.lineTo(a[0]+dx*f1+nx,a[1]+dy*f1+ny);c.lineWidth=w;c.strokeStyle=col;c.stroke();c.globalAlpha=1}
function plate(c,p,r,P,al){c.globalAlpha=al||1;disc(c,p,r,P.acc);c.globalAlpha=(al||1)*.35;c.beginPath();c.arc(p[0],p[1],r*.66,0,7);c.lineWidth=1.6;c.strokeStyle='#fff';c.stroke();c.globalAlpha=al||1;disc(c,p,r*.24,'#fff');c.globalAlpha=1}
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
  /* uzak bacak ve kol */
  if(j.kn2){taper(c,j.hip,j.kn2,8,5.6,P.far,G);taper(c,j.kn2,j.ft2,5.6,3.4,P.far,G);taper(c,j.ft2,j.toe2,3.4,2.4,P.far)}
  else if(t.far!==0){taper(c,off(j.hip),off(j.kn),8,5.6,P.far);taper(c,off(j.kn),off(j.ft),5.6,3.4,P.far);taper(c,off(j.ft),off(j.toe),3.4,2.4,P.far)}
  if(j.ha2){taper(c,j.sh,j.el2,5.4,4.2,P.far,G);taper(c,j.el2,j.ha2,4.2,3,P.far,G)}
  else{if(load==='db'&&!t.one)hexdb(c,off(j.ha,6),P,.45);taper(c,off(j.sh),off(j.el),5.4,4.2,P.far);taper(c,off(j.el),off(j.ha),4.2,3,P.far)}
  if(load==='bar@sh')plate(c,[j.sh[0]-3,j.sh[1]-3],17,P,.92);
  /* gövde ve baş */
  taper(c,j.sh,j.head,5,5,P.body);disc(c,j.head,10.6,G);disc(c,j.head,9.4,P.body);
  taper(c,j.hip,j.sh,9,11,P.body,G);
  if(has('gogus'))belly(c,j.hip,j.sh,.68,.94,-6,9,H,al);
  if(has('sirt'))belly(c,j.hip,j.sh,.42,.92,6,9,H,al);
  if(has('trapez'))belly(c,j.hip,j.sh,.9,1.08,5,8,H,al);
  if(has('bel'))belly(c,j.hip,j.sh,.02,.4,5.5,7,H,al);
  if(has('karin'))belly(c,j.hip,j.sh,.12,.58,-5,8,H,al);
  /* yakın bacak */
  taper(c,j.hip,j.kn,9,6,P.body,G);taper(c,j.kn,j.ft,6,3.6,P.body,G);taper(c,j.ft,j.toe,3.6,2.6,P.body);
  if(has('kalca')){const a=j.ta+(180);const q=[j.hip[0]+Math.cos((j.ta-96)*R)*4,j.hip[1]+Math.sin((j.ta-96)*R)*4];c.globalAlpha=al;disc(c,q,7.6,H);c.globalAlpha=1}
  if(has('quad'))belly(c,j.hip,j.kn,.2,.84,3,7,H,al);
  if(has('arkabacak'))belly(c,j.hip,j.kn,.24,.88,-3,7,H,al);
  if(has('baldir'))belly(c,j.kn,j.ft,.12,.56,-2.4,6,H,al);
  if(load==='bar@hip')plate(c,[j.hip[0]+2,j.hip[1]-12],17,P,.94);
  if(load==='roll'){const q=[j.ft[0]-Math.sin(Math.atan2(j.ft[1]-j.kn[1],j.ft[0]-j.kn[0]))*-8,j.ft[1]-Math.cos(Math.atan2(j.ft[1]-j.kn[1],j.ft[0]-j.kn[0]))*8];line(c,[78+30,104],q,3.6,P.steel);disc(c,q,6.4,P.pad)}
  if(load==='rollb'){const a=Math.atan2(j.ft[1]-j.kn[1],j.ft[0]-j.kn[0]),s=t.face===-1?1:-1,q=[j.ft[0]+Math.sin(a)*8*s-Math.cos(a)*3,j.ft[1]-Math.cos(a)*8*s-Math.sin(a)*3];line(c,j.kn,q,3.6,P.steel);disc(c,q,6.4,P.pad)}
  if(load==='ank'){line(c,[j.ft[0]-4,j.ft[1]-3],[j.ft[0]+4,j.ft[1]-3],6,P.acc)}
  if(load==='knee'){plate(c,[j.kn[0]+1,j.kn[1]-15],13,P,.94)}
  if(load==='pads'){line(c,[j.sh[0]+6,j.sh[1]-9],[j.sh[0]+13,j.sh[1]+7],8,P.pad)}
  if(load==='bar')plate(c,j.ha,17,P,.9);if(load==='bars')plate(c,j.ha,11.5,P,.92);if(load==='db')hexdb(c,j.ha,P);
  /* yakın kol */
  taper(c,j.sh,j.el,6.2,4.6,P.body,G);taper(c,j.el,j.ha,4.6,3.2,P.body,G);disc(c,j.ha,3.8,P.body);
  if(has('omuz')){c.globalAlpha=al;disc(c,j.sh,6.4,H);c.globalAlpha=1}
  if(has('biceps'))belly(c,j.sh,j.el,.22,.86,2,5.6,H,al);
  if(has('triceps'))belly(c,j.sh,j.el,.18,.86,-2,5.6,H,al);
  if(has('onkol'))belly(c,j.el,j.ha,.1,.6,0,5,H,al);
  if(load==='grip')line(c,[j.ha[0],j.ha[1]-6],[j.ha[0],j.ha[1]+6],4.6,P.acc)}

function drawF(c,t,j,p,P,m){const G=P.gap,H=P.hot,al=.72+.28*p,cx=j.cx,load=t.load||'',has=k=>m.includes(k),mx=(q,s)=>[cx+q[0]*s,q[1]],S=[-1,1];
  statics(c,t.st,P);if(t.seat){line(c,[82,118],[118,118],9,P.pad);line(c,[100,122],[100,FL],4,P.steel);line(c,[84,FL],[116,FL],4,P.steel)}
  if(t.cab)S.forEach(s=>{line(c,[cx+t.cab[0]*s,t.cab[1]],mx(j.ha,s),1.6,P.acc);disc(c,[cx+t.cab[0]*s,t.cab[1]],5,P.pad)});
  if(t.bars)S.forEach(s=>line(c,[cx+42*s,j.ha[1]],mx(j.ha,s),4,P.steel));
  if(t.cabT)line(c,t.cabT,[cx,j.ha[1]],1.8,P.acc);
  const hip=[7.5,j.hipy];
  if(!t.seat)S.forEach(s=>{taper(c,mx(hip,s),mx(j.kn,s),8.4,5.8,P.body,G);taper(c,mx(j.kn,s),mx(j.ft,s),5.8,3.6,P.body,G);if(!t.hang)taper(c,mx(j.ft,s),[cx+(j.ft[0]+4)*s,j.ft[1]+4],3.6,3,P.body)});
  /* gövde */
  const y0=j.shy,y1=j.hipy;c.beginPath();c.moveTo(cx-9,y0-3);c.quadraticCurveTo(cx-21,y0-3,cx-21,y0+7);c.quadraticCurveTo(cx-17,y0+22,cx-12,y1-14);c.quadraticCurveTo(cx-12,y1-6,cx-15,y1+4);c.quadraticCurveTo(cx,y1+11,cx+15,y1+4);c.quadraticCurveTo(cx+12,y1-6,cx+12,y1-14);c.quadraticCurveTo(cx+17,y0+22,cx+21,y0+7);c.quadraticCurveTo(cx+21,y0-3,cx+9,y0-3);c.closePath();c.lineWidth=2.6;c.strokeStyle=G;c.stroke();c.fillStyle=P.body;c.fill();
  taper(c,[cx,y0],[cx,y0-9],5.4,5,P.body);disc(c,[cx,j.shy-18-(j.su||0)],10.6,G);disc(c,[cx,j.shy-18],9.6,P.body);
  c.globalAlpha=al;c.fillStyle=H;
  if(has('gogus'))S.forEach(s=>{c.beginPath();c.ellipse(cx+8.2*s,y0+9,7.4,5.8,.18*s,0,7);c.fill()});
  if(has('sirt'))S.forEach(s=>{c.beginPath();c.moveTo(cx+2*s,y0+6);c.quadraticCurveTo(cx+18*s,y0+5,cx+17*s,y0+13);c.quadraticCurveTo(cx+13*s,y0+27,cx+3*s,y0+33);c.closePath();c.fill()});
  if(has('trapez')){c.beginPath();c.moveTo(cx,y0-9);c.lineTo(cx+15,y0+1);c.lineTo(cx,y0+18);c.lineTo(cx-15,y0+1);c.closePath();c.fill()}
  if(has('arkaomuz'))S.forEach(s=>disc(c,[cx+15*s,y0+3],6,H));
  c.globalAlpha=1;
  if(t.seat)S.forEach(s=>{taper(c,mx([8,j.hipy],s),mx(j.kn,s),9,6.6,P.body,G);taper(c,mx(j.kn,s),mx(j.ft,s),6.2,3.6,P.body,G);taper(c,mx(j.ft,s),[cx+(j.ft[0]+4)*s,j.ft[1]+4],3.6,3,P.body);
    if(has('kalca')||has('icbacak')){c.globalAlpha=al;const o=has('icbacak')?-2.5:2.5;c.beginPath();c.moveTo(cx+(9+o)*s,j.hipy);c.lineTo(cx+(j.kn[0]+o)*s,j.kn[1]);c.lineWidth=7;c.strokeStyle=H;c.stroke();c.globalAlpha=1}
    if(load==='kneeo')line(c,[cx+(j.kn[0]+9)*s,j.kn[1]-6],[cx+(j.kn[0]+9)*s,j.kn[1]+8],7,P.pad);if(load==='kneei')line(c,[cx+(j.kn[0]-8)*s,j.kn[1]-6],[cx+(j.kn[0]-8)*s,j.kn[1]+8],7,P.pad)});
  if(load==='barf'||load==='long'){const y=j.ha[1],w=load==='barf'?60:52;line(c,[cx-w,y],[cx+w,y],3.4,load==='long'?P.pad:P.steel);if(load==='barf')S.forEach(s=>{line(c,[cx+52*s,y-14],[cx+52*s,y+14],5.5,P.acc);line(c,[cx+58*s,y-9],[cx+58*s,y+9],4.5,P.acc)})}
  S.forEach(s=>{const a=mx(j.sh,s),e=mx(j.el,s),h=mx(j.ha,s);
    if(load==='db'){line(c,[h[0]-8,h[1]],[h[0]+8,h[1]],3.4,P.steel);line(c,[h[0]-9,h[1]-5],[h[0]-9,h[1]+5],5,P.acc);line(c,[h[0]+9,h[1]-5],[h[0]+9,h[1]+5],5,P.acc)}
    taper(c,a,e,6.2,4.6,P.body,G);taper(c,e,h,4.6,3.3,P.body,G);disc(c,h,3.9,P.body);
    if(has('omuz')){c.globalAlpha=al;disc(c,a,6.6,H);c.globalAlpha=1}
    if(has('biceps')||has('triceps'))belly(c,a,e,.2,.86,0,5.4,H,al);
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
