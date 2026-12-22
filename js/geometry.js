'use strict';
// Batch solid details by block, and animated figures into a reusable vertex buffer.
// Profiles are rings [height, half-width, half-depth, forward offset, shade].
class StreetMesh {
  constructor(size=512){
    this.data=new Float32Array(size*9);
    this.indices=new Uint32Array(size*6);
    this.reset();
  }
  reset(){
    this.count=this.used=0;
    this.frame(IDENT,0,0,0);
  }
  frame(f,x,z,angle,scale=1,y=0){
    this.x=f.a*x+f.b*z+f.tx; this.z=f.c*x+f.d*z+f.tz;
    this.y=y; this.scale=scale;
    this.c=f.a*Math.cos(angle)-f.b*Math.sin(angle);
    this.s=f.b*Math.cos(angle)+f.a*Math.sin(angle);
  }
  point(x,y,z,nx,ny,nz,col,k=1){
    if(this.count*9===this.data.length){
      const old=this.data, idx=this.indices;
      this.data=new Float32Array(old.length*2);this.data.set(old);
      this.indices=new Uint32Array(idx.length*2);this.indices.set(idx);
    }
    let i=this.count++*9;
    const a=this.data,c=this.c,s=this.s;
    a[i++]=this.x+(x*c+z*s)*this.scale;
    a[i++]=this.y+y*this.scale;
    a[i++]=-this.z+(x*s-z*c)*this.scale;
    a[i++]=nx*c+nz*s; a[i++]=ny; a[i++]=nx*s-nz*c;
    a[i++]=col[0]*k/255;a[i++]=col[1]*k/255;a[i]=col[2]*k/255;
  }
  quad(a,b,c,d){
    const ix=this.indices;
    ix[this.used++]=a;ix[this.used++]=b;ix[this.used++]=c;
    ix[this.used++]=a;ix[this.used++]=c;ix[this.used++]=d;
  }
  box(x,y,z,w,h,d,col){
    const r=[w/2,h/2,d/2];
    for(let axis=0;axis<3;axis++) for(const sign of [-1,1]){
      const n=[0,0,0],start=this.count;
      n[axis]=sign;
      for(let j=0;j<4;j++){
        const p=[x,y,z];
        p[axis]+=sign*r[axis];
        for(let t=1;t<=2;t++){
          const k=(axis+t)%3;
          p[k]+=r[k]*((t===1?j===0||j===3:j<2)?-1:1);
        }
        this.point(...p,...n,col);
      }
      this.quad(start,start+1,start+2,start+3);
    }
  }
  rings(x,y,z,rows,col,n=10,tilt=0){
    const ca=Math.cos(tilt),sa=Math.sin(tilt);
    for(let i=0;i<rows.length;i++){
      const [h,w,d,off=0,k=1]=rows[i],prev=rows[Math.max(i-1,0)],next=rows[Math.min(i+1,rows.length-1)];
      const rise=clamp((prev[1]-next[1])/Math.max(.0001,next[0]-prev[0]),-4,4);
      const start=this.count;
      for(let j=0;j<n;j++){
        const u=Math.cos(j*TAU/n),v=Math.sin(j*TAU/n),dz=off+v*d;
        this.point(x+u*w,y+h*ca-dz*sa,z+h*sa+dz*ca,u,rise*ca-v*sa,v*ca+rise*sa,col,k);
        if(i){
          const a=start+j,b=start+(j+1)%n;
          this.quad(a-n,b-n,b,a);
        }
      }
    }
  }
  oval(x,y,z,w,h,d,col,n=10,tilt=0){
    this.rings(x,y,z,[[-h,0,0],[-h*.72,w*.7,d*.7],[0,w,d],[h*.72,w*.7,d*.7],[h,0,0]],col,n,tilt);
  }
  finish(dynamic=false){
    const g=new THREE.BufferGeometry();
    const buf=new THREE.InterleavedBuffer(dynamic?this.data:this.data.slice(0,this.count*9),9);
    for(const [i,key] of ['position','normal','color'].entries())
      g.setAttribute(key,new THREE.InterleavedBufferAttribute(buf,3,i*3));
    g.setIndex(new THREE.BufferAttribute(dynamic?this.indices:this.indices.slice(0,this.used),1));
    g.setDrawRange(0,this.used);
    return g;
  }
}

