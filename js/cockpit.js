'use strict';
// Cockpit dimensions are in a 1000-unit rider frame. Compress the bars on narrow screens.
function drawBike(){
  const g=ctx, speed=Math.round(R.v*2.237), t=world.time;
  const k=Math.min(SH/610,SW/880);
  const vib=(Math.sin(t*61)+Math.sin(t*37))*.48*Math.min(1,R.v/8);
  g.save();g.translate(SW/2,SH+vib+scene.pitch*SH*.44);
  g.scale(k,k);g.rotate(-cam.roll*.34);
  const paint=(a,b,cols,vertical=true)=>{
    const v=vertical?g.createLinearGradient(0,a,0,b):g.createLinearGradient(a,0,b,0);
    cols.forEach((col,i)=>v.addColorStop(i/(cols.length-1),col));return v;
  };
  const panel=(x,y,w,h,r,col,stroke)=>{
    g.beginPath();g.roundRect(x,y,w,h,r);g.fillStyle=col;g.fill();
    if(stroke){g.strokeStyle=stroke;g.lineWidth=1;g.stroke();}
  };
  const pipe=(pts,width,col)=>{
    g.beginPath();g.moveTo(pts[0],pts[1]);
    for(let i=2;i<pts.length;i+=2)g.lineTo(pts[i],pts[i+1]);
    g.lineJoin=g.lineCap='round';g.lineWidth=width;g.strokeStyle=col;g.stroke();
  };
  const metal=['#12161a','#64717a','#303840','#101116','#060708'];
  const leather=['#48505a','#262d36','#11161e','#090b10'];
  const bolt=(x,y)=>{
    panel(x-5,y-5,10,10,5,paint(y-5,y+5,['#a6acac','#22272f']),'#000');
    panel(x-2.5,y-2,5,4,1,'#101217');
  };
  for(const s of [-1,1]){
    g.save();g.scale(s,1);
    const mx=Math.min(361,SW/k*.5-78);
    // Threaded mirror mounts and satin black arms.
    const pts=[242,-68,247,-125,mx-48,-194,mx-18,-200];
    pipe(pts,13,'#090b0f');pipe(pts,8,'#252b32');
    pipe(pts.map((q,i)=>q-(i%2?3:2)),1.6,'#77818a');
    panel(231,-107,25,40,6,paint(231,256,metal,false));
    for(let j=0;j<5;j++)panel(230,-104+j*5,26,4,2,'#111418','#30363a');
    g.save();g.translate(mx,-221);g.rotate(-.14);
    const glass=new Path2D('M -70 -20 Q -68 -38 -30 -40 Q 35 -43 62 -31 Q 78 -24 69 1 Q 58 35 24 39 Q -22 42 -53 27 Q -73 18 -70 -20 Z');
    g.fillStyle='#090b0e';g.fill(glass);
    g.lineWidth=3;g.strokeStyle=paint(-40,40,metal);g.stroke(glass);
    g.scale(.9,.85);g.clip(glass);
    g.scale(-s,1);
    g.drawImage(city.rear,s>0?0:180,0,204,142,-76,-47,152,96);
    g.fillStyle=paint(-43,43,['#a9d4ff50','#739dc735','#0c1e3775']);g.fillRect(-80,-50,160,100);
    g.fillStyle='#ffffff27';g.rotate(.54);g.fillRect(-49,-90,27,180);g.fillRect(-18,-90,3,180);
    for(let j=0;j<env.rain*58;j++){
      const x=hash(j,3)*150-75,y=hash(j,5)*90-45;
      panel(x,y,2,3,1,'#060c1844','#deeaff44');
    }
    g.restore();
    pipe([55,0,139,-46,237,-67,399,-79],29,'#05070b');
    pipe([55,-5,139,-51,237,-72,399,-84],14,'#333b41');
    pipe([55,-9,139,-55,237,-76,399,-88],3,'#9a9f9f');
    pipe([125,10,174,-82,260,-100],5,'#13151a');
    pipe([235,-75,275,-104,371,-110,405,-106],9,'#090b0f');
    pipe([235,-77,275,-106,371,-112,405,-108],4,'#808890');
    panel(194,-92,51,53,9,paint(-92,-39,leather),'#0a0b0c');
    panel(203,-85,31,15,4,s>0?'#a52620':'#161d26','#505663');
    panel(209,-65,22,15,3,'#0e1219','#41464d');
    bolt(236,-52);
    // Cuffs, thumb, padded fingers, knuckle guards and reflective piping.
    g.translate(329,-69);g.rotate(-.15);
    panel(-25,2,111,138,27,paint(-25,86,leather,false));
    panel(-48,-41,112,109,32,paint(-41,68,leather),'#050608');
    panel(-59,-23,35,75,15,paint(-59,-24,leather,false),'#090b0e');
    for(let j=0;j<4;j++){
      const x=-42+j*25,y=-57+Math.abs(j-1)*4;
      panel(x,y,26,57,12,paint(y,y+54,leather),'#111315');
      for(let q=0;q<3;q++)panel(x+4,y+11+q*4,17,2,1,'#16191c');
      panel(x+3,y+27,20,15,6,paint(y+26,y+42,metal),'#121418');
    }
    panel(-33,-10,84,39,17,paint(-10,29,metal),'#111419');
    for(let i=0;i<7;i++)panel(-23+10*i,0,4,18,2,'#080c11','#393d40');
    pipe([-34,34,1,45,55,37],3,'#8c989c');
    pipe([-33,39,1,50,56,42],2,'#2d5553');
    panel(-23,54,92,24,6,'#10141a','#363c41');
    g.restore();
  }
  // Instrument binnacle, gasket, segmented charge indicator and power arc.
  panel(-222,-91,444,156,56,paint(-91,45,metal),'#59626a');
  panel(-216,-85,432,146,51,paint(-85,0,['#242e36','#07090d']),'#050607');
  for(const s of [-1,1])bolt(s*203,-32);
  g.translate(-129,-47);
  panel(-58,-33,116,74,20,'#03070b','#3d4850');
  panel(-54,-29,108,66,17,paint(-29,38,['#152736','#041116']),'#101c27');
  g.textAlign='center';g.textBaseline='middle';
  const label=(txt,x,y,size,col)=>{
    g.fillStyle=col;g.font='bold '+size+'px "Segoe UI",sans-serif';g.fillText(txt,x,y);
  };
  g.shadowColor='#4bfaff';g.shadowBlur=6;
  label(speed,-10,-1,35,'#d5ffff');g.shadowBlur=0;
  label('MPH',24,5,8,'#85bbc5');
  for(let j=0;j<24;j++){
    const x=-44+j*3.7;
    panel(x,-20,2.8,3,1,j<speed*.8?'#4df8ec':'#28505a');
  }
  label('ECO',-31,24,8,'#45f9c2');
  for(let j=0;j<12;j++)panel(-11+j*4,21,3,6,.7,j<Math.max(2,10-phone.trips*.12)?'#62f5b9':'#39454b');
  g.translate(258,0);
  panel(-56,-31,112,70,18,'#070a0e','#303940');
  label(clockStr(),0,-6,17,'#bdd6da');
  label((R.dist/1000).toFixed(1)+' km',0,15,10,'#86a5aa');
  if(scene.headlight>.5)label('◖≡',-35,14,11,'#53afff');
  if(R.ind && Math.floor(t*2.6)%2===0)label(R.ind>0?'▶':'◀',37,-5,15,'#75ff91');
  g.restore();
}
