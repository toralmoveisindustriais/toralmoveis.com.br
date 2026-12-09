/* Toral — interactions: header, Redes popover, mobile nav, reveal, FAQ, lightbox, active nav */
(function () {
  "use strict";

  /* Header background on scroll + barra de progresso + parallax do hero */
  var header = document.querySelector(".site-header");
  var progress = document.getElementById("scroll-progress");
  var heroContent = document.getElementById("hero-content");
  var heroSection = document.querySelector(".hero");
  var scrollQueued = false;
  function onScroll() {
    if (scrollQueued) return;
    scrollQueued = true;
    requestAnimationFrame(function () {
      scrollQueued = false;
      var y = window.scrollY;
      if (header) header.classList.toggle("scrolled", y > 24);
      if (progress) {
        var max = document.documentElement.scrollHeight - window.innerHeight;
        progress.style.width = (max > 0 ? (y / max) * 100 : 0) + "%";
      }
      if (heroContent && heroSection && y < window.innerHeight) {
        heroContent.style.transform = "translateY(" + (y * 0.28) + "px)";
        heroContent.style.opacity = Math.max(0, 1 - y / (window.innerHeight * 0.75));
      }
      if (typeof toTop !== "undefined" && toTop) toTop.classList.toggle("visible", y > 600);
    });
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* Brasas subindo no hero (fogo / yakisugi) — canvas, pausa fora da tela */
  var canvas = document.getElementById("hero-canvas");
  if (canvas && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    var ctx = canvas.getContext("2d");
    var embers = [];
    var emberRunning = true;
    var emberVisible = true;
    var COLORS = ["255,122,60", "255,179,122", "160,58,36", "255,200,120"];
    function sizeCanvas() {
      var dpr = Math.min(window.devicePixelRatio || 1, window.innerWidth < 768 ? 1.5 : 2);
      canvas.width = canvas.offsetWidth * dpr;
      canvas.height = canvas.offsetHeight * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    function newEmber(anywhere) {
      return {
        x: Math.random() * canvas.offsetWidth,
        y: anywhere ? Math.random() * canvas.offsetHeight : canvas.offsetHeight + 8,
        r: 0.8 + Math.random() * 2.6,
        vy: 0.25 + Math.random() * 0.85,
        sway: 0.4 + Math.random() * 1.1,
        phase: Math.random() * Math.PI * 2,
        life: 0,
        maxLife: 300 + Math.random() * 300,
        color: COLORS[Math.floor(Math.random() * COLORS.length)]
      };
    }
    function seedEmbers() {
      var count = Math.min(44, Math.floor(canvas.offsetWidth / 22));
      embers = [];
      for (var i = 0; i < count; i++) embers.push(newEmber(true));
    }
    function tickEmbers() {
      if (!emberRunning || !emberVisible) { requestAnimationFrame(tickEmbers); return; }
      var w = canvas.offsetWidth, h = canvas.offsetHeight;
      ctx.clearRect(0, 0, w, h);
      for (var i = 0; i < embers.length; i++) {
        var e = embers[i];
        e.life++;
        e.y -= e.vy;
        e.phase += 0.02;
        e.x += Math.sin(e.phase) * 0.35 * e.sway;
        var fade = Math.sin((e.life / e.maxLife) * Math.PI);
        var alpha = Math.max(0, fade) * (0.35 + Math.random() * 0.45);
        ctx.beginPath();
        ctx.arc(e.x, e.y, e.r * 2.6, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(" + e.color + "," + (alpha * 0.25) + ")";
        ctx.fill();
        ctx.beginPath();
        ctx.arc(e.x, e.y, e.r, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(" + e.color + "," + alpha + ")";
        ctx.fill();
        if (e.y < -10 || e.life > e.maxLife) embers[i] = newEmber(false);
      }
      requestAnimationFrame(tickEmbers);
    }
    sizeCanvas();
    seedEmbers();
    requestAnimationFrame(tickEmbers);
    window.addEventListener("resize", function () { sizeCanvas(); seedEmbers(); });
    document.addEventListener("visibilitychange", function () { emberRunning = !document.hidden; });
    if ("IntersectionObserver" in window && heroSection) {
      new IntersectionObserver(function (entries) {
        emberVisible = entries[0].isIntersecting;
        document.documentElement.classList.toggle("hero-hidden", !entries[0].isIntersecting);
      }, { threshold: 0 }).observe(heroSection);
    }
  }

  /* Barras de vida útil: enchem quando entram na tela */
  var lifeBars = document.getElementById("life-bars");
  if (lifeBars && "IntersectionObserver" in window) {
    var lifeObs = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          lifeBars.classList.add("animate");
          lifeObs.unobserve(lifeBars);
        }
      });
    }, { threshold: 0.35 });
    lifeObs.observe(lifeBars);
  }

  /* Mobile nav */
  var navToggle = document.querySelector(".nav-toggle");
  if (navToggle && header) {
    navToggle.addEventListener("click", function () {
      var open = header.classList.toggle("nav-open");
      navToggle.setAttribute("aria-expanded", open ? "true" : "false");
    });
    header.querySelectorAll(".main-nav a").forEach(function (a) {
      a.addEventListener("click", function () {
        header.classList.remove("nav-open");
        navToggle.setAttribute("aria-expanded", "false");
      });
    });
  }

  /* Redes popover / bottom-sheet — abre e fecha só por aqui.
     Fechado = sem .open + aria-hidden + inert, então o painel não pode
     aparecer sozinho ao rolar nem roubar clique. */
  var redesBtn = document.getElementById("redes-btn");
  var panel = document.getElementById("redes-panel");
  var backdrop = document.getElementById("redes-backdrop");
  var closeBtn = document.getElementById("redes-close");
  if (panel) {
    panel.setAttribute("aria-hidden", "true");
    panel.inert = true;
  }
  function openRedes() {
    if (!panel) return;
    panel.classList.add("open");
    panel.setAttribute("aria-hidden", "false");
    panel.inert = false;
    if (backdrop) backdrop.classList.add("open");
    if (redesBtn) redesBtn.setAttribute("aria-expanded", "true");
  }
  function closeRedes() {
    if (!panel) return;
    panel.classList.remove("open");
    panel.setAttribute("aria-hidden", "true");
    panel.inert = true;
    if (backdrop) backdrop.classList.remove("open");
    if (redesBtn) redesBtn.setAttribute("aria-expanded", "false");
  }
  function toggleRedes() {
    if (panel && panel.classList.contains("open")) closeRedes(); else openRedes();
  }
  if (redesBtn) redesBtn.addEventListener("click", function (e) { e.stopPropagation(); toggleRedes(); });
  if (closeBtn) closeBtn.addEventListener("click", closeRedes);
  if (backdrop) backdrop.addEventListener("click", closeRedes);
  document.addEventListener("click", function (e) {
    if (panel && panel.classList.contains("open") && !panel.contains(e.target)) closeRedes();
  });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") { closeRedes(); closeLightbox(); }
  });

  /* Reveal on scroll */
  var revealEls = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    var revealObs = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          revealObs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });
    revealEls.forEach(function (el) { revealObs.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add("visible"); });
  }

  /* Active nav section highlight */
  var navLinks = document.querySelectorAll(".main-nav a[href^='#']");
  var sections = [];
  navLinks.forEach(function (a) {
    var s = document.querySelector(a.getAttribute("href"));
    if (s) sections.push({ link: a, el: s });
  });
  if ("IntersectionObserver" in window && sections.length) {
    var navObs = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          navLinks.forEach(function (a) { a.classList.remove("active"); });
          var match = sections.find(function (x) { return x.el === entry.target; });
          if (match) match.link.classList.add("active");
        }
      });
    }, { rootMargin: "-40% 0px -55% 0px" });
    sections.forEach(function (x) { navObs.observe(x.el); });
  }

  /* FAQ accordion */
  document.querySelectorAll(".faq-item").forEach(function (item) {
    var btn = item.querySelector(".faq-question");
    var ans = item.querySelector(".faq-answer");
    if (!btn || !ans) return;
    btn.addEventListener("click", function () {
      var isOpen = item.classList.contains("open");
      document.querySelectorAll(".faq-item.open").forEach(function (other) {
        other.classList.remove("open");
        var o = other.querySelector(".faq-answer");
        if (o) o.style.maxHeight = "0px";
        var ob = other.querySelector(".faq-question");
        if (ob) ob.setAttribute("aria-expanded", "false");
      });
      if (!isOpen) {
        item.classList.add("open");
        ans.style.maxHeight = ans.scrollHeight + "px";
        btn.setAttribute("aria-expanded", "true");
      } else {
        btn.setAttribute("aria-expanded", "false");
      }
    });
  });

  /* Gallery lightbox (photo only) */
  var lightbox = document.getElementById("lightbox");
  var lightboxImg = document.getElementById("lightbox-img");
  var lightboxClose = document.getElementById("lightbox-close");
  function openLightbox(src, alt) {
    if (!lightbox || !lightboxImg) return;
    lightboxImg.src = src;
    lightboxImg.alt = alt || "";
    lightbox.classList.add("open");
    document.body.style.overflow = "hidden";
  }
  function closeLightbox() {
    if (!lightbox) return;
    lightbox.classList.remove("open");
    document.body.style.overflow = "";
    if (lightboxImg) lightboxImg.src = "";
  }
  document.querySelectorAll(".gallery-item").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var img = btn.querySelector("img");
      if (img) openLightbox(img.src, img.alt);
    });
  });
  if (lightboxClose) lightboxClose.addEventListener("click", closeLightbox);
  if (lightbox) lightbox.addEventListener("click", function (e) { if (e.target === lightbox) closeLightbox(); });

  /* Instagram embed: carrega o script só quando a seção de vídeos se aproxima
     (o embed é pesado e fica lá embaixo; até lá o link "Ver o vídeo" já está lá) */
  var videoEmbed = document.querySelector(".video-embed");
  if (videoEmbed) {
    var igLoaded = false;
    var loadIg = function () {
      if (igLoaded) return;
      igLoaded = true;
      var s = document.createElement("script");
      s.async = true;
      s.src = "//www.instagram.com/embed.js";
      document.body.appendChild(s);
    };
    if ("IntersectionObserver" in window) {
      var igObs = new IntersectionObserver(function (entries) {
        if (entries[0].isIntersecting) { igObs.disconnect(); loadIg(); }
      }, { rootMargin: "600px 0px" });
      igObs.observe(videoEmbed);
    } else {
      loadIg();
    }
  }

  /* ===== Adições 2026-12-08 ===== */

  /* Busca no blog (só existe no índice do blog) */
  var searchInput = document.getElementById("blog-search-input");
  if (searchInput) {
    var searchItems = document.querySelectorAll("[data-searchable]");
    var featuredSection = document.getElementById("featured-section");
    var noResults = document.getElementById("blog-no-results");
    searchInput.addEventListener("input", function () {
      var q = searchInput.value.trim().toLowerCase();
      var visible = 0;
      searchItems.forEach(function (item) {
        var hit = !q || item.textContent.toLowerCase().indexOf(q) !== -1;
        item.hidden = !hit;
        if (hit) visible++;
      });
      if (featuredSection) {
        var featured = featuredSection.querySelector("[data-searchable]");
        featuredSection.hidden = !!featured && featured.hidden;
      }
      if (noResults) noResults.hidden = visible !== 0;
    });
  }

  /* Voltar ao topo (a barra de progresso de leitura já existe: #scroll-progress) */
  var toTop = document.getElementById("to-top");
  if (toTop) {
    var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    toTop.addEventListener("click", function () {
      window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" });
    });
  }

  /* Copiar link do post */
  document.querySelectorAll(".share-copy").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var url = btn.getAttribute("data-url");
      var done = function () {
        var old = btn.textContent;
        btn.textContent = "Link copiado!";
        setTimeout(function () { btn.textContent = old; }, 2200);
      };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(url).then(done, function () { fallbackCopy(url); done(); });
      } else {
        fallbackCopy(url);
        done();
      }
    });
  });
  function fallbackCopy(text) {
    var ta = document.createElement("textarea");
    ta.value = text;
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand("copy"); } catch (e) {}
    document.body.removeChild(ta);
  }

  /* Consentimento GTM: aplica a escolha guardada (negado por padrão no head) */
  function pushConsent(state) {
    try {
      if (typeof gtag === "function") {
        gtag("consent", "update", {
          "analytics_storage": state,
          "ad_storage": state,
          "ad_user_data": state,
          "ad_personalization": state
        });
      }
    } catch (e) {}
  }
  /* Banner de cookies (LGPD) — guarda toral-consent como granted/denied */
  var banner = document.getElementById("cookie-banner");
  var acceptBtn = document.getElementById("cookie-accept");
  var declineBtn = document.getElementById("cookie-decline");
  var revokeBtn = document.getElementById("revoke-consent");
  function showBanner() {
    if (banner) banner.hidden = false;
  }
  function hideBanner() {
    if (banner) banner.hidden = true;
  }
  try {
    if (banner && !localStorage.getItem("toral-consent")) showBanner();
    if (localStorage.getItem("toral-consent") === "granted") pushConsent("granted");
  } catch (e) { /* localStorage indisponível: mostra o aviso sem guardar */ if (banner) showBanner(); }
  if (acceptBtn) acceptBtn.addEventListener("click", function () {
    try { localStorage.setItem("toral-consent", "granted"); } catch (e) {}
    pushConsent("granted");
    hideBanner();
  });
  if (declineBtn) declineBtn.addEventListener("click", function () {
    try { localStorage.setItem("toral-consent", "denied"); } catch (e) {}
    pushConsent("denied");
    hideBanner();
  });
  if (revokeBtn) revokeBtn.addEventListener("click", function () {
    try { localStorage.removeItem("toral-consent"); } catch (e) {}
    pushConsent("denied");
    showBanner();
    revokeBtn.textContent = "Consentimento revogado — o aviso apareceu de novo no rodapé.";
  });
})();
