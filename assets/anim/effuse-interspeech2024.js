/* EFFUSE: keep the fusion, delete the models — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Engine shared with assets/anim/wav2vec2-neurips2020.js.
 * Usage: <script src="assets/anim/effuse-interspeech2024.js"></script>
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
  /* deterministic PRNG so every visitor sees the same clip */
  function mulberry32(a) {
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  /* arrow: horizontal line with head at right end; .grow(e) animates it 0→1 */
  function arrow(g, x, y, len, color, w) {
    var grp = S("g", {}, g);
    var ln = S("line", { x1: x, y1: y, x2: x + 2, y2: y, stroke: color, "stroke-width": w || 3 }, grp);
    var hd = S("path", { d: "M" + (x + len) + " " + y + " l-9 -5 v10 z", fill: color, opacity: 0 }, grp);
    return {
      g: grp,
      grow: function (e) {
        ln.setAttribute("x2", x + Math.max(2, len * e - 9));
        hd.setAttribute("transform", "translate(" + (-(1 - e) * len) + ",0)");
        hd.setAttribute("opacity", e > 0.03 ? 1 : 0);
      }
    };
  }

  /* ---------- palette (our own, on a dark card) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0"
  };
  var UNITS = ["#f5a623", "#2dd4a7", "#5aa7f0", "#c084fc", "#f472b6", "#facc15", "#34d399", "#fb923c"];

  /* ---------- shared pieces ---------- */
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

  step("Fusing several big speech models makes low-resource ASR much better — but every model costs ~300M parameters.",
    "Totonac CER (%): HuBERT 23.2, WavLM 21.7 — fusion of three models: 14.5 (real numbers)",
    function (g) {
      var mods = [
        { x: 120, lab: "HuBERT", c: C.blue },
        { x: 250, lab: "WavLM", c: C.teal },
        { x: 380, lab: "wav2vec2", c: C.orange }
      ];
      var els = [], i;
      for (i = 0; i < 3; i++) {
        els.push(S("line", { x1: mods[i].x + 112, y1: 215, x2: 538, y2: 215, stroke: mods[i].c, "stroke-width": 1.5, opacity: 0 }, g));
      }
      for (i = 0; i < 3; i++) {
        var m = mods[i];
        els.push(S("rect", { x: m.x, y: 160, width: 110, height: 110, rx: 10, fill: "#131a22", stroke: m.c, "stroke-width": 1.5, opacity: 0 }, g));
        els.push(TX(g, m.x + 55, 205, m.lab, { "text-anchor": "middle", "font-size": 15, "font-weight": 700, fill: C.ink, opacity: 0 }));
        els.push(TX(g, m.x + 55, 232, "300M", { "text-anchor": "middle", "font-size": 15, fill: m.c, opacity: 0 }));
      }
      var fuse = S("g", { opacity: 0 }, g);
      S("rect", { x: 540, y: 175, width: 130, height: 80, rx: 10, fill: "#131a22", stroke: C.line, "stroke-width": 1.5 }, fuse);
      TX(fuse, 605, 208, "feature", { "text-anchor": "middle", "font-size": 16, "font-weight": 700, fill: C.ink });
      TX(fuse, 605, 232, "fusion", { "text-anchor": "middle", "font-size": 16, "font-weight": 700, fill: C.ink });
      S("rect", { x: 730, y: 175, width: 130, height: 80, rx: 10, fill: "#131a22", stroke: C.line, "stroke-width": 1.5 }, fuse);
      TX(fuse, 795, 220, "ASR", { "text-anchor": "middle", "font-size": 17, "font-weight": 800, fill: C.ink });
      var bad = TX(g, 120, 330, "Totonac CER 23.2 → 14.5 with fusion — but that is about +600M extra parameters (two more 300M models)", { "font-size": 16, fill: C.sub });
      var bad2 = TX(g, 120, 362, "impossible on an edge device", { "font-size": 17, "font-weight": 800, fill: C.red });
      var ctr = makeCounters(g, [
        { x: 180, c: C.blue, label: "one SSL model" },
        { x: 480, c: C.teal, label: "fusion CER (Totonac)" },
        { x: 780, c: C.red, label: "extra params for fusion" }
      ]);
      return {
        update: function (t) {
          for (var k = 0; k < 3; k++) {
            var e = ease(clamp((t - k * 0.12) / 0.18, 0, 1));
            els[k].setAttribute("opacity", e);                 /* connector line k */
            els[3 + k * 3].setAttribute("opacity", e);         /* box k rect */
            els[4 + k * 3].setAttribute("opacity", e);         /* box k title */
            els[5 + k * 3].setAttribute("opacity", e);         /* box k 300M */
          }
          fuse.setAttribute("opacity", ease(clamp((t - 0.45) / 0.2, 0, 1)));
          var e2 = ease(clamp((t - 0.65) / 0.2, 0, 1));
          bad2.setAttribute("opacity", e2);
          ctr.set([
            "300M",
            (23.2 - 8.7 * ease(clamp((t - 0.4) / 0.25, 0, 1))).toFixed(1),
            "+" + Math.round(617 * ease(clamp((t - 0.65) / 0.2, 0, 1))) + "M"
          ]);
        }
      };
    });

  step("Stage 1 trains the fusion: each model's layers become a weighted sum, all are concatenated, then projected to 100 dims.",
    "Fusion = concat( weighted-sum(H), weighted-sum(WL), weighted-sum(WV) ) → linear projection to r = 100",
    function (g) {
      TX(g, 480, 124, "three weighted sums — one per SSL model — side by side, then squashed to 100 numbers per frame", { "font-size": 15, fill: C.sub, "text-anchor": "middle" });
      var strips = [
        { y: 170, lab: "H · weighted sum", c: C.blue },
        { y: 230, lab: "WL · weighted sum", c: C.teal },
        { y: 290, lab: "WV · weighted sum", c: C.orange }
      ];
      var els = [], i, k;
      for (i = 0; i < 3; i++) {
        var s0 = strips[i];
        els.push(TX(g, 70, s0.y - 8, s0.lab, { "font-size": 14, fill: s0.c }));
        for (k = 0; k < 20; k++) {
          els.push(S("rect", { x: 70 + k * 17, y: s0.y, width: 13, height: 26, rx: 2, fill: s0.c, opacity: 0 }, g));
        }
      }
      var proj = S("g", { opacity: 0 }, g);
      S("path", { d: "M420 170 L560 210 L560 290 L420 316", fill: "none", stroke: C.line, "stroke-width": 2 }, proj);
      S("rect", { x: 562, y: 200, width: 150, height: 70, rx: 10, fill: "#131a22", stroke: C.ink, "stroke-width": 1.5 }, proj);
      TX(proj, 637, 228, "project", { "text-anchor": "middle", "font-size": 16, "font-weight": 700, fill: C.ink });
      TX(proj, 637, 252, "→ 100 dims", { "text-anchor": "middle", "font-size": 15, fill: C.sub });
      var out = S("g", { opacity: 0 }, g);
      S("line", { x1: 714, y1: 235, x2: 750, y2: 235, stroke: C.line, "stroke-width": 2 }, out);
      for (k = 0; k < 10; k++) {
        out.appendChild(S("rect", { x: 752 + k * 12, y: 222, width: 9, height: 26, rx: 2, fill: C.teal, opacity: 0.85 }, out));
      }
      TX(out, 815, 275, "r = 100", { "text-anchor": "middle", "font-size": 16, "font-weight": 800, fill: C.teal });
      TX(g, 70, 360, "ASR then reads only this 100-dim fusion vector", { "font-size": 15, fill: C.dim });
      var ctr = makeCounters(g, [
        { x: 180, c: C.blue, label: "SSL models fused" },
        { x: 480, c: C.teal, label: "fusion dims (r)" },
        { x: 780, c: C.ink, label: "params in projection" }
      ]);
      return {
        update: function (t) {
          for (var k2 = 0; k2 < 60; k2++) {
            els[k2].setAttribute("opacity", ease(clamp((t - k2 * 0.008) / 0.1, 0, 1)) * 0.85);
          }
          proj.setAttribute("opacity", ease(clamp((t - 0.55) / 0.2, 0, 1)));
          out.setAttribute("opacity", ease(clamp((t - 0.75) / 0.2, 0, 1)));
          ctr.set([
            "3",
            "" + Math.round(100 * ease(clamp((t - 0.6) / 0.25, 0, 1))),
            ease(clamp((t - 0.8) / 0.15, 0, 1)) > 0.9 ? "small" : "…"
          ]);
        }
      };
    });

  step("The probe: can one model's features linearly predict another's? R² = 0.71 on Totonac — mostly yes.",
    "Linear regression WavLM ← HuBERT features on 5,000 Totonac utterances (real paper numbers)",
    function (g) {
      /* scatter */
      var px = 110, py = 150, pw = 380, ph = 220;
      S("rect", { x: px, y: py, width: pw, height: ph, rx: 8, fill: "#131a22", stroke: C.line, "stroke-width": 1.5 }, g);
      S("line", { x1: px, y1: py + ph, x2: px + pw, y2: py + ph, stroke: C.dim, "stroke-width": 1.5 }, g);
      S("line", { x1: px, y1: py + ph, x2: px, y2: py, stroke: C.dim, "stroke-width": 1.5 }, g);
      var rnd = mulberry32(3), pts = S("g", { opacity: 0 }, g), i;
      for (i = 0; i < 60; i++) {
        var x = rnd(), y = Math.max(0.02, Math.min(0.98, x * 0.8 + 0.08 + (rnd() - 0.5) * 0.34));
        S("circle", { cx: px + 8 + x * (pw - 16), cy: py + ph - 8 - y * (ph - 16), r: 4, fill: C.teal, opacity: 0.8 }, pts);
      }
      var line = S("line", { x1: px + 10, y1: py + ph - 10 - (0.13 * (pw - 16)) * 0 + 0.16 * ph, x2: px + 10, y2: py + ph - 10, stroke: C.orange, "stroke-width": 2.5 }, g);
      var fit = S("g", { opacity: 0 }, g);
      line.setAttribute("x1", px + 12); line.setAttribute("y1", py + ph - 14 - 0.16 * (ph - 28));
      line.setAttribute("x2", px + pw - 12); line.setAttribute("y2", py + ph - 14 - 0.86 * (ph - 28));
      TX(g, px + pw / 2, py + ph + 28, "HuBERT features (x) → linear map → WavLM features (y)", { "text-anchor": "middle", "font-size": 14, fill: C.dim });
      /* right card */
      S("rect", { x: 560, y: 170, width: 330, height: 180, rx: 12, fill: "#131a22", stroke: C.line, "stroke-width": 1.5 }, g);
      TX(g, 725, 205, "5,000 Totonac utterances", { "text-anchor": "middle", "font-size": 16, fill: C.sub });
      var r2 = TX(g, 725, 265, "R² = 0.71", { "text-anchor": "middle", "font-size": 40, "font-weight": 800, fill: C.teal });
      TX(g, 725, 305, "71% of the variance is linearly predictable", { "text-anchor": "middle", "font-size": 15, fill: C.ink });
      TX(g, 725, 330, "→ cheaply replaceable", { "text-anchor": "middle", "font-size": 15, fill: C.dim });
      var ctr = makeCounters(g, [
        { x: 180, c: C.sub, label: "probe utterances" },
        { x: 480, c: C.teal, label: "R² of the linear probe" },
        { x: 780, c: C.orange, label: "verdict" }
      ]);
      return {
        update: function (t) {
          pts.setAttribute("opacity", ease(clamp(t / 0.35, 0, 1)));
          fit.setAttribute("opacity", ease(clamp((t - 0.4) / 0.2, 0, 1)));
          ctr.set([
            "5,000",
            (0.71 * ease(clamp((t - 0.45) / 0.3, 0, 1))).toFixed(2),
            ease(clamp((t - 0.8) / 0.15, 0, 1)) > 0.9 ? "yes" : "…"
          ]);
        }
      };
    });

  step("So train one r×r matrix per deleted model to imitate its features — 10k parameters, L1 loss, trained jointly with ASR.",
    "L1 = mean |predicted − real| per dimension · the 0.2 gap is a toy number",
    function (g) {
      /* source vector */
      TX(g, 80, 170, "kept model's 100-dim features", { "font-size": 15, fill: C.blue });
      var src = S("g", {}, g), i, k;
      for (i = 0; i < 10; i++) {
        src.appendChild(S("rect", { x: 80 + i * 18, y: 185, width: 14, height: 30, rx: 2, fill: C.blue, opacity: 0.85 }, src));
      }
      var a1 = arrow(g, 268, 200, 50, C.dim, 2);
      /* matrix */
      var mg = S("g", { opacity: 0 }, g);
      S("rect", { x: 330, y: 150, width: 130, height: 130, rx: 6, fill: "#131a22", stroke: C.orange, "stroke-width": 2 }, mg);
      var mrnd = mulberry32(9);
      for (i = 0; i < 10; i++) {
        for (k = 0; k < 10; k++) {
          S("rect", { x: 336 + k * 12, y: 156 + i * 12, width: 10, height: 10, fill: C.orange, opacity: (0.15 + mrnd() * 0.5).toFixed(2) }, mg);
        }
      }
      TX(g, 395, 305, "100 × 100 matrix", { "text-anchor": "middle", "font-size": 15, "font-weight": 700, fill: C.orange });
      TX(g, 395, 328, "≈ 10k params per deleted model", { "text-anchor": "middle", "font-size": 14, fill: C.sub });
      var a2 = arrow(g, 468, 215, 50, C.dim, 2);
      /* pred vs real */
      TX(g, 545, 170, "predicted", { "font-size": 14, fill: C.teal });
      var pr = S("g", {}, g);
      for (i = 0; i < 10; i++) {
        pr.appendChild(S("rect", { x: 545 + i * 18, y: 185, width: 14, height: 30, rx: 2, fill: C.teal, opacity: 0.85 }, pr));
      }
      TX(g, 545, 245, "real (deleted model)", { "font-size": 14, fill: C.blue });
      for (i = 0; i < 10; i++) {
        pr.appendChild(S("rect", { x: 545 + i * 18, y: 260, width: 14, height: 30, rx: 2, fill: C.blue, opacity: 0.85 }, pr));
      }
      var l1 = TX(g, 545, 330, "L1 loss = mean |difference| = 0.2 (toy)", { "font-size": 15, fill: C.ink });
      TX(g, 80, 380, "each deleted model gets one tiny matrix; all train jointly with the ASR loss", { "font-size": 15, fill: C.dim });
      var ctr = makeCounters(g, [
        { x: 180, c: C.orange, label: "matrix size" },
        { x: 480, c: C.orange, label: "params per deleted model" },
        { x: 780, c: C.teal, label: "L1 loss (toy)" }
      ]);
      return {
        update: function (t) {
          a1.grow(ease(clamp((t - 0.1) / 0.2, 0, 1)));
          mg.setAttribute("opacity", ease(clamp((t - 0.25) / 0.25, 0, 1)));
          a2.grow(ease(clamp((t - 0.5) / 0.2, 0, 1)));
          ctr.set([
            "100×100",
            String(Math.round(10000 * ease(clamp((t - 0.3) / 0.3, 0, 1)))).replace(/\B(?=(\d{3})+(?!\d))/g, ","),
            (0.5 - 0.3 * ease(clamp((t - 0.65) / 0.2, 0, 1))).toFixed(1)
          ]);
        }
      };
    });

  step("Deployment: keep the source model, delete every other 300M SSL — the tiny matrices take over.",
    "WL→H+WV example: HuBERT and wav2vec2 deleted, WL + two r×r matrices run at inference",
    function (g) {
      var mods = [
        { x: 90, lab: "HuBERT", c: C.blue, del: true },
        { x: 230, lab: "WavLM", c: C.teal, del: false },
        { x: 370, lab: "wav2vec2", c: C.orange, del: true }
      ];
      var els = [], i;
      for (i = 0; i < 3; i++) {
        var m = mods[i];
        els.push(S("rect", { x: m.x, y: 160, width: 110, height: 110, rx: 10, fill: "#131a22", stroke: m.c, "stroke-width": 1.5 }, g));
        els.push(TX(g, m.x + 55, 208, m.lab, { "text-anchor": "middle", "font-size": 15, "font-weight": 700, fill: C.ink }));
        els.push(TX(g, m.x + 55, 234, "300M", { "text-anchor": "middle", "font-size": 15, fill: m.c }));
      }
      var cuts = [
        TX(g, 145, 290, "× delete", { "text-anchor": "middle", "font-size": 15, "font-weight": 700, fill: C.red, opacity: 0 }),
        TX(g, 425, 290, "× delete", { "text-anchor": "middle", "font-size": 15, "font-weight": 700, fill: C.red, opacity: 0 })
      ];
      var keep = TX(g, 285, 290, "keep (source)", { "text-anchor": "middle", "font-size": 15, "font-weight": 700, fill: C.teal, opacity: 0 });
      /* tiny matrices appear where the big models were */
      var tiny = S("g", { opacity: 0 }, g);
      S("rect", { x: 121, y: 191, width: 48, height: 48, rx: 6, fill: "none", stroke: C.orange, "stroke-width": 2 }, tiny);
      TX(tiny, 145, 220, "10k", { "text-anchor": "middle", "font-size": 14, "font-weight": 700, fill: C.orange });
      S("rect", { x: 401, y: 191, width: 48, height: 48, rx: 6, fill: "none", stroke: C.orange, "stroke-width": 2 }, tiny);
      TX(tiny, 425, 220, "10k", { "text-anchor": "middle", "font-size": 14, "font-weight": 700, fill: C.orange });
      TX(g, 560, 195, "at inference:", { "font-size": 16, fill: C.sub });
      TX(g, 560, 232, "1 × 300M model", { "font-size": 19, "font-weight": 800, fill: C.ink });
      TX(g, 560, 266, "+ 2 × 10k matrices", { "font-size": 19, "font-weight": 800, fill: C.orange });
      TX(g, 560, 300, "= fusion-level accuracy", { "font-size": 16, fill: C.teal });
      TX(g, 90, 370, "no 300M block survives training — the knowledge lives in the small layers", { "font-size": 15, fill: C.dim });
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "big model kept" },
        { x: 480, c: C.orange, label: "extra params added" },
        { x: 780, c: C.red, label: "fusion would need" }
      ]);
      return {
        update: function (t) {
          var e = ease(clamp((t - 0.25) / 0.2, 0, 1));
          cuts[0].setAttribute("opacity", e);
          cuts[1].setAttribute("opacity", e);
          keep.setAttribute("opacity", ease(clamp((t - 0.15) / 0.2, 0, 1)));
          /* big squares fade, tiny matrices fade in */
          var f = ease(clamp((t - 0.35) / 0.25, 0, 1));
          els[1].setAttribute("opacity", 1 - f);
          els[2].setAttribute("opacity", 1 - f);
          els[7].setAttribute("opacity", 1 - f);
          els[8].setAttribute("opacity", 1 - f);
          tiny.setAttribute("opacity", ease(clamp((t - 0.6) / 0.2, 0, 1)));
          ctr.set([
            "300M",
            "+" + Math.round(2 * ease(clamp((t - 0.65) / 0.2, 0, 1))) + "M",
            ease(clamp((t - 0.85) / 0.15, 0, 1)) > 0.9 ? "+317M" : "…"
          ]);
        }
      };
    });

  step("The result: EFFUSE lands within 0.2 CER of full fusion on Totonac (14.7 vs 14.5) — for +2M parameters instead of +317M.",
    "Totonac CER (%), lower is better · real numbers from the paper's low-resource table",
    function (g) {
      TX(g, 480, 124, "Totonac character error rate — EFFUSE nearly matches models it never keeps", { "font-size": 17, fill: C.sub, "text-anchor": "middle" });
      var rows = [
        { lab: "HuBERT", v: 23.2, c: C.dim },
        { lab: "WavLM", v: 21.7, c: C.dim },
        { lab: "H+WL+WV fusion", v: 14.5, c: C.blue },
        { lab: "EFFUSE  WL→H+WV", v: 14.7, c: C.teal }
      ];
      var els = [], i;
      for (i = 0; i < 4; i++) {
        var r = rows[i], y = 160 + i * 58;
        els.push(TX(g, 70, y + 19, r.lab, { "font-size": 16, "font-weight": r.c === C.teal ? 800 : 400, fill: r.c === C.teal ? C.teal : (r.c === C.blue ? C.ink : C.sub), opacity: 0 }));
        els.push(S("rect", { x: 290, y: y, width: 0, height: 28, rx: 5, fill: r.c, opacity: 0 }, g));
        els.push(TX(g, 760, y + 20, r.v.toFixed(1) + "%", { "font-size": 17, "font-weight": 800, fill: r.c, opacity: 0 }));
      }
      S("rect", { x: 600, y: 150, width: 0, height: 0 }, g); /* spacer no-op */
      TX(g, 290, 400, "fusion +317M params  vs  EFFUSE +2M — near-identical accuracy, under 1% of the extra weight", { "font-size": 15, fill: C.dim, opacity: 0 });
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "EFFUSE CER (Totonac)" },
        { x: 480, c: C.blue, label: "best fusion CER" },
        { x: 780, c: C.orange, label: "extra params: EFFUSE" }
      ]);
      return {
        update: function (t) {
          for (var k = 0; k < 4; k++) {
            var e = ease(clamp((t - k * 0.14) / 0.18, 0, 1)), r = rows[k];
            els[k * 3].setAttribute("opacity", e);
            els[k * 3 + 1].setAttribute("opacity", e * 0.9);
            els[k * 3 + 1].setAttribute("width", (r.v - 10) * 34 * e);
            els[k * 3 + 2].setAttribute("opacity", e);
          }
          ctr.set([
            (23.2 - 8.5 * ease(clamp((t - 0.2) / 0.45, 0, 1))).toFixed(1),
            "14.5",
            ease(clamp((t - 0.8) / 0.15, 0, 1)) > 0.9 ? "+2M" : "…"
          ]);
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
    TX(svg, 40, 54, "EFFUSE: keep the fusion, delete the models", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Fuse three 300M SSL models' features, then imitate the extras with 10k-parameter matrices.", { "font-size": 17, fill: C.sub });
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