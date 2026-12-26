{
const $=i=>document.getElementById(i),esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const fmt=(n,d=0)=>Number(n).toLocaleString('es',{maximumFractionDigits:d,minimumFractionDigits:d});
const mm=v=>fmt(v,v%1?1:0).replace(/\./g,''),clamp=(v,[a,b])=>Math.min(b,Math.max(a,v)),money=v=>fmt(v,2)+(G.biz.cur?' '+G.biz.cur:'');
const KEY='taller-melamina-v2',OLD='taller-melamina-v1',FONDO='#cfc6b6';
let newV=null,news=[];
const LEGC='#2b2f3a'; // color de las patas
let hdrag=null; // agarradera que se está arrastrando
let play=null,recP=false,spd=1,praf=0; // reproducción de la secuencia
let J,G,S,R,sel={c:0,z:0},tab='d',opened=false,is3=false,hist=[],hi=-1,saved={},dl=null,note='',em=null,adding=false,lab='a4',full=false,drag=null,K=1;
const M=id=>matIn(G,id),HG=id=>hingeIn(G.hinges,id,G.hw.hinge),dark=c=>parseInt(c.slice(1,3),16)*.3+parseInt(c.slice(3,5),16)*.59+parseInt(c.slice(5,7),16)*.11<125;
const nameOf=g=>(g.mat==='fondo'?'Fondo':M(g.mat).name)+` ${g.th} mm`,uid=()=>'m'+Math.random().toString(36).slice(2,9);

// ---------- Lectura segura de lo guardado y de archivos ----------
const LIM={'U.x':[0,20000],'U.y':[0,4000],'W.w':[0,20000],'S.W':[200,4000],'S.H':[200,3000],'S.D':[150,1200],'S.t':[12,36],'S.b':[3,18],'S.z':[0,300],'S.ph':[20,400],'S.pn':[0,24],'S.tot':[220,3400],'S.dr':[0,12],'S.ps':[1,12],'S.q':[1,99],'I.hrs':[0,999],
 'M.tw':[50,3000],'M.SL':[600,4000],'M.SA':[600,3000],'M.price':[0,1e6],'G.fondo.SL':[600,4000],'G.fondo.SA':[600,3000],'G.fondo.price':[0,1e6],
 'G.hw.rail':[0,40],'G.hw.rear':[0,100],'G.hw.gap':[1,12],'G.hw.gapc':[1,12],'G.hw.gapm':[1,12],'S.gd':[0,12],'S.gc':[0,12],'S.gm':[0,12],'G.hw.shelf':[0,10],'G.hw.back':[0,100],'G.hw.sup':[0,3],
 'G.cut.kerf':[0,10],'G.cut.trim':[0,50],'G.cut.canto':[0,3],'G.cut.minL':[50,2000],'G.cut.minA':[50,2000],
 'H.ang':[60,180],'H.tmin':[8,40],'H.tmax':[8,50],'H.price':[0,1e5],'G.biz.rate':[0,1e5],'G.biz.margin':[0,500],'G.biz.tax':[0,50],'G.biz.valid':[1,365],'J.extra':[0,1e7]};
for(const k in newG().pr)LIM['G.pr.'+k]=[0,1e5];
const INT=/^(S\.(?!g)|U|W|H\.[^.]+\.(ang|tm)|M\.(tw|S)|G\.(fondo\.S|hw\.(sup|back|rear)|cut\.(trim|min)|biz\.valid))/;
const numIn=(v,l,d)=>v!==null&&v!==''&&isFinite(v)?clamp(+v,l):d,str=(v,n,d='')=>typeof v==='string'?v.slice(0,n):d,isImg=v=>typeof v==='string'&&/^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(v),isId=v=>typeof v==='string'&&v!=='undefined'&&/^[a-z0-9]{1,24}$/i.test(v);
// tot > 0: el alto que se conserva es el total con patas, y el cuerpo (H) se ajusta a lo que queda. Sin tot, se conserva el del cuerpo
const fixH=s=>{if(s.pat&&s.tot)s.H=clamp(s.tot-s.ph,LIM['S.H'])};
function cleanS(o){
  if(!o||!Array.isArray(o.cols)||!o.cols.length)return null;const r=structuredClone(BASE);r.name=str(o.name,50)||'Mueble';
  for(const k of['W','H','D','t','b','z','q'])r[k]=Math.round(numIn(o[k],LIM['S.'+k],r[k]));r.hrs=numIn(o.hrs,LIM['I.hrs'],0);
  for(const k of['cb','cf'])if(isId(o[k]))r[k]=String(o[k]);r.fv=!!o.fv;for(const k of['gd','gc','gm'])r[k]=r2(numIn(o[k],LIM['S.'+k],0));r.top=o.top==='over'?'over':'in';r.bot=o.bot==='under'?'under':'in';r.dl=o.dl==='in'?'in':'out';r.db=o.db==='in'?'in':'out';r.dr=Math.round(numIn(o.dr,LIM['S.dr'],8));r.pat=!!o.pat;if(+o.zp>0)r.zp=Math.round(clamp(+o.zp,[0,300]));for(const k of['ph','pn','ps'])r[k]=Math.round(numIn(o[k],LIM['S.'+k],r[k]));if(r.pat){r.z=0;r.tot=+o.tot>0?Math.round(numIn(o.tot,LIM['S.tot'],0)):0;fixH(r)}for(const k of['ll','lr','lt'])r[k]=!!o[k];r.lc=o.lc!==false;if(isId(o.cl))r.cl=String(o.cl);
  if(isId(o.id))r.id=o.id;
  if(o.seq&&Object.hasOwn(MODES,o.seq.m)){const l=a=>(Array.isArray(a)?a:[]).filter(k=>typeof k==='string'&&/^[\w:-]{1,24}$/.test(k)).slice(0,300);r.seq={m:o.seq.m,o:l(o.seq.o),ok:l(o.seq.ok)}}
  r.cols=o.cols.slice(0,8).map(c=>({w:Math.max(0,+c?.w||0),zones:(Array.isArray(c?.zones)&&c.zones.length?c.zones:[{}]).slice(0,10).map(q=>{const s=Math.round(clamp(+q.s||0,[0,12]));return Z(['open','door','drawer'].includes(q.k)?q.k:'open',{h:Math.max(0,+q.h||0),s,n:Math.round(clamp(+q.n||1,[1,10])),d:q.d===2?2:1,side:q.side==='r'?'r':'l',rod:!!q.rod,i:Math.round(clamp(+q.i||0,[0,8])),ih:clamp(+q.ih||0,[0,3000]),dir:['up','down'].includes(q.dir)?q.dir:'side',to:['v','h'].includes(q.to)?q.to:'',tp:['t','m','b'].includes(q.tp)?q.tp:'',tq:['l','c','r'].includes(q.tq)?q.tq:'',tx:Math.round(clamp(+q.tx||0,[0,4000])),ty:Math.round(clamp(+q.ty||0,[0,4000])),rw:r2(clamp(+q.rw||0,[0,40])),hg:isId(q.hg)?String(q.hg):'',hn:Math.round(clamp(+q.hn||0,[0,8])),sp:Array.isArray(q.sp)&&q.sp.length===s&&q.sp.every(v=>v!==null&&isFinite(v))?q.sp.map(v=>clamp(+v,[0,3000])):[]})})}));
  for(const c of r.cols)for(const q of c.zones)if(q.dir!=='side'){q.d=1;q.i=0}
  return r;
}
function cleanMon(o){
  const walls=(Array.isArray(o?.walls)?o.walls:[]).slice(0,6).map((w,i)=>({name:str(w?.name,30)||`Pared ${i+1}`,w:Math.round(numIn(w?.w,LIM['W.w'],0))}));if(!walls.length)return undefined;const cs=new Set();
  return{fix:!!o.fix,walls,pl:(Array.isArray(o.pl)?o.pl:[]).slice(0,400).filter(p=>p&&isId(p.id)&&p.n>0&&p.c>0&&p.c<1e4&&!cs.has(+p.c)&&cs.add(+p.c)).map(p=>({id:p.id,n:Math.round(+p.n),c:Math.round(+p.c),w:clamp(Math.round(+p.w||0),[0,walls.length-1]),x:Math.round(numIn(p.x,LIM['U.x'],0)),y:Math.round(numIn(p.y,LIM['U.y'],0)),ok:!!p.ok}))};
}
function cleanJ(o,keep){
  const items=(Array.isArray(o?.items)?o.items:[]).slice(0,40).map(cleanS).filter(Boolean);if(!items.length)return null;
  return{name:str(o.name,60)||'Proyecto',client:str(o.client,200),num:str(o.num,30),extra:numIn(o.extra,LIM['J.extra'],0),items,cur:clamp(Math.round(+o.cur||0),[0,items.length-1]),frozen:keep&&o.frozen||null,mon:cleanMon(o.mon),key:isId(o.key)?o.key:uid(),upd:numIn(o.upd,[0,1e14],0),done:typeof o.done==='boolean'?o.done:undefined,demo:o.demo===true||undefined};
}
function cleanM(o){
  if(!o||!isId(o.id)||o.id==='fondo')return null;const r=mat(String(o.id),str(o.name,40)||'Melamina',/^#[0-9a-f]{6}$/i.test(o.color)?o.color:'#cccccc',!!o.veta);
  r.tex=isImg(o.tex)?o.tex:'';r.tw=numIn(o.tw,LIM['M.tw'],600);r.th=numIn(o.th,[10,12000],600);for(const k of['SL','SA','price'])r[k]=numIn(o[k],LIM['M.'+k],r[k]);return r;
}
function cleanH(o){
  if(!o||!isId(o.id))return null;const r=hin(String(o.id),str(o.name,40)||'Bisagra',110,15,22);for(const k of['ang','tmin','tmax','price'])r[k]=numIn(o[k],LIM['H.'+k],r[k]);
  r.cup=+o.cup===26?26:35;for(const k of['soft','push','zero'])r[k]=!!o[k];return r;
}
function cleanG(o){
  const r=newG();if(!o||typeof o!=='object')return r;const ms=(Array.isArray(o.mats)?o.mats:[]).slice(0,80).map(cleanM).filter(Boolean);if(ms.length)r.mats=ms;
  const hs=(Array.isArray(o.hinges)?o.hinges:[]).slice(0,60).map(cleanH).filter(Boolean);if(hs.length)r.hinges=hs;else for(const h of r.hinges)h.price=numIn(o.pr?.h,LIM['H.price'],0);
  for(const s of['fondo','hw','cut','pr','biz'])for(const k in r[s]){const l=LIM[`G.${s}.${k}`];if(l)r[s][k]=numIn(o[s]?.[k],l,r[s][k]);else if(k!=='logo'&&k!=='door')r[s][k]=str(o[s]?.[k],k==='info'||k==='terms'?800:120,r[s][k])}
  if(o.hw&&o.hw.rail===undefined&&isFinite(o.hw.slide))r.hw.rail=+o.hw.slide===26?12.7:r2(clamp(o.hw.slide/2,[0,40])); // antes se guardaba el descuento de los dos lados
  if(o.hw&&isFinite(o.hw.gap))for(const k of['gapc','gapm'])if(o.hw[k]===undefined)r.hw[k]=r.hw.gap; // antes había una sola luz
  if(o.hw?.door==='inset')r.hw.door='inset';const lg=o.biz?.logo;if(lg&&isImg(lg.d)&&lg.w>0&&lg.h>0)r.biz.logo={d:lg.d,w:+lg.w,h:+lg.h};
  r.off=(Array.isArray(o.off)?o.off:[]).slice(0,400).filter(x=>x&&isId(x.id)&&isId(x.mat)&&x.l>0&&x.a>0&&x.t>0).map(x=>({id:String(x.id),mat:String(x.mat),t:+x.t,l:+x.l,a:+x.a,q:Math.round(clamp(+x.q||1,[1,99]))}));
  return r;
}
// Pasa lo guardado con la primera versión de la app (un mueble con sus propios ajustes).
function migrate(o){
  const c=o.cur||{},g=newG();for(const m of g.mats){m.SL=+c.SL||m.SL;m.SA=+c.SA||m.SA;m.price=+c.pr?.m||0;if(c.veta===false)m.veta=false}
  g.fondo={SL:+c.SL||2440,SA:+c.SA||1830,price:+c.pr?.f||0};g.hw.gap=g.hw.gapc=g.hw.gapm=+c.gap||3;for(const h of g.hinges)h.price=+c.pr?.h||0;for(const k of['kerf','trim','canto'])if(isFinite(c[k]))g.cut[k]=+c[k];for(const k of['c','s','j'])g.pr[k]=+c.pr?.[k]||0;
  const pj=s=>({name:s.name,items:[s]}),sv={};for(const n in o.saved||{})sv[n]=pj(o.saved[n]);return{J:c.cols?pj(c):null,G:g,saved:sv};
}
const newJ=(...it)=>({name:'Proyecto nuevo',client:'',num:'',extra:0,items:it,cur:0,frozen:null,key:uid(),upd:Date.now()});
function store(){try{localStorage.setItem(KEY,JSON.stringify({J,G,saved}));full=false}catch{full=true}}
function commit(){let j=JSON.stringify(J);if(j!==hist[hi]){if(hist.length){J.upd=Date.now();delete J.demo;j=JSON.stringify(J)}hist=hist.slice(Math.max(0,hi-60),hi+1);hist.push(j);hi=hist.length-1}store();btns()}
const btns=()=>{$('undo').disabled=hi<1;$('redo').disabled=hi>=hist.length-1};
const cur=()=>{sel.c=clamp(sel.c,[0,S.cols.length-1]);const c=S.cols[sel.c];sel.z=clamp(sel.z,[0,c.zones.length-1]);return[c,c.zones[sel.z]]};
const zone=()=>{cur();return R.cols[sel.c].zones[sel.z]};
function refresh(){stopPlay();PID=[];J.cur=clamp(J.cur,[0,J.items.length-1]);S=J.items[J.cur];R=calc(S,G.hw,G.hinges);syncMon();if(stp>=0)stp=Math.min(stp,stepsOf(J.cur).length-1);draw();if(is3){settle();build3()}live()}
function act(keep){if(!keep)note='';refresh();panel();commit()}
const plan=()=>{const Q=project(J,G),P=J.frozen?J.frozen.P:planAll(Q,G);return{Q,P,C:costs(J,G,Q,P)}};

// ---------- Texturas ----------
const IMG=new Map(); // id -> {src,img}
function syncTex(){
  const defs=$('defs');
  for(const m of G.mats){const o=IMG.get(m.id);if(o?.src===m.tex&&o.tw===m.tw&&o.th===m.th)continue;
    defs.querySelectorAll(`[data-m="${m.id}"]`).forEach(e=>e.remove());if(!m.tex){IMG.delete(m.id);continue}
    let img=o?.src===m.tex?o.img:null;if(!img){img=new Image();img.onload=()=>{if(is3)build3()};img.src=m.tex}
    IMG.set(m.id,{src:m.tex,tw:m.tw,th:m.th,img});
    for(const g of['y','x']){const p=document.createElementNS('http://www.w3.org/2000/svg','pattern'),i=document.createElementNS('http://www.w3.org/2000/svg','image');
      p.id=`t-${m.id}-${g}`;p.dataset.m=m.id;p.dataset.g=g;p.setAttribute('patternUnits','userSpaceOnUse');p.setAttribute('width',m.tw);p.setAttribute('height',m.th);
      i.setAttribute('href',m.tex);i.setAttribute('width',m.tw);i.setAttribute('height',m.th);i.setAttribute('preserveAspectRatio','none');p.append(i);defs.append(p)}}
}
function loadImg(file){return new Promise((ok,no)=>{const u=URL.createObjectURL(file),i=new Image();i.onload=()=>{URL.revokeObjectURL(u);ok(i)};i.onerror=()=>{URL.revokeObjectURL(u);no()};i.src=u})}
function toJpeg(img,w,h,turn){const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,w,h);if(turn){x.translate(w,0);x.rotate(Math.PI/2)}x.drawImage(img,0,0,turn?h:w,turn?w:h);return c.toDataURL('image/jpeg',.86)}

const average=img=>{const c=document.createElement('canvas');c.width=c.height=32;const x=c.getContext('2d');x.drawImage(img,0,0,32,32);const d=x.getImageData(0,0,32,32).data;return'#'+[0,1,2].map(i=>{let s=0;for(let j=i;j<d.length;j+=4)s+=d[j];return Math.round(s/1024).toString(16).padStart(2,'0')}).join('')};

// ---------- Dibujo de frente ----------
function draw(){
  const sv=$('front'),w=sv.clientWidth,h=sv.clientHeight;if(!w||!h)return;syncTex();if(isSet()){drawMon();return}
  const E=R.ext,TW=E.x1-E.x0,k=Math.min((w-96)/TW,(h-78)/(E.y1+R.lg)),ox=(w-TW*k)/2+14,gd=h-38,fl=gd-R.lg*k,X=x=>ox+(x-E.x0)*k,Y=y=>fl-y*k,sq=cur()[1],seen=q=>q.k==='open'||(q.k==='door'&&opened);K=k;
  for(const p of $('defs').children)p.setAttribute('patternTransform',`translate(${X(0)} ${Y(0)}) scale(${k})${p.dataset.g==='x'?' rotate(90)':''}`);
  const mb=M(S.cb),mf=M(S.cf),fill=(m,g)=>m.tex?`url(#t-${m.id}-${g})`:m.color;
  const r=(x,y,ww,hh,f,o='')=>`<rect x="${X(x).toFixed(1)}" y="${Y(y+hh).toFixed(1)}" width="${Math.max(0,ww*k).toFixed(1)}" height="${Math.max(0,hh*k).toFixed(1)}" fill="${f}" ${o}/>`;
  let o=`<rect x="0" y="${gd-1}" width="${w}" height="60" fill="var(--floor)"/>`+R.legs.map(b=>r(b.x,b.y,b.w,b.h,LEGC)).join('')+r(0,0,S.W,S.H,fill(mb,'y'))+r(0,0,S.W,S.H,'#000','opacity=".38"');
  const st='stroke="#0000004d" stroke-width="1"';
  R.boxes.filter(b=>b.mat==='b'&&b.slide===undefined).sort((a,b)=>a.z+a.d-b.z-b.d).forEach(b=>o+=r(b.x,b.y,b.w,b.h,fill(mb,b.g),st));
  R.boxes.filter(b=>b.mat==='l').forEach(b=>o+=r(b.x,b.y,b.w,b.h,fill(M(S.cl||S.cf),b.g),st));
  R.boxes.filter(b=>b.inner).forEach(b=>o+=r(b.x,b.y,b.w,b.h,fill(mb,b.g),st));
  R.boxes.filter(b=>b.mat==='m').forEach(b=>o+=r(b.x,b.y,b.w,b.h,'#dfe3ea',st));
  R.boxes.filter(b=>b.mat==='f').forEach(b=>{
    if(opened){o+=r(b.x,b.y,b.w,b.h,fill(mf,b.g),`fill-opacity=".22" stroke="#fff" stroke-dasharray="5 4"`);return}
    o+=r(b.x,b.y,b.w,b.h,fill(mf,b.g),st);
    if(mf.veta&&!mf.tex)for(let i=1;i<5;i++)o+=b.g==='y'?r(b.x+b.w*i/5,b.y+4,1/k,b.h-8,'#0000001c'):r(b.x+4,b.y+b.h*i/5,b.w-8,1/k,'#0000001c');
    if(b.nopull)return;const hd=handle(b,S.H);o+=r(hd.x,hd.y,hd.w,hd.h,dark(mf.color)?'#e9e9ec':'#22252e');
  });
  R.cols.forEach((c,ci)=>c.zones.forEach((q,zi)=>{const on=ci===sel.c&&zi===sel.z;
    o+=r(q.x,q.y,q.w,q.h,'transparent',`class="z" data-c="${ci}" data-z="${zi}" ${on?'stroke="#ffd23f" stroke-width="4"':''}`)}));
  const q=zone(),vis=seen(sq)&&q.pos?.length;
  const pill=(tx,yy,px=q.x+q.w/2)=>{const tw=tx.length*7.4+14;return`<g pointer-events="none"><rect x="${X(px)-tw/2}" y="${Y(yy)-12}" width="${tw}" height="24" rx="4" fill="#ffd23f"/><text style="fill:#141a33" x="${X(px)}" y="${Y(yy)+5}">${tx}</text></g>`};
  if(vis){
    const ed=[-S.t,...q.pos.slice().sort((a,b)=>a-b),q.h1],gap=ed.slice(1).map((e,i)=>({lo:ed[i]+S.t,hi:e}));
    q.pos.forEach((p,i)=>{const cy=Y(q.y1+p+S.t/2),hh=clamp(Math.min(...gap.map(g=>g.hi-g.lo))*k+S.t*k,[14,36]),cx=X(q.x+q.w/2);
      o+=`<rect x="${cx-15}" y="${cy-5}" width="30" height="10" rx="5" fill="#ffd23f" stroke="#141a33" pointer-events="none"/><rect class="g" data-s="${i}" x="${X(q.x)}" y="${cy-hh/2}" width="${q.w*k}" height="${hh}" fill="transparent"/>`});
    if(drag){const p=q.pos[drag.i];for(const g of gap)if(Math.abs(g.hi-p)<1||Math.abs(g.lo-p-S.t)<1)o+=pill(Math.round(g.hi-g.lo)+' mm',q.y1+(g.lo+g.hi)/2)}
    else{const g=gap.reduce((a,b)=>b.hi-b.lo>a.hi-a.lo+1?b:a);o+=pill(`${q.w} × ${q.h}`,q.y1+(g.lo+g.hi)/2)}
  }else{
    const F=sq.k==='open'||opened?[]:fronts(),hs=F.map(b=>[b,handle(b,S.H)]),pc=q.x+q.w/2,clr=y=>hs.every(([,h])=>Math.abs(pc-h.x-h.w/2)>h.w/2+44/k||Math.abs(y-h.y-h.h/2)>h.h/2+14/k),yy=[.5,.3,.7,.15,.85].map(f=>q.y+q.h*f).find(clr),side=yy===undefined&&(q.w-hs[0][1].w)*k>210,px=side?q.x+(hs[0][1].x+hs[0][1].w/2>pc-q.w*.2?50/k:q.w-50/k):pc;
    if(!hdrag&&(side||yy!==undefined))o+=pill(`${q.w} × ${q.h}`,yy??q.y+q.h/2,px);
    hs.forEach(([b,h],i)=>{const ww=Math.max(h.w*k+16,36),hh=Math.max(h.h*k+16,Math.min(36,b.h*k)),cx=X(h.x+h.w/2),cy=Y(h.y+h.h/2),on=hdrag?.i===i;
      o+=`<rect x="${X(h.x)-3}" y="${Y(h.y+h.h)-3}" width="${h.w*k+6}" height="${h.h*k+6}" rx="4" fill="none" stroke="#ffd23f" stroke-width="${on?3:2}" pointer-events="none"/><rect class="g h" data-h3="${i}" x="${cx-ww/2}" y="${cy-hh/2}" width="${ww}" height="${hh}" fill="transparent"/>`;
      if(on){const t=`${Math.round(h.cx)} del ${b.door?'canto':'borde'}, ${Math.round(h.cy)} de abajo`,tw=t.length*7.2+16,tx=clamp(cx,[tw/2+4,w-tw/2-4]),ty=cy-hh/2-20<16?cy+hh/2+18:cy-hh/2-18;o+=`<g pointer-events="none"><rect x="${tx-tw/2}" y="${ty-13}" width="${tw}" height="26" rx="4" fill="#ffd23f"/><text style="fill:#141a33" x="${tx}" y="${ty+5}">${t}</text></g>`}});
  }
  const ln=(a,b,c,d)=>`<path d="M${a} ${b}L${c} ${d}" stroke="#fff" stroke-width="1.5"/>`,yb=gd+13,xl=X(E.x0)-14;
  o+=ln(X(E.x0),yb,X(E.x1),yb)+ln(X(E.x0),yb-5,X(E.x0),yb+5)+ln(X(E.x1),yb-5,X(E.x1),yb+5)+`<text x="${X((E.x0+E.x1)/2)}" y="${yb+17}">${TW} mm de ancho${TW>S.W?' con forro':''}, ${S.D} de fondo</text>`;
  o+=ln(xl,gd,xl,Y(E.y1))+ln(xl-5,gd,xl+5,gd)+ln(xl-5,Y(E.y1),xl+5,Y(E.y1))+`<text transform="translate(${xl-8} ${(gd+Y(E.y1))/2}) rotate(-90)">${E.y1+R.lg} mm${R.lg?' con patas':''}</text>`;
  if(S.cols.length>1)R.cols.forEach(c=>o+=`<text x="${X(c.x+c.w/2)}" y="${Y(E.y1)-8}">${c.w}</text>`);
  sv.innerHTML=o;
}
$('front').addEventListener('click',e=>{const d=e.target.dataset;if(d.c===undefined)return;sel={c:+d.c,z:+d.z};tab='d';draw();panel();const p=$('panel');p.scrollTop+=$('esp').getBoundingClientRect().top-p.getBoundingClientRect().top-8});
// Arrastrar repisas: de 5 en 5 mm, sin cruzar a sus vecinas.
const own=q=>{const g=zone();if(q.sp.length!==q.s)q.sp=g.pos.map(Math.round);return g};
$('front').addEventListener('pointerdown',e=>{const i=e.target.dataset.s;if(i===undefined||drag)return;e.preventDefault();drag={i:+i,id:e.pointerId,y:e.clientY,p:zone().pos[i]};$('front').setPointerCapture(e.pointerId);draw()});
$('front').addEventListener('pointermove',e=>{if(!drag||e.pointerId!==drag.id)return;const dy=drag.y-e.clientY;if(!drag.on&&Math.abs(dy)<3)return;drag.on=true;
  const q=cur()[1],g=own(q),i=drag.i,lo=i?q.sp[i-1]+S.t+20:20,hh=i<q.s-1?q.sp[i+1]-S.t-20:g.h1-S.t-20;
  if(hh<lo)return;q.sp[i]=clamp(Math.round((drag.p+dy/K)/5)*5,[lo,hh]);refresh()});
for(const n of['pointerup','pointercancel'])$('front').addEventListener(n,e=>{if(!drag||e.pointerId!==drag.id)return;const m=drag.on;drag=null;draw();if(m){panel();commit()}});
// Arrastrar agarraderas: de 5 en 5 mm; se detiene en el centro. Mueve todas las del espacio.
$('front').addEventListener('pointerdown',e=>{const i=e.target.dataset.h3;if(i===undefined||drag||hdrag)return;e.preventDefault();const b=fronts()[+i],h=handle(b,S.H);hdrag={i:+i,id:e.pointerId,x:e.clientX,y:e.clientY,cx:h.cx,cy:h.cy,s:b.door>0?-1:1};$('front').setPointerCapture(e.pointerId);draw()});
$('front').addEventListener('pointermove',e=>{if(!hdrag||e.pointerId!==hdrag.id)return;const dx=e.clientX-hdrag.x,dy=hdrag.y-e.clientY;if(!hdrag.on&&Math.hypot(dx,dy)<4)return;hdrag.on=true;
  const b=fronts()[hdrag.i];if(!b)return;const h=handle(b,S.H),q=cur()[1],put=(v,m,[a,z])=>z<a?0:Math.max(1,Math.round(clamp(Math.abs(v-m)<Math.min(8,6/K)?m:Math.round(v/5)*5,[a,z])));
  q.tx=put(hdrag.cx+hdrag.s*dx/K,b.w/2,h.X);q.ty=put(hdrag.cy+dy/K,b.h/2,h.Y);refresh()});
for(const n of['pointerup','pointercancel'])$('front').addEventListener(n,e=>{if(!hdrag||e.pointerId!==hdrag.id)return;const m=hdrag.on;hdrag=null;draw();if(m){panel();commit()}});
const ro=new ResizeObserver(()=>{draw();if(is3)size3()});ro.observe($('view'));

// ---------- 3D ----------
let T=null,cam={a:.6,p:.28,r:1,t:[0,0,0]},solids=[],moving=false;
// Cuánto está abierta cada puerta o cajón: v = ahora, to = destino (0 cerrado, 1 abierto)
let mov=new Map(),movOf=-1,raf=0;
const amt=k=>{if(!mov.has(k))mov.set(k,{v:0,to:+opened});return mov.get(k)},ez=v=>v*v*(3-2*v);
// Posición de una pieza abierta en la proporción a. La bisagra mete la hoja hacia el hueco y, pasados 90°, la adelanta
function pose(b,a){
  if(!b.door&&!b.flap)return{x:b.x,y:b.y,z:b.z+(b.slide||0)*a,piv:null};
  const th=b.deg*Math.PI/180*a,s=(b.sh||0)*Math.sin(Math.min(th,Math.PI/2)),z=b.z+(b.thr?b.d*(th<Math.PI/2?Math.min(1,4*Math.sin(th)):1):b.ov?b.d*Math.max(0,-Math.cos(th)):0),pz=z+(b.ov?0:b.d);
  if(b.door){const x=b.x+b.door*s;return{x,y:b.y,z,piv:{x:b.door>0?x:x+b.w,z:pz,a:-b.door*th}}}
  const y=b.y-b.flap*s;return{x:b.x,y,z,piv:{ax:'x',y:b.flap>0?y+b.h:y,z:pz,a:-b.flap*th}};
}
const knob=b=>{const h=handle(b,S.H);return{ox:h.x-b.x,oy:h.y-b.y,w:h.w,h:h.h}};
// Piezas que se mueven juntas: hoja o frente con su agarradera, y la caja del cajón como un solo bloque
let units=[],fixed=[],frame=0;
function makeUnits(){
  const m=new Map();fixed=R.boxes.filter(b=>b.mat==='l');
  for(const b of R.boxes){if(!b.mv)continue;let u=m.get(b.mv);if(!u)m.set(b.mv,u={id:b.mv,zone:b.mv.slice(1).replace(/-\d+$/,''),door:b.mv[0]==='p',main:null,box:null});
    if(b.door||b.flap||b.front||b.inner)u.main=b;else if(!u.box)u.box={...b};else{const q=u.box;for(const[k,l]of[['x','w'],['y','h'],['z','d']]){const e=Math.max(q[k]+q[l],b[k]+b[l]);q[k]=Math.min(q[k],b[k]);q[l]=e-q[k]}}}
  units=[...m.values()].sort((a,b)=>a.door-b.door);
}
function shapes(u,v){
  const a=ez(v),b=u.main,p=pose(b,a),L=[{...b,...p}];
  if(b.mat==='f'&&!b.nopull){const k=knob(b);L.push({x:p.x+k.ox,y:p.y+k.oy,z:p.z+b.d,w:k.w,h:k.h,d:22,piv:p.piv})}
  if(u.box)L.push({...u.box,...pose(u.box,a)});return L;
}
function blocker(u,v){
  const L=shapes(u,v);if(fixed.some(f=>L.some(s=>Vista3D.hit(s,f))))return true;
  return units.find(o=>o!==u&&(o.cur??=shapes(o,amt(o.id).v)).some(f=>L.some(s=>Vista3D.hit(s,f))));
}
// Un paso de movimiento: cada pieza avanza hasta tocar algo. Un cajón empuja la puerta vecina que le estorba.
function advance(dt){
  let more=false;frame++;const put=(u,v)=>{amt(u.id).v=v;u.cur=null;more=true};
  for(const u of units){const m=amt(u.id);if(m.v===m.to||m.hold===frame)continue;
    let w=null;for(const k of[1,.5,.25,.1,.03]){const v=m.to>m.v?Math.min(m.to,m.v+dt*k):Math.max(m.to,m.v-dt*k);w=blocker(u,v);if(!w){put(u,v);break}}
    if(w&&w!==true&&!u.door&&w.door&&w.zone!==u.zone&&amt(w.id).v>.4){const o=amt(w.id),v=Math.max(.4,o.v-dt*.5);if(!blocker(w,v)){put(w,v);o.hold=frame}}
  }
  return more;
}
// Al cambiar el diseño: vuelve a colocar todo desde cerrado, sin animación
function settle(){
  if(!T)return;if(movOf!==J.cur){mov.clear();movOf=J.cur;cam.r=1;cam.t=[0,0,0]}
  makeUnits();const ids=new Set(units.map(u=>u.id));for(const k of[...mov.keys()])if(!ids.has(k))mov.delete(k);
  for(const u of units)amt(u.id).v=0;for(let i=0;i<150&&advance(.04);i++);
}
function animate(){
  if(raf)return;const t0=performance.now();let last=t0;const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
  const f=now=>{raf=0;const dt=Math.min(.05,Math.max(0,now-last)/1000)/.45;last=now;let more;
    if(calm){for(let i=0;i<150&&advance(.04);i++);more=false}else{more=advance(Math.max(.01,dt));if(now-t0>4000)more=false}
    if(is3)build3();if(more&&is3)raf=requestAnimationFrame(f)};
  raf=requestAnimationFrame(f);
}
function openAll(){for(const b of R.boxes)if(b.mv)amt(b.mv).to=+opened;if(is3)animate()}
function tap3(x,y){
  const hit=T?.pick(...ndc(x,y),solids,...view3()),s=hit?.s;if(s?.u){if(document.body.classList.contains('show'))return;mk=s.u;render3();panel();return}
  if(s&&des()&&!isSet()){ // la columna y el espacio tocados son los que muestran sus altos
    let c=-1,z=-1;if(s.mv)[c,z]=s.mv.slice(1).split('-').map(Number);else{c=R.cols.findIndex(q=>hit.p[0]<=q.x+q.w+S.t/2);if(c<0)c=R.cols.length-1;z=R.cols[c].zones.findIndex(q=>hit.p[1]-R.lg>=q.y-S.t/2);if(z<0)z=R.cols[c].zones.length-1}
    if(c!==sel.c||z!==sel.z){sel={c,z};if(tab==='d')panel();dims3()}}
  if(s?.pc){shown=s.pc.id;$('msg3').textContent=pcText(s.pc);$('msg3').hidden=false;tags3()}if(track()&&s?.un){pk=s.un;panel();$('panel').scrollTop=0;if(!s.mv)build3()}if(!s?.mv||(isArm()&&stp>=0))return;
  const m=amt(s.mv);m.to=m.to?0:1;
  // Al cerrar una puerta entran también los cajones que tiene detrás
  if(s.mv[0]==='p'&&!m.to){const z='n'+s.mv.slice(1).replace(/-\d+$/,'-');for(const[k,o]of mov)if(k.startsWith(z))o.to=0}
  if(!inst()&&!des())$('msg3').hidden=true;animate();
}
function go3(){
  stopPlay();  is3=!is3;$('v3').setAttribute('aria-pressed',is3);$('front').toggleAttribute('hidden',is3);$('gl').hidden=!is3;$('msg3').hidden=$('tools3').hidden=$('tags3').hidden=!is3;if(!is3)$('dims3').setAttribute('hidden','');
  if(!is3){syncView();draw();return}
  try{T??=new Vista3D($('gl'));syncView();settle();build3();size3()}
  catch{is3=false;$('v3').setAttribute('aria-pressed',false);$('front').removeAttribute('hidden');$('gl').hidden=$('tools3').hidden=true;$('msg3').textContent='Este dispositivo no pudo abrir la vista 3D.';draw()}
}
function build3(){
  if(!T)return;syncTex();const floor=inst()?'#1f3a99':des()?'#d3daec':'#d9d0c3';
  if(isSet()){solids=onWall().flatMap(u=>pieces(u.s,u.r,{put:b=>({x:b.x+u.p.x-u.E.x0,y:b.y+u.p.y+u.r.lg,z:b.z,piv:null}),u:pkey(u.p)}));const E=setExt();T.build(solids,[E.x1/2,E.d/2,Math.max(E.x1,E.y1)*.9,floor]);render3();return}
  const up=(p,l)=>l?{...p,y:p.y+l,piv:p.piv&&p.piv.y!==undefined?{...p.piv,y:p.piv.y+l}:p.piv}:p;if(isArm())unitsOf(S,R);const st=isArm()&&stp>=0,done=play&&stp===stepsOf(J.cur).length-1,lg=st&&!done?0:R.lg;solids=pieces(S,R,{put:b=>up(st||!b.mv?{x:b.x,y:b.y,z:b.z,piv:null}:pose(b,ez(amt(b.mv).v)),lg),inst:inst()||des(),hinges:true,ids:inst()||des()?pids(J.cur):null,steps:st&&!done?stepsOf(J.cur):null,step:stp,fly:play?flyOf:null,...(isArm()&&stp<0?{noF:noF&&track(),gone:track()?goneOf():null,pk:track()?pk:null}:{})});
  const q=stBox();T.build(solids,q?[q.c[0],q.c[2],q.r*1.3,floor]:[S.W/2,S.D/2,Math.max(S.W,S.H)*1.1,floor]);render3();
}
const stBox=()=>{const st=isArm()&&stp>=0?stepsOf(J.cur)[stp]:null;return st?.box?boxView(R,st):null},ext3=()=>isSet()?setExt():{...R.ext,y1:R.ext.y1+R.lg},view3=()=>{const E=ext3(),q=stBox();if(q)return[q.c.map((v,i)=>v+cam.t[i]),q.r,cam];return[[(E.x0+E.x1)/2+cam.t[0],E.y1/2+cam.t[1],E.d/2+cam.t[2]],Math.hypot(E.x1-E.x0,E.y1,E.d)/2*(des()&&dz.cot?1.08:1),cam]},render3=()=>{T?.render(...view3());tags3();dims3();$('center').disabled=cam.r===1&&cam.t.every(v=>!v)};
const ndc=(x,y)=>{const r=gl.getBoundingClientRect();return[(x-r.left)/r.width*2-1,1-(y-r.top)/r.height*2]};
// El centro de la vista nunca sale del mueble, para no perderlo de vista
const hold=()=>[ext3().x1-ext3().x0,ext3().y1,ext3().d].forEach((v,i)=>cam.t[i]=clamp(cam.t[i],[-v/2,v/2]));
function pan3(dx,dy){const r=gl.getBoundingClientRect(),s=T.shift(dx/r.width*2,-dy/r.height*2,view3()[1],cam);cam.t=cam.t.map((v,i)=>v-s[i]);hold()}
// Acerca hacia el punto del mueble que está bajo los dedos o el ratón; al alejar, vuelve poco a poco al centro
function zoom3(x,y,k){
  const r=clamp(cam.r*k,[.08,2.5]),f=r/cam.r;if(f===1)return;
  if(f<1){const[c]=view3(),p=T.pick(...ndc(x,y),solids,...view3()).p;cam.t=cam.t.map((v,i)=>v+(p[i]-c[i])*(1-f))}
  else{const g=clamp((1.1-r)/(1.1-cam.r),[0,1]);cam.t=cam.t.map(v=>cam.r>=1.1?0:v*g)}
  cam.r=r;hold();
}
const center3=()=>{cam.r=1;cam.t=[0,0,0];render3()};
function size3(){if(!T)return;const v=gl;T.size(v.clientWidth,v.clientHeight);render3()}
const pts=new Map(),gl=$('gl');let tap=null;
gl.addEventListener('webglcontextlost',e=>{e.preventDefault();T=null;if(is3)go3()});
gl.addEventListener('contextmenu',e=>e.preventDefault());
gl.addEventListener('pointerdown',e=>{pts.set(e.pointerId,[e.clientX,e.clientY]);tap=pts.size===1?{x:e.clientX,y:e.clientY,t:e.timeStamp}:null;gl.setPointerCapture(e.pointerId)});
gl.addEventListener('pointermove',e=>{
  const p=pts.get(e.pointerId);if(!p||!T)return;if(tap){if(Math.hypot(e.clientX-tap.x,e.clientY-tap.y)<8)return;tap=null;pts.set(e.pointerId,[e.clientX,e.clientY]);return}$('msg3').hidden=true;const two=()=>{const[a,b]=[...pts.values()];return[(a[0]+b[0])/2,(a[1]+b[1])/2,Math.max(1,Math.hypot(a[0]-b[0],a[1]-b[1]))]};
  if(pts.size===2){const a=two();pts.set(e.pointerId,[e.clientX,e.clientY]);const b=two();pan3(b[0]-a[0],b[1]-a[1]);zoom3(b[0],b[1],a[2]/b[2])}
  else if(pts.size>2)pts.set(e.pointerId,[e.clientX,e.clientY]);
  else if(moving||e.shiftKey||e.buttons&6){pan3(e.clientX-p[0],e.clientY-p[1]);pts.set(e.pointerId,[e.clientX,e.clientY])}
  else{cam.a-=(e.clientX-p[0])*.01;cam.p=clamp(cam.p+(e.clientY-p[1])*.01,[-.1,1.5]);pts.set(e.pointerId,[e.clientX,e.clientY])}
  render3()});
for(const n of['pointerup','pointercancel'])gl.addEventListener(n,e=>{pts.delete(e.pointerId);const t=tap;tap=null;if(n==='pointerup'&&t&&!e.button&&e.timeStamp-t.t<700)tap3(t.x,t.y)});
gl.addEventListener('wheel',e=>{e.preventDefault();if(!T)return;zoom3(e.clientX,e.clientY,Math.exp(clamp(e.deltaY,[-200,200])*.0015));render3()},{passive:false});

// ---------- Campos: data-p dice qué dato cambia ----------
// S = mueble actual, I.n = mueble n, M.id = melamina, G = taller, J = proyecto, q/c = espacio y columna elegidos
function ref(p){const a=p.split('.');let o={S,G,J,U:curU(),W:wall(),I:J.items,q:cur()[1],c:cur()[0]}[a[0]];if(a[0]==='M'||a[0]==='H'){o=a[0]==='M'?M(a[1]):HG(a[1]);a.splice(1,1)}for(const k of a.slice(1,-1))o=o[k];return[o,a[a.length-1]]}
const lim=p=>LIM[p.replace(/^([MH])\.[^.]+/,'$1').replace(/^I\.\d+/,'I')],id=p=>'i-'+p.replaceAll('.','-');
const lbl=(l,s)=>`<span>${l}${s?`<small>${s}</small>`:''}</span>`;
const num=(p,l,s='',ph='')=>{const[o,k]=ref(p),z=/^(q\.(h|ih|hn|rw|tx|ty)|c\.w)$|price$|\.pr\.|rate$|extra$|hrs$|^S\.(g[dcm]|pn)$|^W\.w$/.test(p)&&!o[k];return`<label class="f">${lbl(l,s)}<input type="text" inputmode="decimal" autocomplete="off" id="${id(p)}" data-p="${p}" value="${z?'':o[k]}" placeholder="${ph||(z?0:'')}"></label>`};
const txt=(p,l,s='',area=0,ph='')=>{const[o,k]=ref(p);return`<label class="f w">${lbl(l,s)}${area?`<textarea rows="3" id="${id(p)}" data-p="${p}" data-t placeholder="${ph}">${esc(o[k])}</textarea>`:`<input type="text" id="${id(p)}" data-p="${p}" data-t value="${esc(o[k])}" placeholder="${ph}">`}</label>`};
const pick=(p,l,list,s='')=>{const[o,k]=ref(p);return`<label class="f">${lbl(l,s)}<select id="${id(p)}" data-p="${p}">${list.map(([v,n])=>`<option value="${v}"${v==o[k]?' selected':''}>${esc(n)}</option>`).join('')}</select></label>`};
const chk=(p,l,s='')=>{const[o,k]=ref(p);return`<label class="f">${lbl(l,s)}<input type="checkbox" id="${id(p)}" data-p="${p}"${o[k]?' checked':''}></label>`};
const step=(a,l,v)=>`<div class="f"><span>${l}</span><span class="st"><button data-a="${a}-" aria-label="Menos: ${l}">−</button><b>${v}</b><button data-a="${a}+" aria-label="Más: ${l}">+</button></span></div>`;
const seg=(a,list,v)=>`<div class="seg">${list.map(([k,n])=>`<button data-a="${a}" data-v="${k}" aria-pressed="${k==v}">${n}</button>`).join('')}</div>`;
const btn=(a,t,v='',o='')=>`<button data-a="${a}" data-v="${v}" ${o}>${t}</button>`,off=c=>c?' disabled':'';
const say=()=>`<p class="mut" role="status">${full?'No queda espacio en este navegador: los últimos cambios no se están guardando. Descarga una copia y quita alguna textura o proyecto.':esc(note)}</p>`;
const canSave=()=>dl||!window.claude?.use,noSave='<p class="mut">En esta vista no se pueden descargar archivos.</p>';
const mats=()=>G.mats.map(m=>[m.id,m.name]);

// ---------- Categorías plegables ----------
// Cada una recuerda si está abierta y, cerrada, resume lo que contiene
const OKEY='taller-melamina-secciones';let OPEN={};try{OPEN=JSON.parse(localStorage.getItem(OKEY))||{}}catch{}
const plus=a=>a.filter(Boolean).join(', ');
const mil=v=>fmt(v,v%1?1:0),lights=(a,b,c)=>a===b&&b===c?`${mil(a)} mm`:`${mil(a)}, ${mil(b)} y ${mil(c)} mm`;
const SUM={
  luz:()=>lights(S.gd||G.hw.gap,S.gc||G.hw.gapc,S.gm||G.hw.gapm),
  med:()=>`${S.W} × ${S.pat&&S.tot?S.H+S.ph:S.H} × ${S.D} mm${S.q>1?`, ${S.q} iguales`:''}`,mel:()=>`${M(S.cb).name}${S.cf!==S.cb?` y ${M(S.cf).name}`:''}, ${S.t} mm`,for:()=>plus([S.ll&&'izquierdo',S.lr&&'derecho',S.lt&&'arriba'])||'Sin forro',
  cjs:()=>`Laterales por ${S.dl==='in'?'dentro':'fuera'}, base ${S.db==='in'?'interna':'externa'}`,
  tir:()=>{const q=cur()[1];return hasTr(q)?'A tu medida':'Automática'},
  bis:()=>`${HG(cur()[1].hg).name}, ${zone().hp?.length||0} por hoja`,pro:()=>J.name,
  mats:()=>`${G.mats.length} melaminas`,puer:()=>`${G.hw.door==='inset'?'Dentro del cuerpo':'Por fuera'}, luz ${lights(G.hw.gap,G.hw.gapc,G.hw.gapm)}`,hin:()=>HG('').name,caj:()=>`Riel de ${fmt(G.hw.rail,G.hw.rail%1?1:0)} mm`,rep:()=>`Holgura ${fmt(G.hw.shelf,G.hw.shelf%1?1:0)} mm, retiro ${G.hw.back} mm`,
  cut:()=>`Sierra ${fmt(G.cut.kerf,G.cut.kerf%1?1:0)} mm, refilado ${G.cut.trim} mm`,ret:()=>{const n=G.off.reduce((a,o)=>a+o.q,0);return n?`${n} guardado${n>1?'s':''}`:'Ninguno'},biz:()=>G.biz.name||'Sin completar',
  cli:()=>J.client.split('\n')[0]||'Sin cliente',mano:()=>`${fmt(J.items.reduce((a,s)=>a+s.hrs*s.q,0),1)} h, ganancia ${fmt(G.biz.margin,G.biz.margin%1?1:0)} %`,prec:()=>'Tableros y herrajes',
  seq:()=>MODES[seqOf(S)][0],par:()=>{const w=wall();return w.w?`${w.w} mm de ancho`:'Ancho sin indicar'},traer:()=>'De un proyecto guardado'
};
const sec=(id,t,html,def)=>`<details class="sec" id="s-${id}" data-sec="${id}"${OPEN[id]??def?' open':''}><summary><span>${t}</span>${SUM[id]?`<small data-sum="${id}">${esc(SUM[id]())}</small>`:''}</summary>${html}</details>`;
$('panel').addEventListener('toggle',e=>{const k=e.target.dataset?.sec;if(!k||OPEN[k]===e.target.open)return;OPEN[k]=e.target.open;try{localStorage.setItem(OKEY,JSON.stringify(OPEN))}catch{}},true);
// ---------- Diseño ----------
const warns=(L=[R])=>{const w=(r,t,c)=>r[t].map(x=>`<li class="${c}">${L.length>1?esc(J.items[L.indexOf(r)].name)+'. ':''}${x}</li>`).join('');const h=L.map(r=>w(r,'err','e')).join('')+(L.length>1?'':w(L[0],'warn',''));return h?`<ul class="warn">${h}</ul>`:''};
function shelves(q,g){
  if(!q.s)return'';
  return`<p class="mut">${q.k==='door'&&!opened?'Pulsa Abrir para ver las repisas y arrástralas':'Arrastra las repisas en el dibujo'}, o escribe su altura: el espacio libre desde ${q.k==='door'&&q.i?'la repisa que cubre los cajones':'la base'} hasta la repisa.</p>`+
  g.pos.map((p,i)=>`<div class="f"><label for="i-q-sp-${i}">Altura de la repisa ${i+1} (mm)${q.s>1&&(!i||i===q.s-1)?`<small>${i?'La de más arriba':'La de más abajo'}</small>`:''}</label><span class="st"><input type="text" inputmode="numeric" autocomplete="off" id="i-q-sp-${i}" data-p="q.sp.${i}" value="${Math.round(p)}"><button data-a="delS" data-v="${i}" aria-label="Quitar la repisa ${i+1}">✕</button></span></div>`).reverse().join('')+
  `<div class="row">${btn('even','Repartir por igual')}</div>`;
}
const boxInfo=()=>{const g=zone();return g.bw>0?`La caja mide ${g.bw} mm de ancho por fuera, y la trasera ${Math.max(0,g.bw-(S.dl==='in'?0:2*S.t))} mm.`:''},rails=()=>num('q.rw','Ancho del riel (mm)','Por lado. Vacío = el del taller',G.hw.rail)+`<p class="mut" id="binfo">${boxInfo()}</p>`;
const pinfo=()=>`Lleva ${R.hw.leg} pata${R.hw.leg>1?'s':''} y ${R.hw.ls} tornillo${R.hw.ls>1?'s':''} para fijarlas. Elige tornillos más cortos que el tablero de ${S.t} mm. El cuerpo mide ${R.ext.y1} mm de alto; con las patas, ${R.ext.y1+R.lg} mm.`;
const linfo=()=>{const E=R.ext;return`Con forro, el mueble mide ${E.x1-E.x0} × ${E.y1} mm. Las hojas tienen ${Math.round(R.ld)} mm de fondo. Atorníllalas desde dentro del cuerpo con tornillos de ${Math.floor((2*S.t-5)/5)*5} mm como máximo, para que no asomen.`};
const joinY=a=>a.length>1?a.slice(0,-1).join(', ')+' y '+a[a.length-1]:String(a[0]??'');
const lift=g=>!g.ns?'':g.q==='up'?` Lleva ${g.ns} ${g.ns>1?'pistones o elevadores':'pistón o elevador'}. Factor de potencia (alto × peso): ${g.lf}. Con pistones, entre ${Math.ceil(g.lf/180)*10} y ${Math.ceil(g.lf/90)*10} N en total, según dónde se fijen; elige con la tabla del fabricante.`:` Lleva ${g.ns} ${g.ns>1?'compases':'compás'} con freno para sostenerla abierta a 90°.`;
const hinfo=g=>g.hp?`Montaje: ${joinY(g.mt.map(m=>`${MOUNT[m][0]} (${MOUNT[m][1]})`))}. Cada hoja pesa unos ${Math.round(g.kg)} kg. ${g.ns?`Perforado desde el borde izquierdo: ${joinY(g.hp)} mm.`:`Alturas de perforado desde abajo: ${joinY(g.hp)} mm.`}${lift(g)}${HG(g.hg).push?' Se abre empujando, sin agarradera.':''}${HG(g.hg).zero&&!g.ns?(g.zn?' Aquí la puerta no despeja del todo el hueco, por la puerta o el cajón de al lado, o por ir dentro del cuerpo: los cajones interiores sí llevan suplemento en ese lado.':' Los cajones interiores no necesitan suplemento.'):''}`:'';
// ---------- Agarraderas ----------
const fronts=()=>R.boxes.filter(b=>b.mat==='f'&&!b.nopull&&b.mv.slice(1).startsWith(`${sel.c}-${sel.z}-`)),tinfo=()=>{const b=fronts()[0];return b?`Para perforar: ${handleAt(b,S.H)}.`:''};
const TR=['to','tp','ty','tq','tx'],hasTr=q=>TR.some(k=>q[k]),noTr=q=>Object.assign(q,{to:'',tp:'',ty:0,tq:'',tx:0}),likeTr=q=>S.cols.flatMap(c=>c.zones).filter(z=>z!==q&&z.k===q.k&&z.dir===q.dir);
function pHandle(q){
  const b=fronts()[0];if(!b)return'';const h=handle(b,S.H),dr=q.k==='drawer',side=!!b.door,many=likeTr(q).length;
  return sec('tir',dr?'Agarraderas de estos cajones':q.d===2?'Agarraderas de estas puertas':'Agarradera de esta puerta',`<p class="mut">${opened?'Pulsa Cerrar para verla y arrástrala':'Arrástrala en el dibujo'}, o elige su sitio aquí.</p>
  <div class="f w"><span>Altura</span>${seg('tp',[...(dr?[]:[['','Auto']]),['t','Arriba'],['m','Centro'],['b','Abajo']],q.ty?'-':q.tp||(dr?'m':''))}</div>
  ${num('q.ty','Altura exacta (mm)',`Del borde de abajo ${dr?'del frente':'de la puerta'} al centro de la agarradera`,Math.round(h.cy))}
  ${side?'':`<div class="f w"><span>De lado a lado</span>${seg('tq',[['l','Izquierda'],['c','Centro'],['r','Derecha']],q.tx?'-':q.tq||'c')}</div>`}
  ${num('q.tx',side?'Distancia al canto (mm)':'Desde la izquierda (mm)',side?'Del canto que se abre al centro de la agarradera':'Del borde izquierdo al centro de la agarradera',Math.round(h.cx))}
  <div class="f w"><span>Cómo va puesta</span>${seg('to',[['v','Vertical'],['h','Horizontal']],h.o)}</div><p class="mut" id="tinfo">${tinfo()}</p>
  <div class="row">${many?btn('trAll',dr?'Usar en todos los cajones':'Usar en todas las puertas'):''}${btn('trNo','Volver a la automática','',off(!hasTr(q)))}</div>`);
}
function pDesign(){
  const[c,q]=cur(),g=zone(),n=J.items.length;
  return`<div class="chips" role="group" aria-label="Muebles del proyecto">${J.items.map((s,i)=>btn('item',esc(s.name)+(s.q>1?` × ${s.q}`:''),i,`aria-pressed="${i===J.cur}"`)).join('')}${btn('adding','+ Mueble')}</div>
  ${adding?`<div class="box"><p>Elige con qué empezar. Se suma al proyecto.</p><div class="row">${Object.keys(PRESETS).map(x=>btn('addI',x,x)).join('')}</div></div>`:''}
  ${sec('med','Medidas del mueble',`${num('S.W','Ancho (mm)')}${(S.pat&&S.tot?num('S.tot','Alto total (mm)','Contando las patas'):num('S.H','Alto (mm)',S.pat?'Sin contar las patas':''))}${num('S.D','Profundidad (mm)',G.hw.door==='inset'?'Con las puertas, que van dentro del cuerpo':'Sin contar el espesor de las puertas')}<div class="f w"><span>Apoyo en el piso</span>${seg('sup',[['z','Zócalo'],['p','Patas'],['n','Sin nada']],S.pat?'p':S.z?'z':'n')}</div>${S.pat?`<div class="f w">${lbl('Al cambiar las patas, mantener el alto',S.tot?'El cuerpo se ajusta y sus cortes cambian':'El cuerpo no cambia, ni sus cortes; sube el alto total')}${seg('hm',[['m','Del mueble'],['t','Total, con patas']],S.tot?'t':'m')}</div>`+num('S.ph','Alto de las patas (mm)')+num('S.pn','Cuántas patas','Vacío = automático',R.hw.leg)+num('S.ps','Tornillos por pata')+`<p class="mut" id="pinfo">${pinfo()}</p>`:S.z?num('S.z','Alto del zócalo (mm)','Va incluido en el alto del mueble'):''}<div class="f w">${lbl('Techo','La altura total no cambia')}${seg('top',[['in','Entre los costados'],['over','Encima de los costados']],S.top)}</div><div class="f w">${lbl('Base',S.bot==='under'&&S.z?'Los costados se apoyan en ella y el zócalo pasa a ser un marco':'El piso del mueble. La altura total no cambia')}${seg('bot',[['in','Entre los costados'],['under','Debajo de los costados']],S.bot)}</div>${num('S.q','Cuántos muebles iguales')}
  <div class="row">${btn('dupI','Duplicar mueble')}${btn('delI','Quitar mueble','',off(n<2))}</div>`)}
  ${sec('mel','Melaminas y tableros',`${pick('S.cb','Cuerpo',mats())}${pick('S.cf','Puertas y frentes',mats())}${num('S.t','Espesor del tablero (mm)','Lo habitual es 15 o 18')}${num('S.b','Espesor del fondo (mm)')}${chk('S.fv','Veta vertical en frentes de cajón y puertas abatibles')}
  <div class="row">${btn('goM','Editar o añadir melaminas')}</div>`)}
  ${sec('for','Forro exterior',`<p class="mut">Una hoja de melamina por fuera del cuerpo, del piso hasta arriba, atornillada al costado o al techo.</p>
  ${chk('S.ll','Lado izquierdo')}${chk('S.lr','Lado derecho')}${chk('S.lt','Arriba')}
  ${S.ll||S.lr||S.lt?pick('S.cl','Melamina del forro',[['','La de las puertas'],...mats()])+(G.hw.door==='inset'?'':chk('S.lc','Tapar el canto de las puertas','El forro llega hasta la cara de las puertas'))+`<p class="mut" id="linfo">${linfo()}</p>`:''}`)}
  ${sec('luz','Luces entre frentes',`<p class="mut">Vacío = la del taller. Puertas y cajones cambian de tamaño para dejar esa separación.</p>${num('S.gd','Entre puertas (mm)','También en sus bordes de fuera',mil(G.hw.gap))}${num('S.gc','Entre cajones (mm)','También en sus bordes de fuera',mil(G.hw.gapc))}${G.hw.door==='inset'?'':num('S.gm','Entre cajón y puerta (mm)','Cuando uno va encima del otro',mil(G.hw.gapm))}`)}
  ${S.cols.some(c=>c.zones.some(q=>q.k==='drawer'||q.k==='door'&&q.i))?sec('cjs','Armado de los cajones',`<div class="f w">${lbl('Laterales de la caja',S.dl==='in'?'El frente y la trasera pasan de lado a lado':'El frente y la trasera van entre los dos')}${seg('dl',[['out','Por fuera'],['in','Por dentro']],S.dl)}</div><div class="f w">${lbl('Base de la caja',S.db==='in'?'Entre las cuatro piezas, a 10 mm del borde de abajo':'Clavada por debajo, de borde a borde')}${seg('db',[['out','Externa'],['in','Interna']],S.db)}</div>${S.db==='in'?num('S.dr','Ranura para la base (mm)',`Lo que entra en cada pieza, hasta ${Math.floor(S.t/2)}. 0 = sin ranura, sobre listones`):''}<p class="mut">El ancho y el fondo de la caja no cambian; los cortes de sus piezas, sí.</p>${J.items.length>1?`<div class="row">${btn('djAll','Usar en todos los muebles')}</div>`:''}`):''}
  <h2 id="esp">Columna ${sel.c+1}, espacio ${sel.z+1}</h2>
  <div class="add">${btn('addS','+ Repisa')}${btn('addP','+ Puerta')}${btn('addC','+ Cajón')}${btn('addD','+ División')}</div>
  <p class="mut">Se añade en el espacio marcado en amarillo. Toca otro espacio del dibujo para cambiarlo.</p><div id="warns">${warns()}</div>
  <div class="gap">${seg('k',[['open','Abierto'],['door','Puerta'],['drawer','Cajones']],q.k)}</div>
  ${q.k==='door'?`<h3>Puerta</h3><div class="f w"><span>Se abre</span>${seg('dir',[['side','De lado'],['up','Hacia arriba'],['down','Hacia abajo']],q.dir)}</div>`+(q.dir==='side'?`<div class="f"><span>Hojas</span>${seg('d',[[1,'Una'],[2,'Dos']],q.d)}</div>`:'')+(q.d===1&&q.dir==='side'?`<div class="f"><span>Lado de las bisagras</span>${seg('side',[['l','Izquierda'],['r','Derecha']],q.side)}</div>`:'')
    +sec('bis','Bisagras de esta puerta',pick('q.hg','Bisagra',[['',`La del taller (${HG('').name})`],...G.hinges.map(h=>[h.id,h.name])])+num('q.hn','Bisagras por hoja','Vacío = automático',g.hn)+`<p class="mut" id="hinfo">${hinfo(g)}</p>`):''}
  ${q.k==='door'?pHandle(q):''}
  ${q.k==='drawer'?'<h3>Cajones</h3>'+step('n','Cajones',q.n)+rails()+pHandle(q):q.k==='door'&&q.dir==='side'?'<h3>Cajones interiores</h3>'+step('i','Cajones detrás de la puerta',q.i)+(q.i?num('q.ih','Alto total de esos cajones (mm)','Vacío = automático',g.ih)+rails():''):''}
  ${q.k!=='drawer'?'<h3>Repisas y barra</h3>'+step('s','Repisas interiores',q.s)+shelves(q,g)+chk('q.rod','Barra para colgar'):''}
  <h3>Tamaño y orden de este espacio</h3>
  ${num('q.h','Alto del espacio (mm)','Vacío = automático',g.h)}${num('c.w','Ancho de la columna (mm)','Vacío = automático',R.cols[sel.c].w)}
  <div class="row">${btn('split','Dividir en dos')}${btn('up','Subir','',off(!sel.z))}${btn('down','Bajar','',off(sel.z===c.zones.length-1))}${btn('delZ','Quitar espacio','',off(c.zones.length<2))}${btn('dupC','Duplicar columna')}${btn('delC','Quitar columna','',off(S.cols.length<2))}</div>
  ${sec('pro','Proyecto',`${txt('J.name','Nombre del proyecto')}
  <div class="row">${btn('toHome','Ver todos mis proyectos')}${canSave()?btn('exp','Descargar'):''}${btn('imp','Abrir archivo')}</div>
  <p class="mut">Se guarda solo, en este dispositivo. Para tener una copia aparte, descárgalo.</p>`)}${say()}`;
}
// ---------- Cortes ----------
const edges=p=>{const a=[p.el&&`${p.el} largo${p.el>1?'s':''}`,p.ea&&`${p.ea} ancho${p.ea>1?'s':''}`].filter(Boolean);return p.el===2&&p.ea===2?'canto en los 4 lados':a.length?'canto en '+a.join(' y '):'sin canto'};
function pCuts(){
  const{Q,P}=plan(),many=J.items.length>1,np=Q.parts.reduce((a,p)=>a+p.q,0);
  return`<h2>Lista de cortes: ${np} piezas</h2>${warns(Q.items.length>1?Q.items:[R])}<p class="mut">Medidas en mm. El largo sigue la veta. ${G.cut.canto?`Ya descuentan el canto de ${mm(G.cut.canto)} mm.`:'No descuentan el canto.'}</p>
  <div class="row">${btn('copy','Copiar lista')}${canSave()?btn('csv','Descargar CSV'):''}</div>
  ${canSave()?`<h2>Etiquetas</h2><p class="mut">Una por pieza, con su número, medidas y lados con canto.</p>${seg('lab',[['a4','Hoja A4, 24 de 70 × 37'],['roll','Rollo de 80 × 50']],lab)}<div class="row">${btn('labels',`Ver ${np} etiquetas (PDF)`,'','class="big"')}</div>`:noSave}${say()}
  ${P.map(g=>`<h2>${esc(nameOf(g))}</h2><table><thead><tr><th>N.º</th><th>Pieza</th><th class="n">Cant.</th><th class="n">Largo × ancho</th></tr></thead><tbody>${Q.parts.filter(p=>p.mat===g.mat&&p.th===g.th).map(p=>`<tr><td>${p.id}</td><td>${p.name}<small>${many||J.mon.pl.length>1?esc(named(p.it))+', ':''}${edges(p)}</small></td><td class="n">${p.q}</td><td class="n"><b>${mm(p.cL)} × ${mm(p.cA)}</b></td></tr>`).join('')}</tbody></table>`).join('')}${drillHTML(Q)}`;
}
// Hojas iguales de cada mueble, con las alturas de sus bisagras
const sideOf=o=>o.dir==='up'?'se abre hacia arriba, bisagras en el borde superior':o.dir==='down'?'se abre hacia abajo, bisagras en el borde inferior':`bisagras a la ${o.left?'izquierda':'derecha'}`,fromOf=o=>o.dir==='side'?'':' desde la izquierda';
function drillRows(Q){
  const L=[];Q.items.forEach((R,it)=>R.doors.forEach(o=>{const k=[it,o.dir,o.L,o.A,o.hg,o.mt,o.left,o.pos].join('|'),r=L.find(x=>x.k===k);r?r.n+=J.items[it].q:L.push({...o,k,it,n:J.items[it].q,id:Q.parts.find(p=>p.it===it&&p.name===o.pn[0]&&p.L===o.pn[1]&&p.A===o.pn[2])?.id})}));return L;
}
const drillHTML=Q=>{const L=drillRows(Q);return L.length?`<h2>Perforado de puertas</h2><p class="mut">Del borde inferior de la hoja al centro de la cazoleta. En las que abren hacia arriba o abajo, desde el borde izquierdo, vista de frente. La distancia al borde de las bisagras depende del modelo: usa la de la ficha.</p><table><thead><tr><th>N.º</th><th>Hoja</th><th class="n">Cant.</th></tr></thead><tbody>${L.map(o=>`<tr><td>${o.id}</td><td>${o.L} × ${o.A}, ${sideOf(o)}<small>${J.items.length>1?esc(named(o.it))+'. ':''}${esc(HG(o.hg).name)}, ${MOUNT[o.mt][0]}, Ø${HG(o.hg).cup}</small><b>A ${joinY(o.pos)} mm${fromOf(o)}</b></td><td class="n">${o.n}</td></tr>`).join('')}</tbody></table>`:''};
// ---------- Tableros ----------
function sheetsHTML(P){let nr=0;return P.map(g=>{
  const c=g.mat==='fondo'?FONDO:M(g.mat).color,ink=dark(c)?'#fff':'#141a33',nn=g.sheets.filter(s=>!s.off).length,no=g.sheets.length-nn;let i=0;
  return`<h2>${esc(nameOf(g))}: ${nn} tablero${nn===1?'':'s'}${no?` y ${no} retazo${no>1?'s':''}`:''}</h2>${g.bad.length?`<p style="color:var(--bad)">No caben en el tablero: pieza ${g.bad.join(', ')}. Usa un tablero más grande${g.mat!=='fondo'&&M(g.mat).veta?' o quita la veta de esta melamina en Taller':''}.</p>`:''}`+g.sheets.map(s=>`<p class="mut">${s.off?'Retazo':`Tablero ${++i}`} de ${mm(s.L)} × ${mm(s.A)}: ${fmt(s.put.reduce((a,p)=>a+p.l*p.a,0)/s.L/s.A*100)} % usado${s.rest.length?`. Sobran ${s.rest.map(r=>`${r.l} × ${r.a}`).join(', ')}`:''}</p><svg class="sh" viewBox="0 0 ${s.L} ${s.A}" role="img" aria-label="Plano de corte">${s.put.map(p=>{const f=Math.min(100,p.a*.8,p.l*.4),big=p.l>520&&p.a>190;return`<rect x="${p.x}" y="${p.y}" width="${p.l}" height="${p.a}" fill="${c}" stroke="#141a33" stroke-width="5"/><text x="${p.x+p.l/2}" y="${p.y+p.a/2+(big?-8:f*.35)}" font-size="${big?100:f}" font-weight="700" text-anchor="middle" fill="${ink}">${p.id}</text>${big?`<text x="${p.x+p.l/2}" y="${p.y+p.a/2+78}" font-size="74" text-anchor="middle" fill="${ink}">${mm(p.l)} × ${mm(p.a)}</text>`:''}`}).join('')}${s.rest.map(r=>`<rect x="${r.x+6}" y="${r.y+6}" width="${r.l-12}" height="${r.a-12}" fill="none" stroke="#3558cc" stroke-width="8" stroke-dasharray="40 24"/>`).join('')}</svg>`).join('')}).join('')}
function pSheets(){
  const{Q,P}=plan(),nr=P.reduce((a,g)=>a+g.sheets.reduce((b,s)=>b+s.rest.length,0),0),uo=P.reduce((a,g)=>a+g.sheets.filter(s=>s.off).length,0);
  return`<h2>Plano de corte del proyecto</h2><p class="mut">Reúne las piezas de todos los muebles. Cada número es el de la lista de cortes. Lo punteado son retazos que se pueden guardar. Es una propuesta: confírmala con quien corte.</p>
  ${J.frozen?`<div class="warn" style="padding-left:14px">Proyecto cortado el ${esc(J.frozen.date)}. El plano quedó fijo.${J.frozen.sig!==Q.sig?' <span class="e">El diseño cambió después de cortar.</span>':''}<div class="row">${btn('thaw','Volver a calcular')}</div><span class="mut">Los retazos guardados no se deshacen; revísalos en Taller.</span></div>`:
  `<div class="row">${btn('cutdone',`Ya corté: ${nr?`guardar ${nr} retazo${nr>1?'s':''}`:'cerrar el plano'}${uo?` y descontar ${uo}`:''}`)}${canSave()?btn('pdfcut','Ver plano (PDF)'):''}</div>`}${J.frozen&&canSave()?`<div class="row">${btn('pdfcut','Ver plano (PDF)')}</div>`:''}${say()}<div id="out">${sheetsHTML(P)}</div>`;
}
// ---------- Precio ----------
function costOut(){
  const{Q,P,C}=plan(),b=G.biz,t=C.tot,miss=C.boards.some(x=>x.n&&!x.price)||(t.edge&&!G.pr.c)||Object.keys(t.ht).some(k=>!HG(k.split('|')[0]).price)||(t.push&&!G.pr.e)||(t.lift&&!G.pr.l)||(t.stay&&!G.pr.b)||(C.nslide&&!G.pr.s)||(t.pull&&!G.pr.j)||(t.ls&&!G.pr.p);
  return`<p class="tot">${money(C.total)}</p><p class="mut">${b.tax?`Precio al cliente con ${esc(b.taxn)} de ${fmt(b.tax,b.tax%1?1:0)} %.`:'Precio al cliente, sin impuestos.'}</p>${miss?'<ul class="warn"><li class="e">Faltan precios de materiales, así que el total está incompleto.</li></ul>':''}
  <div class="sum"><span>Tableros</span><span class="n">${money(C.mat)}</span><span>Herrajes y canto</span><span class="n">${money(C.hw)}</span><span>Mano de obra</span><span class="n">${money(C.lab)}</span><b>Costo</b><b class="n">${money(C.cost)}</b><span>Ganancia, ${fmt(b.margin,b.margin%1?1:0)} % sobre el costo</span><span class="n">${money(C.profit)}</span>${J.extra?`<span>Transporte e instalación</span><span class="n">${money(J.extra)}</span>`:''}${b.tax?`<span>${esc(b.taxn)}</span><span class="n">${money(C.tax)}</span>`:''}</div>
  <p class="mut">Para comprar: ${[...C.boards.map(x=>x.n&&`${x.n} tablero${x.n>1?'s':''} de ${esc(nameOf(x))}`),t.edge&&`${Math.ceil(t.edge)} m de canto (con 10 % extra)`,...Object.entries(t.ht).map(([k,n])=>{const[h,m]=k.split('|');return`${n} bisagras ${esc(HG(h).name)}, ${MOUNT[m][0]}s`}),t.push&&`${t.push} pulsador${t.push>1?'es':''} de apertura`,t.lift&&`${t.lift} ${t.lift>1?'pistones o elevadores':'pistón o elevador'}`,t.stay&&`${t.stay} ${t.stay>1?'compases':'compás'} con freno`,...Object.entries(t.slide).map(([l,n])=>`${n} par${n>1?'es':''} de correderas de ${l} mm`),t.pull&&`${t.pull} agarradera${t.pull>1?'s':''}`,t.rod&&`${t.rod} barra${t.rod>1?'s':''} con soportes`,...Object.entries(t.leg).map(([l,n])=>`${n} pata${n>1?'s':''} de ${l} mm`),t.ls&&`${t.ls} tornillos para las patas`,t.pin&&`${t.pin} soportes de repisa`,`unos ${t.screw} tornillos`].filter(Boolean).join(', ')}.</p>`;
}
function pCost(){
  const{C}=plan(),t=C.tot,seen=new Set();
  return`<h2>Presupuesto</h2><div id="out">${costOut()}</div>
  ${canSave()?`<div class="row">${btn('quote','Ver presupuesto (PDF)','','class="big"')}</div>`:noSave}${say()}<p class="mut">El PDF muestra al cliente el precio de cada mueble. No incluye tus costos ni tu ganancia.</p>
  ${sec('cli','Cliente y número',`${txt('J.client','Cliente','Nombre y contacto')}${txt('J.num','Número de presupuesto')}`)}
  ${sec('mano','Mano de obra y ganancia',`${J.items.map((s,i)=>num(`I.${i}.hrs`,`Horas para ${esc(s.name)}`,s.q>1?`Por cada uno; son ${s.q}`:'')).join('')}
  ${num('G.biz.rate','Precio por hora')}${num('G.biz.margin','Ganancia sobre el costo (%)')}${num('J.extra','Transporte e instalación','Se suma sin ganancia')}`,1)}
  ${sec('prec','Precios de materiales',`${C.boards.filter(b=>!seen.has(b.mat)&&seen.add(b.mat)).map(b=>num(b.mat==='fondo'?'G.fondo.price':`M.${M(b.mat).id}.price`,`Tablero de ${b.mat==='fondo'?'fondo':esc(M(b.mat).name)}`,'Por tablero entero')).join('')}
  ${num('G.pr.c','Canto','Por metro')}${[...new Set(Object.keys(t.ht).map(k=>HG(k.split('|')[0]).id))].map(h=>num(`H.${h}.price`,`Bisagra ${esc(HG(h).name)}`,'Por unidad')).join('')}${t.push?num('G.pr.e','Pulsador de apertura','Por unidad'):''}${t.lift?num('G.pr.l','Pistón o elevador','Por unidad'):''}${t.stay?num('G.pr.b','Compás con freno','Por unidad'):''}${num('G.pr.s','Correderas','Por par')}${num('G.pr.j','Agarradera','Por unidad')}${t.rod?num('G.pr.r','Barra con soportes','Por unidad'):''}${t.ls?num('G.pr.p','Pata','Por unidad, con sus tornillos'):''}${num('G.pr.x','Tornillería y varios','Por mueble')}`,1)}
  <div class="row">${btn('goB','Logo, impuesto y condiciones')}</div>`;
}
// ---------- Montaje: todos los muebles en su sitio, pared por pared ----------
// J.mon.pl: un registro por mueble físico. id+n = mueble y unidad; c = número fijo (M1, M2…); x = desde la izquierda, y = desde el piso
let RS=[],mw=0,mk='',md=null;
const wall=()=>J.mon.walls[mw=clamp(mw,[0,J.mon.walls.length-1])],pkey=p=>p.id+'|'+p.n,code=p=>'M'+p.c,curU=()=>J.mon?.pl.find(p=>pkey(p)===mk);
const unit=p=>{const i=J.items.findIndex(s=>s.id===p.id),r=RS[i],E=r.ext;return{p,i,s:J.items[i],r,E,w:E.x1-E.x0,h:E.y1+r.lg,d:E.d}},onWall=(w=mw)=>J.mon.pl.filter(p=>p.w===w).map(unit);
const weight=u=>Math.round(u.r.parts.reduce((a,p)=>a+p.q*p.L*p.A*(p.mat==='fondo'?u.s.b:u.s.t),0)*6.8e-7);
function syncMon(){
  const m=J.mon??={walls:[{name:'Pared 1',w:0}],pl:[]},ids=new Set(),have=new Set();
  for(const s of J.items){if(!s.id||ids.has(s.id))s.id=uid();ids.add(s.id)}
  RS=J.items.map(s=>s===S?R:calc(s,G.hw,G.hinges));
  m.pl=m.pl.filter(p=>{const s=J.items.find(s=>s.id===p.id),k=pkey(p);if(!s||p.n>s.q||have.has(k))return false;have.add(k);if(!m.walls[p.w])p.w=0;return true});
  for(const s of J.items)for(let n=1;n<=s.q;n++)if(!have.has(s.id+'|'+n))m.pl.push({id:s.id,n,c:Math.max(0,...m.pl.map(p=>p.c))+1,w:0,x:Math.max(0,...onWall(0).map(u=>u.p.x+u.w)),y:0,ok:false});
  // Mientras nadie haya colocado ni impreso nada, siguen en fila y numerados en el orden del proyecto
  if(!m.fix){m.pl.sort((a,b)=>J.items.findIndex(s=>s.id===a.id)-J.items.findIndex(s=>s.id===b.id)||a.n-b.n);let x=0;m.pl.forEach((p,i)=>{p.c=i+1;p.x=x;x+=unit(p).w})}
  if(!curU())mk=m.pl[0]?pkey(m.pl[0]):'';
}
const codes=i=>J.mon.pl.filter(p=>p.id===J.items[i].id).sort((a,b)=>a.n-b.n).map(code),named=i=>J.items[i].name+(J.mon.pl.length>1?` (${codes(i).join(', ')})`:'');
const setExt=(w=mw)=>{const U=onWall(w),W=J.mon.walls[w].w;return{x0:0,x1:Math.max(W,...U.map(u=>u.p.x+u.w))||1000,y1:Math.max(0,...U.map(u=>u.p.y+u.h))||1000,d:Math.max(0,...U.map(u=>u.d))||600}};
const clash=(a,b)=>a.p.x<b.p.x+b.w-1&&b.p.x<a.p.x+a.w-1&&a.p.y<b.p.y+b.h-1&&b.p.y<a.p.y+a.h-1;
function monWarns(){
  const U=onWall(),L=[],W=wall().w;U.forEach((a,i)=>U.slice(i+1).forEach(b=>{if(clash(a,b))L.push(`${code(a.p)} y ${code(b.p)} se enciman.`)}));
  if(W)for(const u of U)if(u.p.x+u.w>W+.5)L.push(`${code(u.p)} se sale ${Math.round(u.p.x+u.w-W)} mm de la pared.`);
  const top=U.some(u=>u.p.y>0&&!U.some(o=>o!==u&&Math.abs(o.p.y+o.h-u.p.y)<2&&o.p.x<u.p.x+u.w&&u.p.x<o.p.x+o.w));
  return(L.length?`<ul class="warn">${L.map(x=>`<li class="e">${x}</li>`).join('')}</ul>`:'')+(top?'<ul class="warn"><li>Los muebles colgados van fijados a la pared con anclajes para su tipo de muro y para el peso del mueble cargado, no solo vacío.</li></ul>':'');
}
// Muebles del piso de izquierda a derecha y, debajo, sus anchos y los huecos entre ellos
const floorRow=(U,x1)=>{const L=[];let x=0;for(const u of U.filter(u=>u.p.y<1).sort((a,b)=>a.p.x-b.p.x)){if(u.p.x-x>.5)L.push([x,u.p.x,1]);L.push([u.p.x,u.p.x+u.w,0]);x=Math.max(x,u.p.x+u.w)}if(x1-x>.5)L.push([x,x1,1]);return L};
function drawMon(){
  const sv=$('front'),w=sv.clientWidth,h=sv.clientHeight,E=setExt(),W=wall().w,U=onWall(),k=Math.min((w-72)/E.x1,(h-96)/E.y1),ox=(w-E.x1*k)/2+10,fl=h-62,X=x=>ox+x*k,Y=y=>fl-y*k;K=k;
  for(const p of $('defs').children)p.setAttribute('patternTransform',`translate(${X(0)} ${Y(0)}) scale(${k})${p.dataset.g==='x'?' rotate(90)':''}`);
  const r=(x,y,ww,hh,f,o='')=>`<rect x="${X(x).toFixed(1)}" y="${Y(y+hh).toFixed(1)}" width="${Math.max(0,ww*k).toFixed(1)}" height="${Math.max(0,hh*k).toFixed(1)}" fill="${f}" ${o}/>`,fill=(m,g)=>m.tex?`url(#t-${m.id}-${g})`:m.color,st='stroke="#0000004d" stroke-width="1"';
  let o=`<rect x="0" y="${fl-1}" width="${w}" height="80" fill="var(--floor)"/>`;if(W)o+=r(0,0,W,E.y1,'#ffffff14','stroke="#ffffff80" stroke-dasharray="6 5"');
  U.sort((a,b)=>(pkey(a.p)===mk)-(pkey(b.p)===mk));
  for(const u of U){
    const dx=u.p.x-u.E.x0,dy=u.p.y+u.r.lg,mb=M(u.s.cb),mf=M(u.s.cf),ml=M(u.s.cl||u.s.cf);for(const b of u.r.legs)o+=r(b.x+dx,b.y+dy,b.w,b.h,LEGC);o+=r(dx,dy,u.s.W,u.s.H,fill(mb,'y'))+r(dx,dy,u.s.W,u.s.H,'#000','opacity=".38"');
    for(const b of u.r.boxes.filter(b=>b.mat==='b'&&b.slide===undefined).sort((a,b)=>a.z+a.d-b.z-b.d))o+=r(b.x+dx,b.y+dy,b.w,b.h,fill(mb,b.g),st);
    for(const b of u.r.boxes)if(b.mat==='l')o+=r(b.x+dx,b.y+dy,b.w,b.h,fill(ml,b.g),st);
    for(const b of u.r.boxes)if(b.mat==='f'){o+=r(b.x+dx,b.y+dy,b.w,b.h,fill(mf,b.g),st);if(!b.nopull){const t=handle(b,u.s.H);o+=r(t.x+dx,t.y+dy,t.w,t.h,dark(mf.color)?'#e9e9ec':'#22252e')}}
  }
  for(const u of U){const on=pkey(u.p)===mk,bad=U.some(v=>v!==u&&clash(u,v))||(W&&u.p.x+u.w>W+.5),cx=X(u.p.x+u.w/2),cy=Y(u.p.y+u.h/2),t=code(u.p),tw=t.length*11+14;
    o+=`<g pointer-events="none"><rect x="${cx-tw/2}" y="${cy-15}" width="${tw}" height="30" rx="6" fill="${on?'#ffd23f':'#fff'}" stroke="#141a33"/><text style="fill:#141a33;font-size:18px;font-weight:700" x="${cx}" y="${cy+6}">${t}</text></g>`+r(u.p.x,u.p.y,u.w,u.h,'transparent',`class="u" data-u="${pkey(u.p)}" ${bad?'stroke="#ff6b5e" stroke-width="4"':on?'stroke="#ffd23f" stroke-width="4"':''}`)}
  const yb=fl+13,ln=(a,b,c,d,s='#fff')=>`<path d="M${a} ${b}L${c} ${d}" stroke="${s}" stroke-width="1.5"/>`;
  for(const[a,b,g]of floorRow(U,E.x1)){o+=ln(X(a),yb,X(b),yb,g?'#ffffff70':'#fff')+ln(X(a),yb-5,X(a),yb+5)+ln(X(b),yb-5,X(b),yb+5);const t=String(Math.round(b-a));if((b-a)*k>t.length*7.5+4)o+=`<text x="${X((a+b)/2)}" y="${yb+17}" ${g?'opacity=".75"':''}>${t}</text>`}
  o+=`<text x="${X(E.x1/2)}" y="${yb+38}">${esc(wall().name)}: ${Math.round(E.x1)} mm de ancho, ${Math.round(E.y1)} de alto</text>`;sv.innerHTML=o;
}
$('front').addEventListener('pointerdown',e=>{const u=e.target.dataset.u;if(u===undefined||md)return;e.preventDefault();mk=u;const p=curU();md={id:e.pointerId,x:e.clientX,y:e.clientY,px:p.x,py:p.y};$('front').setPointerCapture(e.pointerId);drawMon()});
$('front').addEventListener('pointermove',e=>{
  if(!md||e.pointerId!==md.id)return;const mx=e.clientX-md.x,my=md.y-e.clientY;if(!md.on&&Math.hypot(mx,my)<5)return;md.on=true;
  const u=unit(curU()),O=onWall().filter(v=>pkey(v.p)!==mk),W=wall().w,E=14/K,near=(v,L)=>{let b=null;for(const c of L)if(Math.abs(c-v)<=E&&(b===null||Math.abs(c-v)<Math.abs(b-v)))b=c;return b??Math.round(v/5)*5};
  // Se pega a los bordes de los vecinos, a la pared, al piso y a su altura de partida
  J.mon.fix=true;u.p.x=clamp(near(md.px+mx/K,[0,...(W?[W-u.w]:[]),...O.flatMap(v=>[v.p.x+v.w,v.p.x-u.w,v.p.x,v.p.x+v.w-u.w])]),[0,20000]);
  u.p.y=clamp(near(md.py+my/K,[0,md.py,...O.flatMap(v=>[v.p.y,v.p.y+v.h,v.p.y+v.h-u.h,v.p.y-u.h])]),[0,4000]);drawMon();monLive()});
for(const n of['pointerup','pointercancel'])$('front').addEventListener(n,e=>{if(!md||e.pointerId!==md.id)return;const m=md.on;md=null;drawMon();panel();if(m)commit()});
function monLive(){const p=curU();if(!p)return;for(const k of['x','y']){const e=$('i-U-'+k);if(e&&e!==document.activeElement)e.value=Math.round(p[k])}if($('mwarn'))$('mwarn').innerHTML=monWarns();if($('mlist'))$('mlist').innerHTML=monList()}
const byPlace=L=>L.sort((a,b)=>(a.p.y>=1)-(b.p.y>=1)||a.p.x-b.p.x);
const monList=()=>J.mon.walls.map((w,i)=>{const U=byPlace(onWall(i));return U.length?`<h3>${esc(w.name)}</h3>${U.map(u=>`<div class="f"><button class="mat" style="grid-template-columns:52px minmax(0,1fr)" data-a="mpick" data-v="${pkey(u.p)}"><b class="tag"${pkey(u.p)===mk?' style="background:var(--tape);color:#141a33"':''}>${code(u.p)}</b><span>${esc(u.s.name)}<br><span class="mut" style="font-weight:400">${Math.round(u.p.x)} mm desde la izquierda, ${u.p.y<1?'en el piso':`a ${Math.round(u.p.y)} mm del piso`}. ${u.w} × ${u.h} mm, unos ${weight(u)} kg</span></span></button><label class="done"><input type="checkbox" data-ok="${pkey(u.p)}"${u.p.ok?' checked':''}><small>Colocado</small></label></div>`).join('')}`:''}).join('');
function pMon(){
  const u=curU()&&unit(curU()),W=J.mon.walls,others=Object.keys(saved).filter(n=>saved[n].key!==J.key);
  return`<div class="chips" role="group" aria-label="Paredes">${W.map((w,i)=>btn('mwall',esc(w.name),i,`aria-pressed="${i===mw}"`)).join('')}${btn('addW','+ Pared','',off(W.length>5))}</div>
  <p class="mut">Arrastra cada mueble a su sitio en el dibujo. Se pega solo a los de al lado. Usa una pared por cada lado de la habitación.</p><div id="mwarn">${monWarns()}</div>${say()}
  ${u&&u.p.w===mw?`<h2>${code(u.p)}, ${esc(u.s.name)}</h2>${num('U.x','Desde la izquierda (mm)')}${num('U.y','Desde el piso (mm)','0 = apoyado en el piso')}
  ${W.length>1?`<div class="f w"><span>Pared</span>${seg('mto',W.map((w,i)=>[i,esc(w.name)]),u.p.w)}</div>`:''}
  <div class="row">${btn('mfloor','Al piso','',off(!u.p.y))}${btn('mhang','Colgar a 1400 mm','',off(u.p.y===1400))}${btn('medit','Editar este mueble')}</div>`:'<p>Toca un mueble del dibujo o de la lista.</p>'}
  <div class="row">${btn('mtidy','Juntar sin huecos')}${btn('mnum','Numerar de izquierda a derecha')}</div>
  <h2>Dónde va cada mueble</h2><div id="mlist">${monList()}</div>
  <h2>Para los instaladores</h2>${canSave()?`<p class="mut">La guía trae el dibujo de cada pared con la posición de cada mueble. Los rótulos se pegan en los muebles. Si cambias la numeración, vuelve a imprimir todo.</p><div class="row">${btn('mguide','Ver guía de montaje (PDF)','','class="big"')}${btn('mtags','Ver rótulos para los muebles (PDF)')}</div>`:noSave}
  ${sec('par','Pared elegida',`${txt('W.name','Nombre')}${num('W.w','Ancho disponible (mm)','0 = no comprobar')}<div class="row">${btn('delW','Quitar pared','',off(W.length<2))}</div>`)}
  ${sec('traer','Traer muebles ya hechos',others.length?`<p class="mut">Se copian a este proyecto. El original no cambia.</p>${others.map(n=>`<h3>${esc(n)}</h3><div class="row">${saved[n].items.map((s,i)=>btn('bring',esc(s.name)+(s.q>1?` × ${s.q}`:''),Object.keys(saved).indexOf(n)+'.'+i)).join('')}${saved[n].items.length>1?btn('bring','Traer todos',Object.keys(saved).indexOf(n)+'.*'):''}</div>`).join('')}`:'<p>Cuando tengas otros proyectos, sus muebles aparecerán aquí.</p>')}`;
}
function setTab(t){
  stopPlay();const key=()=>isSet()?'m':isArm()?'a':'d',was=key();tab=t;note='';if(key()!==was){cam.r=1;cam.t=[0,0,0];if(was==='a'){cam.a=.6;stp=-1;sed=false;pk=null}shown=null;if(isArm()&&!is3)go3();syncView();draw();if(is3)build3()}$('panel').scrollTop=0;panel();
}
const HINT=()=>isSet()?'Toca un mueble para elegirlo. Arrastra para girar.':inst()?'Toca una pieza para ver su número y medidas. Acerca para ver más números.':des()?'Medidas en mm. Toca una pieza para ver las suyas.':'Toca una puerta o un cajón para abrirlo. Con dos dedos acercas y mueves.';
// ---------- Armado: 3D con el número de cada pieza y pasos ----------
let ms='u',vm='c',stp=-1,PID=[],shown=null,P3=null; // ms: armar (a) o ubicar (u); vm: 3D para cliente (c), diseñador (d) o instalador (i)
const isSet=()=>tab==='m'&&ms==='u',isArm=()=>tab==='m'&&ms==='a',inst=()=>isArm()||vm==='i',des=()=>!isArm()&&vm==='d';
const pids=i=>PID[i]??=(()=>{const m=new Map();for(const p of project(J,G).parts)if(p.it===i)m.set(p.k,p);return m})();
const stepsOf=i=>seqSteps(recP&&stp>=0&&i===J.cur?{...J.items[i],seq:undefined}:J.items[i],RS[i]),OFF={L:[-1,0,0],R:[1,0,0],T:[0,1,0],F:[0,0,-1.6],X:[0,0,0],S:[0,0,2],V:[0,0,1.6],D:[0,0,1],O:[0,0,1.8],Q:[0,0,1.8],W:[0,0,1.8],B:[0,0,1.4]};
const mix=(a,b,k)=>'#'+[1,3,5].map(i=>Math.round(parseInt(a.slice(i,i+2),16)*(1-k)+parseInt(b.slice(i,i+2),16)*k).toString(16).padStart(2,'0')).join('');
// Piezas dibujadas de un mueble. o: put = posición, u = clave en el conjunto, step/steps = paso de armado, inst = con números, ids = piezas
function pieces(s,r,o){
  const look=m=>{const i=IMG.get(m.id)?.img;return{color:m.color,img:i?.complete&&i.naturalWidth?i:null,tw:m.tw,th:m.th}},lk={b:look(M(s.cb)),f:look(M(s.cf)),l:look(M(s.cl||s.cf)),k:{color:FONDO},m:{color:'#dfe3ea'}},kc=dark(M(s.cf).color)?'#d9dade':'#22252e',L=[];
  const now=o.steps?new Set(o.steps[o.step].un):null,old=o.steps?new Set(o.steps.slice(1,Math.max(1,o.step)).flatMap(x=>x.un)):null,D=Math.max(110,Math.min(260,Math.max(s.W,s.H)*.11)),bx=o.steps?.[o.step].box,bv=bx&&boxView(r,o.steps[o.step]);
  if(bx){
    for(const b of r.boxes)if(b.un===bx.id&&b.dp){const e=o.fly?o.fly(b.dp):1;if(e===null)continue;const v=bv.v[b.dp];L.push({...b,...lk[b.mat],x:b.x+v[0]*e,y:b.y+bv.dy+v[1]*e,z:b.z+v[2]*e,piv:null,mv:undefined,pc:b.k?o.ids.get(b.k):null})}
    return L;
  }
  for(const b of r.boxes){
    if(!o.inst&&b.hinge&&!o.hinges||o.noF&&(b.mat==='f'||b.hinge))continue;let p=o.put(b),lay=lk[b.mat],lab=o.inst;
    if(o.steps){const cur=now.has(b.un);if(!cur&&!old.has(b.un))continue;lab=cur;if(!cur)lay={color:mix(lay.color,'#d5d9e4',.8)};
      else if(o.step){const e=o.fly?o.fly(b.un):1;if(e===null)continue;const F=o.fly?1.7*e:1;let v=OFF[b.sp[0]]||[0,0,0];if(b.sp==='X')v=b.h<=s.t+1?[0,1,0]:b.x<0?[-1,0,0]:[1,0,0];p={...p,x:p.x+v[0]*D*F,y:p.y+v[1]*D*F,z:p.z+(v[2]*D+(b.sp==='D'?(b.slide||0)*.7:0))*F}}}
    if(o.gone?.has(b.un)){lay={color:mix(lay.color,'#d5d9e4',.8)};lab=false}
    if(o.pk===b.un&&o.pk)lay={color:'#ffd23f'};
    const mv=o.u?undefined:b.mv;L.push({...b,...lay,...p,mv,u:o.u,pc:lab&&b.k?o.ids.get(b.k):null});
    if(b.mat==='f'&&!b.nopull&&!o.steps){const h=handle(b,s.H);L.push({x:p.x+h.x-b.x,y:p.y+h.y-b.y,z:p.z+b.d,w:h.w,h:h.h,d:22,color:kc,g:'y',piv:p.piv,mv,u:o.u})}
  }
  if(!o.steps)for(const b of r.legs)L.push({...b,...o.put(b),color:LEGC,mv:undefined,u:o.u,pc:null});
  return L;
}
// Números que se ven sin taparse: primero uno de cada pieza distinta, luego las repetidas
function marks3(t,L,view,W,H,size,busy=[]){
  const eye=t.project,out=[],used=[...busy],cand=L.filter(s=>s.pc),seen=new Set(),order=[...cand.filter(s=>!seen.has(s.pc.id)&&seen.add(s.pc.id))];for(const s of cand)if(!order.includes(s))order.push(s);
  for(const s of order){const w=String(s.pc.id).length*size*.6+size*.7,h=size*1.35;let ok=false;
    const big=[s.w,s.h,s.d],ax=[0,1,2].sort((a,b)=>big[a]-big[b])[0],oth=[0,1,2].filter(i=>i!==ax);
    for(const[i,j]of[[.5,.5],[.5,.25],[.5,.75],[.25,.5],[.75,.5],[.12,.5],[.88,.5],[.5,.1],[.5,.9]]){for(const side of[1,0]){
      const P=[s.x,s.y,s.z];P[ax]+=side*big[ax];P[oth[0]]+=i*big[oth[0]];P[oth[1]]+=j*big[oth[1]];
      const q=t.project(spin(P,s.piv),...view),x=(q[0]+1)/2*W,y=(1-q[1])/2*H;if(x<w/2||x>W-w/2||y<h/2||y>H-h/2||used.some(r=>Math.abs(r[0]-x)<(r[2]+w)/2+1&&Math.abs(r[1]-y)<(r[3]+h)/2+1))continue;
      if(t.pick(...q,L,...view).s!==s)continue;used.push([x,y,w,h]);out.push({id:s.pc.id,x,y,w,h});ok=true;break}if(ok)break}
  }
  return out;
}
const spin=(P,v)=>{if(!v)return P;const c=Math.cos(v.a),n=Math.sin(v.a);if(v.ax){const y=P[1]-v.y,z=P[2]-v.z;return[P[0],y*c-z*n+v.y,y*n+z*c+v.z]}const x=P[0]-v.x,z=P[2]-v.z;return[x*c+z*n+v.x,P[1],-x*n+z*c+v.z]};
let tagT=0;
function tags3(){ // rótulos sobre el 3D
  const box=$('tags3');clearTimeout(tagT);if(!T||!is3||!(inst()||des()&&dz.num)){box.replaceChildren();return}
  const put=(L,c)=>box.replaceChildren(...L.map(m=>{const e=document.createElement('b');e.textContent=m.t;e.style.left=m.x+'px';e.style.top=m.y+'px';e.className=c+(m.on?' on':'');return e})),v=gl,W=v.clientWidth,H=v.clientHeight;
  if(isSet()){put(onWall().map(u=>{const[x,y]=T.project([u.p.x+u.w/2,u.p.y+u.h/2,u.d],...view3());return{t:code(u.p),x:(x+1)/2*W,y:(1-y)/2*H,on:pkey(u.p)===mk}}),'');return}
  box.replaceChildren();tagT=setTimeout(()=>{if(is3&&(inst()||des()&&dz.num)&&!isSet())put(marks3(T,solids,view3(),W,H,15,des()?dUsed:[]).map(m=>({t:m.id,x:m.x,y:m.y,on:shown===m.id})),'pc')},90);
}
// ---------- Vista de diseñador: cotas y números sobre el 3D ----------
const DKEY='taller-melamina-disenador',dz={cot:true,num:false};try{const o=JSON.parse(localStorage.getItem(DKEY));if(o)for(const k in dz)if(typeof o[k]==='boolean')dz[k]=o[k]}catch{}
const setDz=k=>{dz[k]=!dz[k];try{localStorage.setItem(DKEY,JSON.stringify(dz))}catch{}syncView();render3()};
// Cotas del mueble cerrado, en mm. Cada una: a y b = extremos, d = hacia dónde se separa, n = fila (1 o 2), t = valor
function cotas(){
  const E=ext3(),L=[],sn=Math.sin(cam.a),cs=Math.cos(cam.a),x0=E.x0,x1=E.x1,H=E.y1,add=(a,b,d,n,t,hot)=>{if(Math.hypot(b[0]-a[0],b[1]-a[1],b[2]-a[2])>.5)L.push({a,b,d,n,t:String(Math.round(t)),hot})};
  const fz=cs>=0?E.d:0,fo=[0,0,cs>=0?1:-1],sx=sn>=0?x1:x0,so=[sn>=0?1:-1,0,0];
  // Arista vertical que se ve más a la izquierda: ahí van los altos
  const v=view3(),ed=[[x0,0],[x0,E.d],[x1,0],[x1,E.d]].map(([x,z])=>({x,z,s:T.project([x,H/2,z],...v)[0]})).sort((a,b)=>a.s-b.s)[0],eo=[ed.x===x0?-.71:.71,0,ed.z?.71:-.71],up=(a,b,n,t,hot)=>add([ed.x,a,ed.z],[ed.x,b,ed.z],eo,n,t,hot);
  if(isSet()){
    const U=onWall();for(const[a,b]of floorRow(U,x1))add([a,0,fz],[b,0,fz],fo,1,b-a);if(U.length>1||J.mon.walls[mw].w)add([x0,0,fz],[x1,0,fz],fo,2,x1-x0);
    for(const y of[...new Set(U.filter(u=>u.p.y>=1).map(u=>Math.round(u.p.y)))].slice(0,3))up(0,y,1,y);up(0,H,2,H);add([sx,0,0],[sx,0,E.d],so,1,E.d);return L;
  }
  const lg=R.lg,c=cur()[0],C=R.cols[sel.c],many=R.cols.length>1;
  if(many)for(const[i,q]of R.cols.entries())add([q.x,H,fz],[q.x+q.w,H,fz],[0,1,0],1,q.w,i===sel.c);
  add([x0,0,fz],[x1,0,fz],fo,1,x1-x0);
  const n=C.zones.length;if(lg)up(0,lg,1,lg);else if(S.z)up(0,S.z,1,S.z);if(n>1||lg||S.z)C.zones.forEach((q,i)=>up(lg+q.y,lg+q.y+q.h,1,q.h,many||i===sel.z&&n>1));up(0,H,n>1||lg||S.z?2:1,H);
  if(E.d-S.D>1)add([sx,0,0],[sx,0,S.D],so,1,S.D);add([sx,0,0],[sx,0,E.d],so,E.d-S.D>1?2:1,E.d);return L;
}
let dUsed=[];
function dims3(){
  const sv=$('dims3'),on=T&&is3&&des()&&dz.cot;sv.toggleAttribute('hidden',!on);if(!on){dUsed=[];sv.replaceChildren();return}
  const W=gl.clientWidth,H=gl.clientHeight,v=view3(),E=ext3(),m=Math.max(45,Math.hypot(E.x1-E.x0,E.y1,E.d)*.045),used=[],px=P=>{const q=T.project(P,...v);return[(q[0]+1)/2*W,(1-q[1])/2*H,q[0]===9]},mv=(P,d,k)=>P.map((x,i)=>x+d[i]*k),f=x=>x.toFixed(1);let ln='',tx='';
  const L=cotas().map((c,i)=>({...c,i})).sort((a,b)=>b.n-a.n||!!b.hot-!!a.hot); // primero los totales: si un número no cabe, se omite el parcial
  for(const c of L){
    const o=m*(c.n===2?2.3:1),A=px(mv(c.a,c.d,o)),B=px(mv(c.b,c.d,o)),a=px(mv(c.a,c.d,m*.2)),b=px(mv(c.b,c.d,m*.2)),a2=px(mv(c.a,c.d,o*1.12)),b2=px(mv(c.b,c.d,o*1.12));if([A,B,a,b,a2,b2].some(p=>p[2]))continue;
    const dx=B[0]-A[0],dy=B[1]-A[1],l=Math.hypot(dx,dy);if(l<5)continue;const X=dx/l*4,Y=dy/l*4,cl=c.hot?' class="hot"':'';
    ln+=`<path${cl} d="M${f(A[0])} ${f(A[1])}L${f(B[0])} ${f(B[1])}"/><path class="ex" d="M${f(a[0])} ${f(a[1])}L${f(a2[0])} ${f(a2[1])}M${f(b[0])} ${f(b[1])}L${f(b2[0])} ${f(b2[1])}"/><path${cl} d="M${f(A[0]-X-Y)} ${f(A[1]-Y+X)}L${f(A[0]+X+Y)} ${f(A[1]+Y-X)}M${f(B[0]-X-Y)} ${f(B[1]-Y+X)}L${f(B[0]+X+Y)} ${f(B[1]+Y-X)}"/>`;
    const w=c.t.length*8.2+10,h=20;if(Math.abs(dx)<w+2&&Math.abs(dy)<h+2&&c.n<2)continue;
    const at=[.5,.35,.65,.22,.78].map(k=>[A[0]+dx*k,A[1]+dy*k]).find(([x,y])=>x>=w/2&&x<=W-w/2&&y>=h/2&&y<=H-h/2&&!used.some(r=>Math.abs(r[0]-x)<(r[2]+w)/2+1&&Math.abs(r[1]-y)<(r[3]+h)/2+1));if(!at)continue;const[x,y]=at;
    used.push([x,y,w,h]);tx+=`<g${cl}><rect x="${f(x-w/2)}" y="${f(y-h/2)}" width="${f(w)}" height="${h}" rx="4"/><text x="${f(x)}" y="${f(y+5)}">${c.t}</text></g>`;
  }
  dUsed=used;sv.setAttribute('viewBox',`0 0 ${W} ${H}`);sv.innerHTML=ln+tx;
}
const pcText=p=>`N.º ${p.id}, ${p.name}: ${mm(p.cL)} × ${mm(p.cA)} mm, ${p.mat==='fondo'?'fondo':M(p.mat).name} ${p.th} mm, ${p.q} pieza${p.q>1?'s':''}`;
function syncView(){
  const ds=des(),cl=!inst()&&!ds;$('view').classList.toggle('cli',is3&&cl);if($('view').classList.contains('des')!==(is3&&ds)){$('view').classList.toggle('des',is3&&ds);if(is3)size3()}$('cli').setAttribute('aria-pressed',cl);$('dis').setAttribute('aria-pressed',ds);$('ins').setAttribute('aria-pressed',inst());$('mode3').hidden=isArm();$('seqb').hidden=!inst()||isArm();$('cotb').hidden=$('numb').hidden=!ds;$('cotb').setAttribute('aria-pressed',dz.cot);$('numb').setAttribute('aria-pressed',dz.num);$('full').hidden=!cl;$('open').hidden=isSet()||(isArm()&&stp>=0);syncPlay();
  $('front').setAttribute('aria-label',isSet()?'Dibujo de la pared con todos los muebles':'Dibujo de frente con medidas');if(is3)$('msg3').textContent=HINT();if(T)T.edge=cl?.16:.4;if(!is3||!ds)dims3();
}
let msgT=0;
function setVm(v){vm=v;shown=null;syncView();$('msg3').hidden=false;if(is3)build3();clearTimeout(msgT);if(v==='d')msgT=setTimeout(()=>{if(des()&&!shown)$('msg3').hidden=true},4000)}
function present(on){document.body.classList.toggle('show',on);$('full').textContent=on?'Salir':'Presentar';$('name').readOnly=on;$('msg3').hidden=on;if(!on){panel();if(fromHome){fromHome=false;location.hash='inicio';showHome(true)}}}
function setStep(v){stopPlay();const A=stepsOf(J.cur);stp=clamp(v,[-1,A.length-1]);shown=null;cam.r=1;cam.t=[0,0,0];cam.a=A[stp]?.back?Math.PI-.6:.6;cam.p=A[stp]?.box?.5:A[stp]?.up?.7:.28;syncView();if(is3)build3();panel();$('panel').scrollTop=0}
function setMs(v){stopPlay();ms=v;stp=-1;sed=false;pk=null;shown=null;cam={a:.6,p:.28,r:1,t:[0,0,0]};if(v==='a'&&!is3)go3();syncView();draw();if(is3)build3();panel()}
const inS=(st,b)=>st.box?b.un===st.box.id&&!!b.dp:st.un.includes(b.un),numsOf=(u,ids)=>u.ks.map(k=>ids.get(k).id).join(', ');
// ---------- Secuencia de instalación ----------
let sed=false,noF=false,pk=null,sback=null; // sed: editando la propia; noF: sin puertas ni frentes; pk: unidad tocada en el 3D
const isFree=()=>seqOf(S)==='free',track=()=>isArm()&&stp<0&&(sed||isFree()),setSeq=(m,o)=>{S.seq={m,o:o||S.seq?.o||[],ok:S.seq?.ok||[]};stp=-1;pk=null};
const goneOf=()=>new Set((sed?S.seq?.o:S.seq?.ok)||[]);
function pickCard(U,ids){
  const u=U.find(u=>u.id===pk);if(!u)return'<p class="mut">Toca una pieza en el 3D o en la lista.</p>';const L=sed?S.seq.o:S.seq.ok,on=L.includes(u.id),w=on?[]:early(u,U,new Set(sed?L:[...L,FIX]));
  return`<div class="box pick"><p>${u.ks.length?`<b class="num">${numsOf(u,ids)}</b> `:''}<b>${u.name}</b>${u.at?`, ${u.at}`:''}</p>${w.map(t=>`<p class="wn">${t}</p>`).join('')}${on?btn(sed?'sqX':'okX',sed?`Quitar del paso ${L.indexOf(u.id)+1}`:'Quitar la marca',u.id):btn(sed?'sqA':'okA',sed?`Poner como paso ${L.length+1}`:'Marcar como colocada',u.id,'class="big"')}</div>`;
}
const uRow=(u,ids)=>`${u.ks.length?`<b class="num">${numsOf(u,ids)}</b> `:''}${u.name}${u.at?`<small>${u.at}</small>`:''}`,nofB=()=>`<div class="row">${btn('noF','Ver sin puertas ni frentes','',`aria-pressed="${noF}"`)}</div>`;
function pSeq(){ // elegir la secuencia
  const m=seqOf(S);return sec('seq','Secuencia de instalación',`<div class="list seq" role="group" aria-label="Secuencias">${Object.entries(MODES).filter(([k])=>k!=='col'||S.cols.length>1).map(([k,[n,t]])=>btn('seqM',`<b>${n}</b><span>${t}</span>`,k,`aria-pressed="${k===m}"`)).join('')}</div>
  ${m==='own'?`<div class="row">${btn('sqE','Cambiar mi secuencia','','class="big"')}</div>`:J.items.length>1?`<div class="row">${btn('seqAll','Usarla en todos los muebles')}</div>`:''}`,true);
}
function pOwn(){ // el jefe de instalación ordena las piezas
  const U=unitsOf(S,R),ids=pids(J.cur),by=new Map(U.map(u=>[u.id,u])),all=orderOf(S,R,'rec'),o=S.seq.o.filter(k=>all.includes(k)),miss=all.filter(k=>!o.includes(k)),on=new Set();
  const row=(k,i)=>{const u=by.get(k)||{id:FIX,name:'Fijar el mueble a la pared',ks:[],kind:'',at:''},w=early(u,U,on);on.add(k);const t=u.name+(u.at?', '+u.at:'');return`<li><span><i>${i+1}</i><span>${uRow(u,ids)}${w.map(t=>`<em>${t}</em>`).join('')}</span></span><span class="mv">${btn('sqU','↑',k,`aria-label="Subir: ${t}"${off(!i)}`)}${btn('sqD','↓',k,`aria-label="Bajar: ${t}"${off(i===o.length-1)}`)}${btn('sqX','✕',k,`aria-label="Quitar: ${t}"`)}</span></li>`};
  return`<h2>Secuencia propia</h2>${pickCard(U,ids)}${nofB()}
  <h3>${o.length?`Tu orden: ${o.length} de ${all.length} pasos`:'Tu orden está vacío'}</h3>${o.length?`<ol class="ord">${o.map(row).join('')}</ol>`:'<p>Ponlas en orden una por una, o empieza con un orden hecho y muévelo a tu gusto.</p>'}
  <label class="f">${lbl('Empezar con el orden')}<select id="sqF" data-sq><option value="">Elegir…</option>${Object.entries(MODES).filter(([k])=>k!=='own'&&k!=='free'&&(k!=='col'||S.cols.length>1)).map(([k,v])=>`<option value="${k}">${v[0]}</option>`).join('')}</select></label>
  ${miss.length?`<h3>Falta ordenar</h3><p class="mut">Lo que dejes sin ordenar irá al final.</p><div class="list">${miss.map(k=>btn('sqA',by.has(k)?uRow(by.get(k),ids):'Fijar el mueble a la pared',k)).join('')}</div>`:''}
  <div class="row">${btn('sqOk','Listo','','class="big"')}${o.length?btn('sqV','Vaciar'):''}</div>${say()}`;
}
function pFree(){ // sin orden: números y avance
  const U=unitsOf(S,R),ids=pids(J.cur),ok=new Set(S.seq.ok),L=U.slice().sort((a,b)=>ok.has(a.id)-ok.has(b.id)||'LRPZTSVFXDQWBO'.indexOf(a.kind)-'LRPZTSVFXDQWBO'.indexOf(b.kind)),n=U.filter(u=>ok.has(u.id)).length;
  return`<h2>${n} de ${U.length} colocadas</h2><div class="bar" role="img" aria-label="${n} de ${U.length} colocadas"><i style="width:${n/U.length*100}%"></i></div>${n===U.length?`<p>Mueble completo.${S.q>1?' Reinicia para armar el siguiente igual.':''}</p>`:pickCard(U,ids)}${nofB()}
  <div class="list chk">${L.map(u=>btn(ok.has(u.id)?'okX':'okA',`<span>${uRow(u,ids)}</span><i>${ok.has(u.id)?'Colocada':'Marcar'}</i>`,u.id,`class="${ok.has(u.id)?'ok':''}"`)).join('')}</div>
  ${n?`<div class="row">${btn('okV','Reiniciar las marcas')}</div>`:''}`;
}
function pArm(){
  const A=stepsOf(J.cur),st=A[stp],ids=pids(J.cur),R_=RS[J.cur],use=st?[...new Set(R_.boxes.filter(b=>b.k&&inS(st,b)).map(b=>b.k))]:[...ids.keys()],cnt=k=>st?R_.boxes.filter(b=>b.k===k&&inS(st,b)).length:ids.get(k).q/S.q;
  const chips=`<div class="chips" role="group" aria-label="Muebles del proyecto">${J.items.map((s,i)=>btn('armI',esc(named(i)),i,`aria-pressed="${i===J.cur}"`)).join('')}</div>`;if(seqOf(S)!=='own')sed=false;if(sed)return chips+pOwn();
  return chips+`${st||isFree()?'':pSeq()}${isFree()&&!st?pFree()+pSeq():`
  <div class="row nav3">${btn('stepB','Anterior','',off(stp<0))}<b>${st?`Paso ${stp+1} de ${A.length}`:'Mueble completo'}</b>${btn('stepF',st?'Siguiente':'Empezar','',`class="big"${off(stp===A.length-1)}`)}</div>
  ${st&&recP?`<p class="mut">Orden recomendado, solo como guía: este mueble está en modo libre.</p><div class="row">${btn('stepG','Volver al modo libre',-1)}</div>`:''}<h2>${st?esc(st.t):`Armar ${esc(S.name)}`}</h2>${st?`<ul class="steps">${[...(st.w||[]),...st.tx].map(t=>`<li>${esc(t)}</li>`).join('')}</ul>`:`<p>${A.length} pasos${S.q>1?`. Hay que armar ${S.q} iguales`:''}. El número de cada pieza es el de la lista de cortes y el de su etiqueta. Toca una pieza en el 3D para ver cuál es.</p>`}
  ${use.length?`<h3>${st?'Piezas de este paso':'Todas las piezas'}</h3><table><thead><tr><th>N.º</th><th>Pieza</th><th class="n">Cant.</th><th class="n">Largo × ancho</th></tr></thead><tbody>${use.map(k=>{const p=ids.get(k);return`<tr><td><b class="num">${p.id}</b></td><td>${p.name}</td><td class="n">${cnt(k)}</td><td class="n">${mm(p.cL)} × ${mm(p.cA)}</td></tr>`}).join('')}</tbody></table>`:''}
  <h3>Pasos</h3><div class="list">${A.map((x,i)=>btn('stepG',`${i+1}. ${esc(x.t)}`,i,`aria-pressed="${i===stp}"`)).join('')}</div>`}
  <h2>Guía de armado</h2>${canSave()?`<p class="mut">Un dibujo por paso con los números, las instrucciones y las piezas. Si cambias el diseño, los números pueden cambiar: imprime otra vez la guía y las etiquetas.</p><div class="row">${btn('armPdf','Ver guía de este mueble (PDF)','1','class="big"')}${J.items.length>1?btn('armPdf','Ver guía de todos los muebles (PDF)','*'):''}</div>`:noSave}${say()}`;
}
// ---------- Taller ----------
const sw=m=>`style="background-color:${m.color}${m.tex?`;background-image:url(${m.tex})`:''}"`,used=i=>[J,...Object.values(saved)].some(j=>j.items.some(s=>s.cb===i||s.cf===i||s.cl===i));
const SHEETS=['2440x1220','2440x1830','2440x2150','2500x1830','2750x1830','2800x2070'];
const board=p=>{const[o]=ref(p+'.SL'),v=o.SL+'x'+o.SA;return`<label class="f">${lbl('Tamaño del tablero')}<select id="${id(p+'.size')}" data-p="${p}.size">${[...new Set([...SHEETS,v])].map(x=>`<option value="${x}"${x===v?' selected':''}>${x.replace('x',' × ')}</option>`).join('')}</select></label>${num(p+'.SL','Largo del tablero (mm)')}${num(p+'.SA','Ancho del tablero (mm)')}${num(p+'.price','Precio por tablero')}`};
const matEd=m=>`<div class="box"><div class="sw big" id="swbig" ${sw(m)}></div>
  ${txt(`M.${m.id}.name`,'Nombre')}<label class="f">${lbl('Color',m.tex?'Se toma de la textura. Se ve en el plano de corte y en el presupuesto':'')}<input type="color" id="${id(`M.${m.id}.color`)}" data-p="M.${m.id}.color" data-t value="${m.color}"></label>
  <div class="row">${btn('tex',m.tex?'Cambiar textura':'Cargar textura',m.id,'class="big"')}${m.tex?btn('turn','Girar textura',m.id)+btn('notex','Quitar textura',m.id):''}</div>
  <p class="mut">${m.tex?'Las líneas de la veta deben verse de arriba abajo en la imagen. Si no, gírala.':'Usa una foto del tablero tomada de frente, con luz pareja y la veta de arriba abajo.'}</p>
  ${m.tex?num(`M.${m.id}.tw`,'Ancho real de la imagen (mm)','Cuánto tablero se ve en la foto, de lado a lado'):''}
  ${chk(`M.${m.id}.veta`,'Tiene veta','No gira las piezas al cortar')}${board('M.'+m.id)}
  <div class="row">${btn('delM','Quitar melamina',m.id,off(G.mats.length<2||used(m.id)))}${btn('ed','Listo',m.id)}</div>${used(m.id)?'<p class="mut">Está en uso en un proyecto, por eso no se puede quitar.</p>':''}</div>`;
let eh=null;
const usedH=i=>G.hw.hinge===i||[J,...Object.values(saved)].some(j=>j.items.some(s=>s.cols.some(c=>c.zones.some(q=>q.hg===i))));
const hingeEd=h=>{const p='H.'+h.id;return`<div class="box">${txt(p+'.name','Nombre o modelo','Por ejemplo, la marca y la referencia')}${num(p+'.ang','Ángulo de apertura (grados)')}${pick(p+'.cup','Cazoleta',[[35,'35 mm'],[26,'26 mm']])}${num(p+'.tmin','Puerta desde (mm de espesor)')}${num(p+'.tmax','Puerta hasta (mm de espesor)')}
  ${chk(p+'.soft','Cierre suave')}${chk(p+'.push','Se abre empujando','Quita las agarraderas y suma un pulsador por hoja')}${chk(p+'.zero','Protrusión cero','Al abrirse, la puerta despeja el hueco: los cajones interiores van sin suplemento, salvo junto a otra puerta o cajón')}${num(p+'.price','Precio por unidad')}
  <div class="row">${btn('delH','Quitar bisagra',h.id,off(G.hinges.length<2||usedH(h.id)))}${btn('eh','Listo',h.id)}</div>${usedH(h.id)?'<p class="mut">Está en uso, por eso no se puede quitar.</p>':''}</div>`};
const hdesc=h=>`${h.ang}°, puertas de ${h.tmin} a ${h.tmax} mm${h.soft?', cierre suave':''}${h.push?', sin agarradera':''}${h.zero?', protrusión cero':''}`;
function pShop(){
  const H=G.hw;
  return`${say()}${sec('mats','Melaminas y fondo',`<p class="mut">Toca una para cambiar su nombre, color, textura, tablero o precio.</p>
  ${G.mats.map(m=>`<button class="mat" data-a="ed" data-v="${m.id}" aria-expanded="${em===m.id}"><span class="sw" ${sw(m)}></span><span>${esc(m.name)}<br><span class="mut" style="font-weight:400">${m.tex?'Con textura, ':''}${m.SL} × ${m.SA}</span></span><span class="mut">${em===m.id?'Cerrar':'Editar'}</span></button>${em===m.id?matEd(m):''}`).join('')}
  <div class="row">${btn('addM','+ Añadir melamina','','class="big"')}</div>
  <h3>Tablero de fondo</h3>${board('G.fondo')}`)}
  ${sec('puer','Puertas y frentes',`${pick('G.hw.door','Posición',[['over','Por fuera del cuerpo'],['inset','Dentro del cuerpo']])}${num('G.hw.gap','Luz entre puertas (mm)')}${num('G.hw.gapc','Luz entre cajones (mm)')}${num('G.hw.gapm','Luz entre cajón y puerta (mm)','Cuando uno va encima del otro')}<p class="mut">Cada mueble puede llevar otras, en Diseño.</p>`)}
  ${sec('hin','Bisagras',`<p class="mut">Son bisagras de cazoleta con valores orientativos. Ajústalos con la ficha de la tuya, o añade tus modelos.</p>
  ${pick('G.hw.hinge','La que usas normalmente',G.hinges.map(h=>[h.id,h.name]),'En cada puerta puedes elegir otra')}
  ${G.hinges.map(h=>`<button class="mat" style="grid-template-columns:minmax(0,1fr) auto" data-a="eh" data-v="${h.id}" aria-expanded="${eh===h.id}"><span>${esc(h.name)}<br><span class="mut" style="font-weight:400">${hdesc(h)}</span></span><span class="mut">${eh===h.id?'Cerrar':'Editar'}</span></button>${eh===h.id?hingeEd(h):''}`).join('')}
  <div class="row">${btn('addH','+ Añadir bisagra')}</div>`)}
  ${sec('caj','Cajones y correderas',`${num('G.hw.rail','Ancho del riel (mm)','Por lado. Lo estándar es 12,7 (½ pulgada). La caja mide el hueco menos dos rieles')}${txt('G.hw.lens','Largos de corredera que usas (mm)','Separados por comas')}${num('G.hw.rear','Espacio libre detrás del cajón (mm)')}${num('G.hw.sup','Tiras de suplemento','Capas de melamina junto a la bisagra, para cajones detrás de puertas')}`)}
  ${sec('rep','Repisas móviles',`${num('G.hw.shelf','Holgura (mm)','Total, sumando los dos lados')}${num('G.hw.back','Retiro (mm)','Lo que queda más atrás que el borde')}`)}
  ${sec('cut','Corte',`${num('G.cut.kerf','Ancho de la sierra (mm)')}${num('G.cut.trim','Refilado del borde (mm)')}${pick('G.cut.canto','Descontar canto',[[0,'No (canto delgado)'],[1,'1 mm'],[2,'2 mm']])}`)}
  ${sec('ret','Retazos',`<p class="mut">El plano de corte los usa antes de abrir un tablero nuevo.</p>
  ${G.off.map((o,i)=>`<div class="f"><span>${mm(o.l)} × ${mm(o.a)}${o.q>1?` (${o.q})`:''}<small>${o.mat==='fondo'?'Fondo':esc(M(o.mat).name)} ${o.t} mm</small></span>${btn('delO','Quitar',i)}</div>`).join('')||'<p>Todavía no hay retazos.</p>'}
  <div class="box"><label class="f">${lbl('Material')}<select id="o-mat">${[...mats(),['fondo','Fondo']].map(([v,n])=>`<option value="${v}">${esc(n)}</option>`).join('')}</select></label>
  ${[['t','Espesor (mm)',18],['l','Largo, en el sentido de la veta (mm)',''],['a','Ancho (mm)',''],['q','Cantidad',1]].map(([k,l,v])=>`<label class="f">${lbl(l)}<input type="text" inputmode="numeric" autocomplete="off" id="o-${k}" value="${v}"></label>`).join('')}<div class="row">${btn('addO','Añadir retazo')}</div></div>
  ${num('G.cut.minL','Guardar sobrantes desde (mm de largo)')}${num('G.cut.minA','y desde (mm de ancho)')}`)}
  ${sec('biz','Datos para el presupuesto',`${G.biz.logo?`<img src="${G.biz.logo.d}" alt="Logo del taller" style="max-width:200px;max-height:90px;background:#fff;padding:6px;border-radius:6px">`:''}
  <div class="row">${btn('logo',G.biz.logo?'Cambiar logo':'Cargar logo')}${G.biz.logo?btn('nologo','Quitar logo'):''}</div>
  ${txt('G.biz.name','Nombre del taller')}${txt('G.biz.info','Dirección y contacto','',1)}${txt('G.biz.cur','Moneda','',0,'CHF, €, S/…')}${txt('G.biz.taxn','Nombre del impuesto')}${num('G.biz.tax','Impuesto (%)','0 = no aparece')}${num('G.biz.valid','Días de validez')}${txt('G.biz.terms','Condiciones','Forma de pago, plazo, garantía',1)}`)}
  ${canSave()?sec('copia','Copia de seguridad',`<p class="mut">Guarda melaminas, texturas, herrajes, retazos y proyectos en un archivo.</p><div class="row">${btn('backup','Descargar copia')}${btn('imp','Restaurar copia')}</div>`):''}
  <h2 id="ver">Versión ${APP}</h2><p class="mut">Última actualización: ${new Date(VERSION).toLocaleString('es',{day:'numeric',month:'long',year:'numeric',hour:'2-digit',minute:'2-digit'})}</p><p>${navigator.serviceWorker?.controller?'Guardada en este dispositivo: funciona sin internet.':'Todavía no está guardada para usarla sin internet. Déjala abierta un momento con conexión.'}</p><div class="row">${newV?btn('apply','Aplicar actualización','','class="big"'):btn('upd','Buscar actualizaciones')}</div>${newV?`<p>${news[0]?`La versión ${esc(news[0].v)} está lista.`:'Hay una versión nueva lista.'} Se aplica solo cuando la confirmes.</p>${news.length?`<ul>${news.flatMap(x=>x.c).map(t=>`<li>${esc(t)}</li>`).join('')}</ul>`:''}`:''}<p class="mut" role="status" id="updmsg"></p>
  ${prevV?back?`<div class="box"><p>¿Volver a la versión ${esc(prevV.v)}? Tus diseños se conservan, pero lo que hayas usado de las funciones nuevas puede perderse. Descarga antes una copia.</p><div class="row">${btn('goback','Volver a esa versión')}${btn('noback','Cancelar')}</div></div>`:`<div class="row">${btn('askback',`Volver a la versión ${esc(prevV.v)}`)}</div>`:''}
  ${HIST.length?`<details><summary style="padding:12px 0;font-weight:600;cursor:pointer">Historial de cambios</summary>${HIST.map(x=>`<p style="margin-bottom:0"><b>${esc(x.v)}</b> <span class="mut">${/^\d{4}-\d\d-\d\d$/.test(x.f)?new Date(x.f+'T12:00').toLocaleDateString('es',{day:'numeric',month:'long',year:'numeric'}):''}</span></p><ul style="margin:4px 0 12px">${x.c.map(t=>`<li>${esc(t)}</li>`).join('')}</ul>`).join('')}</details>`:''}`;
}
function panel(){
  document.querySelectorAll('nav button').forEach(b=>b.setAttribute('aria-selected',b.dataset.tab===tab));
  const p=$('panel'),y=p.scrollTop,cx=p.querySelector('.chips')?.scrollLeft||0;p.innerHTML=({d:pDesign,m:()=>`<div class="gap">${seg('ms',[['a','Armar cada mueble'],['u','Colocar en su lugar']],ms)}</div>`+(ms==='a'?pArm():pMon()),c:pCuts,t:pSheets,p:pCost,g:pShop})[tab]();p.scrollTop=y;const c=p.querySelector('.chips');if(c)c.scrollLeft=cx;$('name').value=isSet()?J.name:S.name;$('name').setAttribute('aria-label',isSet()?'Nombre del proyecto':'Nombre del mueble');btns();
}
// Actualiza resultados sin redibujar los campos, para no perder el foco al escribir.
function live(){
  for(const e of $('panel').querySelectorAll('[data-sum]'))e.textContent=SUM[e.dataset.sum]();if(isSet())monLive();
  if($('warns'))$('warns').innerHTML=warns();if(tab==='p'&&$('out'))$('out').innerHTML=costOut();
  if($('i-q-h')){const z=zone();$('i-q-h').placeholder=z.h;$('i-c-w').placeholder=R.cols[sel.c].w;z.pos?.forEach((p,i)=>{const e=$('i-q-sp-'+i);if(e&&e!==document.activeElement)e.value=Math.round(p)});if($('linfo'))$('linfo').textContent=linfo();if($('pinfo')){$('pinfo').textContent=pinfo();$('i-S-pn').placeholder=R.hw.leg}if($('tinfo')){const q=cur()[1],b=fronts()[0];if(b){const h=handle(b,S.H);$('tinfo').textContent=tinfo();for(const[k,v]of[['tx',h.cx],['ty',h.cy]]){const e=$('i-q-'+k);e.placeholder=Math.round(v);if(e!==document.activeElement)e.value=q[k]||''}for(const e of $('panel').querySelectorAll('[data-a=tp],[data-a=tq]')){const y=e.dataset.a==='tp';e.setAttribute('aria-pressed',!(y?q.ty:q.tx)&&e.dataset.v===(q[e.dataset.a]||(y?q.k==='drawer'?'m':'':'c')))}const n=$('panel').querySelector('[data-a=trNo]');if(n)n.disabled=!hasTr(q)}}if($('binfo'))$('binfo').textContent=boxInfo();if($('hinfo')){$('hinfo').textContent=hinfo(z).replace(/&\w+;/g,'');$('i-q-hn').placeholder=z.hn}if($('i-q-ih'))$('i-q-ih').placeholder=z.ih}
}

// ---------- Archivos ----------
const fname=s=>(s.normalize('NFD').replace(/[^\w -]/g,'').trim()||'proyecto'),today=()=>new Date().toLocaleDateString('es',{day:'numeric',month:'long',year:'numeric'});
async function give(filename,data){
  const type=filename.endsWith('.pdf')?'application/pdf':filename.endsWith('.csv')?'text/csv':'application/json',file=new File([data],filename,{type});
  // En teléfonos y tabletas se abre el menú de compartir y guardar
  if(!dl&&matchMedia('(pointer:coarse)').matches&&navigator.canShare?.({files:[file]})){try{await navigator.share({files:[file]});note='Archivo listo.';panel();return true}catch(e){if(e.name==='AbortError'){note='';panel();return}}}
  try{if(dl)await dl.save({filename,data});else{const a=document.createElement('a');a.href=URL.createObjectURL(file);a.download=filename;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5e3)}note='Archivo listo.';panel();return true}
  catch(e){note=e?.code==='host_unavailable'?'Esta app no puede guardar archivos. Abre la página en un navegador.':e?.code==='declined'?'No se descargó el archivo.':'No se pudo descargar. Vuelve a intentarlo.'}panel()}
