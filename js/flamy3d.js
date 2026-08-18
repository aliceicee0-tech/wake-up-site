/* ═══════════════════════════════════════════════════════════════
   FLAMY 3D — mascotte Wake Up en WebGL (Three.js r128)
   Flamme bleue animée par shader : gradient DBEAFE→60A5FA→2563EB,
   ondulation organique, yeux qui clignent et suivent le curseur,
   braises montantes, halo, ombre qui respire. Clic = frisson heureux.
   ═══════════════════════════════════════════════════════════════ */
(function () {
  "use strict";

  var canvas = document.getElementById("flamy3d");
  var fallback = document.getElementById("flamy-fallback");
  if (!canvas) return;
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  var renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas: canvas, alpha: true, antialias: true });
  } catch (e) {
    canvas.style.display = "none";
    if (fallback) fallback.hidden = false;
    return;
  }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));

  var scene = new THREE.Scene();
  var camera = new THREE.PerspectiveCamera(38, 1, 0.1, 100);
  camera.position.set(0, 1.6, 7.6);
  camera.lookAt(0, 1.55, 0);

  scene.add(new THREE.AmbientLight(0xBFD8FF, 0.75));
  var key = new THREE.DirectionalLight(0xFFFFFF, 0.7);
  key.position.set(3, 6, 5);
  scene.add(key);
  var rim = new THREE.PointLight(0x60A5FA, 0.9, 20);
  rim.position.set(-3.5, 2.5, -3);
  scene.add(rim);

  /* ── Textures canvas (halo, braises, ombre) ─────────────────── */
  function radialTexture(inner, outer) {
    var c = document.createElement("canvas");
    c.width = c.height = 128;
    var g = c.getContext("2d");
    var grad = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    grad.addColorStop(0, inner);
    grad.addColorStop(1, outer);
    g.fillStyle = grad;
    g.fillRect(0, 0, 128, 128);
    var tex = new THREE.CanvasTexture(c);
    return tex;
  }

  /* ── Corps de flamme (lathe + shader) ───────────────────────── */
  // Profil : goutte — base ronde, pointe effilée. Hauteur 3.25.
  var profileCtrl = [
    new THREE.Vector3(0.02, 0.0, 0),
    new THREE.Vector3(0.58, 0.22, 0),
    new THREE.Vector3(1.00, 0.62, 0),
    new THREE.Vector3(1.13, 1.05, 0),
    new THREE.Vector3(1.02, 1.52, 0),
    new THREE.Vector3(0.77, 1.98, 0),
    new THREE.Vector3(0.45, 2.42, 0),
    new THREE.Vector3(0.19, 2.82, 0),
    new THREE.Vector3(0.05, 3.08, 0),
    new THREE.Vector3(0.0, 3.25, 0),
  ];
  var curve = new THREE.CatmullRomCurve3(profileCtrl);
  var lathePts = curve.getPoints(56).map(function (p) { return new THREE.Vector2(Math.max(p.x, 0.001), p.y); });
  var flameGeo = new THREE.LatheGeometry(lathePts, 48);

  var flameUniforms = { uTime: { value: 0 } };
  var flameMat = new THREE.ShaderMaterial({
    uniforms: flameUniforms,
    vertexShader: [
      "uniform float uTime;",
      "varying float vY;",
      "varying vec3 vN;",
      "varying vec3 vV;",
      "void main() {",
      "  vec3 p = position;",
      "  float k = clamp(p.y / 3.25, 0.0, 1.0);",
      "  float amp = uMotion;",
      "  p.x += (sin(p.y * 3.0 + uTime * 2.2) * 0.055 + sin(p.y * 5.2 - uTime * 3.1) * 0.028) * k * amp;",
      "  p.z += cos(p.y * 2.5 + uTime * 1.7) * 0.045 * k * amp;",
      "  p.x += sin(uTime * 1.25) * 0.20 * smoothstep(0.55, 1.0, k) * amp;",
      "  vY = k;",
      "  vec4 mv = modelViewMatrix * vec4(p, 1.0);",
      "  vN = normalMatrix * normal;",
      "  vV = mv.xyz;",
      "  gl_Position = projectionMatrix * mv;",
      "}",
    ].join("\n").replace("uMotion", reduceMotion ? "0.0" : "1.0"),
    fragmentShader: [
      "varying float vY;",
      "varying vec3 vN;",
      "varying vec3 vV;",
      "void main() {",
      "  vec3 tip  = vec3(0.859, 0.918, 0.996);", // #DBEAFE
      "  vec3 mid  = vec3(0.376, 0.647, 0.980);", // #60A5FA
      "  vec3 base = vec3(0.200, 0.478, 1.000);", // #2563EB éclairci
      "  vec3 col = mix(base, mid, smoothstep(0.04, 0.55, vY));",
      "  col = mix(col, tip, smoothstep(0.72, 1.0, vY));",
      "  vec3 N = normalize(vN);",
      "  vec3 V = normalize(-vV);",
      "  float fres = pow(1.0 - abs(dot(N, V)), 2.2);",
      "  col += vec3(0.576, 0.773, 0.992) * fres * 0.6;", // liseré #93C5FD
      "  gl_FragColor = vec4(col, 1.0);",
      "}",
    ].join("\n"),
  });

  var flamy = new THREE.Group();
  scene.add(flamy);

  var flame = new THREE.Mesh(flameGeo, flameMat);
  flamy.add(flame);

  // Flamme intérieure claire (cœur lumineux)
  var inner = new THREE.Mesh(
    flameGeo.clone(),
    new THREE.MeshBasicMaterial({
      color: 0xEFF6FF,
      transparent: true,
      opacity: 0.32,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );
  inner.scale.set(0.58, 0.6, 0.58);
  inner.position.y = 0.18;
  flamy.add(inner);

  /* ── Visage de Flamy ────────────────────────────────────────── */
  var face = new THREE.Group();
  face.position.set(0, 0, 0);
  flamy.add(face);

  function makeEye(x) {
    var g = new THREE.Group();
    // Material basique : noir marine plein, look toon toujours lisible
    // (un material éclairé rendait l'œil terne selon les lumières).
    var white = new THREE.Mesh(
      new THREE.SphereGeometry(0.135, 24, 24),
      new THREE.MeshBasicMaterial({ color: 0x0B1220 })
    );
    white.scale.set(1, 1.35, 0.55);
    g.add(white);
    var spark = new THREE.Mesh(
      new THREE.SphereGeometry(0.038, 12, 12),
      new THREE.MeshBasicMaterial({ color: 0xFFFFFF })
    );
    spark.position.set(0.05, 0.07, 0.095);
    g.add(spark);
    // POSÉ sur la surface : à y=1,55 le rayon de la flamme est ≈1,02.
    // distance à l'axe = √(0,30² + 1,00²) ≈ 1,04 → l'œil affleure et
    // dépasse légèrement au lieu d'être enfoncé dedans.
    g.position.set(x, 1.55, 1.0);
    // Oriente l'œil selon la normale de la surface (il « regarde de face »).
    g.rotation.y = x * 0.95;
    return g;
  }
  var eyeL = makeEye(-0.3);
  var eyeR = makeEye(0.3);
  face.add(eyeL, eyeR);

  function makeCheek(x) {
    var m = new THREE.Mesh(
      new THREE.SphereGeometry(0.105, 20, 20),
      new THREE.MeshBasicMaterial({ color: 0xF472B6, transparent: true, opacity: 0.88 })
    );
    m.scale.set(1, 0.68, 0.34);
    // Surface à y=1,22 : rayon ≈1,09. (0,60 ; 0,92) → distance ≈1,10.
    m.position.set(x, 1.22, 0.92);
    m.rotation.y = x * 0.95;
    return m;
  }
  face.add(makeCheek(-0.6), makeCheek(0.6));

  // Sourire : arc de tore orienté vers l'avant
  var smile = new THREE.Mesh(
    new THREE.TorusGeometry(0.15, 0.032, 10, 26, Math.PI * 0.75),
    new THREE.MeshBasicMaterial({ color: 0x0B1220 })
  );
  smile.position.set(0, 1.28, 1.06);
  smile.rotation.z = Math.PI * 1.125; // centre l'arc vers le bas = sourire
  face.add(smile);

  /* ── Halo derrière Flamy ────────────────────────────────────── */
  var glow = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: radialTexture("rgba(59,130,246,0.50)", "rgba(59,130,246,0)"),
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );
  glow.scale.set(6.8, 6.8, 1);
  glow.position.set(0, 1.7, -1.4);
  scene.add(glow);

  /* ── Ombre au sol ───────────────────────────────────────────── */
  var shadow = new THREE.Mesh(
    new THREE.CircleGeometry(1.45, 40),
    new THREE.MeshBasicMaterial({
      map: radialTexture("rgba(2,8,23,0.55)", "rgba(2,8,23,0)"),
      transparent: true,
      depthWrite: false,
    })
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = 0.01;
  scene.add(shadow);

  /* ── Braises montantes ──────────────────────────────────────── */
  var EMBERS = 70;
  var emberPos = new Float32Array(EMBERS * 3);
  var emberVel = new Float32Array(EMBERS);
  var emberCol = new Float32Array(EMBERS * 3);
  var cBlue = [0.376, 0.647, 0.980]; // #60A5FA
  var cIce = [0.749, 0.859, 0.996]; // #BFDBFE
  var cAmber = [0.984, 0.698, 0.141]; // #FBBF24
  for (var i = 0; i < EMBERS; i++) {
    var ang = Math.random() * Math.PI * 2;
    var rad = 0.7 + Math.random() * 1.7;
    emberPos[i * 3] = Math.cos(ang) * rad;
    emberPos[i * 3 + 1] = Math.random() * 3.8;
    emberPos[i * 3 + 2] = Math.sin(ang) * rad;
    emberVel[i] = 0.25 + Math.random() * 0.55;
    var cPick = Math.random() < 0.14 ? cAmber : (Math.random() < 0.5 ? cBlue : cIce);
    emberCol[i * 3] = cPick[0];
    emberCol[i * 3 + 1] = cPick[1];
    emberCol[i * 3 + 2] = cPick[2];
  }
  var emberGeo = new THREE.BufferGeometry();
  emberGeo.setAttribute("position", new THREE.BufferAttribute(emberPos, 3));
  emberGeo.setAttribute("color", new THREE.BufferAttribute(emberCol, 3));
  var emberMat = new THREE.PointsMaterial({
    size: 0.085,
    map: radialTexture("rgba(255,255,255,1)", "rgba(255,255,255,0)"),
    vertexColors: true,
    transparent: true,
    opacity: 0.85,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    sizeAttenuation: true,
  });
  var embers = new THREE.Points(emberGeo, emberMat);
  if (!reduceMotion) scene.add(embers);

  /* ── Éclat au clic ──────────────────────────────────────────── */
  var BURST = 26;
  var burstPos = new Float32Array(BURST * 3);
  var burstVelArr = [];
  var burstGeo = new THREE.BufferGeometry();
  burstGeo.setAttribute("position", new THREE.BufferAttribute(burstPos, 3));
  var burstMat = new THREE.PointsMaterial({
    size: 0.12,
    map: radialTexture("rgba(191,219,254,1)", "rgba(191,219,254,0)"),
    transparent: true,
    opacity: 0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  var burst = new THREE.Points(burstGeo, burstMat);
  scene.add(burst);
  var burstLife = 0;

  function fireBurst() {
    for (var i = 0; i < BURST; i++) {
      burstPos[i * 3] = 0;
      burstPos[i * 3 + 1] = 1.5;
      burstPos[i * 3 + 2] = 0;
      var a = Math.random() * Math.PI * 2;
      var up = 0.5 + Math.random() * 1.4;
      burstVelArr[i] = { x: Math.cos(a) * (0.8 + Math.random() * 1.6), y: up, z: Math.sin(a) * (0.8 + Math.random() * 1.6) * 0.6 };
    }
    burstGeo.attributes.position.needsUpdate = true;
    burstLife = 1;
  }

  /* ── Interactions ───────────────────────────────────────────── */
  var pointer = { x: 0, y: 0 }; // -1..1
  var pulse = 0;

  function onPointerMove(e) {
    var r = canvas.getBoundingClientRect();
    var cx = (e.touches ? e.touches[0].clientX : e.clientX);
    var cy = (e.touches ? e.touches[0].clientY : e.clientY);
    pointer.x = ((cx - r.left) / r.width) * 2 - 1;
    pointer.y = ((cy - r.top) / r.height) * 2 - 1;
  }
  window.addEventListener("pointermove", onPointerMove, { passive: true });

  canvas.addEventListener("click", function () {
    pulse = 1;
    fireBurst();
    try { if (navigator.vibrate) navigator.vibrate(30); } catch (err) {}
  });

  // Clignement des yeux
  var nextBlink = 2.4;
  var blinkT = 0;

  /* ── Taille / visibilité ────────────────────────────────────── */
  function resize() {
    var stage = canvas.parentElement;
    var w = stage.clientWidth || 320;
    var h = stage.clientHeight || 350;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }
  resize();
  if (window.ResizeObserver) new ResizeObserver(resize).observe(canvas.parentElement);
  else window.addEventListener("resize", resize);

  var running = true;
  if (window.IntersectionObserver) {
    new IntersectionObserver(function (entries) {
      running = entries[0].isIntersecting;
    }, { threshold: 0.05 }).observe(canvas);
  }
  document.addEventListener("visibilitychange", function () {
    // L'onglet revient au premier plan : on repart d'une date propre.
    if (!document.hidden) last = performance.now();
  });

  /* ── Boucle d'animation ─────────────────────────────────────── */
  var last = performance.now();
  var clock = 0;

  function frame(now) {
    requestAnimationFrame(frame);
    if (!running || document.hidden) return;
    var dt = Math.min((now - last) / 1000, 0.05);
    last = now;
    clock += dt;
    var t = clock;

    flameUniforms.uTime.value = t;

    // Flottement + respiration
    flamy.position.y = reduceMotion ? 0 : Math.sin(t * 1.35) * 0.075;
    flamy.rotation.z = reduceMotion ? 0 : Math.sin(t * 0.8) * 0.045;
    flamy.scale.y = 1 + (reduceMotion ? 0 : Math.sin(t * 2.4) * 0.014);

    // Frisson au clic (ressort amorti)
    if (pulse > 0.001) {
      pulse *= Math.pow(0.03, dt); // décroissance exponentielle
      var s = 1 + Math.sin(pulse * Math.PI) * 0.14 * pulse;
      flamy.scale.set(s, 1 + (s - 1) * 0.7, s);
    } else {
      flamy.scale.x = flamy.scale.z = 1;
    }

    // La flamme s'incline doucement vers le curseur
    var tiltX = reduceMotion ? 0 : pointer.y * 0.10;
    var tiltY = reduceMotion ? 0 : pointer.x * 0.16;
    flamy.rotation.x += (tiltX - flamy.rotation.x) * 0.06;
    flamy.rotation.y += (tiltY - flamy.rotation.y) * 0.06;

    // Les yeux suivent le curseur (bases = positions posées sur la surface)
    var ex = pointer.x * 0.07;
    var ey = -pointer.y * 0.05;
    eyeL.position.x += (-0.3 + ex - eyeL.position.x) * 0.12;
    eyeR.position.x += (0.3 + ex - eyeR.position.x) * 0.12;
    eyeL.position.y += (1.55 + ey - eyeL.position.y) * 0.12;
    eyeR.position.y += (1.55 + ey - eyeR.position.y) * 0.12;

    // Clignement
    nextBlink -= dt;
    if (nextBlink <= 0) { blinkT = 0.22; nextBlink = 2.2 + Math.random() * 2.6; }
    if (blinkT > 0) {
      blinkT -= dt;
      var k = Math.max(0.06, Math.abs(blinkT - 0.11) / 0.11); // ferme puis rouvre
      eyeL.scale.y = eyeR.scale.y = k;
    } else {
      eyeL.scale.y = eyeR.scale.y = 1;
    }

    // Halo et ombre qui respirent
    var breathe = 1 + Math.sin(t * 1.35 + Math.PI) * 0.05; // opposé au flottement
    glow.scale.set(6.8 * (1 + Math.sin(t * 1.9) * 0.04), 6.8 * (1 + Math.sin(t * 1.9 + 0.5) * 0.04), 1);
    shadow.scale.set(breathe, breathe, 1);

    // Braises montantes
    if (embers.parent) {
      for (var i = 0; i < EMBERS; i++) {
        emberPos[i * 3 + 1] += emberVel[i] * dt;
        if (emberPos[i * 3 + 1] > 4.0) {
          emberPos[i * 3 + 1] = -0.1;
          var ang2 = Math.random() * Math.PI * 2;
          var rad2 = 0.7 + Math.random() * 1.7;
          emberPos[i * 3] = Math.cos(ang2) * rad2;
          emberPos[i * 3 + 2] = Math.sin(ang2) * rad2;
        }
      }
      emberGeo.attributes.position.needsUpdate = true;
    }

    // Éclat au clic
    if (burstLife > 0) {
      burstLife -= dt * 1.3;
      for (var j = 0; j < BURST; j++) {
        burstPos[j * 3] += burstVelArr[j].x * dt;
        burstPos[j * 3 + 1] += burstVelArr[j].y * dt;
        burstPos[j * 3 + 2] += burstVelArr[j].z * dt;
      }
      burstGeo.attributes.position.needsUpdate = true;
      burstMat.opacity = Math.max(0, burstLife);
    }

    renderer.render(scene, camera);
  }
  requestAnimationFrame(frame);
})();
