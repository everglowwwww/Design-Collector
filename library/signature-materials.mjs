const run = fn => fn.toString();
const stamp = 1797206400000;
const make = (id, name, category, desc, html, css, js, tags) => ({
  id, name, category, desc, html, css, js, tags, kind: 'code',
  source: 'Collector Lab', author: 'Design Collector', license: 'MIT - original implementation',
  addedAt: stamp, updatedAt: stamp
});

// Each exported material includes its runtime; copied code has no hidden host helpers.
function canvasStage(study) {
  const canvas = document.querySelector('canvas'), ctx = canvas.getContext('2d');
  if (!ctx) throw Error('Canvas 2D is unavailable');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const state = { w: 0, h: 0, t: 1, x: .58, y: .45, down: false, active: false, reduced };
  let draw, frame = 0, previous = 0;
  function paint() { if (draw && state.w > 0 && state.h > 0) draw(state, ctx); }
  function size() {
    if (innerWidth <= 0 || innerHeight <= 0) return;
    state.w = innerWidth; state.h = innerHeight;
    const ratio = Math.min(devicePixelRatio || 1, state.w < 500 ? 1.25 : 1.75);
    canvas.width = Math.round(state.w * ratio); canvas.height = Math.round(state.h * ratio);
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0); paint();
  }
  function tick(now) {
    if (now - previous > 30) { state.t += Math.min((now - previous) / 1000 || .033, .05); previous = now; paint(); }
    frame = requestAnimationFrame(tick);
  }
  function resume() {
    cancelAnimationFrame(frame);
    if (!document.hidden && !reduced) { previous = performance.now(); frame = requestAnimationFrame(tick); }
    else paint();
  }
  const move = e => { state.x = e.clientX / state.w; state.y = e.clientY / state.h; state.active = true; if (reduced) paint(); };
  addEventListener('pointermove', move);
  addEventListener('pointerdown', e => { move(e); state.down = true; paint(); });
  addEventListener('pointerup', () => { state.down = false; paint(); });
  addEventListener('pointercancel', () => { state.down = false; });
  document.documentElement.addEventListener('pointerleave', () => { state.active = false; });
  addEventListener('resize', size); document.addEventListener('visibilitychange', resume);
  function image(url) {
    const img = new Image(); img.crossOrigin = 'anonymous';
    canvas.dataset.assets = 'loading';
    img.onload = () => { canvas.dataset.assets = 'ready'; paint(); };
    img.onerror = () => { canvas.dataset.assets = 'error'; paint(); };
    img.src = url; return img;
  }
  function cover(img, x, y, w, h) {
    if (!img.complete || !img.naturalWidth || w <= 0 || h <= 0) return;
    const scale = Math.max(w / img.naturalWidth, h / img.naturalHeight), sw = w / scale, sh = h / scale;
    ctx.drawImage(img, (img.naturalWidth - sw) / 2, (img.naturalHeight - sh) / 2, sw, sh, x, y, w, h);
  }
  size(); draw = study({ canvas, ctx, state, image, cover, paint }); paint(); resume();
}
const canvasCSS = 'body{background:#111214}canvas{display:block;width:100%;height:100%;touch-action:pan-y}button{font:12px Arial,sans-serif}';
const canvasMaterial = (id, name, category, desc, fn, tags, html = '', css = '') => make(id, name, category, desc,
  `<canvas aria-label="${name}"></canvas>${html}`, canvasCSS + css, `(${run(canvasStage)})(${run(fn)});`, ['canvas', ...tags]);
const photos = [
  'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=1000&h=700&fit=crop',
  'https://images.unsplash.com/photo-1518837695005-2083093ee35b?w=1000&h=700&fit=crop',
  'https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?w=1000&h=700&fit=crop'
];

