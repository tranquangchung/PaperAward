/* FeatureBench (ICLR 2026) — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/featurebench-iclr2026.js"></script>
 *        PaperAnim.mount(document.getElementById('stage'));
 * Optional: ?step=N (1-based) in the page URL opens the animation paused on that step.
 */
(function () {
  "use strict";
  var NS = "http://www.w3.org/2000/svg";

  /* ---------- tiny DOM/SVG helpers ---------- */
  function S(tag, attrs, parent) {
    var n = document.createElementNS(NS, tag);
    if (attrs) for (var k in attrs) n.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(n);
    return n;
  }
  function TX(parent, x, y, str, attrs) {
    var a = { x: x, y: y, fill: C.sub, "font-size": 16 };
    if (attrs) for (var k in attrs) a[k] = attrs[k];
    var n = S("text", a, parent);
    n.textContent = str;
    return n;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function ease(t) { return t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t); }
  function fmt(n) { return Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ","); }

  /* ---------- palette ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0"
  };

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }
  function heading(g, str) { TX(g, 480, 118, str, { fill: C.ink, "font-size": 17, "font-weight": "600", "text-anchor": "middle", "font-family": "system-ui, sans-serif" }); }

  /* horizontal bar with label + value, returns update(e) */
  function hbar(g, x, y, w, h, col, label, valueText) {
    var grp = S("g", null, g);
    TX(grp, x, y - 7, label, { "font-size": 15, fill: C.sub });
    S("rect", { x: x, y: y, width: w, height: h, rx: 5, fill: C.line }, grp);
    var fill = S("rect", { x: x, y: y, width: 0, height: h, rx: 5, fill: col }, grp);
    var val = TX(grp, x + w + 10, y + h - 6, valueText, { "font-size": 15, "font-weight": 700, fill: col });
    val.setAttribute("opacity", 0);
    return {
      set: function (frac, showVal) {
        fill.setAttribute("width", Math.max(2, w * frac));
        val.setAttribute("opacity", showVal ? 1 : 0);
      }
    };
  }

  /* ============ scene 1 — bug fix vs feature dev ============ */
  step("Fixing a bug and building a feature are different jobs.",
    "Same model, same repositories: 74.4% on SWE-bench bug fixes vs 5.2% on FeatureBench features.",
    function (g) {
      heading(g, "One model, two very different jobs");
      var defs = [
        { x: 100, title: "FIX A BUG", sub: "SWE-bench Verified", val: 74.4, col: C.teal, txt: "74.4%" },
        { x: 540, title: "BUILD A FEATURE", sub: "FeatureBench (matched repos)", val: 5.2, col: C.red, txt: "5.2%" }
      ];
      var bars = [];
      defs.forEach(function (d) {
        TX(g, d.x, 175, d.title, { "font-size": 18, "font-weight": 800, fill: C.ink });
        TX(g, d.x, 200, d.sub, { "font-size": 15, fill: C.dim });
        S("rect", { x: d.x, y: 218, width: 320, height: 30, rx: 6, fill: C.line }, g);
        bars.push({ bar: S("rect", { x: d.x, y: 218, width: 0, height: 30, rx: 6, fill: d.col }, g), def: d });
        TX(g, d.x, 275, "Claude Opus 4.5 — % resolved", { "font-size": 14, fill: C.dim });
      });
      var big = TX(g, 480, 380, "", { "font-size": 64, "font-weight": 800, fill: C.orange, "text-anchor": "middle" });
      var cap = TX(g, 480, 418, "", { "font-size": 17, fill: C.sub, "text-anchor": "middle" });
      return {
        update: function (t) {
          var e = ease(t);
          bars.forEach(function (b, i) {
            var frac = (b.def.val / 100) * clamp(e * 1.6 - i * 0.6, 0, 1);
            b.bar.setAttribute("width", Math.max(2, 320 * frac));
          });
          big.textContent = e > 0.75 ? "14× harder" : "";
          cap.textContent = e > 0.75 ? "the same Claude Opus 4.5, asked to construct instead of repair" : "";
        }
      };
    });

  /* ============ scene 2 — complexity gap ============ */
  step("A FeatureBench task is far bigger: 4,818-word brief, 790-line gold patch.",
    "Table 3 — averages per task: SWE-bench (blue) vs FeatureBench level 1 (orange).",
    function (g) {
      heading(g, "What one task actually asks for");
      var rows = [
        { label: "Problem text (words)", a: 195.1, b: 4818.0, max: 4818, fmtA: "195.1", fmtB: "4,818" },
        { label: "Gold solution (lines)", a: 32.8, b: 790.2, max: 790.2, fmtA: "32.8", fmtB: "790.2" },
        { label: "Files touched", a: 1.7, b: 15.7, max: 15.7, fmtA: "1.7", fmtB: "15.7" },
        { label: "Fail-to-pass test points", a: 9.1, b: 62.7, max: 62.7, fmtA: "9.1", fmtB: "62.7" }
      ];
      var y = 158;
      rows.forEach(function (r) {
        TX(g, 70, y, r.label, { "font-size": 16, fill: C.ink });
        var wA = hbar(g, 70, y + 10, 760 * (r.a / r.max), 16, C.blue, "", "");
        var wB = hbar(g, 70, y + 44, 760 * (r.b / r.max), 16, C.orange, "", "");
        r.bars = [wA, wB];
        r.vals = [
          TX(g, 70 + 760 * (r.a / r.max) + 10, y + 23, r.fmtA, { "font-size": 14, "font-weight": 700, fill: C.blue }),
          TX(g, 70 + 760 * (r.b / r.max) + 10, y + 57, r.fmtB, { "font-size": 14, "font-weight": 700, fill: C.orange })
        ];
        r.vals.forEach(function (v) { v.setAttribute("opacity", 0); });
        y += 82;
      });
      TX(g, 70, 484, "Blue = SWE-bench, orange = FeatureBench; each pair is scaled to its own maximum — the shape gap is the story.",
        { "font-size": 14, fill: C.dim });
      return {
        update: function (t) {
          var e = ease(t);
          rows.forEach(function (r, i) {
            var f = clamp(e * 1.7 - i * 0.17, 0, 1);
            r.bars[0].set(f, f >= 1);
            r.bars[1].set(f, f >= 1);
            r.vals.forEach(function (v) { v.setAttribute("opacity", f >= 1 ? 1 : 0); });
          });
        }
      };
    });

  /* ============ scene 3 — task-mining pipeline ============ */
  step("Tasks are mined from real commits: keep the tests, delete the feature.",
    "Dynamic tracing + an object dependency graph decide what stays (P2P-reachable) and what is extracted (the gold patch).",
    function (g) {
      heading(g, "From one real commit to one verified benchmark task");
      var stages = [
        { t: "Real repo\n+ feature commit", c: C.sub },
        { t: "Docker env,\nvalidated by pytest", c: C.blue },
        { t: "Pick 1 F2P +\n5 P2P test files", c: C.teal },
        { t: "Trace runtime\n→ dependency graph", c: C.orange },
        { t: "Extract feature\n→ hidden gold patch", c: C.red }
      ];
      var boxes = [];
      stages.forEach(function (s, i) {
        var x = 52 + i * 178;
        var grp = S("g", { opacity: 0 }, g);
        S("rect", { x: x, y: 190, width: 156, height: 86, rx: 10, fill: C.bg, stroke: s.c, "stroke-width": 2 }, grp);
        var lines = s.t.split("\n");
        lines.forEach(function (ln, j) {
          TX(grp, x + 78, 226 + j * 22, ln, { "font-size": 15, "font-weight": 600, fill: C.ink, "text-anchor": "middle" });
        });
        boxes.push(grp);
        if (i < stages.length - 1)
          S("path", { d: "M" + (x + 156) + " 233 L" + (x + 176) + " 233 M" + (x + 170) + " 227 L" + (x + 177) + " 233 L" + (x + 170) + " 239", stroke: C.dim, fill: "none", "stroke-width": 1.6 }, grp);
      });
      /* keep vs extract split */
      var keep = TX(g, 480, 330, "", { "font-size": 17, "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
      var drop = TX(g, 480, 360, "", { "font-size": 17, "font-weight": 700, fill: C.red, "text-anchor": "middle" });
      var out = TX(g, 480, 415, "", { "font-size": 26, "font-weight": 800, fill: C.orange, "text-anchor": "middle" });
      return {
        update: function (t) {
          var e = ease(t);
          boxes.forEach(function (b, i) { b.setAttribute("opacity", clamp(e * 2.2 - i * 0.24, 0, 1)); });
          keep.textContent = e > 0.72 ? "KEEP: everything the 5 regression (P2P) tests touch" : "";
          drop.textContent = e > 0.8 ? "EXTRACT: the feature itself → hidden gold patch" : "";
          out.textContent = e > 0.9 ? "200 tasks · 3,825 environments · 24 repos" : "";
        }
      };
    });

  /* ============ scene 4 — headline collapse ============ */
  step("Claude Opus 4.5: 74.4% on bug fixes, 11.0% on features (5.2% on shared repos).",
    "Table 2 + Table 4 — the same agent, the same repositories, a very different job.",
    function (g) {
      heading(g, "The headline: construction, not repair");
      var defs = [
        { label: "SWE-bench Verified\n(bug fixes)", val: 74.4, col: C.teal, txt: "74.4%" },
        { label: "FeatureBench subset\n(same repos)", val: 5.2, col: C.red, txt: "5.2%" },
        { label: "FeatureBench full set\n(200 tasks)", val: 11.0, col: C.orange, txt: "11.0%" }
      ];
      var baseY = 430, maxH = 250, bars = [];
      defs.forEach(function (d, i) {
        var x = 170 + i * 260;
        var lbls = d.label.split("\n");
        bars.push({
          rect: S("rect", { x: x, y: baseY, width: 130, height: 0, rx: 8, fill: d.col }, g),
          val: TX(g, x + 65, baseY - 12, "", { "font-size": 26, "font-weight": 800, fill: d.col, "text-anchor": "middle" }),
          x: x, d: d
        });
        lbls.forEach(function (ln, j) {
          TX(g, x + 65, baseY + 24 + j * 20, ln, { "font-size": 15, fill: C.sub, "text-anchor": "middle" });
        });
      });
      S("line", { x1: 100, y1: baseY, x2: 860, y2: baseY, stroke: C.line, "stroke-width": 2 }, g);
      return {
        update: function (t) {
          var e = ease(t);
          bars.forEach(function (b, i) {
            var f = clamp(e * 1.8 - i * 0.3, 0, 1);
            var h = maxH * (b.d.val / 100) * f;
            b.rect.setAttribute("height", h);
            b.rect.setAttribute("y", baseY - h);
            b.val.setAttribute("y", baseY - h - 12);
            b.val.textContent = b.d.txt;
            b.val.setAttribute("opacity", f >= 1 ? 1 : 0);
          });
        }
      };
    });

  /* ============ scene 5 — test visibility ablation ============ */
  step("With function signatures removed, Gemini-3-Pro resolves 3.3%; showing the unit tests lifts it to 60.0% (Lite Set).",
    "Table 7 — hiding the interface spec and the tests costs up to 50 points of Resolved Rate.",
    function (g) {
      heading(g, "Interface clarity beats raw generation");
      var defs = [
        { label: "Gemini-3-Pro, nothing shown", a: 3.3, b: 60.0 },
        { label: "GPT-5.1-Codex, nothing shown", a: 16.7, b: 63.3 }
      ];
      var y = 190;
      defs.forEach(function (d) {
        TX(g, 90, y, d.label, { "font-size": 17, fill: C.ink });
        hbar(g, 90, y + 12, 300 * (d.a / 100), 20, C.red, "", "").set(1, true);
        TX(g, 90 + 300 * (d.a / 100) + 10, y + 27, d.a + "%", { "font-size": 16, "font-weight": 700, fill: C.red });
        TX(g, 90, y + 58, "same agent, shown the unit tests:", { "font-size": 14, fill: C.dim });
        var hb = hbar(g, 90, y + 68, 300 * (d.b / 100), 20, C.teal, "", "");
        var vt = TX(g, 90 + 300 * (d.b / 100) + 10, y + 83, d.b + "%", { "font-size": 16, "font-weight": 700, fill: C.teal });
        vt.setAttribute("opacity", 0);
        d.hb = hb; d.vt = vt;
        y += 150;
      });
      var plus = TX(g, 800, 300, "+50.0", { "font-size": 44, "font-weight": 800, fill: C.orange, "text-anchor": "middle" });
      TX(g, 800, 330, "points for Gemini-3-Pro", { "font-size": 15, fill: C.sub, "text-anchor": "middle" });
      plus.setAttribute("opacity", 0);
      return {
        update: function (t) {
          var e = ease(t);
          defs.forEach(function (d) {
            var f = clamp(e * 1.6 - 0.3, 0, 1);
            d.hb.set(f, true);
            d.vt.setAttribute("opacity", f >= 1 ? 1 : 0);
          });
          plus.setAttribute("opacity", e > 0.8 ? 1 : 0);
        }
      };
    });

  /* ============ scene 6 — what to remember ============ */
  step("State of 2026 agents: superb repair shops, cautious construction crews.",
    "Best full-set Resolved Rate: 12.5% (Codex + GPT-5.1-Codex); models average over 1M input tokens per task.",
    function (g) {
      heading(g, "Three numbers to remember");
      var cards = [
        { big: "12.5%", lab: "best Resolved Rate\n(Codex + GPT-5.1-Codex, full set)", col: C.teal },
        { big: "1M+", lab: "input tokens per task\n(long-horizon repo reading)", col: C.blue },
        { big: "NameError", lab: "top failure mode\n(broken cross-file wiring)", col: C.red }
      ];
      var grp = [];
      cards.forEach(function (c, i) {
        var x = 60 + i * 290;
        var gg = S("g", { opacity: 0 }, g);
        S("rect", { x: x, y: 180, width: 260, height: 180, rx: 14, fill: C.bg, stroke: C.line, "stroke-width": 2 }, gg);
        TX(gg, x + 130, 250, c.big, { "font-size": 34, "font-weight": 800, fill: c.col, "text-anchor": "middle" });
        c.lab.split("\n").forEach(function (ln, j) {
          TX(gg, x + 130, 295 + j * 22, ln, { "font-size": 15, fill: C.sub, "text-anchor": "middle" });
        });
        grp.push(gg);
      });
      var fin = TX(g, 480, 420, "", { "font-size": 18, "font-weight": 600, fill: C.orange, "text-anchor": "middle" });
      return {
        update: function (t) {
          var e = ease(t);
          grp.forEach(function (gg, i) { gg.setAttribute("opacity", clamp(e * 2 - i * 0.25, 0, 1)); });
          fin.textContent = e > 0.85 ? "Until agents stop guessing APIs, features stay 10× harder than bugs." : "";
        }
      };
    });

  /* ============ mount ============ */
  var DUR = 2600, HOLD = 500; /* ms per step, pause between steps */

  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";

    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;" +
      "padding:14px 16px 12px;color:" + C.ink + ";font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;";
    el.appendChild(root);

    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "FeatureBench: can agents build features?", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "200 verified tasks mined from 24 real repos — and even Claude Opus 4.5 resolves only ~1 in 10.",
      { "font-size": 17, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 16, fill: C.dim });

    var scenes = STEPS.map(function (st) {
      var g = S("g", { display: "none" }, svg);
      var api = st.build(g);
      return { g: g, api: api, caption: st.caption, footer: st.footer };
    });

    /* controls */
    var st = document.createElement("style");
    st.textContent =
      ".pwa-ctl{display:flex;flex-wrap:wrap;align-items:center;gap:10px;margin-top:12px}" +
      ".pwa-ctl button{min-height:44px;padding:10px 20px;font-size:16px;font-weight:700;line-height:1;" +
      "border:0;border-radius:10px;cursor:pointer;font-family:inherit;transition:filter .15s ease}" +
      ".pwa-ctl button:hover{filter:brightness(1.15)}" +
      ".pwa-ctl button:active{transform:translateY(1px)}" +
      ".pwa-ctl button:focus-visible{outline:3px solid #ffffff;outline-offset:2px}" +
      ".pwa-ctl .pwa-nav{background:#3b82f6;color:#ffffff}" +
      ".pwa-ctl .pwa-play{background:#2dd4bf;color:#04231c}";
    root.appendChild(st);
    var bar = document.createElement("div");
    bar.className = "pwa-ctl";
    root.appendChild(bar);
    function btn(label, cls, title) {
      var b = document.createElement("button");
      b.textContent = label; b.title = title; b.className = cls;
      bar.appendChild(b);
      return b;
    }
    var bPrev = btn("◀ Prev", "pwa-nav", "Previous step");
    var bPlay = btn("Pause", "pwa-play", "Play / pause");
    var bNext = btn("Next ▶", "pwa-nav", "Next step");
    var capTx = document.createElement("div");
    capTx.style.cssText = "flex:1 1 240px;font-size:15px;color:#c6d0da;min-width:0;";
    bar.appendChild(capTx);
    var indTx = document.createElement("div");
    indTx.style.cssText = "font-size:14px;color:" + C.dim + ";font-variant-numeric:tabular-nums;white-space:nowrap;";
    bar.appendChild(indTx);

    /* state */
    var idx = 0, t = 0, playing = true, last = null, raf = 0;
    var qs = new URLSearchParams(location.search);
    var qStep = parseInt(qs.get("step"), 10);
    var reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!isNaN(qStep) && qStep >= 1) { idx = clamp(qStep - 1, 0, scenes.length - 1); t = 1; playing = false; }
    else if (reduced) { t = 1; playing = false; }

    function render() {
      for (var i = 0; i < scenes.length; i++) scenes[i].g.setAttribute("display", i === idx ? "inline" : "none");
      var sc = scenes[idx];
      sc.api.update(clamp(t, 0, 1));
      footerTx.textContent = sc.footer;
      footerTx.setAttribute("font-size", sc.footer.length > 100 ? 14 : 16);
      capTx.textContent = sc.caption;
      indTx.textContent = "step " + (idx + 1) + " / " + scenes.length;
      bPlay.textContent = playing ? "Pause" : "Play";
      bPlay.title = playing ? "Pause" : "Play";
    }
    function tick(ts) {
      raf = requestAnimationFrame(tick);
      if (last == null) last = ts;
      var dt = ts - last; last = ts;
      if (!playing) return;
      t += dt / DUR;
      if (t >= 1 + HOLD / DUR) { t = 0; idx = (idx + 1) % scenes.length; }
      render();
    }
    bPrev.onclick = function () { idx = (idx + scenes.length - 1) % scenes.length; t = playing ? 0 : 1; render(); };
    bNext.onclick = function () { idx = (idx + 1) % scenes.length; t = playing ? 0 : 1; render(); };
    bPlay.onclick = function () { playing = !playing; last = null; if (playing && t >= 1) t = 0; render(); };

    render();
    raf = requestAnimationFrame(tick);

    el._pwaDestroy = function () {
      cancelAnimationFrame(raf);
      el.innerHTML = "";
      el._pwaDestroy = null;
    };
    return { destroy: el._pwaDestroy };
  }

  window.PaperAnim = { mount: mount };
})();