function buildTrim(l,material){
  const m=new StreetMesh(),len=l.z1-l.z0,z=l.z0+len/2,s=l.side,x=l.x,h=l.h;
  const stone=mixc(l.col,[232,223,204],.64),iron=[44,50,55],roof=[69,74,85];
  const ledge=(y,w,t,c)=>m.box(x-s*w*.42,y,z,w,t,len,c);
  ledge(h,.37,.18,stone);
  ledge(h-.2,.2,.12,l.trim);
  if(l.roof && l.kind!=='glass' && l.kind!=='block'){
    m.box(x+s*4.6,h+.74,z,7.2,1.5,len,roof);
    m.box(x+s*1.2,h+.42,z,1.7,.85,len,roof);
  }
  if(l.chim || l.roof && l.kind==='house'){
    m.box(x+s*2,h+1.22,l.z0+.55,.7,2.6,1,l.col);
    m.box(x+s*2,h+2.55,l.z0+.55,.85,.15,1.14,stone);
    for(let i=0;i<3;i++) m.box(x+s*2,h+2.8,l.z0+.22+.33*i,.22,.48,.22,[164,88,61]);
  }
  const bays=Math.max(1,Math.floor(len/l.wp)),pitch=len/bays;
  for(let f=1;f<l.floors;f++){
    const y=l.gh+(f-1)*l.fh;
    if(l.kind==='glass'){ledge(y-.2,.12,.2,iron);continue;}
    for(let i=0;i<bays;i++){
      const cz=l.z0+pitch*(i+.5),bal=l.kind==='block';
      const w=bal?Math.min(2.25,pitch*.92):l.pal==='warehouse'?1.92:1.34;
      const base=y+(bal?.47:l.pal==='stucco'&&f===1?.26:.48);
      m.box(x-s*(bal?.42:.1),base,cz,bal?.92:.26,.12,w,stone);
      if(bal || (l.pal==='stucco' && f===1)){
        const rx=x-s*(bal?.85:.24);
        m.box(rx,base+.93,cz,.05,.05,w,iron);
        for(let j=0;j<=8;j++)m.box(rx,base+.48,cz+w*(j/8-.5),.025,.94,.025,iron);
      }
    }
  }
  if(l.kind!=='glass'){
    m.box(x-s*.09,h/2,l.z0+.12,.12,h,.12,iron);
    for(let y=1;y<h;y+=2.8)m.box(x-s*.09,y,l.z0+.12,.16,.06,.16,iron);
  }
  if(l.kind==='shop'){
    ledge(3.72,.32,.14,l.shopCol);
    ledge(2.94,.24,.1,iron);
    for(const p of [l.z0+.25,l.z1-.25]){
      m.box(x-s*.1,1.5,p,.22,3,.34,l.shopCol);
      m.box(x-s*.14,.32,p,.3,.5,.45,iron);
    }
    for(let p=l.z0+1.35;p<l.z1-.6;p+=1.48)
      if(Math.abs(p-l.z0-l.doorU*len)>.68)m.box(x-s*.04,1.65,p,.1,2.56,.055,iron);
    if(hash(l.seed,43)<.38 || l.dest){
      const n=Math.ceil(len/.32);
      for(let i=0;i<n;i++){
        const col=i%2?[224,216,192]:l.shopCol;
        const p=l.z0+(i+.5)*len/n;
        m.box(x-s*.61,2.86,p,1.24,.07,len/n,col);
        m.box(x-s*1.21,2.74,p,.065,.24,len/n,col);
      }
    }
  }
  if(l.setback>.05){
    m.box(x-s*l.setback/2,.055,z,l.setback,.11,len,l.gcol);
    const door=l.z0+len*l.doorU;
    m.box(x-s*l.setback/2,.11,door,l.setback,.035,1.12,stone);
    if(l.front) for(const [a,b] of [[l.z0,door-.56],[door+.56,l.z1]]){
      if(a>=b)continue;
      const px=x-s*(l.setback-.15);
      if(l.front==='rail'){
        m.box(px,1,(a+b)/2,.04,.05,b-a,iron);
        for(let p=a;p<b;p+=.16)m.box(px,.55,p,.03,1,.03,iron);
      }else m.box(px,.54,(a+b)/2,.3,1,b-a,l.front==='brick'?l.col:[54,91,48]);
    }
  }
  return new THREE.Mesh(m.finish(),material);
}
