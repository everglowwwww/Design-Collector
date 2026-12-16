import * as THREE from 'three';

const vertex = 'varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position,1.);}';
const nebula = `precision highp float;varying vec2 vUv;uniform float uTime,uAspect;uniform vec2 uPointer;
mat2 turn(float a){return mat2(cos(a),-sin(a),sin(a),cos(a));}
float field(vec3 p){return sin(p.x*2.7+sin(p.z*2.8))*sin(p.y*2.4-p.z)+.42*sin(p.z*5.+p.x*1.4)+.2*sin(p.x*7.-p.y*3.);}
void main(){vec2 uv=(vUv-.5)*vec2(uAspect,1.)*3.2;vec3 ro=vec3(0.,0.,4.3),rd=normalize(vec3(uv,-3.2));float b=dot(ro,rd),d=b*b-dot(ro,ro)+1.6*1.6;vec3 bg=vec3(.0314,.0353,.0431);if(d<0.){gl_FragColor=vec4(bg,1.);return;}float near=-b-sqrt(d),far=-b+sqrt(d);vec3 col=vec3(0.);float alpha=0.;for(int i=0;i<40;i++){float t=mix(near,far,(float(i)+.5)/40.);vec3 p=ro+rd*t;p.xz=turn(uTime*.09+uPointer.x*.6)*p.xz;p.yz=turn(.4+uPointer.y*.4)*p.yz;float r=length(p)/1.6;float f=field(p+vec3(0.,uTime*.10,0.));float strands=pow(.5+.5*sin(f*8.+r*4.-uTime*.45),6.);float dens=strands*smoothstep(1.,.6,r)*.16;vec3 hue=mix(vec3(.08,.23,1.),vec3(.72,.08,.68),smoothstep(-.8,.8,f));hue=mix(hue,vec3(.12,.8,.94),pow(.5+.5*sin(p.y*2.+f),6.)*.65);col+=(1.-alpha)*dens*hue*2.25;alpha+=(1.-alpha)*dens;}float edge=pow(1.-sqrt(max(d,0.))/1.6,4.);col+=edge*vec3(.07,.14,.26);col=col/(1.+col*.3);gl_FragColor=vec4(bg+col,1.);}`;

function ribbonGeometry() {
  const positions=[],uvs=[],indices=[],n=200,m=24;
  for(let i=0;i<=n;i++)for(let j=0;j<=m;j++){
    const u=i/n*Math.PI*2,v=(j/m-.5)*.88,tw=u*1.5;
    const r=1.13+v*Math.cos(tw);
    positions.push(r*Math.cos(u),r*Math.sin(u)*.87,v*Math.sin(tw)+.18*Math.sin(u*3));uvs.push(i/n,j/m);
    if(i<n&&j<m){const a=i*(m+1)+j,b=a+m+1;indices.push(a,b,a+1,b,b+1,a+1);}
  }
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uvs,2));g.setIndex(indices);g.computeVertexNormals();return g;
}

