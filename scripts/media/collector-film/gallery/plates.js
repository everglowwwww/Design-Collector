// Composition grid 1600 x 1000, with twice-resolution type and surface rendering.
c.width=3200;c.height=2000;
g.scale(2,2);g.imageSmoothingQuality='high';
renderer.setSize(2600,1625);
const images={};
let data;
window.setup=async value=>{
  data=value;
  const ids=['brushed-alloy','ribbon-vortex','elastic-crossfield','prism-interference','mercury-flow','silk-trail','tessellated-wave','velocity-tunnel','aurora-curtain','chladni-surface','rosette-plotter','folded-strata'];
  await Promise.all(ids.map(async id=>{
    const im=new Image();im.src='/showcase/media/studies/'+id+'.jpg';await im.decode();images[id]=im;
  }));
};
function chrome(x,y,s,{form=0,turn=.38,tilt=.38,roll=.3,env=0,grid=false}={}){
  mesh.geometry=forms[form];mesh.rotation.set(tilt,turn,roll);
  camera.position.z=5.8;camera.updateProjectionMatrix();
  scan.value=grid?.43:0;scene.environmentRotation.y=env;
  renderer.render(scene,camera);
  g.drawImage(renderer.domElement,x-.8*s,y-.5*s,1.6*s,s);
}
const warm='#f4f3ee', ash='#a9aaa8';
function signature(){
  mark(68,55,61);type('Design Collector',150,103,47,white,500,-.054);
}
function chapter(name,text){
  mono(name,1400,101,30,orange,'right');
  type(text,1525,105,41,white,500,0,'PingFang SC','right');
}
function line(x,y,x2,y2,color,width=1){
  g.beginPath();g.moveTo(x,y);g.lineTo(x2,y2);g.strokeStyle=color;g.lineWidth=width;g.stroke();
}
function surface(x,y,w,h,a,b){
  const f=g.createLinearGradient(x,y,x+w,y+h);f.addColorStop(0,a);f.addColorStop(1,b);return f;
}
function shadow(d,b,color='#0009'){
  g.shadowColor=color;g.shadowOffsetY=d*2;g.shadowBlur=b*2;
}
function card(id,x,y){
  const main=id==='chrome-knot';
  const w=433,h=346;
  g.save();g.translate(x,y);
  if(main){g.translate(w/2,h/2);g.scale(1.035,1.035);g.translate(-w/2,-h/2)}
  g.save();shadow(main?16:8,main?28:13);
  box(0,0,w,h,16,main?orange:surface(0,0,w,h,'#292a2c','#191a1b'),main?orange:'#454545');
  g.restore();
  g.save();box(7,7,w-14,262,10,dark);g.clip();
  if(main)chrome(w/2,137,273,{turn:.18,tilt:.45,env:.27});
  else g.drawImage(images[id],7,7,w-14,262);
  g.restore();
  type(data.names[id],21,319,30,main?ink:white,500,-.04);
  icon(heart,371,292,1.42,main?ink:ash,main,1.55);
  g.restore();
}
function archive(){
  box(0,0,1600,1000,0,'#101112');
  g.save();g.translate(1168,510);g.rotate(-.193);
  const rows=[
    ['chladni-surface','prism-interference','mercury-flow','tessellated-wave'],
    ['aurora-curtain','silk-trail','chrome-knot','rosette-plotter'],
    ['folded-strata','brushed-alloy','ribbon-vortex','velocity-tunnel']
  ];
  rows.forEach((ids,i)=>ids.forEach((id,j)=>{
    const x=-582+i*456;
    const y=[-827,-930,-790][i]+j*372;
    if(id!=='chrome-knot')card(id,x,y);
  }));
  card('chrome-knot',-126,-186);g.restore();
  const fade=g.createLinearGradient(470,0,720,0);
  fade.addColorStop(0,'#101112');fade.addColorStop(.18,'#101112e6');fade.addColorStop(.65,'#10111233');fade.addColorStop(1,'#10111200');
  box(0,0,810,1000,0,fade);
  const topFade=g.createRadialGradient(502,22,20,502,22,230);
  topFade.addColorStop(0,'#101112');topFade.addColorStop(1,'#10111200');
  box(262,0,510,260,0,topFade);
  signature();
  type(String(data.categories.reduce((n,[,count])=>n+count,0)),64,490,356,warm,500,-.048);
  type('项交互素材',81,591,63,white,500,-.02,'PingFang SC');
  line(80,685,466,685,'#676867',2);
  data.categories.forEach(([title,n],i)=>{
    const x=80+i%2*220,y=763+Math.floor(i/2)*69;
    type(title,x,y,37,warm,500,0,'PingFang SC');mono(n,x+98,y,36,orange);
  });
  mono('COLLECT',80,941,30,orange);
  type('收藏',254,943,36,white,500,.03,'PingFang SC');
}
function preview(){
  box(0,0,1600,1000,0,'#101112');
  const bg=g.createRadialGradient(783,445,90,783,445,692);
  bg.addColorStop(0,'#25292b');bg.addColorStop(1,'#101112');
  box(0,0,1600,1000,0,bg);
  for(let x=80;x<1560;x+=36)for(let y=184;y<823;y+=36)box(x,y,2,2,1,'#ffffff38');
  signature();chapter('PREVIEW','试用');
  for(const x of [79,1521])for(const y of [185,698]){
    line(x-12,y,x+12,y,ash,1.6);line(x,y-12,x,y+12,ash,1.6);
  }
  const split=776;
  const pose={turn:.1,tilt:.46,roll:.32,env:.18};
  chrome(815,497,975,pose);
  g.save();box(0,0,split,1000,0);g.clip();
  g.filter='brightness(1.28)';
  chrome(815,497,975,{...pose,grid:true});g.restore();
  line(split,99,split,911,orange,2);
  box(split-7,87,14,14,1,orange);box(split-7,911,14,14,1,orange);
  mono('THREE.JS',80,770,28,orange);
  type('Chrome Knot',70,940,98,warm,500,-.067);
  box(1164,803,362,100,14,orange);
  type('Change form',1345,869,47,ink,500,-.034,'Helvetica Neue','center');
  cursor(1448,877,0,2);
}
function bundle(){
  box(0,0,1600,1000,0,'#101112');
  signature();chapter('REUSE','复用');
  const halo=g.createRadialGradient(365,458,32,365,458,325);
  halo.addColorStop(0,'#292e2d');halo.addColorStop(1,'#101112');
  box(0,142,713,670,0,halo);
  chrome(355,449,556,{form:1,turn:-.23,tilt:.44,roll:.56,env:.42});
  type('Chrome Knot',355,758,66,warm,500,-.055,'Helvetica Neue','center');
  box(166,803,378,96,14,orange);
  icon('M8 8H21V21H8Z M15 4V2H2V15H4',207,825,2.1,ink,false,1.8);
  type('复制素材包',282,867,43,ink,550,0,'PingFang SC');
  cursor(484,877,0,2);
  g.save();
  g.translate(1096,527);g.rotate(-.128);g.translate(-358,-335);
  const sheets=['Install','Component','CSS','Usage'];
  sheets.forEach((label,i)=>{
    g.save();g.translate(5*i,i*70);
    const front=i===3;
    const sheet=front?surface(0,0,710,450,'#faf9f4','#c7c9c7'):surface(0,0,720,190,'#474949','#1f2123');
    g.save();shadow(8,21);box(0,0,714,443,24,sheet,front?'#fff':'#787a79');g.restore();
    mono('0'+(i+1),36,49,25,front?'#5e5f5b':'#b5b6b2');
    type(label,110,50,38,front?ink:warm,500,-.035);
    mono(['SH','TSX','CSS','JSX'][i],674,49,26,front?ink:'#cbcbc7','right');
    if(front){
      line(36,74,678,74,'#aaa',2);
      mono(data.study.usage.split('\n')[0],35,136,36,ink);
      type(data.study.usage.trim().split('\n').at(-1),30,246,101,ink,500,-.065);
    }
    g.restore();
  });
  g.save();g.translate(-14,485);g.scale(1,.82);
  const flap=new Path2D('M0 23Q0 0 23 0H236Q252 0 267 14L297 41Q311 53 330 53H743Q767 53 767 77V254Q767 279 743 279H24Q0 279 0 255Z');
  g.save();shadow(-12,22,'#16120d77');
  g.fillStyle=surface(0,0,0,290,'#ff7346','#fc4819');g.fill(flap);
  g.restore();g.strokeStyle='#ff9678';g.lineWidth=2;g.stroke(flap);
  type('</>',34,220,134,ink,600,-.085);
  mono('CHROME KNOT',720,205,32,ink,'right');
  g.restore();g.restore();
}
function forma(){
  box(0,0,1600,1000,0,orange);
  poster(9.5);
  const pose={form:1,turn:.15,tilt:.34,roll:.87,env:.15};
  chrome(812,566,874,pose);
  g.save();box(0,110,1600,510,0);g.clip();
  type('Forma',775,535,545,ink,600,-.089,'Helvetica Neue','center');
  g.restore();
  renderer.localClippingEnabled=true;
  material.clippingPlanes=[new THREE.Plane(new THREE.Vector3(0,0,1),-.05)];
  chrome(812,566,874,pose);
  material.clippingPlanes=[];renderer.localClippingEnabled=false;
}
window.plate=i=>{
  g.save();[archive,preview,bundle,forma][i]();g.restore();
  const result=document.createElement('canvas');
  result.width=1920;result.height=1200;
  const ctx=result.getContext('2d');ctx.imageSmoothingQuality='high';ctx.drawImage(c,0,0,1920,1200);
  return {png:result.toDataURL(),webp:result.toDataURL('image/webp',.94)};
};