const vertex = 'varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}';
const shaderComponent = fragment => `import {useEffect,useRef} from 'react';
import * as THREE from 'three';
export default function OpticalStudy(){
 const ref=useRef(null);
 useEffect(()=>{
  const host=ref.current;
  let renderer;
  try{renderer=new THREE.WebGLRenderer({antialias:false,alpha:false,powerPreference:'low-power'});}catch{throw Error('WebGL is unavailable');}
  host.append(renderer.domElement);
  renderer.domElement.setAttribute('aria-label','Interactive optical shader');
  const scene=new THREE.Scene(),camera=new THREE.Camera();
  const uniforms={uTime:{value:1},uSize:{value:new THREE.Vector2(1,1)},uPointer:{value:new THREE.Vector2(.5,.5)},uMode:{value:0}};
  const material=new THREE.ShaderMaterial({uniforms,vertexShader:${JSON.stringify(vertex)},fragmentShader:${JSON.stringify(fragment)}});
  const geometry=new THREE.PlaneGeometry(2,2);scene.add(new THREE.Mesh(geometry,material));
  const reduced=matchMedia('(prefers-reduced-motion:reduce)').matches;
  let raf=0,last=0,t=1,alternate=false;
  function paint(){uniforms.uTime.value=t;renderer.render(scene,camera);}
  function size(){const w=host.clientWidth,h=host.clientHeight;if(!w||!h)return;renderer.setPixelRatio(Math.min(devicePixelRatio,w<500?1:1.5));renderer.setSize(w,h);uniforms.uSize.value.set(w,h);paint();}
  function tick(now){if(now-last>30){t+=Math.min((now-last)/1000,.05);last=now;paint();}raf=requestAnimationFrame(tick);}
  function resume(){cancelAnimationFrame(raf);if(!document.hidden&&!reduced){last=performance.now();raf=requestAnimationFrame(tick);}else paint();}
  function move(e){const r=host.getBoundingClientRect();uniforms.uPointer.value.set((e.clientX-r.left)/r.width,1-(e.clientY-r.top)/r.height);if(reduced)paint();}
  function toggle(){alternate=!alternate;uniforms.uMode.value=alternate?1:0;host.dataset.alternate=String(alternate);host.setAttribute('aria-pressed',String(alternate));paint();}
  function key(e){if(e.key==='Enter'||e.key===' '){e.preventDefault();toggle();}}
  host.addEventListener('pointermove',move);host.addEventListener('click',toggle);host.addEventListener('keydown',key);
  const observer=new ResizeObserver(size);observer.observe(host);document.addEventListener('visibilitychange',resume);size();resume();
  return()=>{cancelAnimationFrame(raf);observer.disconnect();document.removeEventListener('visibilitychange',resume);host.removeEventListener('pointermove',move);host.removeEventListener('click',toggle);host.removeEventListener('keydown',key);geometry.dispose();material.dispose();renderer.dispose();renderer.forceContextLoss();renderer.domElement.remove();};
 },[]);
 return <div className="optical-stage" ref={ref} role="button" tabIndex={0} aria-label="切换光学色调" aria-pressed="false"/>;
}`;
const reactMaterial = (id, name, category, desc, component, tags, css = '') => ({
  ...make(id, name, category, desc, '', '', '', tags), kind: 'react', component,
  usage: "import Study from './Study';\n\n<Study />", dependencies: 'npm install three',
  css: '.optical-stage,.sculpture-stage{width:100%;height:100%;position:relative;overflow:hidden;outline-offset:-4px}.optical-stage{cursor:crosshair}.optical-stage canvas,.sculpture-stage canvas{display:block;width:100%;height:100%}' + css
});

