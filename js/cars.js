'use strict';
// Rounded rectangular body sections. Negative pigments select clearcoat in the shared shader.
function carBody(m,v,parked,near){
  const cab=v.type==='cab',h=v.h,w=v.w/2,d=v.len/2;
  const paint=v.col.map(c=>-c),glass=[-18,-34,-49],chrome=[157,169,180],rubber=[17,18,22];
  const style=(v.col[0]+v.col[2])%3;
  const rear=cab?.16:style===1?.22:.53,front=cab?.87:1.09;
  function shell(rows,col){
    const n=near?5:3,total=n*4;
    for(let i=0;i<rows.length;i++){
      const [y,width,back,nose,rad,ny,k=1]=rows[i],start=m.count;
      for(let j=0;j<total;j++){
        const quadrant=Math.floor(j/n),angle=(quadrant+(j%n)/(n-1))*Math.PI/2;
        const nx=Math.cos(angle),nz=Math.sin(angle),sx=quadrant===0||quadrant===3?1:-1;
        const x=sx*(width-rad)+nx*rad,z=quadrant<2?nose-rad+nz*rad:-back+rad+nz*rad;
        m.point(x,y,z,nx,ny,nz,col,k);
        if(i){
          const a=start+j,b=start+(j+1)%total;
          m.quad(a-total,b-total,b,a);
        }
      }
    }
  }
  const belt=cab?1.02:.935;
  shell([[.18,w-.12,d-.17,d-.17,.23,-1],[.26,w-.045,d-.03,d-.035,.25,0],[.37,w,d,d,.29,.2]],rubber);
  shell([[.325,w-.032,d-.01,d-.01,.24,-1,.53],[.4,w,d+.015,d+.01,.24,-.2,.78],
    [.51,w+.006,d,d,.27,.38],[.57,w-.012,d-.025,d-.012,.25,-.3,.8],
    [.8,w,d-.021,d-.02,.26,0],[belt-.047,w-.021,d-.09,d-.135,.23,.45],
    [belt,w-.074,d-.15,d-.23,.27,1.5],[belt+.025,w-.25,d-.45,d-.56,.2,4],
    [belt+.03,.01,.02,.02,.01,14]],paint);
  const roofBack=d-rear-(cab?.16:.39),roofFront=d-front-(cab?.38:.57);
  shell([[belt-.02,w-.054,d-rear,d-front,.18,.25],[belt+.082,w-.083,d-rear-.042,d-front-.086,.16,.34],
    [h-.16,w-.18,roofBack,roofFront,.19,.46],[h-.09,w-.215,roofBack-.07,roofFront-.09,.22,.9]],glass);
  shell([[h-.13,w-.18,roofBack+.018,roofFront+.015,.22,.64],[h-.048,w-.233,roofBack-.05,roofFront-.075,.25,1.3],
    [h,w-.36,roofBack-.23,roofFront-.2,.22,5],[h+.008,.01,.015,.015,.01,14]],paint);
  if(near){
    const dark=[19,22,26];
    for(const s of [-1,1]){
      // Window seals, door shut lines, rocker trim and reverse reflectors.
      for(const z of [-d+1.03,-.3,d-1.18])
        m.box(s*w,.684,z,.013,.463,.013,dark);
      m.box(s*w,.339,0,.024,.042,v.len-2.31,chrome);
      m.box(s*(w-.14),belt+.058,d-front-.29,.19,.04,.092,dark);
      m.oval(s*(w+.071),belt+.122,d-front-.365,.098,.046,.042,glass,10);
      m.oval(s*w*.695,.27,-d+.008,.109,.048,.064,chrome);
      m.oval(s*w*.695,.27,-d-.016,.083,.034,.067,dark);
    }
    for(let i=0;i<6;i++){
      const u=i/6,yy=lerp(belt+.088,h-.152,u),zz=-lerp(d-rear-.039,roofBack,u);
      m.box(0,yy,zz,1.16-u*.19,.005,.012,[62,57,48]);
    }
    m.box(.12,belt+.122,-d+rear+.048,.538,.019,.03,dark);
    m.box(0,h-.06,-roofBack+.01,w*1.47,.045,.18,paint);
    m.box(0,.484,-d-.009,1.38,.012,.012,chrome);
    m.box(-.53,.596,-d+.006,.177,.026,.027,chrome);
    m.box(.53,.596,-d+.006,.127,.026,.027,chrome);
    m.oval(0,.793,-d+.004,.06,.042,.037,chrome,12);
    m.oval(0,.793,-d-.019,.041,.025,.023,rubber,10);
  }
  const lamp=parked?[153,165,181]:[258,252,226];
  const tail=parked?[117,19,23]:v.brake?[344,49,28]:env.lamp>.25?[256,29,21]:[185,29,21];
  for(const s of [-1,1]){
    for(const z of [-d+.77,d-.85]){
      const x=s*(w-.105);
      m.oval(x,.328,z,.152,.348,.348,rubber,near?20:8);
      m.oval(x+s*.145,.328,z,.025,.222,.222,[80,84,89],near?20:8);
      if(near){
        m.oval(x+s*.158,.328,z,.017,.182,.182,rubber,16);
        for(let i=0;i<7;i++){
          const a=i*TAU/7+(parked?0:(v.axis==="x"?v.x:v.z)/.328);
          m.oval(x+s*.174,.328+.096*Math.cos(a),z+.096*Math.sin(a),.012,.112,.024,chrome,6,a);
        }
      }
    }
    m.box(s*(w-.11),belt+.016,-.1,.05,.03,2*d-rear-front-.24,chrome);
    m.box(s*(w-.147),(belt+h)/2,-.31,.083,h-belt-.05,.096,rubber);
    m.oval(s*(w+.044),belt+.11,d-front-.31,.147,.072,.083,paint,10);
    m.box(s*(w-.008),belt-.122,-.99,.03,.036,.18,chrome);
    m.box(s*(w-.008),belt-.122,.11,.03,.036,.18,chrome);
    m.oval(s*w*.705,.727,d-.043,.252,.104,.075,rubber,12);
    m.oval(s*w*.696,.738,d+.009,.195,.055,.034,lamp,12);
    m.box(s*w*.694,.737,-d+.013,.427,.165,.085,[100,12,17]);
    m.box(s*w*.694,.782,-d-.034,.39,.037,.016,tail);
    m.box(s*w*.865,.721,-d-.034,.070,.117,.015,tail);
    m.box(s*w*.61,.692,-d-.034,.175,.024,.015,[168,148,136]);
    m.box(s*w*.756,.38,-d-.018,.205,.036,.018,[123,16,22]);
    if(near){
      for(const end of [-1,1]){
        const bottom=end<0?rear:front,top=end<0?roofBack:roofFront;
        // Continuous swept A and C pillars.
        for(let j=0;j<=3;j++){
          const u=j/3,x=s*(w-.112-u*.124),y=lerp(belt-.012,h-.067,u);
          const z=end*lerp(d-bottom-.039,top-.024,u),start=m.count;
          for(let k=0;k<10;k++){
            const nx=Math.cos(TAU*k/10),nz=Math.sin(TAU*k/10);
            m.point(x+.067*nx,y,z+.089*nz,nx,.3,nz,paint);
            if(j){
              const a=start+k,b=start+(k+1)%10;
              m.quad(a-10,b-10,b,a);
            }
          }
        }
      }
    }
  }
  m.box(0,.641,d,.785,.277,.042,rubber);
  for(let j=0;j<4;j++)m.box(0,.557+j*.058,d+.024,.74,.011,.016,chrome);
  m.box(0,.366,d+.018,1.23,.108,.015,rubber);
  m.box(0,.735,-d+.004,.116,.038,.058,chrome);
  m.box(0,.602,-d-.012,.61,.168,.028,rubber);
  m.box(0,.602,-d-.03,.53,.116,.012,[244,185,51]);
  m.box(0,.466,d+.034,.52,.11,.02,[228,227,216]);
  if(near){
    const row=Math.abs(Math.round(v.col[0]*7+v.col[1]+v.len*100))%32;
    for(const side of [-1,1]){
      const start=m.count;
      for(const [u,vv] of [[0,0],[1,0],[1,1],[0,1]]){
        const y=side<0?.602:.466,z=side<0?-d-.04:d+.05;
        // The plate atlas occupies the reserved red channel value 3.
        m.point(-side*(u-.5)*.514,y+(vv-.5)*.106,z,0,0,side,[side<0?765:1020,u*255,(row+.04+vv*.92)*255/32]);
      }
      m.quad(start,start+1,start+2,start+3);
    }
  }
  m.box(0,h-.124,-roofBack-.014,.38,.024,.023,v.brake?tail:[112,21,26]);
  if(cab){
    m.box(0,h+.063,.25,.48,.125,.19,rubber);
    m.box(0,h+.071,.25,.438,.099,.197,[257,182,45]);
    m.box(0,h+.071,.25,.464,.106,.145,[257,182,45]);
  }
}

// Original fictional UK plates, generated once for the shared material.
function registrationAtlas(){
  const c=C2(256,2048),g=c.getContext('2d'),r=new RNG(813);
  const letter=()=>r.p('ABCDEFGHJKLMNPRSTUVWXYZ');
  g.font='bold 49px Arial';g.textAlign='center';g.textBaseline='middle';
  for(let i=0;i<32;i++){
    g.fillStyle=i%2?'#ffd348':'#fbfbf6';
    g.fillRect(0,i*64,256,64);
    g.fillStyle='#10131b';
    g.fillText('L'+letter()+r.i(11,25)+' '+letter()+letter()+letter(),128,i*64+34,223);
  }
  return c;
}
