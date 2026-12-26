// Vista 3D con WebGL, sin bibliotecas. solids: {x,y,z,w,h,d,color,img,tw,th,g,piv:{x,z,a}} gira sobre un eje vertical; piv:{y,z,a,ax:'x'}, sobre uno horizontal
class Vista3D{
  constructor(cv){
    const gl=this.gl=cv.getContext('webgl',{antialias:true,alpha:true,premultipliedAlpha:false});if(!gl)throw Error('sin WebGL');
    this.cv=cv;this.tex=new Map();
    const sh=(t,s)=>{const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);return o},p=this.p=gl.createProgram();
    gl.attachShader(p,sh(gl.VERTEX_SHADER,'attribute vec3 p,n,c;attribute vec2 t;uniform mat4 m;varying vec3 vc;varying vec2 vt;void main(){gl_Position=m*vec4(p,1.);vt=t;vc=c*(dot(n,n)<.1?1.:.66+.4*max(0.,dot(n,normalize(vec3(-.45,.75,.85)))));}'));
    gl.attachShader(p,sh(gl.FRAGMENT_SHADER,'precision mediump float;varying vec3 vc;varying vec2 vt;uniform sampler2D s;uniform float k,a;void main(){gl_FragColor=vec4(vc*(k>.5?texture2D(s,vt).rgb:vec3(1.)),a);}'));
    gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error('shader');gl.useProgram(p);
    this.buf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,this.buf);
    [['p',3,0],['n',3,12],['t',2,24],['c',3,32]].forEach(([n,s,o])=>{const l=gl.getAttribLocation(p,n);gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,s,gl.FLOAT,false,44,o)});
    this.u=n=>gl.getUniformLocation(p,n);gl.enable(gl.DEPTH_TEST);gl.enable(gl.POLYGON_OFFSET_FILL);gl.polygonOffset(1,1);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);
  }
  texture(img){
    if(this.tex.has(img))return this.tex.get(img);
    const gl=this.gl,t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,img);
    gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
    const e=gl.getExtension('EXT_texture_filter_anisotropic');if(e)gl.texParameterf(gl.TEXTURE_2D,e.TEXTURE_MAX_ANISOTROPY_EXT,4);
    this.tex.set(img,t);return t;
  }
  build(solids,floor){
    const groups=new Map(),lines=[],rgb=c=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16)/255);
    const of=i=>{if(!groups.has(i))groups.set(i,[]);return groups.get(i)};
    for(const s of solids){
      const o=[s.x,s.y,s.z],e=[s.w,s.h,s.d];if(!(e[0]>0&&e[1]>0&&e[2]>0))continue;
      const out=of(s.img||null),c=s.img?[1,1,1]:rgb(s.color),gi='xyz'.indexOf(s.g),ca=Math.cos(s.piv?.a||0),sa=Math.sin(s.piv?.a||0);
      const rot=(v,d)=>{if(!s.piv)return v;if(s.piv.ax){const Y=v[1]-(d?0:s.piv.y),Zz=v[2]-(d?0:s.piv.z);return[v[0],Y*ca-Zz*sa+(d?0:s.piv.y),Y*sa+Zz*ca+(d?0:s.piv.z)]}const X=v[0]-(d?0:s.piv.x),Zz=v[2]-(d?0:s.piv.z);return[X*ca+Zz*sa+(d?0:s.piv.x),v[1],-X*sa+Zz*ca+(d?0:s.piv.z)]};
      for(let a=0;a<3;a++)for(const q of[0,1]){
        const u=(a+1)%3,v=(a+2)%3,n=[0,0,0];n[a]=q?1:-1;const N=rot(n,true);
        for(const[i,j]of[[0,0],[1,0],[1,1],[0,0],[1,1],[0,1]]){const P=o.slice();P[a]+=q*e[a];P[u]+=i*e[u];P[v]+=j*e[v];
          const t=u===gi?[P[v]/s.tw,-P[u]/s.th]:[P[u]/s.tw,-P[v]/s.th];out.push(...rot(P),...N,...t,...c)}
        if(!q)for(const[i,j]of[[0,0],[1,0],[0,1],[1,1]])for(const k of[0,1]){const P=o.slice();P[a]+=k*e[a];P[u]+=i*e[u];P[v]+=j*e[v];lines.push(...rot(P),0,0,0,0,0,0,0,0)}
      }
    }
    if(floor){const[x,z,r,c]=floor,f=of(null),k=rgb(c);for(let i=0;i<48;i++)for(const v of[[0,0],[Math.cos(i*Math.PI/24)*r,Math.sin(i*Math.PI/24)*r],[Math.cos((i+1)*Math.PI/24)*r,Math.sin((i+1)*Math.PI/24)*r]])f.push(x+v[0],-3,z+v[1],0,0,0,0,0,...k)}
    this.parts=[];let all=[];for(const[img,v]of groups){this.parts.push({img,at:all.length/11,n:v.length/11});all=all.concat(v)}
    this.ln={at:all.length/11,n:lines.length/11};all=all.concat(lines);
    this.gl.bufferData(this.gl.ARRAY_BUFFER,new Float32Array(all),this.gl.STATIC_DRAW);
  }
  // Primer sólido que toca el rayo que sale del punto (nx,ny), de -1 a 1 en cada eje: {s: sólido, p: punto}. Sin sólido, p queda a la distancia del centro
  pick(nx,ny,solids,c,rad,cam){
    const as=this.cv.width/this.cv.height,f=1/Math.tan(Math.PI*17.5/180),d=rad*Math.hypot(1,f)/Math.min(1,as)*cam.r,sa=Math.sin(cam.a),ca=Math.cos(cam.a),sp=Math.sin(cam.p),cp=Math.cos(cam.p);
    const X=[ca,0,-sa],Y=[-sa*sp,cp,-ca*sp],Q=[sa*cp,sp,ca*cp],E=c.map((v,i)=>v+Q[i]*d),D=X.map((v,i)=>v*nx*as/f+Y[i]*ny/f-Q[i]);
    let best=null,bt=1/0;
    for(const s of solids){
      let e=E,v=D;if(s.piv?.ax){const k=Math.cos(s.piv.a),n=Math.sin(s.piv.a),y=E[1]-s.piv.y,z=E[2]-s.piv.z;e=[E[0],y*k+z*n+s.piv.y,-y*n+z*k+s.piv.z];v=[D[0],D[1]*k+D[2]*n,-D[1]*n+D[2]*k]}else if(s.piv){const k=Math.cos(s.piv.a),n=Math.sin(s.piv.a),x=E[0]-s.piv.x,z=E[2]-s.piv.z;e=[x*k-z*n+s.piv.x,E[1],x*n+z*k+s.piv.z];v=[D[0]*k-D[2]*n,D[1],D[0]*n+D[2]*k]}
      const o=[s.x,s.y,s.z],w=[s.w,s.h,s.d];let a=0,b=1/0;
      for(let i=0;i<3;i++){if(Math.abs(v[i])<1e-9){if(e[i]<o[i]||e[i]>o[i]+w[i]){a=1;b=0}continue}const p=(o[i]-e[i])/v[i],q=(o[i]+w[i]-e[i])/v[i];a=Math.max(a,Math.min(p,q));b=Math.min(b,Math.max(p,q))}
      if(a<=b&&a<bt){bt=a;best=s}
    }
    const u=best?bt:d;return{s:best,p:E.map((v,i)=>v+D[i]*u)};
  }
  // Desplazamiento del mundo que corresponde a mover (nx,ny) en la pantalla, a la distancia del centro
  shift(nx,ny,rad,cam){
    const as=this.cv.width/this.cv.height,f=1/Math.tan(Math.PI*17.5/180),h=rad*Math.hypot(1,f)/Math.min(1,as)*cam.r/f,sa=Math.sin(cam.a),ca=Math.cos(cam.a),sp=Math.sin(cam.p),cp=Math.cos(cam.p),x=nx*h*as,y=ny*h;
    return[ca*x-sa*sp*y,cp*y,-sa*x-ca*sp*y];
  }
  // ¿Se encajan dos sólidos? (ejes separadores; hasta 0,5 mm cuenta como tocarse)
  static hit(a,b){
    const box=s=>{const c=Math.cos(s.piv?.a||0),n=Math.sin(s.piv?.a||0),h=[s.w/2,s.h/2,s.d/2],p=[s.x+h[0],s.y+h[1],s.z+h[2]];
      if(!s.piv)return{p,h,e:[[1,0,0],[0,1,0],[0,0,1]]};const z=p[2]-s.piv.z;
      if(s.piv.ax){const y=p[1]-s.piv.y;return{p:[p[0],y*c-z*n+s.piv.y,y*n+z*c+s.piv.z],h,e:[[1,0,0],[0,c,n],[0,-n,c]]}}
      const x=p[0]-s.piv.x;return{p:[x*c+z*n+s.piv.x,p[1],-x*n+z*c+s.piv.z],h,e:[[c,0,-n],[0,1,0],[n,0,c]]}};
    const A=box(a),B=box(b),T=A.p.map((v,i)=>B.p[i]-v),dot=(u,v)=>u[0]*v[0]+u[1]*v[1]+u[2]*v[2],ax=[...A.e,...B.e];
    if(Math.hypot(...T)>Math.hypot(...A.h)+Math.hypot(...B.h))return false;
    for(const u of A.e)for(const v of B.e)ax.push([u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]]);
    for(const u of ax){const l=Math.hypot(...u);if(l<1e-6)continue;let r=0;for(let i=0;i<3;i++)r+=A.h[i]*Math.abs(dot(A.e[i],u))+B.h[i]*Math.abs(dot(B.e[i],u));if(Math.abs(dot(T,u))>=r-.5*l)return false}
    return true;
  }
  size(w,h){const r=Math.min(2,devicePixelRatio||1);this.cv.width=Math.max(1,w*r);this.cv.height=Math.max(1,h*r);this.gl.viewport(0,0,this.cv.width,this.cv.height)}
  // Dónde cae en la pantalla el punto P del mundo: x,y de -1 a 1
  project(P,c,rad,cam){
    const as=this.cv.width/this.cv.height,f=1/Math.tan(Math.PI*17.5/180),d=rad*Math.hypot(1,f)/Math.min(1,as)*cam.r,sa=Math.sin(cam.a),ca=Math.cos(cam.a),sp=Math.sin(cam.p),cp=Math.cos(cam.p),v=P.map((x,i)=>x-c[i]);
    const x=ca*v[0]-sa*v[2],y=-sa*sp*v[0]+cp*v[1]-ca*sp*v[2],z=d-(sa*cp*v[0]+sp*v[1]+ca*cp*v[2]);return z>1?[x*f/as/z,y*f/z]:[9,9];
  }
  render(c,rad,cam){ // c = centro, rad = radio del mueble, cam = {a,p,r}
    const gl=this.gl;if(!this.parts)return;const as=this.cv.width/this.cv.height,f=1/Math.tan(Math.PI*17.5/180),d=rad*Math.hypot(1,f)/Math.min(1,as)*cam.r;
    const sa=Math.sin(cam.a),ca=Math.cos(cam.a),sp=Math.sin(cam.p),cp=Math.cos(cam.p),X=[ca,0,-sa],Y=[-sa*sp,cp,-ca*sp],Zz=[sa*cp,sp,ca*cp],dot=(u,v)=>u[0]*v[0]+u[1]*v[1]+u[2]*v[2];
    const ne=Math.max(10,d-rad*3),fa=d+rad*6,A=(fa+ne)/(ne-fa),B=2*fa*ne/(ne-fa),tx=-dot(X,c),ty=-dot(Y,c),tz=-dot(Zz,c)-d,m=[];
    for(let i=0;i<3;i++)m.push(X[i]*f/as,Y[i]*f,Zz[i]*A,-Zz[i]);m.push(tx*f/as,ty*f,tz*A+B,-tz);
    gl.uniformMatrix4fv(this.u('m'),false,new Float32Array(m));gl.clearColor(...(this.bg?[...this.bg,1]:[0,0,0,0]));gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
    gl.disable(gl.BLEND);gl.uniform1f(this.u('a'),1);
    for(const p of this.parts){gl.uniform1f(this.u('k'),p.img?1:0);if(p.img)gl.bindTexture(gl.TEXTURE_2D,this.texture(p.img));gl.drawArrays(gl.TRIANGLES,p.at,p.n)}
    gl.enable(gl.BLEND);gl.uniform1f(this.u('k'),0);gl.uniform1f(this.u('a'),this.edge??.32);gl.drawArrays(gl.LINES,this.ln.at,this.ln.n);
  }
}
