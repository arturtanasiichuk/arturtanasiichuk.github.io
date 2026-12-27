(function () {
  "use strict";
  var UK = window.UK, SLIDES = window.SLIDES;
  var $ = function (id) { return document.getElementById(id); };
  var all = function (sel) { return Array.prototype.slice.call(document.querySelectorAll(sel)); };
  var lang = "en";

  /* ---------- slide window ---------- */
  var viewer = $("viewer"), track = $("track"), thumbs = $("thumbs"), cur = 0, timer;
  var pad = function (n) { return (n < 10 ? "0" : "") + n; };
  var file = function (s, small) { return "assets/slides/" + lang + "-" + pad(s.n) + (small ? "-s" : "") + ".jpg"; };

  SLIDES.forEach(function (s, i) {
    var img = document.createElement("img");
    img.width = 1920; img.height = 1063; img.decoding = "async"; img.draggable = false;
    track.appendChild(img);
    var b = document.createElement("button"), t = document.createElement("img");
    b.type = "button"; t.alt = ""; t.width = 320; t.height = 177; t.loading = "lazy";
    b.appendChild(t); thumbs.appendChild(b);
    b.addEventListener("click", function () { go(i); });
  });
  var imgs = Array.prototype.slice.call(track.children), btns = Array.prototype.slice.call(thumbs.children);

  function load(i) {
    if (!imgs[i]) return;
    var src = file(SLIDES[i]);
    if (imgs[i].getAttribute("src") !== src) imgs[i].src = src;
  }
  function show(i) {                       // counter, title, thumbnails; loads this slide and its neighbours
    cur = i;
    load(i); load(i + 1); load(i - 1);
    $("count").textContent = pad(i + 1) + " / " + pad(SLIDES.length);
    $("caption").textContent = SLIDES[i][lang];
    $("prev").disabled = i === 0;
    $("next").disabled = i === SLIDES.length - 1;
    btns.forEach(function (b, k) { b.setAttribute("aria-current", String(k === i)); });
    var b = btns[i];
    thumbs.scrollTo({ left: b.offsetLeft - (thumbs.clientWidth - b.offsetWidth) / 2, behavior: "smooth" });
  }
  function go(i, instant) {
    i = Math.max(0, Math.min(SLIDES.length - 1, i));
    var calm = instant || Math.abs(i - cur) > 1 || matchMedia("(prefers-reduced-motion: reduce)").matches;
    show(i);
    track.scrollTo({ left: i * track.clientWidth, behavior: calm ? "instant" : "smooth" });
  }
  track.addEventListener("scroll", function () {   // swipe by finger or touchpad
    clearTimeout(timer);
    timer = setTimeout(function () {
      var i = Math.round(track.scrollLeft / track.clientWidth);
      if (i !== cur) show(i);
    }, 120);
  });
  $("prev").addEventListener("click", function () { go(cur - 1); });
  $("next").addEventListener("click", function () { go(cur + 1); });
  viewer.addEventListener("keydown", function (e) {
    if (e.key === "ArrowLeft") { e.preventDefault(); go(cur - 1); }
    if (e.key === "ArrowRight") { e.preventDefault(); go(cur + 1); }
    if (e.key === "Escape") setFull(false);
  });
  new ResizeObserver(function () { track.scrollTo({ left: cur * track.clientWidth, behavior: "instant" }); }).observe(track);

  /* ---------- full screen (own layer, so it also works on iPhone) ---------- */
  function setFull(on) {
    if (viewer.classList.contains("is-full") === on) return;
    viewer.classList.toggle("is-full", on);
    document.documentElement.classList.toggle("no-scroll", on);
    if (on) {
      viewer.focus({ preventScroll: true });
      if (viewer.requestFullscreen) viewer.requestFullscreen().catch(function () {});
    } else if (document.fullscreenElement) document.exitFullscreen();
  }
  $("full").addEventListener("click", function () { setFull(!viewer.classList.contains("is-full")); });
  document.addEventListener("fullscreenchange", function () { if (!document.fullscreenElement) setFull(false); });

  /* ---------- languages ---------- */
  var nodes = all("[data-i18n]").map(function (el) { return [el, el.dataset.i18n, el.textContent]; });
  var labels = all("[data-i18n-label]").map(function (el) { return [el, el.dataset.i18nLabel, el.getAttribute("aria-label")]; });
  var alts = all("[data-i18n-alt]").map(function (el) { return [el, el.dataset.i18nAlt, el.alt]; });
  var links = all("[data-href-uk]").map(function (el) { return [el, el.dataset.hrefUk, el.getAttribute("href")]; });
  var title = document.title;

  function setLang(l) {
    lang = l === "uk" ? "uk" : "en";
    var uk = lang === "uk";
    nodes.forEach(function (n) { n[0].textContent = uk && UK[n[1]] || n[2]; });
    labels.forEach(function (n) { n[0].setAttribute("aria-label", uk && UK[n[1]] || n[2]); });
    alts.forEach(function (n) { n[0].alt = uk && UK[n[1]] || n[2]; });
    links.forEach(function (n) { n[0].setAttribute("href", uk ? n[1] : n[2]); });
    document.documentElement.lang = lang;
    document.title = uk ? UK["meta.title"] : title;
    all("[data-lang]").forEach(function (b) { b.setAttribute("aria-pressed", String(b.dataset.lang === lang)); });
    SLIDES.forEach(function (s, i) {
      imgs[i].alt = s[lang]; imgs[i].removeAttribute("src");
      btns[i].firstChild.src = file(s, true);
      btns[i].setAttribute("aria-label", pad(i + 1) + ". " + s[lang]);
    });
    show(cur);
  }
  all("[data-lang]").forEach(function (b) {
    b.addEventListener("click", function () {
      setLang(b.dataset.lang);
      try { localStorage.setItem("lang", lang); } catch (e) {}
    });
  });
  // ?lang=uk in the link wins, then the visitor's last choice, otherwise English
  var start = new URLSearchParams(location.search).get("lang");
  if (start === "ua") start = "uk";
  if (!start) try { start = localStorage.getItem("lang"); } catch (e) {}
  setLang(start);
})();
