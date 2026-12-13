(function () {
  "use strict";

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

  /* ---------------------------------------------------------
     SHARED SCROLL + POINTER STATE
  --------------------------------------------------------- */
  var state = {
    mouseX: 0,
    mouseY: 0,
    clientX: window.innerWidth * 0.5,
    clientY: window.innerHeight * 0.5,
    scrollY: window.scrollY || 0,
    scrollProgress: 0,
    scrollVelocity: 0,
    pulseBoost: 0,
  };

  window.addEventListener("mousemove", function (e) {
    state.clientX = e.clientX;
    state.clientY = e.clientY;
    state.mouseX = (e.clientX / window.innerWidth) * 2 - 1;
    state.mouseY = (e.clientY / window.innerHeight) * 2 - 1;
  }, { passive: true });

  window.addEventListener("click", function () {
    state.pulseBoost = 1.0;
  });

  /* ---------------------------------------------------------
     1. TELEMETRY PRELOADER + HERO ENTRANCE
  --------------------------------------------------------- */
  function initPreloader() {
    var preloader = document.getElementById("preloader");
    var fill = document.getElementById("preloaderFill");
    var pct = document.getElementById("preloaderPct");
    var hero = document.getElementById("top");

    var entered = false;
    function enterHero() {
      if (entered) return;
      entered = true;
      if (preloader) preloader.classList.add("is-done");
      if (hero) hero.classList.add("is-entered");
      initScramble();
    }

    if (!preloader || reduceMotion) {
      enterHero();
      return;
    }

    // Safety fallback in case tab is backgrounded
    setTimeout(enterHero, 1000);

    var progress = 0;
    var start = performance.now();
    var duration = 620;

    function step(now) {
      if (entered) return;
      var elapsed = now - start;
      progress = Math.min(1, elapsed / duration);
      var eased = 1 - Math.pow(1 - progress, 3);
      var num = Math.round(eased * 100);
      if (fill) fill.style.width = num + "%";
      if (pct) pct.textContent = String(num).padStart(2, "0") + "%";

      if (progress < 1) {
        requestAnimationFrame(step);
      } else {
        preloader.classList.add("is-done");
        setTimeout(enterHero, 140);
      }
    }
    requestAnimationFrame(step);
  }

  /* ---------------------------------------------------------
     2. CYBER SCRAMBLE TEXT DECODE
  --------------------------------------------------------- */
  function initScramble() {
    if (reduceMotion) return;
    var chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789/#*";
    document.querySelectorAll("[data-scramble]").forEach(function (el) {
      var finalText = el.textContent;
      var length = finalText.length;
      var frame = 0;
      var totalFrames = 26;

      var timer = setInterval(function () {
        frame++;
        var revealCount = Math.floor((frame / totalFrames) * length);
        var out = "";
        for (var i = 0; i < length; i++) {
          var ch = finalText[i];
          if (i < revealCount || ch === " " || ch === "·") {
            out += ch;
          } else {
            out += chars[Math.floor(Math.random() * chars.length)];
          }
        }
        el.textContent = out;
        if (frame >= totalFrames) {
          clearInterval(timer);
          el.textContent = finalText;
        }
      }, 28);
    });
  }

  /* ---------------------------------------------------------
     3. DYNAMIC 3D WORLD (three.js)
     - 3D Gyroscopic Telemetry Core (TorusKnot + Icosahedron + 3 Orbital Rings)
     - Real-time Wave-Displaced Cyber Terrain Grid
     - Connected Node Network + Flying Data Packets
     - Multi-depth Particle Starfield + Scroll Camera Flight
     - Interactive Click Shockwave Pulse
  --------------------------------------------------------- */
  function initWorld3D() {
    var canvas = document.getElementById("worldCanvas") || document.getElementById("heroCanvas");
    if (!canvas || typeof THREE === "undefined") return;

    var renderer;
    try {
      renderer = new THREE.WebGLRenderer({ canvas: canvas, antialias: true, alpha: true, powerPreference: "high-performance" });
    } catch (err) {
      return;
    }

    var scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x070a0f, 0.015);

    var camera = new THREE.PerspectiveCamera(58, window.innerWidth / window.innerHeight, 0.1, 240);
    camera.position.set(0, 2, 34);

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(window.innerWidth, window.innerHeight);

    var isMobile = window.innerWidth < 768;

    // --- A. 3D Gyroscopic Telemetry Core ---
    var coreGroup = new THREE.Group();
    coreGroup.position.set(isMobile ? 0 : 10.5, isMobile ? 4.5 : 0.8, 0);
    scene.add(coreGroup);

    var knotGeo = new THREE.TorusKnotGeometry(3.2, 0.72, isMobile ? 72 : 120, 18, 2, 3);
    var knotMat = new THREE.MeshBasicMaterial({
      color: 0x22e6c0,
      wireframe: true,
      transparent: true,
      opacity: 0.28,
    });
    var knotMesh = new THREE.Mesh(knotGeo, knotMat);
    coreGroup.add(knotMesh);

    var icoGeo = new THREE.IcosahedronGeometry(5.3, 1);
    var icoMat = new THREE.MeshBasicMaterial({
      color: 0xff8a3d,
      wireframe: true,
      transparent: true,
      opacity: 0.16,
    });
    var icoMesh = new THREE.Mesh(icoGeo, icoMat);
    coreGroup.add(icoMesh);

    var innerCoreGeo = new THREE.OctahedronGeometry(1.75, 0);
    var innerCoreMat = new THREE.MeshBasicMaterial({
      color: 0x22e6c0,
      wireframe: true,
      transparent: true,
      opacity: 0.72,
    });
    var innerCore = new THREE.Mesh(innerCoreGeo, innerCoreMat);
    coreGroup.add(innerCore);

    // Orbital telemetry rings
    var rings = [];
    var ringSpecs = [
      { r: 7.2, tube: 0.045, color: 0x22e6c0, op: 0.55, rx: 1.15, ry: 0.4 },
      { r: 8.6, tube: 0.035, color: 0xff8a3d, op: 0.42, rx: -0.8, ry: 1.1 },
      { r: 10.1, tube: 0.03, color: 0x7fffe6, op: 0.25, rx: 0.45, ry: -0.95 },
    ];
    ringSpecs.forEach(function (spec) {
      var rGeo = new THREE.TorusGeometry(spec.r, spec.tube, 8, 96);
      var rMat = new THREE.MeshBasicMaterial({ color: spec.color, transparent: true, opacity: spec.op });
      var rMesh = new THREE.Mesh(rGeo, rMat);
      rMesh.rotation.set(spec.rx, spec.ry, 0);
      coreGroup.add(rMesh);
      rings.push(rMesh);
    });

    // Click shockwave ring
    var waveGeo = new THREE.RingGeometry(0.8, 1.05, 48);
    var waveMat = new THREE.MeshBasicMaterial({
      color: 0x22e6c0,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0,
    });
    var waveMesh = new THREE.Mesh(waveGeo, waveMat);
    coreGroup.add(waveMesh);

    // --- B. Real-Time Cyber Terrain Wave Grid ---
    var gridSegX = isMobile ? 28 : 48;
    var gridSegY = isMobile ? 28 : 48;
    var terrainGeo = new THREE.PlaneGeometry(140, 140, gridSegX, gridSegY);
    terrainGeo.rotateX(-Math.PI / 2);
    var terrainMat = new THREE.MeshBasicMaterial({
      color: 0x1a9e85,
      wireframe: true,
      transparent: true,
      opacity: 0.16,
    });
    var terrain = new THREE.Mesh(terrainGeo, terrainMat);
    terrain.position.set(0, -13.5, -18);
    scene.add(terrain);

    var terrainPosAttr = terrainGeo.attributes.position;
    var terrainBaseX = new Float32Array(terrainPosAttr.count);
    var terrainBaseZ = new Float32Array(terrainPosAttr.count);
    for (var ti = 0; ti < terrainPosAttr.count; ti++) {
      terrainBaseX[ti] = terrainPosAttr.getX(ti);
      terrainBaseZ[ti] = terrainPosAttr.getZ(ti);
    }

    // --- C. Connected 3D Node Network + Data Packets ---
    var netGroup = new THREE.Group();
    scene.add(netGroup);

    var nodeCount = isMobile ? 42 : 84;
    var nodePositions = [];
    for (var i = 0; i < nodeCount; i++) {
      var theta = Math.random() * Math.PI * 2;
      var phi = Math.acos(Math.random() * 2 - 1);
      var rad = 16 + Math.random() * 18;
      nodePositions.push(new THREE.Vector3(
        rad * Math.sin(phi) * Math.cos(theta),
        rad * Math.sin(phi) * Math.sin(theta) * 0.65,
        rad * Math.cos(phi) - 8
      ));
    }

    var nodeGeo = new THREE.SphereGeometry(0.15, 8, 8);
    var matTeal = new THREE.MeshBasicMaterial({ color: 0x22e6c0, transparent: true, opacity: 0.85 });
    var matAmber = new THREE.MeshBasicMaterial({ color: 0xff8a3d, transparent: true, opacity: 0.78 });

    nodePositions.forEach(function (pos, idx) {
      var m = new THREE.Mesh(nodeGeo, idx % 8 === 0 ? matAmber : matTeal);
      m.position.copy(pos);
      netGroup.add(m);
    });

    var edgePairs = [];
    var linePositions = [];
    var maxDist = 11.5;
    for (var a = 0; a < nodePositions.length; a++) {
      for (var b = a + 1; b < nodePositions.length; b++) {
        if (nodePositions[a].distanceTo(nodePositions[b]) < maxDist) {
          linePositions.push(
            nodePositions[a].x, nodePositions[a].y, nodePositions[a].z,
            nodePositions[b].x, nodePositions[b].y, nodePositions[b].z
          );
          if (edgePairs.length < 36) {
            edgePairs.push({
              a: nodePositions[a],
              b: nodePositions[b],
              t: Math.random(),
              speed: 0.25 + Math.random() * 0.45,
            });
          }
        }
      }
    }

    var lineGeo = new THREE.BufferGeometry();
    lineGeo.setAttribute("position", new THREE.Float32BufferAttribute(linePositions, 3));
    var lineMat = new THREE.LineBasicMaterial({ color: 0x22e6c0, transparent: true, opacity: 0.13 });
    netGroup.add(new THREE.LineSegments(lineGeo, lineMat));

    // Flying glowing data packets along edges
    var packetGeo = new THREE.SphereGeometry(0.19, 6, 6);
    var packetMat = new THREE.MeshBasicMaterial({ color: 0xff8a3d, transparent: true, opacity: 0.95 });
    var packetMeshes = edgePairs.map(function () {
      var pm = new THREE.Mesh(packetGeo, packetMat);
      netGroup.add(pm);
      return pm;
    });

    // --- D. Deep 3D Particle Starfield ---
    var starCount = isMobile ? 350 : 850;
    var starPositions = new Float32Array(starCount * 3);
    var starColors = new Float32Array(starCount * 3);
    var cTeal = new THREE.Color(0x22e6c0);
    var cAmber = new THREE.Color(0xff8a3d);
    var cIce = new THREE.Color(0x9fb8d0);

    for (var si = 0; si < starCount; si++) {
      starPositions[si * 3] = (Math.random() - 0.5) * 120;
      starPositions[si * 3 + 1] = (Math.random() - 0.5) * 80;
      starPositions[si * 3 + 2] = (Math.random() - 0.5) * 140 - 15;

      var pick = si % 9 === 0 ? cAmber : (si % 3 === 0 ? cTeal : cIce);
      starColors[si * 3] = pick.r;
      starColors[si * 3 + 1] = pick.g;
      starColors[si * 3 + 2] = pick.b;
    }

    var starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute("position", new THREE.BufferAttribute(starPositions, 3));
    starGeo.setAttribute("color", new THREE.BufferAttribute(starColors, 3));
    var starMat = new THREE.PointsMaterial({
      size: 0.24,
      vertexColors: true,
      transparent: true,
      opacity: 0.72,
    });
    var starField = new THREE.Points(starGeo, starMat);
    scene.add(starField);

    // --- Animation Loop ---
    var clock = new THREE.Clock();
    var smoothMouseX = 0;
    var smoothMouseY = 0;
    var smoothScroll = 0;
    var waveRadius = 1;

    function animate() {
      requestAnimationFrame(animate);

      var dt = Math.min(clock.getDelta(), 0.05);
      var t = clock.getElapsedTime();

      smoothMouseX += (state.mouseX - smoothMouseX) * 0.06;
      smoothMouseY += (state.mouseY - smoothMouseY) * 0.06;
      smoothScroll += (state.scrollProgress - smoothScroll) * 0.08;

      state.pulseBoost = Math.max(0, state.pulseBoost - dt * 1.4);
      var speedBoost = 1 + state.pulseBoost * 2.5 + Math.min(state.scrollVelocity * 0.08, 2.2);

      // Core dynamic rotation & scroll flight
      knotMesh.rotation.x = t * 0.28 + smoothMouseY * 0.35;
      knotMesh.rotation.y = t * 0.42 * speedBoost + smoothMouseX * 0.45;

      icoMesh.rotation.x = -t * 0.18;
      icoMesh.rotation.y = -t * 0.25;
      var pulseScale = 1 + Math.sin(t * 2.2) * 0.03 + state.pulseBoost * 0.14;
      coreGroup.scale.setScalar(pulseScale);

      innerCore.rotation.y = t * 0.9;
      innerCore.rotation.z = t * 0.65;

      rings[0].rotation.z += dt * 0.45 * speedBoost;
      rings[1].rotation.x -= dt * 0.38 * speedBoost;
      rings[2].rotation.y += dt * 0.32 * speedBoost;

      // Scroll-reactive core placement (flies deeper & drifts smoothly across sections)
      var baseCoreX = isMobile ? 0 : 10.5;
      coreGroup.position.x = baseCoreX - Math.sin(smoothScroll * Math.PI) * (isMobile ? 2 : 13) + smoothMouseX * 1.4;
      coreGroup.position.y = (isMobile ? 4.5 : 0.8) - smoothScroll * 4.5 - smoothMouseY * 1.1;
      coreGroup.position.z = -smoothScroll * 22;

      // Click shockwave ring
      if (state.pulseBoost > 0.05) {
        waveRadius = 1 + (1 - state.pulseBoost) * 16;
        waveMesh.scale.setScalar(waveRadius);
        waveMat.opacity = state.pulseBoost * 0.65;
        waveMesh.lookAt(camera.position);
      } else {
        waveMat.opacity = 0;
      }

      // Real-time terrain wave displacement
      for (var j = 0; j < terrainPosAttr.count; j++) {
        var bx = terrainBaseX[j];
        var bz = terrainBaseZ[j];
        var wave = Math.sin(bx * 0.11 + t * 1.15) * Math.cos(bz * 0.11 + t * 0.9) * 1.7
                 + Math.sin((bx + bz) * 0.06 - t * 1.4) * 0.9;
        terrainPosAttr.setY(j, wave);
      }
      terrainPosAttr.needsUpdate = true;

      // Network rotation + flying data packets
      netGroup.rotation.y = t * 0.038 + smoothMouseX * 0.32;
      netGroup.rotation.x = -smoothMouseY * 0.18 + smoothScroll * 0.25;

      for (var p = 0; p < edgePairs.length; p++) {
        var ep = edgePairs[p];
        ep.t = (ep.t + dt * ep.speed * speedBoost) % 1;
        packetMeshes[p].position.lerpVectors(ep.a, ep.b, ep.t);
      }

      // Starfield drift + warp feel on scroll
      starField.rotation.y = t * 0.018 - smoothMouseX * 0.12;
      starField.rotation.x = smoothMouseY * 0.08;
      starField.position.z = (smoothScroll * 28) % 30;

      // Camera 3D flight along scroll
      camera.position.x = smoothMouseX * 2.4;
      camera.position.y = 2.0 - smoothMouseY * 1.6 - smoothScroll * 5.2;
      camera.position.z = 34 - smoothScroll * 18;
      camera.rotation.z = -smoothMouseX * 0.025 + Math.sin(smoothScroll * Math.PI * 2) * 0.03;

      var targetFov = 58 + Math.min(state.scrollVelocity * 0.35, 9) + state.pulseBoost * 4;
      if (Math.abs(camera.fov - targetFov) > 0.05) {
        camera.fov += (targetFov - camera.fov) * 0.1;
        camera.updateProjectionMatrix();
      }

      renderer.render(scene, camera);
    }

    if (!reduceMotion) {
      animate();
    } else {
      renderer.render(scene, camera);
    }

    window.addEventListener("resize", function () {
      isMobile = window.innerWidth < 768;
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
    });
  }

  /* ---------------------------------------------------------
     4. SCROLL TELEMETRY (Progress bar, Velocity, Nav Spy)
  --------------------------------------------------------- */
  function initScrollTelemetry() {
    var bar = document.getElementById("scrollProgress");
    var nav = document.getElementById("siteNav");
    var depthEl = document.getElementById("hudDepth");
    var velEl = document.getElementById("hudVelocity");
    var navLinks = document.querySelectorAll(".nav__links a[data-nav]");
    var sections = [];

    navLinks.forEach(function (link) {
      var target = document.getElementById(link.getAttribute("data-nav"));
      if (target) sections.push({ id: target.id, el: target, link: link });
    });

    var lastScroll = window.scrollY || 0;
    var lastTime = performance.now();

    function onScroll() {
      var now = performance.now();
      var currentY = window.scrollY || 0;
      var maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      var pct = Math.min(1, Math.max(0, currentY / maxScroll));

      var dt = Math.max(8, now - lastTime);
      var rawVel = Math.abs(currentY - lastScroll) / dt * 16;
      state.scrollVelocity = Math.min(40, state.scrollVelocity * 0.5 + rawVel * 0.5);
      state.scrollY = currentY;
      state.scrollProgress = pct;

      lastScroll = currentY;
      lastTime = now;

      if (bar) bar.style.transform = "scaleX(" + pct.toFixed(4) + ")";
      if (nav) nav.classList.toggle("is-scrolled", currentY > 36);
      if (depthEl) depthEl.textContent = "DEPTH " + String(Math.round(pct * 100)).padStart(3, "0") + "%";

      // Active section spy
      var marker = currentY + window.innerHeight * 0.35;
      var activeId = "";
      for (var i = 0; i < sections.length; i++) {
        if (sections[i].el.offsetTop <= marker) activeId = sections[i].id;
      }
      sections.forEach(function (s) {
        s.link.classList.toggle("is-current", s.id === activeId);
      });
    }

    // Decay scroll velocity smoothly
    if (!reduceMotion) {
      setInterval(function () {
        state.scrollVelocity *= 0.85;
        if (state.scrollVelocity < 0.01) state.scrollVelocity = 0;
        if (velEl) velEl.textContent = "VEL " + (state.scrollVelocity * 0.25).toFixed(2);
      }, 60);
    }

    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
  }

  /* ---------------------------------------------------------
     5. HERO 3D MOUSE PARALLAX
  --------------------------------------------------------- */
  function initHeroParallax() {
    if (reduceMotion || !finePointer) return;
    var heroContent = document.getElementById("heroContent");
    if (!heroContent) return;

    var curX = 0, curY = 0;
    function tick() {
      requestAnimationFrame(tick);
      if (state.scrollY > window.innerHeight) return;
      curX += (state.mouseX - curX) * 0.08;
      curY += (state.mouseY - curY) * 0.08;
      heroContent.style.transform =
        "perspective(1100px) rotateY(" + (curX * 3.5).toFixed(2) + "deg) rotateX(" + (-curY * 2.5).toFixed(2) + "deg) translate3d(" + (-curX * 10).toFixed(1) + "px, " + (-curY * 8).toFixed(1) + "px, 0)";
    }
    tick();
  }

  /* ---------------------------------------------------------
     6. NAV: mobile burger
  --------------------------------------------------------- */
  function initNav() {
    var burger = document.getElementById("navBurger");
    var mobile = document.getElementById("navMobile");
    if (burger && mobile) {
      burger.addEventListener("click", function () {
        mobile.classList.toggle("is-open");
      });
      mobile.querySelectorAll("a").forEach(function (a) {
        a.addEventListener("click", function () { mobile.classList.remove("is-open"); });
      });
    }
  }

  /* ---------------------------------------------------------
     7. HUD CLOCK (IST) + LIVE COORDS
  --------------------------------------------------------- */
  function initHud() {
    var clockEl = document.getElementById("hudClock");
    if (clockEl) {
      function tick() {
        var now = new Date();
        var hh = String(now.getHours()).padStart(2, "0");
        var mm = String(now.getMinutes()).padStart(2, "0");
        var ss = String(now.getSeconds()).padStart(2, "0");
        clockEl.textContent = hh + ":" + mm + ":" + ss + " IST";
      }
      tick();
      setInterval(tick, 1000);
    }

    var coordsEl = document.getElementById("hudCoords");
    if (coordsEl && finePointer && !reduceMotion) {
      window.addEventListener("mousemove", function () {
        var lat = (14.2251 + state.mouseY * 0.012).toFixed(4);
        var lon = (76.4009 + state.mouseX * 0.018).toFixed(4);
        coordsEl.textContent = "LAT " + lat + " · LON " + lon;
      }, { passive: true });
    }
  }

  /* ---------------------------------------------------------
     8. SCROLL REVEAL + ANIMATED STAT COUNTERS
  --------------------------------------------------------- */
  function animateCounter(el) {
    var raw = (el.getAttribute("data-count") || el.textContent).trim();
    var match = raw.match(/^(\d+(?:\.\d+)?)(.*)$/);
    if (!match) return;

    var target = parseFloat(match[1]);
    var suffix = match[2] || "";
    var decimals = (match[1].split(".")[1] || "").length;
    var duration = 1100;
    var start = performance.now();

    function frame(now) {
      var p = Math.min(1, (now - start) / duration);
      var eased = 1 - Math.pow(1 - p, 3);
      var val = (target * eased).toFixed(decimals);
      el.textContent = val + suffix;
      if (p < 1) requestAnimationFrame(frame);
      else el.textContent = raw;
    }
    requestAnimationFrame(frame);
  }

  function initReveal() {
    var targets = document.querySelectorAll(
      ".about-grid, .skill-group, .project-card, .timeline-item, .edu-cert-grid > div, .contact-grid, .stats-strip"
    );
    targets.forEach(function (el) { el.setAttribute("data-reveal", ""); });

    if (reduceMotion || !("IntersectionObserver" in window)) {
      targets.forEach(function (el) { el.classList.add("is-visible", "is-revealed"); });
      return;
    }

    var io = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            var target = entry.target;
            target.classList.add("is-visible");
            if (target.classList.contains("stats-strip")) {
              target.querySelectorAll("[data-count]").forEach(animateCounter);
            }
            setTimeout(function () {
              target.classList.add("is-revealed");
            }, 1050);
            io.unobserve(target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -50px 0px" }
    );
    targets.forEach(function (el) { io.observe(el); });
  }

  /* ---------------------------------------------------------
     9. DAMPED 3D HOLOGRAPHIC TILT + CURSOR GLARE
  --------------------------------------------------------- */
  function initTilt() {
    if (reduceMotion || !finePointer) return;

    var els = document.querySelectorAll("[data-tilt], #aboutPortrait .about-portrait__frame");
    els.forEach(function (el) {
      var maxTilt = el.classList.contains("about-portrait__frame") ? 11 : 9;
      var targetRX = 0, targetRY = 0, targetZ = 0;
      var curRX = 0, curRY = 0, curZ = 0;
      var hovering = false;
      var rafId = null;

      function update() {
        curRX += (targetRX - curRX) * 0.14;
        curRY += (targetRY - curRY) * 0.14;
        curZ += (targetZ - curZ) * 0.14;
        el.style.transform =
          "perspective(1000px) rotateX(" + curRX.toFixed(2) + "deg) rotateY(" + curRY.toFixed(2) + "deg) translateZ(" + curZ.toFixed(1) + "px)";

        if (hovering || Math.abs(curRX) > 0.05 || Math.abs(curRY) > 0.05 || Math.abs(curZ) > 0.1) {
          rafId = requestAnimationFrame(update);
        } else {
          el.style.transform = "";
          rafId = null;
        }
      }

      el.addEventListener("mousemove", function (e) {
        var rect = el.getBoundingClientRect();
        var px = (e.clientX - rect.left) / rect.width;
        var py = (e.clientY - rect.top) / rect.height;
        targetRY = (px - 0.5) * maxTilt * 2;
        targetRX = -(py - 0.5) * maxTilt * 2;
        targetZ = 14;
        el.style.setProperty("--mx", (px * 100).toFixed(1) + "%");
        el.style.setProperty("--my", (py * 100).toFixed(1) + "%");
        if (!hovering) {
          hovering = true;
          if (!rafId) rafId = requestAnimationFrame(update);
        }
      });

      el.addEventListener("mouseleave", function () {
        hovering = false;
        targetRX = 0;
        targetRY = 0;
        targetZ = 0;
        if (!rafId) rafId = requestAnimationFrame(update);
      });
    });
  }

  /* ---------------------------------------------------------
     10. MAGNETIC BUTTONS
  --------------------------------------------------------- */
  function initMagnetic() {
    if (reduceMotion || !finePointer) return;
    document.querySelectorAll("[data-magnetic]").forEach(function (btn) {
      btn.addEventListener("mousemove", function (e) {
        var rect = btn.getBoundingClientRect();
        var dx = (e.clientX - (rect.left + rect.width / 2)) * 0.24;
        var dy = (e.clientY - (rect.top + rect.height / 2)) * 0.24;
        btn.style.transform = "translate3d(" + dx.toFixed(1) + "px, " + dy.toFixed(1) + "px, 0)";
      });
      btn.addEventListener("mouseleave", function () {
        btn.style.transform = "";
      });
    });
  }

  /* ---------------------------------------------------------
     11. DUAL-RING HUD CURSOR
  --------------------------------------------------------- */
  function initCursor() {
    var dot = document.getElementById("cursorDot");
    var ring = document.getElementById("cursorRing");
    if (!dot || !finePointer) return;

    var rx = state.clientX, ry = state.clientY;
    var visible = false;

    window.addEventListener("mousemove", function (e) {
      dot.style.left = e.clientX + "px";
      dot.style.top = e.clientY + "px";
      if (!visible) {
        visible = true;
        dot.classList.add("is-visible");
        if (ring) ring.classList.add("is-visible");
      }
    }, { passive: true });

    document.addEventListener("mouseleave", function () {
      visible = false;
      dot.classList.remove("is-visible");
      if (ring) ring.classList.remove("is-visible");
    });

    if (ring && !reduceMotion) {
      function follow() {
        requestAnimationFrame(follow);
        rx += (state.clientX - rx) * 0.18;
        ry += (state.clientY - ry) * 0.18;
        ring.style.left = rx.toFixed(1) + "px";
        ring.style.top = ry.toFixed(1) + "px";
      }
      follow();
    }

    document.querySelectorAll("a, button, .project-card, .chip, .stat-cell").forEach(function (el) {
      el.addEventListener("mouseenter", function () {
        dot.classList.add("is-active");
        if (ring) ring.classList.add("is-active");
      });
      el.addEventListener("mouseleave", function () {
        dot.classList.remove("is-active");
        if (ring) ring.classList.remove("is-active");
      });
    });
  }

  /* ---------------------------------------------------------
     12. CONTACT FORM — AJAX submit
  --------------------------------------------------------- */
  function getCookie(name) {
    var value = "; " + document.cookie;
    var parts = value.split("; " + name + "=");
    if (parts.length === 2) return parts.pop().split(";").shift();
    return "";
  }

  function initContactForm() {
    var form = document.getElementById("contactForm");
    var status = document.getElementById("formStatus");
    if (!form) return;

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var submitBtn = form.querySelector(".contact-form__submit");
      var label = submitBtn.querySelector(".btn-label");
      var originalLabel = label.textContent;

      status.textContent = "";
      status.className = "contact-form__status";
      label.textContent = "Sending…";
      submitBtn.disabled = true;

      var payload = {
        name: form.name.value,
        email: form.email.value,
        project_type: form.project_type.value,
        message: form.message.value,
      };

      fetch(window.CONTACT_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-CSRFToken": getCookie("csrftoken"),
        },
        body: JSON.stringify(payload),
      })
        .then(function (res) { return res.json().then(function (data) { return { ok: res.ok, data: data }; }); })
        .then(function (result) {
          if (result.ok && result.data.ok) {
            status.textContent = result.data.detail || "Message sent.";
            status.classList.add("is-ok");
            form.reset();
          } else {
            status.textContent = (result.data && result.data.error) || "Something went wrong.";
            status.classList.add("is-error");
          }
        })
        .catch(function () {
          status.textContent = "Network error — please email me directly.";
          status.classList.add("is-error");
        })
        .finally(function () {
          label.textContent = originalLabel;
          submitBtn.disabled = false;
        });
    });
  }

  /* ---------------------------------------------------------
     INIT
  --------------------------------------------------------- */
  document.addEventListener("DOMContentLoaded", function () {
    document.getElementById("year").textContent = new Date().getFullYear();
    initPreloader();
    initWorld3D();
    initScrollTelemetry();
    initHeroParallax();
    initNav();
    initHud();
    initReveal();
    initTilt();
    initMagnetic();
    initCursor();
    initContactForm();
  });
})();
