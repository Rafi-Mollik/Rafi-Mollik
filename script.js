(function () {
  var root = document.documentElement;
  root.classList.add("js");

  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var mobileNav = window.matchMedia("(max-width: 980px)");

  var progress = document.getElementById("progress");
  var toggle = document.querySelector(".nav-toggle");
  var nav = document.getElementById("site-nav");
  var navLinks = nav ? Array.prototype.slice.call(nav.querySelectorAll("a[href^='#']")) : [];

  function onScroll() {
    var doc = document.documentElement;
    var max = doc.scrollHeight - window.innerHeight;
    var value = max > 0 ? window.scrollY / max : 0;
    if (progress) progress.style.transform = "scaleX(" + value + ")";
  }

  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  function setNavState(open) {
    if (!nav || !toggle) return;
    var useDrawer = mobileNav.matches;
    if (!useDrawer) {
      nav.classList.remove("is-open");
      nav.inert = false;
      toggle.setAttribute("aria-expanded", "false");
      toggle.setAttribute("aria-label", "Open menu");
      document.body.classList.remove("nav-open");
      return;
    }
    nav.classList.toggle("is-open", open);
    nav.inert = !open;
    toggle.setAttribute("aria-expanded", open ? "true" : "false");
    toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    document.body.classList.toggle("nav-open", open);
    if (open) {
      var first = nav.querySelector("a");
      if (first) first.focus();
    }
  }

  if (mobileNav.matches) setNavState(false);

  if (toggle && nav) {
    toggle.addEventListener("click", function () {
      setNavState(!nav.classList.contains("is-open"));
    });
    nav.addEventListener("click", function (event) {
      if (event.target.closest("a")) setNavState(false);
    });
    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && nav.classList.contains("is-open")) {
        setNavState(false);
        toggle.focus();
      }
    });
    if (typeof mobileNav.addEventListener === "function") {
      mobileNav.addEventListener("change", function () { setNavState(false); });
    }
  }

  var sections = ["about", "work", "experience", "skills", "leadership", "contact"]
    .map(function (id) { return document.getElementById(id); })
    .filter(Boolean);

  function setActive(id) {
    navLinks.forEach(function (link) {
      var on = link.getAttribute("href") === "#" + id;
      link.classList.toggle("is-active", on);
      if (on) link.setAttribute("aria-current", "true");
      else link.removeAttribute("aria-current");
    });
  }

  if ("IntersectionObserver" in window && sections.length) {
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) setActive(entry.target.id);
      });
    }, { rootMargin: "-42% 0px -52% 0px", threshold: 0 });
    sections.forEach(function (section) { spy.observe(section); });
  }

  if ("IntersectionObserver" in window && !reduced) {
    var reveals = document.querySelectorAll(".reveal");
    var revealObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-in");
          revealObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -8% 0px" });
    reveals.forEach(function (node) { revealObserver.observe(node); });
  } else {
    document.querySelectorAll(".reveal").forEach(function (node) {
      node.classList.add("is-in");
    });
  }

  var stage = document.querySelector("[data-tilt]");
  var finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  if (stage && finePointer && !reduced) {
    stage.addEventListener("pointermove", function (event) {
      var rect = stage.getBoundingClientRect();
      var x = (event.clientX - rect.left) / rect.width - 0.5;
      var y = (event.clientY - rect.top) / rect.height - 0.5;
      stage.style.transform = "rotateY(" + (x * 7).toFixed(2) + "deg) rotateX(" + (-y * 5).toFixed(2) + "deg)";
    });
    stage.addEventListener("pointerleave", function () {
      stage.style.transform = "rotateY(0deg) rotateX(0deg)";
    });
  }

  var lightbox = document.getElementById("lightbox");
  var lightboxImg = document.getElementById("lightbox-img");
  var lightboxCaption = document.getElementById("lightbox-caption");
  var triggers = Array.prototype.slice.call(document.querySelectorAll("[data-lightbox]"));
  var lastFocus = null;
  var current = 0;

  function show(index) {
    if (!triggers.length || !lightbox) return;
    current = (index + triggers.length) % triggers.length;
    var trigger = triggers[current];
    var image = trigger.querySelector("img");
    var source = image ? image.getAttribute("src") : "";
    var alt = image ? image.getAttribute("alt") : "";
    lightboxImg.src = source;
    lightboxImg.alt = alt || "";
    lightboxCaption.textContent = trigger.getAttribute("data-caption") || alt || "";
  }

  function openLightbox(index) {
    lastFocus = document.activeElement;
    show(index);
    lightbox.hidden = false;
    document.body.style.overflow = "hidden";
    var closeBtn = lightbox.querySelector("[data-close]:not(.lightbox__backdrop)");
    if (closeBtn) closeBtn.focus();
  }

  function closeLightbox() {
    lightbox.hidden = true;
    lightboxImg.removeAttribute("src");
    document.body.style.overflow = "";
    if (lastFocus && typeof lastFocus.focus === "function") lastFocus.focus();
  }

  triggers.forEach(function (trigger, index) {
    trigger.addEventListener("click", function () { openLightbox(index); });
  });

  if (lightbox) {
    lightbox.addEventListener("click", function (event) {
      if (event.target.closest("[data-close]")) closeLightbox();
      else if (event.target.closest("[data-prev]")) show(current - 1);
      else if (event.target.closest("[data-next]")) show(current + 1);
    });

    document.addEventListener("keydown", function (event) {
      if (lightbox.hidden) return;
      if (event.key === "Escape") closeLightbox();
      if (event.key === "ArrowLeft") show(current - 1);
      if (event.key === "ArrowRight") show(current + 1);
      if (event.key === "Tab") {
        var focusable = Array.prototype.slice.call(
          lightbox.querySelectorAll("button:not(.lightbox__backdrop)")
        );
        if (!focusable.length) return;
        var first = focusable[0];
        var last = focusable[focusable.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    });
  }
})();