const mercury = reactMaterial('mercury-flow', 'Mercury Flow', 'backgrounds',
  '连续液态褶皱与银色高光。指针扰动纹理，点击或按 Enter 切换冷银／暖铜。原创 Three.js 着色器，不读取外部资源。',
  shaderComponent(`precision highp float;varying vec2 vUv;uniform float uTime,uMode;uniform vec2 uSize,uPointer;
float heightAt(vec2 p){float t=uTime*.2;return sin(p.x*2.6+sin(p.y*2.4+t)*1.6-t)+.44*sin(p.y*5.2-p.x*1.8+t*.8)+.16*cos(p.x*9.+p.y*6.-t);}
void main(){vec2 p=(vUv-.5)*vec2(uSize.x/uSize.y,1.)*3.;p+=(uPointer-.5)*.4;float h=heightAt(p);float e=.013;vec3 n=normalize(vec3((heightAt(p+vec2(e,0.))-h)/e,(heightAt(p+vec2(0.,e))-h)/e,1.3));vec3 r=reflect(normalize(vec3(p*.1,1.)),n);float strip=pow(.5+.5*sin(r.x*7.+r.y*4.+h),14.);float broad=pow(max(0.,dot(n,normalize(vec3(-.6,.5,1.)))),5.);vec3 silver=mix(vec3(.025,.04,.045),vec3(.79,.88,.87),broad)*(.3+.7*(.5+.5*sin(h*3.)));silver+=strip*vec3(.9,.98,.96);silver+=pow(max(0.,1.-abs(r.y+.3)),18.)*vec3(.1,.43,.39);vec3 copper=silver*vec3(1.35,.76,.52);vec3 col=mix(silver,copper,uMode);col*=.82+.18*pow(16.*vUv.x*vUv.y*(1.-vUv.x)*(1.-vUv.y),.15);gl_FragColor=vec4(pow(col,vec3(.9)),1.);}`), ['webgl','shader','liquid metal','interactive']);

const prism = reactMaterial('prism-interference', 'Prism Interference', 'backgrounds',
  '斜切光谱与细密干涉纹。指针改变折射方向，点击或按 Enter 切换光谱。原创程序化光学实验。',
  shaderComponent(`precision highp float;varying vec2 vUv;uniform float uTime,uMode;uniform vec2 uSize,uPointer;
void main(){vec2 p=(vUv-.5)*vec2(uSize.x/uSize.y,1.);float t=uTime*.1;float angle=-.56+(uPointer.x-.5)*.45;mat2 rot=mat2(cos(angle),-sin(angle),sin(angle),cos(angle));p=rot*p;float bend=.14*sin(p.y*4.+t)+.05*cos(p.y*11.-t);float x=p.x+bend;float beam=exp(-pow((x+.06)*4.,2.));vec3 spectrum=.5+.5*cos(6.28318*(vec3(0.,.23,.49)+x*1.35+t*.1+uMode*.35));float lines=pow(.5+.5*sin(x*165.+sin(p.y*9.+t)*2.),12.);float edge=exp(-abs(x-.19)*32.);vec3 col=vec3(.016,.018,.026)+spectrum*beam*(.15+.72*lines)+vec3(.8,.94,1.)*edge*.8;col+=spectrum*.06*exp(-abs(p.x+p.y*.2)*6.);gl_FragColor=vec4(pow(col,vec3(.85)),1.);}`), ['webgl','shader','optics','iridescent']);

