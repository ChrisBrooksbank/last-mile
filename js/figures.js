'use strict';
// Pedestrians share one dynamic mesh. Distances below are metres for a 1.75 m adult.
class StreetFigures {
  constructor(stage,material){
    this.m=new StreetMesh(32768);
    this.mesh=new THREE.Mesh(this.m.finish(true),material);
    this.mesh.frustumCulled=false;
    stage.add(this.mesh);
  }
  begin(){this.m.reset();this.ranges=[];}
  mark(start,d){
    this.ranges.push({start,count:this.m.used-start,d});
  }
  end(){
    const m=this.m,mesh=this.mesh;
    if(mesh.geometry.index.array!==m.indices){
      mesh.geometry.dispose();mesh.geometry=m.finish(true);
    }
    const g=mesh.geometry;
    for(const [buf,n] of [[g.attributes.position.data,m.count*9],[g.index,m.used]]){
      buf.clearUpdateRanges();buf.addUpdateRange(0,n);buf.needsUpdate=true;
    }
    g.setDrawRange(0,m.used);
  }
  street(S,f,cull){
    if(!scene.rideActive && S===world.street){
      toCam(R.x,R.z);
      const start=this.m.used;
      this.m.frame(f,R.x,R.z,0,1,R.onPave?.125:0);
      parkedMoped(this.m);
      this.mark(start,_rz);
    }
    for(const row of [S.parked,S.veh,S.cross])for(const v of row){
      if(v.type!=='car'&&v.type!=='cab'||v.livery||v.z>cull)continue;
      toCam(v.x,v.z);
      if(_rz < -49 || _rz>115 || Math.abs(_rx)>Math.abs(_rz)*1.35+7)continue;
      const parked=row===S.parked;
      const dir=parked?(v.side<0?1:-1):v.dir;
      this.m.frame(f,v.x,v.z,v.axis==='x'?dir*Math.PI/2:dir<0?Math.PI:0);
      const start=this.m.used;
      carBody(this.m,v,parked,Math.abs(_rz)<21);
      this.mark(start,_rz);
    }
    for(const p of S.peds){
      toCam(p.x,p.z);
      if(p.z>cull || _rz<-.5 || _rz>83 || Math.abs(_rx)>_rz*.95+3)continue;
      const angle=p.state==='cross'?p.cdir*Math.PI/2:p.dz<0?Math.PI:0;
      this.m.frame(f,p.x,p.z,angle,p.h/1.75,Math.abs(p.x)>S.halfW?.12:.01);
      const start=this.m.used;
      this.person(p,_rz);
      this.mark(start,_rz);
    }
  }
  person(p,dist){
    const m=this.m,near=dist<23,n=near?10:6;
    const moving=p.state==='walk'||p.state==='cross', ph=moving?p.ph:0;
    const stride=Math.sin(ph),lift=Math.cos(ph), bob=moving?.034*lift*lift:0;
    const hip=.88+bob, sway=.024*lift;
    const coat=p.outfit==='coat', puff=p.outfit==='puffer', tee=p.outfit==='tee';
    const w=(p.female?.174:.196)*p.build+(puff?.026:0);
    const top=p.top,skin=p.skin,shoe=p.shoe,black=[22,23,26],rain=env.rain>.2&&p.umb;
    const phone=p.state==='stand'||moving&&p.basePhone;
    const limb=(x,y,z,y2,z2,a,b,col)=>{
      const len=Math.hypot(y2-y,z2-z);
      m.rings(x,y,z,[[-.027,a*.65,a*.7],[.03,a,a],[len*.64,b*1.14,b*1.13],[len,b,b],[len+.02,b*.65,b*.65]],col,n,Math.atan2(z2-z,y2-y));
    };
    for(const s of [-1,1]){
      const x=s*.099, z=s*stride*.327, ankle=.087+Math.max(0,lift*s)*.115*(moving?1:0);
      // Solve the knee in the sagittal plane, bending forward during swing.
      const reach=Math.hypot(hip-ankle,z),bend=Math.sqrt(Math.max(0,.435**2-reach**2*.25));
      const ky=(hip+ankle)*.5+bend*z/reach,kz=z*.5+bend*(hip-ankle)/reach;
      const trousers=p.skirt?skin:p.bot;
      limb(x,hip,0,ky,kz,.098,.071,trousers);
      limb(x,ky,kz,ankle,z,.073,p.skirt?.041:.057,trousers);
      m.oval(x,ankle-.018,z+.045,.068,.063,.139,shoe,n);
      if(near)m.oval(x,ankle-.053,z+.049,.071,.03,.143,[95,92,85],n);
      const ax=s*(w+.036)+sway,az=-s*stride*.14;
      const hold=s===1&&(rain||phone||p.state==='chat');
      const ey=hip+.26,ez=hold?.08:az-.027,wy=hold?hip+(phone?.49:.37):hip+.018,wz=hold?.29:az*1.8+.088;
      limb(ax,hip+.508,0,ey,ez,.085,.059,top);
      limb(ax,ey,ez,wy,wz,.061,.043,tee?skin:top);
      m.oval(ax,wy-.032,wz,.043,.082,.052,skin,n);
      if(phone&&s===1)m.box(ax,wy+.034,wz+.036,.08,.15,.017,black);
      if(p.bag&&s===-1){
        m.box(ax,wy-.27,wz,.115,.29,.32,p.bag);
        for(const dz of [-.08,.08])m.box(ax,wy-.09,wz+dz,.015,.18,.015,p.bag);
      }
    }
    if(p.skirt)m.rings(0,hip,0,[[-.34,.253,.19],[0,.194,.143],[.12,.173,.13]],p.bot,n);
    m.rings(sway,hip,0,[[coat?-.24:-.04,w*1.02,.154,0,.7],[.07,w,.15],[.21,w*.91,.122,.015],[.37,w*1.02,.145,.027],[.5,w*1.05,.125,.026],[.56,.104,.092,.025],[.57,0,0]],top,n);
    if(near){
      if(puff)for(let j=0;j<5;j++)m.oval(sway,hip+.035+j*.103,.017,w*1.07,.082,.163,top,n);
      if(!tee)m.box(sway,hip+.27,.17,.013,.5,.012,black);
      if(p.pack)m.oval(sway,hip+.26,-.166,.173,.246,.103,p.pack);
    }
    const y=hip+.716;
    m.oval(sway,y-.15,.035,.075,.114,.079,skin,n);
    if(p.scarf)m.oval(sway,y-.133,.049,.143,.069,.14,p.scarf,n);
    m.rings(sway,y,.057,[[-.126,.038,.04,.057,.69],[-.095,.073,.078,.03,.85],[-.024,.09,.102,.006],[.046,.093,.109],[.098,.079,.088],[.127,.04,.055],[.13,0,0]],skin,n);
    if(p.hairStyle!=='bald'){
      m.oval(sway,y+.08,.037,.102,.072,.124,p.hair,n);
      m.oval(sway,y+.01,-.007,.092,.102,.066,p.hair,n);
      if(['long','bob','ponytail'].includes(p.hairStyle))m.oval(sway,y-.079,-.028,.105,.189,.071,p.hair,n);
      if(p.hairStyle==='bun')m.oval(sway,y+.117,-.045,.059,.058,.06,p.hair,n);
    }
    if(near){
      for(const s of [-1,1]){
        m.oval(sway+s*.091,y-.015,.043,.014,.031,.019,skin,6);
        m.oval(sway+s*.037,y+.006,.154,.021,.005,.006,p.hair,6);
        m.oval(sway+s*.037,y-.012,.154,.012,.005,.005,p.eye,6);
        if(p.glasses)m.oval(sway+s*.038,y-.011,.162,.035,.021,.005,black,8);
      }
      m.oval(sway,y-.035,.164,.015,.029,.017,skin,7);
      m.oval(sway,y-.076,.161,.024,.004,.005,mulc(skin,.63),6);
      if(p.beard)m.oval(sway,y-.104,.107,.073,.038,.052,p.hair,n);
    }
    if(p.hat||p.hairStyle==='cap'){
      m.oval(sway,y+.11,.038,.109,.067,.129,p.hat||black,n);
      m.oval(sway,y+.064,.163,.096,.013,.083,p.hat||black,n);
    }
    if(rain){
      m.box(w+.036+sway,1.61+bob,.29,.013,.81,.013,black);
      m.rings(w+.036+sway,2.02+bob,.29,[[-.174,.614,.614,0,.7],[-.077,.46,.46],[0,.08,.08],[.01,0,0]],rain,12);
    }
  }
}
