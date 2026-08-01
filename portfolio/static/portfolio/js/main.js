(function () {
  "use strict";

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------------------------------------------------------
     1. HERO 3D NODE NETWORK (three.js)
     A mouse-reactive network of connected nodes — the visual
     stand-in for "real-time systems" (IoT/MQTT dashboards,
     multiplayer/game networking) that this developer builds.
  --------------------------------------------------------- */
  function initHero3D() {
    var canvas = document.getElementById("heroCanvas");
    if (!canvas || typeof THREE === "undefined") return;

    var scene = new THREE.Scene();
    var camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 1000);
    camera.position.z = 34;

    var renderer = new THREE.WebGLRenderer({ canvas: canvas, antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(window.innerWidth, window.innerHeight);

    var GROUP_COUNT = window.innerWidth < 700 ? 46 : 90;
    var group = new THREE.Group();
    scene.add(group);

    var nodePositions = [];
    var radius = 20;
    for (var i = 0; i < GROUP_COUNT; i++) {
      var theta = Math.random() * Math.PI * 2;
      var phi = Math.acos((Math.random() * 2) - 1);
      var r = radius * (0.55 + Math.random() * 0.5);
      var x = r * Math.sin(phi) * Math.cos(theta);
      var y = r * Math.sin(phi) * Math.sin(theta) * 0.6;
      var z = r * Math.cos(phi);
      nodePositions.push(new THREE.Vector3(x, y, z));
    }

    var nodeGeo = new THREE.SphereGeometry(0.16, 8, 8);
    var nodeMatMain = new THREE.MeshBasicMaterial({ color: 0x22e6c0, transparent: true, opacity: 0.9 });
    var nodeMatWarm = new THREE.MeshBasicMaterial({ color: 0xff8a3d, transparent: true, opacity: 0.7 });

    nodePositions.forEach(function (pos, idx) {
      var mat = idx % 11 === 0 ? nodeMatWarm : nodeMatMain;
      var mesh = new THREE.Mesh(nodeGeo, mat);
      mesh.position.copy(pos);
      group.add(mesh);
    });

    // connect nearby nodes with thin lines
    var lineMat = new THREE.LineBasicMaterial({ color: 0x22e6c0, transparent: true, opacity: 0.14 });
    var linePositions = [];
    var maxDist = 9.5;
    for (var a = 0; a < nodePositions.length; a++) {
      for (var b = a + 1; b < nodePositions.length; b++) {
        if (nodePositions[a].distanceTo(nodePositions[b]) < maxDist) {
          linePositions.push(nodePositions[a].x, nodePositions[a].y, nodePositions[a].z);
          linePositions.push(nodePositions[b].x, nodePositions[b].y, nodePositions[b].z);
        }
      }
    }
    var lineGeo = new THREE.BufferGeometry();
    lineGeo.setAttribute("position", new THREE.Float32BufferAttribute(linePositions, 3));
    var lines = new THREE.LineSegments(lineGeo, lineMat);
    group.add(lines);

    var mouseX = 0, mouseY = 0, targetRotX = 0, targetRotY = 0;
    window.addEventListener("mousemove", function (e) {
      mouseX = (e.clientX / window.innerWidth) * 2 - 1;
      mouseY = (e.clientY / window.innerHeight) * 2 - 1;
    });

    var clock = new THREE.Clock();
    function animate() {
      requestAnimationFrame(animate);
      var t = clock.getElapsedTime();
      targetRotY += ((mouseX * 0.4) - targetRotY) * 0.03;
      targetRotX += ((-mouseY * 0.25) - targetRotX) * 0.03;
      group.rotation.y = t * 0.045 + targetRotY;
      group.rotation.x = targetRotX;
      renderer.render(scene, camera);
    }

    if (!reduceMotion) {
      animate();
    } else {
      renderer.render(scene, camera);
    }

    window.addEventListener("resize", function () {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
    });
  }

  /* ---------------------------------------------------------
     2. NAV: scroll shadow, mobile burger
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
     3. HUD CLOCK (IST) + coordinate flicker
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
  }

  /* ---------------------------------------------------------
     4. SCROLL REVEAL
  --------------------------------------------------------- */
  function initReveal() {
    var targets = document.querySelectorAll(
      ".about-grid, .skill-group, .project-card, .timeline-item, .edu-cert-grid > div, .contact-grid, .stats-strip"
    );
    targets.forEach(function (el) { el.setAttribute("data-reveal", ""); });

    if (reduceMotion || !("IntersectionObserver" in window)) {
      targets.forEach(function (el) { el.classList.add("is-visible"); });
      return;
    }

    var io = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -60px 0px" }
    );
    targets.forEach(function (el) { io.observe(el); });
  }

  /* ---------------------------------------------------------
     5. 3D TILT — project cards + portrait
  --------------------------------------------------------- */
  function initTilt() {
    if (reduceMotion || !window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;

    var els = document.querySelectorAll("[data-tilt], #aboutPortrait .about-portrait__frame");
    els.forEach(function (el) {
      var maxTilt = 8;
      el.addEventListener("mousemove", function (e) {
        var rect = el.getBoundingClientRect();
        var px = (e.clientX - rect.left) / rect.width - 0.5;
        var py = (e.clientY - rect.top) / rect.height - 0.5;
        var rotY = px * maxTilt * 2;
        var rotX = -py * maxTilt * 2;
        el.style.transform = "perspective(900px) rotateX(" + rotX + "deg) rotateY(" + rotY + "deg) translateZ(6px)";
      });
      el.addEventListener("mouseleave", function () {
        el.style.transform = "perspective(900px) rotateX(0deg) rotateY(0deg) translateZ(0)";
      });
    });
  }

  /* ---------------------------------------------------------
     6. CUSTOM CURSOR DOT
  --------------------------------------------------------- */
  function initCursor() {
    var dot = document.getElementById("cursorDot");
    if (!dot || !window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;

    window.addEventListener("mousemove", function (e) {
      dot.style.left = e.clientX + "px";
      dot.style.top = e.clientY + "px";
      dot.classList.add("is-visible");
    });
    document.addEventListener("mouseleave", function () { dot.classList.remove("is-visible"); });

    document.querySelectorAll("a, button, .project-card, .chip").forEach(function (el) {
      el.addEventListener("mouseenter", function () { dot.classList.add("is-active"); });
      el.addEventListener("mouseleave", function () { dot.classList.remove("is-active"); });
    });
  }

  /* ---------------------------------------------------------
     7. CONTACT FORM — AJAX submit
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
    initHero3D();
    initNav();
    initHud();
    initReveal();
    initTilt();
    initCursor();
    initContactForm();
  });
})();
