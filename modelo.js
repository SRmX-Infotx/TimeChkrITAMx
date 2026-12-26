// Modelo del mueble, plano de corte y costos. Medidas en mm. No toca la página.
const mat=(id,name,color,veta)=>({id,name,color,veta,tex:'',tw:600,th:600,SL:2440,SA:1830,price:0});
const newMats=()=>[mat('blanco','Blanco','#f7f6f2',false),mat('roble','Roble','#d3a870',true),mat('nogal','Nogal','#80543a',true),mat('grafito','Grafito','#4a4d55',false),mat('gris','Gris claro','#c5c7ca',false),mat('arena','Arena','#dfcfb4',false),mat('salvia','Salvia','#9db09a',false)];
// Bisagras de cazoleta. zero = al abrir, la puerta despeja el hueco (cajones interiores sin suplemento); push = se abre empujando, sin agarradera
const hin=(id,name,ang,tmin,tmax,o)=>({id,name,ang,tmin,tmax,cup:35,soft:false,push:false,zero:false,price:0,...o});
const newHinges=()=>[hin('std','Estándar 110°',110,15,22),hin('soft','110° con cierre suave',110,15,22,{soft:true}),hin('push','110° para abrir empujando',110,15,22,{push:true}),hin('wide','Gran apertura 165°',165,15,28,{soft:true,zero:true}),hin('thick','95° para puerta gruesa',95,18,30,{soft:true}),hin('mini','Mini, cazoleta de 26 mm',95,12,18,{cup:26})];
const MOUNT={total:['recta','codo 0, recubrimiento total'],medio:['acodada','codo 9, recubrimiento medio'],interior:['superacodada','codo 16 a 18, puerta interior']};
const hingeIn=(H,id,def)=>H.find(h=>h.id===id)||H.find(h=>h.id===def)||H[0];
const newG=()=>({
  hinges:newHinges(),
  mats:newMats(),fondo:{SL:2440,SA:1830,price:0},
  hw:{rail:12.7,rear:10,lens:'250, 300, 350, 400, 450, 500, 550',door:'over',gap:3,gapc:3,gapm:3,shelf:2,back:20,sup:1,hinge:'std'},
  cut:{kerf:4,trim:10,canto:0,minL:400,minA:200},off:[],
  pr:{c:0,s:0,j:0,e:0,l:0,b:0,r:0,p:0,x:0},
  biz:{name:'',info:'',logo:null,cur:'',rate:0,margin:30,taxn:'IVA',tax:0,valid:15,terms:''}
});
const Z=(k,o)=>({k,h:0,s:0,n:3,d:1,side:'l',rod:false,i:0,ih:0,sp:[],hg:'',hn:0,dir:'side',rw:0,to:'',tp:'',ty:0,tq:'',tx:0,...o});
const BASE={name:'',q:1,hrs:0,W:900,H:900,D:450,t:18,b:3,z:70,cb:'blanco',cf:'roble',fv:false,gd:0,gc:0,gm:0,top:'in',bot:'in',dl:'out',db:'out',dr:8,pat:false,ph:100,tot:0,pn:0,ps:4,ll:false,lr:false,lt:false,lc:true,cl:'',cols:[]};
const PRESETS={
 'Ropero':{W:1800,H:2100,D:580,cols:[{w:0,zones:[Z('open',{h:300}),Z('door',{d:2,rod:true,i:2})]},{w:0,zones:[Z('open',{h:300}),Z('door',{d:2,s:3}),Z('drawer',{h:480,n:2})]}]},
 'Cómoda':{W:1000,H:850,D:450,cols:[{w:0,zones:[Z('drawer',{n:4})]}]},
 'Estante':{W:800,H:1800,D:300,cb:'roble',cols:[{w:0,zones:[Z('open',{s:4})]}]},
 'Bajo de cocina':{W:800,H:860,D:560,z:100,cf:'grafito',cols:[{w:0,zones:[Z('drawer',{h:160,n:1}),Z('door',{d:2,s:1})]}]},
 'Alacena':{W:800,H:700,D:320,z:0,cf:'grafito',cols:[{w:0,zones:[Z('door',{d:2,s:1})]}]},
 'Mueble de TV':{W:1600,H:500,D:400,cols:[{w:400,zones:[Z('door')]},{w:0,zones:[Z('open',{s:1})]},{w:400,zones:[Z('door',{side:'r'})]}]},
 'Velador':{W:450,H:550,D:400,cols:[{w:0,zones:[Z('open'),Z('drawer',{h:320,n:2})]}]}
};
const preset=n=>structuredClone({...BASE,name:n,...PRESETS[n]});
const lensOf=C=>String(C.lens).split(/[^\d]+/).map(Number).filter(v=>v>=100&&v<=1200).sort((a,b)=>b-a);