const list=sep=>{const{Q}=plan(),q=v=>sep===';'?`"${String(v).replace(/^([=+@-])/,"'$1").replace(/"/g,'""')}"`:String(v).replace(/[\t\n]/g,' ');return[['N.º','Mueble','Pieza','Material','Espesor mm','Cantidad','Largo mm','Ancho mm','Cantos largos','Cantos anchos'],...Q.parts.map(p=>[p.id,named(p.it),p.name,p.mat==='fondo'?'Fondo':M(p.mat).name,p.th,p.q,mm(p.cL),mm(p.cA),p.el,p.ea])].map(r=>r.map(q).join(sep)).join('\n')};
function labelsPdf(){
  const{Q}=plan(),a4=lab==='a4',W=a4?70:80,H=a4?37:50,d=new Pdf(a4?210:80,a4?297:50),s=a4?1:1.2;let i=0;
  for(const p of Q.parts)for(let c=1;c<=p.q;c++,i++){
    const n=a4?i%24:0;if(i&&!n)d.page();const x=a4?(n%3)*70+5:5,y=a4?Math.floor(n/3)*37+4:5,w=W-10,tx=w-20*s;
    d.text(x,y+5*s,`N.º ${p.id}`,14*s,{b:true});d.text(x+w,y+5*s,`${c} de ${p.q}`,9*s,{align:'r'});
    const fs=(d.width(p.name,10,true)*s>tx?8.2:10)*s;d.text(x,y+11*s,d.fit(p.name,fs,true,tx),fs,{b:true});d.text(x,y+17*s,`${mm(p.cL)} × ${mm(p.cA)} mm`,12*s,{b:true});
    d.text(x,y+21.5*s,d.fit(`${p.mat==='fondo'?'Fondo':M(p.mat).name} ${p.th} mm`,8*s,false,tx),8*s);d.text(x,y+25.2*s,edges(p).replace(/^./,z=>z.toUpperCase()),8*s);
    d.text(x,y+29*s,d.fit(`${J.mon.pl.length>1?codes(p.it)[Math.ceil(c/(p.q/J.items[p.it].q))-1]+' ':''}${J.items[p.it].name}, ${J.name}`,7.5*s,false,w),7.5*s,{color:'#565d78'});
    // Croquis: los lados gruesos llevan canto
    const gx=x+w-16*s,gy=y+9.5*s,gw=16*s,gh=9*s;d.rect(gx,gy,gw,gh,{stroke:'#8a90a8',lw:.2});
    if(p.el)d.line(gx,gy+gh,gx+gw,gy+gh,1);if(p.el>1)d.line(gx,gy,gx+gw,gy,1);if(p.ea)d.line(gx,gy,gx,gy+gh,1);if(p.ea>1)d.line(gx+gw,gy,gx+gw,gy+gh,1);
  }
  return d.bytes();
}
function cutPdf(){
  const{Q,P}=plan(),d=new Pdf(297,210);let first=true;
  for(const g of P){let i=0;const n=g.sheets.filter(s=>!s.off).length;for(const s of g.sheets){if(!first)d.page();first=false;
    d.text(12,14,d.fit(`${nameOf(g)}, ${s.off?'retazo':`tablero ${++i} de ${n}`}`,16,true,170),16,{b:true});d.text(285,14,`${mm(s.L)} × ${mm(s.A)} mm`,12,{align:'r'});d.text(12,20,d.fit(`${J.name}. ${today()}. Medidas en mm, propuesta por confirmar antes de cortar.`,9,false,270),9,{color:'#565d78'});
    const k=Math.min(273/s.L,174/s.A),X=12,Yy=26,c=g.mat==='fondo'?FONDO:M(g.mat).color,ink=dark(c)?'#ffffff':'#141a33';d.rect(X,Yy,s.L*k,s.A*k,{fill:'#f1f2f8',stroke:'#141a33',lw:.3});
    for(const p of s.put){const w=p.l*k,h=p.a*k;d.rect(X+p.x*k,Yy+p.y*k,w,h,{fill:c,stroke:'#141a33',lw:.25});const f=Math.max(4,Math.min(13,h*2,w*1.2)),cx=X+(p.x+p.l/2)*k,cy=Yy+(p.y+p.a/2)*k,two=w>24&&h>10;
      d.text(cx,cy+(two?-.5:f*.12),String(p.id),f,{b:true,align:'c',color:ink});if(two)d.text(cx,cy+4,`${mm(p.l)} × ${mm(p.a)}`,8,{align:'c',color:ink})}
    for(const r of s.rest){d.rect(X+r.x*k+.6,Yy+r.y*k+.6,r.l*k-1.2,r.a*k-1.2,{stroke:'#3558cc',lw:.4,dash:true});if(r.l*k>24&&r.a*k>6)d.text(X+(r.x+r.l/2)*k,Yy+(r.y+r.a/2)*k+1,`Sobra ${r.l} × ${r.a}`,8,{align:'c',color:'#3558cc'})}
  }}
  const dr=drillRows(Q);let y=999;for(const o of dr){if(y>190){d.page();d.text(12,14,'Perforado de puertas',16,{b:true});d.text(12,20,'Hojas: alto × ancho. Medidas en mm desde el borde inferior, o desde el izquierdo si se indica, al centro de la cazoleta. La distancia al otro borde, según la ficha.',9,{color:'#565d78'});y=32}
    d.text(12,y,`N.º ${o.id}`,12,{b:true});d.text(34,y,`${o.n} hoja${o.n>1?'s':''} de ${o.L} × ${o.A}, ${sideOf(o)}`,11);d.text(285,y,`A ${joinY(o.pos)}${fromOf(o)}`,12,{b:true,align:'r'});
    d.text(34,y+5,d.fit(`${named(o.it)}. ${HG(o.hg).name}, ${MOUNT[o.mt][0]}, Ø${HG(o.hg).cup}`,9,false,240),9,{color:'#565d78'});d.line(12,y+8.5,285,y+8.5,.15,'#c9cddd');y+=15}
  return d.bytes();
}
// Dibujo 3D de un paso, en blanco y con números, para el PDF
function shot(i,step,W,H,noF){
  const s=J.items[i],r=RS[i],A=seqSteps(s,r),E=r.ext;P3??=new Vista3D(document.createElement('canvas'));P3.cv.width=W;P3.cv.height=H;P3.gl.viewport(0,0,W,H);P3.bg=[1,1,1];P3.edge=.55;
  const L=pieces(s,r,{put:b=>({x:b.x,y:b.y+(step<0?r.lg:0),z:b.z,piv:null}),inst:true,noF,ids:pids(i),steps:step<0?null:A,step}),v=[[(E.x0+E.x1)/2,(E.y1+r.lg)/2,E.d/2],Math.hypot(E.x1-E.x0,E.y1+r.lg,E.d)/2,{a:A[step]?.back?Math.PI-.6:.6,p:A[step]?.up?.7:.28,r:step>0?1.12:.95}];if(A[step]?.box){const q=boxView(r,A[step]);v[0]=q.c;v[1]=q.r;v[2].p=.5;v[2].r=.95}
  P3.build(L);P3.render(...v);return{url:P3.cv.toDataURL('image/jpeg',.82),W,H,m:marks3(P3,L,v,W,H,25)};
}
function armadoPdf(list){
  const d=new Pdf(),gray='#565d78';let first=true;
  const pic=(g,x,y,w)=>{const k=w/g.W;d.image(g.url,g.W,g.H,x,y,w,g.H*k);d.rect(x,y,w,g.H*k,{stroke:'#c9cddd',lw:.2});for(const m of g.m){d.rect(x+(m.x-m.w/2)*k,y+(m.y-m.h/2)*k,m.w*k,m.h*k,{fill:'#ffd23f',stroke:'#141a33',lw:.15});d.text(x+m.x*k,y+m.y*k+25*k*.36,String(m.id),25*k*72/25.4,{b:true,align:'c'})}};
  for(const i of list){
    const s=J.items[i],r=RS[i],A=seqSteps(s,r),ids=pids(i),E=r.ext,h=r.hw,foot=()=>d.text(105,290,`${named(i)}, ${J.name}. ${today()}`,8,{align:'c',color:gray});if(!first)d.page();first=false;
    d.text(15,20,d.fit(`Guía de armado: ${s.name}`,18,true,180),18,{b:true});d.text(15,27,d.fit(`${J.mon.pl.length>1?codes(i).join(', ')+'. ':''}${E.x1-E.x0} × ${E.y1+r.lg} × ${Math.round(E.d)} mm${r.lg?', con patas':''}.${s.q>1?` Armar ${s.q} iguales.`:''} Secuencia: ${MODES[seqOf(s)][0].toLowerCase()}.`,11,false,180),11,{color:gray});
    pic(shot(i,-1,900,600),30,32,150);let y=139;const hs=[`unos ${h.screw} tornillos`,...Object.entries(h.ht).map(([k,n])=>{const[a,m]=k.split('|');return`${n} bisagras ${HG(a).name}, ${MOUNT[m][0]}s`}),...Object.entries(h.slide).map(([l,n])=>`${n} par${n>1?'es':''} de correderas de ${l} mm`),h.leg&&`${h.leg} patas de ${r.lg} mm`,h.ls&&`${h.ls} tornillos para las patas`,h.pin&&`${h.pin} soportes de repisa`,h.pull&&`${h.pull} agarradera${h.pull>1?'s':''}`,h.push&&`${h.push} pulsador${h.push>1?'es':''}`,h.lift&&`${h.lift} pistón o elevador`,h.stay&&`${h.stay} compás con freno`,h.rod&&`${h.rod} barra con soportes`].filter(Boolean),hl=d.wrap(`Herrajes por mueble: ${hs.join(', ')}.`,10,180);
    for(const l of hl){d.text(15,y,l,10);y+=4.8}y+=4;
    const col=[15,32,118,140,195],head=()=>{d.text(col[0],y,'N.º',9,{color:gray});d.text(col[1],y,'Pieza',9,{color:gray});d.text(col[3],y,'Cantidad',9,{align:'r',color:gray});d.text(col[4],y,'Largo × ancho',9,{align:'r',color:gray});y+=2;d.line(15,y,195,y,.3);y+=5};head();
    for(const p of ids.values()){if(y>276){foot();d.page();y=20;head()}d.text(col[0],y,String(p.id),11,{b:true});d.text(col[1],y,p.name,10.5);d.text(col[3],y,String(p.q/s.q),10.5,{align:'r'});d.text(col[4],y,`${mm(p.cL)} × ${mm(p.cA)}`,10.5,{b:true,align:'r'});d.line(15,y+2,195,y+2,.1,'#c9cddd');y+=6}foot();
    if(seqOf(s)==='free'){ // sin orden: el interior con números y una lista para marcar
      const U=unitsOf(s,r);d.page();d.text(15,20,'Interior, sin puertas ni frentes',13,{b:true});pic(shot(i,-1,900,600,true),30,25,150);y=134;d.text(15,y,'Marca lo que vas colocando',13,{b:true});y+=8;
      for(const u of U){if(y>280){foot();d.page();y=20}d.rect(15,y-3.6,4.4,4.4,{stroke:'#141a33',lw:.3});d.text(24,y,u.ks.map(k=>ids.get(k).id).join(', '),11,{b:true});d.text(52,y,u.name+(u.at?`, ${u.at}`:''),10.5);y+=6.6}foot();
    }
    const pc=st=>st.un.length||st.box;let slot=3;A.forEach((st,n)=>{ // tres pasos por hoja, y más alto si el texto es largo
      const tx=st.tx.map(t=>d.wrap(t,9.5,pc(st)?76:180)),need=Math.max(pc(st)?70:0,14+tx.reduce((a,t)=>a+t.length*4.3+1.6,0)+(pc(st)?12:0));if(slot===3||y+need>280){if(slot!==3)foot();d.page();y=15;slot=0}
      d.text(15,y+5,`${n+1}. ${st.t}`,13,{b:true});const top=y+9;if(pc(st))pic(shot(i,n,760,560),15,top,94);let yy=top+4;const X=pc(st)?115:15;for(const t of tx){for(const l of t){d.text(X,yy,l,9.5);yy+=4.3}yy+=1.6}
      if(pc(st)){const c=new Map();for(const b of r.boxes)if(b.k&&inS(st,b))c.set(b.k,(c.get(b.k)||0)+1);for(const l of d.wrap('Piezas: '+[...c].map(([k,q])=>`n.º ${ids.get(k).id} (${q})`).join(', '),9.5,76)){d.text(X,yy+1,l,9.5,{b:true});yy+=4.3}}
      y=Math.max(yy,pc(st)?top+70:0)+5;d.line(15,y,195,y,.15,'#c9cddd');y+=4;slot++});foot();
  }
  return d.bytes();
}
// Dibuja una pared en el PDF; hi = mueble resaltado (los demás quedan en blanco)
function pdfWall(d,w,x,y,W,H,hi){
  const E=setExt(w),k=Math.min(W/E.x1,H/E.y1),X=x+(W-E.x1*k)/2,Yb=y+H,U=onWall(w);if(J.mon.walls[w].w)d.rect(X,Yb-E.y1*k,J.mon.walls[w].w*k,E.y1*k,{fill:'#f1f2f8'});
  for(const u of U){const dx=u.p.x-u.E.x0,rc=(b,c,lw=.1)=>d.rect(X+(b.x+dx)*k,Yb-(b.y+u.p.y+u.r.lg+b.h)*k,b.w*k,b.h*k,{fill:c,stroke:'#141a33',lw});
    if(hi){rc({x:u.E.x0,y:-u.r.lg,w:u.w,h:u.h},u.p===hi?'#ffd23f':'#ffffff',.25);continue}
    for(const b of u.r.legs)rc(b,LEGC);rc({x:0,y:0,w:u.s.W,h:u.s.H},'#8d8f99');u.r.boxes.filter(b=>b.mat==='b'&&b.slide===undefined).sort((a,b)=>a.z+a.d-b.z-b.d).forEach(b=>rc(b,M(u.s.cb).color));
    for(const b of u.r.boxes)if(b.mat==='l')rc(b,M(u.s.cl||u.s.cf).color);for(const b of u.r.boxes)if(b.mat==='f'){rc(b,M(u.s.cf).color);if(!b.nopull)rc(handle(b,u.s.H),dark(M(u.s.cf).color)?'#e9e9ec':'#22252e',.05)}}
  return{X,Yb,k,E,U};
}
function guidePdf(){
  const d=new Pdf(297,210);let first=true,gray='#565d78';
  J.mon.walls.forEach((w,i)=>{
    if(!onWall(i).length)return;if(!first)d.page();first=false;
    d.text(12,14,d.fit(`Guía de montaje: ${w.name}`,16,true,190),16,{b:true});d.text(285,14,today(),10,{align:'r'});d.text(12,20,d.fit(`${J.name}${J.client?`, ${J.client.split('\n')[0]}`:''}. Medidas en mm, vista de frente.`,9.5,false,270),9.5,{color:gray});
    const g=pdfWall(d,i,24,27,249,92),{X,Yb,k,E,U}=g;d.line(X-4,Yb,X+E.x1*k+4,Yb,.5);
    for(const u of U){const t=code(u.p),cx=X+(u.p.x+u.w/2)*k,cy=Yb-(u.p.y+u.h/2)*k,s=Math.max(8,Math.min(20,u.w*k*1.1,u.h*k*1.6)),tw=d.width(t,s,true)+3,th=s*.42+1.6;d.rect(cx-tw/2,cy-th/2,tw,th,{fill:'#ffd23f',stroke:'#141a33',lw:.25});d.text(cx,cy+s*.125,t,s,{b:true,align:'c'})}
    for(const[a,b,h]of floorRow(U,E.x1)){const c=h?'#8a90a8':'#141a33';d.line(X+a*k,Yb+4,X+b*k,Yb+4,.25,c);for(const v of[a,b])d.line(X+v*k,Yb+2.5,X+v*k,Yb+5.5,.25);const t=String(Math.round(b-a));if((b-a)*k>d.width(t,9)+1)d.text(X+(a+b)/2*k,Yb+9,t,9,{align:'c',color:c})}
    d.text(X+E.x1*k/2,Yb+14,`Total ${Math.round(E.x1)}`,10,{b:true,align:'c'});for(const v of[...new Set(U.filter(u=>u.p.y>=1).map(u=>Math.round(u.p.y)))]){d.line(X-6,Yb-v*k,X,Yb-v*k,.25);d.text(X-7,Yb-v*k+1.2,String(v),9,{align:'r'})}
    let y=143;const head=()=>{[[12,'Mueble'],[78,'Nombre'],[150,'Ancho × alto × fondo'],[206,'Desde izq.'],[232,'Desde piso'],[258,'Peso aprox.']].forEach(([x,t])=>d.text(x===12?12:x-46,y,x===12?'N.º':t,9,{color:gray}));d.text(285,y,'Colocado',9,{align:'r',color:gray});y+=2;d.line(12,y,285,y,.3);y+=6};head();
    for(const u of byPlace(U)){if(y>196){d.page();y=20;head()}
      d.text(12,y,code(u.p),13,{b:true});d.text(32,y,d.fit(u.s.name,11,false,68),11);d.text(104,y,`${u.w} × ${u.h} × ${Math.round(u.d)}`,11);d.text(160,y,String(Math.round(u.p.x)),12,{b:true});d.text(186,y,u.p.y<1?'Al piso':String(Math.round(u.p.y)),12,{b:true});d.text(212,y,`${weight(u)} kg`,11);d.rect(276,y-4,5,5,{stroke:'#141a33',lw:.3});d.line(12,y+3,285,y+3,.1,'#c9cddd');y+=8.5}
    if(U.some(u=>u.p.y>=1)){if(y>198){d.page();y=20}d.text(12,Math.min(204,y+1),'Muebles colgados: usar anclajes para el tipo de muro y para el peso del mueble cargado. El peso indicado es vacío y sin herrajes.',9,{color:gray})}
  });
  return d.bytes();
}
function tagsPdf(){ // ocho rótulos de 105 × 74 por hoja A4
  const d=new Pdf();let i=0;
  J.mon.walls.forEach((w,wi)=>{for(const u of byPlace(onWall(wi))){const n=i++%8;if(i>1&&!n)d.page();const x=(n%2)*105,y=Math.floor(n/2)*74;d.rect(x,y,105,74,{stroke:'#c9cddd',lw:.15});
    d.text(x+7,y+22,code(u.p),46,{b:true});d.text(x+98,y+12,d.fit(w.name,12,true,45),12,{b:true,align:'r'});d.text(x+98,y+18,d.fit(J.name,9,false,45),9,{align:'r',color:'#565d78'});d.text(x+7,y+31,d.fit(u.s.name,13,true,91),13,{b:true});
    d.text(x+7,y+37,`${Math.round(u.p.x)} mm desde la izquierda, ${u.p.y<1?'en el piso':`a ${Math.round(u.p.y)} mm del piso`}`,10);d.text(x+7,y+42,`${u.w} × ${u.h} × ${Math.round(u.d)} mm, unos ${weight(u)} kg`,9,{color:'#565d78'});
    const g=pdfWall(d,wi,x+7,y+46,91,22,u.p);d.line(x+7,g.Yb,x+98,g.Yb,.3)}});
  return d.bytes();
}
function quotePdf(){
  const{Q,C}=plan(),b=G.biz,d=new Pdf(),L=18,Rr=192,gray='#565d78';let y=18;
  if(b.logo){const k=Math.min(48/b.logo.w,22/b.logo.h);d.image(b.logo.d,b.logo.w,b.logo.h,L,y-4,b.logo.w*k,b.logo.h*k)}
  const tx=b.logo?L+54:L;d.text(tx,y+2,d.fit(b.name||'Presupuesto',15,true,70),15,{b:true});let yy=y+7;for(const l of d.wrap(b.info,9,70).slice(0,5)){if(l)d.text(tx,yy,l,9,{color:gray});yy+=4}
  d.text(Rr,y+2,b.name?'Presupuesto':'',15,{b:true,align:'r'});let y2=y+8;for(const l of[J.num&&`N.º ${J.num}`,today(),`Válido por ${b.valid} días`].filter(Boolean)){d.text(Rr,y2,d.fit(l,9.5,false,60),9.5,{align:'r'});y2+=4.6}
  y=Math.max(yy,y2,y+24)+6;if(J.client){d.text(L,y,'Cliente',9,{color:gray});y+=5;for(const l of d.wrap(J.client,11,170).slice(0,4)){d.text(L,y,l,11);y+=5}y+=2}
  d.text(L,y+3,d.fit(J.name,13,true,170),13,{b:true});y+=8;
  J.items.forEach((s,i)=>{
    if(y>232){d.page();y=20}d.line(L,y,Rr,y,.2,'#c9cddd');const bx=Q.items[i].boxes,E=Q.items[i].ext,lg=Q.items[i].lg,k=Math.min(44/(E.x1-E.x0),36/(E.y1+lg)),X=L+(44-(E.x1-E.x0)*k)/2-E.x0*k,Yb=y+40-lg*k,rc=(o,c)=>d.rect(X+o.x*k,Yb-(o.y+o.h)*k,o.w*k,o.h*k,{fill:c,stroke:'#141a33',lw:.1}),cb=M(s.cb).color,cf=M(s.cf).color;
    Q.items[i].legs.forEach(o=>rc(o,LEGC));d.rect(X,Yb-s.H*k,s.W*k,s.H*k,{fill:'#8d8f99'});bx.filter(o=>o.mat==='b'&&o.slide===undefined).sort((p,q)=>p.z+p.d-q.z-q.d).forEach(o=>rc(o,cb));bx.filter(o=>o.mat==='l').forEach(o=>rc(o,M(s.cl||s.cf).color));bx.filter(o=>o.mat==='f').forEach(o=>{rc(o,cf);if(o.nopull)return;const h=handle(o,s.H);d.rect(X+h.x*k,Yb-(h.y+h.h)*k,Math.max(.35,h.w*k),Math.max(.35,h.h*k),{fill:dark(cf)?'#e9e9ec':'#22252e'})});
    const zs=s.cols.flatMap(c=>c.zones),sm=f=>zs.reduce((a,q)=>a+f(q),0),nd=sm(q=>q.k==='door'?q.d:0),nc=sm(q=>q.k==='drawer'?q.n:q.k==='door'?q.i:0),ns=sm(q=>q.k==='drawer'?0:q.s),nb=sm(q=>q.k!=='drawer'&&q.rod?1:0),pl=(n,a,p)=>n&&`${n} ${n>1?p:a}`;
    d.text(68,y+9,d.fit(s.name,12,true,78),12,{b:true});const inf=[`${s.q>1?`${s.q} unidades, `:''}${E.x1-E.x0} × ${E.y1+lg} × ${s.D+(G.hw.door==='inset'||!nd&&!zs.some(q=>q.k==='drawer')?0:s.t)} mm (ancho, alto, fondo)`,`Melamina de ${s.t} mm: ${M(s.cb).name}${s.cf!==s.cb&&bx.some(o=>o.mat==='f')?`, frentes en ${M(s.cf).name}`:''}`,[pl(nd,'puerta','puertas')&&pl(nd,'puerta','puertas')+(zs.filter(q=>q.k==='door').every(q=>HG(q.hg).soft)?' con cierre suave':''),pl(nc,'cajón','cajones'),pl(ns,'repisa móvil','repisas móviles'),pl(nb,'barra para colgar','barras para colgar'),(s.ll||s.lr||s.lt)&&'forro exterior'+((s.cl||s.cf)!==s.cf?` en ${M(s.cl).name}`:'')].filter(Boolean).join(', ')];
    let yl=y+15;for(const t of inf)for(const l of t?d.wrap(t,9.5,86):[]){d.text(68,yl,l,9.5,{color:gray});yl+=4.6}
    d.text(Rr,y+9,money(C.rows[i].sale),12,{b:true,align:'r'});y+=44});
  if(y>235){d.page();y=20}d.line(L,y,Rr,y,.2,'#c9cddd');y+=7;const row=(t,v,o={})=>{d.text(130,y,t,o.s||10.5,{b:o.b});d.text(Rr,y,money(v),o.s||10.5,{b:o.b,align:'r'});y+=o.s?9:6};
  if(J.extra){d.text(L,y,'Transporte e instalación',10.5);d.text(Rr,y,money(J.extra),10.5,{align:'r'});y+=8}
  if(b.tax){row('Subtotal',C.sub);row(`${b.taxn} ${fmt(b.tax,b.tax%1?1:0)} %`,C.tax);y+=2}row('Total',C.total,{b:true,s:15});
  if(b.terms){y+=4;const ls=d.wrap(b.terms,9.5,174);if(y+8+ls.length*4.6>285){d.page();y=20}d.text(L,y,'Condiciones',10.5,{b:true});y+=5.5;for(const l of ls){d.text(L,y,l,9.5);y+=4.6}}
  return d.bytes();
}

