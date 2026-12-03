/* =========================================================
   3D background scene (Three.js)
   - Glowing noise-displaced "AI core" blob with Android-green → purple shader
   - Orbiting wireframe rings
   - Floating tech shapes
   - 3000-particle galaxy
   - Mouse parallax + scroll-driven camera
   ========================================================= */
import * as THREE from "three";

const canvas = document.getElementById("webgl");
const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
const isMobile = matchMedia("(max-width: 900px)").matches;

function webglAvailable() {
  try {
    const c = document.createElement("canvas");
    return !!(window.WebGLRenderingContext && (c.getContext("webgl2") || c.getContext("webgl")));
  } catch (e) { return false; }
}

if (!webglAvailable()) {
  window.dispatchEvent(new Event("scene-ready"));
} else {
  init();
}

function init() {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(devicePixelRatio, isMobile ? 1.5 : 2));
  renderer.setSize(innerWidth, innerHeight);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(45, innerWidth / innerHeight, 0.1, 200);
  camera.position.set(0, 0, 9);

  const GREEN = new THREE.Color("#3ddc84");
  const PURPLE = new THREE.Color("#7f52ff");
  const CYAN = new THREE.Color("#22d3ee");

  /* ---------- Main group, offset to the right on desktop ---------- */
  const hero = new THREE.Group();
  scene.add(hero);
  const baseX = isMobile ? 0 : 2.6;
  const baseY = isMobile ? 2.6 : 0;
  const baseScale = isMobile ? 0.55 : 1;
  hero.position.set(baseX, baseY, 0);

  /* ---------- AI core: noise-displaced blob with custom shader ---------- */
  const noiseGLSL = /* glsl */ `
    vec3 mod289(vec3 x){return x-floor(x*(1.0/289.0))*289.0;}
    vec4 mod289(vec4 x){return x-floor(x*(1.0/289.0))*289.0;}
    vec4 permute(vec4 x){return mod289(((x*34.0)+1.0)*x);}
    vec4 taylorInvSqrt(vec4 r){return 1.79284291400159-0.85373472095314*r;}
    float snoise(vec3 v){
      const vec2 C=vec2(1.0/6.0,1.0/3.0); const vec4 D=vec4(0.0,0.5,1.0,2.0);
      vec3 i=floor(v+dot(v,C.yyy)); vec3 x0=v-i+dot(i,C.xxx);
      vec3 g=step(x0.yzx,x0.xyz); vec3 l=1.0-g; vec3 i1=min(g.xyz,l.zxy); vec3 i2=max(g.xyz,l.zxy);
      vec3 x1=x0-i1+C.xxx; vec3 x2=x0-i2+C.yyy; vec3 x3=x0-D.yyy;
      i=mod289(i);
      vec4 p=permute(permute(permute(i.z+vec4(0.0,i1.z,i2.z,1.0))+i.y+vec4(0.0,i1.y,i2.y,1.0))+i.x+vec4(0.0,i1.x,i2.x,1.0));
      float n_=0.142857142857; vec3 ns=n_*D.wyz-D.xzx;
      vec4 j=p-49.0*floor(p*ns.z*ns.z); vec4 x_=floor(j*ns.z); vec4 y_=floor(j-7.0*x_);
      vec4 x=x_*ns.x+ns.yyyy; vec4 y=y_*ns.x+ns.yyyy; vec4 h=1.0-abs(x)-abs(y);
      vec4 b0=vec4(x.xy,y.xy); vec4 b1=vec4(x.zw,y.zw);
      vec4 s0=floor(b0)*2.0+1.0; vec4 s1=floor(b1)*2.0+1.0; vec4 sh=-step(h,vec4(0.0));
      vec4 a0=b0.xzyw+s0.xzyw*sh.xxyy; vec4 a1=b1.xzyw+s1.xzyw*sh.zzww;
      vec3 p0=vec3(a0.xy,h.x); vec3 p1=vec3(a0.zw,h.y); vec3 p2=vec3(a1.xy,h.z); vec3 p3=vec3(a1.zw,h.w);
      vec4 norm=taylorInvSqrt(vec4(dot(p0,p0),dot(p1,p1),dot(p2,p2),dot(p3,p3)));
      p0*=norm.x; p1*=norm.y; p2*=norm.z; p3*=norm.w;
      vec4 m=max(0.6-vec4(dot(x0,x0),dot(x1,x1),dot(x2,x2),dot(x3,x3)),0.0); m=m*m;
      return 42.0*dot(m*m,vec4(dot(p0,x0),dot(p1,x1),dot(p2,x2),dot(p3,x3)));
    }`;

  const coreUniforms = {
    uTime: { value: 0 },
    uHover: { value: 0 },
    uColorA: { value: GREEN.clone() },
    uColorB: { value: PURPLE.clone() },
    uColorC: { value: CYAN.clone() },
  };
  const coreMat = new THREE.ShaderMaterial({
    uniforms: coreUniforms,
    vertexShader: /* glsl */ `
      uniform float uTime; uniform float uHover;
      varying float vNoise; varying vec3 vNormal; varying vec3 vView;
      ${noiseGLSL}
      void main(){
        float n = snoise(normal * 1.4 + uTime * 0.35);
        n += 0.5 * snoise(normal * 3.0 - uTime * 0.25);
        vNoise = n;
        vec3 pos = position + normal * n * (0.28 + uHover * 0.25);
        vec4 mv = modelViewMatrix * vec4(pos, 1.0);
        vNormal = normalize(normalMatrix * normal);
        vView = normalize(-mv.xyz);
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: /* glsl */ `
      uniform vec3 uColorA; uniform vec3 uColorB; uniform vec3 uColorC; uniform float uTime;
      varying float vNoise; varying vec3 vNormal; varying vec3 vView;
      void main(){
        float fres = pow(1.0 - max(dot(vNormal, vView), 0.0), 2.2);
        vec3 col = mix(uColorA, uColorB, smoothstep(-0.6, 0.8, vNoise));
        col = mix(col, uColorC, smoothstep(0.55, 1.0, vNoise) * 0.6);
        col += fres * 0.9 * mix(uColorA, uColorB, 0.5 + 0.5 * sin(uTime));
        gl_FragColor = vec4(col * (0.55 + fres), 0.92);
      }`,
    transparent: true,
  });
  const core = new THREE.Mesh(new THREE.IcosahedronGeometry(1.35, isMobile ? 48 : 96), coreMat);
  hero.add(core);

  // Wireframe shell
  const shell = new THREE.Mesh(
    new THREE.IcosahedronGeometry(1.95, 1),
    new THREE.MeshBasicMaterial({ color: GREEN, wireframe: true, transparent: true, opacity: 0.18 })
  );
  hero.add(shell);

  /* ---------- Orbit rings ---------- */
  const rings = [];
  [[2.5, GREEN, 0.5], [2.95, PURPLE, -0.35], [3.4, CYAN, 0.2]].forEach(([r, color, speed], i) => {
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(r, 0.012, 16, 200),
      new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.55 })
    );
    ring.rotation.x = Math.PI / 2 + (i - 1) * 0.45;
    ring.rotation.y = i * 0.6;
    ring.userData.speed = speed;
    // a glowing satellite on each ring
    const sat = new THREE.Mesh(new THREE.SphereGeometry(0.07, 16, 16), new THREE.MeshBasicMaterial({ color }));
    sat.position.x = r;
    ring.add(sat);
    hero.add(ring);
    rings.push(ring);
  });

  /* ---------- Floating tech shapes ---------- */
  scene.add(new THREE.AmbientLight(0xffffff, 0.5));
  const key = new THREE.PointLight(GREEN, 40, 30); key.position.set(4, 3, 5); scene.add(key);
  const fill = new THREE.PointLight(PURPLE, 40, 30); fill.position.set(-5, -2, 4); scene.add(fill);

  const shapeGeos = [
    new THREE.OctahedronGeometry(0.32),
    new THREE.TorusKnotGeometry(0.22, 0.07, 100, 12),
    new THREE.BoxGeometry(0.4, 0.4, 0.4),
    new THREE.TetrahedronGeometry(0.34),
    new THREE.TorusGeometry(0.24, 0.09, 16, 40),
    new THREE.DodecahedronGeometry(0.3),
  ];
  const shapes = [];
  const shapeCount = isMobile ? 10 : 18;
  for (let i = 0; i < shapeCount; i++) {
    const mat = new THREE.MeshStandardMaterial({
      color: [GREEN, PURPLE, CYAN][i % 3], metalness: 0.6, roughness: 0.25,
      emissive: [GREEN, PURPLE, CYAN][i % 3], emissiveIntensity: 0.15,
    });
    const m = new THREE.Mesh(shapeGeos[i % shapeGeos.length], mat);
    const radius = 4 + Math.random() * 5;
    const angle = Math.random() * Math.PI * 2;
    m.position.set(Math.cos(angle) * radius, (Math.random() - 0.5) * 9, -2 - Math.random() * 6);
    m.userData = { rx: Math.random() * 0.01 + 0.003, ry: Math.random() * 0.01 + 0.003, float: Math.random() * Math.PI * 2, baseY: m.position.y };
    scene.add(m);
    shapes.push(m);
  }

  /* ---------- Particle galaxy ---------- */
  const count = isMobile ? 1400 : 3000;
  const positions = new Float32Array(count * 3);
  const colors = new Float32Array(count * 3);
  const tmp = new THREE.Color();
  for (let i = 0; i < count; i++) {
    const r = 6 + Math.pow(Math.random(), 0.7) * 26;
    const branch = (i % 3) / 3 * Math.PI * 2;
    const spin = r * 0.22;
    const rand = () => Math.pow(Math.random(), 3) * (Math.random() < 0.5 ? 1 : -1) * 2.2;
    positions[i * 3] = Math.cos(branch + spin) * r + rand();
    positions[i * 3 + 1] = rand() * 1.4;
    positions[i * 3 + 2] = Math.sin(branch + spin) * r + rand() - 14;
    tmp.copy(GREEN).lerp(PURPLE, r / 32).lerp(CYAN, Math.random() * 0.25);
    colors.set([tmp.r, tmp.g, tmp.b], i * 3);
  }
  const starsGeo = new THREE.BufferGeometry();
  starsGeo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  starsGeo.setAttribute("color", new THREE.BufferAttribute(colors, 3));
  const starsMat = new THREE.PointsMaterial({
    size: isMobile ? 0.07 : 0.06, vertexColors: true, transparent: true, opacity: 0.9,
    depthWrite: false, blending: THREE.AdditiveBlending, sizeAttenuation: true,
  });
  const stars = new THREE.Points(starsGeo, starsMat);
  stars.rotation.x = 0.35;
  scene.add(stars);

  /* ---------- Theme awareness ---------- */
  const applyTheme = theme => {
    const light = theme === "light";
    starsMat.blending = light ? THREE.NormalBlending : THREE.AdditiveBlending;
    starsMat.opacity = light ? 0.55 : 0.9;
    starsMat.needsUpdate = true;
    shell.material.opacity = light ? 0.3 : 0.18;
  };
  applyTheme(document.documentElement.dataset.theme);
  addEventListener("themechange", e => applyTheme(e.detail));

  /* ---------- Interaction ---------- */
  const mouse = { x: 0, y: 0, tx: 0, ty: 0 };
  addEventListener("pointermove", e => {
    mouse.tx = (e.clientX / innerWidth) * 2 - 1;
    mouse.ty = -((e.clientY / innerHeight) * 2 - 1);
  }, { passive: true });

  let scrollP = 0;
  addEventListener("scroll", () => {
    const max = document.documentElement.scrollHeight - innerHeight;
    scrollP = max > 0 ? scrollY / max : 0;
  }, { passive: true });

  // Hovering over the core makes it pulse
  const raycaster = new THREE.Raycaster();
  const ndc = new THREE.Vector2();
  let hoverTarget = 0;

  addEventListener("resize", () => {
    camera.aspect = innerWidth / innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(innerWidth, innerHeight);
  });

  /* ---------- Loop ---------- */
  const clock = new THREE.Clock();
  let visible = true;
  document.addEventListener("visibilitychange", () => { visible = !document.hidden; });
  let firstFrame = true;

  function tick() {
    requestAnimationFrame(tick);
    if (!visible) return;
    const t = reduceMotion ? 0 : clock.getElapsedTime();

    mouse.x += (mouse.tx - mouse.x) * 0.05;
    mouse.y += (mouse.ty - mouse.y) * 0.05;

    // Hover detection on the core
    ndc.set(mouse.tx, mouse.ty);
    raycaster.setFromCamera(ndc, camera);
    hoverTarget = raycaster.intersectObject(core).length ? 1 : 0;
    coreUniforms.uHover.value += (hoverTarget - coreUniforms.uHover.value) * 0.06;
    coreUniforms.uTime.value = t;

    // Core and shell
    core.rotation.y = t * 0.15 + mouse.x * 0.4;
    core.rotation.x = mouse.y * 0.3;
    shell.rotation.y = -t * 0.1;
    shell.rotation.z = t * 0.05;
    rings.forEach(r => { r.rotation.z = t * r.userData.speed; });

    // Floating shapes
    shapes.forEach(s => {
      s.rotation.x += reduceMotion ? 0 : s.userData.rx;
      s.rotation.y += reduceMotion ? 0 : s.userData.ry;
      s.position.y = s.userData.baseY + Math.sin(t * 0.6 + s.userData.float) * 0.35;
    });

    // Galaxy
    stars.rotation.y = t * 0.02 + scrollP * 1.5;

    // Scroll: the hero object drifts, shrinks and spins as you scroll down
    const sp = Math.min(scrollP * 4, 1); // 0 → 1 over the first quarter of the page
    hero.position.x = baseX * (1 - sp) + (isMobile ? 1.8 : 5.2) * sp;
    hero.position.y = baseY * (1 - sp) + (isMobile ? 3.5 : 0.5) * sp;
    hero.position.z = -5 * sp;
    hero.rotation.z = sp * 0.6;
    hero.scale.setScalar(baseScale * (1 - sp * 0.35));

    // Camera parallax + scroll dolly
    camera.position.x += (mouse.x * 0.8 - camera.position.x) * 0.05;
    camera.position.y += (mouse.y * 0.6 - scrollP * 2 - camera.position.y) * 0.05;
    camera.position.z = (isMobile ? 10.5 : 9) + scrollP * 3;
    camera.lookAt(0, -scrollP * 2, 0);

    renderer.render(scene, camera);
    if (firstFrame) { firstFrame = false; window.dispatchEvent(new Event("scene-ready")); }
  }
  tick();
}
