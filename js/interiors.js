'use strict';
// One building visit owns one scene. Keep the story's exact door and stair coordinates.
const interiors=(()=>{
  const T=THREE, renderer=city.renderer;
  let current,room;
  const camera=new T.PerspectiveCamera();
  function reset(t){
    if(room)room.traverse(o=>{
      if(!o.isMesh)return;
      o.geometry.dispose();
      o.material.map?.dispose();
      o.material.dispose();
    });
    room=new T.Scene();current=t;
    room.background=new T.Color(0x171619);
    room.fog=new T.FogExp2(0x292321,.038);
  }
  function mesh(geom,mat,x,y,z){
    const o=new T.Mesh(geom,mat);
    o.position.set(x,y,-z);room.add(o);
    return o;
  }
  function surface(img){
    const tex=new T.CanvasTexture(img);
    tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;
    return tex;
  }
  function finish(color,roughness=.7,map=null){
    return new T.MeshStandardMaterial({color,roughness,map,side:T.DoubleSide});
  }
  function block(x,y,z,w,h,d,mat){
    return mesh(new T.BoxGeometry(w,h,d),mat,x,y,z);
  }
  function beam(a,b,r,mat){
    const delta=b.clone().sub(a),mid=a.clone().lerp(b,.5);
    const o=mesh(new T.CylinderGeometry(r,r,delta.length(),12),mat,mid.x,mid.y,mid.z);
    delta.z*=-1;
    o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),delta.normalize());
  }
  function lamp(x,y,z,power,color){
    const l=new T.PointLight(color,power,6,2);
    l.position.set(x,y,-z);room.add(l);
  }
  function build(t){
    reset(t);
    const hw=t.hw,w=2*hw,L=t.L,ch=t.ch,eh=t.H(L);
    const trim=finish(0xd8cfbc),brass=finish(0xaf8356,.24),oak=finish(0x643b24,.36);
    const ceiling=finish(0xe8e4d9),white=new T.MeshBasicMaterial({color:0xfff5dc});
    room.add(new T.HemisphereLight(0xfff9ec,0x9c9294,1.03));
    for(const s of [-1,1]){
      const wall=paintTunWall(t,s);
      const face=mesh(new T.PlaneGeometry(L,wall.top),finish(0xffffff,.88,surface(wall.A)),s*hw,wall.top/2,L/2);
      face.rotation.y=-s*Math.PI/2;
    }
    const end=paintEndWall(t);
    const g=end.A.getContext('2d');g.drawImage(end.E,0,0,end.A.width,end.A.height);
    mesh(new T.PlaneGeometry(w,ch+.2),finish(0xffffff,.58,surface(end.A)),0,eh+(ch+.2)/2,L);
    for(const d of t.doors){
      const x=d.side*(hw-.028),y=t.H(d.z);
      for(const side of [-1,1])block(x,y+1.08,d.z+side*.51,.066,2.16,.064,trim);
      block(x,y+2.15,d.z,.07,.08,1.1,trim);
      block(x-d.side*.042,y+1,d.z+.31,.085,.035,.145,brass);
      block(x-d.side*.21,y+.012,d.z,.41,.024,.81,finish(0x57412c));
    }
    if(t.end.type==='flat'){
      for(const s of [-1,1])block(.515*s,eh+1.08,L-.022,.074,2.16,.065,trim);
      block(0,eh+2.14,L-.022,1.1,.08,.065,trim);
      block(0,eh+.006,L-.3,.78,.012,.48,finish(0x6a5036));
    }
    const floors={};
    for(const seg of t.segs){
      const h=seg.h,z=(seg.z0+seg.z1)/2,d=seg.z1-seg.z0;
      const kind=seg.riser?'wood':t.floorKind;
      if(!floors[kind]){
        const {c,ppm}=makeGroundTex2(kind),tex=surface(c);
        tex.wrapS=tex.wrapT=T.RepeatWrapping;
        tex.repeat.setScalar(ppm/c.width);
        floors[kind]=finish(0xffffff,kind==='tiles'?.27:.67,tex);
      }
      const plane=new T.PlaneGeometry(w,d),uv=plane.attributes.uv;
      for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*w,uv.getY(i)*d+seg.z0);
      mesh(plane,floors[kind],0,h,z).rotation.x=-Math.PI/2;
      block(0,h+ch+.1,z,w,.2,d,ceiling);
      for(const s of [-1,1])block(s*(hw-.012),h+.06,z,.027,.12,d,trim);
      if(seg.riser){
        block(0,h-.094,seg.z0+.022,w,.187,.044,oak);
        block(0,h+.003,seg.z0+.016,w,.012,.036,brass);
      }
    }
    for(const stairs of t.stairs){
      const start=stairs.z0,end=start+stairs.n*.28,base=t.H(start-.01);
      for(const side of [-1,1]){
        const x=side*(hw-.105);
        beam(new T.Vector3(x,base+1,start),new T.Vector3(x,base+1+stairs.n*.18,end),.037,oak);
        for(let i=0;i<stairs.n;i+=3)block(x+side*.052,base+.97+i*.18,start+i*.28,.11,.05,.05,brass);
      }
    }
    for(let z=1.35;z<L;z+=3.1){
      const y=t.H(z)+ch;
      block(0,y-.044,z,.47,.088,.77,trim);
      block(0,y-.091,z,.425,.012,.73,white);
      lamp(0,y-.32,z,6.8,0xffe5be);
    }
    lamp(0,eh+2.25,L-1.07,2.2,0xffdda5);
  }
  function draw(t){
    if(t!==current)build(t);
    if(renderer.domElement.width!==cv.width || renderer.domElement.height!==cv.height)renderer.setSize(cv.width,cv.height,false);
    camera.fov=Math.atan(SH/(2*F))*360/Math.PI;
    camera.aspect=SW/SH;camera.near=.035;camera.far=70;
    camera.updateProjectionMatrix();
    camera.projectionMatrix.elements[8]=-2*cam.yawPx/SW;
    camera.projectionMatrix.elements[9]=2*HZ/SH-1;
    camera.position.set(cam.x,cam.h,-cam.z);
    renderer.outputColorSpace=T.SRGBColorSpace;
    renderer.render(room,camera);
    renderer.outputColorSpace=T.LinearSRGBColorSpace;
    ctx.drawImage(renderer.domElement,0,0,SW,SH);
  }
  // Put the animated menu and kitchen on the back wall of a lit service area.
  function service(S){
    const aspect=SW/SH, w=aspect*4.8;
    if(current!==S || room.userData.aspect!==aspect){
      reset(S);
      room.userData.aspect=aspect;
      const cold=S.venue==='ghost',wood=S.venue==='sit';
      const wall=finish(cold?0x828b94:wood?0x593324:0xe4ded0,.62);
      const trim=finish(cold?0x555c65:0x302522,.42);
      const top=finish(0x8a8170),metal=finish(0x302e2c,.27);
      const panel=surface(cv);panel.generateMipmaps=false;panel.minFilter=T.LinearFilter;
      room.userData.panel=panel;
      mesh(new T.PlaneGeometry(w,4.8),new T.MeshBasicMaterial({map:panel,color:0xe6e3df}),0,1.46,6);
      room.add(new T.HemisphereLight(0xfff7ec,0x928474,1.12));
      block(0,3.9,3,w,.08,6,top);
      for(const s of [-1,1]){
        const x=s*w*.5;
        block(x,1.46,3,.07,4.8,6,wall);
        for(let i=0;i<17;i++)block(x-s*.041,3.78-i*.246,3,.009,.009,6,trim);
        for(let i=0;i<12;i++)block(x-s*.045,1.46,5.96-i*.46,.014,4.8,.012,trim);
        block(x-s*.08,1.46,5.91,.16,4.8,.13,metal);
      }
      for(let z=1;z<6;z+=.46)block(0,3.83,z,w,.055,.05,trim);
      for(const s of [-1,1]){
        const x=s*w*.337;
        beam(new T.Vector3(x,3.9,4.7),new T.Vector3(x,3.13,4.7),.012,metal);
        mesh(new T.CylinderGeometry(.07,.226,.19,24),metal,x,3.06,4.7);
        mesh(new T.CylinderGeometry(.216,.217,.022,24),new T.MeshBasicMaterial({color:0xffe5b9}),x,2.961,4.7);
        lamp(x,2.82,4.7,7,cold?0xd9faff:0xffc080);
      }
    }
    room.userData.panel.needsUpdate=true;
    camera.fov=2*Math.atan(.49)*180/Math.PI;
    camera.aspect=aspect;camera.updateProjectionMatrix();
    camera.position.set(Math.sin(scene.t*.57)*.045,1.46+Math.cos(scene.t*1.2)*.012,0);
    if(renderer.domElement.width!==cv.width || renderer.domElement.height!==cv.height)renderer.setSize(cv.width,cv.height,false);
    renderer.outputColorSpace=T.SRGBColorSpace;
    renderer.render(room,camera);
    renderer.outputColorSpace=T.LinearSRGBColorSpace;
    ctx.drawImage(renderer.domElement,0,0,SW,SH);
    for(const s of [-1,1])glow(SW*(.5+s*.352),SH*.175,SH*.154,[255,198,132],.36);
  }
  return {draw,service};
})();