const sculpture = reactMaterial('chrome-knot', 'Chrome Knot', 'components',
  '真实 3D 镀铬环结。程序化摄影棚反射、缓慢自转和指针视角；按钮切换几何。无外部模型或 HDR 依赖。',
  `import {useEffect,useRef} from 'react';import * as THREE from 'three';
export default function ChromeKnot(){const ref=useRef(null);useEffect(()=>{
const host=ref.current,renderer=new THREE.WebGLRenderer({antialias:true,powerPreference:'low-power'});host.prepend(renderer.domElement);renderer.setClearColor(0x111315);renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.5;
const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(36,1,.1,30);camera.position.set(0,.15,5.8);
const studio=new THREE.Scene();studio.background=new THREE.Color(0x262b2d);const panels=[];
for(const [color,x,y,z,sx,sy] of [[0xffffff,-3,3,1,3,6],[0xffffff,4,1,0,2,5],[0x9ac9c4,0,-3,2,5,1],[0xe0ccad,1,4,-3,4,2]]){const g=new THREE.PlaneGeometry(sx,sy),m=new THREE.MeshBasicMaterial({color,side:THREE.DoubleSide}),p=new THREE.Mesh(g,m);p.position.set(x,y,z);p.lookAt(0,0,0);studio.add(p);panels.push(p);}
const pmrem=new THREE.PMREMGenerator(renderer),environment=pmrem.fromScene(studio,.03);scene.environment=environment.texture;
const material=new THREE.MeshStandardMaterial({color:0xd7e3df,metalness:1,roughness:.15});
const forms=[new THREE.TorusKnotGeometry(.93,.29,180,28,2,3),new THREE.TorusKnotGeometry(.92,.25,210,28,3,4)];
const mesh=new THREE.Mesh(forms[0],material);mesh.rotation.z=.3;scene.add(mesh);let form=0,t=.5,raf=0,last=0,mx=0,my=0;
const reduced=matchMedia('(prefers-reduced-motion:reduce)').matches;
function paint(){mesh.rotation.y=t*.24+mx*.5;mesh.rotation.x=.25+Math.sin(t*.2)*.16+my*.3;renderer.render(scene,camera);}
function size(){const w=host.clientWidth,h=host.clientHeight;if(!w||!h)return;renderer.setPixelRatio(Math.min(devicePixelRatio,w<500?1.25:1.75));renderer.setSize(w,h);camera.aspect=w/h;camera.position.z=w/h<1?7:5.8;camera.updateProjectionMatrix();paint();}
function tick(now){if(now-last>30){t+=Math.min((now-last)/1000,.05);last=now;paint();}raf=requestAnimationFrame(tick);}
function resume(){cancelAnimationFrame(raf);if(!document.hidden&&!reduced){last=performance.now();raf=requestAnimationFrame(tick);}else paint();}
function move(e){const r=host.getBoundingClientRect();mx=(e.clientX-r.left)/r.width-.5;my=(e.clientY-r.top)/r.height-.5;if(reduced)paint();}
const button=host.querySelector('button');function change(){form=1-form;mesh.geometry=forms[form];button.setAttribute('aria-pressed',String(!!form));paint();}
host.addEventListener('pointermove',move);button.addEventListener('click',change);const observer=new ResizeObserver(size);observer.observe(host);document.addEventListener('visibilitychange',resume);size();resume();
return()=>{cancelAnimationFrame(raf);observer.disconnect();host.removeEventListener('pointermove',move);button.removeEventListener('click',change);document.removeEventListener('visibilitychange',resume);forms.forEach(g=>g.dispose());material.dispose();panels.forEach(p=>{p.geometry.dispose();p.material.dispose();});environment.dispose();pmrem.dispose();renderer.dispose();renderer.forceContextLoss();renderer.domElement.remove();};
},[]);return <div className="sculpture-stage" ref={ref}><button className="change-form" aria-pressed="false">Change form</button></div>;}`,
  ['three.js','3d','chrome','interactive'], '.change-form{position:absolute;bottom:18px;right:18px;z-index:1;border:1px solid #8a9690;background:#141919;color:#e0e6df;padding:7px 12px;border-radius:4px;font:11px Arial,sans-serif;cursor:pointer}@media(max-height:250px){.change-form{display:none}}');

const ripple = canvasMaterial('ripple-image', 'Ripple Cut', 'animations',
  '沿照片切片传播的折射涟漪。移动指针改变波峰，点击切换运动强度；图片来自项目现有 Unsplash 图库。',
  function ({canvas,ctx,state,image,cover}) {
    const photo = image('https://images.unsplash.com/photo-1518837695005-2083093ee35b?w=1000&h=700&fit=crop');
    const buffer = document.createElement('canvas'), bx = buffer.getContext('2d'); let intense = false;
    canvas.onclick = () => { intense = !intense; canvas.dataset.intense = String(intense); };
    return s => {
      ctx.fillStyle='#102128';ctx.fillRect(0,0,s.w,s.h);if(!photo.naturalWidth)return;
      if(buffer.width!==s.w||buffer.height!==s.h){buffer.width=s.w;buffer.height=s.h;}
      const scale=Math.max(s.w/photo.naturalWidth,s.h/photo.naturalHeight),dw=photo.naturalWidth*scale,dh=photo.naturalHeight*scale;
      bx.drawImage(photo,(s.w-dw)/2,(s.h-dh)/2,dw,dh);
      const count=130,step=s.w/count,overscan=s.h*.13+2;
      for(let i=0;i<count;i++){const x=i*step,u=i/count;const envelope=Math.exp(-Math.pow((u-s.x)*3.8,2));const shift=Math.sin(u*27-s.t*2.1)*envelope*(intense?.12:.055)*s.h;ctx.drawImage(buffer,x,0,step,s.h,x,-overscan+shift,step+1,s.h+overscan*2);}
      ctx.fillStyle='#f0e7d9';ctx.font='italic 28px Georgia';ctx.fillText('Tidal memory',s.w*.08,s.h*.82);
    };
  }, ['image','displacement','Unsplash']);