// Reparte un total entre partes fijas (>0) y automáticas (0); si todas son fijas, la última absorbe la diferencia.
function share(total,vals){
  const v=vals.slice();let auto=v.map((x,i)=>x>0?-1:i).filter(i=>i>=0);
  if(!auto.length){auto=[v.length-1];v[v.length-1]=0}
  let rest=total-v.reduce((a,x)=>a+x,0);const each=Math.floor(rest/auto.length);
  auto.forEach((i,j)=>{v[i]=j===auto.length-1?rest:each;rest-=each});
  return v;
}
// S = mueble, C = herrajes del taller. g en cada caja = eje de la veta.
// Alturas de las bisagras desde el borde inferior de la hoja: a 100 mm de los extremos y el resto repartido,
// corridas lo justo para no chocar con repisas ni correderas. Devuelve null donde no hay sitio.
function hingePos(lh,n,busy){
  const e=Math.min(100,Math.round(lh*.25)),out=[],free=p=>p>=Math.min(60,e)&&p<=lh-Math.min(60,e)&&busy.every(([a,b])=>p<a-30||p>b+30)&&out.every(o=>o===null||Math.abs(o-p)>=80);
  for(let i=0;i<n;i++){const w=Math.round(e+(lh-2*e)*(n>1?i/(n-1):.5));let r=null;for(let k=0;k<=250&&r===null;k+=1)for(const p of i*2<n?[w+k,w-k]:[w-k,w+k])if(free(p)){r=p;break}out.push(r)}
  return out;
}
// Agarradera vista de frente. tr = {o: v|h, p: t|m|b, y: mm desde abajo, q: l|c|r, x: mm desde el canto que se abre (puertas de lado) o desde la izquierda}
function handle(b,H){
  const r=b.tr||{},o=r.o||(b.door?'v':'h'),v=o==='v',len=v?Math.min(160,b.h*.4):Math.min(180,b.w*.4),w=v?12:len,h=v?len:12,fit=(c,a,b)=>b<a?(a+b)/2:Math.max(a,Math.min(b,c)),my=Math.min(40,b.h*.2),mx=Math.min(40,b.w*.2);
  let cx=b.door?(v?38:len/2+32):b.w/2,cy=b.flap?(b.flap>0?Math.min(32,b.h*.2)+h/2:b.h-h/2-Math.min(32,b.h*.2)):b.door?(b.h>1200?Math.max(40,Math.min(b.h-h-40,1000-h/2-b.y))+h/2:b.y+b.h/2>H*.5?40+h/2:b.h-40-h/2):b.h/2;
  const X=[w/2+10,b.w-w/2-10],Y=[h/2+10,b.h-h/2-10];
  if(r.x)cx=r.x;else if(!b.door&&r.q)cx=r.q==='l'?mx+w/2:r.q==='r'?b.w-mx-w/2:b.w/2;if(r.x||r.q||r.o)cx=fit(cx,...X);
  if(r.y)cy=r.y;else if(r.p)cy=r.p==='b'?my+h/2:r.p==='t'?b.h-my-h/2:b.h/2;if(r.y||r.p||r.o)cy=fit(cy,...Y);
  const a=b.door>0?b.w-cx:cx;return{x:b.x+a-w/2,y:b.y+cy-h/2,w,h,cx,cy,X,Y,o};
}
const handleAt=(b,H)=>{const h=handle(b,H);return`centro a ${Math.round(h.cx)} mm del ${b.door?'canto que se abre':'borde izquierdo'} y ${Math.round(h.cy)} mm del borde de abajo`};
function calc(S,C,HL=newHinges()){
  const {W,H,D,t,b}=S,z=S.pat?0:S.z,gd=S.gd||C.gap,gc=S.gc||C.gapc,gm=S.gm||C.gapm,parts=[],boxes=[],cols=[],warn=[],err=[],doors=[],lens=lensOf(C),inset=C.door==='inset',ins=inset?t:0;
  const dep=D-b,Hi=H-z-2*t,y0=z+t,hw={leg:0,ls:0,hinge:0,ht:{},slide:{},pin:0,screw:0,pull:0,push:0,lift:0,stay:0,rod:0},minLen=lens[lens.length-1]||250;
  // el = cantos en los lados largos, ea = cantos en los lados anchos
  const part=(name,L,A,m,el=0,ea=0,q=1)=>{if(!q)return;L=Math.round(L);A=Math.round(A);const k=[name,L,A,m,el,ea].join('|');const p=parts.find(p=>p.k===k);p?p.q+=q:parts.push({k,name,L,A,mat:m,el,ea,q});return k};let pk,pk2;
  const box=(x,y,zz,w,h,d,m,g,o)=>boxes.push({x,y,z:zz,w,h,d,mat:m,g,...o});
  // Techo entre los costados, o encima de ellos: entonces los costados se acortan un espesor y la altura total no cambia
  const over=S.top==='over',under=S.bot==='under',sy=under?z+t:0,sH=H-sy-(over?t:0);
  // Base debajo de los costados: pasa de lado a lado, los costados se apoyan en ella y el zócalo se vuelve un marco
  // sp = grupo para los pasos de armado; k = pieza de la lista de cortes
  pk=part('Lateral',sH,dep,S.cb,1,over?0:1,2);box(0,sy,b,t,sH,dep,'b','y',{sp:'L',k:pk});box(W-t,sy,b,t,sH,dep,'b','y',{sp:'R',k:pk});
  const wT=over?W:W-2*t,wP=under?W:W-2*t;if(over!==under){pk=part('Techo',wT,dep,S.cb,1,over?2:0);pk2=part('Piso',wP,dep,S.cb,1,under?2:0)}else pk=pk2=part('Techo y piso',wT,dep,S.cb,1,over?2:0,2);
  box(over?0:t,H-t,b,over?W:W-2*t,t,dep,'b','x',{sp:'T',k:pk});box(under?0:t,z,b,wP,t,dep,'b','x',{sp:'P',k:pk2});hw.screw+=8;
  // Forro: hojas aparte, atornilladas por fuera del cuerpo. Con lc llegan hasta la cara de las puertas y tapan su canto
  const cov=S.lc&&!inset&&S.cols.some(c=>c.zones.some(q=>q.k!=='open')),ld=cov?D+1+t:D,cl=S.cl||S.cf,ext={x0:S.ll?-t:0,x1:W+(S.lr?t:0),y1:H+(S.lt?t:0),d:Math.max(ld,D)};
  for(const[on,x]of[[S.ll,-t],[S.lr,W]])if(on){pk=part('Forro lateral',ext.y1,ld,cl,1,1);box(x,0,0,t,ext.y1,ld,'l','y',{sp:'X',k:pk});hw.screw+=2*(Math.ceil(H/600)+1)}
  if(S.lt){pk=part('Forro superior',W,ld,cl,1,+!S.ll+ +!S.lr);box(0,H,0,W,t,ld,'l','x',{sp:'X',k:pk});hw.screw+=2*(Math.ceil(W/600)+1)}
  const zd=D-2*t-20-b; // largo de los travesaños, entre el zócalo de delante y el de atrás
  if(z>0&&under){
    pk=part('Zócalo',W,z,S.cb,1,2);box(0,0,D-t-20,W,z,t,'b','x',{sp:'Z',k:pk});
    if(zd>=40){const n=Math.max(2,Math.ceil(W/900)+1);pk=part('Travesaño de zócalo',zd,z,S.cb,0,0,n);for(let i=0;i<n;i++)box(i*(W-t)/(n-1),0,b+t,t,z,zd,'b','z',{sp:'Z',k:pk,tz:1});pk=part('Zócalo trasero',W,z,S.cb,0,0);box(0,0,b,W,z,t,'b','x',{sp:'Z',k:pk,tz:2});hw.screw+=n*6}
  }else if(z>0){pk=part('Zócalo',W-2*t,z,S.cb,1,0);box(t,0,D-t-20,W-2*t,z,t,'b','x',{sp:'Z',k:pk});hw.screw+=4}
  pk=part('Fondo',H-z-4,W-4,'fondo');box(2,z+2,0,W-4,H-z-4,b,'k','y',{sp:'F',k:pk});
  // Caja de cajón: x,y = esquina exterior de la caja; zf = cara interior del frente
  // dp = pieza de la caja: L y R laterales, F frente, B trasera, K base, N frente de cajón interior
  const dIn=S.dl==='in',bIn=S.db==='in',rn=bIn?Math.min(S.dr,Math.floor(t/2)):0,dT=[dIn?0:t,dIn?t:0]; // laterales por dentro: el frente y la trasera pasan de lado a lado. rn = ranura
  const drawer=(x,y,zf,bw,bh,sl,n,o,K)=>{const a={...o,sp:'D',k:K[0]},c={...o,sp:'D',k:K[1]},[ix,iz]=dT;
    box(x,y,zf-sl+iz,t,bh,sl-2*iz,'b','z',{...a,dp:'L'});box(x+bw-t,y,zf-sl+iz,t,bh,sl-2*iz,'b','z',{...a,dp:'R'});
    box(x+ix,y,zf-sl,bw-2*ix,bh,t,'b','x',{...c,dp:'B'});box(x+ix,y,zf-t,bw-2*ix,bh,t,'b','x',{...c,dp:'F'});
    if(bIn)box(x+t-rn,y+10,zf-sl+t-rn,bw-2*t+2*rn,b,sl-2*t+2*rn,'k','x',{...o,sp:'D',k:K[2],dp:'K'});else box(x,y-b,zf-sl,bw,b,sl,'k','x',{...o,sp:'D',k:K[2],dp:'K'})};
  const drawerParts=(bw,bh,sl,n)=>{const[ix,iz]=dT,K=[part('Lateral de cajón',sl-2*iz,bh,S.cb,1,0,2*n),part('Frente y trasera de caja',bw-2*ix,bh,S.cb,1,0,2*n),bIn?part('Base de cajón',bw-2*t+2*rn,sl-2*t+2*rn,'fondo',0,0,n):part('Base de cajón',bw,sl,'fondo',0,0,n)];hw.slide[sl]=(hw.slide[sl]||0)+n;hw.screw+=12*n;return K};
  // Patas: levantan el cuerpo sin cambiar ninguna pieza. Dos filas, una pata cada 900 mm como máximo; y < 0 porque van por debajo
  const legs=[],lg=S.pat?S.ph:0;
  if(lg){const n=S.pn||2*(Math.ceil(W/900)+1),x0=t+15,x1=W-t-65,row=(m,zz)=>{for(let i=0;i<m;i++)legs.push({x:m>1?x0+i*(x1-x0)/(m-1):W/2-25,y:-lg,z:zz,w:50,h:lg,d:50,g:'y',mat:'p',sp:'Y'})};
    row(Math.ceil(n/2),D-90);row(Math.floor(n/2),b+30);hw.leg=n;hw.ls=n*S.ps;if(n<4)warn.push(`Con ${n} pata${n>1?'s':''} el mueble puede quedar inestable. Lo habitual es usar 4 o más.`)}
  const nc=S.cols.length,ws=share(W-2*t-(nc-1)*t,S.cols.map(c=>c.w));let x=t;
  const hsAll=S.cols.map(c=>share(Hi-(c.zones.length-1)*t,c.zones.map(q=>q.h)));
  // ¿Hay en la columna ci una puerta o cajón a la altura [lo,hi]? Abiertos llegan hasta la división y no dejan sitio a la hoja vecina
  const frontAt=(ci,lo,hi)=>{let tp=y0+Hi;return!!S.cols[ci]?.zones.some((q,k)=>{const a=tp-hsAll[ci][k],b=tp;tp=a-t;return q.k!=='open'&&a<hi&&b>lo})};
  S.cols.forEach((c,ci)=>{
    const w=ws[ci],nz=c.zones.length,hs=hsAll[ci],zs=[];
    if(w<100)err.push(`La columna ${ci+1} queda de ${w} mm. Reduce columnas o ensancha el mueble.`);
    let top=y0+Hi;
    c.zones.forEach((q,zi)=>{
      const h=hs[zi],y=top-h,at=`Columna ${ci+1}, espacio ${zi+1}`;zs.push({x,y,w,h});
      if(h<60)err.push(`${at}: queda de ${h} mm de alto. Baja la altura de los otros espacios.`);
      if(zi<nz-1){pk=part('Repisa fija',w,dep,S.cb,1,0);box(x,y-t,b,w,t,dep,'b','x',{sp:'S'+ci,k:pk});hw.screw+=4}
      // Hueco que cubre el frente: por fuera del cuerpo, o dentro de él
      // Luces: g = la propia (puertas o cajones), a los lados y en los bordes; ht y hb = la de arriba y la de abajo, según el frente vecino
      const g=q.k==='drawer'?gc:gd,joint=o=>inset||!o||o.k==='open'?g:o.k===q.k?g:gm,ht=joint(c.zones[zi-1]),hb=joint(c.zones[zi+1]);
      const gl=cov&&S.ll&&!ci?g/2:0,gr=cov&&S.lr&&ci===nc-1?g/2:0,gt=cov&&S.lt&&!zi?g/2:0; // junto al forro se deja la luz completa
      const X0=inset?x+g/2:x-(ci?t/2:t)+gl,X1=inset?x+w-g/2:x+w+(ci<nc-1?t/2:t)-gr,Y0=inset?y+g/2:y-(zi<nz-1?t/2:t),Y1=inset?top-g/2:top+(zi?t/2:t)-gt,zf=inset?D-t:D+1;
      const tr=q.to||q.tp||q.ty||q.tq||q.tx?{o:q.to,p:q.tp,y:q.ty,q:q.tq,x:q.tx}:undefined;
      const di=q.k==='door'?ins:0,hg=hingeIn(HL,q.hg,C.hinge),busy=[],zl=hg.zero&&!inset&&(!ci||!frontAt(ci-1,y,top)),zr=hg.zero&&!inset&&(ci===nc-1||!frontAt(ci+1,y,top)),rw=q.rw||C.rail; // zl, zr: de ese lado la puerta abierta despeja el hueco; // rw: ancho del riel, por lado
      let y1=y,h1=h; // hueco libre sobre los cajones interiores
      if(q.k==='door'&&q.i){
        const n=q.i,ih=q.ih||Math.max(0,Math.min(180*n,h-t-100)),st=C.sup*t,L=(q.d===2||q.side==='l')&&!zl?st:0,Rr=(q.d===2||q.side==='r')&&!zr?st:0;
        const u=w-L-Rr,bw=Math.floor(u-2*rw),fw=Math.floor(u-2*gc),fh=Math.floor(ih/n-gc-30),bh=Math.min(250,fh-15),fz=D-20-t-ins,sl=lens.find(v=>v<=fz-b-C.rear);
        zs[zi].ih=ih;zs[zi].bw=bw;
        if(h-ih-t<60)err.push(`${at}: los cajones interiores (${ih} mm) no dejan espacio arriba. Baja su alto a ${Math.max(0,h-t-60)} mm o menos.`);
        else if(!sl)err.push(`${at}: la profundidad no alcanza para cajones interiores. Usa al menos ${minLen+20+t+ins+b+C.rear} mm.`);
        else if(bh<60)err.push(`${at}: ${n} cajones interiores no caben en ${ih} mm de alto.`);
        else if(bw-2*t<60)err.push(`${at}: columna muy angosta para cajones interiores.`);
        else{
          const kf=part('Frente de cajón interior',fw,fh,S.cb,2,2,n),KD=drawerParts(bw,bh,sl,n);
          const sh=Math.min(80,bh),k=(L?1:0)+(Rr?1:0);const ku=part('Suplemento de corredera',sl,sh,S.cb,1,0,k*C.sup*n);hw.screw+=3*k*n;
          for(let i=0;i<n;i++){
            const fy=y+gc+i*ih/n,by=fy+10;busy.push([by,by+(L||Rr?sh:45)]);const o={slide:sl*Math.max(.2,.6-.1*i),mv:`n${ci}-${zi}-${i}`};
            if(L)box(x,by,fz-sl,st,sh,sl,'b','z',{sp:'U',k:ku});if(Rr)box(x+w-st,by,fz-sl,st,sh,sl,'b','z',{sp:'U',k:ku});
            box(x+L+gc,fy,fz,fw,fh,t,'b','x',{...o,inner:1,sp:'D',k:kf,dp:'N'});drawer(x+L+(u-bw)/2,by,fz,bw,bh,sl,n,o,KD);
          }
          pk=part('Repisa fija',w,dep-ins,S.cb,1,0);box(x,y+ih,b,w,t,dep-ins,'b','x',{sp:'S'+ci,k:pk});hw.screw+=4;
          y1=y+ih+t;h1=h-ih-t;busy.push([y+ih,y+ih+t]);
          if(q.rod&&h1<1000)warn.push(`${at}: sobre los cajones quedan ${Math.round(h1)} mm; para camisas colgadas conviene al menos 1000.`);
        }
      }
      if(q.k!=='drawer'){
        // sp: alto libre desde la base del hueco hasta cada repisa, de abajo arriba; vacío = reparto igual
        const cl=(h1-q.s*t)/(q.s+1),own=q.s>0&&q.sp.length===q.s,mx=Math.max(0,h1-t),raw=own?q.sp:Array.from({length:q.s},(_,i)=>cl*(i+1)+t*i),pos=raw.map(p=>Math.min(p,mx));
        Object.assign(zs[zi],{y1,h1,pos,own});
        raw.forEach((p,i)=>{if(own&&p>mx+.5)err.push(`${at}: la repisa ${i+1} está a ${Math.round(p)} mm y el hueco solo admite ${Math.round(mx)}. Muévela más abajo.`)});
        const so=pos.slice().sort((a,b)=>a-b),gs=so.map((p,i)=>p-(i?so[i-1]+t:0));if(q.s)gs.push(h1-so[q.s-1]-t);
        const mg=q.s?Math.min(...gs):999;
        if(q.s&&own&&mg<0)err.push(`${at}: hay repisas encimadas. Sepáralas.`);
        else if(q.s&&own&&mg<60)warn.push(`${at}: hay un hueco de solo ${Math.round(mg)} mm junto a una repisa.`);
        if(q.rod&&q.s&&so[q.s-1]+t>h1-70&&so[q.s-1]<h1-45)err.push(`${at}: la repisa ${q.s} choca con la barra para colgar.`);
        const sd=dep-C.back-di;
        for(let i=0;i<q.s;i++){pk=part('Repisa móvil',w-C.shelf,sd,S.cb,1,0);box(x+C.shelf/2,y1+pos[i],b,w-C.shelf,t,sd,'b','x',{sp:'W',k:pk});hw.pin+=4;busy.push([y1+pos[i],y1+pos[i]+t])}
        if(q.s&&!own&&cl<60)err.push(`${at}: las repisas quedan a ${Math.round(cl)} mm entre sí.`);
        if(q.rod){hw.rod++;box(x,top-70,b+dep/2-12,w,25,25,'m','x',{sp:'B'});if(dep<500)warn.push(`${at}: para colgar ropa de frente conviene una profundidad interior de unos 550 mm; tienes ${dep}.`)}
      }
      if(q.k==='door'){
        const lw=Math.floor((X1-X0)/q.d-g),lh=Math.floor(Y1-Y0-(ht+hb)/2);
        const flap=q.dir!=='side',up=q.dir==='up',pn=flap?['Puerta abatible',...(S.fv?[lh,lw]:[lw,lh])]:['Puerta',lh,lw];
        const kd=part(...pn,S.cf,2,2,q.d);
        // Bisagras según alto y peso (tablero de unos 680 kg/m³), lo que pida más
        const kg=lw*lh*t*6.8e-7,au=flap?(lw>=1800||kg>=20?4:lw>=1200||kg>=12?3:2):Math.max(lh<=900?2:lh<=1600?3:lh<=2000?4:5,kg<=6?2:kg<=12?3:kg<=17?4:5),nh=q.hn||au,base=Y0+hb/2;
        const all=flap?hingePos(lw,nh,[]):hingePos(lh,nh,busy.map(([a,b])=>[a-base,b-base])),hp=all.filter(p=>p!==null).sort((a,b)=>a-b);
        hw.hinge+=nh*q.d;if(hg.push)hw.push+=q.d;else hw.pull+=q.d;Object.assign(zs[zi],{hn:au,kg,hp,hg:hg.id,mt:[],zn:hg.zero&&!flap?[(q.d===2||q.side==='l')&&!zl,(q.d===2||q.side==='r')&&!zr].filter(Boolean).length:0});
        if(flap){ // Pistones o elevadores hacia arriba, compases con freno hacia abajo: dos a partir de 600 mm de ancho o 12 kg
          const ns=lw>600||kg>=12?2:1;hw[up?'lift':'stay']+=ns;Object.assign(zs[zi],{q:q.dir,ns,lf:Math.round(lh*kg/10)*10});
          if(up&&lh>600)warn.push(`${at}: la puerta mide ${lh} mm de alto y muchos pistones admiten hasta 600. Confirma con la ficha del elevador.`);
          if(!up&&lh>D)warn.push(`${at}: abierta, la puerta sale ${lh} mm hacia delante, más que el fondo del mueble. Fíjalo bien a la pared para que no se vuelque.`);
          if(hg.ang>125)warn.push(`${at}: para una puerta abatible usa una bisagra de 95° a 110°.`);
        }
        if(hp.length<nh)err.push(`${at}: no hay sitio para ${nh} bisagras ${flap?'a lo ancho. Usa menos bisagras.':'sin chocar con repisas o cajones. Mueve una repisa o usa menos bisagras.'}`);
        if(q.hn&&q.hn<au)warn.push(`${at}: elegiste ${q.hn} bisagras por hoja; para ${flap?lw+' mm de ancho':lh+' mm'} y unos ${Math.round(kg)} kg se recomiendan ${au}.`);
        if(kg>22)warn.push(`${at}: cada hoja pesa unos ${Math.round(kg)} kg. Confirma con el fabricante cuántas bisagras necesita.`);
        if(t<hg.tmin||t>hg.tmax)warn.push(`${at}: la bisagra elegida es para puertas de ${hg.tmin} a ${hg.tmax} mm y la tuya es de ${t} mm.`);
        if(hg.cup<35&&kg>6)warn.push(`${at}: la cazoleta de ${hg.cup} mm es para puertas ligeras y esta pesa unos ${Math.round(kg)} kg.`);
        if(q.i&&!C.sup&&!((q.d===1&&q.side==='r'||zl)&&(q.d===1&&q.side==='l'||zr)))warn.push(`${at}: con esta bisagra y sin suplementos, los cajones interiores pueden chocar con la puerta. Usa una de protrusión cero o añade suplementos en Taller.`);
        if(hg.ang>125&&inset)warn.push(`${at}: confirma que tu bisagra de gran apertura exista para puerta interior.`);
        if(flap){
          const mt=inset?'interior':(up?zi===0:zi===nz-1)?'total':'medio',ty=hg.id+'|'+mt;hw.ht[ty]=(hw.ht[ty]||0)+nh;zs[zi].mt.push(mt);doors.push({L:lh,A:lw,pn,dir:q.dir,hg:hg.id,mt,left:false,pos:hp});
          for(const p of hp)box(X0+g/2+p-20,up?y+h-10:y,D-ins-60,40,10,45,'m','x',{hinge:1,sp:'H'});
          box(X0+g/2,base,zf,lw,lh,t,'f',S.fv?'y':'x',{sp:'O',k:kd,sh:inset?0:t,ov:!inset,flap:up?1:-1,deg:up?Math.min(mt==='total'?105:90,hg.ang):90,nopull:hg.push,tr,mv:`p${ci}-${zi}-0`});
        }else for(let i=0;i<q.d;i++){
          const hl=q.d===2?!i:q.side==='l',mt=inset?'interior':(hl?ci===0:ci===nc-1)?'total':'medio',ty=hg.id+'|'+mt;hw.ht[ty]=(hw.ht[ty]||0)+nh;
          if(!zs[zi].mt.includes(mt))zs[zi].mt.push(mt);doors.push({L:lh,A:lw,pn,dir:'side',hg:hg.id,mt,left:hl,pos:hp});
          // Junto a otro frente, una puerta no puede pasar de unos 110°
          const by=hl?gl:gr,ed=X0+g/2+i*(X1-X0)/q.d,ovl=hl?x-ed:ed+lw-x-w,deg=by?Math.min(95,hg.ang):mt==='total'?hg.ang:Math.min(110,hg.ang),zo=hl?zl:zr,hw3=(zo||!C.sup)&&q.i?1:10;
          for(const p of hp)box(hl?x:x+w-hw3,base+p-20,D-ins-60,hw3,40,45,'m','y',{hinge:1,sp:'H'});
          box(X0+g/2+i*(X1-X0)/q.d,base,zf,lw,lh,t,'f','y',{sp:'O',k:kd,door:hl?1:-1,sh:inset?0:zo?Math.max(0,Math.min(t,ovl)):t,thr:zo,ov:!inset,deg,nopull:hg.push,tr,mv:`p${ci}-${zi}-${i}`})}
        if(!flap&&hg.ang>125&&(gl||gr))warn.push(`${at}: el forro llega hasta el frente y puede impedir que la puerta pase de unos 95°. Confirma con la ficha de tu bisagra de gran apertura.`);
        if(!flap&&lw>600)warn.push(`${at}: hoja de ${lw} mm de ancho. Por encima de 600 mm suele descolgarse; usa dos hojas.`);
        if(Math.min(lw,flap?lh:lw)<150)err.push(`${at}: puerta de solo ${flap?lh+' mm de alto':lw+' mm de ancho'}.`);
      }
      if(q.k==='drawer'){
        const sl=lens.find(v=>v<=dep-ins-C.rear),fs=(Y1-Y0-(ht+hb)/2+g)/q.n,fh=Math.floor(fs-g),fw=Math.floor(X1-X0-g),bw=Math.floor(w-2*rw),bh=Math.min(250,Math.floor(h/q.n-35));
        const kq=S.fv?part('Frente de cajón',fh,fw,S.cf,2,2,q.n):part('Frente de cajón',fw,fh,S.cf,2,2,q.n);let KD;hw.pull+=q.n;
        zs[zi].bw=bw;const ok=sl&&bh>=60&&bw-2*t>=60;
        if(!sl)err.push(`${at}: la profundidad no alcanza para una corredera de ${minLen} mm. Usa al menos ${minLen+C.rear+ins+b} mm.`);
        else if(bh<60)err.push(`${at}: ${q.n} cajones no caben en ${h} mm de alto.`);
        else if(!ok)err.push(`${at}: columna muy angosta para cajones.`);
        else KD=drawerParts(bw,bh,sl,q.n);
        for(let i=0;i<q.n;i++){
          const o={slide:(sl||0)*Math.max(.2,.65-.12*i),mv:`c${ci}-${zi}-${i}`};
          box(X0+g/2,Y0+hb/2+i*fs,zf,fw,fh,t,'f',S.fv?'y':'x',{...o,front:1,tr,sp:'Q',k:kq});
          if(ok)drawer(x+(w-bw)/2,y+i*h/q.n+18,D-ins,bw,bh,sl,q.n,o,KD);
        }
      }
      top=y-t;
    });
    if(w>(t>=18?900:700)&&(nz>1||c.zones.some(q=>q.s||(q.k==='door'&&q.i))))warn.push(`Columna ${ci+1}: repisas de ${w} mm en ${t} mm de espesor pueden pandearse con peso. Añade una división.`);
    cols.push({x,w,zones:zs});
    if(ci<nc-1){pk=part('División vertical',Hi,dep,S.cb,1,0);box(x+w,y0,b,t,Hi,dep,'b','y',{sp:'V'+ci,k:pk});hw.screw+=4}
    x+=w+t;
  });
  const lo=[S.cols.some(c=>c.zones.some(q=>q.k==='door'))&&gd,S.cols.some(c=>c.zones.some(q=>q.k==='drawer'))&&gc].filter(v=>v&&v<2);if(lo.length)warn.push(`Con una luz de ${String(Math.min(...lo)).replace('.',',')} mm, puertas o frentes pueden rozar. Lo habitual es de 2 a 4 mm.`);
  if(H>1200||(H>600&&S.cols.some(c=>c.zones.some(q=>q.k==='drawer'||(q.k==='door'&&q.i)))))warn.push('Fija este mueble a la pared: puede volcarse, sobre todo con cajones abiertos.');
  const edge=parts.reduce((a,p)=>a+p.q*(p.el*p.L+p.ea*p.A),0)/1000*1.1;
  return{legs,lg,ext,ld,cols,parts,boxes,warn,err,hw,edge,doors};
}

