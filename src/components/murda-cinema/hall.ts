/**
 * Murda moshari ad landing — the 3D hall (approved round 6, 2026-12-05).
 * Five film screens hang in the dark, each behind two black cloth doors cut like the moshari
 * itself (net band on top, light mesh stripe and gold piping on the inner edge). The doors part
 * to show the film and close again as the camera flies on; the screen you leave slides aside,
 * so the camera never passes through it. Phones get a taller cut of the same footage with the
 * words in a band below; slow phones drop dust, reflections and light shafts.
 */
import * as THREE from 'three';
import type { MurdaShared } from './runtime';

export function startHall(root: HTMLElement, M: MurdaShared): () => void {
  const found = root.querySelector<HTMLCanvasElement>('#gl');
  if (!found) return () => {};
  const cv: HTMLCanvasElement = found;
  let ok = false;
  try { ok = !!(cv.getContext('webgl2') || cv.getContext('webgl')); } catch { ok = false; }
  if (!ok) return () => {};
  root.querySelector('#still')?.remove();

  const ac = new AbortController();
  const names = ['top', 'grief', 'measure', 'setup', 'mosque'];
  const words = ['পর্দা', 'নিথর', 'মাপ', 'সহজ', 'হাদিয়া'];
  const grade: [number, number, number][] = [[0.9, 1.0, 0.05], [0.15, 0.95, -0.5], [0.95, 1.05, 0.6], [0.9, 1.0, 0.2], [0.85, 1.1, 0.4]];
  const isPhone = () => innerWidth < 900;
  const conn = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
  const saveData = !!conn?.saveData;
  const hd = innerWidth >= 1100 && !saveData;
  let lite = saveData;
  /* screens laid along a winding path into the dark */
  const P: [number, number, number, number][] = [[0, 0, 0, 0], [2.6, 0.15, -8, -0.42], [-2.4, -0.05, -16, 0.38], [2.3, 0.1, -24, -0.34], [0, 0.2, -32, 0]];
  const W = 1.92, H0 = 2.4, VA = W / H0;
  let asp = VA, Hs = H0;
  const R = new THREE.WebGLRenderer({ canvas: cv, antialias: true, powerPreference: 'high-performance' });
  R.setPixelRatio(Math.min(devicePixelRatio || 1, lite ? 1 : 1.75));
  R.setClearColor(0x0a0908, 1);
  const scene = new THREE.Scene();
  scene.fog = new THREE.Fog(0x0a0908, 7, 24);
  const cam = new THREE.PerspectiveCamera(32, 1, 0.1, 80);
  const world = root.querySelector<HTMLElement>('#world')!;
  /* videos: only the two around the camera play; wide screens get the sharp files */
  const vids = names.map((n, i) => {
    const v = document.createElement('video');
    v.muted = true; v.loop = true; v.playsInline = true;
    v.setAttribute('playsinline', ''); v.setAttribute('muted', '');
    v.preload = i < 2 ? 'auto' : 'none';
    v.dataset.src = '/murda/v/' + (hd ? 'hd/' : '') + n + '.mp4';
    world.append(v);
    return v;
  });
  const vtex = vids.map((v) => { const t = new THREE.VideoTexture(v); t.minFilter = THREE.LinearFilter; t.generateMipmaps = false; return t; });
  const loader = new THREE.TextureLoader();
  const ptex = names.map((n) => loader.load('/murda/v/' + n + '.jpg'));
  function want(i: number) {
    const v = vids[i];
    if (!v) return;
    if (!v.getAttribute('src')) { v.src = v.dataset.src!; v.load(); }
    if (v.paused) v.play().catch(() => {});
  }
  /* screen material: rounded corners, thin light edge, grade, bend with scroll speed; on phones the film is a taller cut of the same shot */
  const vs = `uniform float uBend;varying vec2 vUv;void main(){vUv=uv;vec3 p=position;p.z+=sin(uv.x*3.14159)*uBend+sin(uv.y*3.14159)*uBend*.4;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`;
  const fs = `precision highp float;varying vec2 vUv;uniform sampler2D map;uniform vec3 grade;uniform float uFocus,uRefl,uT,uAlpha,uAsp;
float rr(vec2 p,vec2 b,float r){vec2 q=abs(p)-b+r;return length(max(q,0.))+min(max(q.x,q.y),0.)-r;}
void main(){vec2 uv=vUv;if(uRefl>.5)uv.y=1.-uv.y;uv.x=.5+(uv.x-.5)*(uAsp/${VA.toFixed(3)});
 vec3 c=texture2D(map,uv).rgb;float l=dot(c,vec3(.299,.587,.114));c=mix(vec3(l),c,grade.x)*grade.y;c.r+=grade.z*.03;c.b-=grade.z*.03;
 c*=mix(.45,1.,uFocus);
 vec2 p=(vUv-.5)*vec2(uAsp,1.);float d=rr(p,vec2(uAsp*.5,.5),.035);
 float a=1.-smoothstep(-.002,.002,d);
 float edge=smoothstep(.006,0.,abs(d+.003))*.55;c+=vec3(1.,.9,.7)*edge*(.4+.6*uFocus);
 if(uRefl>.5){a*=pow(vUv.y,2.5)*.22;}
 gl_FragColor=vec4(c,a*uAlpha);}`;
  type U = { [k: string]: THREE.IUniform };
  const screens: THREE.Mesh<THREE.PlaneGeometry, THREE.ShaderMaterial>[] = [];
  const refls: THREE.Mesh<THREE.PlaneGeometry, THREE.ShaderMaterial>[] = [];
  P.forEach((p, i) => {
    const u: U = { map: { value: ptex[i] }, grade: { value: new THREE.Vector3(...grade[i]) }, uFocus: { value: 0 }, uRefl: { value: 0 }, uBend: { value: 0 }, uT: { value: 0 }, uAlpha: { value: 1 }, uAsp: { value: VA } };
    const g = new THREE.PlaneGeometry(W, H0, 24, 24);
    const m = new THREE.ShaderMaterial({ uniforms: u, vertexShader: vs, fragmentShader: fs, transparent: true, fog: false });
    const s = new THREE.Mesh(g, m);
    s.position.set(p[0], p[1], p[2]); s.rotation.y = p[3]; scene.add(s); screens.push(s);
    const ru: U = { ...u, uRefl: { value: 1 } };
    const rm = new THREE.ShaderMaterial({ uniforms: ru, vertexShader: vs, fragmentShader: fs, transparent: true, depthWrite: false });
    const r = new THREE.Mesh(g, rm);
    r.position.set(p[0], p[1] - H0 - 0.06, p[2]); r.rotation.y = p[3]; scene.add(r); refls.push(r);
  });
  /* the cloth: black weave with soft folds, the net band on top, a light mesh stripe and gold piping where the two doors meet */
  function clothTex(side: number) {
    const c = document.createElement('canvas'); c.width = 256; c.height = 640;
    const g = c.getContext('2d')!;
    const gr = g.createLinearGradient(0, 0, 256, 0);
    for (let i = 0; i <= 10; i++) { const v = 13 + Math.round(11 * Math.pow(Math.sin(i * 1.7 + side * 2.1), 2)); gr.addColorStop(i / 10, 'rgb(' + v + ',' + (v - 1) + ',' + (v - 3) + ')'); }
    g.fillStyle = gr; g.fillRect(0, 0, 256, 640);
    const im = g.getImageData(0, 0, 256, 640), d = im.data;
    for (let i = 0; i < d.length; i += 4) { const px = (i / 4) % 256, py = Math.floor(i / 1024); const n = (Math.random() - 0.5) * 9 + (((px >> 1) + (py >> 1)) % 2 ? 2.5 : -2.5); d[i] += n; d[i + 1] += n; d[i + 2] += n; }
    g.putImageData(im, 0, 0);
    g.fillStyle = 'rgba(222,218,208,.16)'; g.fillRect(0, 34, 256, 104);
    g.strokeStyle = 'rgba(238,234,226,.32)'; g.lineWidth = 1;
    for (let x = 1; x < 256; x += 6) { g.beginPath(); g.moveTo(x, 34); g.lineTo(x, 138); g.stroke(); }
    for (let y = 34; y <= 138; y += 6) { g.beginPath(); g.moveTo(0, y); g.lineTo(256, y); g.stroke(); }
    const ix = side ? 4 : 222;
    g.fillStyle = 'rgba(222,218,208,.22)'; g.fillRect(ix, 0, 30, 640);
    g.strokeStyle = 'rgba(238,234,226,.28)';
    for (let y = 0; y < 640; y += 6) { g.beginPath(); g.moveTo(ix, y); g.lineTo(ix + 30, y); g.stroke(); }
    g.fillStyle = '#cfb07a'; g.fillRect(side ? 0 : 252, 0, 4, 640); g.fillRect(0, 34, 256, 2); g.fillRect(0, 137, 256, 2);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
    return t;
  }
  const doorTex = [clothTex(0), clothTex(1)];
  const doors = screens.map((s) => [0, 1].map((k) => {
    const piv = new THREE.Group(); piv.position.set(k ? W / 2 : -W / 2, 0, 0.012);
    const mat = new THREE.MeshBasicMaterial({ map: doorTex[k], side: THREE.DoubleSide, transparent: true });
    const m = new THREE.Mesh(new THREE.PlaneGeometry(W / 2 + 0.004, H0), mat); m.position.x = k ? -W / 4 : W / 4;
    piv.add(m); s.add(piv);
    return { piv, mat };
  }));
  /* the first gold seam, drawn top to bottom before the first doors part */
  const seam = new THREE.Mesh(new THREE.PlaneGeometry(0.016, H0), new THREE.MeshBasicMaterial({ color: 0xecd7a6, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false }));
  seam.position.z = 0.03; seam.scale.y = 0.001; screens[0].add(seam);
  /* floor: dark with a soft sheen */
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(60, 80), new THREE.MeshBasicMaterial({ color: 0x0c0a08, transparent: true, opacity: 0.85 }));
  floor.rotation.x = -Math.PI / 2; floor.position.set(0, -H0 / 2 - 0.03, -16); scene.add(floor);
  /* giant words far behind each screen (wide screens only; on a phone they would be cut) */
  const fontFamily = getComputedStyle(root).getPropertyValue('--font-anek').trim() || 'sans-serif';
  function wordTex(t: string) {
    const c = document.createElement('canvas'); c.width = 2048; c.height = 640;
    const g = c.getContext('2d')!;
    g.font = '800 430px ' + fontFamily; g.textAlign = 'center'; g.textBaseline = 'middle';
    const gr = g.createLinearGradient(0, 80, 0, 560); gr.addColorStop(0, 'rgba(242,237,227,.95)'); gr.addColorStop(1, 'rgba(242,237,227,.25)');
    g.fillStyle = gr; g.fillText(t, 1024, 340);
    const tx = new THREE.CanvasTexture(c); tx.anisotropy = 4;
    return tx;
  }
  const wordMeshes: THREE.Mesh<THREE.PlaneGeometry, THREE.MeshBasicMaterial>[] = [];
  let alive = true;
  document.fonts.ready.then(() => {
    if (!alive) return;
    P.forEach((p, i) => {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(9.6, 3), new THREE.MeshBasicMaterial({ map: wordTex(words[i]), transparent: true, opacity: 0, depthWrite: false }));
      m.position.set(p[0] - Math.sin(p[3]) * 5.5, p[1] + 0.6, p[2] - Math.cos(p[3]) * 5.5); m.rotation.y = p[3];
      scene.add(m); wordMeshes.push(m);
    });
    lay();
  });
  /* light shafts */
  function shaftTex() {
    const c = document.createElement('canvas'); c.width = 128; c.height = 512;
    const g = c.getContext('2d')!;
    const gr = g.createLinearGradient(0, 0, 0, 512); gr.addColorStop(0, 'rgba(255,236,200,.55)'); gr.addColorStop(1, 'rgba(255,236,200,0)');
    g.fillStyle = gr; g.fillRect(0, 0, 128, 512);
    const h = g.createLinearGradient(0, 0, 128, 0); h.addColorStop(0, 'rgba(0,0,0,1)'); h.addColorStop(0.5, 'rgba(0,0,0,0)'); h.addColorStop(1, 'rgba(0,0,0,1)');
    g.globalCompositeOperation = 'destination-out'; g.fillStyle = h; g.fillRect(0, 0, 128, 512);
    return new THREE.CanvasTexture(c);
  }
  const st = shaftTex();
  const shafts: THREE.Mesh<THREE.PlaneGeometry, THREE.MeshBasicMaterial>[] = [];
  P.forEach((p) => {
    for (let k = 0; k < 2; k++) {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 9), new THREE.MeshBasicMaterial({ map: st, transparent: true, opacity: 0.22, blending: THREE.AdditiveBlending, depthWrite: false, fog: false }));
      m.position.set(p[0] + (k ? 1.6 : -1.4), p[1] + 3, p[2] - 1.2); m.rotation.z = k ? 0.32 : -0.28; m.rotation.y = p[3];
      scene.add(m); shafts.push(m);
    }
  });
  /* dust in the light */
  const N = 900, pos = new Float32Array(N * 3), spd = new Float32Array(N);
  for (let i = 0; i < N; i++) { pos[i * 3] = (Math.random() - 0.5) * 14; pos[i * 3 + 1] = Math.random() * 6 - 2; pos[i * 3 + 2] = 6 - Math.random() * 44; spd[i] = 0.05 + Math.random() * 0.12; }
  const pg = new THREE.BufferGeometry(); pg.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const dot = (() => {
    const c = document.createElement('canvas'); c.width = c.height = 64;
    const g = c.getContext('2d')!;
    const r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, 'rgba(255,240,210,1)'); r.addColorStop(1, 'rgba(255,240,210,0)');
    g.fillStyle = r; g.fillRect(0, 0, 64, 64);
    return new THREE.CanvasTexture(c);
  })();
  const dust = new THREE.Points(pg, new THREE.PointsMaterial({ size: 0.05, map: dot, transparent: true, opacity: 0.7, blending: THREE.AdditiveBlending, depthWrite: false, sizeAttenuation: true }));
  scene.add(dust);
  /* layout: where each screen rests in the frame. Phone: screen on top under the nav, words in the band below it. */
  const V = (a: number, b: number, c: number) => new THREE.Vector3(a, b, c);
  const tanH = Math.tan(THREE.MathUtils.degToRad(16));
  const heroCopy = root.querySelector<HTMLElement>('#hero .copy');
  const navIn = root.querySelector<HTMLElement>('.navin');
  type Slot = { visH: number; yc: number; frac: number; x: number; side: number };
  let L: Slot[] = [];
  function lay() {
    const vw = innerWidth, vh = innerHeight;
    cam.aspect = vw / vh; cam.updateProjectionMatrix();
    asp = isPhone() ? 0.68 : VA; Hs = W / asp;
    screens.forEach((s, i) => { s.scale.y = Hs / H0; refls[i].scale.y = Hs / H0; s.material.uniforms.uAsp.value = asp; });
    floor.position.y = -Hs / 2 - 0.03;
    wordMeshes.forEach((m) => { m.visible = !isPhone(); });
    L = P.map((_, i) => {
      if (isPhone()) {
        const top = (navIn ? navIn.offsetHeight : 48) + (navIn?.parentElement ? parseFloat(getComputedStyle(navIn.parentElement).paddingTop) || 12 : 12) + 12;
        let maxF = 0.6;
        if (i === 0) { const avail = vh - top - (heroCopy ? heroCopy.offsetHeight : 330) - 14; maxF = Math.max(0.28, Math.min(0.6, avail / vh)); }
        const visH = Math.max(Hs / maxF, (W / 0.9) / cam.aspect), frac = Hs / visH, yc = top / vh + frac / 2;
        return { visH, yc, frac, x: 0.5, side: 0 };
      }
      const visH = Hs / 0.74, side = i % 2 === 0 ? -1 : 1;
      return { visH, yc: 0.5, frac: 0.74, x: 0.5 - side * 0.24, side };
    });
    const h = L[0], b1 = L[1];
    root.style.setProperty('--shotEnd', ((h.yc + h.frac / 2) * vh).toFixed(0) + 'px');
    root.style.setProperty('--shotX', (h.x * vw).toFixed(0) + 'px');
    root.style.setProperty('--band', ((b1.yc + b1.frac / 2) * vh + 4).toFixed(0) + 'px');
  }
  function rest(i: number) {
    const p = P[i], ry = p[3], n = V(Math.sin(ry), 0, Math.cos(ry)), r = V(Math.cos(ry), 0, -Math.sin(ry)), c = V(p[0], p[1], p[2]);
    const l = L[i], target = c.clone();
    const d = l.visH / (2 * tanH);
    target.y -= l.visH * (0.5 - l.yc);
    if (!isPhone()) { const visW = l.visH * cam.aspect; target.add(r.clone().multiplyScalar(l.side * visW * 0.24)); }
    return { pos: target.clone().add(n.clone().multiplyScalar(d)), look: target, n };
  }
  const bez = (a: THREE.Vector3, b: THREE.Vector3, c: THREE.Vector3, d: THREE.Vector3, t: number) => {
    const u = 1 - t;
    return a.clone().multiplyScalar(u * u * u).add(b.clone().multiplyScalar(3 * u * u * t)).add(c.clone().multiplyScalar(3 * u * t * t)).add(d.clone().multiplyScalar(t * t * t));
  };
  const smooth = (e0: number, e1: number, x: number) => { const t = Math.max(0, Math.min(1, (x - e0) / (e1 - e0))); return t * t * (3 - 2 * t); };
  const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  function size() { R.setSize(innerWidth, innerHeight, false); lay(); }
  addEventListener('resize', size, { signal: ac.signal });
  size();
  const relay = window.setTimeout(lay, 400);
  let mx = 0, my = 0;
  addEventListener('pointermove', (e) => { mx = e.clientX / innerWidth - 0.5; my = e.clientY / innerHeight - 0.5; }, { passive: true, signal: ac.signal });
  want(0);
  const second = window.setTimeout(() => want(1), 1200);
  /* slow phone: after the intro, if frames run slow, drop the extras (dust, reflections, light shafts, sharpness) */
  function goLite() {
    if (lite) return;
    lite = true; R.setPixelRatio(1); R.setSize(innerWidth, innerHeight, false);
    dust.visible = false; shafts.forEach((m) => { m.visible = false; }); M.lite = true;
  }
  if (lite) { lite = false; goLite(); }
  const clock = new THREE.Clock();
  let cur = -1, velS = 0, shown = false, pt = 0, slow = 0, nfr = 0, first = true, raf = 0;
  const camPos = V(0, 0, 0), camLook = V(0, 0, 0);
  function frame() {
    raf = requestAnimationFrame(frame);
    if (document.hidden) return;
    const { s, gone } = M.sceneAt();
    if (gone) { vids.forEach((v) => v.pause()); return; }
    const t = clock.getElapsedTime(), dt = t - pt; pt = t;
    if (!lite && t > 3 && t < 9) { nfr++; slow += dt; if (nfr === 90 && slow / nfr > 0.034) goLite(); }
    const a = Math.min(Math.floor(s), 4), b = Math.min(a + 1, 4), f = Math.min(1, s - a);
    if (a !== cur) { cur = a; want(a); want(b); vids.forEach((v, i) => { if ((i < a || i > b) && !v.paused) v.pause(); }); }
    const Bx = rest(b).pos.x;
    screens.forEach((m, i) => {
      const v = vids[i];
      m.material.uniforms.map.value = v.readyState >= 2 && !v.paused ? vtex[i] : ptex[i];
      refls[i].material.uniforms.map.value = m.material.uniforms.map.value;
      const foc = i === a ? 1 - f : i === b ? f : 0;
      m.material.uniforms.uFocus.value += (foc - m.material.uniforms.uFocus.value) * 0.1;
      /* doors: open on the screen you rest on, close as you leave, part again on the next */
      let open = 0;
      if (i === a) open = b !== a ? 1 - smooth(0, 0.32, f) : 1;
      else if (i === b) open = smooth(0.58, 0.95, f);
      if (i === 0) open = Math.min(open, smooth(1.05, 2.5, t));
      const ang = ease(open) * 1.62, sway = (mx * 0.14 + Math.sin(t * 0.7 + i) * 0.025) * open;
      doors[i][0].piv.rotation.y = -ang + sway; doors[i][1].piv.rotation.y = ang + sway;
      /* the screen being left parts aside and fades, so the camera never flies through it */
      const p = P[i];
      let k2 = 0;
      if (i < a) k2 = 1; else if (i === a && b !== a) k2 = smooth(0.2, 0.66, f);
      const away = Math.sign(p[0] - Bx) || (a % 2 ? 1 : -1);
      m.position.set(p[0] + away * k2 * 2.4, p[1] - k2 * 0.35, p[2] - k2 * 1.2); m.rotation.y = p[3] + away * k2 * 0.5;
      refls[i].position.set(m.position.x, m.position.y - Hs - 0.06, m.position.z); refls[i].rotation.y = m.rotation.y;
      m.material.uniforms.uAlpha.value = 1 - k2; refls[i].visible = k2 < 0.98 && !lite; m.visible = k2 < 0.98;
      doors[i].forEach((dd) => { dd.mat.opacity = 1 - k2; dd.mat.color.setScalar(1 - 0.5 * ease(open)); });
    });
    seam.scale.y = Math.max(0.001, smooth(0.25, 1.0, t));
    seam.material.opacity = smooth(0.15, 0.4, t) * (1 - smooth(1.1, 1.6, t));
    const A = rest(a), B = rest(b), k = ease(f), lift = V(0, 0.6, 0);
    let pos = bez(A.pos, A.pos.clone().add(A.n.clone().multiplyScalar(4)).add(lift), B.pos.clone().add(B.n.clone().multiplyScalar(4)).add(lift), B.pos, k);
    const look = A.look.clone().lerp(B.look, ease(Math.min(1, f * 1.15)));
    /* intro: the camera glides in from far away while the seam is drawn */
    const ie = 1 - Math.pow(1 - Math.min(1, t / 2.6), 4);
    if (ie < 1) pos = pos.clone().add(V(0, 1.0, 6).multiplyScalar(1 - ie));
    pos.x += mx * 0.25; pos.y += -my * 0.15 + Math.sin(t * 0.4) * 0.03;
    if (first) { camPos.copy(pos); camLook.copy(look); first = false; }
    camPos.lerp(pos, 0.12); camLook.lerp(look, 0.12); cam.position.copy(camPos); cam.lookAt(camLook);
    cam.rotation.z += Math.sin(f * Math.PI) * 0.06 * (a % 2 ? 1 : -1);
    velS += (Math.max(-80, Math.min(80, M.vel || 0)) / 80 - velS) * 0.08;
    screens.forEach((m) => { m.material.uniforms.uBend.value = velS * 0.35; });
    wordMeshes.forEach((m, i) => { const o = i === a ? 1 - f : i === b ? f : 0; m.material.opacity += (o * 0.5 - m.material.opacity) * 0.08; });
    if (!lite) {
      shafts.forEach((m, i) => { m.material.opacity = 0.14 + Math.sin(t * 0.6 + i) * 0.06; });
      const pa = pg.attributes.position.array as Float32Array;
      for (let i = 0; i < N; i++) { pa[i * 3 + 1] += spd[i] * 0.004; if (pa[i * 3 + 1] > 4) pa[i * 3 + 1] = -2; }
      pg.attributes.position.needsUpdate = true;
    }
    R.render(scene, cam);
    if (!shown && t > 0.1) { shown = true; cv.classList.add('on'); }
  }
  frame();

  return () => {
    alive = false;
    ac.abort();
    cancelAnimationFrame(raf);
    clearTimeout(relay); clearTimeout(second);
    vids.forEach((v) => { v.pause(); v.removeAttribute('src'); v.load(); v.remove(); });
    scene.traverse((o) => {
      const mesh = o as THREE.Mesh;
      mesh.geometry?.dispose?.();
      const mat = mesh.material as THREE.Material | THREE.Material[] | undefined;
      (Array.isArray(mat) ? mat : mat ? [mat] : []).forEach((mm) => mm.dispose());
    });
    [...vtex, ...ptex, ...doorTex, st, dot].forEach((t) => t.dispose());
    R.dispose();
  };
}
