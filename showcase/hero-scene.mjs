import * as THREE from 'three';

// Independently authored procedural light study, visually referenced to the
// Raycast homepage inspected 2026-12-15. No remote runtime, texture or branding.
const fragment = `precision highp float;
varying vec2 vUv;
uniform vec2 uSize,uPointer;
uniform float uTime,uProgress;
float grain(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
void main(){
  vec2 p=(vUv-.5)*vec2(uSize.x/uSize.y,1.);
  p+=uPointer*vec2(.045,.035);
  float a=.73+uPointer.x*.025;
  vec2 q=mat2(cos(a),-sin(a),sin(a),cos(a))*p;
  q.y+=uProgress*.13;
  float pitch=.162;
  float lane=floor(q.x/pitch+.5);
  float u=fract(q.x/pitch+.5);
  float ridge=pow(max(sin(u*3.14159265),0.),.58);
  float front=.22+.105*sin(uTime*.24+lane*.46)+lane*.014;
  front+=.14*cos(u*3.14159265)+uPointer.y*.10;
  float delta=q.y-front;
  float shoulder=1.-smoothstep(-.035,.095,delta);
  float tail=smoothstep(-1.0,-.64,q.y);
  float body=shoulder*tail;
  float highlight=exp(-pow((delta+.015)/(.048+.08*u),2.));
  float flank=pow(1.-u,8.)*.7+pow(u,17.)*.12;
  float rim=exp(-pow((u-.035)/.024,2.));
  float spread=exp(-pow(q.x/.63,4.));
  float redPower=(.72+.14*sin(uTime*.16+lane*.25))*(.26+.74*ridge);
  vec3 red=vec3(.78,.075,.145)*redPower*body;
  vec3 pearly=mix(vec3(.30,.73,.82),vec3(.91,.68,.76),u);
  vec3 light=pearly*highlight*(.32+.68*ridge)*.9;
  vec3 edge=vec3(.13,.38,.51)*(flank*.12+rim*.3)*(body*.7+.12);
  vec3 cool=vec3(.12,.55,.72)*pow(1.-u,3.)*exp(-pow(delta/.16,2.))*.65;
  vec3 col=(red+light+edge+cool)*spread;
  col*=1.-smoothstep(.84,1.,u);
  float sparkle=grain(gl_FragCoord.xy);
  col*=.82+.32*sparkle;
  col+=vec3((sparkle-.5)*.028)*smoothstep(.01,.12,length(col));
  vec2 focus=p-vec2(.02,-.06);
  float vignette=1.-smoothstep(.28,1.02,length(focus*vec2(.72,1.)));
  col*=.20+.80*vignette;
  // A quiet central pocket keeps supporting type readable over the moving light.
  float reading=exp(-dot(p*vec2(1.8,3.),p*vec2(1.8,3.)));
  col*=1.-reading*.65;
  vec3 base=vec3(.03137,.03529,.04314);
  gl_FragColor=vec4(base+max(col,vec3(0.)),1.);
}`;

export function createSculpture(host) {
  let renderer;
  try { renderer=new THREE.WebGLRenderer({antialias:false,alpha:false,powerPreference:'low-power'}); }
  catch { return null; }
  renderer.setClearColor(0x08090b); renderer.domElement.setAttribute('aria-hidden','true');
  host.append(renderer.domElement);
  const scene=new THREE.Scene(),camera=new THREE.Camera();
  const geometry=new THREE.PlaneGeometry(2,2);
  const material=new THREE.ShaderMaterial({
    vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}',
    fragmentShader:fragment,
    uniforms:{uTime:{value:6.2},uSize:{value:new THREE.Vector2(1,1)},uPointer:{value:new THREE.Vector2()},uProgress:{value:0}},
    depthTest:false,depthWrite:false
  });
  const plane=new THREE.Mesh(geometry,material);plane.frustumCulled=false;scene.add(plane);
  let raf=0,last=0,time=6.2,paused=true,disposed=false,mx=0,my=0,tx=0,ty=0;
  function draw(){material.uniforms.uTime.value=time;material.uniforms.uPointer.value.set(mx,my);renderer.render(scene,camera);}
  function tick(now){
    if(paused||disposed)return;
    if(now-last>=32){time+=Math.min((now-last)/1000,.05);last=now;mx+=(tx-mx)*.07;my+=(ty-my)*.07;draw();}
    raf=requestAnimationFrame(tick);
  }
  function resize(){
    if(disposed)return;
    const width=host.clientWidth,height=host.clientHeight;if(!width||!height)return;
    renderer.setPixelRatio(Math.min(devicePixelRatio||1,width<600?1.25:1.5));renderer.setSize(width,height);
    material.uniforms.uSize.value.set(width,height);draw();
  }
  function move(e){if(paused)return;const r=host.getBoundingClientRect();tx=(e.clientX-r.left)/r.width-.5;ty=(e.clientY-r.top)/r.height-.5;}
  function leave(){tx=ty=0;}
  const observer=new ResizeObserver(resize);observer.observe(host);
  host.addEventListener('pointermove',move,{passive:true});host.addEventListener('pointerleave',leave);
  resize();host.classList.add('is-live');
  return{
    setPaused(value){if(disposed||value===paused)return;paused=value;cancelAnimationFrame(raf);if(!paused){last=performance.now();raf=requestAnimationFrame(tick);}},
    setProgress(value){if(disposed)return;material.uniforms.uProgress.value=value;if(paused)draw();},
    dispose(){disposed=true;cancelAnimationFrame(raf);observer.disconnect();host.removeEventListener('pointermove',move);host.removeEventListener('pointerleave',leave);geometry.dispose();material.dispose();renderer.dispose();renderer.forceContextLoss();renderer.domElement.remove();host.classList.remove('is-live');}
  };
}