const ascii = canvasMaterial('ascii-landscape', 'ASCII Landscape', 'text',
  '将山脉照片的亮度实时映射为字符密度。点击切换原片与字符版；摄影来自 Unsplash。',
  function ({canvas,ctx,state,image,cover,paint}) {
    const photo=image('https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=600&h=420&fit=crop');
    const sample=document.createElement('canvas'),sx=sample.getContext('2d',{willReadFrequently:true});let pixels,original=false;
    canvas.onclick=()=>{original=!original;canvas.dataset.original=String(original);paint();};
    return s=>{
      ctx.fillStyle='#101411';ctx.fillRect(0,0,s.w,s.h);if(!photo.naturalWidth)return;
      if(original){cover(photo,0,0,s.w,s.h);return;}
      const cols=90,rows=Math.max(15,Math.round(cols*s.h/s.w*.54));
      if(sample.height!==rows||!pixels){sample.width=cols;sample.height=rows;sx.drawImage(photo,0,0,cols,rows);pixels=sx.getImageData(0,0,cols,rows).data;}
      const cell=s.w/cols,letters=' .,:;i1tfLCG08@';ctx.font=`${Math.ceil(cell*1.6)}px monospace`;ctx.textBaseline='top';
      for(let y=0;y<rows;y++)for(let x=0;x<cols;x++){const i=(y*cols+x)*4,light=(pixels[i]*.21+pixels[i+1]*.72+pixels[i+2]*.07)/255;const scan=.88+.12*Math.sin(y*.15-s.t);ctx.fillStyle=`rgba(195,221,169,${.2+light*.8})`;ctx.fillText(letters[Math.min(letters.length-1,Math.floor(light*scan*letters.length))],x*cell,y*s.h/rows);}
    };
  }, ['ascii','image','typography','Unsplash']);

const halftone = canvasMaterial('halftone-print', 'Halftone Print', 'animations',
  '照片被重构为双色网点印刷。指针附近的墨点放大，点击切换青绿／朱红油墨；摄影来自 Unsplash。',
  function ({canvas,ctx,image,paint}) {
    const photo=image('https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?w=600&h=420&fit=crop');
    const sample=document.createElement('canvas'),sx=sample.getContext('2d',{willReadFrequently:true});let data,red=false;
    canvas.onclick=()=>{red=!red;canvas.dataset.ink=red?'vermilion':'teal';paint();};
    return s=>{
      ctx.fillStyle=red?'#edddd0':'#c6dcd2';ctx.fillRect(0,0,s.w,s.h);if(!photo.naturalWidth)return;
      const cols=66,rows=Math.max(12,Math.round(cols*s.h/s.w));
      if(sample.height!==rows||!data){sample.width=cols;sample.height=rows;sx.drawImage(photo,0,0,cols,rows);data=sx.getImageData(0,0,cols,rows).data;}
      const step=s.w/cols;ctx.fillStyle=red?'#9b3029':'#17483e';
      for(let y=0;y<rows;y++)for(let x=0;x<cols;x++){const i=(y*cols+x)*4,l=(data[i]+data[i+1]+data[i+2])/765,dist=Math.hypot(x/cols-s.x,y/rows-s.y),pulse=Math.exp(-dist*dist*22)*(.13+.08*Math.sin(s.t*1.5));ctx.beginPath();ctx.arc((x+.5)*step,(y+.5)*s.h/rows,Math.min(step*.7,step*((1-l)*.57+pulse)),0,Math.PI*2);ctx.fill();}
    };
  }, ['halftone','print','image','Unsplash']);

