/* Wake Up (wakeuperly.com) — Navigation, carousel défis & démo Réflexe Éclair */
(function () {
  "use strict";

  var APK_URL =
    "https://github.com/aliceicee0-tech/wake-up-site/releases/latest/download/wake-up.apk";

  document.querySelectorAll(".js-download").forEach(function (a) {
    a.setAttribute("href", APK_URL);
    a.setAttribute("rel", "nofollow");
  });

  /* Menu mobile */
  var burger = document.getElementById("nav-burger");
  var menu = document.getElementById("mobile-menu");
  if (burger && menu) {
    burger.addEventListener("click", function () {
      var willOpen = menu.hidden;
      menu.hidden = !willOpen;
      burger.classList.toggle("open", willOpen);
      burger.setAttribute("aria-expanded", String(willOpen));
    });
    menu.querySelectorAll("a").forEach(function (a) {
      a.addEventListener("click", function () {
        menu.hidden = true;
        burger.classList.remove("open");
        burger.setAttribute("aria-expanded", "false");
      });
    });
  }

  /* Carousel Guide des défis */
  var track = document.getElementById("guide-track");
  var prevBtn = document.getElementById("guide-prev");
  var nextBtn = document.getElementById("guide-next");
  if (track && prevBtn && nextBtn) {
    prevBtn.addEventListener("click", function () {
      track.scrollBy({ left: -340, behavior: "smooth" });
    });
    nextBtn.addEventListener("click", function () {
      track.scrollBy({ left: 340, behavior: "smooth" });
    });
  }

  /* Démo jouable : Réflexe Éclair */
  var arena = document.getElementById("demo-arena");
  var overlay = document.getElementById("demo-overlay");
  var overlayText = document.getElementById("demo-overlay-text");
  var startBtn = document.getElementById("demo-start");
  var hitsEl = document.getElementById("demo-hits");
  var msEl = document.getElementById("demo-ms");
  var barEl = document.getElementById("demo-bar");
  var livesEl = document.getElementById("demo-lives");
  var statusEl = document.getElementById("demo-status-line");

  if (arena && overlay && startBtn) {
    var TARGET_HITS = 5;
    var MAX_MISSES = 3;
    var BASE_WINDOW = 700;
    var BTN_SIZE = 58;
    var PAD = 14;

    var hits = 0;
    var misses = 0;
    var times = [];
    var playing = false;
    var spawnTimer = null;
    var expireTimer = null;
    var activeTarget = null;

    function clearDemoTimers() {
      if (spawnTimer) { clearTimeout(spawnTimer); spawnTimer = null; }
      if (expireTimer) { clearTimeout(expireTimer); expireTimer = null; }
    }

    function removeActiveTarget() {
      if (activeTarget && activeTarget.parentNode) {
        activeTarget.parentNode.removeChild(activeTarget);
      }
      activeTarget = null;
    }

    function renderHud() {
      if (hitsEl) hitsEl.textContent = String(hits);
      if (barEl) {
        barEl.style.width = Math.round((hits / TARGET_HITS) * 100) + "%";
        barEl.style.background = hits >= TARGET_HITS ? "#10B981" : "#FF5A1F";
      }
      if (livesEl) {
        var pips = livesEl.querySelectorAll(".life-pip");
        pips.forEach(function (pip, i) {
          pip.classList.toggle("lost", i >= MAX_MISSES - misses);
        });
      }
    }

    function endDemo(won) {
      playing = false;
      clearDemoTimers();
      removeActiveTarget();
      overlay.hidden = false;
      if (won) {
        var avg = times.length
          ? Math.round(times.reduce(function (a, b) { return a + b; }, 0) / times.length)
          : 0;
        if (overlayText) {
          overlayText.textContent =
            "Alarme coupée ! Moyenne : " + avg + " ms sur " + TARGET_HITS + " cibles.";
        }
        if (statusEl) statusEl.textContent = "Victoire · " + avg + " ms";
        startBtn.textContent = "Rejouer";
      } else {
        if (overlayText) {
          overlayText.textContent =
            "Trop lent — l'alarme continue de sonner jusqu'à la victoire.";
        }
        if (statusEl) statusEl.textContent = "Échec · L'alarme sonne encore";
        startBtn.textContent = "Réessayer";
      }
    }

    function spawnTarget() {
      if (!playing) return;
      removeActiveTarget();

      var w = arena.clientWidth || 260;
      var h = arena.clientHeight || 220;
      var x = PAD + Math.random() * Math.max(10, w - BTN_SIZE - PAD * 2);
      var y = PAD + Math.random() * Math.max(10, h - BTN_SIZE - PAD * 2);
      var windowMs = Math.max(460, Math.round(BASE_WINDOW * (1 - (hits / TARGET_HITS) * 0.22)));
      var spawnedAt = performance.now();

      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "demo-target";
      btn.setAttribute("aria-label", "Attraper la cible éclair");
      btn.style.left = Math.round(x) + "px";
      btn.style.top = Math.round(y) + "px";

      var circ = 2 * Math.PI * 30;
      btn.innerHTML =
        '<svg class="ring" viewBox="0 0 70 70" aria-hidden="true">' +
        '<circle cx="35" cy="35" r="30" fill="none" stroke="rgba(255,255,255,0.22)" stroke-width="4"/>' +
        '<circle class="fuse" cx="35" cy="35" r="30" fill="none" stroke="#FF8547" stroke-width="4" ' +
        'stroke-dasharray="' + circ + '" stroke-dashoffset="0" stroke-linecap="round"/></svg>' +
        '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">' +
        '<path d="M13 2 4.5 13.5H12L11 22l8.5-11.5H12L13 2z" stroke="#fff" stroke-width="2" stroke-linejoin="round"/></svg>';

      arena.appendChild(btn);
      activeTarget = btn;

      var fuse = btn.querySelector(".fuse");
      if (fuse) {
        fuse.style.transition = "stroke-dashoffset " + windowMs + "ms linear";
        requestAnimationFrame(function () {
          fuse.style.strokeDashoffset = String(circ);
        });
      }

      btn.addEventListener("pointerdown", function (e) {
        e.preventDefault();
        if (!playing || activeTarget !== btn) return;
        clearTimeout(expireTimer);
        var dt = Math.max(1, Math.round(performance.now() - spawnedAt));
        times.push(dt);
        hits += 1;
        if (msEl) msEl.textContent = dt + " ms";
        if (statusEl) statusEl.textContent = "Touché en " + dt + " ms !";
        removeActiveTarget();
        renderHud();
        if (hits >= TARGET_HITS) {
          endDemo(true);
          return;
        }
        spawnTimer = setTimeout(spawnTarget, 170 + Math.random() * 180);
      });

      expireTimer = setTimeout(function () {
        if (!playing || activeTarget !== btn) return;
        removeActiveTarget();
        misses += 1;
        arena.classList.add("miss-flash");
        setTimeout(function () { arena.classList.remove("miss-flash"); }, 300);
        if (statusEl) statusEl.textContent = "Trop lent ! L'alarme continue…";
        renderHud();
        if (misses >= MAX_MISSES) {
          endDemo(false);
          return;
        }
        spawnTimer = setTimeout(spawnTarget, 240);
      }, windowMs);
    }

    startBtn.addEventListener("click", function () {
      hits = 0;
      misses = 0;
      times = [];
      playing = true;
      overlay.hidden = true;
      if (msEl) msEl.textContent = BASE_WINDOW + " ms";
      if (statusEl) statusEl.textContent = "En cours — attrape 5 cibles";
      renderHud();
      spawnTimer = setTimeout(spawnTarget, 240);
    });
  }

  /* FAQ : un seul item ouvert à la fois */
  var faqs = document.querySelectorAll(".faq-item");
  faqs.forEach(function (d) {
    d.addEventListener("toggle", function () {
      if (d.open) {
        faqs.forEach(function (o) {
          if (o !== d) o.open = false;
        });
      }
    });
  });

  var year = document.getElementById("year");
  if (year) year.textContent = String(new Date().getFullYear());
})();
