'use strict';
// Coordinates here follow the simulation (+z along the street). Negate z only at the GPU boundary.
const city = (() => {
  const T = THREE;
  const canvas = document.createElement('canvas');
  const context = canvas.getContext('webgl2', { antialias: true, alpha: true });
  if (!context) {
    document.querySelector('#intro p').textContent = 'This ride needs WebGL 2. Enable graphics acceleration in your browser, then reload the page.';
    document.getElementById('go').disabled = true;
    throw new Error('WebGL 2 unavailable');
  }
  const renderer = new T.WebGLRenderer({ canvas, context, antialias: true, alpha: true });
  const stage = new T.Scene(), eye = new T.PerspectiveCamera();
  const mirror = new T.WebGLRenderTarget(1, 1);
  const shadow = new T.WebGLRenderTarget(1536, 1536);
  shadow.depthTexture = new T.DepthTexture(1536, 1536);
  const sun = new T.OrthographicCamera(-37, 37, 37, -37, .1, 180);
  const depth = new T.MeshDepthMaterial({ side: T.DoubleSide });
  const ground = new T.CanvasTexture(cv);
  renderer.outputColorSpace=T.LinearSRGBColorSpace; ground.generateMipmaps = false;
  ground.minFilter = T.LinearFilter;
  const common = {
    sunMatrix: {value:new T.Matrix4()}, sunDepth:{value:shadow.depthTexture},
    sunlight:{value:new T.Vector3()}, sky:{value:new T.Vector3()}, haze:{value:new T.Vector3()},
    density:{value:0}, night:{value:0}, wet:{value:0}, direct:{value:0},
    viewport:{value:new T.Vector2()}, lamps:{value:Array.from({length:8},()=>new T.Vector3())}
  };
  const lighting = `
    uniform mat4 sunMatrix;
    uniform sampler2D sunDepth;
    uniform vec3 sunlight, sky, haze, lamps[8];
    uniform float density, night, wet, direct;
    uniform vec2 viewport;
    varying vec3 wp;
    varying float dist;
    float visibility(){
      return exp(-density*dist)*(1.-smoothstep(98.,148.,dist));
    }
    float sunAt(vec3 p){
      if(direct<.01) return 0.;
      vec3 q=(sunMatrix*vec4(p,1.)).xyz*.5+.5;
      float edge=max(abs(q.x-.5),abs(q.y-.5));
      float sum=0.;
      for(int i=-1;i<=1;i++) for(int j=-1;j<=1;j++){
        sum+=step(q.z-.0011,textureLod(sunDepth,q.xy+vec2(float(i),float(j))/1536.,0.).r);
      }
      return direct*mix(sum/9.,.45,smoothstep(.39,.5,edge));
    }
    vec3 lampsAt(vec3 p,vec3 n){
      float k=0.;
      if(night>.01) for(int i=0;i<8;i++){
        vec3 d=lamps[i]-p;
        k+=max(0.,dot(n,normalize(d)))*pow(max(0.,1.-dot(d,d)/124.),3.);
      }
      return vec3(.67,.43,.22)*k*night;
    }
    vec3 lightAt(vec3 p,vec3 n){
      return sky*(.84+.24*n.y)+sunAt(p)*max(0.,dot(n,sunlight))*vec3(.63,.54,.41)+lampsAt(p,n);
    }
  `;
  const vertex = `
    varying vec3 wp, norm;
    varying vec2 tc;
    varying float dist;
    void main(){
      tc=uv;
      wp=(modelMatrix*vec4(position,1.)).xyz;
      norm=mat3(modelMatrix)*normal;
      gl_Position=projectionMatrix*viewMatrix*vec4(wp,1.);
      dist=gl_Position.w;
    }
  `;
  const facade = lighting + `
    uniform sampler2D paint, windows, flank, atlas;
    uniform float span, door;
    varying vec3 localEye;
    varying vec3 worldNormal;
    uniform float side, shop, glass;
    uniform vec3 tint;
    varying vec2 tc;
    varying vec3 norm;
    vec4 layer(vec2 xy,float offset){
      return texture2D(atlas,vec2(fract(xy.x),1.-(offset+clamp(1.-xy.y,.003,.997)*320.)/896.));
    }
    vec3 storefront(){
      vec2 p=vec2(tc.x,wp.y/3.);
      vec2 ray=vec2(side*localEye.z/span,localEye.y/3.)/max(.13,abs(localEye.x));
      vec2 back=p-ray*2.85,front=p-ray*.82;
      vec3 room=layer(back,0.).rgb;
      vec4 goods=layer(front,320.);
      room=mix(room,goods.rgb,goods.a);
      if(back.y>1.)room*=.35;
      if(front.y<0.) room*=.27;
      float edge=abs(p.x-door)*span;
      if(edge<.56){
        room*=.62;
        if(abs(edge-.49)<.036 || abs(wp.y-2.4)<.042) room=tint*.45;
        if(abs(edge-.38)<.018 && abs(wp.y-1.23)<.25)room=vec3(.84,.72,.51);
        if(edge<.29 && abs(wp.y-1.74)<.083)
          room=texture2D(atlas,vec2(.75+(p.x-door)*span*.81,.074+(wp.y-1.74)*.8)).rgb;
      }else if(wp.y<.49) return tint*.39;
      float grazing=pow(1.-abs(normalize(localEye).x),3.);
      float frame=step(.48,abs(fract((p.x-door)*span/1.48)-.5));
      vec3 reflection=mix(vec3(.09,.14,.22),vec3(.51,.62,.71),1.-night);
      reflection+=.14*step(.83,fract((p.x+ray.x*.4)*7.));
      return mix(room*vec3(1.12,1.05,.99),reflection,.09+.5*grazing)*mix(1.,.48,frame);
    }
    void main(){
      vec3 n=normalize(norm);
      vec3 base=texture2D(flank,tc).rgb;
      vec3 glow=vec3(0.);
      if(abs(normalize(n).y)>.5) base=vec3(.23);
      if(n.x*side<-.99 && shop>.5 && wp.y<3.68){
        vec3 c=wp.y<3.?storefront():texture2D(atlas,vec2(tc.x,(137.+(wp.y-3.)*117./.68)/896.)).rgb;
        gl_FragColor=vec4(mix(haze,c,visibility()),1.);
        return;
      }
      if(n.x*side<-.99){
        base=texture2D(paint,tc).rgb;
        vec4 em=texture2D(windows,tc);
        float pane=shop*(1.-smoothstep(2.88,2.96,wp.y));
        float glazing=max(glass,step(.035,base.b-base.r)*.65);
        float fres=pow(1.-abs(dot(normalize(cameraPosition-wp),n)),3.);
        base+=glazing*fres*vec3(.14,.21,.28);
        float edge=smoothstep(0.,.12,min(tc.x,1.-tc.x));
        base*=.72+.28*edge;
        glow=em.rgb*em.a*night*mix(1.,.35+.63*base.r,pane);
        glow+=tint*night*shop*.23*exp(-abs(wp.y-3.1));
        base*=1.-em.a*night*.62;
      }
      vec3 col=base*lightAt(wp,worldNormal)+glow;
      col*=.56+.44*smoothstep(.05,1.1,wp.y);
      gl_FragColor=vec4(mix(haze,col,visibility()),1.);
    }
  `;
  const road = new T.Mesh(new T.PlaneGeometry(1,1),new T.ShaderMaterial({
    uniforms:{...common,base:{value:ground},reflection:{value:mirror.texture},grain:{value:new T.CanvasTexture(makeGroundTex('asphalt').c)}},
    vertexShader:vertex, fragmentShader:lighting+`
    uniform sampler2D base,reflection,grain;
    varying vec2 tc;
    void main(){
      vec2 uv=gl_FragCoord.xy/viewport;
      vec3 c=texture2D(base,uv).rgb;
      float vis=visibility();
      float curb=smoothstep(.42,.5,abs(tc.x-.5));
      float rough=texture2D(grain,wp.xz*.32).r;
      float ripple=texture2D(grain,wp.xz*vec2(.44,1.7)).r-.245;
      float pool=smoothstep(.223,.28,texture2D(grain,wp.xz*.09).r);
      float grit=clamp((rough-.24)*5.,-.55,.55);
      c*=1.+vis*(grit-.22*curb+.52*sunAt(wp)-.32*direct);
      c+=lampsAt(wp,vec3(0.,1.,0.))*.23*(1.+grit);
      if(wet>.01){
        vec2 st=vec2(uv.x,1.-uv.y)+vec2(ripple*.065,(ripple+.22*grit)*.29)*(1.-.76*pool);
        vec3 r=vec3(0.);
        for(int i=-3;i<=3;i++) r+=texture2D(reflection,st+vec2(0.,float(i)*.008)).rgb/7.;
        float fres=pow(1.-abs(normalize(cameraPosition-wp).y),4.);
        float strength=wet*vis*(.15+.36*pool+.24*fres);
        c=mix(c,r,strength)+r*r*strength*.38;
        c+=vec3(.014,.019,.028)*wet*(1.+grit);
      }
      gl_FragColor=vec4(c,1.);
    }`
  }));
  road.material.uniforms.grain.value.wrapS=road.material.uniforms.grain.value.wrapT=T.RepeatWrapping;
  road.rotation.x=-Math.PI/2;
  const roads=new T.Scene(), blocks=new Map();
  const solid = new T.ShaderMaterial({
    uniforms:{...common,plates:{value:texture(registrationAtlas())}}, side:T.DoubleSide, vertexColors:true,
    vertexShader:'varying vec3 pigment;\n'+vertex.replace('tc=uv;', 'tc=uv; pigment=color;'),
    fragmentShader:lighting+`
      varying vec3 norm, pigment;
      uniform sampler2D plates;
      void main(){
        vec3 n=normalize(norm);
        vec3 c=pigment*(lightAt(wp,n)+night*vec3(.17,.105,.075)*exp(-abs(wp.y-1.5)));
        c+=pigment*night*.22*max(dot(n,normalize(cameraPosition-wp)),0.)*(1.-smoothstep(2.,11.,dist));
        vec3 v=normalize(cameraPosition-wp);
        float rim=pow(1.-abs(dot(n,v)),3.);
        c+=rim*(sky*.09+vec3(.035,.05,.065));
        if(pigment.r<0.){
          vec3 r=reflect(-v,n);
          vec3 skyLight=vec3(.35,.47,.61)*smoothstep(.07,.68,r.y);
          vec3 strip=vec3(1.,.85,.64)*smoothstep(.77,.99,sin(r.x*22.+r.z*8.+wp.z*.27))*smoothstep(-.12,.24,r.y);
          vec3 reflected=skyLight+strip*.36;
          float windows=step(.24,fract(wp.y*1.8+r.y*4.))*step(.37,fract(r.x*6.+wp.x*.21+wp.z*.048));
          reflected+=vec3(.85,.52,.26)*windows*night*.49*smoothstep(-.1,.22,r.y);
          c=-c+reflected*(.25+rim*.67)*(1.-night*.34)+vec3(.051,.072,.099)*max(n.y,0.);
          c+=vec3(.32,.37,.42)*pow(max(dot(r,sunlight),0.),44.)*direct;
        }
        if(pigment.r>1. || pigment.g>1. || pigment.b>1.) c=pigment;
        if(pigment.r>2.9){
          vec3 plate=texture2D(plates,pigment.gb).rgb;
          c=mix(vec3(.045),pigment.r<3.5?vec3(1.,.79,.19):vec3(.94),plate.r)*(.96-.23*night);
        }
        gl_FragColor=vec4(mix(haze,c,visibility()),1.);
      }`
  });
  function texture(c){
    const map=new T.CanvasTexture(c);
    map.anisotropy=4;
    return map;
  }
  const walls=new T.BoxGeometry(1,1,1);
  const flankMaps=new Map();
  function block(o,tex){
    const l=o.l, s=l.side;
    const flank=flankTex(l);
    if(!flankMaps.has(flank)) flankMaps.set(flank,texture(flank));
    const sideMap=flankMaps.get(flank);
    sideMap.userData.refs=(sideMap.userData.refs||0)+1;
    const atlas=l.kind==='shop'?texture(shopAtlas(l)):null;
    const mat=new T.ShaderMaterial({
      uniforms:{...common,atlas:{value:atlas},span:{value:l.z1-l.z0},door:{value:s<0?l.doorU:1-l.doorU},paint:{value:texture(tex.A)},windows:{value:texture(tex.E)},
        flank:{value:flankMaps.get(flank)},side:{value:s},shop:{value:+(l.kind==='shop')},
        glass:{value:+(l.kind==='glass')},tint:{value:new T.Vector3(...l.shopCol).multiplyScalar(1/255)}},
      vertexShader:'varying vec3 localEye,worldNormal;\n'+vertex.replace('norm=mat3(modelMatrix)*normal;', `
        norm=normal;
        worldNormal=normalize(mat3(modelMatrix)*normal);
        vec3 v=cameraPosition-wp;
        localEye=vec3(dot(v,normalize(modelMatrix[0].xyz)),v.y,dot(v,normalize(modelMatrix[2].xyz)));`),
      fragmentShader:facade
    });
    const mesh=new T.Mesh(walls,mat);
    mesh.scale.set(9,l.h,l.z1-l.z0);
    const group=new T.Group();
    group.add(mesh);
    mesh.position.set(l.x+s*4.5,l.h/2,-(l.z0+l.z1)/2);
    group.add(buildTrim(l,solid));
    if(atlas && (l.dest || hash(l.seed,17)<.64)){
      const sign=new T.Mesh(new T.BoxGeometry(1.42,.49,.105),new T.ShaderMaterial({
        uniforms:{...common,atlas:{value:atlas}},vertexShader:vertex.replace('norm=mat3(modelMatrix)*normal;', 'norm=normal;'),
        fragmentShader:lighting+`
          varying vec3 norm;
          varying vec2 tc;
          uniform sampler2D atlas;
          void main(){
            vec3 c=abs(norm.z)>.01?texture2D(atlas,tc*vec2(.5,.145)).rgb:vec3(.09,.08,.08);
            gl_FragColor=vec4(mix(haze,c,visibility()),1.);
          }`
      }));
      sign.position.set(l.x-s*.85,3.32,-l.z0-.67);
      group.add(sign);
    }
    group.userData.tex=tex;
    blocks.set(l,group);
    stage.add(group);
    return group;
  }
  function release(l,g){
    stage.remove(g);
    const mat=g.children[0].material;
    mat.uniforms.paint.value.dispose();
    mat.uniforms.windows.value.dispose();
    const sideMap=mat.uniforms.flank.value;
    if(--sideMap.userData.refs===0){flankMaps.delete(sideMap.image);sideMap.dispose();}
    mat.dispose();
    if(mat.uniforms.atlas.value)mat.uniforms.atlas.value.dispose();
    if(g.children[2]){g.children[2].material.dispose();g.children[2].geometry.dispose();}
    g.children[1].geometry.dispose();
    blocks.delete(l);
  }
  function pose(obj,f){
    obj.position.set(f.tx,0,-f.tz);
    obj.rotation.y=-Math.atan2(f.b,f.d);
  }
  const crowd=new StreetFigures(stage,solid);
  const lanes=[];
  const rear=C2(384,142),rearCtx=rear.getContext('2d');
  let lastMirror=-1;
  function rearView(){
    if(!scene.rideActive || scene.t-lastMirror<.07)return;
    lastMirror=scene.t;
    const w=Math.min(rear.width,cv.width),h=Math.min(rear.height,cv.height);
    const camera=new T.PerspectiveCamera(49,w/h,.22,54);
    camera.position.copy(eye.position);
    camera.rotation.y=eye.rotation.y+Math.PI;
    renderer.setRenderTarget(null);
    renderer.setScissorTest(true);
    renderer.setViewport(0,0,w,h);
    renderer.setScissor(0,0,w,h);
    renderer.setClearColor(new T.Color(...env.skyBot.map(v=>v/255)));
    renderer.render(stage,camera);
    renderer.setScissorTest(false);
    renderer.setViewport(0,0,cv.width,cv.height);
    rearCtx.drawImage(renderer.domElement,0,cv.height-h,w,h,0,0,rear.width,rear.height);
    const grad=rearCtx.createLinearGradient(0,70,0,142);
    grad.addColorStop(0,'rgba(23,30,38,0)');grad.addColorStop(.42,'rgba(36,43,53,.9)');grad.addColorStop(1,'#151921');
    rearCtx.fillStyle=grad;rearCtx.fillRect(0,70,384,72);
  }
  function draw(list,lots){
    const w=cv.width,h=cv.height;
    if(common.viewport.value.x!==w || common.viewport.value.y!==h || renderer.domElement.width!==w || renderer.domElement.height!==h){
      renderer.setSize(w,h,false);
      mirror.setSize(Math.ceil(w*.5),Math.ceil(h*.5));
      common.viewport.value.set(w,h);
    }
    eye.fov=2*Math.atan(SH/(2*F))*180/Math.PI;
    eye.aspect=SW/SH; eye.near=.12; eye.far=220;
    eye.updateProjectionMatrix();
    eye.projectionMatrix.elements[8]=-2*cam.yawPx/SW;
    eye.projectionMatrix.elements[9]=2*HZ/SH-1;
    eye.rotation.y=-cam.th;
    eye.position.set(cam.x,cam.h,-cam.z);
    common.night.value=env.winLit;
    common.wet.value=env.wet;
    common.density.value=env.fog;
    common.direct.value=env.day*(1-env.cloud)*(1-env.rain);
    common.haze.value.set(...env.fogC).multiplyScalar(1/255);
    common.sky.value.set(.95,.99,1.06).multiplyScalar(env.amb*(1-.25*common.direct.value));
    common.sky.value.lerp(new T.Vector3(.22,.29,.44),env.night);
    const lights=[];
    roads.clear();
    crowd.begin();
    list.forEach(({S,fr,cull},i)=>{
      setFrame(fr);
      const group=lanes[i] ||= new T.Group();
      if(!group.children.length) group.add(road.clone());
      const plane=group.children[0], from=Math.max(-14,camL.z-170), to=Math.min(cull,camL.z+170);
      plane.scale.set(S.halfW*2,Math.max(.01,to-from),1);
      plane.position.z=-(from+to)/2;
      pose(group,fr); roads.add(group);
      for(const f of S.furn) if(f.k==='lamp' && f.z<cull){
        const x=f.x-f.side*1.62;
        toCam(x,f.z);
        lights.push(new T.Vector3(fr.a*x+fr.b*f.z+fr.tx,5.7,-(fr.c*x+fr.d*f.z+fr.tz)));
      }
      crowd.street(S,fr,cull);
    });
    crowd.end();
    lights.sort((a,b)=>a.distanceToSquared(eye.position)-b.distanceToSquared(eye.position));
    common.lamps.value.forEach((v,i)=>lights[i]?v.copy(lights[i]):v.set(0,1e4,0));
    for(const g of blocks.values()) g.visible=false;
    for(const o of lots){
      const l=o.l, tex=getLotTex(o.S,l)||genericLotTex(l);
      let g=blocks.get(l);
      if(g && g.userData.tex!==tex){release(l,g);g=null;}
      g ||= block(o,tex);
      pose(g,o.fr); g.visible=true;
    }
    for(const [l,g] of blocks) if(!g.visible) release(l,g);
    if(common.direct.value>.01){
      const aim=new T.Vector3(cam.x+cam.sn*19,0,-cam.z-cam.cs*19);
      const dir=common.sunlight.value.set(.52,Math.max(.16,Math.sin((env.hour-6.7)*Math.PI/11.6)*1.8),-.85).normalize();
      sun.position.copy(aim).addScaledVector(dir,90);
      sun.lookAt(aim); sun.updateMatrixWorld();
      common.sunMatrix.value.multiplyMatrices(sun.projectionMatrix,sun.matrixWorldInverse);
      stage.overrideMaterial=depth;
      renderer.setRenderTarget(shadow); renderer.render(stage,sun);
      stage.overrideMaterial=null;
    }
    if(env.wet>.01){
      eye.position.y=-cam.h;
      eye.projectionMatrix.elements[9]*=-1;
      renderer.setClearColor(new T.Color(...env.skyBot.map(v=>v/255)));
      renderer.setRenderTarget(mirror); renderer.render(stage,eye);
      eye.position.y=cam.h;
      eye.projectionMatrix.elements[9]*=-1;
    }
    renderer.setRenderTarget(null);
    rearView();
    ground.needsUpdate=true;
    roads.background=ground;
    renderer.render(roads,eye);
    renderer.autoClear=false;
    crowd.mesh.visible=false;
    renderer.render(stage,eye);
    crowd.mesh.visible=true;
    renderer.autoClear=true;
    return renderer.domElement;
  }
  // Keep the building depth buffer when interleaving traffic with the painted street furniture.
  function actors(far,near){
    const ranges=crowd.ranges.filter(r=>r.d<=far&&r.d>near);
    if(!ranges.length)return;
    renderer.autoClear=false;
    renderer.setClearColor(0,0);
    renderer.clear(true,false,false);
    for(const r of ranges){
      crowd.mesh.geometry.setDrawRange(r.start,r.count);
      renderer.render(crowd.mesh,eye);
    }
    renderer.autoClear=true;
    ctx.drawImage(renderer.domElement,0,0,SW,SH);
  }
  return {draw,rear,renderer,actors};
})();