// Todos los muebles del proyecto, con piezas numeradas de corrido.
const matIn=(G,id)=>G.mats.find(m=>m.id===id)||G.mats[0];
function project(J,G){
  const items=J.items.map(S=>calc(S,G.hw,G.hinges)),parts=[];
  items.forEach((R,it)=>R.parts.forEach(p=>{const S=J.items[it],m=p.mat==='fondo'?'fondo':matIn(G,p.mat).id;
    parts.push({id:parts.length+1,it,name:p.name,L:p.L,A:p.A,el:p.el,ea:p.ea,q:p.q*S.q,mat:m,th:m==='fondo'?S.b:S.t,cL:p.L-G.cut.canto*p.ea,cA:p.A-G.cut.canto*p.el,k:p.k})}));
  return{items,parts,sig:JSON.stringify(parts,(k,v)=>k==='k'?undefined:v)};
}
// Pasos de armado de un mueble. sp = grupos de piezas que se colocan en el paso; tx = instrucciones; back = se ve por detrás
function buildSteps(S,R){
  const has=p=>R.boxes.some(b=>b.sp===p),n=p=>R.boxes.filter(b=>b.sp===p).length,A=[],nc=S.cols.length,y0=S.z+S.t,rd=v=>Math.round(v),add=(t,sp,tx,o)=>A.push({t,sp:sp.filter(has),tx:tx.filter(Boolean),...o});
  // Peso de lo que ya está unido al levantarlo: sin puertas, cajones ni repisas móviles
  const kg=R.boxes.filter(b=>b.k&&!'DOQWU'.includes(b.sp[0])).reduce((a,b)=>a+b.w*b.h*b.d,0)*6.8e-7,two=kg>25||S.H>1500,divs=S.cols.slice(1).map((c,i)=>'V'+i),over=S.top==='over',under=S.bot==='under',frame=under&&S.z>0;
  const marks=R.cols.map((c,ci)=>{const L=[],B=R.boxes.filter(b=>b.x>c.x-1&&b.x+b.w<c.x+c.w+1),ys=f=>[...new Set(B.filter(f).map(b=>rd(b.y)))].sort((a,b)=>a-b);
    const f=ys(b=>b.sp==='S'+ci),w=ys(b=>b.sp==='W'),d=ys(b=>b.sp==='D'&&(S.db==='in'?b.dp==='L':b.dp==='K')),r=ys(b=>b.sp==='B');
    if(f.length)L.push(`repisas fijas a ${f.join(', ')}`);if(w.length)L.push(`repisas móviles a ${w.join(', ')}`);if(d.length)L.push(`base de los cajones a ${d.join(', ')}`);if(r.length)L.push(`barra a ${r.join(', ')}`);return L.length?`Columna ${ci+1}: ${L.join('; ')}.`:''}).filter(Boolean);
  add('Preparar y marcar',['L','R',...divs],['Separa las piezas por número y compáralas con la lista de cortes.','Marca y perfora los costados y divisiones acostados, antes de armar. Es más fácil y sale más parejo.',
    marks.length&&`Alturas en mm desde el piso hasta la cara de abajo de cada pieza${under||nc>1?`. En ${[under&&'los costados',nc>1&&'las divisiones'].filter(Boolean).join(' y ')}, resta ${y0}, porque se apoyan sobre el piso del mueble`:''}:`,...marks,R.doors.length&&'Haz las cazoletas de las puertas con la tabla Perforado de puertas.']);
  add('Unir la base',['L','P','Z',...(over?[]:['T'])],['Trabaja con el mueble acostado sobre su parte trasera, en un piso limpio.',frame&&'Arma primero el marco del zócalo, con los travesaños entre la pieza de delante y la de atrás, y atornilla el piso encima.',`${under?`Atornilla el piso por debajo del costado izquierdo, al ras por fuera${over?'':', y el techo al costado'}`:`Atornilla al costado izquierdo el piso${S.z?', el zócalo':''}${over?'':' y el techo'}`}. Perfora antes de cada tornillo para no reventar el canto.`,'Los cantos ya pegados van hacia el frente.']);
  S.cols.forEach((c,ci)=>{const last=ci===nc-1,s=has('S'+ci);
    add(last?(s?`Repisas fijas${nc>1?` de la columna ${ci+1}`:''} y costado derecho`:'Costado derecho'):`Columna ${ci+1}: ${s?'repisas fijas y ':''}división`,['S'+ci,last?'R':'V'+ci],[s&&'Coloca las repisas fijas a las alturas marcadas y atorníllalas desde el costado o la división.',last?'Cierra con el costado derecho y atornilla piso, techo y repisas.':'Coloca la división entre el piso y el techo y atorníllala por arriba y por abajo.',
      s&&ci>0&&'Si por el otro lado de la división ya hay una repisa a la misma altura y no puedes atornillar, usa tarugos o uniones excéntricas.'])});
  if(over)add('Techo',['T'],['Apoya el techo encima de los costados y atorníllalo desde arriba, al ras por los lados.']);
  add('Escuadra y fondo',['F'],['Voltea el mueble boca abajo, con ayuda, sobre una manta o cartón para no rayarlo.','Mide las dos diagonales del mueble. Si no son iguales, empuja la esquina de la más larga hasta igualarlas.','Fija el fondo con el mueble a escuadra. Es lo que evita que se deforme.'],{back:true});
  if(has('X'))add('Forro exterior',['X'],[`Presenta el forro alineado con el frente y sujétalo con prensas. Atorníllalo desde dentro del mueble con tornillos de ${Math.floor((2*S.t-5)/5)*5} mm como máximo.`]);
  add('Levantar, nivelar y fijar',[],[`${kg>50?'Levántalo entre varias personas o ármalo ya en su sitio':two?'Levántalo entre dos personas':'Levántalo'}: así pesa unos ${rd(kg)} kg.`,S.H>1500&&`Para levantarlo acostado necesitas al menos ${Math.ceil(Math.hypot(S.H,R.ext.d)/10)*10+20} mm libres hasta el techo de la habitación. Si no los hay, ármalo de pie.`,S.pat&&`Lleva ${R.hw.leg} patas de ${S.ph} mm, con ${S.ps} tornillo${S.ps>1?'s':''} cada una. No cuentan como paso ni como pieza numerada.`,`Llévalo a su lugar, nivélalo con ${S.pat?'las patas':'cuñas'} y fíjalo a la pared antes de colgar puertas o llenar cajones, para que no se vuelque.`]);
  A.push(...drawerSteps(S,R));
  if(has('D'))add('Rieles y cajones',['U','D'],[has('U')&&'Atornilla primero los suplementos en los lados que llevan bisagras.','Atornilla los rieles al mueble y a la caja, a nivel y a la misma altura en los dos lados. Sigue la ficha del riel.','Mete cada cajón y comprueba que corre sin rozar.'],{up:true});
  if(has('O')){const fl=R.doors.filter(d=>d.dir!=='side').length;add('Puertas',['O','H'],['Coloca las bisagras en las cazoletas y las bases en el costado, a las alturas perforadas.',`Cuelga ${n('O')>1?`las ${n('O')} puertas`:'la puerta'}${two?' con ayuda':''} y ajusta las bisagras hasta que las luces queden iguales.`,fl&&'En las que abren hacia arriba o abajo, sujeta la puerta mientras montas los pistones o compases. No la sueltes antes de probarlos.'])}
  if(has('Q'))add('Frentes de cajón',['Q'],['Presenta cada frente con cuñas del grueso de la luz y fíjalo a la caja desde dentro.','Ajusta antes de apretar del todo.']);
  // Dónde va cada agarradera; las que quedan igual se juntan en una línea
  const PL=new Map();for(const b of R.boxes)if(b.mat==='f'&&!b.nopull){const[c,z]=b.mv.slice(1).split('-'),k=(b.front?'Cajones|':'Puertas|')+handleAt(b,S.H);if(!PL.has(k))PL.set(k,new Set());PL.get(k).add(nc>1||S.cols[c].zones.length>1?`${nc>1?`columna ${+c+1}`:''}${nc>1&&S.cols[c].zones.length>1?', ':''}${S.cols[c].zones.length>1?`espacio ${+z+1}`:''}`:'')}
  const pulls=[...PL].map(([k,s])=>{const[a,b]=k.split('|'),w=[...s].filter(Boolean).join('; ');return`${a}${w?` (${w})`:''}: ${b}.`});
  add('Repisas, agarraderas y revisión',['W','B'],[has('W')&&'Pon los soportes a las alturas marcadas y apoya las repisas móviles.',has('B')&&'Monta la barra para colgar con sus soportes.',R.hw.pull&&`Coloca ${R.hw.pull>1?`las ${R.hw.pull} agarraderas`:'la agarradera'}.`,...pulls,'Abre y cierra todo, revisa que nada roce y que siga firme a la pared.']);
  return A;
}
// ---------- Secuencia de instalación ----------
// Una unidad es lo que se coloca de una vez: una pieza suelta, un cajón ya armado o una puerta con sus bisagras. b.un = su clave.
const MODES={rec:['Recomendada','Primero el cuerpo, acostado. Después cajones, puertas y repisas.'],
  up:['De abajo hacia arriba','De pie y en su sitio. Sirve cuando no hay altura para levantarlo armado.'],
  down:['De arriba hacia abajo','Empieza por el techo. Después, lo de más arriba va siempre primero.'],
  lr:['De izquierda a derecha','Desde el costado izquierdo, columna tras columna.'],
  rl:['De derecha a izquierda','Desde el costado derecho, columna tras columna.'],
  col:['Columna por columna','Primero el cuerpo. Después se termina cada columna completa antes de pasar a la siguiente.'],
  own:['Propia','El jefe de instalación decide el orden, pieza por pieza.'],
  free:['Libre','Sin orden fijo. El instalador ve los números y marca lo que va colocando.']};
