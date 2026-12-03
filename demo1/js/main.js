/* Ozark Small Engine & E-Bike Repair: site behaviour
   - mobile navigation
   - sticky header state + active section highlighting
   - scroll-reveal animations
   - contact form validation (demo mode, sends nothing)
*/
(function () {
  "use strict";

  document.documentElement.classList.add("js");

  /* ---------- Footer year ---------- */
  var yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  /* ---------- Demo notice bar ---------- */
  var demoBar = document.getElementById("demo-bar");
  if (demoBar) {
    try {
      if (sessionStorage.getItem("demoBarHidden") === "1") demoBar.hidden = true;
    } catch (e) { /* storage unavailable: just show the bar */ }

    demoBar.querySelector(".demo-bar__close").addEventListener("click", function () {
      demoBar.hidden = true;
      try { sessionStorage.setItem("demoBarHidden", "1"); } catch (e) {}
    });
  }

  /* ---------- Mobile navigation ---------- */
  var toggle = document.querySelector(".nav-toggle");
  var nav = document.getElementById("site-nav");

  function setNav(open) {
    toggle.setAttribute("aria-expanded", String(open));
    nav.classList.toggle("is-open", open);
  }

  if (toggle && nav) {
    toggle.addEventListener("click", function () {
      setNav(toggle.getAttribute("aria-expanded") !== "true");
    });
    nav.addEventListener("click", function (e) {
      if (e.target.closest("a")) setNav(false);
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && nav.classList.contains("is-open")) {
        setNav(false);
        toggle.focus();
      }
    });
    document.addEventListener("click", function (e) {
      if (nav.classList.contains("is-open") && !e.target.closest(".site-header")) setNav(false);
    });
    window.matchMedia("(min-width: 901px)").addEventListener("change", function (mq) {
      if (mq.matches) setNav(false);
    });
  }

  /* ---------- Header shadow on scroll ---------- */
  var header = document.querySelector(".site-header");
  function onScroll() {
    header.classList.toggle("is-scrolled", window.scrollY > 12);
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* ---------- Active nav link ---------- */
  var navLinks = Array.prototype.slice.call(document.querySelectorAll('.site-nav a[href^="#"]:not(.btn)'));
  if ("IntersectionObserver" in window && navLinks.length) {
    var byId = {};
    navLinks.forEach(function (a) { byId[a.getAttribute("href").slice(1)] = a; });

    var sectionObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        navLinks.forEach(function (a) { a.classList.remove("is-active"); });
        var link = byId[entry.target.id];
        if (link) link.classList.add("is-active");
      });
    }, { rootMargin: "-45% 0px -50% 0px" });

    document.querySelectorAll("main section[id]").forEach(function (s) { sectionObserver.observe(s); });
  }

  /* ---------- Scroll reveal ---------- */
  var reveals = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    // stagger siblings inside grids
    document.querySelectorAll(".trust__grid, .services__grid, .process__steps").forEach(function (group) {
      Array.prototype.forEach.call(group.querySelectorAll(".reveal"), function (el, i) {
        el.style.setProperty("--reveal-delay", (i * 0.09).toFixed(2) + "s");
      });
    });

    var revealObserver = new IntersectionObserver(function (entries, obs) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          obs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });

    reveals.forEach(function (el) { revealObserver.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add("is-visible"); });
  }

  /* ---------- Contact form ---------- */
  var form = document.getElementById("contact-form");
  var success = document.getElementById("form-success");
  var resetBtn = document.getElementById("form-reset");
  if (!form) return;

  var EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

  var rules = {
    name: function (v) {
      if (!v) return "Please enter your name.";
      if (v.length < 2) return "Name should be at least 2 characters.";
      return "";
    },
    email: function (v) {
      if (!v) return "Please enter your email address.";
      if (!EMAIL_RE.test(v)) return "Please enter a valid email, like name@example.com.";
      return "";
    },
    phone: function (v) {
      if (!v) return ""; // optional
      var digits = v.replace(/\D/g, "");
      if (digits.length === 11 && digits.charAt(0) === "1") digits = digits.slice(1);
      if (digits.length !== 10) return "Please enter a 10-digit phone number, or leave it blank.";
      return "";
    },
    message: function (v) {
      if (!v) return "Please tell us a little about your repair.";
      if (v.length < 10) return "Please add a few more details (at least 10 characters).";
      return "";
    }
  };

  function validateField(input) {
    var rule = rules[input.name];
    if (!rule) return true;
    var msg = rule(input.value.trim());
    var errEl = document.getElementById(input.name + "-error");
    if (errEl) errEl.textContent = msg;
    input.setAttribute("aria-invalid", msg ? "true" : "false");
    return !msg;
  }

  // Validate on blur; once a field has shown an error, re-check as the user types.
  Object.keys(rules).forEach(function (name) {
    var input = form.elements[name];
    input.addEventListener("blur", function () {
      if (input.value.trim() || input.getAttribute("aria-invalid")) validateField(input);
    });
    input.addEventListener("input", function () {
      if (input.getAttribute("aria-invalid") === "true") validateField(input);
    });
  });

  // Light phone formatting: (417) 555-0123
  form.elements.phone.addEventListener("input", function (e) {
    var el = e.target;
    var d = el.value.replace(/\D/g, "").slice(0, 10);
    if (e.inputType && e.inputType.indexOf("delete") === 0) return;
    if (d.length >= 7) el.value = "(" + d.slice(0, 3) + ") " + d.slice(3, 6) + "-" + d.slice(6);
    else if (d.length >= 4) el.value = "(" + d.slice(0, 3) + ") " + d.slice(3);
  });

  form.addEventListener("submit", function (e) {
    e.preventDefault();

    var firstInvalid = null;
    Object.keys(rules).forEach(function (name) {
      var input = form.elements[name];
      if (!validateField(input) && !firstInvalid) firstInvalid = input;
    });

    if (firstInvalid) {
      firstInvalid.focus();
      return;
    }

    /*
      DEMO MODE: nothing is sent.
      To make this form live, send the data to a form service or your own backend, e.g.:

      fetch("https://formspree.io/f/YOUR_FORM_ID", {
        method: "POST",
        headers: { "Accept": "application/json" },
        body: new FormData(form)
      }).then(function (res) { if (res.ok) showSuccess(); });

      See README.md for options.
    */
    showSuccess();
  });

  function showSuccess() {
    form.hidden = true;
    success.hidden = false;
    success.focus();
  }

  resetBtn.addEventListener("click", function () {
    form.reset();
    Object.keys(rules).forEach(function (name) {
      form.elements[name].removeAttribute("aria-invalid");
      var errEl = document.getElementById(name + "-error");
      if (errEl) errEl.textContent = "";
    });
    success.hidden = true;
    form.hidden = false;
    form.elements.name.focus();
  });
})();