// ---------- Acciones ----------
function addShelf(q){
  if(q.s>=12)return;if(!q.s||q.sp.length!==q.s){q.s++;q.sp=[];return}
  const h=zone().h1,ed=[-S.t,...q.sp,h];let b=0;for(let i=1;i<=q.s;i++)if(ed[i+1]-ed[i]>ed[b+1]-ed[b])b=i;
  q.sp.splice(b,0,Math.round((ed[b]+ed[b+1])/2));q.s++;
}
const goto=i=>{sel={c:0,z:0};J.cur=i};
const A={ // cambian el diseño: se pueden deshacer
  delS(c,q,v){if(q.sp.length===q.s)q.sp.splice(v,1);q.s--},even(c,q){q.sp=[]},
  addS(c,q){if(q.k==='drawer')c.zones.splice(sel.z,0,Z('open',{s:1}));else addShelf(q)},
  addP(c,q){if(q.k==='drawer')c.zones.splice(sel.z,0,Z('door'));else{q.k='door';if(q.dir==='side')q.d=R.cols[sel.c].w>600?2:1}},
  addC(c,q){if(q.k==='drawer'){q.n=Math.min(10,q.n+1);if(q.h)q.h+=160}else{const h=zone().h,nh=Math.min(200,Math.max(100,Math.round((h-S.t)/2)));c.zones.splice(sel.z+1,0,Z('drawer',{h:nh,n:1}));if(q.h)q.h=Math.max(60,h-nh-S.t);sel.z++}},
  addD(){if(S.cols.length<8){S.cols.splice(sel.c+1,0,{w:0,zones:[Z('open')]});sel={c:sel.c+1,z:0}}},
  split(c,q){if(c.zones.length<10){const f=zone().h-S.t,h=Math.floor(f/2);c.zones.splice(sel.z+1,0,Z('open',{h}));if(q.h)q.h=f-h}},
  up(c){c.zones.splice(sel.z-1,0,c.zones.splice(sel.z,1)[0]);sel.z--},down(c){c.zones.splice(sel.z+1,0,c.zones.splice(sel.z,1)[0]);sel.z++},
  delZ(c){c.zones.splice(sel.z,1)},delC(){S.cols.splice(sel.c,1)},dupC(c){if(S.cols.length<8)S.cols.splice(sel.c+1,0,structuredClone(c))},
  dir(c,q,v){if(v!==q.dir)noTr(q);q.dir=v;q.i=0;q.ih=0;q.d=v==='side'&&R.cols[sel.c].w>600?2:1},
  k(c,q,v){if(v!==q.k)noTr(q);q.k=v;if(v==='door'&&q.dir==='side')q.d=R.cols[sel.c].w>600?2:1},d(c,q,v){q.d=+v},side(c,q,v){q.side=v},
  's+'(c,q){addShelf(q)},'s-'(c,q){if(q.s){if(q.sp.length===q.s)q.sp.pop();q.s--}},'i+'(c,q){q.i=Math.min(8,q.i+1)},'i-'(c,q){q.i=Math.max(0,q.i-1);if(!q.i)q.ih=0},'n+'(c,q){q.n=Math.min(10,q.n+1)},'n-'(c,q){q.n=Math.max(1,q.n-1)},
  top(c,q,v){S.top=v},bot(c,q,v){S.bot=v},dl(c,q,v){S.dl=v},db(c,q,v){S.db=v},djAll(){for(const s of J.items)for(const k of['dl','db','dr'])s[k]=S[k];note='Cajones cambiados en todos los muebles.'},
  sup(c,q,v){ // entre zócalo y patas se conserva el alto total: el cuerpo gana o pierde lo que medía el apoyo
    const was=S.pat?'p':S.z?'z':'n';if(v===was)return;if(was==='z')S.zp=S.z;
    if(v==='p'){if(was==='z'){S.ph=clamp(S.z,LIM['S.ph']);S.H=clamp(S.H-S.ph,LIM['S.H'])}S.z=0;S.pat=true}
    else{if(was==='p'&&v==='z'){S.z=clamp(S.ph,LIM['S.z']);S.H=clamp(S.H+S.z,LIM['S.H'])}else S.z=v==='z'?S.zp||70:0;S.pat=false;S.tot=0}},hm(c,q,v){S.tot=v==='t'?S.H+S.ph:0},tp(c,q,v){q.tp=v;q.ty=0},tq(c,q,v){q.tq=v;q.tx=0},to(c,q,v){q.to=v},trNo(c,q){noTr(q)},trAll(c,q){for(const z of likeTr(q))for(const k of TR)z[k]=q[k];note='Agarraderas cambiadas en todo el mueble.'},item(c,q,v){goto(+v)},
  addW(){J.mon.walls.push({name:`Pared ${J.mon.walls.length+1}`,w:0});mw=J.mon.walls.length-1;OPEN.par=true},
  delW(){J.mon.walls.splice(mw,1);let x=Math.max(0,...onWall(0).map(u=>u.p.x+u.w));for(const p of J.mon.pl)if(p.w===mw){const u=unit(p);p.w=0;if(mw){p.x=x;x+=u.w}}else if(p.w>mw)p.w--;mw=0},
  mto(c,q,v){const u=unit(curU());u.p.x=Math.max(0,...onWall(+v).filter(o=>(o.p.y<1)===(u.p.y<1)).map(o=>o.p.x+o.w));u.p.w=mw=+v},
  mfloor(){curU().y=0},mhang(){curU().y=1400},
  mtidy(){for(const row of[0,1]){const U=onWall().filter(u=>(u.p.y>=1)==row).sort((a,b)=>a.p.x-b.p.x);let last=[];for(const u of U){const near=last.filter(o=>o.p.y<u.p.y+u.h-1&&u.p.y<o.p.y+o.h-1);u.p.x=last.length?Math.max(U[0].p.x,...near.map(o=>o.p.x+o.w)):u.p.x;last.push(u)}}},
  mnum(){let c=0;J.mon.walls.forEach((w,i)=>{for(const u of byPlace(onWall(i)))u.p.c=++c})},
  bring(c,q,v){const[a,b]=v.split('.'),L=saved[Object.keys(saved)[a]]?.items||[];for(const s of b==='*'?L:[L[+b]])if(s&&J.items.length<40){const n=cleanS(s);delete n.id;J.items.push(n)}note='Añadido al final de la primera pared. Arrástralo a su sitio.';mw=0;refresh();const p=J.mon.pl[J.mon.pl.length-1];if(p)mk=pkey(p)},addI(c,q,v){adding=false;if(J.items.length<40){const s=preset(v);s.t=S.t;s.b=S.b;for(const k of['dl','db','dr'])s[k]=S[k];for(const k of['cb','cf'])if(!G.mats.some(m=>m.id===s[k]))s[k]=S[k];if(J.items.some(x=>x.name===v))s.name=`${v} ${J.items.filter(x=>x.name.startsWith(v)).length+1}`;J.items.push(s);goto(J.items.length-1)}},
  dupI(){if(J.items.length<40){const s=structuredClone(S);delete s.id;s.name=(s.name+' copia').slice(0,50);J.items.splice(J.cur+1,0,s);J.cur++}},delI(){J.items.splice(J.cur,1);goto(Math.max(0,J.cur-1))},
  seqM(c,q,v){const was=seqOf(S);setSeq(v);noF=false;if(v==='own'&&(was!=='own'||!S.seq.o.length))sed=true},seqAll(){for(const s of J.items)s.seq={m:seqOf(S),o:s.seq?.o||[],ok:s.seq?.ok||[]};note='Secuencia aplicada a todos los muebles.'},
  sqA(c,q,v){S.seq.o=S.seq.o.filter(k=>k!==v);S.seq.o.push(v);pk=null},sqX(c,q,v){S.seq.o=S.seq.o.filter(k=>k!==v)},sqV(){S.seq.o=[]},
  sqU(c,q,v){const o=S.seq.o,i=o.indexOf(v);if(i>0)[o[i-1],o[i]]=[o[i],o[i-1]]},sqD(c,q,v){const o=S.seq.o,i=o.indexOf(v);if(i>=0&&i<o.length-1)[o[i+1],o[i]]=[o[i],o[i+1]]},
  okA(c,q,v){S.seq.ok=[...new Set([...S.seq.ok,v])];pk=null},okX(c,q,v){S.seq.ok=S.seq.ok.filter(k=>k!==v)},okV(){S.seq.ok=[]},thaw(){J.frozen=null}
};
const expJ=J=>{const ids=new Set(J.items.flatMap(s=>[s.cb,s.cf,s.cl]));give(fname(J.name)+'.json',JSON.stringify({v:2,app:APP,J:{...J,frozen:null},mats:G.mats.filter(m=>ids.has(m.id)),hinges:G.hinges.filter(h=>J.items.some(s=>s.cols.some(c=>c.zones.some(q=>q.hg===h.id))))}))};
const top=i=>requestAnimationFrame(()=>$(i)?.scrollIntoView());let imgFor=null;
const wipe=()=>{hist=[];hi=-1};
const B={ // no pasan por deshacer
  adding(){adding=!adding;panel()},mwall(v){mw=+v;const u=onWall()[0];if(u)mk=pkey(u.p);draw();if(is3)build3();panel()},mpick(v){mk=v;mw=curU().w;draw();if(is3)build3();panel();$('panel').scrollTop=0},medit(){J.cur=unit(curU()).i;sel={c:0,z:0};refresh();setTab('d')},
  noF(){noF=!noF;build3();panel()},sqE(){sback=null;sed=true;pk=null;S.seq.o=orderOf(S,R,'own',S.seq.o).slice(0,S.seq.o.length);build3();panel();$('panel').scrollTop=0},sqOk(){sed=false;pk=null;noF=false;commit();build3();panel();$('panel').scrollTop=0},
  goSeq(){if(tab!=='m')setTab('m');if(ms!=='a')setMs('a');OPEN.seq=true;if(!is3)go3();panel();top('s-seq')},ms(v){setMs(v)},armI(v){sed=false;pk=null;J.cur=+v;sel={c:0,z:0};stp=-1;shown=null;refresh();syncView();panel()},stepB(){setStep(stp-1)},stepF(){setStep(stp+1)},stepG(v){setStep(+v)},
  armPdf(v){J.mon.fix=true;commit();const L=v==='*'?J.items.map((x,i)=>i):[J.cur];showPdf(fname(v==='*'?J.name:S.name)+' guia de armado.pdf',()=>armadoPdf(L))},
  mguide(){J.mon.fix=true;commit();showPdf(fname(J.name)+' guia de montaje.pdf',()=>guidePdf())},mtags(){J.mon.fix=true;commit();showPdf(fname(J.name)+' rotulos.pdf',()=>tagsPdf())},
  async upd(){
    const m=t=>{if($('updmsg'))$('updmsg').textContent=t};if(!reg){m('Este navegador no guarda la app; recarga la página para tener la última versión.');return}
    if(!navigator.onLine){m('Sin conexión. Vuelve a intentarlo cuando tengas internet.');return}
    m('Buscando…');
    try{await reg.update();if(reg.installing||reg.waiting){m('Descargando la actualización…');return}
      if(await pending())return;const t=await(await fetch('version.js?'+Date.now(),{cache:'no-store'})).text();
      m(t.includes(VERSION)?`Ya tienes la última versión, la ${APP}.`:'Hay una versión nueva, pero todavía se está publicando. Prueba en unos minutos.')
    }catch{m('No se pudo comprobar. Revisa tu conexión.')}},
  apply(){applyUpd()},askback(){back=true;panel()},noback(){back=false;panel()},goback(){goBack()},lab(v){lab=v;panel()},goM(){OPEN.mats=true;tab='g';em=S.cf;note='';panel();top('s-mats')},goB(){OPEN.biz=true;tab='g';note='';panel();top('s-biz')},
  toHome(){location.hash='inicio';showHome(true)},
  imp(){$('file').click()},exp(){expJ(J)},
  async backup(){keep();if(await give('Copia del taller.json',JSON.stringify({v:2,app:APP,J,G,saved}))){try{localStorage.setItem(CKEY,Date.now())}catch{}}},csv(){give(fname(J.name)+' cortes.csv','\ufeff'+list(';'))},
  labels(){J.mon.fix=true;commit();showPdf(fname(J.name)+' etiquetas.pdf',()=>labelsPdf())},pdfcut(){showPdf(fname(J.name)+' plano de corte.pdf',()=>cutPdf())},quote(){showPdf(fname(J.name)+' presupuesto.pdf',()=>quotePdf())},
  async copy(){try{await navigator.clipboard.writeText(list('\t'));note='Lista copiada. Puedes pegarla en una hoja de cálculo.'}catch{note='No se pudo copiar.'}panel()},
  ed(v){em=em===v?null:v;note='';panel()},addM(){const m=mat(uid(),'Melamina nueva','#d8d2c6',false),l=G.mats[G.mats.length-1];m.SL=l.SL;m.SA=l.SA;G.mats.push(m);em=m.id;note='';panel();store();const e=$(`i-M-${m.id}-name`);e.focus();e.select()},
  delM(v){if(G.mats.length>1&&!used(v)){G.mats=G.mats.filter(m=>m.id!==v);G.off=G.off.filter(o=>o.mat!==v);em=null;refresh();panel();store()}},
  tex(v){imgFor=v;$('img').click()},logo(){imgFor='logo';$('img').click()},nologo(){G.biz.logo=null;panel();store()},
  notex(v){M(v).tex='';refresh();panel();store()},turn(v){const m=M(v),i=IMG.get(m.id)?.img;if(!i?.naturalWidth)return;m.tex=toJpeg(i,512,512,true);[m.tw,m.th]=[Math.round(clamp(m.th,LIM['M.tw'])),m.tw];refresh();panel();store()},
  eh(v){eh=eh===v?null:v;panel()},addH(){const h=hin(uid(),'Bisagra nueva',110,15,22);G.hinges.push(h);eh=h.id;panel();store();const e=$(`i-H-${h.id}-name`);e.focus();e.select()},
  delH(v){if(G.hinges.length>1&&!usedH(v)){G.hinges=G.hinges.filter(h=>h.id!==v);eh=null;refresh();panel();store()}},
  addO(){const g=k=>Math.round(parseFloat($('o-'+k).value.replace(',','.'))||0),o={id:uid(),mat:$('o-mat').value,t:g('t'),l:g('l'),a:g('a'),q:g('q')||1};if(o.t>0&&o.l>=50&&o.a>=50){G.off.push(o);note=''}else note='Escribe el espesor, el largo y el ancho del retazo.';const y=$('panel').scrollTop;panel();$('panel').scrollTop=y;store()},
  delO(v){G.off.splice(v,1);panel();store()},
  cutdone(){const{Q,P}=plan();for(const g of P)for(const s of g.sheets){if(s.off){const o=G.off.find(o=>o.id===s.off);if(o&&--o.q<1)G.off.splice(G.off.indexOf(o),1)}for(const r of s.rest){const e=G.off.find(o=>o.mat===g.mat&&o.t===g.th&&o.l===r.l&&o.a===r.a);e?e.q++:G.off.push({id:uid(),mat:g.mat,t:g.th,l:r.l,a:r.a,q:1})}}
    J.upd=Date.now();J.frozen={P,sig:Q.sig,date:today()};wipe();act();note='Retazos actualizados.';panel()}
};
// ---------- Página principal ----------
// Cada proyecto tiene una clave fija (key); en 'saved' se guarda por su nombre, que no se repite. El abierto se guarda solo al salir de él.
let hf='all',hq='',hopen='',hdel='',fromHome=false;const HASH='#editar',CKEY='taller-melamina-copia';
function put(j){
  for(const n in saved)if(saved[n].key===j.key)delete saved[n];
  const base=j.name.slice(0,54);let n=j.name;for(let i=2;Object.hasOwn(saved,n);i++)n=`${base} ${i}`;j.name=n;saved[n]=structuredClone(j);
}
function keep(){if(!J.demo)put(J)}
const allP=()=>{const L=Object.values(saved).filter(j=>j.key!==J.key);if(!J.demo)L.push(J);return L.sort((a,b)=>b.upd-a.upd)};
const placed=j=>j.mon?j.mon.pl.filter(p=>p.ok).length:0,total=j=>j.items.reduce((a,s)=>a+s.q,0),isDone=j=>j.done??(placed(j)>0&&placed(j)>=total(j));
const status=j=>isDone(j)?['fin','Terminado']:placed(j)?['mon',`Montaje: ${placed(j)} de ${total(j)}`]:j.frozen?['cor','Cortado']:['dis','En diseño'];
const when=t=>{if(!t)return'';const d=new Date(t),n=new Date(),k=Math.round((new Date(n.getFullYear(),n.getMonth(),n.getDate())-new Date(d.getFullYear(),d.getMonth(),d.getDate()))/864e5);return k<=0?'hoy':k===1?'ayer':k<7?`hace ${k} días`:d.toLocaleDateString('es',{day:'numeric',month:'short',year:d.getFullYear()===n.getFullYear()?undefined:'numeric'})};
// Dibujo de frente en miniatura: todos los muebles de la primera pared
function thumb(items,mon){
  const C=items.map(s=>calc(s,G.hw,G.hinges)),pl=mon?.pl.filter(p=>p.w===0&&items.some(s=>s.id===p.id)),L=[];let x=0;
  if(pl?.length)for(const p of pl){const i=items.findIndex(s=>s.id===p.id);L.push([i,p.x-C[i].ext.x0,p.y])}else items.forEach((s,i)=>{for(let k=0;k<Math.min(s.q,6);k++){L.push([i,x-C[i].ext.x0,0]);x+=C[i].ext.x1-C[i].ext.x0}});
  let X0=1e9,X1=0,Y1=0,o='';for(const[i,a,b]of L){const E=C[i].ext;X0=Math.min(X0,a+E.x0);X1=Math.max(X1,a+E.x1);Y1=Math.max(Y1,b+E.y1+C[i].lg)}
  for(const[i,a,b]of L){const s=items[i],r=(q,f)=>o+=`<rect x="${(q.x+a-X0).toFixed(1)}" y="${(Y1-q.y-b-C[i].lg-q.h).toFixed(1)}" width="${q.w.toFixed(1)}" height="${q.h.toFixed(1)}" fill="${f}"/>`;
    for(const q of C[i].legs)r(q,LEGC);r({x:0,y:0,w:s.W,h:s.H},mix(M(s.cb).color,'#000000',.4));for(const q of C[i].boxes)if(q.mat==='b'&&q.slide===undefined)r(q,M(s.cb).color);for(const q of C[i].boxes)if(q.mat==='l')r(q,M(s.cl||s.cf).color);
    for(const q of C[i].boxes)if(q.mat==='f'){r(q,M(s.cf).color);if(!q.nopull)r(handle(q,s.H),dark(M(s.cf).color)?'#e9e9ec':'#22252e')}}
  return`<svg viewBox="-8 -8 ${X1-X0+16} ${Y1+16}" preserveAspectRatio="xMidYMax meet" aria-hidden="true"><g stroke="#141a33" stroke-opacity=".55" vector-effect="non-scaling-stroke" stroke-width="${Math.max(4,(X1-X0)/260)}">${o}</g></svg>`;
}
const hb=(a,t,v='',o='')=>`<button data-h="${a}" data-v="${esc(v)}" ${o}>${t}</button>`,count=j=>{const n=total(j);return`${n} mueble${n>1?'s':''}`};
const card=j=>{const[c,t]=status(j),open=hopen===j.key,k=j.key;return`<article class="pj"><button class="pjm" data-h="open" data-v="${k}"><span class="th">${thumb(j.items,j.mon)}</span><span class="tx"><b>${esc(j.name)}</b><span>${[j.client&&esc(j.client.split('\n')[0]),count(j),when(j.upd)].filter(Boolean).join(', ')}</span><i class="st ${c}">${t}</i></span></button><button class="more" data-h="more" data-v="${k}" aria-expanded="${open}" aria-label="Más opciones de ${esc(j.name)}">⋯</button>
  ${open?`<div class="ops">${hdel===k?`<p>¿Borrar “${esc(j.name)}”? No se puede recuperar.</p>${hb('del','Sí, borrar',k,'class="red"')}${hb('nodel','No')}`:`${hb('view','Ver en 3D',k)}${hb('go','Guía de armado',k+'|a')}${hb('go','Presupuesto',k+'|p')}${hb('done',isDone(j)?'Volver a en curso':'Marcar terminado',k)}${hb('dup','Duplicar',k)}${canSave()?hb('exp','Descargar',k):''}${hb('askdel','Borrar',k)}`}</div>`:''}</article>`};