const CARC='LRTPZSV',FIX='FIX';
function unitsOf(S,R){
  if(R.units)return R.units;const L=[],by=new Map(),cnt={},cx=b=>b.x+b.w/2,colOf=b=>{let i=0;R.cols.forEach((c,j)=>{if(cx(b)>c.x-1)i=j});return i};
  const add=(id,b)=>{let u=by.get(id);if(!u){u={id,sp:b.sp,kind:b.sp[0],bx:[],ci:colOf(b)};by.set(id,u);L.push(u)}u.bx.push(b);b.un=id;return u};
  const bound=u=>{for(const[a,d]of['xw','yh','zd'])u[a]=Math.min(...u.bx.map(b=>b[a])),u[d]=Math.max(...u.bx.map(b=>b[a]+b[d]))-u[a]};
  for(const b of R.boxes){const k=b.sp[0];if(k==='H'||k==='U')continue;
    if(b.mv)add(k+':'+b.mv,b);else{const g='LRTPZF'.includes(k)?b.sp:k==='S'||k==='V'?b.sp:k==='X'?'X':k+colOf(b),n=cnt[g]=(cnt[g]??-1)+1;add(g+':'+n,b)}}
  L.forEach(bound);
  // Las bisagras van con su puerta y los suplementos con su cajón
  const near=(b,k)=>{let r=null,m=1e9;for(const u of L)if(u.kind===k){const dx=Math.max(0,u.x-cx(b),cx(b)-u.x-u.w),dy=Math.max(0,u.y-b.y-b.h/2,b.y+b.h/2-u.y-u.h),d=dx+dy;if(d<m){m=d;r=u}}return r};
  for(const b of R.boxes)if(b.sp[0]==='H'||b.sp[0]==='U'){const u=near(b,b.sp[0]==='H'?'O':'D');if(u){u.bx.push(b);b.un=u.id}else add(b.sp+':0',b)}
  for(const u of L){u.ks=[...new Set(u.bx.filter(b=>b.k).map(b=>b.k))];const s=u.sp;
    u.name=s==='L'?'Costado izquierdo':s==='R'?'Costado derecho':s==='T'?'Techo':s==='P'?'Piso':s==='Z'?(u.bx[0].tz===1?'Travesaño de zócalo':u.bx[0].tz?'Zócalo trasero':'Zócalo'):s==='F'?'Fondo':u.kind==='S'?'Repisa fija':u.kind==='V'?'División':u.kind==='X'?(u.h<=S.t+1?'Forro de arriba':u.x<0?'Forro izquierdo':'Forro derecho'):u.kind==='D'?(u.bx.some(b=>b.inner)?'Cajón interior':'Caja de cajón'):u.kind==='Q'?'Frente de cajón':u.kind==='O'?'Puerta':u.kind==='W'?'Repisa móvil':u.kind==='B'?'Barra para colgar':'Suplementos';
    u.at='LRTPZFX'.includes(u.kind)?'':`${R.cols.length>1?(u.kind==='V'?`entre las columnas ${+s.slice(1)+1} y ${+s.slice(1)+2}`:`columna ${u.ci+1}, `):''}${u.kind==='V'?'':`a ${Math.round(u.y)} mm del piso`}`}
  for(const u of L)if(u.kind==='O'){const v=L.find(v=>v!==u&&v.kind==='O'&&v.id.replace(/-\d+$/,'')===u.id.replace(/-\d+$/,''));if(v)u.name=u.x<v.x?'Puerta izquierda':'Puerta derecha'}
  return R.units=L;
}
const onXY=(a,b)=>a.x<b.x+b.w-1&&b.x<a.x+a.w-1&&a.y<b.y+b.h-1&&b.y<a.y+a.h-1,touch=(a,b)=>['xw','yh','zd'].every(([p,s])=>a[p]<=b[p]+b[s]+3&&b[p]<=a[p]+a[s]+3);
// Razones por las que todavía no conviene colocar u, si ya está puesto lo que hay en 'on' (claves)
function early(u,U,on){
  const miss=f=>U.filter(v=>v!==u&&!on.has(v.id)&&f(v)),is=k=>v=>k.includes(v.kind),r=[];
  if(u.id===FIX){if(miss(is(CARC+'F')).length)r.push('Falta parte del cuerpo.');return r}
  if(CARC.includes(u.kind)){const p=U.filter(v=>on.has(v.id)&&CARC.includes(v.kind));if(p.length&&!p.some(v=>touch(u,v)))r.push('No toca ninguna pieza ya colocada: habría que sujetarla aparte.');if(on.has('F:0'))r.push('El fondo ya está puesto y estorba para atornillarla.');return r}
  if(u.kind==='F'){if(miss(is(CARC)).length)r.push('Falta parte del cuerpo. El fondo se fija con todo a escuadra.');return r}
  if(u.kind==='X'){if(miss(v=>'LRT'.includes(v.kind)&&touch(u,v)).length)r.push('Falta el costado o techo donde se atornilla.');return r}
  if(miss(v=>'LRVS'.includes(v.kind)&&touch(u,v)||'LRV'.includes(v.kind)&&(Math.abs(v.x+v.w-u.x)<30||Math.abs(u.x+u.w-v.x)<30)).length)r.push('Faltan los costados o divisiones donde se apoya.');
  if('DOQ'.includes(u.kind)&&!on.has(FIX))r.push('Conviene fijar antes el mueble a la pared, para que no se vuelque.');
  if(u.kind==='Q'&&miss(v=>v.id==='D:'+u.id.slice(2)).length)r.push('Falta la caja de ese cajón.');
  if(u.kind==='O'&&miss(v=>'DWB'.includes(v.kind)&&onXY(u,v)&&v.z<u.z).length)r.push('Queda algo por colocar detrás de esta puerta.');
  return r;
}
// Orden de las unidades según la secuencia elegida. FIX es el momento de fijar el mueble a la pared.
function orderOf(S,R,m,own=[]){
  const U=unitsOf(S,R),ids=l=>l.map(u=>u.id),of=(...k)=>k.flatMap(x=>U.filter(u=>u.sp===x)),nc=S.cols.length,over=S.top==='over',sh=ci=>U.filter(u=>u.sp==='S'+ci).sort((a,b)=>a.y-b.y);
  if(m==='own'){const all=orderOf(S,R,'rec'),ok=own.filter((k,i)=>all.includes(k)&&own.indexOf(k)===i);return[...ok,...all.filter(k=>!ok.includes(k))]}
  const V=U.filter(u=>u.kind==='V'),A=U.filter(u=>u.kind==='S').sort((a,b)=>a.y-b.y||a.x-b.x);let c;
  if(m==='up')c=[...(S.bot==='under'?of('Z','P'):of('P','Z')),...of('L','R'),...V,...A,...of('T')];
  else if(m==='down')c=[...of('T','L','R'),...V,...A.sort((a,b)=>b.y-a.y||a.x-b.x),...of('P','Z')];
  else if(m==='rl'){c=[...of('R','P','Z'),...(over?[]:of('T'))];for(let i=nc-1;i>=0;i--)c.push(...sh(i),...(i?of('V'+(i-1)):[]));c.push(...of('L'),...(over?of('T'):[]))}
  else{c=[...of('L','P','Z'),...(over?[]:of('T'))];for(let i=0;i<nc;i++)c.push(...sh(i),...of(i<nc-1?'V'+i:'R'));if(over)c.push(...of('T'))}
  const out=[...ids(c),...ids(of('F')),...ids(of('X')),FIX],on=new Set(out),K='UDQWBO',kd=u=>K.indexOf(u.kind),mx=u=>u.x+u.w/2,my=u=>u.y+u.h/2;
  const cmp={up:(a,b)=>a.y-b.y||a.x-b.x,down:(a,b)=>b.y+b.h-a.y-a.h||a.x-b.x,lr:(a,b)=>mx(a)-mx(b)||a.y-b.y,rl:(a,b)=>mx(b)-mx(a)||a.y-b.y,col:(a,b)=>a.ci-b.ci||kd(a)-kd(b)||a.y-b.y}[m]||((a,b)=>'UDOQWB'.indexOf(a.kind)-'UDOQWB'.indexOf(b.kind)||mx(a)-mx(b)||my(a)-my(b));
  const left=U.filter(u=>K.includes(u.kind)).sort(cmp);
  while(left.length){let i=m==='rec'?0:left.findIndex(u=>!early(u,U,on).length);if(i<0)i=0;const[u]=left.splice(i,1);out.push(u.id);on.add(u.id)}
  return out;
}
const seqOf=S=>S.seq?.m||'rec';
// Pasos para armar cada tipo de cajón. box = {id: cajón que se dibuja, o: orden en que entran sus piezas}
function drawerSteps(S,R){
  const T=new Map(),dIn=S.dl==='in',bIn=S.db==='in',g=Math.min(S.dr,Math.floor(S.t/2));
  for(const u of unitsOf(S,R))if(u.kind==='D'){const B=u.bx.filter(b=>b.dp),k=B.map(b=>b.k).join();if(!B.length)continue;const e=T.get(k);if(e)e.n++;else T.set(k,{u,B,n:1})}
  return[...T.values()].map(({u,B,n})=>{const p=k=>B.find(b=>b.dp===k),L=p('L'),K=p('K'),N=p('N'),W=Math.round(p('R').x+p('R').w-L.x),D=Math.round(p('F').z+p('F').d-p('B').z);
    const o=dIn?(bIn?['F','L','R','K','B']:['F','L','R','B','K']):bIn?['L','F','B','K','R']:['L','F','B','R','K'];if(N)o.push('N');
    return{t:`Armar ${n>1?`los ${n} cajones`:'el cajón'}${N?` interior${n>1?'es':''}`:''} de ${W} × ${D} mm`,sp:[],un:[],up:true,box:{id:u.id,o},tx:[
      bIn&&g>0&&`Antes de armar, haz en las cuatro piezas una ranura de ${g} mm de hondo, a 10 mm del borde de abajo y del grueso de la base (${S.b} mm).`,
      dIn?'Los laterales van por dentro: atornilla el frente y la trasera sobre sus puntas, al ras por fuera.':'Los laterales van por fuera: el frente y la trasera se atornillan entre los dos.',
      bIn?(g>0?`Desliza la base en la ranura antes de cerrar con ${dIn?'la trasera':'el último lateral'}.`:'La base va por dentro, entre las cuatro piezas: apóyala en listones atornillados a 10 mm del borde de abajo.'):'Clava la base por debajo, de borde a borde.',
      'Antes de apretar del todo, mide las dos diagonales: si son iguales, la caja está a escuadra.',
      dIn&&`El riel mide ${D} mm y el lateral ${Math.round(L.d)}: sus extremos quedan sobre las puntas del frente y la trasera.`,
      N&&'Al final, fija el frente del cajón interior desde dentro de la caja.'].filter(Boolean)}});
}
// Posición y encuadre de un cajón suelto, con sus piezas separadas
function boxView(R,st){
  const B=R.boxes.filter(b=>b.un===st.box.id&&b.dp&&b.dp!=='N'),mn=(a)=>Math.min(...B.map(b=>b[a])),mx=(a,d)=>Math.max(...B.map(b=>b[a]+b[d])),x=mn('x'),y=mn('y'),z=mn('z'),w=mx('x','w')-x,h=mx('y','h')-y,d=mx('z','d')-z,ex=w*.22+40,ey=h*.5+50,ez=d*.22+40;
  return{dy:ey+10-y,v:{L:[-ex,0,0],R:[ex,0,0],F:[0,0,ez],B:[0,0,-ez],K:[0,-ey,0],N:[0,0,ez*2]},c:[x+w/2,(ey+h)/2+10,z+d/2],r:Math.hypot(w+2*ex,h+ey,d+2*ez)/2};
}
// Pasos según la secuencia del mueble. un = unidades que se colocan en el paso
function seqSteps(S,R){
  const m=seqOf(S),U=unitsOf(S,R),B=buildSteps(S,R);for(const s of B)if(!s.box)s.un=[...new Set(R.boxes.filter(b=>s.sp.includes(b.sp)).map(b=>b.un))];
  if(m==='rec')return B;
  const at=t=>B.find(s=>s.t===t),prep=at('Preparar y marcar'),fix=at('Levantar, nivelar y fijar'),end=B[B.length-1],fin={t:'Agarraderas y revisión',un:[],sp:[],tx:end.tx.filter(t=>!/^(Pon los soportes|Monta la barra)/.test(t))},by=new Map(U.map(u=>[u.id,u]));
  const fx={...fix,t:m==='up'?'Nivelar y fijar':fix.t,tx:m==='up'?[`Pega el mueble a la pared y nivélalo con ${S.pat?'las patas':'cuñas'}.`,S.pat&&`Lleva ${R.hw.leg} patas de ${S.ph} mm, con ${S.ps} tornillo${S.ps>1?'s':''} cada una.`,'Fíjalo a la pared antes de colgar puertas o meter cajones, para que no se vuelque.'].filter(Boolean):fix.tx};
  if(m==='free')return[{...prep,un:prep.un},{...fx,un:[]},...B.filter(s=>s.box),fin];
  const on=new Set(),body=[],two=S.H>1500,st=B.find(s=>s.sp.includes('X')),low=n=>n[0].toLowerCase()+n.slice(1);
  for(const id of orderOf(S,R,m,S.seq?.o)){
    if(id===FIX){body.push({...fx,un:[],id});on.add(id);continue}
    const u=by.get(id),k=u.kind;if(k==='D'&&!body.some(s=>s.box))body.push(...B.filter(s=>s.box)); // las cajas se arman antes de meter la primera
    const tx=[],J=U.filter(v=>v!==u&&on.has(v.id)&&CARC.includes(v.kind)&&touch(u,v)),n=J.map(v=>low(v.name)),nm=[...new Set(n)].map(x=>{const c=n.filter(y=>y===x).length;return c>1?`${c} × ${x}`:x}).join(', ');
    const first=!on.size;
    if(CARC.includes(k)){
      if(first)tx.push(m==='up'?'Es la primera pieza. Ponla en su sitio definitivo y a nivel, un poco separada de la pared.':'Es la primera pieza. Trabaja con el mueble acostado sobre su parte trasera, en un piso limpio.');
      if(k==='S')tx.push(`Va con la cara de abajo a ${Math.round(u.y)} mm del piso.`);
      if(nm)tx.push(`Se atornilla a: ${nm}. Perfora antes de cada tornillo.`);
      if(first||k==='L'||k==='R')tx.push('El canto pegado va hacia el frente.');
      if(m==='up'&&'LRV'.includes(k)&&two)tx.push('Entre dos personas: una la sujeta a plomo mientras la otra atornilla.');
      if('LR'.includes(k)&&!first&&U.some(v=>v.kind==='S'&&v.ci===(k==='L'?0:S.cols.length-1)&&on.has(v.id)))tx.push('Atornilla también las repisas fijas ya puestas.');
    }else if(k==='F')tx.push(m==='up'?'Con el mueble separado de la pared, trabaja por detrás.':'Voltea el mueble boca abajo, con ayuda, sobre una manta o cartón.','Mide las dos diagonales. Si no son iguales, empuja la esquina de la más larga hasta igualarlas.','Fija el fondo con el mueble a escuadra.');
    else if(k==='X')tx.push(...(st?.tx||[]));
    else if(k==='D')tx.push(u.bx.some(b=>b.sp==='U')&&'Atornilla primero los suplementos en el lado de las bisagras.','Usa la caja ya armada. Atornilla los rieles a nivel, a la misma altura en los dos lados, y comprueba que corre sin rozar.');
    else if(k==='O'){const d=u.bx.find(b=>b.sp==='O');tx.push('Coloca las bisagras en las cazoletas y las bases en el costado.','Cuelga la puerta y ajusta hasta que las luces queden iguales.',d?.flap&&'Sujétala mientras montas los pistones o compases.')}
    else if(k==='Q')tx.push('Preséntalo con cuñas del grueso de la luz y fíjalo a la caja desde dentro. Ajusta antes de apretar del todo.');
    else if(k==='W')tx.push(`Pon los soportes y apóyala con la cara de abajo a ${Math.round(u.y)} mm del piso.`);
    else if(k==='B')tx.push(`Monta los soportes a ${Math.round(u.y)} mm del piso y coloca la barra.`);
    const w=m==='own'?early(u,U,on):[];
    body.push({t:u.name+(u.at?`, ${u.at}`:''),un:[id],sp:[u.sp],id,tx:tx.filter(Boolean),w,back:k==='F',up:k==='D'});on.add(id)}
  return[prep,...body,fin];
}
// Corte guillotina con tableros enteros (M) y retazos (stock). Prueba varios órdenes y usa los menos tableros posibles.
function pack(parts,M,cut,rot,stock){
  const K=cut.kerf,tr=cut.trim,L=M.SL-2*tr+K,A=M.SA-2*tr+K,items=[],bad=new Set();
  const offs=stock.flatMap(o=>Array.from({length:o.q},()=>o)).sort((p,q)=>p.l*p.a-q.l*q.a);
  const fits=(l,a,X,Y)=>(l<=X&&a<=Y)||(rot&&a<=X&&l<=Y);
  for(const p of parts)for(let i=0;i<p.q;i++){const l=p.cL+K,a=p.cA+K;fits(l,a,L,A)?items.push({id:p.id,l,a}):bad.add(p.id)}
  const sorts=[(p,q)=>q.l*q.a-p.l*p.a,(p,q)=>q.a-p.a||q.l-p.l,(p,q)=>q.l-p.l||q.a-p.a,(p,q)=>Math.max(q.l,q.a)-Math.max(p.l,p.a)];
  let best=null;
  for(const s of sorts)for(const split of[0,1,2]){
    const bins=[],left=offs.slice();
    const open=(l,a,t,off)=>bins.push({L:l,A:a,tr:t,off,free:[{x:0,y:0,l:l-2*t+K,a:a-2*t+K}],put:[]});
    for(const it of items.slice().sort(s)){
      const find=()=>{let r=null;for(const sh of bins){sh.free.forEach((f,fi)=>{for(const o of rot?[0,1]:[0]){const l=o?it.a:it.l,a=o?it.l:it.a;if(l<=f.l&&a<=f.a){const sc=Math.min(f.l-l,f.a-a);if(!r||sc<r.sc)r={sc,sh,f,fi,l,a}}}});if(r)break}return r};
      let r=find();
      if(!r){const i=left.findIndex(o=>fits(it.l,it.a,o.l+K,o.a+K));if(i>=0){const o=left.splice(i,1)[0];open(o.l,o.a,0,o.id)}else open(M.SL,M.SA,tr,'');r=find()}
      const{sh,f,fi,l,a}=r;sh.free.splice(fi,1);sh.put.push({id:it.id,x:f.x+sh.tr,y:f.y+sh.tr,l:l-K,a:a-K});
      const h=split===0?f.l-l<f.a-a:split===1;
      sh.free.push(...(h?[{x:f.x+l,y:f.y,l:f.l-l,a},{x:f.x,y:f.y+a,l:f.l,a:f.a-a}]:[{x:f.x+l,y:f.y,l:f.l-l,a:f.a},{x:f.x,y:f.y+a,l,a:f.a-a}]).filter(q=>q.l>K&&q.a>K));
    }
    const nw=bins.filter(b=>!b.off),last=nw.length?nw[nw.length-1].put.reduce((m,p)=>m+p.l*p.a,0):0,sc=nw.length*1e9+last;
    if(!best||sc<best.sc)best={sc,bins};
  }
  const big=f=>Math.max(f.l,f.a)>=cut.minL&&Math.min(f.l,f.a)>=cut.minA;
  return{bad:[...bad],sheets:best.bins.sort((p,q)=>!!q.off-!!p.off).map(s=>({L:s.L,A:s.A,off:s.off,put:s.put,rest:s.free.map(f=>({x:f.x+s.tr,y:f.y+s.tr,l:Math.floor(f.l-K),a:Math.floor(f.a-K)})).filter(big)}))};
}
function planAll(Q,G){
  const keys=[...new Set(Q.parts.map(p=>p.mat+'|'+p.th))].sort((a,b)=>a.startsWith('fondo')-b.startsWith('fondo'));
  return keys.map(key=>{const[m,th]=key.split('|'),M=m==='fondo'?G.fondo:matIn(G,m);
    return{key,mat:m,th:+th,...pack(Q.parts.filter(p=>p.mat===m&&p.th===+th),M,G.cut,m==='fondo'||!M.veta,G.off.filter(o=>o.mat===m&&o.t===+th))}});
}
const r2=v=>Math.round((v+1e-9)*100)/100;
// Los tableros nuevos se reparten entre los muebles según la superficie que usa cada uno.
function costs(J,G,Q,P){
  const pr=G.pr,sum=o=>Object.values(o).reduce((a,b)=>a+b,0),rows=J.items.map(()=>({mat:0,hw:0,lab:0})),boards=[];
  for(const g of P){
    const M=g.mat==='fondo'?G.fondo:matIn(G,g.mat),n=g.sheets.filter(s=>!s.off).length,c=n*M.price,ps=Q.parts.filter(p=>p.mat===g.mat&&p.th===g.th),ar=ps.reduce((a,p)=>a+p.q*p.L*p.A,0)||1;
    boards.push({key:g.key,mat:g.mat,th:g.th,n,off:g.sheets.length-n,price:M.price,c});
    ps.forEach(p=>rows[p.it].mat+=c*p.q*p.L*p.A/ar);
  }
  const tot={leg:{},ls:0,edge:0,hinge:0,push:0,lift:0,stay:0,slide:{},pull:0,rod:0,pin:0,screw:0,ht:{}};
  J.items.forEach((S,i)=>{const R=Q.items[i],h=R.hw,q=S.q;
    rows[i].hw=q*(R.edge*pr.c+Object.entries(h.ht).reduce((a,[k,n])=>a+n*hingeIn(G.hinges,k.split('|')[0],G.hw.hinge).price,0)+h.push*pr.e+h.lift*pr.l+h.stay*pr.b+sum(h.slide)*pr.s+h.pull*pr.j+h.rod*pr.r+h.leg*pr.p+pr.x);rows[i].lab=q*S.hrs*G.biz.rate;
    tot.edge+=q*R.edge;tot.ls+=q*h.ls;if(h.leg)tot.leg[S.ph]=(tot.leg[S.ph]||0)+q*h.leg;for(const k of['hinge','push','lift','stay','pull','rod','pin','screw'])tot[k]+=q*h[k];
    for(const k of['slide','ht'])for(const l in h[k])tot[k][l]=(tot[k][l]||0)+q*h[k][l]});
  rows.forEach(r=>{r.cost=r.mat+r.hw+r.lab;r.sale=r2(r.cost*(1+G.biz.margin/100))});
  const s=k=>r2(rows.reduce((a,r)=>a+r[k],0)),sub=r2(s('sale')+J.extra),tax=r2(sub*G.biz.tax/100);
  return{rows,boards,tot,nslide:sum(tot.slide),mat:s('mat'),hw:s('hw'),lab:s('lab'),cost:s('cost'),sale:s('sale'),profit:r2(s('sale')-s('cost')),sub,tax,total:r2(sub+tax)};
}
