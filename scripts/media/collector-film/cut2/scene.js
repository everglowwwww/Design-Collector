// Loaded by render.mjs in the same scope as the original Chrome Knot studio.
const c = document.querySelector('canvas'), g = c.getContext('2d',{alpha:false});
c.width=1920; c.height=1200;
g.scale(1.2,1.2);
g.imageSmoothingQuality='high';
renderer.setSize(1728,1080);
const [logo, left, right] = await Promise.all(['/assets/collector-mark.svg','/showcase/media/studies/prism-interference.jpg','/showcase/media/studies/mercury-flow.jpg'].map(async src=>{
  const img=new Image();img.src=src;await img.decode();return img;
}));
const ink='#111016', white='#f9f8f6', gray='#aaa9a7', orange='#ff5728';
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
      layer(1-ripple,()=>{g.beginPath();g.arc(x,y,12+90*ripple,0,Math.PI*2);g.strokeStyle=orange;g.lineWidth=5;g.stroke()});
    }
    g.translate(x,y);g.rotate(-.19);g.scale(1-.15*press,1-.15*press);
    g.shadowColor='#0008';g.shadowBlur=15;g.shadowOffsetY=5;
    const p=new Path2D('M0 0L0 66L17 50L29 78L42 72L30 45L54 45Z');
    g.lineWidth=5;g.lineJoin='round';g.strokeStyle=ink;g.stroke(p);g.fillStyle=white;g.fill(p);
  });
}
// A shared 3D camera carries the knot between the archive, preview and poster.
const pi=Math.PI, dark='#101112', panel='#1b1c1d', rim='#3d3e40';
function ramp(t,a,b){const u=level(t,a,b);return u*u*u*(10+u*(6*u-15))}
function decay(t,when,rate){return t<when?0:Math.exp(-(t-when)*rate)}
function pulse(t,a,b,c){return ramp(t,a,b)-ramp(t,b,c)}
function title(t){
  const intro=ramp(t,10.85,11.54),out=ramp(t,.86,1.36);
  const dy=t>10?(1-intro)*105:-105*out;
  const alpha=t>10?intro:1-out;
  layer(alpha,()=>{
    mark(72,56+dy,82,true);mono('INTERACTION ARCHIVE',192,109+dy,28);
    type('Design',63,425+dy,187,ink,500,-.075);
    type('Collector',63,588+dy*1.25,187,ink,500,-.075);
    type('网页交互素材库',81,696+dy*1.5,48,ink,600,.035);
    barcode(82,871+dy*1.7);mono('DC   /   001',420,912+dy*1.7,28);
  });
}
function header(t,n,label,a){
  layer(a,()=>{
    mark(68,57,67);type('Design Collector',154,110,51,white,500,-.05);
    mono('0'+n+' / 03',1200,105,30,orange);
    type(label,1522,110,43,white,500,.01,'PingFang SC','right');
  });
}
function gallery(t,arrive,open){
  header(t,1,'收藏',arrive*(1-ramp(t,3.55,3.95)));
  const w=756+844*(1-arrive)+844*open,h=608+392*(1-arrive)+392*open;
  const y=208*arrive*(1-open),x=(1600-w)/2;
  const m=arrive*(1-open);
  for(const d of [-1,1]){
    const dx=x+d*(w+32)+230*(1-arrive),dy=214+(d===1?105:-90)*(1-arrive)+140*open;
    layer(m*.84,()=>{
      g.translate(dx+378,dy+304);g.rotate(d*(.12*(1-arrive)+.12*open));g.translate(-378,-304);
      box(0,0,756,608,28,panel,rim);
      g.save();box(10,10,736,464,20);g.clip();
      g.drawImage(d===-1?left:right,10,10,736,464);g.restore();
      type(d===-1?'Prism Interference':'Mercury Flow',d===-1?642:32,556,d===-1?31:41,white,500,-.04,'Helvetica Neue',d===-1?'right':'left');
      icon(heart,663,516,2.2,gray,false,1.55);
    });
  }
  layer(m,()=>{
    box(x,y,w,h,28,panel,rim);
    box(x+10,y+10,w-20,h-144*m,20,dark);
    if(arrive<.69)return;
    g.globalAlpha*=ramp(arrive,.69,1);
    type('Chrome Knot',x+39,y+h-51,55,white);
    const flash=decay(t,3,7), s=2.45+flash*Math.sin((t-3)*19)*1.42;
    const cx=x+w-80,cy=y+h-65;
    if(flash){
      g.save();g.shadowColor=orange;g.shadowBlur=42*flash;
      icon(heart,cx-12*s,cy-12*s,s,orange,true,1.4);g.restore();
    }
    icon(heart,cx-12*s,cy-12*s,s,t>=3?orange:gray,t>=3,1.5);
    for(let i=0;i<5;i++)box(685+i*49,903,34,5,3,i===1?orange:rim);
    const v=ramp(t,2.48,2.99);
    cursor(1104+(1-v)*246,758+(1-v)*216-65*Math.sin(v*pi),t,3,ramp(t,2.48,2.74)*(1-ramp(t,3.13,3.41)));
  });
}
function feature(t,wire,copy){
  const appear=ramp(t,3.84,4.14);
  const visible=appear*(1-wire)*(1-ramp(copy,0,.49));
  header(t,2,'试用',visible);
  layer(visible,()=>{
    box(70,174,1450,2,0,rim);
    type('Chrome Knot',70,271,61,white);
    mono('THREE.JS',74,331,29,gray);
    const b=t>4.38&&t<4.65;
    box(1178,813,342,100,15,b?white:panel,'#858786');
    type('Change form',1349,878,44,b?ink:white,500,-.025,'Helvetica Neue','center');
    const v=ramp(t,3.9,4.48);
    cursor(1384+125*(1-v),890+(1-v)*167-30*Math.sin(v*pi),t,4.5,v*(1-ramp(t,4.56,4.76)));
    const active=t>6.29, copied=t>=6.5;
    box(1160,215,362,98,16,active?orange:panel,active?orange:'#616264');
    icon(copied?'M4 13L9 18L21 5':'M8 8H21V21H8Z M15 4V2H2V15H4',1190,241,2,active?ink:white);
    type(copied?'已复制':'复制素材包',1265,280,43,active?ink:white,550,0,'PingFang SC');
    const u=ramp(t,5.78,6.45);
    cursor(1365-211*Math.sin(pi*u)-80*(1-u),273+(1-u)*502,t,6.5,ramp(t,5.78,6.1)*(1-ramp(t,6.59,6.82)));
  });
}
function code(t,copy,release){
  header(t,3,'复用',copy*(1-release));
  const a=ramp(copy,.42,1)*(1-ramp(release,0,.45));
  layer(a,()=>{
    g.translate(110*(1-copy),0);
    box(750,200,776,631,26,panel,rim);
    mono('REACT   /   JSX',800,286,32,orange);
    type('Chrome Knot',795,393,89,white);
    box(800,444,670,2,0,rim);
    const lines=['npm install three',"import Study from './Study';",'<Study />'];
    lines.forEach((line,i)=>{
      const p=ramp(t,6.89+i*.13,7.2+i*.13);
      layer(p,()=>mono(line,800,[530,619,759][i]+28*(1-p),[43,38,77][i],i===2?'#ff794a':i===1?gray:white));
    });
  });
}
function poster(t){
  const a=ramp(t,8.17,8.9),b=ramp(t,10.39,11.06);
  layer(a*(1-b),()=>{
    const d=(1-a)*170-b*164;
    type('Forma',775,535+d,545,ink,600,-.089,'Helvetica Neue','center');
    mono('KINETIC STUDIES',71,88,32);mono('N° 02',1520,88,32,ink,'right');
    box(70,850,1455,4,0,ink);
    type('Chrome Knot',70,938,63,ink,600,-.06);
    type('应用示例',1525,935,46,ink,600,.025,'PingFang SC','right');
  });
}
// Analytic, anti-aliased latitude and longitude lines in the surface UVs.
const scan={value:0};
material.onBeforeCompile=shader=>{
  shader.uniforms.uScan=scan;
  shader.vertexShader='varying vec2 vCoord;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n vCoord=uv;');
  shader.fragmentShader='varying vec2 vCoord; uniform float uScan;\n'+shader.fragmentShader.replace('#include <colorspace_fragment>',`
    #include <colorspace_fragment>
    vec2 p=vCoord*vec2(68.,12.);
    vec2 wid=max(fwidth(p),vec2(.0001));
    vec2 L=(1.-smoothstep(wid*.25,wid*1.65,abs(fract(p+.5)-.5)))*(1.-smoothstep(.23,.65,wid));
    float line=max(L.x,L.y);
    vec3 schematic=mix(vec3(.125,.073,.052)+.08*gl_FragColor.rgb,vec3(1.,.39,.135),line);
    gl_FragColor.rgb=mix(gl_FragColor.rgb,schematic,smoothstep(0.,.25,uScan-vCoord.y*.12));
  `);
};
camera.aspect=1.6;
function shot(t){
  const push=ramp(t,.78,1.52),back=ramp(t,1.70,2.61),open=ramp(t,3.43,4.13);
  const wire=pulse(t,4.48,4.98,5.72),copy=ramp(t,6.66,7.28),release=ramp(t,7.90,8.67);
  const end=ramp(t,10.52,11.5);
  const macro=push-back;
  box(0,0,1600,1000,0,dark);
  if(t<1.6){
    layer(1-ramp(t,1.15,1.52),()=>{box(0,0,1600,1000,0,orange);title(t)});
  }
  if(t>1.7&&t<4.13)gallery(t,back,open);
  if(t>3.84&&t<7.28)feature(t,wire,copy);
  if(t>6.66&&t<8.67)code(t,copy,release);
  if(t>8){
    // The orange code accent opens out from a thin slit behind the mesh.
    const v=ramp(t,8,8.65);
    const h=1004*v;
    box(0,(1-v)*700,1600,h,0,orange);
    if(t<11.06)poster(t);
    if(t>10.85)title(t);
  }
  const second=t>=5&&t<10.93;
  mesh.geometry=forms[+second];
  scan.value=.43*pulse(t,4.55,4.89,5.55);
  scene.environmentRotation.y=.32*Math.sin(t*pi/2)+macro*.6;
  // Match the first and last poses. The camera moves into the knot on the first beat.
  const r=t-12*end;
  const angle=.35+.27*r+1.05*macro-.60*(back-open)+1.10*(open-end)+2.54*(ramp(t,4.62,5.42)-end)+.35*(release-end)+2*pi*ramp(t,10.64,11.28);
  const tilt=.42+.16*Math.sin(t*pi/2)+.52*macro+.33*wire;
  const roll=.3+.20*Math.sin(t*pi/3)+.6*(release-end)+1.2*wire;
  mesh.rotation.set(tilt,angle,roll);
  const z=5.8-2.83*macro-1.23*wire;
  camera.position.z=z;camera.updateProjectionMatrix();
  let x=1335-535*push-414*copy+429*release+520*end;
  let y=520-69*back+91*open-7*copy+23*release-38*end;
  const size=1260+360*push-1158*back+271*open+212*wire-110*copy+229*release+398*end;
  const velocity=1.95*pulse(t,4.91,5,5.09)+2.3*pulse(t,10.78,10.93,11.08)+pulse(t,.86,1.38,2.39)+pulse(t,3.5,3.8,4.1)+pulse(t,7.9,8.22,8.62);
  const w=size*1.6;
  layer(1,()=>{
    if(velocity>.04)g.filter='blur('+(velocity*2.8)+'px)';
    renderer.render(scene,camera);g.drawImage(renderer.domElement,x-w/2,y-size/2,w,size);
  });
}
window.frame=(t,q,kind='jpeg')=>{
  shot(t);
  return c.toDataURL('image/'+kind,q).split(',')[1];
};
