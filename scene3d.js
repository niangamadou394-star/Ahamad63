// Scène 3D de « Cap ou pas cap ? » : une île où l'entreprise grandit selon les jauges.
// Immeuble = clients, pièces = trésorerie, arbre + étoiles = réputation, soleil / pluie = énergie.
window.W3 = (() => {
  const stage = document.getElementById('stage');
  const cv = document.getElementById('cv');
  const fail = msg => { stage.insertAdjacentHTML('beforeend', `<div class="nogl">${msg}</div>`); return null; };
  if (!window.THREE) return fail('La vue 3D n’a pas pu se charger. Le jeu fonctionne quand même : jouez à droite.');
  let R;
  try { R = new THREE.WebGLRenderer({ canvas: cv, antialias: true }); }
  catch (e) { return fail('Votre navigateur ne permet pas la 3D. Le jeu fonctionne quand même.'); }

  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  R.setPixelRatio(Math.min(2, devicePixelRatio || 1));
  R.shadowMap.enabled = true;
  R.shadowMap.type = THREE.PCFSoftShadowMap;

  const sc = new THREE.Scene();
  const cam = new THREE.PerspectiveCamera(38, 1, 0.1, 200);
  const hemi = new THREE.HemisphereLight(0xffffff, 0x8a6a50, 0.65);
  sc.add(hemi);
  const sun = new THREE.DirectionalLight(0xfff1d0, 1);
  sun.position.set(9, 15, 7);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  Object.assign(sun.shadow.camera, { left: -10, right: 10, top: 10, bottom: -10 });
  sc.add(sun);

  const M = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.75, ...o });
  const mesh = (g, m, cast = true) => { const x = new THREE.Mesh(g, m); x.castShadow = cast; x.receiveShadow = true; return x; };
  const at = (o, x, y, z) => { o.position.set(x, y, z); return o; };

  // --- L'île ---
  const world = new THREE.Group();
  sc.add(world);
  world.add(at(mesh(new THREE.CylinderGeometry(7, 5.8, 1.6, 48), M(0x9a6440)), 0, -0.8, 0));
  world.add(at(mesh(new THREE.CylinderGeometry(7.05, 7.05, 0.3, 48), M(0x72c46c)), 0, 0.12, 0));
  world.add(at(mesh(new THREE.BoxGeometry(1.4, 0.04, 4.6), M(0xeadcb8), false), -0.6, 0.29, 3.6));
  // petits rochers et buissons autour
  for (let i = 0; i < 9; i++) {
    const a = i / 9 * Math.PI * 2 + 0.3, r = 6.2;
    const b = mesh(new THREE.SphereGeometry(0.28 + (i % 3) * 0.08, 10, 8), M(i % 2 ? 0x4fa65a : 0x5db86a));
    world.add(at(b, Math.cos(a) * r, 0.35, Math.sin(a) * r));
  }

  // --- L'immeuble (clients) ---
  const COLORS = { food: 0xffcc33, app: 0x4fb3e8, shop: 0xff8fab, agency: 0xf4f1ff };
  const bld = at(new THREE.Group(), -0.6, 0.27, -1.1);
  world.add(bld);
  const wallM = M(0xffffff), wall2M = M(0xf2efe8);
  const winM = M(0xfff2b8, { emissive: 0xffc940, emissiveIntensity: 0.25 });
  const trimM = M(0xffcc33);
  const floors = [];
  for (let i = 0; i < 10; i++) {
    const f = new THREE.Group();
    f.add(at(mesh(new THREE.BoxGeometry(3, 1, 3), i % 2 ? wall2M : wallM), 0, 0.5, 0));
    f.add(at(mesh(new THREE.BoxGeometry(3.1, 0.08, 3.1), trimM), 0, 0.98, 0));
    for (let k = 0; k < 3; k++) for (const s of [1, -1]) {
      f.add(at(mesh(new THREE.BoxGeometry(0.5, 0.45, 0.06), winM, false), -1 + k, 0.5, 1.5 * s));
      f.add(at(mesh(new THREE.BoxGeometry(0.06, 0.45, 0.5), winM, false), 1.5 * s, 0.5, -1 + k));
    }
    f.position.y = i;
    f.scale.y = 0.001;
    f.visible = false;
    bld.add(f);
    floors.push(f);
  }
  const door = at(mesh(new THREE.BoxGeometry(0.8, 0.8, 0.08), M(0x1d1a33)), 0, 0.4, 1.53);
  bld.add(door);
  const roofM = M(0xe5402a);
  const roof = mesh(new THREE.ConeGeometry(2.35, 1.1, 4), roofM);
  roof.rotation.y = Math.PI / 4;
  bld.add(roof);
  const flagPole = mesh(new THREE.CylinderGeometry(0.04, 0.04, 1.2, 6), M(0x5d5873));
  const flag = mesh(new THREE.BoxGeometry(0.6, 0.36, 0.03), M(0xffcc33));
  bld.add(flagPole, flag);

  // --- Pile de pièces (trésorerie) ---
  const coinG = new THREE.CylinderGeometry(0.34, 0.34, 0.12, 24);
  const coinM = M(0xffc933, { metalness: 0.6, roughness: 0.3, emissive: 0x553a00, emissiveIntensity: 0.25 });
  const coins = [];
  for (let i = 0; i < 36; i++) {
    const c = mesh(coinG, coinM);
    const col = i % 3;
    at(c, 2.5 + (col === 1 ? 0.75 : 0) + (col === 2 ? 0.35 : 0), 0.33 + Math.floor(i / 3) * 0.13, 0.9 + (col === 2 ? 0.65 : 0));
    c.rotation.y = i;
    c.visible = false;
    world.add(c);
    coins.push(c);
  }
  const warn = at(mesh(new THREE.SphereGeometry(0.18, 12, 10), M(0xff3b2f, { emissive: 0xff2a1a, emissiveIntensity: 1 })), 2.9, 0.5, 1.2);
  world.add(warn);

  // --- Arbre et étoiles (réputation) ---
  const tree = at(new THREE.Group(), 3.3, 0.27, -2.6);
  world.add(tree);
  tree.add(at(mesh(new THREE.CylinderGeometry(0.16, 0.24, 1.4, 8), M(0x8a5a3b)), 0, 0.7, 0));
  const leafM = M(0x3f9e52);
  [[0, 1.7, 0, 0.9], [0.45, 1.35, 0.2, 0.6], [-0.4, 1.4, -0.15, 0.62], [0, 2.3, 0, 0.6]].forEach(([x, y, z, r]) =>
    tree.add(at(mesh(new THREE.IcosahedronGeometry(r, 1), leafM), x, y, z)));
  const stars = [];
  const starM = M(0xffd84a, { emissive: 0xffb800, emissiveIntensity: 0.6, metalness: 0.3 });
  for (let i = 0; i < 5; i++) {
    const s = mesh(new THREE.OctahedronGeometry(0.2, 0), starM, false);
    s.visible = false;
    world.add(s);
    stars.push(s);
  }

  // --- Personnages : le fondateur et les clients ---
  const skin = [0xf1c27d, 0xc68642, 0x8d5524, 0xe0ac69, 0xffdbac];
  const shirt = [0xe5402a, 0x4fb3e8, 0x2f9e6a, 0x9b5de5, 0xff8a00, 0x1d1a33];
  const person = (body, head, s = 1) => {
    const g = new THREE.Group();
    g.add(at(mesh(new THREE.CylinderGeometry(0.13 * s, 0.18 * s, 0.5 * s, 10), M(body)), 0, 0.25 * s, 0));
    g.add(at(mesh(new THREE.SphereGeometry(0.14 * s, 12, 10), M(head)), 0, 0.62 * s, 0));
    return g;
  };
  const boss = at(person(0xffcc33, skin[1], 1.7), 0.5, 0.27, 2.2);
  boss.add(at(mesh(new THREE.BoxGeometry(0.5, 0.36, 0.1), M(0x1d1a33)), 0.32, 0.5, 0.1)); // la mallette
  world.add(boss);
  const people = [];
  for (let i = 0; i < 40; i++) {
    const p = person(shirt[i % shirt.length], skin[i % skin.length], 0.9 + (i % 4) * 0.06);
    p.userData = { a: Math.random() * Math.PI * 2, r: 4.3 + Math.random() * 1.9, v: (0.15 + Math.random() * 0.25) * (i % 2 ? 1 : -1), y: 0, vy: 0 };
    p.visible = false;
    world.add(p);
    people.push(p);
  }

  // --- Ciel : soleil, nuage et pluie (énergie) ---
  const sunBall = at(mesh(new THREE.SphereGeometry(0.9, 20, 16), new THREE.MeshBasicMaterial({ color: 0xffd23f }), false), -6, 9, -9);
  sc.add(sunBall);
  const cloud = at(new THREE.Group(), 0.5, 7, 0);
  const cloudM = M(0x8d93a6, { roughness: 1 });
  [[0, 0, 0, 1.2], [1.1, -0.2, 0.2, 0.9], [-1.1, -0.15, -0.1, 0.95], [0.3, 0.5, -0.3, 0.85]].forEach(([x, y, z, r]) =>
    cloud.add(at(mesh(new THREE.SphereGeometry(r, 14, 12), cloudM, false), x, y, z)));
  cloud.visible = false;
  sc.add(cloud);
  const N = 180, rainPos = new Float32Array(N * 3);
  for (let i = 0; i < N; i++) { rainPos[i * 3] = (Math.random() - 0.5) * 5; rainPos[i * 3 + 1] = Math.random() * 6; rainPos[i * 3 + 2] = (Math.random() - 0.5) * 4; }
  const rainG = new THREE.BufferGeometry();
  rainG.setAttribute('position', new THREE.BufferAttribute(rainPos, 3));
  const rain = new THREE.Points(rainG, new THREE.PointsMaterial({ color: 0x5aa0ff, size: 0.09 }));
  rain.position.set(0.5, 0.4, 0);
  rain.visible = false;
  sc.add(rain);

  // --- Gerbes de pièces quand l'argent rentre ---
  const sparks = [];
  const burst = (n, color, x, y, z) => {
    for (let i = 0; i < n; i++) {
      const m = mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.05, 12), M(color, { metalness: 0.5, roughness: 0.3 }), false);
      at(m, x, y, z);
      m.userData = { vx: (Math.random() - 0.5) * 3, vy: 4 + Math.random() * 3, vz: (Math.random() - 0.5) * 3, life: 1.4 };
      world.add(m);
      sparks.push(m);
    }
  };

  // --- Saisons et thème ---
  const SKY = [0xbfe7ff, 0xbfe7ff, 0xc9f0d8, 0xc9f0d8, 0xa9dcff, 0x9fd6ff, 0x9fd6ff, 0xffe0b0, 0xffd29a, 0xf7c79a, 0xdfe7f2, 0xe6ecf5, 0xd7e3f5];
  const isDark = () => {
    const t = document.documentElement.dataset.theme;
    return t ? t === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches;
  };
  const sky = new THREE.Color(SKY[0]);
  sc.background = sky.clone();
  sc.fog = new THREE.Fog(SKY[0], 30, 60);

  // --- État visé et animation douce ---
  const T = { floors: 1, coins: 8, tree: 1, stars: 2, people: 5, energy: 70, month: 0, proj: 'food', low: false };
  const cur = { tree: 1, energy: 70 };
  let theta = 0.6, phi = 0.5, drag = null, idle = 0;

  function update(S, d = {}, month = 0, proj = 'food') {
    T.floors = Math.max(1, Math.min(10, 1 + Math.floor(S.c / 5)));
    T.coins = Math.max(0, Math.min(36, Math.round(S.t * 1.2)));
    T.tree = 0.45 + S.r / 75;
    T.stars = Math.min(5, Math.floor(S.r / 20));
    T.people = Math.min(40, Math.max(0, Math.round(S.c)));
    T.energy = S.e;
    T.month = Math.max(0, Math.min(12, month || 0));
    T.low = S.t < 3;
    if (proj !== T.proj) { T.proj = proj; }
    wallM.color.setHex(0xffffff);
    roofM.color.setHex(proj === 'app' ? 0x1d1a33 : 0xe5402a);
    flag.material.color.setHex(COLORS[proj] || 0xffcc33);
    trimM.color.setHex(COLORS[proj] === 0xf4f1ff ? 0x9b5de5 : COLORS[proj] || 0xffcc33);
    if (!reduce) {
      if (d.t > 0) burst(Math.min(14, 3 + Math.round(d.t * 2)), 0xffc933, 2.8, 1.2, 1.1);
      if (d.t < 0) burst(Math.min(10, 2 + Math.round(-d.t * 1.5)), 0xb0a48a, 2.8, 1.2, 1.1);
      if (d.r > 0) stars.forEach(s => (s.userData.spin = 2));
    }
  }

  const resize = () => {
    const w = stage.clientWidth, h = stage.clientHeight;
    if (!w || !h) return;
    R.setSize(w, h, false);
    cam.aspect = w / h;
    cam.updateProjectionMatrix();
  };
  const ro = new ResizeObserver(resize);
  ro.observe(stage);

  stage.addEventListener('pointerdown', e => { drag = { x: e.clientX, y: e.clientY, t: theta, p: phi }; idle = 0; });
  addEventListener('pointermove', e => {
    if (!drag) return;
    theta = drag.t - (e.clientX - drag.x) * 0.008;
    phi = Math.max(0.2, Math.min(1.1, drag.p + (e.clientY - drag.y) * 0.005));
  });
  addEventListener('pointerup', () => (drag = null));

  const clock = new THREE.Clock();
  let time = 0;
  function frame() {
    const dt = Math.min(0.05, clock.getDelta());
    time += dt;
    idle += dt;
    if (!drag && !reduce && idle > 2) theta += dt * 0.12;

    // caméra : recule si l'écran est étroit ou l'immeuble haut
    const dist = (17 + T.floors * 0.55) * (cam.aspect < 1 ? 1.35 / Math.max(0.6, cam.aspect) : 1);
    const lookY = 1.4 + T.floors * 0.3;
    cam.position.set(Math.sin(theta) * Math.cos(phi) * dist, lookY + Math.sin(phi) * dist, Math.cos(theta) * Math.cos(phi) * dist);
    cam.lookAt(0, lookY, 0);

    // ciel selon le mois et le thème
    const dark = isDark();
    const target = new THREE.Color(dark ? 0x141a33 : SKY[T.month]);
    sky.lerp(target, 0.05);
    sc.background.copy(sky);
    sc.fog.color.copy(sky);
    stage.style.background = '#' + sky.getHexString();

    // énergie : lumière, nuage, pluie
    cur.energy += (T.energy - cur.energy) * 0.05;
    const e = cur.energy / 100;
    sun.intensity = (dark ? 0.35 : 0.45) + e * 0.75;
    hemi.intensity = dark ? 0.35 : 0.55 + e * 0.15;
    sunBall.material.color.setHex(dark ? 0xf4f1ff : 0xffd23f);
    sunBall.scale.setScalar(0.6 + e * 0.6);
    winM.emissiveIntensity = dark ? 1.1 : 0.15 + (1 - e) * 0.1;
    const stormy = T.energy < 35;
    cloud.visible = stormy;
    rain.visible = stormy;
    if (stormy) {
      cloud.position.x = 0.5 + Math.sin(time * 0.4) * 0.6;
      const a = rain.geometry.attributes.position;
      for (let i = 0; i < N; i++) { let y = a.getY(i) - dt * 7; if (y < 0) y = 6; a.setY(i, y); }
      a.needsUpdate = true;
    }

    // immeuble
    floors.forEach((f, i) => {
      const want = i < T.floors ? 1 : 0.001;
      f.scale.y += (want - f.scale.y) * 0.08;
      f.visible = f.scale.y > 0.01;
    });
    let top = 0;
    floors.forEach((f, i) => { if (f.visible) top = i + f.scale.y; });
    roof.position.y = top + 0.55;
    flagPole.position.set(0, top + 1.6, 0);
    flag.position.set(0.32, top + 2.0 + Math.sin(time * 3) * 0.03, 0);
    flag.rotation.y = Math.sin(time * 2.5) * 0.25;

    // pièces
    coins.forEach((c, i) => (c.visible = i < T.coins));
    warn.visible = T.low && Math.sin(time * 8) > 0;

    // arbre et étoiles
    cur.tree += (T.tree - cur.tree) * 0.05;
    tree.scale.setScalar(cur.tree);
    stars.forEach((s, i) => {
      s.visible = i < T.stars;
      const sp = s.userData.spin || 0;
      if (sp > 0) s.userData.spin = Math.max(0, sp - dt);
      const a = time * (0.6 + sp) + i / 5 * Math.PI * 2;
      s.position.set(3.3 + Math.cos(a) * 1.1 * cur.tree, 3.4 * cur.tree + 0.6 + Math.sin(time * 2 + i) * 0.12, -2.6 + Math.sin(a) * 1.1 * cur.tree);
      s.rotation.y += dt * 2;
    });

    // fondateur : saute quand il est en forme, se tasse quand il est fatigué
    boss.scale.y = 0.75 + e * 0.25;
    boss.position.y = 0.27 + (reduce ? 0 : Math.abs(Math.sin(time * (2 + e * 3))) * 0.25 * e);
    boss.rotation.y = Math.sin(time * 0.7) * 0.5;

    // clients qui se promènent ; les nouveaux tombent du ciel
    people.forEach((p, i) => {
      const u = p.userData, show = i < T.people;
      if (show && !p.visible) { p.visible = true; u.y = reduce ? 0 : 5 + Math.random() * 2; u.vy = 0; }
      if (!show) { p.visible = false; return; }
      if (!reduce) u.a += u.v * dt * 0.4;
      if (u.y > 0) { u.vy -= 18 * dt; u.y = Math.max(0, u.y + u.vy * dt); }
      p.position.set(Math.cos(u.a) * u.r, 0.27 + u.y + (reduce ? 0 : Math.abs(Math.sin(time * 6 + i)) * 0.05), Math.sin(u.a) * u.r);
      p.rotation.y = -u.a + (u.v > 0 ? Math.PI : 0);
    });

    // gerbes de pièces
    for (let i = sparks.length - 1; i >= 0; i--) {
      const s = sparks[i], u = s.userData;
      u.life -= dt; u.vy -= 12 * dt;
      s.position.x += u.vx * dt; s.position.y += u.vy * dt; s.position.z += u.vz * dt;
      s.rotation.x += dt * 8;
      if (u.life <= 0 || s.position.y < 0) { world.remove(s); s.geometry.dispose(); s.material.dispose(); sparks.splice(i, 1); }
    }

    R.render(sc, cam);
    requestAnimationFrame(frame);
  }
  resize();
  requestAnimationFrame(frame);
  return { update };
})();
