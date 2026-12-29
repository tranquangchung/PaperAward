/* Don't Stop Pretraining (ACL 2020) — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/dont-stop-acl2020.js"></script>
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
  function ease(t) { return t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t); }

  /* ---------- palette (our own, on a dark card) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0"
  };

  function legend(parent, items, y) {
    var x = 40, i, it;
    for (i = 0; i < items.length; i++) {
      it = items[i];
      S("rect", { x: x, y: y - 11, width: 13, height: 13, rx: 3, fill: it.c }, parent);
      var t = TX(parent, x + 19, y, it.label, { "font-size": 15 });
      x += 19 + it.label.length * 7.6 + 26;
    }
  }
  function makeCounters(parent, defs) {
    var bigs = [], i;
    for (i = 0; i < defs.length; i++) {
      bigs.push(TX(parent, defs[i].x, 442, "", {
        "font-size": 40, "font-weight": 800, fill: defs[i].c, "text-anchor": "middle"
      }));
      TX(parent, defs[i].x, 468, defs[i].label, { "font-size": 15, "text-anchor": "middle", fill: C.dim });
    }
    return {
      set: function (vals) { for (var i = 0; i < bigs.length; i++) bigs[i].textContent = vals[i]; },
      hide: function (v) { for (var i = 0; i < bigs.length; i++) bigs[i].setAttribute("opacity", v); }
    };
  }

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  /* ============ scene 1 — domains speak different vocabularies ============ */
  step("BioMed and CS share few top-10K words with the pretraining corpus (27% and 19%); News shares 54%.",
    "Vocabulary overlap = shared words in the top-10K (stopwords excluded) — Figure 2 of the paper",
    function (g) {
      TX(g, 40, 150, "Vocabulary overlap between two text sources (%)", { "font-size": 16, fill: C.sub });
      var rows = [
        { lab: "News ↔ PT", v: 54.1, c: C.teal },
        { lab: "Reviews ↔ News", v: 40.0, c: C.teal },
        { lab: "BioMed ↔ PT", v: 27.3, c: C.orange },
        { lab: "CS ↔ PT", v: 19.2, c: C.red }
      ];
      var bars = [], labs = [], i;
      for (i = 0; i < rows.length; i++) {
        var y = 185 + i * 48;
        TX(g, 40, y + 18, rows[i].lab, { "font-size": 15, fill: C.ink });
        bars.push(S("rect", { x: 270, y: y, width: 0, height: 24, rx: 4, fill: rows[i].c }, g));
        labs.push(TX(g, 0, y + 18, "", { "font-size": 15, fill: C.ink }));
      }
      S("line", { x1: 270, y1: 175, x2: 270, y2: 360, stroke: C.line, "stroke-width": 1 }, g);
      TX(g, 40, 390, "Low overlap means the domain genuinely speaks a different language than the pretraining data.",
        { "font-size": 15, fill: C.dim });
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "best overlap (News ↔ PT)" },
        { x: 480, c: C.red, label: "weakest overlap (CS ↔ PT)" },
        { x: 780, c: C.blue, label: "words compared" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), i2, w;
          for (i2 = 0; i2 < rows.length; i2++) {
            w = rows[i2].v * 10.8 * clamp(e * 1.6 - i2 * 0.15, 0, 1);
            bars[i2].setAttribute("width", w);
            labs[i2].setAttribute("x", 280 + w);
            labs[i2].textContent = w > 20 ? rows[i2].v.toFixed(1) + "%" : "";
          }
          ctr.set([e > 0.3 ? "54.1%" : "—", e > 0.75 ? "19.2%" : "—", "10K"]);
        }
      };
    });

  /* ============ scene 2 — dapt keeps the masked-LM training going ============ */
  step("dapt: keep training the masked LM on domain text — held-out loss falls in three of four domains.",
    "Table 1: held-out masked-LM loss before → after dapt; News is the one domain where the loss rises, yet its tasks do not suffer",
    function (g) {
      legend(g, [
        { c: "#3d4956", label: "RoBERTa loss" },
        { c: C.teal, label: "after dapt" },
        { c: C.orange, label: "after dapt (News)" }
      ], 122);
      var data = [
        { name: "BioMed", a: 1.32, b: 0.99, c: C.teal },
        { name: "CS", a: 1.63, b: 1.34, c: C.teal },
        { name: "News", a: 1.08, b: 1.16, c: C.orange },
        { name: "Reviews", a: 2.10, b: 1.93, c: C.teal }
      ];
      var base = 380, scale = 130, i;
      var barA = [], barB = [], labA = [], labB = [], d;
      for (i = 0; i < 4; i++) {
        d = data[i];
        var cx = 180 + i * 200;
        barA.push(S("rect", { x: cx - 26, y: base, width: 22, height: 0, rx: 3, fill: "#3d4956" }, g));
        barB.push(S("rect", { x: cx + 4, y: base, width: 22, height: 0, rx: 3, fill: d.c }, g));
        labA.push(TX(g, cx - 15, 0, d.a.toFixed(2), { "font-size": 14, fill: C.sub, "text-anchor": "middle", opacity: 0 }));
        labB.push(TX(g, cx + 15, 0, d.b.toFixed(2), { "font-size": 14, fill: d.c, "text-anchor": "middle", "font-weight": 700, opacity: 0 }));
        TX(g, cx, 402, d.name, { "font-size": 15, fill: C.sub, "text-anchor": "middle" });
      }
      S("line", { x1: 60, y1: base, x2: 900, y2: base, stroke: C.line, "stroke-width": 1 }, g);
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "BioMed loss change" },
        { x: 480, c: C.teal, label: "CS loss change" },
        { x: 780, c: C.orange, label: "News loss change" }
      ]);
      return {
        update: function (t) {
          var g1 = ease(clamp(t / 0.45, 0, 1));
          var g2 = ease(clamp((t - 0.35) / 0.55, 0, 1));
          var i2, h;
          for (i2 = 0; i2 < 4; i2++) {
            h = data[i2].a * scale * g1;
            barA[i2].setAttribute("height", h);
            barA[i2].setAttribute("y", base - h);
            h = data[i2].b * scale * g2;
            barB[i2].setAttribute("height", h);
            barB[i2].setAttribute("y", base - h);
            labA[i2].setAttribute("y", base - data[i2].a * scale * g1 - 6);
            labA[i2].setAttribute("opacity", g1);
            labB[i2].setAttribute("y", base - data[i2].b * scale * g2 - 6);
            labB[i2].setAttribute("opacity", g2);
          }
          ctr.set([g2 > 0.9 ? "−0.33" : "—", g2 > 0.9 ? "−0.29" : "—", g2 > 0.9 ? "+0.08" : "—"]);
        }
      };
    });

  /* ============ scene 3 — dapt helps; just keep training on a mix hurts ============ */
  step("dapt lifts most tasks — but continued training on an irrelevant domain (¬dapt) can hurt.",
    "Table 3 (macro/micro-F1): RoBERTa vs +dapt vs ¬dapt, which keeps training on general + domain text mixed together",
    function (g) {
      legend(g, [
        { c: "#3d4956", label: "RoBERTa" },
        { c: C.teal, label: "+ dapt" },
        { c: C.red, label: "¬ dapt" }
      ], 122);
      var groups = [
        { name: "ACL-ARC", v: [63.0, 75.4, 66.4] },
        { name: "SciERC", v: [77.3, 80.8, 79.2] },
        { name: "ChemProt", v: [81.9, 84.2, 79.4] },
        { name: "HyperPartisan", v: [86.6, 88.2, 76.4] }
      ];
      var base = 390, scale = 7, off = 55, x0 = 117, gp = 215;
      var bars = [], vals = [], gi, bi;
      var cols = ["#3d4956", C.teal, C.red];
      for (gi = 0; gi < 4; gi++) {
        var gx = x0 + gi * gp;
        for (bi = 0; bi < 3; bi++) {
          bars.push({ el: S("rect", { x: gx + bi * 28, y: base, width: 24, height: 0, rx: 3, fill: cols[bi] }, g), v: groups[gi].v[bi], order: gi * 3 + bi });
          vals.push(TX(g, gx + bi * 28 + 12, 0, "", { "font-size": 12, fill: bi === 1 ? C.teal : (bi === 2 ? C.red : C.sub), "text-anchor": "middle", opacity: 0 }));
        }
        TX(g, gx + 32, 412, groups[gi].name, { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
      }
      S("line", { x1: 60, y1: base, x2: 900, y2: base, stroke: C.line, "stroke-width": 1 }, g);
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "ACL-ARC gain from dapt" },
        { x: 480, c: C.red, label: "HyperPartisan loss (¬dapt)" },
        { x: 780, c: C.teal, label: "ChemProt gain from dapt" }
      ]);
      return {
        update: function (t) {
          var i2, b, h;
          for (i2 = 0; i2 < bars.length; i2++) {
            b = bars[i2];
            var gr = ease(clamp((t * 1.9 - b.order * 0.09), 0, 1));
            h = (b.v - off) * scale * gr;
            b.el.setAttribute("height", h);
            b.el.setAttribute("y", base - h);
            vals[i2].setAttribute("y", base - h - 5);
            vals[i2].setAttribute("opacity", gr > 0.85 ? 1 : 0);
            vals[i2].textContent = gr > 0.85 ? b.v.toFixed(1) : "";
          }
          ctr.set([t > 0.5 ? "+12.4" : "—", t > 0.75 ? "−10.2" : "—", t > 0.9 ? "+2.3" : "—"]);
        }
      };
    });

  /* ============ scene 4 — tapt stacks on top ============ */
  step("tapt: keep masked prediction going on the task's own text — it stacks with dapt.",
    "Table 5: tapt (task text only) vs dapt+tapt (domain text first, then task text) on four of the eight tasks",
    function (g) {
      legend(g, [
        { c: C.blue, label: "tapt" },
        { c: C.teal, label: "dapt + tapt" }
      ], 122);
      TX(g, 40, 168, "tapt = 100 epochs on the task's unlabeled text, re-masking every epoch (p = 0.15)",
        { "font-size": 15, fill: C.dim });
      var groups = [
        { name: "ACL-ARC", v: [67.4, 75.6] },
        { name: "SciERC", v: [79.3, 81.3] },
        { name: "ChemProt", v: [82.6, 84.4] },
        { name: "RCT", v: [87.7, 87.8] }
      ];
      var base = 390, scale = 7, off = 55, x0 = 130, gp = 205;
      var bars = [], vals = [], gi, bi;
      var cols = [C.blue, C.teal];
      for (gi = 0; gi < 4; gi++) {
        var gx = x0 + gi * gp;
        for (bi = 0; bi < 2; bi++) {
          bars.push({ el: S("rect", { x: gx + bi * 34, y: base, width: 30, height: 0, rx: 3, fill: cols[bi] }, g), v: groups[gi].v[bi], order: gi * 2 + bi });
          vals.push(TX(g, gx + bi * 34 + 15, 0, "", { "font-size": 13, fill: cols[bi], "text-anchor": "middle", "font-weight": 700, opacity: 0 }));
        }
        TX(g, gx + 32, 412, groups[gi].name, { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
      }
      S("line", { x1: 60, y1: base, x2: 900, y2: base, stroke: C.line, "stroke-width": 1 }, g);
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "ACL-ARC (dapt+tapt)" },
        { x: 480, c: C.teal, label: "SciERC (dapt+tapt)" },
        { x: 780, c: C.teal, label: "ChemProt (dapt+tapt)" }
      ]);
      return {
        update: function (t) {
          var i2, b, h;
          for (i2 = 0; i2 < bars.length; i2++) {
            b = bars[i2];
            var gr = ease(clamp(t * 1.8 - b.order * 0.07, 0, 1));
            h = (b.v - off) * scale * gr;
            b.el.setAttribute("height", h);
            b.el.setAttribute("y", base - h);
            vals[i2].setAttribute("y", base - h - 6);
            vals[i2].setAttribute("opacity", gr > 0.85 ? 1 : 0);
            vals[i2].textContent = gr > 0.85 ? b.v.toFixed(1) : "";
          }
          ctr.set([t > 0.4 ? "75.6" : "—", t > 0.6 ? "81.3" : "—", t > 0.8 ? "84.4" : "—"]);
        }
      };
    });

  /* ============ scene 5 — both are dirt cheap ============ */
  step("On RCT-500, tapt's 80 KB of task text gets within 2.7 F1 of dapt's 47 GB.",
    "Table 9 (RCT-500, macro-F1): bar length ∝ training steps; Curated-tapt picks its unlabeled data by domain similarity",
    function (g) {
      TX(g, 40, 152, "All rows adapt RoBERTa for RCT-500: 500 labeled examples, the rest of RCT stays unlabeled.",
        { "font-size": 15, fill: C.dim });
      var rows = [
        { name: "tapt", steps: 0.2, sub: "500 docs · 80 KB", score: "79.8", c: C.blue },
        { name: "Curated-tapt", steps: 8.8, sub: "180K docs · 27 MB", score: "83.4", c: C.orange },
        { name: "dapt", steps: 12.5, sub: "25M docs · 47 GB", score: "82.5", c: C.teal }
      ];
      var barLen = [], scoreTx = [], i;
      for (i = 0; i < 3; i++) {
        var y = 205 + i * 68;
        TX(g, 40, y + 4, rows[i].name, { "font-size": 18, fill: C.ink, "font-weight": 700 });
        TX(g, 40, y + 24, rows[i].sub, { "font-size": 13, fill: C.dim });
        barLen.push(S("rect", { x: 250, y: y - 12, width: 0, height: 24, rx: 4, fill: rows[i].c }, g));
        scoreTx.push(TX(g, 880, y + 8, "", { "font-size": 24, "font-weight": 800, fill: rows[i].c, "text-anchor": "end", opacity: 0 }));
      }
      var ctr = makeCounters(g, [
        { x: 180, c: C.blue, label: "tapt data size" },
        { x: 480, c: C.teal, label: "dapt data size" },
        { x: 780, c: C.orange, label: "tapt speedup vs dapt" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), i2, w, tx2;
          for (i2 = 0; i2 < 3; i2++) {
            w = rows[i2].steps * 24 * clamp(e * 1.5 - i2 * 0.12, 0, 1);
            barLen[i2].setAttribute("width", Math.max(w, rows[i2].steps > 1 ? 0 : 3));
            var lab = barLen[i2].previousSibling;
            scoreTx[i2].setAttribute("opacity", clamp(e * 1.6 - 0.4 - i2 * 0.1, 0, 1));
            scoreTx[i2].textContent = rows[i2].score;
          }
          var stepsTx = [];
          ctr.set([e > 0.3 ? "80 KB" : "—", e > 0.5 ? "47 GB" : "—", e > 0.8 ? "60×" : "—"]);
        }
      };
    });

  /* ============ scene 6 — headline: dapt+tapt wins everywhere ============ */
  step("dapt + tapt then fine-tune: it beats plain RoBERTa on all eight benchmark tasks.",
    "Final row of Tables 3 and 5: dapt+tapt F1 with the gain over plain RoBERTa in green",
    function (g) {
      var tiles = [
        { name: "ChemProt", v: "84.4", d: "+2.5" },
        { name: "RCT", v: "87.8", d: "+0.6" },
        { name: "ACL-ARC", v: "75.6", d: "+12.6" },
        { name: "SciERC", v: "81.3", d: "+4.0" },
        { name: "HyperPartisan", v: "90.0", d: "+3.4" },
        { name: "AG News", v: "94.6", d: "+0.7" },
        { name: "Helpfulness", v: "68.7", d: "+3.6" },
        { name: "IMDB", v: "95.6", d: "+0.6" }
      ];
      var tw = 205, th = 100, gap = 15, x0 = 48, i;
      var cards = [];
      for (i = 0; i < 8; i++) {
        var cx = x0 + (i % 4) * (tw + gap), cy = 145 + Math.floor(i / 4) * (th + 20);
        var grp = S("g", { opacity: 0 }, g);
        S("rect", { x: cx, y: cy, width: tw, height: th, rx: 10, fill: "#141b23", stroke: C.line }, grp);
        TX(grp, cx + 14, cy + 26, tiles[i].name, { "font-size": 15, fill: C.sub });
        TX(grp, cx + 14, cy + 66, tiles[i].v, { "font-size": 34, "font-weight": 800, fill: C.teal });
        TX(grp, cx + 14, cy + 88, tiles[i].d + " vs RoBERTa", { "font-size": 13, fill: C.orange });
        cards.push(grp);
      }
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "tasks in the suite" },
        { x: 480, c: C.orange, label: "best single gain (ACL-ARC)" },
        { x: 780, c: C.blue, label: "extra training stages" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), i2;
          for (i2 = 0; i2 < 8; i2++)
            cards[i2].setAttribute("opacity", clamp(e * 10 - i2, 0, 1));
          ctr.set(["8", e > 0.5 ? "+12.6" : "—", "2"]);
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
    TX(svg, 40, 54, "Don't stop pretraining: dapt + tapt", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "dapt keeps pretraining on domain text; tapt on task text; fine-tune — beats RoBERTa on all 8 tasks.",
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