const pixels = canvasMaterial('pixel-dispersal', 'Pixel Dispersal', 'animations',
  '照片分解为具有惯性的马赛克碎片。指针推开局部，点击切换聚合／散开。图片来自 Unsplash。',
  function ({canvas,ctx,state,image}) {
    const photo=image('https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800&h=600&fit=crop');let exploded=false;
    canvas.onclick=()=>{exploded=!exploded;canvas.dataset.exploded=String(exploded);};
    return s=>{
      ctx.fillStyle='#141519';ctx.fillRect(0,0,s.w,s.h);if(!photo.naturalWidth)return;
      const cols=36,rows=24,cw=s.w/cols,ch=s.h/rows,scale=Math.max(s.w/photo.naturalWidth,s.h/photo.naturalHeight),sw=cw/scale,sh=ch/scale,ox=(photo.naturalWidth-s.w/scale)/2,oy=(photo.naturalHeight-s.h/scale)/2;
      for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){const dx=i/cols-s.x,dy=j/rows-s.y,dist=Math.hypot(dx,dy),repel=s.active?Math.max(0,1-dist*3):.1+.04*Math.sin(s.t);const amount=(exploded?.55:repel*.23);const angle=Math.sin(i*23+j*5)*Math.PI;const rx=exploded?Math.cos(angle):dx/Math.max(.03,dist),ry=exploded?Math.sin(angle):dy/Math.max(.03,dist);ctx.drawImage(photo,ox+i*sw,oy+j*sh,sw,sh,i*cw+rx*amount*s.w,j*ch+ry*amount*s.h,cw*.93,ch*.93);}
    };
  }, ['particles','image','interactive','Unsplash']);

const silk = canvasMaterial('silk-trail', 'Silk Trail', 'backgrounds',
  '宽幅书法丝带随轨迹收拢，速度改变线宽。指针接管路径；减少动态效果时保留静态笔触。',
  function ({ctx,state}) {
    const points=Array.from({length:58},(_,i)=>({x:.1+i/70,y:.5}));
    return s=>{
      ctx.fillStyle='#121316';ctx.fillRect(0,0,s.w,s.h);
      const target=s.active?{x:s.x,y:s.y}:{x:.5+Math.cos(s.t*.7)*.32,y:.5+Math.sin(s.t*1.1)*.28};
      points[0].x+=(target.x-points[0].x)*.22;points[0].y+=(target.y-points[0].y)*.22;
      for(let i=1;i<points.length;i++){points[i].x+=(points[i-1].x-points[i].x)*.37;points[i].y+=(points[i-1].y-points[i].y)*.37;}
      for(let band=0;band<20;band++){
        ctx.beginPath();for(let i=0;i<points.length;i++){const p=points[i],offset=Math.sin(i*.065)*Math.sin(band/19*Math.PI)*s.h*.18,px=p.x*s.w,py=p.y*s.h+offset+(band-10)*.65;i?ctx.lineTo(px,py):ctx.moveTo(px,py);}
        ctx.strokeStyle=`hsl(${10+band*2},${68-band}%,${48+band*1.5}%)`;ctx.lineWidth=2;ctx.lineCap='round';ctx.stroke();
      }
    };
  }, ['ribbon','pointer','generative']);

