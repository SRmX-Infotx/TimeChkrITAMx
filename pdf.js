// Generador mínimo de PDF (texto, rectángulos y fotos JPEG). Coordenadas en mm desde arriba a la izquierda.
class Pdf{
  static W=[278,278,355,556,556,889,667,191,333,333,389,584,278,333,278,278,556,556,556,556,556,556,556,556,556,556,278,278,584,584,584,556,1015,667,667,722,722,667,611,778,722,278,500,667,556,833,722,778,667,778,722,667,611,722,667,944,667,667,611,278,278,278,469,556,333,556,556,500,556,556,278,556,556,222,222,500,222,833,556,556,556,556,333,500,278,556,500,722,500,500,500,334,260,334,584];
  static X={'€':128,'‚':130,'„':132,'…':133,'‘':145,'’':146,'“':147,'”':148,'•':149,'–':150,'—':151,'™':153};
  constructor(w=210,h=297){this.w=w;this.h=h;this.pages=[];this.ops=[];this.imgs=[];this.page()}
  page(){this.pages.push([]);this.ops.push([]);return this}
  n(v){return(+v).toFixed(2)}
  op(o){this.ops[this.ops.length-1].push(o)}
  put(s){this.pages[this.pages.length-1].push(s)}
  col(c){c=/^#[0-9a-f]{6}$/i.test(c)?c:'#000000';return[1,3,5].map(i=>(parseInt(c.slice(i,i+2),16)/255).toFixed(3)).join(' ')}
  width(s,size,b){let w=0;for(const c of String(s).normalize('NFD').replace(/[\u0300-\u036f]/g,'')){const i=c.charCodeAt(0)-32;w+=(Pdf.W[i]??556)*(b&&/[^\d.,\s]/.test(c)?1.07:1)}return w*size/1000/72*25.4}
  enc(s){return[...String(s).normalize('NFC')].map(c=>{const k=c.codePointAt(0),v=Pdf.X[c]??(k===0xa0||k===0x202f?32:k<32?32:k<127||(k>160&&k<256)?k:63);return v===40||v===41||v===92?'\\'+String.fromCharCode(v):String.fromCharCode(v)}).join('')}
  text(x,y,s,size=10,{b=false,align='l',color='#141a33'}={}){const w=align==='l'?0:this.width(s,size,b),X=align==='r'?x-w:align==='c'?x-w/2:x;this.op({s:[...String(s).normalize('NFC')].map(c=>this.enc(c)==='?'?'?':c).join(''),x:X,y,size,b,color});
    this.put(`BT ${this.col(color)} rg /F${b?2:1} ${size} Tf ${this.n(X*72/25.4)} ${this.n((this.h-y)*72/25.4)} Td (${this.enc(s)}) Tj ET`)}
  fit(s,size,b,max){s=String(s);if(this.width(s,size,b)<=max)return s;while(s&&this.width(s+'…',size,b)>max)s=s.slice(0,-1);return s+'…'}
  wrap(s,size,max){const out=[];for(const par of String(s).split('\n')){let l='';for(const w of par.split(' ')){const t=l?l+' '+w:w;if(this.width(t,size)>max&&l){out.push(l);l=w}else l=t}out.push(this.fit(l,size,false,max))}return out}
  rect(x,y,w,h,{fill,stroke,lw=.2,dash}={}){if(!(w>0&&h>0))return;this.op({x,y,w,h,fill,stroke,lw,dash});const k=72/25.4;this.put(`q ${fill?this.col(fill)+' rg ':''}${stroke?this.col(stroke)+' RG '+this.n(lw*k)+' w ':''}${dash?'[3 2] 0 d ':''}${this.n(x*k)} ${this.n((this.h-y-h)*k)} ${this.n(w*k)} ${this.n(h*k)} re ${fill&&stroke?'B':fill?'f':'S'} Q`)}
  line(x,y,X,Y,lw=.2,c='#141a33'){this.op({x,y,X,Y,lw,c});const k=72/25.4;this.put(`q ${this.col(c)} RG ${this.n(lw*k)} w ${this.n(x*k)} ${this.n((this.h-y)*k)} m ${this.n(X*k)} ${this.n((this.h-Y)*k)} l S Q`)}
  image(url,pw,ph,x,y,w,h){const k=72/25.4;this.imgs.push({d:atob(url.split(',')[1]),pw,ph,url});this.op({i:this.imgs.length-1,x,y,w,h});this.put(`q ${this.n(w*k)} 0 0 ${this.n(h*k)} ${this.n(x*k)} ${this.n((this.h-y-h)*k)} cm /I${this.imgs.length-1} Do Q`)}
  // Dibuja la página i en un lienzo; k = píxeles por mm. Lo mismo que se escribe en el archivo.
  async draw(cv,i,k){
    const c=cv.getContext('2d'),pt=25.4/72;this.pics??=this.imgs.map(m=>{const e=new Image();e.src=m.url;return e.decode().then(()=>e,()=>null)});const pics=await Promise.all(this.ops[i].filter(o=>o.i!==undefined).map(async o=>[o.i,await this.pics[o.i]])),P=new Map(pics);
    c.setTransform(k,0,0,k,0,0);c.fillStyle='#fff';c.fillRect(0,0,this.w,this.h);c.textBaseline='alphabetic';
    for(const o of this.ops[i]){
      if(o.s!==undefined){c.font=`${o.b?'bold ':''}${o.size*pt}px Helvetica,Arial,"Liberation Sans",sans-serif`;c.fillStyle=o.color;c.fillText(o.s,o.x,o.y)}
      else if(o.i!==undefined){const e=P.get(o.i);if(e)c.drawImage(e,o.x,o.y,o.w,o.h)}
      else if(o.X!==undefined){c.setLineDash([]);c.strokeStyle=o.c;c.lineWidth=o.lw;c.beginPath();c.moveTo(o.x,o.y);c.lineTo(o.X,o.Y);c.stroke()}
      else{if(o.fill){c.fillStyle=o.fill;c.fillRect(o.x,o.y,o.w,o.h)}if(o.stroke){c.setLineDash(o.dash?[3*pt,2*pt]:[]);c.strokeStyle=o.stroke;c.lineWidth=o.lw;c.strokeRect(o.x,o.y,o.w,o.h)}}
    }
  }
  bytes(){
    const o=[],k=72/25.4,add=s=>o.push(s),np=this.pages.length,first=5+this.imgs.length;
    add('<</Type/Catalog/Pages 2 0 R>>');add(`<</Type/Pages/Count ${np}/Kids[${this.pages.map((_,i)=>first+i*2+' 0 R').join(' ')}]>>`);
    for(const f of['Helvetica','Helvetica-Bold'])add(`<</Type/Font/Subtype/Type1/BaseFont/${f}/Encoding/WinAnsiEncoding>>`);
    for(const i of this.imgs)add(`<</Type/XObject/Subtype/Image/Width ${i.pw}/Height ${i.ph}/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode/Length ${i.d.length}>>\nstream\n${i.d}\nendstream`);
    this.pages.forEach((p,i)=>{const s=p.join('\n');
      add(`<</Type/Page/Parent 2 0 R/MediaBox[0 0 ${this.n(this.w*k)} ${this.n(this.h*k)}]/Resources<</Font<</F1 3 0 R/F2 4 0 R>>/XObject<<${this.imgs.map((_,j)=>`/I${j} ${5+j} 0 R`).join(' ')}>>>>/Contents ${first+i*2+1} 0 R>>`);
      add(`<</Length ${s.length}>>\nstream\n${s}\nendstream`)});
    let r='%PDF-1.4\n%\xe2\xe3\xcf\xd3\n';const at=o.map((s,i)=>{const a=r.length;r+=`${i+1} 0 obj\n${s}\nendobj\n`;return a}),x=r.length;
    r+=`xref\n0 ${o.length+1}\n0000000000 65535 f \n${at.map(a=>String(a).padStart(10,'0')+' 00000 n \n').join('')}trailer\n<</Size ${o.length+1}/Root 1 0 R>>\nstartxref\n${x}\n%%EOF`;
    const u=Uint8Array.from(r,c=>c.charCodeAt(0));u.doc=this;return u;
  }
}
