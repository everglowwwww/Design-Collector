// Loaded by render.mjs in the same scope as the original Chrome Knot studio.
const c = document.querySelector('canvas'), g = c.getContext('2d',{alpha:false});
c.width=1600; c.height=1000;
renderer.setSize(1360,1360);
const [logo, left, right] = await Promise.all(['/assets/collector-mark.svg','/showcase/media/studies/prism-interference.jpg','/showcase/media/studies/mercury-flow.jpg'].map(async src=>{
  const img=new Image();img.src=src;await img.decode();return img;
}));
const ink='#111016', lilac='#c4afff', white='#f9f8f6', gray='#b4b1c0', orange='#ff5728';
function level(x,a,b){return Math.min(1,Math.max(0,(x-a)/(b-a)))}
function ease(x,a,b){const u=level(x,a,b);return u<.5?4*u*u*u:1-4*(1-u)**3}
function box(x,y,w,h,r,color,line){
  g.beginPath();g.roundRect(x,y,w,h,r);
  if(color){g.fillStyle=color;g.fill()}
  if(line){g.strokeStyle=line;g.lineWidth=2;g.stroke()}
}
function type(str,x,y,size,color=ink,weight=500,track=-.045,face='Helvetica Neue',align='left'){
  g.font=weight+' '+size+'px "'+face+'", "PingFang SC", sans-serif';
  g.letterSpacing=size*track+'px';g.textAlign=align;g.fillStyle=color;g.fillText(str,x,y);
}
function mono(s,x,y,size=25,color=ink,align='left'){type(s,x,y,size,color,400,0,'Menlo',align)}
function layer(alpha,draw){if(alpha<=0)return;g.save();g.globalAlpha*=alpha;draw();g.restore()}
function mark(x,y,s,dark=false){
  g.save(); if(dark)g.filter='brightness(0.08)';g.drawImage(logo,x,y,s,s);g.restore();
}
function barcode(x,y){
  for(let i=0;i<60;i++)box(x+i*5,y,1+((i*i+3*i+7)%7)*.54,52,0,ink);
}
function knot(x,y,s,angle,tilt,second,z=.3){
  mesh.geometry=forms[second?1:0];
  mesh.rotation.set(tilt,angle,z);
  renderer.render(scene,camera);
  g.drawImage(renderer.domElement,x-s/2,y-s/2,s,s);
}
function cover(t){
  box(0,0,1600,1000,0,lilac);
  mark(72,56,82,true);mono('INTERACTION ARCHIVE',192,109,28);

  type('Design',63,425,187,ink,500,-.075);
  type('Collector',63,588,187,ink,500,-.075);
  type('网页交互素材库',81,696,48,ink,600,.035);
  barcode(82,871);mono('DC   /   001',420,912,28);
  const u=ease(t,1.02,1.95);
  knot(1335-535*u,520-50*u,1260+1200*u,.35+.43*t+u,.42+Math.sin(t*1.4)*.2,false);
}
function icon(path,x,y,scale,color,fill=false,stroke=2){
  g.save();g.translate(x,y);g.scale(scale,scale);
  g.lineJoin=g.lineCap='round';g.lineWidth=stroke;g.strokeStyle=g.fillStyle=color;
  const p=new Path2D(path);if(fill)g.fill(p);g.stroke(p);g.restore();
}
const heart='M12 21L3.3 12.5C-2 6 6.6 -2 12 5.5C17.4 -2 26 6 20.7 12.5Z';
function cursor(x,y,t,click,alpha=1){
  layer(alpha,()=>{
    const press=ease(t,click-.10,click)-ease(t,click,click+.15);
    const ripple=level(t,click,click+.39);
    if(ripple>0&&ripple<1){
      layer(1-ripple,()=>{g.beginPath();g.arc(x,y,12+90*ripple,0,Math.PI*2);g.strokeStyle=lilac;g.lineWidth=5;g.stroke()});
    }
    g.translate(x,y);g.rotate(-.19);g.scale(1-.15*press,1-.15*press);
    g.shadowColor='#0008';g.shadowBlur=15;g.shadowOffsetY=5;
    const p=new Path2D('M0 0L0 66L17 50L29 78L42 72L30 45L54 45Z');
    g.lineWidth=5;g.lineJoin='round';g.strokeStyle=ink;g.stroke(p);g.fillStyle=white;g.fill(p);
  });
}
function mast(n,title){
  mark(70,59,66);type('Design Collector',159,111,51,white,500,-.05);
  mono('0'+n+' / 03',1222,109,30,lilac);
  type(title,1523,112,42,white,500,.01,'PingFang SC','right');
}
function gallery(t){
  box(0,0,1600,1000,0,'#0f0e13');
  const enter=ease(t,1.65,2.54), leave=ease(t,3.42,4.32);
  layer(enter,()=>mast(1,'收藏'));
  const w=740+650*(1-enter)+668*leave, h=590+315*(1-enter)+95*leave;
  const top=227-160*(1-enter)-28*leave;
  const center=800+230*(1-enter);
  const cardY=top+h-124;
  for(const dir of [-1,1]){
    const x=center+dir*(w+34)-w/2, y=top+dir*(50-34*enter)-35*leave;
    layer(enter*(1-leave)*.85,()=>{
      box(x,y,w,h,32,'#1d1c23','#3d3b45');g.save();
      box(x+10,y+10,w-20,h-144,22);g.clip();
      g.drawImage(dir===-1?left:right,x+10,y+10,w-20,h-144);g.restore();
      type(dir===-1?'Prism Interference':'Mercury Flow',dir===-1?x+w-112:x+34,y+h-50,dir===-1?32:41,white,500,-.045,'Helvetica Neue',dir===-1?'right':'left');
      icon(heart,x+w-90,y+h-85,2.2,gray,false,1.55);
    });
  }
  box(center-w/2,top,w,h,32,'#1d1c23','#44424e');
  g.save();box(center-w/2+10,top+10,w-20,h-144+124*leave,22,'#111315');g.clip();
  knot(center,top+(h-124+124*leave)/2,449+1120*(1-enter)+239*leave,.18+(t-1.65)*.33+1.39*leave,.4,false);
  g.restore();
  const liked=t>=2.99;
  layer(1-leave,()=>{
    type('Chrome Knot',center-w/2+36,cardY+79,51,white);
    const s=2.35+.8*(ease(t,2.99,3.12)-ease(t,3.12,3.37));
    icon(heart,center+w/2-76-12*s,cardY+59-12*s,s,liked?lilac:gray,liked,1.5);
    const move=ease(t,2.26,2.96);
    cursor(1337-247*move,938-173*move-37*Math.sin(move*Math.PI),t,2.99,ease(t,2.25,2.52)*(1-ease(t,3.10,3.30)));
  });
  layer(enter*(1-leave),()=>{
    for(let i=0;i<5;i++)box(686+i*48,901,36,6,3,i===1?lilac:'#44414b');
  });
}
function preview(t){
  box(0,0,1600,1000,0,'#0f0e13');
  const reveal=ease(t,4.16,4.48), copied=t>=6.44, slide=ease(t,6.60,7.31);
  if(t<6.91)mast(2,'试用');else mast(3,'复用');
  box(96,199,1408,685,32,'#1d1c23','#44424e');
  g.save();box(106,209,1388,665,22,'#111315');g.clip();
  const second=t>=5.08;
  const bounce=ease(t,5,5.11)-ease(t,5.11,5.4);
  knot(800-430*slide,541,688+42*bounce-81*slide,2.45+(t-4.32)*.55+.82*slide,.4+.28*Math.sin((t-4.32)*1.6),second);
  g.restore();
  layer(reveal*(1-ease(t,6.65,6.93)),()=>{
    const on=t>4.93&&t<5.34;
    box(1136,745,309,86,13,on?white:'#191d20','#929898');
    type('Change form',1290,802,40,on?ink:white,500,-.022,'Helvetica Neue','center');
    type('Chrome Knot',153,293,48,white);
    const move=ease(t,4.33,5.05),up=ease(t,5.52,6.39);
    const x=1340+90*(1-move)-30*up-165*Math.sin(up*Math.PI);
    const y=824+126*(1-move)-530*up;
    const hover=t>6.19;
    box(1125,246,320,86,13,hover?lilac:'#29292f',hover?lilac:'#4d4c58');
    const color=hover?ink:white;
    icon(copied?'M4 13L9 18L21 5':'M8 8H21V21H8Z M15 4V2H2V15H4',1155,267,1.85,color);
    type(copied?'已复制':'复制素材包',1221,303,38,color,500,0,'PingFang SC');
    cursor(x,y,t,up>.5?6.44:5.08,move*(1-ease(t,5.23,5.49)+ease(t,5.78,6.08)));
  });
  layer(ease(t,6.85,7.22),()=>{
    const x=735+110*(1-slide);
    box(x,222,745,639,21,'#23222b');
    mono('REACT   /   JSX',x+49,301,32,lilac);
    type('Chrome Knot',x+46,404,82,white);
    box(x+48,454,645,2,0,'#555461');
    mono('npm install three',x+49,548,42,white);
    mono("import Study from './Study';",x+49,637,37,gray);
    mono('<Study />',x+49,775,72,lilac);
  });
}
function poster(t){
  box(0,0,1600,1000,0,orange);
  const u=ease(t,8.31,9.25);
  type('Forma',775,535-(1-u)*93,545,ink,600,-.089,'Helvetica Neue','center');
  mono('KINETIC STUDIES',71,88,32);mono('N° 02',1520,88,32,ink,'right');
  box(70,850,1455,4,0,ink);
  type('Chrome Knot',70,938,63,ink,600,-.06);
  type('应用示例',1525,935,46,ink,600,.025,'PingFang SC','right');
  knot(815,558+(1-u)*505,825+55*Math.sin((t-8.75)*2),5.65+(t-8.6)*.38,.48+Math.sin(t*3)*.32,true,.3+(t-8.6)*.36);
}
function wipe(t,start,end,draw){
  const u=ease(t,start,end);
  if(!u)return;
  g.save();g.beginPath();
  const x=1820*(1-u);
  g.moveTo(x,0);g.lineTo(1600,0);g.lineTo(1600,1000);g.lineTo(x-220,1000);g.closePath();g.clip();
  draw();g.restore();
}
window.frame=(t,q)=>{
  if(t<2.07)cover(t);
  if(t<2.07)wipe(t,1.49,2.07,()=>gallery(t));
  else if(t<4.32)gallery(t);
  else if(t<8.96)preview(t);
  if(t>=8.96)poster(t);
  else if(t>8.25)wipe(t,8.25,8.96,()=>poster(t));
  if(t>11.05)wipe(t,11.05,11.97,()=>cover(t-12));
  return c.toDataURL('image/jpeg',q).split(',')[1];
};
