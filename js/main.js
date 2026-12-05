/* Muhammad Iskandar — portfolio interactions (plain JavaScript, no dependencies) */
(function () {
  "use strict";

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  /* ---------- Mobile menu ---------- */
  var sidebar = $("#sidebar");
  var toggle = $("#nav-toggle");
  function setMenu(open) {
    sidebar.classList.toggle("open", open);
    toggle.setAttribute("aria-expanded", String(open));
    toggle.querySelector(".toggle-label").textContent = open ? "Close" : "Menu";
  }
  if (sidebar && toggle) {
    toggle.addEventListener("click", function () {
      setMenu(!sidebar.classList.contains("open"));
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && sidebar.classList.contains("open")) {
        setMenu(false);
        toggle.focus();
      }
    });
  }

  /* ---------- Scroll progress bar ---------- */
  var bar = $(".progress span");
  if (bar) {
    var ticking = false;
    var updateBar = function () {
      var h = document.documentElement;
      var max = h.scrollHeight - h.clientHeight;
      bar.style.transform = "scaleX(" + (max > 0 ? Math.min(Math.max(h.scrollTop / max, 0), 1) : 0) + ")";
      ticking = false;
    };
    var requestBar = function () { if (!ticking) { ticking = true; requestAnimationFrame(updateBar); } };
    window.addEventListener("scroll", requestBar, { passive: true });
    window.addEventListener("resize", requestBar);
    updateBar();
  }

  /* ---------- Custom cursor ring (fine pointers only) ---------- */
  var ring = $(".cursor-ring");
  if (ring && !reduceMotion && window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
    document.documentElement.classList.add("has-ring");
    var tx = 0, ty = 0, cx = 0, cy = 0, running = false;
    var loop = function () {
      cx += (tx - cx) * 0.2; cy += (ty - cy) * 0.2;
      ring.style.transform = "translate3d(" + cx.toFixed(1) + "px," + cy.toFixed(1) + "px,0)";
      if (Math.abs(tx - cx) > 0.1 || Math.abs(ty - cy) > 0.1) requestAnimationFrame(loop); else running = false;
    };
    window.addEventListener("pointermove", function (e) {
      if (e.pointerType && e.pointerType !== "mouse") return;
      if (!ring.classList.contains("on")) { cx = tx = e.clientX; cy = ty = e.clientY; ring.classList.add("on"); }
      tx = e.clientX; ty = e.clientY;
      if (!running) { running = true; requestAnimationFrame(loop); }
      ring.classList.toggle("is-hover", !!e.target.closest("a, button, [data-lightbox], summary, input, select, textarea"));
    }, { passive: true });
    document.addEventListener("pointerdown", function () { ring.classList.add("is-down"); });
    document.addEventListener("pointerup", function () { ring.classList.remove("is-down"); });
    document.documentElement.addEventListener("pointerleave", function () { ring.classList.remove("on"); });
  }

  /* ---------- Live local time (Malaysia) ---------- */
  var clock = $("#kl-time");
  if (clock) {
    var fmt;
    try {
      fmt = new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Kuala_Lumpur", hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false });
    } catch (err) { fmt = null; }
    if (fmt) {
      var tickClock = function () {
        var now = new Date();
        clock.textContent = fmt.format(now);
        clock.setAttribute("datetime", now.toISOString());
      };
      tickClock();
      setInterval(tickClock, 1000);
    }
  }

  /* ---------- Word-by-word text reveal ---------- */
  var wordBlocks = $$(".words");
  if (wordBlocks.length && !reduceMotion) {
    var groups = wordBlocks.map(function (el) {
      var words = el.textContent.trim().split(/\s+/);
      el.textContent = "";
      var spans = words.map(function (w, i) {
        var sp = document.createElement("span");
        sp.className = "w"; sp.textContent = w;
        el.appendChild(sp);
        if (i < words.length - 1) el.appendChild(document.createTextNode(" "));
        return sp;
      });
      return { el: el, spans: spans };
    });
    var wTicking = false;
    var paint = function () {
      var vh = window.innerHeight;
      groups.forEach(function (g) {
        var r = g.el.getBoundingClientRect();
        var center = r.top + r.height / 2;
        var p = Math.min(Math.max((vh * 0.92 - center) / (vh * 0.62), 0), 1);
        var n = Math.round(p * g.spans.length);
        g.spans.forEach(function (sp, i) { sp.classList.toggle("lit", i < n); });
      });
      wTicking = false;
    };
    var reqPaint = function () { if (!wTicking) { wTicking = true; requestAnimationFrame(paint); } };
    window.addEventListener("scroll", reqPaint, { passive: true });
    window.addEventListener("resize", reqPaint);
    paint();
  }

  /* ---------- Fade-up on scroll ---------- */
  var revealEls = $$(".reveal");
  if (!("IntersectionObserver" in window) || reduceMotion) {
    revealEls.forEach(function (el) { el.classList.add("in"); });
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
    revealEls.forEach(function (el, i) {
      el.style.setProperty("--d", (i % 4) * 0.08 + "s");
      io.observe(el);
    });
  }

  /* ---------- Count-up numbers ---------- */
  function runCount(el) {
    var end = parseFloat(el.getAttribute("data-count"));
    var dec = parseInt(el.getAttribute("data-decimals") || "0", 10);
    var suffix = el.getAttribute("data-suffix") || "";
    var fmt = function (v) { return v.toFixed(dec) + suffix; };
    if (reduceMotion) { el.textContent = fmt(end); return; }
    var dur = 1400, t0 = null;
    function step(t) {
      if (t0 === null) t0 = t;
      var p = Math.min((t - t0) / dur, 1);
      var eased = 1 - Math.pow(1 - p, 3);
      el.textContent = fmt(end * eased);
      if (p < 1) requestAnimationFrame(step); else el.textContent = fmt(end);
    }
    requestAnimationFrame(step);
  }
  var counters = $$("[data-count]");
  if (counters.length) {
    if ("IntersectionObserver" in window) {
      var co = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (en.isIntersecting) { runCount(en.target); co.unobserve(en.target); }
        });
      }, { threshold: 0.5 });
      counters.forEach(function (el) { co.observe(el); });
    } else {
      counters.forEach(runCount);
    }
  }

  /* ---------- Projects filter ---------- */
  var filterBar = $("[data-filters]");
  if (filterBar) {
    var cards = $$("[data-year]");
    var count = $("#result-count");
    filterBar.addEventListener("click", function (e) {
      var btn = e.target.closest("button[data-filter]");
      if (!btn) return;
      $$("button[data-filter]", filterBar).forEach(function (b) { b.setAttribute("aria-pressed", String(b === btn)); });
      var f = btn.getAttribute("data-filter");
      var shown = 0;
      cards.forEach(function (card) {
        var match = f === "all" || card.getAttribute("data-year") === f || (f === "shots" && card.hasAttribute("data-shots")) || (f === "text" && !card.hasAttribute("data-shots"));
        card.hidden = !match;
        if (match) shown++;
      });
      if (count) count.textContent = "Showing " + shown + " of " + cards.length + " projects";
    });
  }

  /* ---------- Tools I've used: category filter ---------- */
  $$("[data-tool-filters]").forEach(function (bar) {
    var scope = bar.closest(".tools-used") || document;
    var chips = $$(".tool-chip", scope);
    var status = $(".tool-count", scope);
    bar.addEventListener("click", function (e) {
      var btn = e.target.closest("button[data-tool-filter]");
      if (!btn) return;
      $$("button[data-tool-filter]", bar).forEach(function (b) { b.setAttribute("aria-pressed", String(b === btn)); });
      var f = btn.getAttribute("data-tool-filter");
      var shown = 0;
      chips.forEach(function (c) {
        var match = f === "all" || c.getAttribute("data-cat") === f;
        c.hidden = !match;
        if (match) shown++;
      });
      if (status) status.textContent = "Showing " + shown + " of " + chips.length + " tools";
    });
  });

  /* ---------- Lightbox (images) ---------- */
  var dlg = $("#lightbox");
  if (dlg && typeof dlg.showModal === "function") {
    var dImg = $("img", dlg), dCap = $("p", dlg), lastTrigger = null;
    document.addEventListener("click", function (e) {
      var t = e.target.closest("[data-lightbox]");
      if (t) {
        lastTrigger = t;
        dImg.src = t.getAttribute("data-lightbox");
        dImg.alt = t.getAttribute("data-alt") || "";
        dCap.textContent = t.getAttribute("data-alt") || "";
        dlg.showModal();
      } else if (e.target === dlg) {
        dlg.close();
      }
    });
    $(".lightbox-close", dlg).addEventListener("click", function () { dlg.close(); });
    dlg.addEventListener("close", function () { if (lastTrigger) lastTrigger.focus(); });
  } else if (dlg) {
    document.addEventListener("click", function (e) {
      var t = e.target.closest("[data-lightbox]");
      if (t) window.open(t.getAttribute("data-lightbox"), "_blank", "noopener");
    });
  }

  /* ---------- Copy email with visible feedback ---------- */
  var copyBtn = $("#copy-email");
  if (copyBtn) {
    var label = $(".copy-label", copyBtn);
    var toast = $("#toast");
    var toastText = toast ? $(".toast-text", toast) : null;
    var resetTimer = null;
    var email = copyBtn.getAttribute("data-email");

    var feedback = function (ok) {
      clearTimeout(resetTimer);
      label.textContent = ok ? "Copied!" : "Press Ctrl+C to copy";
      copyBtn.classList.toggle("is-done", ok);
      if (toast) {
        toastText.textContent = ok ? "Email address copied to clipboard" : "Copy failed — select the address and press Ctrl+C";
        toast.classList.add("show");
      }
      resetTimer = setTimeout(function () {
        label.textContent = "Copy email";
        copyBtn.classList.remove("is-done");
        if (toast) toast.classList.remove("show");
      }, 2600);
    };

    var fallbackCopy = function () {
      var ta = document.createElement("textarea");
      ta.value = email; ta.setAttribute("readonly", "");
      ta.style.position = "fixed"; ta.style.opacity = "0";
      document.body.appendChild(ta); ta.select();
      var ok = false;
      try { ok = document.execCommand("copy"); } catch (err) { ok = false; }
      document.body.removeChild(ta);
      feedback(ok);
    };

    copyBtn.addEventListener("click", function () {
      if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(email).then(function () { feedback(true); }, fallbackCopy);
      } else {
        fallbackCopy();
      }
    });
  }

  /* ---------- Project detail page ---------- */
  var detail = $("#project-detail");
  if (detail && window.PROJECTS) {
    var list = window.PROJECTS;
    var slug = new URLSearchParams(window.location.search).get("p");
    var idx = -1;
    list.forEach(function (p, i) { if (p.slug === slug) idx = i; });
    var esc = function (s) {
      return String(s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; });
    };

    var accentTitle = function (t) {
      var m = String(t).match(/^(.*\s)(\S+)$/);
      return m ? esc(m[1]) + "<em>" + esc(m[2]) + "</em>" : "<em>" + esc(t) + "</em>";
    };

    if (idx === -1) {
      document.title = "Project not found | Muhammad Iskandar";
      detail.innerHTML =
        '<div class="page-head"><span class="eyebrow">Project detail</span><h1 class="page-title">Choose a <em>project</em></h1>' +
        '<p class="lead">That project could not be found. Pick one from the list below or go back to all projects.</p></div>' +
        '<ul class="grid grid-3" style="list-style:none;padding:0">' +
        list.map(function (p) {
          return '<li><a class="card quick-link" href="project-detail.html?p=' + p.slug + '"><span class="ql-title">' + esc(p.title) + '</span><span class="ql-desc">' + esc(p.course) + '</span></a></li>';
        }).join("") + "</ul>";
    } else {
      var p = list[idx];
      document.title = p.title + " | Muhammad Iskandar";
      var meta = document.querySelector('meta[name="description"]');
      if (meta) meta.setAttribute("content", p.title + " — " + p.summary);

      var shots;
      if (p.images.length) {
        shots = '<div class="gallery">' + p.images.map(function (im, n) {
          return '<figure class="shot reveal"><button type="button" data-lightbox="' + esc(im.src) + '" data-alt="' + esc(im.alt) + '" aria-label="Enlarge screenshot ' + (n + 1) + ': ' + esc(im.alt) + '">' +
            '<img src="' + esc(im.src) + '" alt="' + esc(im.alt) + '" loading="lazy"></button>' +
            '<figcaption>Screenshot ' + (n + 1) + " of " + p.images.length + " — select to enlarge</figcaption></figure>";
        }).join("") + "</div>";
      } else {
        shots = '<div class="text-hero" role="img" aria-label="' + esc(p.title) + ' icon">' + p.iconSvg + "</div>" +
          '<p class="lead" style="margin-top:1rem">This project is presented as a written summary. No screenshot is available for it yet.</p>';
      }

      var skills = p.qualities.length
        ? '<section class="section reveal"><h2 class="section-title">Qualities shown</h2><div class="tags">' +
          p.qualities.map(function (q) { return '<a class="tag" href="qualities.html#' + q.id + '">' + esc(q.label) + "</a>"; }).join("") + "</div></section>"
        : "";

      var prev = list[(idx - 1 + list.length) % list.length];
      var next = list[(idx + 1) % list.length];

      detail.innerHTML =
        '<nav class="breadcrumb" aria-label="Breadcrumb"><a href="projects.html">Projects</a><span aria-hidden="true">/</span><span aria-current="page">' + esc(p.title) + "</span></nav>" +
        '<div class="page-head reveal"><span class="eyebrow">' + esc(p.course) + "</span>" +
        '<h1 class="page-title">' + accentTitle(p.title) + "</h1>" +
        (p.subtitle ? '<p class="lead">' + esc(p.subtitle) + "</p>" : "") +
        '<div class="tags"><span class="tag">' + esc(p.semester) + '</span><span class="tag muted">' + (p.images.length ? p.images.length + " screenshot" + (p.images.length > 1 ? "s" : "") : "Written summary") + "</span></div>" +
        '<p class="detail-summary">' + esc(p.summary) + "</p></div>" +
        '<section class="section"><h2 class="section-title reveal">' + (p.images.length ? "Screenshots" : "Overview") + "</h2>" + shots + "</section>" +
        skills +
        '<nav class="pager" aria-label="Other projects">' +
        '<a class="card prev" href="project-detail.html?p=' + prev.slug + '"><small>&larr; Previous</small><span>' + esc(prev.title) + "</span></a>" +
        '<a class="card next" href="project-detail.html?p=' + next.slug + '"><small>Next &rarr;</small><span>' + esc(next.title) + "</span></a></nav>";

      $$(".reveal", detail).forEach(function (el, i) {
        if (reduceMotion || !("IntersectionObserver" in window)) { el.classList.add("in"); return; }
        el.style.setProperty("--d", (i % 3) * 0.08 + "s");
        var o2 = new IntersectionObserver(function (en) {
          if (en[0].isIntersecting) { el.classList.add("in"); o2.disconnect(); }
        }, { threshold: 0.1 });
        o2.observe(el);
      });
    }
  }
})();
