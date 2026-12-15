/**
 * ParticleCoverSystem — 可复用的 3D 粒子封面视觉引擎
 * 
 * 依赖: Three.js r128+ (需在此脚本之前加载)
 * 
 * 用法:
 *   const ps = new ParticleCoverSystem(containerElement, { grid: 121 });
 *   ps.loadCover('https://example.com/photo.jpg');
 *   ps.updateAudio(bass, mid, treble);  // 0~1
 *   ps.triggerBurst(0.2);
 *   ps.setTint('#ff6a8e', 0.15);
 */
(function (global) {
  'use strict';

  var SNOISE_GLSL = `
vec3 mod289(vec3 x){return x-floor(x/289.0)*289.0;}
vec4 mod289v(vec4 x){return x-floor(x/289.0)*289.0;}
vec4 perm(vec4 x){return mod289v(((x*34.0)+1.0)*x);}
float snoise(vec3 v){
  const vec2 C=vec2(1.0/6.0,1.0/3.0);const vec4 D=vec4(0,0.5,1,2);
  vec3 i=floor(v+dot(v,C.yyy)),x0=v-i+dot(i,C.xxx);
  vec3 g=step(x0.yzx,x0.xyz),l=1.0-g,i1=min(g,l.zxy),i2=max(g,l.zxy);
  vec3 x1=x0-i1+C.xxx,x2=x0-i2+C.yyy,x3=x0-D.yyy;
  i=mod289(i);
  vec4 p=perm(perm(perm(i.z+vec4(0,i1.z,i2.z,1))+i.y+vec4(0,i1.y,i2.y,1))+i.x+vec4(0,i1.x,i2.x,1));
  float n_=0.142857142857;vec3 ns=n_*D.wyz-D.xzx;
  vec4 j=p-49.0*floor(p*ns.z*ns.z),x_=floor(j*ns.z),y_=floor(j-7.0*x_);
  vec4 x=x_*ns.x+ns.yyyy,y=y_*ns.x+ns.yyyy,h=1.0-abs(x)-abs(y);
  vec4 b0=vec4(x.xy,y.xy),b1=vec4(x.zw,y.zw),s0=floor(b0)*2.0+1.0,s1=floor(b1)*2.0+1.0;
  vec4 sh=-step(h,vec4(0));
  vec4 a0=b0.xzyw+s0.xzyw*sh.xxyy,a1=b1.xzyw+s1.xzyw*sh.zzww;
  vec3 p0=vec3(a0.xy,h.x),p1=vec3(a0.zw,h.y),p2=vec3(a1.xy,h.z),p3=vec3(a1.zw,h.w);
  vec4 norm=inversesqrt(vec4(dot(p0,p0),dot(p1,p1),dot(p2,p2),dot(p3,p3)));
  p0*=norm.x;p1*=norm.y;p2*=norm.z;p3*=norm.w;
  vec4 m=max(0.6-vec4(dot(x0,x0),dot(x1,x1),dot(x2,x2),dot(x3,x3)),0.0);m=m*m;
  return 42.0*dot(m*m,vec4(dot(p0,x0),dot(p1,x1),dot(p2,x2),dot(p3,x3)));
}`;

  var VERT = `precision highp float;
uniform float uTime,uBass,uMid,uTreble,uBeat,uEnergy,uBurstAmt;
uniform float uIntensity,uDepth,uPointScale,uSpeed,uColorBoost,uBgFade;
uniform float uHasCover,uHasDepth,uEdgeEnabled,uMouseActive,uPixel,uColorMixT;
uniform sampler2D uCoverTex,uPrevCoverTex,uEdgeTex;
uniform vec2 uMouseXY;
uniform vec3 uTintColor;uniform float uTintStrength;
attribute vec2 aUv;attribute float aRand;
varying vec3 vColor;varying float vBright,vEdgeBoost,vAlpha,vSourceLum;
${SNOISE_GLSL}
vec2 safeUv(vec2 uv){return clamp(uv,vec2(.0012),vec2(.9988));}
void main(){
  float t=uTime*uSpeed;vec2 sUv=safeUv(aUv);
  vec3 nCol=texture2D(uCoverTex,sUv).rgb,pCol=texture2D(uPrevCoverTex,sUv).rgb;
  vec3 covCol=mix(pCol,nCol,clamp(uColorMixT,0.0,1.0));
  vec4 edg=texture2D(uEdgeTex,sUv);float depV=edg.r,edgV=edg.g,fgM=edg.b;
  vec3 defCol=mix(vec3(.36,.28,.72),mix(vec3(.85,.55,.95),vec3(.45,.78,.95),aUv.x),aUv.y);
  vColor=mix(defCol,covCol,uHasCover);vAlpha=1.0;float K=uIntensity*1.6;vec3 pos=position;
  float midN=snoise(vec3(pos.x*1.4,pos.y*1.4,t*.55))*.6+snoise(vec3(pos.x*2.8+5.,pos.y*2.8-3.,t*.85))*.4;
  float midMask=.55+.45*snoise(vec3(pos.x*.4,pos.y*.4,t*.18));
  pos.z+=midN*uMid*.55*midMask*K;
  pos.z+=snoise(vec3(pos.x*6.5,pos.y*6.5,t*3.5+aRand*4.))*uTreble*.18*K;
  pos.z+=snoise(vec3(pos.x*.35,pos.y*.35,t*.4))*uBass*.42*K;
  pos.z+=(depV-.5)*uDepth*1.4*uHasDepth;
  if(uBurstAmt>.001){vec2 jd=vec2(cos(aRand*6.2831),sin(aRand*6.2831));pos.xy+=jd*uBurstAmt*.15;pos.z+=(aRand-.5)*uBurstAmt*.6;}
  if(uMouseActive>.5){float mdx=pos.x-uMouseXY.x,mdy=pos.y-uMouseXY.y,md=sqrt(mdx*mdx+mdy*mdy);if(md<1.2){float push=pow((1.2-md)/1.2,2.0);pos.z+=push*.65;pos.xy+=vec2(mdx,mdy)/max(.001,md)*push*.15;}}
  float eb=uEdgeEnabled*edgV;vSourceLum=dot(max(vColor,vec3(0)),vec3(.299,.587,.114));float bk=1.-smoothstep(.025,.115,vSourceLum);
  vEdgeBoost=eb*(1.-bk);vColor=pow(max(vColor,vec3(0)),vec3(1./max(.35,uColorBoost)));
  vColor=mix(vColor,vColor+vec3(.2),eb*.5*(1.-bk));float tL=max(max(vColor.r,vColor.g),vColor.b);
  vColor=mix(vColor,uTintColor*max(.24,tL*1.12),clamp(uTintStrength,0.,1.)*(1.-bk));
  vBright=.82+uBass*.1+eb*.3+uEnergy*.05+uBurstAmt*.4;
  if(uHasDepth>.5)vBright*=mix(1.,.55,uBgFade*(1.-fgM));
  vec4 mv=modelViewMatrix*vec4(pos,1);float ds=36./max(.5,-mv.z),ab=1.+eb*.55+uBeat*.3+uBurstAmt*.5;
  gl_PointSize=clamp(ds*ab,1.05,4.95)*uPixel*uPointScale;gl_Position=projectionMatrix*mv;
}`;

  var FRAG = `precision highp float;
uniform sampler2D uDotTex;uniform float uAlpha,uParticleDim;
varying vec3 vColor;varying float vBright,vEdgeBoost,vAlpha,vSourceLum;
void main(){
  vec4 tx=texture2D(uDotTex,gl_PointCoord);if(tx.a<.02)discard;
  vec3 c=vColor*vBright;c=mix(c,c*1.3+vec3(.05),vEdgeBoost*.35);
  float kb=1.-smoothstep(.025,.115,vSourceLum),nb=1.-kb;
  float dd=length(gl_PointCoord-vec2(.5))*2.,rim=smoothstep(.44,.94,dd)*(1.-smoothstep(.94,1.08,dd))*tx.a;
  float oL=dot(c,vec3(.299,.587,.114)),lP=smoothstep(.5,.82,oL)*nb,dP=(1.-smoothstep(.2,.5,oL))*nb;
  c=mix(c,vec3(0),rim*lP*.38);c=mix(c,vec3(1),rim*dP*.2);c=clamp(c,vec3(0),vec3(1.6));
  gl_FragColor=vec4(c,tx.a*uAlpha*uParticleDim*vAlpha);
}`;

  var BLOOM_FRAG = `precision highp float;
uniform sampler2D uDotTex;uniform float uAlpha,uBloomStrength,uParticleDim;
varying vec3 vColor;varying float vBright,vEdgeBoost,vAlpha,vSourceLum;
void main(){
  vec4 tx=texture2D(uDotTex,gl_PointCoord);if(tx.a<.01)discard;
  float sf=tx.a*tx.a;vec3 c=vColor*(.55+vBright*.62);
  c=mix(c,c+vec3(.22,.18,.1),vEdgeBoost*.35);c=clamp(c,vec3(0),vec3(1.8));
  float kb=1.-smoothstep(.025,.115,vSourceLum),bk=1.-kb*.92;
  gl_FragColor=vec4(c,sf*uAlpha*uBloomStrength*uParticleDim*.55*vAlpha*bk);
}`;

  var DEFAULTS = {
    grid: 121, planeSize: 4.8, cameraDistance: 6.6, cameraFov: 45,
    intensity: 0.85, depth: 1, pointScale: 1, speed: 1, colorBoost: 1.1, bgFade: 0.2,
    bloomStrength: 0.62, bloomSize: 2.65, edgeEnabled: true,
    idleMotion: true, mouseInteraction: true, orbitControl: true, autoAnimate: true,
    background: 'transparent'
  };

  function ParticleCoverSystem(container, opts) {
    this.opts = Object.assign({}, DEFAULTS, opts || {});
    this.container = typeof container === 'string' ? document.querySelector(container) : container;
    this._disposed = false; this._animId = null; this._prevTime = performance.now(); this._simTime = 0;
    this._smooth = { bass: 0, mid: 0, treble: 0, energy: 0, beat: 0, prevEnergy: 0 };
    this._externalAudio = null;
    this._colorMix = { t: 1, target: 1, speed: 0 };
    this._alphaTarget = 0;
    this._orbit = { userTheta: 0, userPhi: 0.08, userRadius: this.opts.cameraDistance, cineTheta: 0, cinePhi: 0, cineRadius: 0, theta: 0, phi: 0.08, radius: this.opts.cameraDistance, minPhi: -Math.PI * 0.45, maxPhi: Math.PI * 0.45, minRadius: 2.4, maxRadius: 14, rotating: false, lookAt: new THREE.Vector3(0, 0, 0), last: { x: 0, y: 0 } };
    this._camPunch = 0; this._cinemaT = 0;
    this._beatCam = { punch: 0, thetaKick: 0, phiKick: 0, radiusKick: 0, rollKick: 0, lastTrigger: -10 };
    this._mouseWorld = new THREE.Vector2(-999, -999); this._mouseActive = false; this._isDragging = false;
    this._init();
  }

  var P = ParticleCoverSystem.prototype;

  P._init = function () {
    var o = this.opts, DPR = Math.min(window.devicePixelRatio || 1, 1.5);
    var w = this.container.clientWidth || window.innerWidth, h = this.container.clientHeight || window.innerHeight;
    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(o.cameraFov, w / h, 0.1, 100);
    this.renderer = new THREE.WebGLRenderer({ antialias: false, alpha: true, powerPreference: 'high-performance' });
    this.renderer.setClearColor(0x000000, o.background === 'transparent' ? 0 : 1);
    this.renderer.setPixelRatio(DPR); this.renderer.setSize(w, h);
    this.container.appendChild(this.renderer.domElement);
    this._dotTex = this._makeDot(); this._coverTex = this._makeTex(); this._prevCoverTex = this._makeTex(); this._edgeTex = this._makeTex();
    this.U = {
      uTime: { value: 0 }, uBass: { value: 0 }, uMid: { value: 0 }, uTreble: { value: 0 }, uBeat: { value: 0 }, uEnergy: { value: 0 }, uBurstAmt: { value: 0 },
      uIntensity: { value: o.intensity }, uDepth: { value: o.depth }, uPointScale: { value: o.pointScale }, uSpeed: { value: o.speed }, uColorBoost: { value: o.colorBoost }, uBgFade: { value: o.bgFade },
      uBloomStrength: { value: o.bloomStrength }, uBloomSize: { value: o.bloomSize },
      uHasCover: { value: 0 }, uHasDepth: { value: 0 }, uEdgeEnabled: { value: o.edgeEnabled ? 1 : 0 },
      uMouseXY: { value: new THREE.Vector2(-999, -999) }, uMouseActive: { value: 0 },
      uPixel: { value: DPR }, uAlpha: { value: 0 }, uParticleDim: { value: 1 }, uColorMixT: { value: 1 },
      uCoverTex: { value: this._coverTex }, uPrevCoverTex: { value: this._prevCoverTex }, uEdgeTex: { value: this._edgeTex }, uDotTex: { value: this._dotTex },
      uTintColor: { value: new THREE.Color('#9db8cf') }, uTintStrength: { value: 0 }
    };
    this._geo = this._buildGeo();
    this._mainMat = new THREE.ShaderMaterial({ uniforms: this.U, vertexShader: VERT, fragmentShader: FRAG, transparent: true, depthWrite: false, blending: THREE.NormalBlending });
    var bVS = VERT.replace('uniform float uHasCover,uHasDepth,uEdgeEnabled,uMouseActive,uPixel,uColorMixT;', 'uniform float uHasCover,uHasDepth,uEdgeEnabled,uMouseActive,uPixel,uColorMixT,uBloomSize;').replace('gl_PointSize=clamp(ds*ab,1.05,4.95)*uPixel*uPointScale;', 'gl_PointSize=clamp(ds*ab,1.05,4.95)*uPixel*uPointScale*uBloomSize;');
    this._bloomMat = new THREE.ShaderMaterial({ uniforms: this.U, vertexShader: bVS, fragmentShader: BLOOM_FRAG, transparent: true, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending });
    this._bloomPts = new THREE.Points(this._geo, this._bloomMat); this._bloomPts.frustumCulled = false; this._bloomPts.renderOrder = 0; this.scene.add(this._bloomPts);
    this._mainPts = new THREE.Points(this._geo, this._mainMat); this._mainPts.frustumCulled = false; this._mainPts.renderOrder = 1; this.scene.add(this._mainPts);
    this._bindEvents();
    if (o.autoAnimate) this.start();
  };

  P._buildGeo = function () {
    var G = this.opts.grid, N = G * G, S = this.opts.planeSize, ts = 1 / G;
    var g = new THREE.BufferGeometry(), p = new Float32Array(N * 3), u = new Float32Array(N * 2), r = new Float32Array(N);
    for (var i = 0; i < N; i++) { var gx = i % G, gy = Math.floor(i / G); p[i * 3] = (gx / (G - 1) - 0.5) * S; p[i * 3 + 1] = (gy / (G - 1) - 0.5) * S; p[i * 3 + 2] = 0; u[i * 2] = (gx + 0.5) * ts; u[i * 2 + 1] = (gy + 0.5) * ts; r[i] = Math.random(); }
    g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('aUv', new THREE.BufferAttribute(u, 2)); g.setAttribute('aRand', new THREE.BufferAttribute(r, 1)); return g;
  };

  P._makeDot = function () {
    var s = 64, c = document.createElement('canvas'); c.width = c.height = s;
    var x = c.getContext('2d'), g = x.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2);
    g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.3, 'rgba(255,255,255,.8)'); g.addColorStop(0.6, 'rgba(255,255,255,.3)'); g.addColorStop(1, 'rgba(255,255,255,0)');
    x.fillStyle = g; x.fillRect(0, 0, s, s); var t = new THREE.CanvasTexture(c); t.needsUpdate = true; return t;
  };

  P._makeTex = function () { var t = new THREE.Texture(); t.minFilter = THREE.LinearFilter; t.magFilter = THREE.LinearFilter; t.generateMipmaps = false; return t; };

  P._buildEdgeDepth = function (src) {
    var W = 256, H = 256, N = W * H, cv = document.createElement('canvas'); cv.width = W; cv.height = H;
    var ctx = cv.getContext('2d'); ctx.drawImage(src, 0, 0, W, H); var d = ctx.getImageData(0, 0, W, H).data;
    var lum = new Float32Array(N), blur = new Float32Array(N), tmp = new Float32Array(N);
    for (var i = 0; i < N; i++) { var di = i * 4; lum[i] = (d[di] * .299 + d[di + 1] * .587 + d[di + 2] * .114) / 255; }
    function bH(s, o, r) { for (var y = 0; y < H; y++) { var sm = 0; for (var x = -r; x <= r; x++) sm += s[y * W + Math.max(0, Math.min(W - 1, x))]; for (var x = 0; x < W; x++) { o[y * W + x] = sm / (2 * r + 1); sm += s[y * W + Math.min(W - 1, x + r + 1)] - s[y * W + Math.max(0, x - r)]; } } }
    function bV(s, o, r) { for (var x = 0; x < W; x++) { var sm = 0; for (var y = -r; y <= r; y++) sm += s[Math.max(0, Math.min(H - 1, y)) * W + x]; for (var y = 0; y < H; y++) { o[y * W + x] = sm / (2 * r + 1); sm += s[Math.min(H - 1, y + r + 1) * W + x] - s[Math.max(0, y - r) * W + x]; } } }
    bH(lum, tmp, 4); bV(tmp, blur, 4);
    var edge = new Float32Array(N);
    for (var y = 1; y < H - 1; y++) for (var x = 1; x < W - 1; x++) { var gx = -blur[(y - 1) * W + (x - 1)] - 2 * blur[y * W + (x - 1)] - blur[(y + 1) * W + (x - 1)] + blur[(y - 1) * W + (x + 1)] + 2 * blur[y * W + (x + 1)] + blur[(y + 1) * W + (x + 1)]; var gy = -blur[(y - 1) * W + (x - 1)] - 2 * blur[(y - 1) * W + x] - blur[(y - 1) * W + (x + 1)] + blur[(y + 1) * W + (x - 1)] + 2 * blur[(y + 1) * W + x] + blur[(y + 1) * W + (x + 1)]; edge[y * W + x] = Math.min(1, Math.sqrt(gx * gx + gy * gy) * 1.4); }
    var depth = new Float32Array(N), fg = new Float32Array(N);
    for (var y = 0; y < H; y++) for (var x = 0; x < W; x++) { var ii = y * W + x, cx = (x / (W - 1) - .5) * 2, cy = (y / (H - 1) - .5) * 2; depth[ii] = Math.min(1, blur[ii] * .45 + (1 - Math.min(1, Math.sqrt(cx * cx + cy * cy) * .75)) * .55); }
    for (var i = 0; i < N; i++) fg[i] = Math.min(1, depth[i] * .6 + edge[i] * .5);
    var out = document.createElement('canvas'); out.width = W; out.height = H;
    var oc = out.getContext('2d'), id = oc.createImageData(W, H);
    for (var i = 0; i < N; i++) { var di = i * 4; id.data[di] = Math.round(depth[i] * 255); id.data[di + 1] = Math.round(edge[i] * 255); id.data[di + 2] = Math.round(fg[i] * 255); id.data[di + 3] = Math.round(lum[i] * 255); }
    oc.putImageData(id, 0, 0); return out;
  };

  // ═══ PUBLIC API ═══

  P.loadCover = function (url) {
    if (!url) return; var self = this;
    var request = this._coverRequest = (this._coverRequest || 0) + 1;
    var img = new Image(); img.crossOrigin = 'anonymous';
    img.onload = function () {
      if (self._disposed || self._coverRequest !== request) return;
      var sz = 256, cv = document.createElement('canvas'); cv.width = cv.height = sz;
      var cx = cv.getContext('2d'), iw = img.naturalWidth, ih = img.naturalHeight, s = Math.min(iw, ih);
      cx.drawImage(img, (iw - s) / 2, (ih - s) / 2, s, s, 0, 0, sz, sz);
      if (self.U.uHasCover.value > 0.5 && self._coverTex.image) { var pc = document.createElement('canvas'); pc.width = pc.height = 128; try { pc.getContext('2d').drawImage(self._coverTex.image, 0, 0, 128, 128); self._prevCoverTex.image = pc; self._prevCoverTex.needsUpdate = true; } catch (e) { } }
      self._coverTex.image = cv; self._coverTex.needsUpdate = true; self.U.uHasCover.value = 1;
      var edgeCv = self._buildEdgeDepth(cv); self._edgeTex.image = edgeCv; self._edgeTex.needsUpdate = true; self.U.uHasDepth.value = 1;
      self._colorMix = { t: 0, target: 1, speed: 1 / 1.4 }; self.U.uBurstAmt.value = 0.15; self._camPunch = 0.12; self._alphaTarget = 1;
      window.dispatchEvent(new Event('particlecoverload'));
    };
    img.onerror = function () { if (!self._disposed && self._coverRequest === request) window.dispatchEvent(new Event('particlecovererror')); };
    img.src = url;
  };

  P.loadCoverFromElement = function (el) {
    var sz = 256, cv = document.createElement('canvas'); cv.width = cv.height = sz;
    cv.getContext('2d').drawImage(el, 0, 0, sz, sz);
    if (this.U.uHasCover.value > 0.5 && this._coverTex.image) { var pc = document.createElement('canvas'); pc.width = pc.height = 128; try { pc.getContext('2d').drawImage(this._coverTex.image, 0, 0, 128, 128); this._prevCoverTex.image = pc; this._prevCoverTex.needsUpdate = true; } catch (e) { } }
    this._coverTex.image = cv; this._coverTex.needsUpdate = true; this.U.uHasCover.value = 1;
    var edgeCv = this._buildEdgeDepth(cv); this._edgeTex.image = edgeCv; this._edgeTex.needsUpdate = true; this.U.uHasDepth.value = 1;
    this._colorMix = { t: 0, target: 1, speed: 1 / 1.4 }; this.U.uBurstAmt.value = 0.15; this._camPunch = 0.12; this._alphaTarget = 1;
  };

  P.updateAudio = function (bass, mid, treble) { this._externalAudio = { bass: bass || 0, mid: mid || 0, treble: treble || 0 }; };

  P.triggerBurst = function (amt) { amt = amt || 0.2; this.U.uBurstAmt.value = Math.max(this.U.uBurstAmt.value, amt); this._camPunch = Math.max(this._camPunch, amt * 0.8); };

  P.setTint = function (color, strength) { this.U.uTintColor.value.set(color); this.U.uTintStrength.value = strength != null ? strength : 0.15; };

  P.setOption = function (key, val) {
    if (key in this.opts) this.opts[key] = val;
    var m = { intensity: 'uIntensity', depth: 'uDepth', pointScale: 'uPointScale', speed: 'uSpeed', colorBoost: 'uColorBoost', bgFade: 'uBgFade', bloomStrength: 'uBloomStrength', bloomSize: 'uBloomSize' };
    if (m[key] && this.U[m[key]]) this.U[m[key]].value = val;
    if (key === 'edgeEnabled') this.U.uEdgeEnabled.value = val ? 1 : 0;
  };

  P.setCameraDistance = function (d) { this._orbit.userRadius = Math.max(this._orbit.minRadius, Math.min(this._orbit.maxRadius, d)); };
  P.setCameraAngle = function (t, p) { if (t != null) this._orbit.userTheta = t; if (p != null) this._orbit.userPhi = Math.max(this._orbit.minPhi, Math.min(this._orbit.maxPhi, p)); };

  P.start = function () { if (this._animId) return; var self = this; (function loop() { if (self._disposed) return; self._animId = requestAnimationFrame(loop); self._tick(); })(); };
  P.stop = function () { if (this._animId) { cancelAnimationFrame(this._animId); this._animId = null; } };

  P.dispose = function () {
    this._disposed = true; this.stop(); this._unbindEvents();
    this.scene.remove(this._mainPts); this.scene.remove(this._bloomPts);
    this._geo.dispose(); this._mainMat.dispose(); this._bloomMat.dispose();
    this._dotTex.dispose(); this._coverTex.dispose(); this._prevCoverTex.dispose(); this._edgeTex.dispose();
    this.renderer.dispose();
    if (this.renderer.domElement.parentNode) this.renderer.domElement.parentNode.removeChild(this.renderer.domElement);
  };

  // ═══ INTERNAL ═══

  P._tick = function () {
    var now = performance.now(), dt = Math.min((now - this._prevTime) / 1000, 0.05); this._prevTime = now;
    this.U.uTime.value += dt; this._simTime += dt;
    var cm = this._colorMix; if (cm.t < cm.target) { cm.t = Math.min(cm.target, cm.t + dt * cm.speed); this.U.uColorMixT.value = cm.t; }
    this.U.uAlpha.value += (this._alphaTarget - this.U.uAlpha.value) * (this._alphaTarget > this.U.uAlpha.value ? 0.08 : 0.15);
    this._processAudio(dt); this.U.uBurstAmt.value *= 0.90;
    this.U.uMouseXY.value.copy(this._mouseWorld); this.U.uMouseActive.value = this._mouseActive ? 1 : 0;
    this._updateCinema(dt); this._updateCamera();
    this._mainPts.rotation.y += (0 - this._mainPts.rotation.y) * 0.055; this._mainPts.rotation.x += (0 - this._mainPts.rotation.x) * 0.055;
    this._bloomPts.rotation.copy(this._mainPts.rotation);
    this.renderer.render(this.scene, this.camera);
  };

  P._processAudio = function (dt) {
    var s = this._smooth, bass, mid, treble, energy;
    if (this._externalAudio) { bass = this._externalAudio.bass; mid = this._externalAudio.mid; treble = this._externalAudio.treble; energy = (bass + mid + treble) / 3; }
    else if (this.opts.idleMotion) { bass = .15 + .1 * Math.sin(this._simTime * 1.2); mid = .12 + .08 * Math.sin(this._simTime * 2 + 1); treble = .08 + .06 * Math.sin(this._simTime * 3.5 + 2); energy = .12 + .08 * Math.sin(this._simTime * 1.5); }
    else { bass = mid = treble = energy = 0; }
    var bassOnset = Math.max(0, bass - s.bass), energyOnset = Math.max(0, energy - s.prevEnergy);
    s.prevEnergy = s.prevEnergy * .88 + energy * .12;
    if (bassOnset > .12 && energyOnset > .06 && (this.U.uTime.value - this._beatCam.lastTrigger) > .5) {
      this._beatCam.lastTrigger = this.U.uTime.value; var str = bassOnset * .7 + energyOnset * .3;
      this._beatCam.punch = Math.min(1, str * 2); this._beatCam.thetaKick = (Math.random() - .5) * str * .08;
      this._beatCam.phiKick = (Math.random() - .5) * str * .06; this._beatCam.radiusKick = str * .15;
      this._beatCam.rollKick = (Math.random() - .5) * str * .04; s.beat = Math.min(1, s.beat + str * 1.2);
    }
    function env(c, t, u, d) { return c + (t - c) * (t > c ? u : d); }
    s.bass = env(s.bass, Math.min(.82, bass), .28, .075); s.mid = env(s.mid, Math.min(.68, mid), .18, .06);
    s.treble = env(s.treble, Math.min(.56, treble), .18, .055); s.energy = env(s.energy, Math.min(.72, energy), .16, .055); s.beat *= .82;
    this.U.uBass.value = s.bass * this.U.uIntensity.value; this.U.uMid.value = s.mid * this.U.uIntensity.value;
    this.U.uTreble.value = s.treble * this.U.uIntensity.value; this.U.uBeat.value = s.beat; this.U.uEnergy.value = Math.max(s.energy, s.beat * .3);
  };

  P._updateCamera = function () {
    var o = this._orbit, bc = this._beatCam;
    var tT = o.userTheta + o.cineTheta, tP = Math.max(o.minPhi, Math.min(o.maxPhi, o.userPhi + o.cinePhi)), tR = Math.max(o.minRadius, Math.min(o.maxRadius, o.userRadius + o.cineRadius));
    o.theta += (tT - o.theta) * .10; o.phi += (tP - o.phi) * .10; o.radius += (tR - o.radius) * .07;
    var cy = Math.cos(o.phi), sy = Math.sin(o.phi), ct = Math.cos(o.theta), st = Math.sin(o.theta);
    this.camera.position.set(o.lookAt.x + o.radius * cy * st, o.lookAt.y + o.radius * sy, o.lookAt.z + o.radius * cy * ct);
    this.camera.lookAt(o.lookAt); this.camera.rotation.z += bc.rollKick * .5;
    var cp = Math.max(this._camPunch * .55, bc.punch * .54 + bc.radiusKick * .16) * .5;
    var tf = this.opts.cameraFov - cp * 2.35, fe = tf < this.camera.fov ? .24 : .12;
    this.camera.fov += (tf - this.camera.fov) * fe; this.camera.updateProjectionMatrix(); this._camPunch *= .86;
  };

  P._updateCinema = function (dt) {
    this._cinemaT += dt; var d = this._orbit.rotating ? .25 : 1, bc = this._beatCam;
    this._orbit.cineTheta = Math.sin(this._cinemaT * .08) * .012 * d + bc.thetaKick * .5;
    this._orbit.cinePhi = Math.sin(this._cinemaT * .06 + 1) * .010 * d + bc.phiKick * .5;
    this._orbit.cineRadius = Math.sin(this._cinemaT * .04 + 2) * .080 * d - bc.radiusKick * .5;
    bc.punch *= Math.pow(.08, dt); bc.thetaKick *= Math.pow(.05, dt); bc.phiKick *= Math.pow(.05, dt); bc.radiusKick *= Math.pow(.05, dt); bc.rollKick *= Math.pow(.05, dt);
  };

  P._bindEvents = function () {
    var self = this, el = this.renderer.domElement; this._handlers = {};
    this._handlers.mm = function (e) { if (!self.opts.mouseInteraction) return; self._mouseActive = true; var rect = el.getBoundingClientRect(); var ndc = new THREE.Vector2(((e.clientX - rect.left) / rect.width) * 2 - 1, -((e.clientY - rect.top) / rect.height) * 2 + 1); var ray = new THREE.Raycaster(); ray.setFromCamera(ndc, self.camera); var plane = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0), hit = new THREE.Vector3(); if (ray.ray.intersectPlane(plane, hit)) self._mouseWorld.set(hit.x, hit.y); };
    el.addEventListener('pointermove', this._handlers.mm);
    this._handlers.ml = function () { self._mouseActive = false; self._mouseWorld.set(-999, -999); };
    el.addEventListener('pointerleave', this._handlers.ml);
    if (this.opts.orbitControl) {
      this._handlers.md = function (e) { if (!e.isPrimary || e.button !== 0) return; el.setPointerCapture(e.pointerId); self._isDragging = true; self._orbit.last.x = e.clientX; self._orbit.last.y = e.clientY; self._orbit.rotating = true; };
      el.addEventListener('pointerdown', this._handlers.md);
      this._handlers.mu = function () { self._isDragging = false; self._orbit.rotating = false; };
      window.addEventListener('pointerup', this._handlers.mu);
      window.addEventListener('pointercancel', this._handlers.mu);
      this._handlers.drag = function (e) { if (!self._isDragging) return; self._orbit.userTheta += (e.clientX - self._orbit.last.x) * .005; self._orbit.userPhi -= (e.clientY - self._orbit.last.y) * .005; self._orbit.userPhi = Math.max(self._orbit.minPhi, Math.min(self._orbit.maxPhi, self._orbit.userPhi)); self._orbit.last.x = e.clientX; self._orbit.last.y = e.clientY; };
      window.addEventListener('pointermove', this._handlers.drag);
      this._handlers.wh = function (e) { self._orbit.userRadius += e.deltaY * .005; self._orbit.userRadius = Math.max(self._orbit.minRadius, Math.min(self._orbit.maxRadius, self._orbit.userRadius)); };
      el.addEventListener('wheel', this._handlers.wh, { passive: true });
    }
    this._handlers.rs = function () { var w = self.container.clientWidth || innerWidth, h = self.container.clientHeight || innerHeight; self.camera.aspect = w / h; self.camera.updateProjectionMatrix(); self.renderer.setSize(w, h); };
    window.addEventListener('resize', this._handlers.rs);
  };

  P._unbindEvents = function () {
    var el = this.renderer.domElement, h = this._handlers; if (!h) return;
    if (h.mm) el.removeEventListener('pointermove', h.mm); if (h.ml) el.removeEventListener('pointerleave', h.ml);
    if (h.md) el.removeEventListener('pointerdown', h.md); if (h.mu) { window.removeEventListener('pointerup', h.mu); window.removeEventListener('pointercancel', h.mu); }
    if (h.drag) window.removeEventListener('pointermove', h.drag); if (h.wh) el.removeEventListener('wheel', h.wh);
    if (h.rs) window.removeEventListener('resize', h.rs);
  };

  global.ParticleCoverSystem = ParticleCoverSystem;
})(typeof window !== 'undefined' ? window : this);
