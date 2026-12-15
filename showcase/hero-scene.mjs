import * as THREE from 'three';

export function createSculpture(host) {
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false, powerPreference: 'low-power' });
  } catch { return null; }
  renderer.setClearColor(0x08090b);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.5;
  renderer.domElement.setAttribute('aria-hidden', 'true');
  host.append(renderer.domElement);
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(36, 1, .1, 30);
  camera.position.set(0, .15, 5.9);
  const studio = new THREE.Scene();
  studio.background = new THREE.Color(0x262b2d);
  const panels = [];
  for (const [color, x, y, z, width, height] of [
    [0xffffff, -3, 3, 1, 3, 6], [0xffffff, 4, 1, 0, 2, 5],
    [0xa4c5ce, 0, -3, 2, 5, 1], [0xe0d4c6, 1, 4, -3, 4, 2]
  ]) {
    const panel = new THREE.Mesh(new THREE.PlaneGeometry(width, height), new THREE.MeshBasicMaterial({ color, side: THREE.DoubleSide }));
    panel.position.set(x, y, z); panel.lookAt(0, 0, 0); studio.add(panel); panels.push(panel);
  }
  const pmrem = new THREE.PMREMGenerator(renderer);
  const environment = pmrem.fromScene(studio, .03);
  scene.environment = environment.texture;
  const geometry = new THREE.TorusKnotGeometry(.93, .29, 180, 28, 2, 3);
  const material = new THREE.MeshStandardMaterial({ color: 0xd7e3df, metalness: 1, roughness: .15 });
  const knot = new THREE.Mesh(geometry, material);
  scene.add(knot);
  let raf = 0, time = .8, last = 0, paused = true, scroll = 0, mx = 0, my = 0, disposed = false;

  function draw() {
    knot.rotation.set(.25 + Math.sin(time * .2) * .08 + my * .13, time * .18 + mx * .3 + scroll * .7, .3);
    renderer.render(scene, camera);
  }
  function tick(now) {
    if (disposed || paused) return;
    if (now - last >= 32) { time += Math.min((now - last) / 1000, .05); last = now; draw(); }
    raf = requestAnimationFrame(tick);
  }
  function resize() {
    const { width, height } = host.getBoundingClientRect();
    if (!width || !height || disposed) return;
    renderer.setPixelRatio(Math.min(devicePixelRatio || 1, width < 600 ? 1.25 : 1.5));
    renderer.setSize(width, height);
    camera.aspect = width / height;
    camera.position.z = Math.max(width < 360 ? 6.4 : 5.9, 4.8 / camera.aspect);
    camera.updateProjectionMatrix(); draw();
  }
  function move(event) {
    const bounds = host.getBoundingClientRect();
    mx = (event.clientX - bounds.left) / bounds.width - .5;
    my = (event.clientY - bounds.top) / bounds.height - .5;
    if (paused) draw();
  }
  const observer = new ResizeObserver(resize);
  observer.observe(host); host.addEventListener('pointermove', move, { passive: true });
  resize(); host.classList.add('is-live');
  return {
    setPaused(value) {
      paused = value; cancelAnimationFrame(raf);
      if (!paused && !disposed) { last = performance.now(); raf = requestAnimationFrame(tick); }
      else if (!disposed) draw();
    },
    setProgress(value) { scroll = value; if (paused && !disposed) draw(); },
    dispose() {
      disposed = true; cancelAnimationFrame(raf); observer.disconnect(); host.removeEventListener('pointermove', move);
      geometry.dispose(); material.dispose(); panels.forEach(p => { p.geometry.dispose(); p.material.dispose(); });
      environment.dispose(); pmrem.dispose(); renderer.dispose(); renderer.forceContextLoss(); renderer.domElement.remove();
      host.classList.remove('is-live');
    }
  };
}
