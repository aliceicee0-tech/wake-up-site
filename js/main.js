/* Early (wakeuperly.com) — Compagnon interactif, simulateur ML Kit, carrousel & démo Réflexe Éclair */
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

  /* Compagnon interactif (Piou, Mochi, Bambou, Noisette) + 6 couleurs d'accentuation */
  var SPECIES_SVG = {
    chick: {
      name: "Piou",
      svg:
        '<svg width="96" height="96" viewBox="0 0 120 120" fill="none">' +
        '<ellipse cx="60" cy="108" rx="30" ry="6" fill="rgba(20,20,22,0.08)"/>' +
        '<path d="M52 24 C50 15 56 12 60 19 C63 11 70 12 68 23" fill="#F59E0B"/>' +
        '<circle cx="60" cy="64" r="36" fill="#FDE047"/>' +
        '<ellipse cx="26" cy="68" rx="7" ry="13" transform="rotate(14 26 68)" fill="#FACC15"/>' +
        '<ellipse cx="94" cy="68" rx="7" ry="13" transform="rotate(-14 94 68)" fill="#FACC15"/>' +
        '<circle cx="48" cy="59" r="4" fill="#141416"/><circle cx="72" cy="59" r="4" fill="#141416"/>' +
        '<circle cx="40" cy="66" r="4.5" fill="#FB7185" opacity="0.45"/><circle cx="80" cy="66" r="4.5" fill="#FB7185" opacity="0.45"/>' +
        '<path d="M54 66 Q60 72 66 66 Q60 60 54 66 Z" fill="#F97316"/>' +
        '<path d="M46 99 L42 106 M46 99 L50 106 M74 99 L70 106 M74 99 L78 106" stroke="#EA580C" stroke-width="4" stroke-linecap="round"/></svg>',
    },
    cat: {
      name: "Mochi",
      svg:
        '<svg width="96" height="96" viewBox="0 0 120 120" fill="none">' +
        '<ellipse cx="60" cy="108" rx="30" ry="6" fill="rgba(20,20,22,0.08)"/>' +
        '<path d="M29 49 L35 20 L55 37 Z" fill="#FED7AA"/><path d="M91 49 L85 20 L65 37 Z" fill="#FED7AA"/>' +
        '<circle cx="60" cy="66" r="35" fill="#FFEDD5"/>' +
        '<circle cx="48" cy="62" r="4" fill="#141416"/><circle cx="72" cy="62" r="4" fill="#141416"/>' +
        '<path d="M54 70 Q60 76 66 70" stroke="#141416" stroke-width="2.6" stroke-linecap="round"/>' +
        '<circle cx="60" cy="67" r="3" fill="#FB7185"/></svg>',
    },
    panda: {
      name: "Bambou",
      svg:
        '<svg width="96" height="96" viewBox="0 0 120 120" fill="none">' +
        '<ellipse cx="60" cy="108" rx="30" ry="6" fill="rgba(20,20,22,0.08)"/>' +
        '<circle cx="33" cy="34" r="12" fill="#1E1E22"/><circle cx="87" cy="34" r="12" fill="#1E1E22"/>' +
        '<circle cx="60" cy="66" r="35" fill="#FFFFFF" stroke="#E5E1D8" stroke-width="2"/>' +
        '<ellipse cx="46" cy="60" rx="8" ry="10" transform="rotate(-14 46 60)" fill="#1E1E22"/>' +
        '<ellipse cx="74" cy="60" rx="8" ry="10" transform="rotate(14 74 60)" fill="#1E1E22"/>' +
        '<circle cx="46" cy="59" r="3" fill="#FFFFFF"/><circle cx="74" cy="59" r="3" fill="#FFFFFF"/>' +
        '<ellipse cx="60" cy="70" rx="4.5" ry="3" fill="#141416"/></svg>',
    },
    rabbit: {
      name: "Noisette",
      svg:
        '<svg width="96" height="96" viewBox="0 0 120 120" fill="none">' +
        '<ellipse cx="60" cy="108" rx="30" ry="6" fill="rgba(20,20,22,0.08)"/>' +
        '<ellipse cx="45" cy="27" rx="8" ry="22" transform="rotate(-8 45 27)" fill="#F3E8E2"/>' +
        '<ellipse cx="75" cy="27" rx="8" ry="22" transform="rotate(8 75 27)" fill="#F3E8E2"/>' +
        '<circle cx="60" cy="70" r="32" fill="#F9F4F0"/>' +
        '<circle cx="48" cy="66" r="4" fill="#141416"/><circle cx="72" cy="66" r="4" fill="#141416"/>' +
        '<ellipse cx="60" cy="74" rx="4" ry="3" fill="#FB7185"/></svg>',
    },
  };

  var svgSlot = document.getElementById("companion-svg-slot");
  var msgSlot = document.getElementById("companion-msg");
  var orb = document.getElementById("companion-orb");
  var currentSpecies = "chick";

  function renderCompanion(speciesKey) {
    var spec = SPECIES_SVG[speciesKey] || SPECIES_SVG.chick;
    currentSpecies = speciesKey;
    if (svgSlot) svgSlot.innerHTML = spec.svg;
    if (msgSlot) msgSlot.textContent = "Touche " + spec.name + " !";
  }

  renderCompanion("chick");

  document.querySelectorAll(".chip-btn[data-species]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      document.querySelectorAll(".chip-btn[data-species]").forEach(function (b) {
        b.classList.remove("is-selected");
      });
      btn.classList.add("is-selected");
      renderCompanion(btn.getAttribute("data-species") || "chick");
    });
  });

  if (orb) {
    var MESSAGES = [
      "Prêt pour demain matin !",
      "+10 graines au prochain réveil",
      "Scanne une cuillère vite !",
      "Content de te voir debout !",
    ];
    var msgIdx = 0;
    orb.addEventListener("click", function () {
      var spec = SPECIES_SVG[currentSpecies] || SPECIES_SVG.chick;
      msgIdx = (msgIdx + 1) % MESSAGES.length;
      if (msgSlot) msgSlot.textContent = spec.name + " : " + MESSAGES[msgIdx];
    });
  }

  document.querySelectorAll(".swatch-dot[data-color]").forEach(function (dot) {
    dot.addEventListener("click", function () {
      var color = dot.getAttribute("data-color") || "#141416";
      document.documentElement.style.setProperty("--accent", color);
      document.querySelectorAll(".swatch-dot").forEach(function (d) {
        d.classList.remove("is-selected");
      });
      dot.classList.add("is-selected");
    });
  });

  /* Simulateur d'objet Google ML Kit */
  var scanPrompt = document.getElementById("scan-prompt-title");
  var scanDetected = document.getElementById("scan-detected-label");
  document.querySelectorAll(".scan-obj-btn").forEach(function (btn) {
    btn.addEventListener("click", function () {
      document.querySelectorAll(".scan-obj-btn").forEach(function (b) {
        b.classList.remove("is-active");
      });
      btn.classList.add("is-active");
      if (scanPrompt) {
        scanPrompt.textContent =
          "Trouve et scanne " + (btn.getAttribute("data-prompt") || "un objet");
      }
      if (scanDetected) {
        scanDetected.textContent = btn.getAttribute("data-ml") || "ML Kit : Détecté ✓";
        scanDetected.style.color = "#86EFAC";
      }
    });
  });

  /* Galerie Play Store + Lightbox captures */
  var SCREENS = [
    {
      src: "assets/screens/01-accueil.png",
      title: "1 · Accueil & Réveils",
      caption: "Prochain réveil 06:30, mission du jour et statut de Piou en un coup d'œil.",
    },
    {
      src: "assets/screens/02-nouveau-reveil.png",
      title: "2 · Nouveau réveil",
      caption: "Sélecteur d'heure tactile, jours de répétition et mission anti-snooze.",
    },
    {
      src: "assets/screens/03-reveil-en-cours.png",
      title: "3 · Réveil en cours",
      caption: "Trouve et scanne l'objet du jour pour couper l'alarme. Le report est désactivé.",
    },
    {
      src: "assets/screens/04-bilan.png",
      title: "4 · Ton bilan",
      caption: "Série de 12 jours, +10 graines pour Piou, graphique 7 jours et lever moyen à 6:34.",
    },
    {
      src: "assets/screens/05-compagnon.png",
      title: "5 · Compagnon Piou",
      caption: "48 graines, Poussin niveau 4, jauges Énergie / Humeur / Faim et actions quotidiennes.",
    },
    {
      src: "assets/screens/06-personnaliser.png",
      title: "6 · Personnaliser",
      caption: "Renomme ton compagnon, choisis Poussin, Chat, Panda ou Lapin et tes 6 couleurs.",
    },
  ];

  var storeTrack = document.getElementById("store-track");
  var storePrev = document.getElementById("store-prev");
  var storeNext = document.getElementById("store-next");
  if (storeTrack && storePrev && storeNext) {
    storePrev.addEventListener("click", function () {
      storeTrack.scrollBy({ left: -240, behavior: "smooth" });
    });
    storeNext.addEventListener("click", function () {
      storeTrack.scrollBy({ left: 240, behavior: "smooth" });
    });
  }

  var lightbox = document.getElementById("store-lightbox");
  var lightboxImg = document.getElementById("lightbox-img");
  var lightboxTitle = document.getElementById("lightbox-title");
  var lightboxCounter = document.getElementById("lightbox-counter");
  var lightboxCaption = document.getElementById("lightbox-caption");
  var lightboxClose = document.getElementById("lightbox-close");
  var lightboxPrev = document.getElementById("lightbox-prev");
  var lightboxNext = document.getElementById("lightbox-next");
  var currentScreenIdx = 0;
  var lastFocusedEl = null;

  function showScreen(index) {
    currentScreenIdx = (index + SCREENS.length) % SCREENS.length;
    var item = SCREENS[currentScreenIdx];
    if (lightboxImg) {
      lightboxImg.src = item.src;
      lightboxImg.alt = item.title + " — " + item.caption;
    }
    if (lightboxTitle) lightboxTitle.textContent = item.title;
    if (lightboxCounter) lightboxCounter.textContent = (currentScreenIdx + 1) + " / " + SCREENS.length;
    if (lightboxCaption) lightboxCaption.textContent = item.caption;
  }

  function openLightbox(index, triggerEl) {
    if (!lightbox) return;
    lastFocusedEl = triggerEl || document.activeElement;
    showScreen(index);
    lightbox.hidden = false;
    document.body.style.overflow = "hidden";
    if (lightboxClose) lightboxClose.focus();
  }

  function closeLightbox() {
    if (!lightbox || lightbox.hidden) return;
    lightbox.hidden = true;
    document.body.style.overflow = "";
    if (lastFocusedEl && typeof lastFocusedEl.focus === "function") {
      lastFocusedEl.focus();
    }
  }

  document.querySelectorAll("[data-screen-index]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var idx = parseInt(btn.getAttribute("data-screen-index") || "0", 10);
      openLightbox(isNaN(idx) ? 0 : idx, btn);
    });
  });

  if (lightbox) {
    lightbox.querySelectorAll("[data-lightbox-close]").forEach(function (el) {
      el.addEventListener("click", closeLightbox);
    });
    if (lightboxClose) lightboxClose.addEventListener("click", closeLightbox);
    if (lightboxPrev) {
      lightboxPrev.addEventListener("click", function () {
        showScreen(currentScreenIdx - 1);
      });
    }
    if (lightboxNext) {
      lightboxNext.addEventListener("click", function () {
        showScreen(currentScreenIdx + 1);
      });
    }
    document.addEventListener("keydown", function (e) {
      if (lightbox.hidden) return;
      if (e.key === "Escape") closeLightbox();
      else if (e.key === "ArrowLeft") showScreen(currentScreenIdx - 1);
      else if (e.key === "ArrowRight") showScreen(currentScreenIdx + 1);
    });
  }

  /* Carousel Guide des missions */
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
    var BTN_SIZE = 56;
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
        barEl.style.background = hits >= TARGET_HITS ? "#4F8C67" : "#E85D3F";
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
            "Alarme coupée ! Piou est réveillé · Moyenne : " + avg + " ms.";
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
      var h = arena.clientHeight || 210;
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
        '<circle class="fuse" cx="35" cy="35" r="30" fill="none" stroke="#FBBF24" stroke-width="4" ' +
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
