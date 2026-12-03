/* Olive & Hearth: site behaviour
   nav · header state · reveal animations · menu tabs · gallery + lightbox
   · opening hours · demo-only form validation (nothing is ever sent) */
(function () {
  "use strict";
  var doc = document.documentElement;
  doc.classList.add("js");

  /* ---------- helpers ---------- */
  function $(sel, ctx) { return (ctx || document).querySelector(sel); }
  function $all(sel, ctx) { return Array.prototype.slice.call((ctx || document).querySelectorAll(sel)); }
  function store(key, val) {
    try { if (val === undefined) return sessionStorage.getItem(key); sessionStorage.setItem(key, val); }
    catch (e) { return null; }
  }

  /* ---------- footer year ---------- */
  $all("[data-year]").forEach(function (el) { el.textContent = new Date().getFullYear(); });

  /* ---------- demo strip ---------- */
  var strip = $(".demo-strip");
  function setStripHeight() {
    doc.style.setProperty("--strip-h", (strip && !strip.hidden ? strip.offsetHeight : 0) + "px");
  }
  if (strip) {
    if (store("oh-strip") === "hidden") strip.hidden = true;
    $("button", strip).addEventListener("click", function () {
      strip.hidden = true; store("oh-strip", "hidden"); setStripHeight();
    });
  }
  setStripHeight();
  window.addEventListener("resize", setStripHeight);

  /* ---------- current page in nav ---------- */
  var page = document.body.getAttribute("data-page");
  $all(".nav-link").forEach(function (a) {
    if (a.getAttribute("data-nav") === page) a.setAttribute("aria-current", "page");
  });

  /* ---------- mobile nav ---------- */
  var toggle = $(".nav-toggle");
  var nav = $(".site-nav");
  function setNav(open) {
    if (!toggle) return;
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    nav.classList.toggle("is-open", open);
    document.body.classList.toggle("nav-open", open);
  }
  if (toggle && nav) {
    toggle.addEventListener("click", function () { setNav(toggle.getAttribute("aria-expanded") !== "true"); });
    nav.addEventListener("click", function (e) { if (e.target.closest("a")) setNav(false); });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && nav.classList.contains("is-open")) { setNav(false); toggle.focus(); }
    });
    window.matchMedia("(min-width: 961px)").addEventListener("change", function (m) { if (m.matches) setNav(false); });
  }

  /* ---------- header on scroll ---------- */
  var header = $(".site-header");
  function onScroll() { if (header) header.classList.toggle("is-scrolled", window.scrollY > 24); }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* ---------- reveal on scroll ---------- */
  $all("[data-stagger]").forEach(function (group) {
    $all(".reveal, .reveal-img", group).forEach(function (el, i) { el.style.setProperty("--d", (i * 0.12).toFixed(2) + "s"); });
  });
  var revealEls = $all(".reveal, .reveal-img");
  if ("IntersectionObserver" in window) {
    var ro = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add("is-visible"); ro.unobserve(en.target); }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -60px 0px" });
    revealEls.forEach(function (el) { ro.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add("is-visible"); });
  }

  /* ---------- menu category tabs ---------- */
  var menuLinks = $all(".menu-nav a");
  if (menuLinks.length && "IntersectionObserver" in window) {
    var byId = {};
    menuLinks.forEach(function (a) { byId[a.getAttribute("href").slice(1)] = a; });
    var mo = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        menuLinks.forEach(function (a) { a.classList.remove("is-active"); });
        var link = byId[en.target.id];
        if (link) {
          link.classList.add("is-active");
          var bar = link.closest("ul");
          bar.scrollTo({ left: link.offsetLeft - bar.clientWidth / 2 + link.clientWidth / 2, behavior: "smooth" });
        }
      });
    }, { rootMargin: "-40% 0px -55% 0px" });
    $all(".menu-section").forEach(function (s) { mo.observe(s); });
  }

  /* ---------- opening hours: highlight today ---------- */
  var today = new Date().getDay();
  $all("[data-day]").forEach(function (row) {
    if (Number(row.getAttribute("data-day")) === today) row.classList.add("is-today");
  });

  /* ---------- gallery filters ---------- */
  var filterBtns = $all(".gallery-filters button");
  var items = $all(".gallery__item");
  filterBtns.forEach(function (btn) {
    btn.addEventListener("click", function () {
      var f = btn.getAttribute("data-filter");
      filterBtns.forEach(function (b) { b.setAttribute("aria-pressed", String(b === btn)); });
      items.forEach(function (it) {
        var show = f === "all" || it.getAttribute("data-cat") === f;
        it.classList.toggle("is-hidden", !show);
      });
    });
  });

  /* ---------- lightbox ---------- */
  var lb = $(".lightbox");
  if (lb && items.length) {
    var lbImg = $("img", lb), lbCap = $("figcaption", lb), current = 0, lastFocus = null;
    function visibleItems() { return items.filter(function (it) { return !it.classList.contains("is-hidden"); }); }
    function show(i) {
      var list = visibleItems();
      current = (i + list.length) % list.length;
      var it = list[current], img = $("img", it);
      lbImg.src = it.getAttribute("data-full") || img.src;
      lbImg.alt = img.alt;
      lbCap.textContent = $("span", it) ? $("span", it).textContent : img.alt;
    }
    function open(it) {
      lastFocus = document.activeElement;
      show(visibleItems().indexOf(it));
      lb.classList.add("is-open"); lb.setAttribute("aria-hidden", "false");
      document.body.style.overflow = "hidden";
      $(".lightbox__close", lb).focus();
    }
    function close() {
      lb.classList.remove("is-open"); lb.setAttribute("aria-hidden", "true");
      document.body.style.overflow = "";
      if (lastFocus) lastFocus.focus();
    }
    items.forEach(function (it) { it.addEventListener("click", function () { open(it); }); });
    $(".lightbox__close", lb).addEventListener("click", close);
    $(".lightbox__prev", lb).addEventListener("click", function () { show(current - 1); });
    $(".lightbox__next", lb).addEventListener("click", function () { show(current + 1); });
    lb.addEventListener("click", function (e) { if (e.target === lb) close(); });
    document.addEventListener("keydown", function (e) {
      if (!lb.classList.contains("is-open")) return;
      if (e.key === "Escape") close();
      if (e.key === "ArrowLeft") show(current - 1);
      if (e.key === "ArrowRight") show(current + 1);
    });
  }

  /* ---------- forms (demo mode) ---------- */
  var EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

  function pad(n) { return (n < 10 ? "0" : "") + n; }
  function localISO(d) { return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate()); }

  $all('input[type="date"][data-min-today]').forEach(function (inp) {
    var d = new Date();
    inp.min = localISO(d);
    d.setDate(d.getDate() + 90);
    inp.max = localISO(d);
  });

  function fieldError(field) {
    var v = (field.value || "").trim();
    var label = field.getAttribute("data-label") || "This field";
    if (field.type === "radio") {
      var group = field.form.querySelectorAll('input[name="' + field.name + '"]');
      var any = Array.prototype.some.call(group, function (r) { return r.checked; });
      return any ? "" : "Please choose a party size.";
    }
    if (field.required && !v) {
      return (field.tagName === "SELECT" || field.type === "date" ? "Please choose a " : "Please enter your ") + label.toLowerCase() + ".";
    }
    if (!v) return "";
    if (field.type === "email" && !EMAIL.test(v)) return "Please enter a valid email, like name@example.com.";
    if (field.type === "tel") {
      var digits = v.replace(/\D/g, "");
      if (digits.length === 11 && digits.charAt(0) === "1") digits = digits.slice(1);
      if (digits.length !== 10) return "Please enter a 10-digit phone number.";
    }
    if (field.minLength > 0 && v.length < field.minLength) return label + " should be at least " + field.minLength + " characters.";
    if (field.type === "date") {
      var picked = new Date(v + "T12:00:00");
      if (field.min && v < field.min) return "Please choose today or a future date.";
      if (field.max && v > field.max) return "We take reservations up to 90 days ahead.";
      if (picked.getDay() === 1) return "We're closed on Mondays. Please pick another day.";
    }
    if (field.name === "time" && field.form.elements.date) {
      var dv = field.form.elements.date.value;
      if (dv) {
        var day = new Date(dv + "T12:00:00").getDay();
        var hour = parseInt(v.split(":")[0], 10);
        if (day !== 0 && hour < 16) return "Lunch seatings are on Sundays only. Please choose 4:00 PM or later.";
        if (day === 0 && hour >= 20) return "On Sundays our last seating is 7:30 PM.";
        if (day >= 2 && day <= 4 && hour >= 21) return "Tuesday to Thursday our last seating is 8:30 PM.";
      }
    }
    return "";
  }

  function showError(field, msg) {
    var key = field.type === "radio" ? field.name : field.id;
    var err = document.getElementById(key + "-error");
    if (err) err.textContent = msg;
    if (field.type === "radio") {
      var picker = field.closest(".party-picker");
      if (picker) picker.classList.toggle("is-invalid", !!msg);
    } else {
      field.setAttribute("aria-invalid", msg ? "true" : "false");
    }
  }

  $all("form[data-demo-form]").forEach(function (form) {
    var fields = $all("input, select, textarea", form).filter(function (f) { return f.name && f.type !== "hidden"; });
    var success = document.getElementById(form.getAttribute("data-success"));

    fields.forEach(function (f) {
      var evt = (f.type === "radio" || f.tagName === "SELECT" || f.type === "date") ? "change" : "blur";
      f.addEventListener(evt, function () { showError(f, fieldError(f)); });
      f.addEventListener("input", function () { if (f.getAttribute("aria-invalid") === "true") showError(f, fieldError(f)); });
    });

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var first = null, seenRadio = {};
      fields.forEach(function (f) {
        if (f.type === "radio") { if (seenRadio[f.name]) return; seenRadio[f.name] = true; }
        var msg = fieldError(f);
        showError(f, msg);
        if (msg && !first) first = f;
      });
      if (first) { first.focus(); return; }

      /* DEMO ONLY: no data leaves the browser. See README.md to connect a real booking or form service. */
      var list = success && $(".summary", success);
      if (list) {
        list.innerHTML = "";
        fields.forEach(function (f) {
          if (!f.getAttribute("data-summary")) return;
          if (f.type === "radio" && !f.checked) return;
          var val = f.value.trim();
          if (!val) return;
          if (f.type === "date") val = new Date(val + "T12:00:00").toLocaleDateString(undefined, { weekday: "long", month: "long", day: "numeric", year: "numeric" });
          if (f.tagName === "SELECT") val = f.options[f.selectedIndex].text;
          var li = document.createElement("li");
          var s = document.createElement("span"); s.textContent = f.getAttribute("data-summary");
          var b = document.createElement("strong"); b.textContent = val;
          li.appendChild(s); li.appendChild(b); list.appendChild(li);
        });
      }
      form.hidden = true;
      if (success) { success.hidden = false; success.focus(); }
    });

    var again = success && $("[data-reset]", success);
    if (again) again.addEventListener("click", function () {
      form.reset();
      fields.forEach(function (f) { showError(f, ""); f.removeAttribute("aria-invalid"); });
      success.hidden = true; form.hidden = false;
      fields[0].focus();
    });
  });

  /* ---------- light phone formatting ---------- */
  $all('input[type="tel"]').forEach(function (inp) {
    inp.addEventListener("input", function (e) {
      if (e.inputType && e.inputType.indexOf("delete") === 0) return;
      var d = inp.value.replace(/\D/g, "").slice(0, 10);
      if (d.length >= 7) inp.value = "(" + d.slice(0, 3) + ") " + d.slice(3, 6) + "-" + d.slice(6);
      else if (d.length >= 4) inp.value = "(" + d.slice(0, 3) + ") " + d.slice(3);
    });
  });
})();