export function createCandidate(host, variant) {
  let renderer;try{renderer=new THREE.WebGLRenderer({antialias:true,powerPreference:'low-power'});}catch{host.textContent='此浏览器暂不支持3D预览';return null;}
  host.append(renderer.domElement);renderer.setClearColor(0x08090b);renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.35;
  const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(36,1,.1,30);camera.position.z=6;
  const group=new THREE.Group();scene.add(group);const garbage=[];let env,pmrem,shader;
  if(variant==='nebula'){
    shader=new THREE.ShaderMaterial({vertexShader:vertex,fragmentShader:nebula,uniforms:{uTime:{value:0},uAspect:{value:1},uPointer:{value:new THREE.Vector2()}}});
    const plane=new THREE.Mesh(new THREE.PlaneGeometry(2,2),shader);plane.frustumCulled=false;scene.add(plane);garbage.push(plane.geometry,shader);
  }else{
    const studio=new THREE.Scene();studio.background=new THREE.Color(0x10121b);
    const colors=variant==='ribbon'?[0x6876ff,0x66ffe0,0xcb65ff,0xf2f5ff]:[0x58bcff,0xff9dde,0xffc873,0xecf5ff];
    [[-3,2,2,4,5],[3,1,1,3,5],[0,-3,2,5,2],[0,4,-2,5,3]].forEach(([x,y,z,w,h],i)=>{
      const panel=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({color:colors[i],side:THREE.DoubleSide}));panel.position.set(x,y,z);panel.lookAt(0,0,0);studio.add(panel);garbage.push(panel.geometry,panel.material);
    });
    pmrem=new THREE.PMREMGenerator(renderer);env=pmrem.fromScene(studio,.05);scene.environment=env.texture;
    let mesh;
    if(variant==='ribbon'){
      const material=new THREE.MeshPhysicalMaterial({color:0xabc4ff,metalness:.88,roughness:.19,side:THREE.DoubleSide,clearcoat:1,clearcoatRoughness:.12,iridescence:1,iridescenceIOR:1.35,iridescenceThicknessRange:[180,620]});
      mesh=new THREE.Mesh(ribbonGeometry(),material);mesh.rotation.set(.65,.35,-.25);
    }else{
      const material=new THREE.MeshPhysicalMaterial({color:0xe4e7ff,metalness:.8,roughness:.14,clearcoat:1,iridescence:1,iridescenceIOR:1.6,iridescenceThicknessRange:[180,780],transmission:.08,thickness:1.7,ior:1.7,dispersion:.6});
      const outline=new THREE.Shape();outline.moveTo(0,1.12);outline.lineTo(-1.05,-.78);outline.lineTo(1.05,-.78);outline.closePath();
      const geometry=new THREE.ExtrudeGeometry(outline,{depth:.62,bevelEnabled:true,bevelThickness:.16,bevelSize:.16,bevelSegments:8,steps:1});geometry.center();
      mesh=new THREE.Mesh(geometry,material);mesh.rotation.set(.2,.25,-.24);
    }
    group.add(mesh);garbage.push(mesh.geometry,mesh.material);
  }
  let paused=true,disposed=false,raf=0,last=0,time=4,mx=0,my=0,px=0,py=0;
  function draw(){
    mx+=(px-mx)*.08;my+=(py-my)*.08;
    const spin=variant==='prism'?time*.06-.3:time*.12;
    group.rotation.set(my*.22,Math.sin(time*.1)*.25+mx*.45+spin,Math.sin(time*.15)*.08);
    if(shader){shader.uniforms.uTime.value=time;shader.uniforms.uPointer.value.set(mx,my);}
    renderer.render(scene,camera);
  }
  function tick(now){if(paused||disposed)return;if(now-last>=33){time+=Math.min((now-last)/1000,.05);last=now;draw();}raf=requestAnimationFrame(tick);}
  function resize(){const {width:w,height:h}=host.getBoundingClientRect();if(!w||!h)return;renderer.setPixelRatio(Math.min(devicePixelRatio,1.25));renderer.setSize(w,h);camera.aspect=w/h;camera.position.z=Math.max(5.6,4.8/camera.aspect);camera.updateProjectionMatrix();if(shader)shader.uniforms.uAspect.value=camera.aspect;draw();}
  const move=e=>{if(paused)return;const r=host.getBoundingClientRect();px=(e.clientX-r.left)/r.width-.5;py=(e.clientY-r.top)/r.height-.5;};
  const leave=()=>{px=py=0;};host.addEventListener('pointermove',move);host.addEventListener('pointerleave',leave);
  const observer=new ResizeObserver(resize);observer.observe(host);resize();host.dataset.ready='true';
  return {setPaused(value){if(paused===value)return;paused=value;cancelAnimationFrame(raf);if(!paused){last=performance.now();raf=requestAnimationFrame(tick);}},dispose(){disposed=true;cancelAnimationFrame(raf);observer.disconnect();host.removeEventListener('pointermove',move);host.removeEventListener('pointerleave',leave);garbage.forEach(x=>x.dispose());env?.dispose();pmrem?.dispose();renderer.dispose();renderer.forceContextLoss();renderer.domElement.remove();}};
}