const atlas = canvasMaterial('drift-atlas', 'Drift Atlas', 'components',
  '无缝漂移的摄影图集。拖拽平移、方向键导航，松开后缓慢续航；摄影来自 Unsplash。',
  function ({canvas,ctx,state,image,cover,paint}) {
    const images=['photo-1506905925346-21bda4d32df4','photo-1518837695005-2083093ee35b','photo-1470071459604-3b5ec3a7fe05'].map(id=>image(`https://images.unsplash.com/${id}?w=420&h=540&fit=crop`));
    let x=-30,y=-25,lastX=0,lastY=0,drag=false;
    canvas.tabIndex=0;canvas.setAttribute('role','region');canvas.setAttribute('aria-label','拖拽摄影图集');canvas.style.touchAction='none';
    canvas.onpointerdown=e=>{drag=true;lastX=e.clientX;lastY=e.clientY;canvas.setPointerCapture(e.pointerId);};
    canvas.onpointermove=e=>{if(!drag)return;x+=e.clientX-lastX;y+=e.clientY-lastY;lastX=e.clientX;lastY=e.clientY;paint();};
    canvas.onpointerup=canvas.onpointercancel=()=>{drag=false;};
    canvas.onkeydown=e=>{if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key))return;e.preventDefault();x+=e.key==='ArrowLeft'?40:e.key==='ArrowRight'?-40:0;y+=e.key==='ArrowUp'?40:e.key==='ArrowDown'?-40:0;paint();};
    return s=>{
      ctx.fillStyle='#171b1a';ctx.fillRect(0,0,s.w,s.h);if(!drag&&!s.reduced){x-=.22;y+=.07;}
      const width=Math.min(180,Math.max(100,s.w*.28)),height=width*1.32,gap=12,dx=width+gap,dy=height+gap;
      const ox=((x%dx)+dx)%dx-dx,oy=((y%dy)+dy)%dy-dy;
      for(let row=-1;row<s.h/dy+1;row++)for(let col=-1;col<s.w/dx+1;col++){
        const px=col*dx+ox,py=row*dy+oy+(col%2)*height*.2,idx=((row+col*2)%3+3)%3;
        ctx.save();ctx.beginPath();ctx.roundRect(px,py,width,height,3);ctx.clip();ctx.fillStyle='#293431';ctx.fillRect(px,py,width,height);cover(images[idx],px,py,width,height);ctx.restore();
      }
      canvas.dataset.pan=`${Math.round(x)},${Math.round(y)}`;
    };
  }, ['gallery','drag','image','Unsplash']);

const foil = make('foil-pass', 'Foil Pass', 'components',
  '带有局部衍射油墨的收藏通行证。移动指针改变光谱，点击切换银箔与黑箔；键盘可操作。',
  '<button class="pass" aria-label="切换箔面" aria-pressed="false"><span class="serial">DC / ARCHIVE PASS</span><span class="foil-art" aria-hidden="true"></span><strong>Keep the<br>unexpected.</strong><span class="pass-bottom"><span>DESIGN COLLECTOR</span><span>NO. 0040</span></span></button>',
  `body{background:#141516}.pass{--x:42%;--y:35%;position:relative;width:286px;height:178px;max-width:88%;max-height:88%;padding:18px;border:1px solid #80938e;border-radius:6px;overflow:hidden;text-align:left;background:#b9c8bf;color:#192a24;cursor:pointer}.pass:before{content:'';position:absolute;inset:0;background:repeating-linear-gradient(112deg,transparent 0 2px,#faffef44 2px 3px),conic-gradient(from 35deg at var(--x) var(--y),#d0dfba,#9ec5ce,#bba8d0,#d9c394,#d0dfba);mix-blend-mode:soft-light;opacity:.8}.serial{position:relative;font:9px Arial,sans-serif}.pass strong{display:block;position:relative;margin-top:16px;font:500 29px/.97 Georgia,serif;max-width:80%}.pass-bottom{position:absolute;left:18px;right:18px;bottom:14px;display:flex;justify-content:space-between;font:8px Arial,sans-serif}.foil-art{position:absolute;right:23px;top:36px;width:63px;height:83px;background:repeating-radial-gradient(ellipse at 85% 40%,#132c27 0 1px,transparent 1px 4px);rotate:15deg;opacity:.65}.pass[aria-pressed=true]{background:#192925;color:#d4e3d7}.pass:focus-visible{outline-offset:5px}@media(max-height:210px){.pass{width:250px;height:148px;padding:14px}.pass strong{font-size:25px;margin-top:10px}.pass-bottom{left:14px;bottom:12px}}`,
  `const card=document.querySelector('.pass');const reduced=matchMedia('(prefers-reduced-motion:reduce)').matches;card.onpointermove=e=>{if(reduced)return;const r=card.getBoundingClientRect();card.style.setProperty('--x',((e.clientX-r.left)/r.width*100)+'%');card.style.setProperty('--y',((e.clientY-r.top)/r.height*100)+'%');};card.onclick=()=>card.setAttribute('aria-pressed',String(card.getAttribute('aria-pressed')!=='true'));`,
  ['css','foil','optics','interactive']);

