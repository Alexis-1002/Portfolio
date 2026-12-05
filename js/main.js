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

  /* ---------- Projects: chips + live search + empty state ---------- */
  var filterBar = $("[data-filters]");
  if (filterBar) {
    var cards = $$("[data-year]");
    var count = $("#result-count"), search = $("#proj-search"), empty = $("#empty-state"), grid = $("#project-grid");
    var current = "all";
    var applyFilters = function () {
      var q = search ? search.value.trim().toLowerCase() : "";
      var shown = 0;
      cards.forEach(function (card) {
        var chip = current === "all" || card.getAttribute("data-year") === current || (current === "shots" && card.hasAttribute("data-shots")) || (current === "text" && !card.hasAttribute("data-shots"));
        var text = !q || card.textContent.toLowerCase().indexOf(q) !== -1;
        var match = chip && text;
        card.hidden = !match;
        if (match) shown++;
      });
      if (count) count.textContent = "Showing " + shown + " of " + cards.length + " projects";
      if (empty) empty.hidden = shown !== 0;
      if (grid) grid.hidden = shown === 0;
    };
    filterBar.addEventListener("click", function (e) {
      var btn = e.target.closest("button[data-filter]");
      if (!btn) return;
      $$("button[data-filter]", filterBar).forEach(function (b) { b.setAttribute("aria-pressed", String(b === btn)); });
      current = btn.getAttribute("data-filter");
      applyFilters();
    });
    if (search) search.addEventListener("input", applyFilters);
    var clr = $("#clear-filters");
    if (clr) clr.addEventListener("click", function () {
      current = "all"; if (search) search.value = "";
      $$("button[data-filter]", filterBar).forEach(function (b) { b.setAttribute("aria-pressed", String(b.getAttribute("data-filter") === "all")); });
      applyFilters(); if (search) search.focus();
    });
  }

  /* ---------- Skills: category filter chips + icon fallback ---------- */
  $$("[data-skill-filters]").forEach(function (bar) {
    var scope = bar.closest(".skills") || document;
    var cards = $$(".skill-card", scope);
    var status = $(".skill-status", scope);
    bar.addEventListener("click", function (e) {
      var btn = e.target.closest("button[data-skill-filter]");
      if (!btn) return;
      $$("button[data-skill-filter]", bar).forEach(function (b) { b.setAttribute("aria-pressed", String(b === btn)); });
      var f = btn.getAttribute("data-skill-filter");
      var shown = 0;
      cards.forEach(function (c) {
        var match = f === "all" || c.getAttribute("data-cat") === f;
        c.hidden = !match;
        if (match) shown++;
      });
      if (status) status.textContent = "Showing " + shown + " of " + cards.length + " categories";
    });
  });

  // If a Devicon image fails (offline, blocked CDN), swap it for a text badge.
  function iconFallback(img) {
    var span = document.createElement("span");
    span.className = "fallback";
    span.setAttribute("aria-hidden", "true");
    span.textContent = img.getAttribute("data-fallback") || "?";
    if (img.parentNode) img.parentNode.replaceChild(span, img);
  }
  document.addEventListener("error", function (e) {
    if (e.target && e.target.tagName === "IMG" && e.target.hasAttribute("data-fallback")) iconFallback(e.target);
  }, true);
  $$("img[data-fallback]").forEach(function (img) {
    if (img.complete && img.naturalWidth === 0 && img.src) iconFallback(img);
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

  /* ---------- CV modal (focus trapped, Esc / outside click closes) ---------- */
  var cvDlg = $("#cv-modal");
  if (cvDlg && typeof cvDlg.showModal === "function") {
    var cvFrame = $(".cv-frame", cvDlg), cvTrigger = null;
    var focusables = function () {
      return $$("a[href], button:not([disabled]), iframe, [tabindex]:not([tabindex='-1'])", cvDlg).filter(function (el) { return el.offsetParent !== null; });
    };
    $$("[data-cv-open]").forEach(function (b) {
      b.addEventListener("click", function () {
        cvTrigger = b;
        if (cvFrame && !cvFrame.getAttribute("src")) cvFrame.setAttribute("src", cvFrame.getAttribute("data-src"));
        cvDlg.showModal();
      });
    });
    $$("[data-cv-close]", cvDlg).forEach(function (b) { b.addEventListener("click", function () { cvDlg.close(); }); });
    cvDlg.addEventListener("click", function (e) { if (e.target === cvDlg) cvDlg.close(); });
    cvDlg.addEventListener("close", function () { if (cvTrigger) cvTrigger.focus(); });
    cvDlg.addEventListener("keydown", function (e) {
      if (e.key !== "Tab") return;
      var f = focusables();
      if (!f.length) return;
      var first = f[0], last = f[f.length - 1];
      if (e.shiftKey && (document.activeElement === first || document.activeElement === cvDlg)) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    });
  } else {
    // No <dialog> support: View CV simply opens the PDF.
    $$("[data-cv-open]").forEach(function (b) {
      b.addEventListener("click", function () { window.open("assets/Muhammad-Iskandar-CV.pdf", "_blank", "noopener"); });
    });
  }

  /* ---------- Contact form: live validation, counter, mailto ---------- */
  var form = $("#talk-form");
  if (form) {
    var MIN = 30, TO = "iskandaralex2005@gmail.com";
    var fName = $("#f-name"), fEmail = $("#f-email"), fMsg = $("#f-message");
    var counter = $("#f-message-count"), success = $("#form-success"), successText = $("#form-success-text");
    var touched = {};
    var checks = {
      name: function () { return fName.value.trim() ? "" : "Please enter your name."; },
      email: function () {
        var v = fEmail.value.trim();
        if (!v) return "Please enter your email address.";
        return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v) ? "" : "Enter a valid email address, like name@example.com.";
      },
      message: function () {
        var n = fMsg.value.trim().length;
        if (!n) return "Please write a message.";
        return n < MIN ? "Your message needs at least " + MIN + " characters (" + (MIN - n) + " more)." : "";
      }
    };
    var inputs = { name: fName, email: fEmail, message: fMsg };
    function show(key) {
      var input = inputs[key], wrap = input.closest(".field"), err = $("#f-" + key + "-err");
      var msg = checks[key]();
      var visible = touched[key];
      err.textContent = visible ? msg : "";
      wrap.classList.toggle("invalid", visible && !!msg);
      wrap.classList.toggle("valid", visible && !msg);
      input.setAttribute("aria-invalid", String(visible && !!msg));
      return msg;
    }
    function count() {
      var n = fMsg.value.trim().length;
      counter.textContent = n + " / " + MIN + " minimum";
      counter.classList.toggle("ok", n >= MIN);
    }
    Object.keys(inputs).forEach(function (k) {
      inputs[k].addEventListener("input", function () { touched[k] = true; show(k); if (k === "message") count(); });
      inputs[k].addEventListener("blur", function () { touched[k] = true; show(k); });
    });
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var firstBad = null;
      Object.keys(inputs).forEach(function (k) { touched[k] = true; if (show(k) && !firstBad) firstBad = inputs[k]; });
      success.hidden = true;
      if (firstBad) { firstBad.focus(); return; }
      var name = fName.value.trim(), from = fEmail.value.trim(), msg = fMsg.value.trim();
      var subject = "Portfolio message from " + name;
      var body = msg + "\n\n--\nName: " + name + "\nReply to: " + from;
      window.location.href = "mailto:" + TO + "?subject=" + encodeURIComponent(subject) + "&body=" + encodeURIComponent(body);
      successText.textContent = "Thanks, " + name + "! Your email app should now be open with your message filled in. Press Send there to deliver it. If nothing opened, write to " + TO + " directly.";
      success.hidden = false;
    });
    count();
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
            '<figcaption>' + (im.caption ? esc(im.caption) + " (" + (n + 1) + " of " + p.images.length + ") — select to enlarge" : 'Screenshot ' + (n + 1) + " of " + p.images.length + " — select to enlarge") + '</figcaption></figure>';
        }).join("") + "</div>";
      } else {
        shots = '<div class="text-hero" role="img" aria-label="' + esc(p.title) + ' icon">' + p.iconSvg + "</div>" +
          '<p class="lead" style="margin-top:1rem">This project is presented as a written summary. No screenshot is available for it yet.</p>';
      }

      var block = function (title, inner) {
        return '<section class="section detail-block reveal"><h2 class="section-title">' + title + "</h2>" + inner + "</section>";
      };
      var paras = function (arr) { return arr.map(function (t) { return "<p>" + esc(t) + "</p>"; }).join(""); };

      var overview = (p.subtitle ? '<p class="lead">' + esc(p.subtitle) + "</p>" : "") +
        "<p>" + esc(p.summary) + "</p>" +
        '<div class="tags"><span class="tag">' + esc(p.course) + '</span><span class="tag">' + esc(p.semester) + "</span></div>";

      var roleHtml = (p.mode ? "<p>" + (p.mode === "solo" ? "Solo project." : "Team project.") + "</p>" : "") + paras(p.role);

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
        '<div class="tags"><span class="tag">' + esc(p.semester) + '</span><span class="tag muted">' + (p.images.length ? p.images.length + " screenshot" + (p.images.length > 1 ? "s" : "") : "Written summary") + "</span></div></div>" +
        block("Overview", overview) +
        (roleHtml ? block("My role", roleHtml) : "") +
        block("What I built", shots) +
        (p.learned.length ? block("What I learned", paras(p.learned)) : "") +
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

  /* ---------- Hero typing effect (static text when reduced motion) ---------- */
  var roleEl = $(".hero .role");
  if (roleEl && !reduceMotion) {
    var lines = [
      "Computer Science (Software Development) student at UTeM",
      "I build software across algorithms, operating systems, distributed systems, and AI",
      "Looking for a software development internship"
    ];
    var staticText = roleEl.textContent;
    roleEl.textContent = "";
    var sr = document.createElement("span"); sr.className = "sr-only"; sr.textContent = staticText;
    var typed = document.createElement("span"); typed.setAttribute("aria-hidden", "true");
    var caret = document.createElement("span"); caret.className = "caret"; caret.setAttribute("aria-hidden", "true");
    roleEl.appendChild(sr); roleEl.appendChild(typed); roleEl.appendChild(caret);
    roleEl.classList.add("typing");
    var li = 0, ci = 0, del = false;
    var tick = function () {
      var line = lines[li];
      if (!del) {
        ci++; typed.textContent = line.slice(0, ci);
        if (ci === line.length) { del = true; return setTimeout(tick, 2200); }
        return setTimeout(tick, 45);
      }
      ci--; typed.textContent = line.slice(0, ci);
      if (ci === 0) { del = false; li = (li + 1) % lines.length; return setTimeout(tick, 400); }
      setTimeout(tick, 22);
    };
    tick();
  }

  /* ---------- Cursor-following glow on cards ---------- */
  if (!reduceMotion && window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
    document.addEventListener("pointermove", function (e) {
      var card = e.target.closest && e.target.closest(".card");
      if (!card) return;
      var r = card.getBoundingClientRect();
      card.style.setProperty("--mx", (e.clientX - r.left) + "px");
      card.style.setProperty("--my", (e.clientY - r.top) + "px");
    }, { passive: true });
  }

  /* ---------- Command palette (Ctrl+K or /) ---------- */
  if (typeof HTMLDialogElement !== "undefined") {
    var items = [
      { t: "Home", k: "page index start", h: "index.html", type: "Page" },
      { t: "About", k: "page me skills tools languages", h: "about.html", type: "Page" },
      { t: "Academic", k: "page education uteM certificate dean's list", h: "academic.html", type: "Page" },
      { t: "Projects", k: "page work", h: "projects.html", type: "Page" },
      { t: "Qualities", k: "page strengths", h: "qualities.html", type: "Page" },
      { t: "Contact", k: "page email message linkedin github talk", h: "contact.html", type: "Page" }
    ];
    (window.PROJECTS || []).forEach(function (p) {
      items.push({ t: p.title, k: p.course + " " + p.semester + " project", h: "project-detail.html?p=" + p.slug, type: "Project" });
    });
    items.push({ t: "Download CV", k: "resume pdf cv", h: "assets/Muhammad-Iskandar-CV.pdf", type: "Action", dl: true });

    var pal = document.createElement("dialog");
    pal.className = "palette"; pal.setAttribute("aria-label", "Command palette");
    pal.innerHTML = '<input class="palette-input" type="text" role="combobox" aria-expanded="true" aria-controls="palette-list" aria-autocomplete="list" aria-label="Search pages, projects and actions" placeholder="Jump to a page, project or action…" autocomplete="off" spellcheck="false">' +
      '<ul class="palette-list" id="palette-list" role="listbox" aria-label="Results"></ul>' +
      '<p class="palette-foot"><span class="sr-only" role="status" aria-live="polite" id="palette-status"></span><kbd>↑</kbd><kbd>↓</kbd> move <kbd>Enter</kbd> go <kbd>Esc</kbd> close</p>';
    document.body.appendChild(pal);
    var pIn = $(".palette-input", pal), pList = $(".palette-list", pal), pStat = $("#palette-status", pal);
    var shown = [], sel = 0, pTrigger = null;

    var render = function () {
      var q = pIn.value.trim().toLowerCase().split(/\s+/).filter(Boolean);
      shown = items.filter(function (it) {
        var hay = (it.t + " " + it.k + " " + it.type).toLowerCase();
        return q.every(function (w) { return hay.indexOf(w) !== -1; });
      });
      sel = Math.min(sel, Math.max(shown.length - 1, 0));
      pList.innerHTML = "";
      shown.forEach(function (it, i) {
        var li = document.createElement("li");
        li.id = "pal-" + i; li.setAttribute("role", "option"); li.setAttribute("aria-selected", String(i === sel));
        li.innerHTML = '<span class="pal-title"></span><span class="pal-type"></span>';
        li.firstChild.textContent = it.t; li.lastChild.textContent = it.type;
        li.addEventListener("click", function () { go(it); });
        li.addEventListener("mousemove", function () { if (sel !== i) { sel = i; mark(); } });
        pList.appendChild(li);
      });
      if (!shown.length) pList.innerHTML = '<li class="pal-empty" role="presentation">No matches</li>';
      pStat.textContent = shown.length + (shown.length === 1 ? " result" : " results");
      mark();
    };
    var mark = function () {
      $$("[role=option]", pList).forEach(function (li, i) { li.setAttribute("aria-selected", String(i === sel)); });
      var cur = $("#pal-" + sel, pList);
      if (cur) { pIn.setAttribute("aria-activedescendant", "pal-" + sel); cur.scrollIntoView({ block: "nearest" }); }
      else pIn.removeAttribute("aria-activedescendant");
    };
    var go = function (it) {
      pal.close();
      if (it.dl) {
        var a = document.createElement("a"); a.href = it.h; a.download = ""; document.body.appendChild(a); a.click(); a.remove();
      } else window.location.href = it.h;
    };
    var openPal = function () {
      if (pal.open) return;
      pTrigger = document.activeElement; pIn.value = ""; sel = 0; render(); pal.showModal(); pIn.focus();
    };
    pIn.addEventListener("input", function () { sel = 0; render(); });
    pal.addEventListener("keydown", function (e) {
      if (e.key === "ArrowDown") { e.preventDefault(); if (shown.length) { sel = (sel + 1) % shown.length; mark(); } }
      else if (e.key === "ArrowUp") { e.preventDefault(); if (shown.length) { sel = (sel - 1 + shown.length) % shown.length; mark(); } }
      else if (e.key === "Enter") { e.preventDefault(); if (shown[sel]) go(shown[sel]); }
      else if (e.key === "Tab") { e.preventDefault(); pIn.focus(); }
    });
    pal.addEventListener("click", function (e) { if (e.target === pal) pal.close(); });
    pal.addEventListener("close", function () { if (pTrigger && pTrigger.focus && document.contains(pTrigger)) pTrigger.focus(); });
    document.addEventListener("keydown", function (e) {
      var typing = /^(INPUT|TEXTAREA|SELECT)$/.test((e.target.tagName || "")) || e.target.isContentEditable;
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") { e.preventDefault(); openPal(); }
      else if (e.key === "/" && !typing && !e.ctrlKey && !e.metaKey && !e.altKey && !document.querySelector("dialog[open]")) { e.preventDefault(); openPal(); }
    });
    var hint = $(".kbd-hint");
    if (hint) { hint.style.cursor = "pointer"; hint.addEventListener("click", openPal); }
  }
})();
