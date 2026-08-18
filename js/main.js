/* Wake Up — interactions du site vitrine */
(function () {
  "use strict";

  /* ═══ LIEN DE TÉLÉCHARGEMENT APK ═══════════════════════════════
     Un seul endroit à modifier quand tu publies une nouvelle version.
     Format GitHub Releases : .../releases/latest/download/<fichier>
     (crée un repo PUBLIC "wake-up-site" et publie l'APK dedans —
     voir site/README.md) */
  var APK_URL =
    "https://github.com/aliceicee0-tech/wake-up-site/releases/latest/download/wake-up.apk";

  document.querySelectorAll(".js-download").forEach(function (a) {
    a.setAttribute("href", APK_URL);
    a.setAttribute("rel", "nofollow");
  });

  /* Navigation : fond verre au scroll */
  var nav = document.getElementById("nav");
  function onScroll() {
    nav.classList.toggle("scrolled", window.scrollY > 24);
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* Menu mobile */
  var burger = document.getElementById("nav-burger");
  var links = document.getElementById("nav-links");
  if (burger && links) {
    burger.addEventListener("click", function () {
      var open = links.classList.toggle("open");
      burger.classList.toggle("open", open);
      burger.setAttribute("aria-expanded", String(open));
    });
    links.querySelectorAll("a").forEach(function (a) {
      a.addEventListener("click", function () {
        links.classList.remove("open");
        burger.classList.remove("open");
        burger.setAttribute("aria-expanded", "false");
      });
    });
  }

  /* Apparition au défilement */
  var revealEls = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (en) {
          if (en.isIntersecting) {
            en.target.classList.add("visible");
            io.unobserve(en.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
    );
    revealEls.forEach(function (el) { io.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add("visible"); });
  }

  /* FAQ : un seul bloc ouvert à la fois */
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

  /* Année du pied de page */
  var year = document.getElementById("year");
  if (year) year.textContent = String(new Date().getFullYear());
})();