const glyph = make('glyph-scan', 'Glyph Scan', 'text',
  '字形被扫描线切为五层，错位重组为下一组文字。点击或按 Enter 切换词组，减少动态效果时直接切换。',
  '<button aria-label="切换字形"><span class="glyph" aria-hidden="true">'+Array.from({length:5},(_,i)=>`<span style="--i:${i}">FORM</span>`).join('')+'</span><span class="glyph-caption">FORM / FIELD / FEEL</span></button>',
  `body{background:#cfdfb1;color:#1b3027}button{position:relative;border:0;background:none;color:inherit;cursor:pointer;padding:20px;width:100%;height:100%}.glyph{display:block;position:relative;width:260px;max-width:90%;height:76px;margin:auto}.glyph>span{position:absolute;inset:0;font:800 70px/1 Arial,sans-serif;clip-path:inset(calc(var(--i)*20%) 0 calc((4 - var(--i))*20%) 0);animation:scan 6s cubic-bezier(.7,0,.15,1) infinite;animation-delay:calc(var(--i)*45ms)}.glyph-caption{display:block;margin-top:24px;font:9px Arial,sans-serif}@keyframes scan{0%,18%,72%,100%{translate:0;filter:none}36%{translate:calc((var(--i) - 2)*14px) 0;filter:blur(.4px)}50%{translate:calc((2 - var(--i))*8px) 0}}@media(max-width:320px){.glyph{width:210px;height:60px}.glyph>span{font-size:58px}.glyph-caption{margin-top:18px}}@media(prefers-reduced-motion:reduce){.glyph>span{animation:none}}`,
  `const words=['FORM','FIELD','FEEL'];let index=0;document.querySelector('button').onclick=()=>{index=(index+1)%words.length;document.querySelectorAll('.glyph>span').forEach(el=>el.textContent=words[index]);document.querySelector('button').setAttribute('aria-label','切换字形，当前 '+words[index]);};`,
  ['typography','css','kinetic']);

const ink = make('liquid-letter', 'Liquid Letter', 'text',
  'SVG 置换滤镜让字形产生缓慢流动的油墨边缘。点击反转前景与底色。非原站组件复刻。',
  '<svg width="0" height="0" aria-hidden="true"><filter id="ink" x="-30%" y="-40%" width="160%" height="180%"><feTurbulence type="fractalNoise" baseFrequency=".012 .035" numOctaves="2" seed="4" result="noise"/><feDisplacementMap in="SourceGraphic" in2="noise" scale="18" xChannelSelector="R" yChannelSelector="G"/></filter></svg><button aria-label="反转油墨颜色" aria-pressed="false"><span>Fluid<br>by nature.</span></button>',
  `body{background:#c74c3d;color:#f0d9b4;transition:background .25s,color .25s}body.inverted{background:#e7d9c2;color:#a63830}button{border:0;background:none;color:inherit;text-align:left;cursor:pointer;max-width:88%;padding:8px}button span{display:block;filter:url(#ink);font:500 66px/.9 Georgia,serif}@media(max-width:420px){button span{font-size:48px}}@media(max-height:220px){button span{font-size:48px}}@media(prefers-reduced-motion:reduce){body{transition:none}}`,
  `const noise=document.querySelector('feTurbulence'),reduced=matchMedia('(prefers-reduced-motion:reduce)').matches;let frame=0,previous=0,t=0;function draw(now){if(now-previous>45){t+=.012;noise.setAttribute('baseFrequency',(.012+Math.sin(t)*.003)+' .035');previous=now;}frame=requestAnimationFrame(draw);}function resume(){cancelAnimationFrame(frame);if(!document.hidden&&!reduced)frame=requestAnimationFrame(draw);}document.addEventListener('visibilitychange',resume);document.querySelector('button').onclick=e=>{const inverted=document.body.classList.toggle('inverted');e.currentTarget.setAttribute('aria-pressed',String(inverted));};resume();`,
  ['svg filter','liquid','typography']);

export const SIGNATURE_MATERIALS = [mercury, sculpture, ripple, prism, foil, ascii, pixels, glyph, atlas, halftone, silk, ink];
export const SIGNATURE_PHOTOS = photos;
export { canvasMaterial, reactMaterial, shaderComponent };
