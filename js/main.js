/* ==================================================================
   Heirloom Management Group — site interactions
   ================================================================== */
(function () {
  "use strict";

  var header = document.getElementById("site-header");
  var onScroll = function () {
    if (!header) return;
    if (window.scrollY > 20) header.classList.add("scrolled");
    else header.classList.remove("scrolled");
  };
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  var toggle = document.getElementById("nav-toggle");
  var mobileNav = document.getElementById("mobile-nav");
  var closeMenu = function () {
    if (!toggle || !mobileNav) return;
    toggle.classList.remove("open");
    mobileNav.classList.remove("open");
    toggle.setAttribute("aria-expanded", "false");
    mobileNav.setAttribute("aria-hidden", "true");
  };
  if (toggle && mobileNav) {
    toggle.addEventListener("click", function () {
      var open = mobileNav.classList.toggle("open");
      toggle.classList.toggle("open", open);
      toggle.setAttribute("aria-expanded", String(open));
      mobileNav.setAttribute("aria-hidden", String(!open));
    });
    mobileNav.querySelectorAll("a").forEach(function (a) {
      a.addEventListener("click", closeMenu);
    });
  }

  var revealEls = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && revealEls.length) {
    var io = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("in");
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -8% 0px" }
    );
    revealEls.forEach(function (el) { io.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add("in"); });
  }

  var anchorLinks = document.querySelectorAll('a[href*="#"]');
  anchorLinks.forEach(function (link) {
    link.addEventListener("click", function (e) {
      var href = link.getAttribute("href");
      if (!href || href === "#") return;
      var hashIndex = href.indexOf("#");
      if (hashIndex === -1) return;
      var hash = href.slice(hashIndex);
      if (hash.length < 2) return;
      var path = href.slice(0, hashIndex);
      var onSamePage = !path || path === window.location.pathname.split("/").pop();
      if (!onSamePage) return;
      var target = document.querySelector(hash);
      if (!target) return;
      e.preventDefault();
      closeMenu();
      var headerH = header ? header.offsetHeight : 0;
      var top = target.getBoundingClientRect().top + window.pageYOffset - headerH - 12;
      var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      window.scrollTo({ top: Math.max(0, top), behavior: reduce ? "auto" : "smooth" });
      if (history.pushState) history.pushState(null, "", hash);
    });
  });

  var ovTabs = document.querySelectorAll(".ov-tab");
  if (ovTabs.length) {
    ovTabs.forEach(function (tab) {
      tab.addEventListener("click", function () {
        var name = tab.getAttribute("data-tab");
        ovTabs.forEach(function (t) {
          var active = t === tab;
          t.classList.toggle("is-active", active);
          t.setAttribute("aria-selected", String(active));
        });
        document.querySelectorAll(".ov-panel").forEach(function (panel) {
          var match = panel.getAttribute("data-panel") === name;
          panel.classList.toggle("is-active", match);
          panel.hidden = !match;
        });
      });
    });
  }

  function initForm(formId, successId, fieldRules) {
    var form = document.getElementById(formId);
    if (!form) return;
    var successBox = document.getElementById(successId);

    var setError = function (name, message) {
      var field = form.querySelector('[name="' + name + '"]');
      if (!field) return;
      var wrap = field.closest(".field");
      var errorEl = form.querySelector('.field-error[data-for="' + name + '"]');
      if (message) {
        wrap.classList.add("invalid");
        if (errorEl) errorEl.textContent = message;
      } else {
        wrap.classList.remove("invalid");
        if (errorEl) errorEl.textContent = "";
      }
    };

    var isEmail = function (v) {
      return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
    };

    form.querySelectorAll("input, select, textarea").forEach(function (el) {
      el.addEventListener("input", function () {
        if (el.closest(".field").classList.contains("invalid")) {
          setError(el.name, "");
        }
      });
    });

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var ok = true;
      fieldRules.forEach(function (rule) {
        var val = (form.elements[rule.name] && form.elements[rule.name].value || "").trim();
        if (rule.required && !val) {
          setError(rule.name, rule.requiredMsg);
          ok = false;
        } else if (rule.email && val && !isEmail(val)) {
          setError(rule.name, "Please enter a valid email address.");
          ok = false;
        } else if (rule.phone && val && !/^[\d\s()+.-]{7,}$/.test(val)) {
          setError(rule.name, "Please enter a valid phone number.");
          ok = false;
        } else {
          setError(rule.name, "");
        }
      });
      if (!ok) {
        var firstInvalid = form.querySelector(".field.invalid input, .field.invalid select, .field.invalid textarea");
        if (firstInvalid) firstInvalid.focus();
        return;
      }
      var submitBtn = form.querySelector('button[type="submit"]');
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = "Sending…";
      }
      window.setTimeout(function () {
        form.querySelectorAll(".form-row, .field, button[type='submit']").forEach(function (el) {
          if (el.id !== successId) el.style.display = "none";
        });
        if (successBox) {
          successBox.hidden = false;
          successBox.scrollIntoView({ behavior: "smooth", block: "center" });
        }
      }, 700);
    });
  }

  initForm("contact-form", "form-success", [
    { name: "firstName", required: true, requiredMsg: "Please enter your first name." },
    { name: "lastName", required: true, requiredMsg: "Please enter your last name." },
    { name: "email", required: true, requiredMsg: "Please enter your email address.", email: true },
    { name: "phone", phone: true },
    { name: "partnershipType", required: true, requiredMsg: "Please select a partnership type." },
    { name: "message", required: true, requiredMsg: "Please include a short message." }
  ]);

  initForm("partnership-form", "partnership-success", [
    { name: "firstName", required: true, requiredMsg: "Please enter your first name." },
    { name: "lastName", required: true, requiredMsg: "Please enter your last name." },
    { name: "email", required: true, requiredMsg: "Please enter your email address.", email: true },
    { name: "phone", phone: true },
    { name: "partnershipType", required: true, requiredMsg: "Please select a partnership type." },
    { name: "message", required: true, requiredMsg: "Please tell us about the opportunity." }
  ]);
})();
