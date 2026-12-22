'use strict';
// One atlas per shop. The first two strips are at different depths behind the glass.
// The last strip contains the fascia and the projecting double-sided sign.
function shopAtlas(l){
  const r=new RNG(l.seed), name=l.name.toUpperCase(), len=l.z1-l.z0;
  const food=/CAF|COFFEE|BAKERY|DELI|PUB|WINE/.test(name)||l.dest;
  const cool=/PHARM|CHEM|DENT|GYM|OPTIC|PHONE|LAUND/.test(name);
  const c=C2(1024,896),g=c.getContext('2d');
  const accent=cool?'#56ffd1':food?'#ffbc68':r.p(['#ff6461','#ff729c','#72dfff','#ffbc70']);
  const dark=rgb(mulc(l.shopCol,lum(l.shopCol)>140?.32:.68));
  function rect(x,y,w,h,col){g.fillStyle=col;g.fillRect(x,y,w,h);}
  function line(x,y,w,h,col,t=2){g.lineWidth=t;g.strokeStyle=col;g.strokeRect(x,y,w,h);}
  function label(txt,x,y,w,size,col,font='Arial'){
    g.font='bold '+size+'px '+font;g.textAlign='center';g.textBaseline='middle';g.fillStyle=col;g.fillText(txt,x,y,w);
  }
  function light(x,y,rad,col){
    const gr=g.createRadialGradient(x,y,0,x,y,rad);
    gr.addColorStop(0,col);gr.addColorStop(1,'transparent');
    g.globalCompositeOperation='lighter';rect(x-rad,y-rad,rad*2,rad*2,gr);g.globalCompositeOperation='source-over';
  }
  function shelf(x,y,w){
    const palette=food?['#743426','#ba6a32','#546039','#dda761','#462720']:['#ae3834','#4b6a72','#cd9436','#327a60','#f2d8a7','#3f527f'];
    for(let px=x;px<x+w-10;){
      const h=r.i(16,31),bw=r.i(6,12);
      rect(px,y-h,bw,h,r.p(palette));
      rect(px+1,y-h+2,1,h-3,'#ffffff60');
      rect(px+1,y-h*.7,bw-2,h*.32,'#ffefceab');
      if(food) rect(px+bw*.33,y-h-6,bw*.34,7,'#50332b');
      px+=bw+r.i(1,4);
    }
    rect(x-2,y,w+3,6,'#36241e');rect(x-2,y,w+3,2,'#d6a470');
    rect(x-2,y+6,w+3,6,'#140d0950');
  }
  rect(0,0,1024,320,cool?'#a4b3bc':food?'#75422c':'#ad8562');
  for(let y=0;y<320;y+=10)for(let x=-(y%20);x<1024;x+=24)
    rect(x,y,23,9,r.c(.5)?'#ffffff0d':'#00000012');
  for(let x=6;x<1000;x+=170){
    rect(x,58,158,228,'#372a25');
    if(food&&x===346){
      rect(x+4,62,150,148,'#182424');line(x+9,68,139,133,'#cfb995');
      label('MENU',x+78,90,119,22,'#fff4d7','Georgia');
      for(let i=0;i<6;i++){
        rect(x+25,114+12*i,r.i(46,85),2,'#fff4d7');rect(x+118,114+12*i,13,2,'#fff4d7');
      }
    }else if(food && !/PUB|WINE/.test(name) && x%3!==0){
      rect(x+5,62,148,214,'#967050');
      for(let j=0;j<7;j++)rect(x+9+j*21,62,2,213,'#271b1933');
      rect(x+27,85,106,110,'#252423');line(x+31,90,98,100,'#cbad82');
      label(name.split(' ')[0],x+80,131,86,22,'#ffe4bf','Georgia');
      label('London',x+80,160,85,16,'#e2be92','Georgia');
    }else if(/BARBER|NAILS|GYM|PHONE|VINTAGE|TAILOR|OPTIC/.test(name)){
      const mirror=g.createLinearGradient(x,68,x+130,225);
      mirror.addColorStop(0,'#565964');mirror.addColorStop(.5,'#b3b2ba');mirror.addColorStop(1,'#474c58');
      rect(x+8,64,142,209,mirror);
      for(let j=0;j<6;j++)rect(x+12,72+j*34,6,6,'#fff0d2');
    }else for(let j=0;j<4;j++)shelf(x+5,110+48*j,147);
    rect(x,53,158,4,'#fff4da');
    light(x+76,49,115,cool?'#bee4ffb0':'#ffb25499');
  }
  rect(0,288,1024,32,'#332726');
  g.save();g.translate(0,320);g.beginPath();g.rect(0,0,1024,320);g.clip();
  const scale=1024/len;
  const rc=(ctx,col,x,y,w,h)=>rect(x*scale,320-(y+h)*106,w*scale,h*106,col);
  const dummy=C2(1,1).getContext('2d');
  for(let x=.12;x<len-.5;x+=2.2){
    const w=Math.min(2.05,len-x);
    if(food){
      rect(x*scale,218,w*scale,102,'#533323');
      for(let p=x*scale;p<(x+w)*scale;p+=9)rect(p,221,3,99,'#281912');
      rect(x*scale,211,w*scale,8,'#d9c4a0');
      if(/WINE|PUB/.test(name))shelf(x*scale,210,w*scale-5);
      else{
        for(let j=0;j<6;j++){
          const px=(x+w*(j+.5)/6)*scale;
          g.fillStyle=r.p(['#d79950','#93522d','#fbca76']);
          g.beginPath();g.ellipse(px,201,11,7,0,0,TAU);g.fill();
          rect(px-6,195,7,2,'#ffdea1');
        }
        line(x*scale,165,w*scale,45,'#e7dbc799',3);
        rect(x*scale,165,w*scale,4,'#fff0d4');
      }
    }else shopDisplay(g,dummy,rc,r,name,x,w,scale,320);
    const px=(x+w*.5)*scale;
    rect(px,0,2,61,'#201818');
    rect(px-14,54,30,13,'#292421');rect(px-12,67,26,4,'#fffde7');
    light(px,74,61,cool?'#cbecff':'#ffb240');
  }
  g.restore();
  rect(0,640,1024,256,dark);
  const font=food?'Georgia':'Arial';
  line(9,649,1006,102,accent,2);
  label(name,512,704,900,76,'#fff2d7',font);
  rect(0,764,512,132,'#10141b');line(6,770,500,119,accent,5);
  g.shadowColor=accent;g.shadowBlur=15;
  label(name,256,834,460,81,accent,font);
  g.shadowBlur=0;
  rect(512,764,512,132,dark);
  line(523,773,490,114,'#e4cba1',2);
  label('OPEN',768,833,410,84,'#ffdfac');
  // Retain a smaller atlas after painting. The full size is only needed for type rasterisation.
  const out=C2(640,560);
  out.getContext('2d').drawImage(c,0,0,out.width,out.height);
  return out;
}