function listP(){
  const A=allP(),q=hq.trim().toLowerCase(),L=A.filter(j=>(hf==='all'||(hf==='fin')===isDone(j))&&(!q||(j.name+' '+j.client).toLowerCase().includes(q)));
  return L.length?L.slice(0,60).map(card).join('')+(L.length>60?'<p class="mut">Se muestran los 60 más recientes. Usa el buscador para ver otros.</p>':''):`<p class="none">${!A.length?'Aquí aparecerán tus proyectos. Se guardan solos en este dispositivo.':q?'Ningún proyecto coincide con la búsqueda.':hf==='fin'?'Todavía no hay proyectos terminados. Márcalos en los tres puntos de cada proyecto.':'No hay proyectos en curso.'}</p>`;
}
function home(){
  const A=allP(),fin=A.filter(isDone).length,off=G.off.reduce((a,o)=>a+o.q,0),copy=+(()=>{try{return localStorage.getItem(CKEY)}catch{}})()||0,old=A.length>2&&Date.now()-copy>30*864e5,k=J.key;
  $('home').innerHTML=`<header><div class="in"><h1>Taller de melamina</h1><div class="hero"><button class="pic" data-h="open" data-v="${k}" aria-label="Abrir ${esc(J.name)}">${thumb(J.items,J.mon)}</button><div><p>${J.demo?'Proyecto de ejemplo':isDone(J)?'Último proyecto':'Sigue donde lo dejaste'}</p><h2>${esc(J.name)}</h2><p>${[J.client&&esc(J.client.split('\n')[0]),count(J),status(J)[1].toLowerCase(),!J.demo&&when(J.upd)].filter(Boolean).join(', ')}</p>
    ${hb('open',J.demo?'Explorar el ejemplo':'Seguir diseñando',k,'class="go"')}<div class="acts">${hb('view','Mostrar al cliente',k)}${hb('go','Cortes y etiquetas',k+'|c')}${hb('go','Presupuesto',k+'|p')}${hb('go','Armar e instalar',k+'|a')}</div></div></div></div></header>
  <main class="in">${newV?`<p class="tip">Hay una actualización lista${news[0]?`: versión ${esc(news[0].v)}`:''}. ${hb('shop','Ver cambios','ver')}</p>`:''}${full?'<p class="tip">No queda espacio en este dispositivo: los últimos cambios no se están guardando. Descarga una copia y borra algún proyecto o textura.</p>':''}
  <section><h2>Crear un proyecto</h2><div class="tpl">${['Desde cero',...Object.keys(PRESETS)].map(n=>`<button data-h="new" data-v="${n}"><span class="th">${thumb([blank(n)])}</span>${n}</button>`).join('')}</div></section>
  <section><div class="hd"><h2>Mis proyectos</h2>${hb('file','Abrir archivo')}</div>
  ${A.length?`<div class="flt">${[['all',`Todos (${A.length})`],['cur',`En curso (${A.length-fin})`],['fin',`Terminados (${fin})`]].map(([v,t])=>hb('flt',t,v,`aria-pressed="${hf===v}"`)).join('')}${A.length>5?`<input type="text" id="hq" placeholder="Buscar por nombre o cliente" aria-label="Buscar proyectos" autocomplete="off" value="${esc(hq)}">`:''}</div>`:''}<div id="hlist">${listP()}</div></section>
  <section><h2>Mi taller</h2><div class="shop">${[['mats','Melaminas',`${G.mats.length} en tu lista`],['hin','Bisagras',HG('').name],['caj','Cajones y correderas',SUM.caj()],['ret','Retazos',off?`${off} guardado${off>1?'s':''}`:'Ninguno'],['biz','Presupuesto',G.biz.name||'Pon tu logo y datos'],...(canSave()?[['copia','Copia de seguridad',copy?`Última: ${when(copy)}`:'Todavía ninguna']]:[])].map(([i,t,s])=>`<button data-h="shop" data-v="${i}"${i==='copia'&&old?' class="due"':''}><b>${t}</b><span>${esc(s)}</span></button>`).join('')}</div>
  ${old?'<p class="mut">Tus proyectos están solo en este dispositivo. Descarga una copia para no perderlos.</p>':''}</section></main>`;
}
const blank=n=>n==='Desde cero'?structuredClone({...BASE,name:'Mueble',cols:[{w:0,zones:[Z('open')]}]}):preset(n);
function showHome(on){
  if(on){stopPlay();if(document.body.classList.contains('show'))present(false);keep();store();hopen=hdel='';home()}
  $('home').hidden=!on;$('stage').inert=$('side').inert=on;document.body.classList.toggle('athome',on);if(on)$('home').scrollTop=0;else{draw();if(is3)size3()}
}
const route=()=>showHome(location.hash!==HASH),edit=()=>{try{location.hash=HASH}catch{}if(!$('home').hidden)showHome(false)};
function openP(k){ // cambia de proyecto; el anterior queda guardado
  if(k!==J.key){const j=Object.values(saved).find(j=>j.key===k);if(!j)return false;keep();J=cleanJ(j,true);sel={c:0,z:0};mw=0;mk='';stp=-1;wipe();note='';refresh();commit()}return true;
}
const H={
  open(k){if(openP(k)){setTab('d');edit()}},
  go(v){const[k,t]=v.split('|');if(!openP(k))return;if(t==='a'){ms='a';stp=-1;setTab('m');if(!is3)go3();syncView();if(is3)build3();panel()}else setTab(t);edit()},
  view(k){if(!openP(k))return;ms='u';setTab(J.mon.pl.length>1?'m':'d');edit();showHome(false);vm='c';if(!is3)go3();syncView();if(is3){build3();center3();fromHome=true;present(true)}},
  new(n){keep();const s=blank(n);for(const k of['cb','cf'])if(!G.mats.some(m=>m.id===s[k]))s[k]=G.mats[0].id;J={...newJ(s),name:s.name};put(J);sel={c:0,z:0};mw=0;mk='';stp=-1;OPEN.med=true;wipe();note='';refresh();setTab('d');commit();edit()},
  more(k){hopen=hopen===k?'':k;hdel='';reList()},askdel(k){hdel=k;reList()},nodel(){hdel='';reList()},
  del(k){for(const n in saved)if(saved[n].key===k)delete saved[n];if(J.key===k){const L=allP().filter(j=>j.key!==k);J=L[0]?cleanJ(L[0],true):sample();sel={c:0,z:0};wipe();refresh();panel();commit()}hopen=hdel='';store();home()},
  dup(k){const j=cleanJ(allP().find(j=>j.key===k),false);j.key=uid();j.name=(j.name+' copia').slice(0,60);j.upd=Date.now();j.done=undefined;for(const s of j.items)if(s.seq)s.seq.ok=[];if(j.mon)for(const p of j.mon.pl)p.ok=false;put(j);hopen='';store();home()},
  done(k){const j=allP().find(j=>j.key===k);j.done=!isDone(j);j.upd=Date.now();if(j===J)keep();store();home()},
  exp(k){const j=allP().find(j=>j.key===k);if(j)expJ(j)},file(){$('file').click()},flt(v){hf=v;hopen='';home()},
  shop(i){OPEN[i]=true;setTab('g');edit();top(i==='ver'?'ver':'s-'+i)}
};
const hnote=()=>{if($('home').hidden)return;const p=document.createElement('p');p.className='tip';p.setAttribute('role','alert');p.textContent=note;$('home').querySelector('main').prepend(p);$('home').scrollTop=0},reList=()=>{$('hlist').innerHTML=listP()},sample=()=>({...newJ(preset('Ropero')),name:'Dormitorio',demo:true});
$('panel').addEventListener('change',e=>{if(e.target.id!=='sqF'||!e.target.value)return;S.seq.o=orderOf(S,R,e.target.value);pk=null;act(true)});$('seqb').onclick=()=>B.goSeq();
// ---------- Reproducir la secuencia ----------
// play: paso en curso con t = segundos desde que empezó; recP: en modo libre se muestra el orden recomendado
const FLY=.8;
const stag=n=>n>1?Math.min(.5,5/n):0,playUn=st=>{if(!play.un){const o=orderOf(S,R,recP?'rec':seqOf(S),S.seq?.o);play.un=st.box?st.box.o:stp?st.un.slice().sort((a,b)=>o.indexOf(a)-o.indexOf(b)):[]}return play.un};
// 1 = lejos, 0 = en su sitio, null = todavía no sale
const flyOf=un=>{const i=play.un?.indexOf(un)??-1;if(i<0)return 0;const t=(play.t-i*stag(play.un.length))/FLY;return t<=0?null:t>=1?0:(1-t)**3};
function syncPlay(){
  const on=is3&&inst()&&!isSet();$('play').hidden=!on;if($('view').classList.contains('playing')!==on){$('view').classList.toggle('playing',on);if(is3)size3()}if(!on)return;const A=stepsOf(J.cur),go=!!play?.on;
  $('pgo').firstElementChild.innerHTML=go?'<path d="M6 4h4v16H6zM14 4h4v16h-4z"/>':'<path d="M7 4l13 8-13 8z"/>';$('pgo').lastElementChild.textContent=go?'Pausa':stp>=A.length-1?'Repetir':stp>=0?'Seguir':'Reproducir';
  $('pbar').hidden=$('pspd').hidden=stp<0;$('pbar').max=A.length-1;$('pbar').value=Math.max(0,stp);$('pbar').setAttribute('aria-valuetext',stp<0?'Mueble completo':`Paso ${stp+1} de ${A.length}`);$('pspd').textContent=fmt(spd,spd%1?1:0)+'×';
}
function stopPlay(){cancelAnimationFrame(praf);praf=0;play=null}
function playStep(i){
  stp=i;shown=null;const st=stepsOf(J.cur)[i],free=play?.free;play={on:true,t:0,un:null,free,to:[st.back?Math.PI-.6:.6,st.box?.5:st.up?.7:.28]};playUn(st);syncView();
  $('msg3').textContent=`${i+1}. ${st.t}`;$('msg3').hidden=false;panel();$('panel').scrollTop=0;
}
function playTick(){
  if(praf)return;let last=performance.now();const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
  const f=now=>{
    praf=0;if(!play?.on)return;if(!isArm()||!is3||stp<0||!$('home').hidden){stopPlay();return}
    const dt=Math.min(.1,Math.max(0,now-last)/1000)*spd;last=now;const n=play.un.length,end=n?(n-1)*stag(n)+FLY:0,was=play.t;play.t=calm&&!was?end:was+dt;
    // Si la persona gira el mueble, la cámara se queda como la puso
    let move=false;if(!play.free&&play.to){const k=1-Math.exp(-dt*5),a=play.to[0]-cam.a,p=play.to[1]-cam.p;move=Math.abs(a)+Math.abs(p)>.002;if(move){cam.a+=a*k;cam.p+=p*k}}
    if(was===0||was<end)build3();else if(move)render3();
    if(play.t>=end+(n?1.5:2.2)){const m=stepsOf(J.cur).length;if(stp>=m-1){play.on=false;build3();panel();syncPlay();return}playStep(stp+1)}
    praf=requestAnimationFrame(f)};
  praf=requestAnimationFrame(f);
}
function togglePlay(){
  if(play?.on){play.on=false;syncPlay();return}
  const last=()=>stp>=stepsOf(J.cur).length-1;sed=false;pk=null;noF=false;
  if(!isArm()){const c=J.cur;if(tab!=='m')setTab('m');if(ms!=='a')setMs('a');J.cur=c;if(!is3)go3()}if(!is3)return;
  if(stp<0||last()){stopPlay();recP=isFree();cam.r=1;cam.t=[0,0,0];playStep(0)}else if(play){play.on=true;syncPlay()}else playStep(stp);
  playTick();
}
$('pgo').onclick=togglePlay;$('pspd').onclick=()=>{spd=spd===1?2:spd===2?.5:1;syncPlay()};$('pbar').addEventListener('input',e=>{const v=+e.target.value;setStep(v)});
gl.addEventListener('pointermove',e=>{if(play&&e.buttons)play.free=true});gl.addEventListener('wheel',()=>{if(play)play.free=true},{passive:true});
// ---------- Visor de PDF ----------
// Dibuja las páginas con los mismos datos del archivo, así se ve igual sin internet y sin depender del navegador
const pv=$('pv'),pvb=$('pvb');let pvs='',mtm=0,pdoc=null,pz=1,pbase=0,plive=new Set(),ptm=0,pio=null;
const canShare=()=>{try{return!dl&&matchMedia('(pointer:coarse)').matches&&!!navigator.canShare?.({files:[new File(['x'],'x.pdf',{type:'application/pdf'})]})}catch{return false}};
function showPdf(name,make){
  clearTimeout(mtm);pdoc=null;pz=1;{const m=name.match(/^(.*) (guia de armado|guia de montaje|rotulos|etiquetas|plano de corte|presupuesto)\.pdf$/),k=m?m[2].replace('guia','guía').replace('rotulos','rótulos'):name;$('pvt').textContent=k[0].toUpperCase()+k.slice(1);pvs=m?m[1]:''}$('pvn').textContent=pvs;$('pvm').textContent='Preparando el documento…';pvb.replaceChildren();$('pvs').hidden=true;pvz();
  if(!pv.open)pv.showModal();
  setTimeout(()=>{ // deja que se vea el aviso antes de crear un documento largo
    if(!pv.open)return;let b;try{b=make()}catch{$('pvm').textContent='Este dispositivo no pudo crear el documento.';return}
    pdoc={name,b,d:b.doc};$('pvm').textContent='';$('pvs').hidden=!canSave();$('pvs').textContent=canShare()?'Compartir':'Descargar';layPdf();
  },60);
}
const pvz=()=>{$('pvo').disabled=!pdoc||pz<=1;$('pvi').disabled=!pdoc||pz>=5;$('pvf').disabled=!pdoc;$('pvf').textContent=Math.round(pz*100)+' %'};
function layPdf(){
  const{d}=pdoc;pio?.disconnect();plive=new Set();pbase=Math.min(pvb.clientWidth-24,d.w*4.6);
  pvb.replaceChildren(...d.ops.map((_,i)=>{const p=document.createElement('div');p.className='pg';p.dataset.i=i;p.setAttribute('role','img');p.setAttribute('aria-label',`Página ${i+1} de ${d.ops.length}`);return p}));sizePdf();
  pio=new IntersectionObserver(L=>{for(const e of L){const p=e.target;if(e.isIntersecting){plive.add(p);inkPdf(p)}else{plive.delete(p);p.replaceChildren();delete p.dataset.k}}},{root:pvb,rootMargin:'300px'});for(const p of pvb.children)pio.observe(p);
  pvb.scrollTo(0,0);pvn();pvz();
}
const sizePdf=()=>{const w=pbase*pz;for(const p of pvb.children){p.style.width=w+'px';p.style.height=w*pdoc.d.h/pdoc.d.w+'px'}};
async function inkPdf(p){
  const{d}=pdoc,w=pbase*pz,k=Math.min(w*(devicePixelRatio||1),Math.sqrt(9e6*d.w/d.h))/d.w;if(Math.abs((+p.dataset.k||0)-k)<.01)return;p.dataset.k=k; // tope de píxeles por la memoria de las tabletas
  const c=document.createElement('canvas');c.width=Math.round(d.w*k);c.height=Math.round(d.h*k);await d.draw(c,+p.dataset.i,k);if(pdoc?.d===d&&plive.has(p)&&+p.dataset.k===k)p.replaceChildren(c);
}
function pvn(){if(!pdoc)return;const y=pvb.scrollTop+pvb.clientHeight/2,L=[...pvb.children];let i=L.findIndex(p=>p.offsetTop+p.offsetHeight+6>=y);if(i<0)i=L.length-1;if(pvb.scrollTop<4)i=0;$('pvn').textContent=(L.length>1?`Página ${i+1} de ${L.length}`:'1 página')+(pvs?`, ${pvs}`:'')}
// Acerca dejando fijo el punto (x, y) de la pantalla
function zoomPdf(z,x,y){
  if(!pdoc)return;z=clamp(z,[1,5]);const r=pvb.getBoundingClientRect(),X=(x??r.left+r.width/2),Y=(y??r.top+r.height/2),p=[...pvb.children].find(e=>e.getBoundingClientRect().bottom+6>=Y)||pvb.lastElementChild,q=p.getBoundingClientRect(),fx=(X-q.left)/q.width,fy=(Y-q.top)/q.height;
  pz=z;sizePdf();const n=p.getBoundingClientRect();pvb.scrollLeft+=n.left+fx*n.width-X;pvb.scrollTop+=n.top+fy*n.height-Y;pvz();pvn();clearTimeout(ptm);ptm=setTimeout(()=>{if(pdoc)for(const p of plive)inkPdf(p)},140);
}
pvb.addEventListener('scroll',pvn,{passive:true});pvb.addEventListener('wheel',e=>{if(e.ctrlKey){e.preventDefault();zoomPdf(pz*Math.exp(-e.deltaY/200),e.clientX,e.clientY)}},{passive:false});
let pin=null,ltap=null;const pdist=t=>Math.hypot(t[0].clientX-t[1].clientX,t[0].clientY-t[1].clientY);
pvb.addEventListener('touchstart',e=>{if(e.touches.length===2){e.preventDefault();pin={d:pdist(e.touches),z:pz};ltap=null}},{passive:false});
pvb.addEventListener('touchmove',e=>{if(pin&&e.touches.length===2){e.preventDefault();const t=e.touches;zoomPdf(pin.z*pdist(t)/pin.d,(t[0].clientX+t[1].clientX)/2,(t[0].clientY+t[1].clientY)/2)}},{passive:false});
pvb.addEventListener('touchend',e=>{if(e.touches.length<2)pin=null},{passive:true});
pvb.addEventListener('dblclick',e=>zoomPdf(pz>1.2?1:2.5,e.clientX,e.clientY));
$('pvi').onclick=()=>zoomPdf(pz*1.4);$('pvo').onclick=()=>zoomPdf(pz/1.4);$('pvf').onclick=()=>zoomPdf(1);$('pvx').onclick=()=>pv.close();
$('pvs').onclick=async()=>{if(!pdoc)return;await give(pdoc.name,pdoc.b);if(pv.open){$('pvm').textContent=note;clearTimeout(mtm);mtm=setTimeout(()=>{$('pvm').textContent=''},3500)}};
pv.addEventListener('close',()=>{pio?.disconnect();pdoc=null;plive.clear();clearTimeout(ptm);pvb.replaceChildren();note='';if(!isSet())panel()});
addEventListener('resize',()=>{if(!pdoc||!pv.open)return;const b=Math.min(pvb.clientWidth-24,pdoc.d.w*4.6);if(Math.abs(b-pbase)<1)return;const f=pvb.scrollTop/Math.max(1,pvb.scrollHeight);pbase=b;sizePdf();pvb.scrollTop=f*pvb.scrollHeight;for(const p of plive)inkPdf(p)});
$('home').addEventListener('click',e=>{const b=e.target.closest('[data-h]');if(b)H[b.dataset.h](b.dataset.v)});
$('home').addEventListener('input',e=>{if(e.target.id==='hq'){hq=e.target.value;reList()}});
$('homeb').onclick=()=>{location.hash='inicio';showHome(true)};addEventListener('hashchange',()=>{if($('home').hidden!==(location.hash===HASH))route()});
$('panel').addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(!b)return;const a=b.dataset.a,v=b.dataset.v;if(B[a])return B[a](v);const[c,q]=cur();if(isSet()&&a!=='bring'&&a!=='addW')J.mon.fix=true;A[a](c,q,v);act(a==='bring')});
function setP(el,final){
  const p=el.dataset.p,[o,k]=ref(p);if(/^U\./.test(p))J.mon.fix=true;
  if(el.type==='checkbox'){o[k]=el.checked;return}
  if(k==='size'){[o.SL,o.SA]=el.value.split('x').map(Number);const b=p.slice(0,-5);for(const x of['SL','SA'])$(id(b+'.'+x)).value=o[x];return}
  if(k==='canto'||k==='cup'){o[k]=+el.value;return}if(el.tagName==='SELECT'){o[k]=el.value;return}
  if('t'in el.dataset){o[k]=el.value.slice(0,el.tagName==='TEXTAREA'?800:120);if(final&&k==='name'&&!o[k].trim())el.value=o[k]=p[0]==='J'?'Proyecto':p[0]==='H'?'Bisagra':p[0]==='W'?`Pared ${mw+1}`:'Melamina';if(final&&k==='lens'&&!lensOf(G.hw).length)el.value=o[k]=newG().hw.lens;return}
  const v=parseFloat(String(el.value).replace(',','.'));
  if(p.startsWith('q.sp.')){
    const q=cur()[1],i=+k;if(v>=0){const g=own(q);q.sp[i]=Math.round(v);if(final){q.sp[i]=clamp(q.sp[i],[0,Math.floor(g.h1-S.t)]);q.sp.sort((a,b)=>a-b)}}
    if(final)el.value=Math.round((q.sp.length===q.s?q.sp:zone().pos)[i]);return}
  if(k==='rw'){o[k]=v>0?r2(Math.min(40,v)):0;if(final&&v>0)el.value=o[k];return}
  if(/^(q\.|c\.)/.test(p)){o[k]=v>0?Math.min(k==='hn'?8:4000,Math.round(v)):0;return}
  const L=lim(p),n=INT.test(p)&&!/price/.test(p)?Math.round(v):r2(v);
  const was=o[k];if(n>=L[0]&&n<=L[1])o[k]=n;else if(final&&isFinite(n))o[k]=clamp(n,L);else if(!isFinite(n)&&L[0]===0)o[k]=0;
  if(k==='tot'||k==='ph'){fixH(o);if(final&&o.tot)o.tot=o.H+o.ph}
  if(k==='tw'&&was)o.th=o.th*o[k]/was;
  if(final&&el.value!=='')el.value=o[k];if(final&&el.value===''&&L[0]>0)el.value=o[k];
}
// Al entrar en un campo, el cursor va al final. Un segundo toque lo deja donde se toque.
let fresh=null;
const toEnd=e=>{if(document.activeElement===e&&e.selectionStart===e.selectionEnd)e.setSelectionRange(e.value.length,e.value.length)};
const isTxt=e=>e.matches?.('input[type=text],input:not([type]),textarea');
document.addEventListener('focusin',e=>{const t=e.target;if(!isTxt(t))return;fresh=t;setTimeout(()=>toEnd(t));setTimeout(()=>{if(fresh===t)fresh=null},700)});
document.addEventListener('click',e=>{const t=e.target;if(t!==fresh)return;fresh=null;toEnd(t);setTimeout(()=>toEnd(t))});
$('panel').addEventListener('input',e=>{const t=e.target;if(!t.dataset.p)return;setP(t);refresh();if($('swbig')&&t.type==='color')$('swbig').style.backgroundColor=t.value});
$('panel').addEventListener('change',e=>{const t=e.target;if(t.dataset.ok){J.mon.pl.find(p=>pkey(p)===t.dataset.ok).ok=t.checked;commit();return}if(!t.dataset.p)return;setP(t,true);refresh();commit();if(/^S\.l[lrt]$/.test(t.dataset.p))panel()});
document.querySelector('nav').addEventListener('click',e=>{const t=e.target.dataset.tab;if(t)setTab(t)});
$('name').maxLength=50;let wasName='';$('name').addEventListener('focus',()=>{wasName=S.name});$('name').addEventListener('input',e=>{(isSet()?J:S).name=e.target.value});$('name').addEventListener('change',()=>{if(isSet()){J.name=J.name.trim()||'Proyecto';$('name').value=J.name;commit();return}S.name=S.name.trim()||'Mueble';if(J.items.length===1&&J.name.replace(/ \d+$/,'')===wasName)J.name=S.name;$('name').value=S.name;commit();const b=document.querySelector(`.chips [data-v="${J.cur}"]`);if(b)b.textContent=S.name+(S.q>1?` × ${S.q}`:'')});
const jump=d=>{if(!hist[hi+d])return;hi+=d;J=JSON.parse(hist[hi]);refresh();panel();store()};
$('undo').onclick=()=>jump(-1);$('redo').onclick=()=>jump(1);
$('open').onclick=()=>{opened=!opened;$('open').setAttribute('aria-pressed',opened);$('open').textContent=opened?'Cerrar':'Abrir';draw();if(tab==='d')panel();openAll()};
$('v3').onclick=go3;$('cli').onclick=()=>setVm('c');$('ins').onclick=()=>setVm('i');$('dis').onclick=()=>setVm('d');$('cotb').onclick=()=>setDz('cot');$('numb').onclick=()=>setDz('num');$('full').onclick=()=>present(!document.body.classList.contains('show'));document.addEventListener('keydown',e=>{if(e.key==='Escape'&&document.body.classList.contains('show'))present(false)});$('center').onclick=center3;$('move').onclick=()=>{moving=!moving;$('move').setAttribute('aria-pressed',moving)};
$('file').onchange=async e=>{
  const f=e.target.files[0];e.target.value='';if(!f)return;let o=null;try{o=JSON.parse(await f.text())}catch{}
  if(o?.v>2){note=`Ese archivo se hizo con una versión más nueva de la app${typeof o.app==='string'?` (${o.app.slice(0,12)})`:''}. Actualízala para abrirlo.`;panel();hnote();return}
  if(o?.cols){const m=migrate({cur:o});o={J:m.J}} // archivo de la primera versión
  const j=cleanJ(o?.J,!!o?.G);if(!j){note='Ese archivo no es un proyecto de esta app.';panel();hnote();return}
  if(o.G){G=cleanG(o.G);for(const n in o.saved||{}){const x=cleanJ(o.saved[n],true);if(x)put(x)}}
  else for(const m of(Array.isArray(o.mats)?o.mats:[]).map(cleanM).filter(Boolean))if(!G.mats.some(x=>x.id===m.id))G.mats.push(m);
  if(!o.G)for(const h of(Array.isArray(o.hinges)?o.hinges:[]).map(cleanH).filter(Boolean))if(!G.hinges.some(x=>x.id===h.id))G.hinges.push(h);
  if(!o.G){j.key=uid();j.upd=Date.now()}keep();for(const n in saved)if(saved[n].key===j.key)delete saved[n];J=j;put(J);sel={c:0,z:0};mw=0;mk='';stp=-1;wipe();act();setTab('d');edit();
};
$('img').onchange=async e=>{
  const f=e.target.files[0],to=imgFor;e.target.value='';if(!f||!to)return;
  try{const i=await loadImg(f),w=i.naturalWidth,h=i.naturalHeight;
    if(to==='logo'){const k=Math.min(1,600/Math.max(w,h)),a=Math.max(1,Math.round(w*k)),b=Math.max(1,Math.round(h*k));G.biz.logo={d:toJpeg(i,a,b),w:a,h:b}}
    else{const m=M(to);m.tex=toJpeg(i,512,512);m.th=m.tw*h/w;m.color=average(i)}note='';
  }catch{note='No se pudo leer esa imagen. Prueba con una foto JPG o PNG.'}
  refresh();store();panel();
};
function start(d){
  let l=null;try{l=JSON.parse(localStorage.getItem(KEY));if(!l){const o=JSON.parse(localStorage.getItem(OLD));if(o)l=migrate(o)}}catch{}
  G=cleanG(l?.G);for(const n in l?.saved||{}){const j=cleanJ(l.saved[n],true);if(j){j.name=n;saved[n]=j}}
  J=cleanJ(d?.J,true)||cleanJ(l?.J,true)||sample();
  {const t=saved[J.name];if(t&&t.key!==J.key&&JSON.stringify([t.items.map(x=>({...x,id:0})),t.client])===JSON.stringify([J.items.map(x=>({...x,id:0})),J.client]))J.key=t.key}
  if('dmctpg'.includes(d?.tab||'-'))tab=d.tab;if(d?.sel)sel=d.sel;refresh();panel();syncView();commit();if(d?.J)showHome(false);else route();
}
// Uso sin internet: sw.js guarda la app. Una versión nueva se descarga y espera hasta que la persona la confirme.
// Cada versión tiene su almacén; el de nombre 'estado' dice cuál se usa. Cerrar la app no cambia de versión.
const PRE='taller-melamina-',STATE=PRE+'estado';let reg=null,HIST=[],prevV=null,back=false;
const isList=l=>Array.isArray(l)?l.filter(x=>x&&typeof x.v==='string'&&Array.isArray(x.c)):[];
const newer=(a,b)=>{const p=a.split('.').map(Number),q=b.split('.').map(Number);for(let i=0;i<3;i++)if((p[i]||0)!==(q[i]||0))return(p[i]||0)>(q[i]||0);return false};
const listOf=async n=>{try{return isList(await(await(await caches.open(n)).match('versiones.json')).json())}catch{return[]}};
const state=async(k,v)=>{const c=await caches.open(STATE);if(v!==undefined)return c.put(k,new Response(v));const x=await c.match(k);return x?x.text():null};
fetch('versiones.json').then(x=>x.json()).then(l=>{HIST=isList(l);if(tab==='g'&&S)panel()}).catch(()=>{});
// La versión anterior se conserva para poder volver a ella
async function findPrev(){const n=await state('anterior');if(!n||n===PRE+VERSION||!await caches.has(n))return;const l=await listOf(n);prevV={n,v:l[0]?.v||'anterior'};if(tab==='g')panel()}
async function goBack(){
  if(!prevV)return;commit();try{await state('omitida',VERSION);await state('activa',prevV.n);await state('anterior',PRE+VERSION);location.reload()}catch{back=false;panel()}
}
async function pending(){
  let best=null;for(const n of await caches.keys()){const v=n.slice(PRE.length);if(!n.startsWith(PRE+'2')||!(new Date(v)>new Date(best||VERSION)))continue;if(await(await caches.open(n)).match('version.js'))best=v}
  if(best&&best!==newV){
    newV=best;news=(await listOf(PRE+best)).filter(x=>newer(x.v,APP));
    $('updtxt').textContent=news[0]?`Hay una actualización lista: versión ${news[0].v}.`:'Hay una actualización lista.';$('updlist').replaceChildren(...news.flatMap(x=>x.c).slice(0,4).map(t=>{const e=document.createElement('li');e.textContent=t;return e}));
    if(await state('omitida')!==best)$('upd').hidden=false;if(tab==='g')panel();if(!$('home').hidden)home()}return best;
}
async function applyUpd(){
  if(!newV)return;document.activeElement?.blur();commit();$('updgo').disabled=true;$('updgo').textContent='Actualizando…';
  try{await state('anterior',PRE+VERSION);await state('omitida','');await state('activa',PRE+newV);for(const n of await caches.keys())if(n.startsWith(PRE+'2')&&n!==PRE+newV&&n!==PRE+VERSION)await caches.delete(n);location.reload()}
  catch{$('updgo').disabled=false;$('updgo').textContent='Actualizar'}
}
$('updgo').onclick=applyUpd;$('updno').onclick=()=>{$('upd').hidden=true};
if('serviceWorker'in navigator&&(location.protocol==='https:'||location.hostname==='localhost')){
  const sw=navigator.serviceWorker;sw.addEventListener('controllerchange',()=>{if(tab==='g')panel()});
  const watch=w=>w?.addEventListener('statechange',()=>{if(w.state==='activated')pending().catch(()=>{});if(w.state==='redundant'&&$('updmsg'))$('updmsg').textContent='No se pudo descargar completa. Vuelve a intentarlo.'});
  pending().catch(()=>{});findPrev().catch(()=>{});
  sw.register('sw.js',{updateViaCache:'none'}).then(x=>{
    reg=x;watch(x.installing);x.addEventListener('updatefound',()=>watch(x.installing));
    let last=Date.now();document.addEventListener('visibilitychange',()=>{if(!document.hidden&&navigator.onLine&&Date.now()-last>18e5){last=Date.now();x.update().catch(()=>{})}});
  }).catch(()=>{});
  navigator.storage?.persist?.().catch(()=>{});
}
const hot=window.claude?.hot;hot?.snapshot?.(()=>({J,tab,sel}));
hot?.ready?hot.ready(start):start(hot?.data??{});
window.claude?.use?.('downloads').then(d=>{dl=d;if(d&&S&&!$('panel').contains(document.activeElement))panel()}).catch(()=>{});
}
