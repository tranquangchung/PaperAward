/* universal-schema-naacl2013 — animated explainer.
 * PaperAward site. Vanilla JS + inline SVG, no libraries. Same engine/style as
 * assets/anim/matchnet-neurips2016.js.
 * Usage: <script src="assets/anim/universal-schema-naacl2013.js"></script>
 *        PaperAnim.mount(document.getElementById('stage'));
 * Optional: ?step=N (1-based) opens paused on that step.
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

  /* ---------- palette ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", grey: "#3d4956", purple: "#c084fc"
  };

  function makeCounters(parent, defs) {
    var bigs = [], i;
    for (i = 0; i < defs.length; i++) {
      bigs.push(TX(parent, defs[i].x, 442, "", {
        "font-size": defs[i].fs || 40, "font-weight": 800, fill: defs[i].c, "text-anchor": "middle"
      }));
      TX(parent, defs[i].x, 468, defs[i].label, { "font-size": 15, "text-anchor": "middle", fill: C.dim });
    }
    return {
      set: function (vals) { for (var i = 0; i < defs.length; i++) bigs[i].textContent = vals[i]; }
    };
  }

  /* sequential fade-in for every opacity-0 element of a scene */
  function makeFader(a) {
    var n = a.length, stp = 0.9 / n;
    return function (t) {
      for (var i = 0; i < n; i++) a[i].setAttribute("opacity", clamp((t - i * stp) / 0.1, 0, 1));
    };
  }

  /* fade in every descendant of g that starts at opacity 0 */
  function fadeAll(g) {
    var list = [];
    (function walk(n) {
      if (n.getAttribute && n.getAttribute("opacity") === "0") list.push(n);
      var cs = n.childNodes || [];
      for (var i = 0; i < cs.length; i++) walk(cs[i]);
    })(g);
    return makeFader(list);
  }

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  function arrowFn(a) {
    return function (x1, y1, x2, y2, color, g) {
      var ang = Math.atan2(y2 - y1, x2 - x1);
      a.push(S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: color, "stroke-width": 2, opacity: 0 }, g));
      a.push(S("path", {
        d: "M " + x2 + " " + y2 + " L " + (x2 - 10 * Math.cos(ang - 0.4)) + " " + (y2 - 10 * Math.sin(ang - 0.4)) +
           " L " + (x2 - 10 * Math.cos(ang + 0.4)) + " " + (y2 - 10 * Math.sin(ang + 0.4)) + " Z",
        fill: color, opacity: 0
      }, g));
    };
  }

  /* local helpers for this paper's scenes */
  function bx(g, x, y, w, h, stroke, fill) {
    S("rect", { x: x, y: y, width: w, height: h, rx: 10, fill: fill || "#151c24",
      stroke: stroke || C.line, "stroke-opacity": 0.6, opacity: 0 }, g);
  }
  function circ(g, cx, cy, kind) {
    var a = { cx: cx, cy: cy, r: 12, opacity: 0 };
    if (kind === "o") { a.fill = C.teal; }
    else if (kind === "i") { a.fill = C.teal; a["fill-opacity"] = 0.18; a.stroke = C.teal; a["stroke-opacity"] = 0.8; }
    else { a.fill = "none"; a.stroke = C.line; }
    S("circle", a, g);
  }

  /* ============ scene 1 - the problem: labels or a fixed inventory ============ */
  step("Relation extraction needs sentence labels or a fixed relation inventory; distant supervision only reaches relations already in the KB.",
        "§1 · the problem", function (g) {
      var a = [], arrow = arrowFn(a);
      bx(g, 40, 120, 420, 140);
      TX(g, 60, 148, "TEXT · SURFACE PATTERNS", { "font-size": 12, "font-weight": 700, fill: C.dim, opacity: 0 });
      TX(g, 60, 180, "X-historian-at-Y · X-professor-at-Y", { "font-size": 13.5, fill: C.ink, opacity: 0 });
      TX(g, 60, 204, "~4k patterns from lexicalized", { "font-size": 13.5, fill: C.ink, opacity: 0 });
      TX(g, 60, 228, "dependency paths between mentions", { "font-size": 13.5, fill: C.ink, opacity: 0 });
      bx(g, 500, 120, 420, 140);
      TX(g, 520, 148, "KNOWLEDGE BASE · FREEBASE", { "font-size": 12, "font-weight": 700, fill: C.dim, opacity: 0 });
      TX(g, 520, 180, "employee(Ferguson, Harvard)", { "font-size": 13.5, fill: C.ink, opacity: 0 });
      TX(g, 520, 204, "typed relations, curated facts", { "font-size": 13.5, fill: C.ink, opacity: 0 });
      TX(g, 520, 228, "only these relations can be learned", { "font-size": 13.5, fill: C.ink, opacity: 0 });
      arrow(250, 262, 340, 318, C.dim, g);
      arrow(710, 262, 620, 318, C.dim, g);
      bx(g, 240, 320, 480, 96, C.red);
      TX(g, 480, 350, "The gap: no labels, no fixed inventory →", { "font-size": 13.5, "font-weight": 700, "text-anchor": "middle", fill: C.ink, opacity: 0 });
      TX(g, 480, 374, "distant supervision (MI09) covers only KB relations,", { "font-size": 12.5, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      TX(g, 480, 396, "missing facts stay missing · patterns stay unlinked", { "font-size": 12.5, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      TX(g, 480, 452, "MI09 · Mintz et al. 2009 — distant supervision from Freebase triples", { "font-size": 12, "text-anchor": "middle", fill: C.dim, opacity: 0 });
      return { update: fadeAll(g) };
    });

  /* ============ scene 2 - the universal schema: one matrix ============ */
  step("The universal schema unions ~4k text patterns and Freebase relations into one fact matrix over shared entity tuples.",
        "Figure 1 · universal schema", function (g) {
      var cols = ["(Ferguson,Harvard)", "(Firth,Oxford)", "(Gödel,Princeton)", "(Oman,Oxford)"];
      var rows = [["X-historian-at-Y", "o i i o"], ["X-professor-at-Y", "- - o o"], ["employee(X,Y)", "o i i -"]];
      var xs = [270, 430, 590, 750], ys = [195, 262, 329];
      TX(g, 480, 122, "Union: pattern facts (text) + database facts (Freebase), one matrix", { "font-size": 13.5, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      S("rect", { x: 210, y: 138, width: 610, height: 226, rx: 8, fill: "#12181f", stroke: C.line, opacity: 0 }, g);
      var i, j;
      for (i = 0; i < 4; i++) {
        TX(g, xs[i], 160, cols[i], { "font-size": 11.5, "text-anchor": "middle", fill: C.dim, opacity: 0 });
      }
      for (i = 0; i < 3; i++) {
        TX(g, 195, ys[i] + 4, rows[i][0], { "font-size": 12.5, "text-anchor": "end", fill: C.sub, opacity: 0 });
        for (j = 0; j < 4; j++) {
          if (rows[i][1][j * 2] === "o") circ(g, xs[j], ys[i], "o");
          else if (rows[i][1][j * 2] === "i") circ(g, xs[j], ys[i], "i");
        }
      }
      circ(g, 250, 412, "o"); TX(g, 268, 417, "observed fact (train)", { "font-size": 12, fill: C.sub, opacity: 0 });
      circ(g, 450, 412, "i"); TX(g, 468, 417, "inferred score (test)", { "font-size": 12, fill: C.sub, opacity: 0 });
      TX(g, 480, 452, "e.g. .95 / .97 inferred for Firth–Oxford · .05 for Gödel–Princeton's historian cell", { "font-size": 12, "text-anchor": "middle", fill: C.dim, opacity: 0 });
      return { update: fadeAll(g) };
    });

  /* ============ scene 3 - three scores, one matrix ============ */
  step("Three additive scores — latent features F, neighborhood N, entity E — feed one logistic; no per-relation biases.",
        "§2 · equations 2–4", function (g) {
      var a = [], arrow = arrowFn(a);
      var cards = [
        [40, C.teal, "LATENT FEATURES · F", "θ(r,t) = Σk a(r,k)·v(t,k)", ["low-rank a·v profiles", "generalized PCA of θ", "recommender logic:", "matching profiles → facts"]],
        [350, C.blue, "NEIGHBORHOOD · N", "θ(r,t) = Σ w(r,r′)", ["relations already seen", "for the same tuple t", "directed associations", "local log-linear class."]],
        [660, C.purple, "ENTITY · E", "θ(r,t) = Σi Σk d(i,k)·t(i,k)", ["slots × entity vectors", "tuples share entities", "→ share parameters", "learned selectional prefs"]]
      ];
      for (var i = 0; i < 3; i++) {
        var c = cards[i];
        bx(g, c[0], 120, 260, 190, c[1]);
        TX(g, c[0] + 18, 148, c[2], { "font-size": 12, "font-weight": 700, fill: c[1], opacity: 0 });
        TX(g, c[0] + 18, 182, c[3], { "font-size": 13.5, fill: C.ink, opacity: 0 });
        for (var j = 0; j < 4; j++) {
          TX(g, c[0] + 18, 212 + j * 22, c[4][j], { "font-size": 12, fill: j < 2 ? C.sub : C.dim, opacity: 0 });
        }
        arrow(c[0] + 130, 312, 480, 358, C.dim, g);
      }
      bx(g, 230, 360, 500, 58, C.teal, "#12201c");
      TX(g, 480, 386, "θ(NFE) = θ(N) + θ(F) + θ(E)", { "font-size": 15, "font-weight": 700, "text-anchor": "middle", fill: C.teal, opacity: 0 });
      TX(g, 480, 408, "p = σ(θ) — one logistic for every model", { "font-size": 12.5, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      TX(g, 480, 456, "No per-relation bias: evaluation ranks tuples within a relation, so any bias cancels.", { "font-size": 12, "text-anchor": "middle", fill: C.dim, opacity: 0 });
      return { update: fadeAll(g) };
    });

  /* ============ scene 4 - training: rank, don't classify ============ */
  step("BPR ranking pushes every observed fact above unobserved tuples for the same relation — negatives are never needed.",
        "§2 · equation 1", function (g) {
      var a = [], arrow = arrowFn(a);
      bx(g, 40, 120, 380, 240);
      TX(g, 60, 148, "RELATION r · RANK ALL TUPLES", { "font-size": 12, "font-weight": 700, fill: C.dim, opacity: 0 });
      circ(g, 100, 200, "o");
      TX(g, 128, 196, "(r, t+) — observed, in O", { "font-size": 13, fill: C.ink, opacity: 0 });
      TX(g, 128, 218, "e.g. employee(Ferguson,Harvard)", { "font-size": 11.5, fill: C.dim, opacity: 0 });
      circ(g, 100, 292, "i");
      TX(g, 128, 288, "(r, t−) — unobserved, ∉ O", { "font-size": 13, fill: C.ink, opacity: 0 });
      TX(g, 128, 310, "unknown ≠ false — never a proven negative", { "font-size": 11.5, fill: C.dim, opacity: 0 });
      arrow(100, 216, 100, 274, C.orange, g);
      TX(g, 116, 250, "push apart", { "font-size": 12, fill: C.orange, opacity: 0 });
      bx(g, 460, 120, 460, 110, C.orange);
      TX(g, 480, 148, "BPR OBJECTIVE · EQ (1)", { "font-size": 12, "font-weight": 700, fill: C.orange, opacity: 0 });
      TX(g, 480, 180, "Obj = Σ(r,t+)∈O Σ(r,t−)∉O log σ(θ+ − θ−)", { "font-size": 13.5, fill: C.ink, opacity: 0 });
      TX(g, 480, 206, "θ approximates per-relation AUC — ranking, not calibration", { "font-size": 12, fill: C.sub, opacity: 0 });
      bx(g, 460, 250, 460, 110);
      TX(g, 480, 278, "SGD: each epoch samples |O| facts + one t− per fact", { "font-size": 12.5, fill: C.sub, opacity: 0 });
      TX(g, 480, 300, "negative sampling tried — unstable and slow", { "font-size": 12.5, fill: C.sub, opacity: 0 });
      TX(g, 480, 322, "KF = KE = 100 · 1000 epochs · reg 0.01 / 0.1", { "font-size": 12.5, fill: C.sub, opacity: 0 });
      TX(g, 480, 344, "quadratic penalty omitted from the sum", { "font-size": 12.5, fill: C.dim, opacity: 0 });
      bx(g, 40, 390, 880, 52, C.teal, "#12201c");
      TX(g, 480, 422, "One matrix, one objective: observed facts outrank unknown cells for every relation.", { "font-size": 14, "font-weight": 700, "text-anchor": "middle", fill: C.teal, opacity: 0 });
      return { update: fadeAll(g) };
    });

  /* ============ scene 5 - Freebase results (Table 1) ============ */
  step("Weighted MAP over 19 Freebase relations: .48 (MI09) → .57 (SU12) → .69 (NFE); MAP best is NF at .66.",
        "Table 1 · §4.3", function (g) {
      var models = ["MI09", "YA11", "SU12", "N", "F", "NF", "NFE"];
      var vals = [0.48, 0.52, 0.57, 0.52, 0.66, 0.67, 0.69];
      TX(g, 480, 122, "Weighted MAP · 19 Freebase relations · pooled human judgments", { "font-size": 13.5, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      TX(g, 70, 156, "MAP: N .45 · F .61 · NF .66 · NFE .63 — NF best; NFE differs from all but NF, F (sign test)", { "font-size": 12, fill: C.dim, opacity: 0 });
      S("line", { x1: 40, y1: 430, x2: 920, y2: 430, stroke: C.line, "stroke-width": 1, opacity: 0 }, g);
      S("line", { x1: 425, y1: 170, x2: 425, y2: 430, stroke: C.line, "stroke-dasharray": "4 5", opacity: 0 }, g);
      for (var i = 0; i < 7; i++) {
        var x = 70 + i * 122, h = vals[i] * 370, y = 430 - h;
        var fill = i < 3 ? C.blue : C.teal;
        var op = i < 3 ? 0.45 : (i === 6 ? 1 : 0.75);
        S("rect", { x: x, y: y, width: 86, height: h, rx: 4, fill: fill, "fill-opacity": op,
          stroke: i === 6 ? C.ink : "none", "stroke-opacity": 0.35, opacity: 0 }, g);
        TX(g, x + 43, y - 10, "." + String(Math.round(vals[i] * 100)).padStart(2, "0"), { "font-size": 13.5, "font-weight": 700, "text-anchor": "middle", fill: i < 3 ? C.sub : C.teal, opacity: 0 });
        TX(g, x + 43, 452, models[i], { "font-size": 12.5, "text-anchor": "middle", fill: i === 6 ? C.ink : C.sub, opacity: 0 });
      }
      TX(g, 250, 476, "distant supervision baselines", { "font-size": 11, "text-anchor": "middle", fill: C.dim, opacity: 0 });
      TX(g, 670, 476, "latent models (this paper)", { "font-size": 11, "text-anchor": "middle", fill: C.dim, opacity: 0 });
      return { update: fadeAll(g) };
    });

  /* ============ scene 6 - headline: one matrix, both schemas ============ */
  step("One matrix, both schemas: patterns come free (F .56 weighted MAP), training takes 45 minutes, no labels, no negatives.",
        "Tables 1–2 · conclusion", function (g) {
      var cards = [
        [40, C.teal, "PATTERNS COME FREE", ["F: weighted MAP .56 on", "~4k surface patterns (Table 2)", "N alone: .28 · NFE: .46 —", "entity vectors misfire untyped"]],
        [345, C.blue, "TRAINS IN MINUTES", ["slowest model: 45 min", "YA11 topic model: 4 h", "SU12 (MIML): 2 h", "(§4.3)"]],
        [650, C.purple, "NO LABELS · NO NEGATIVES", ["BPR uses observed facts only", "unobserved cells stay unknown", "no sentence annotation", "no fixed relation inventory"]]
      ];
      for (var i = 0; i < 3; i++) {
        var c = cards[i];
        bx(g, c[0], 120, 270, 164, c[1]);
        TX(g, c[0] + 18, 148, c[2], { "font-size": 12, "font-weight": 700, fill: c[1], opacity: 0 });
        for (var j = 0; j < 4; j++) {
          TX(g, c[0] + 18, 180 + j * 24, c[3][j], { "font-size": 12.5, fill: j === 3 ? C.dim : C.sub, opacity: 0 });
        }
      }
      bx(g, 40, 320, 880, 66, C.teal, "#12201c");
      TX(g, 480, 348, "Relation extraction as collaborative filtering:", { "font-size": 15.5, "font-weight": 700, "text-anchor": "middle", fill: C.teal, opacity: 0 });
      TX(g, 480, 372, "factorize one universal-schema matrix → fill text patterns and database facts jointly", { "font-size": 13, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      TX(g, 480, 428, "Riedel · Yao · McCallum · Marlin — NAACL 2013 · data & code: riedelcastro.org/uschema", { "font-size": 12.5, "text-anchor": "middle", fill: C.dim, opacity: 0 });
      TX(g, 480, 458, "One matrix. Two schemas. Zero labels.", { "font-size": 14, "font-weight": 700, "text-anchor": "middle", fill: C.ink, opacity: 0 });
      return { update: fadeAll(g) };
    });
  var DUR = 2600, HOLD = 500;

  function mount(el) {
    if (el && el._pwaDestroy) el._pwaDestroy();
    var root = document.createElement("div");
    root.style.background = C.bg;
    root.style.borderRadius = "14px";
    root.style.overflow = "hidden";
    if (el) el.appendChild(root);
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block" }, root);
    TX(svg, 40, 54, "Relation Extraction with Matrix Factorization and Universal Schemas", { "font-size": 18, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Sebastian Riedel, Limin Yao, Andrew McCallum, Benjamin M. Marlin · NAACL 2013", { "font-size": 17, fill: C.sub });

    var scenes = STEPS.map(function (s) {
      var g = S("g", {}, svg);
      var built = s.build(g);
      g.setAttribute("opacity", 0);
      return { g: g, s: s, built: built };
    });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
    var footerTx = TX(svg, 40, 522, STEPS[0].footer, { "font-size": 16, fill: C.dim });

    var bar = document.createElement("div");
    bar.className = "pwa-ctl";
    bar.setAttribute("style", "display:flex;align-items:center;gap:10px;padding:10px 14px;background:#0a0e12;border-top:1px solid " + C.line + ";font:14px system-ui,sans-serif;color:" + C.sub);
    function btn(txt, fn) {
      var b = document.createElement("button");
      b.textContent = txt;
      b.setAttribute("style", "background:" + C.grey + ";color:" + C.ink + ";border:0;border-radius:8px;padding:6px 14px;font:600 13px system-ui,sans-serif;cursor:pointer");
      b.onclick = fn;
      return b;
    }
    var bPlay = btn("Play", function () { playing = !playing; bPlay.textContent = playing ? "Pause" : "Play"; });
    var bPrev = btn("Prev", function () { go(idx - 1); });
    var bNext = btn("Next", function () { go(idx + 1); });
    var capTx = document.createElement("div");
    capTx.setAttribute("style", "flex:1;min-width:0;font-size:12.5px;line-height:1.35;max-height:3.9em;overflow:auto");
    var indTx = document.createElement("div");
    indTx.setAttribute("style", "font-variant-numeric:tabular-nums;white-space:nowrap");
    bar.appendChild(bPrev); bar.appendChild(bPlay); bar.appendChild(bNext); bar.appendChild(capTx); bar.appendChild(indTx);
    root.appendChild(bar);

    var idx = 0, t = 0, playing = false, last = null, raf = null;
    function go(i) {
      idx = clamp(i, 0, scenes.length - 1);
      t = 0;
      render(1);
    }
    function render(p) {
      for (var i = 0; i < scenes.length; i++) {
        var sc = scenes[i];
        var on = i === idx;
        sc.g.setAttribute("opacity", on ? 1 : 0);
        if (on) {
          if (sc.built && sc.built.update) sc.built.update(p);
          capTx.textContent = sc.s.caption;
          footerTx.textContent = sc.s.footer;
          indTx.textContent = "step " + (idx + 1) + " / " + scenes.length;
        }
      }
    }
    function tick(ts) {
      raf = null;
      if (last == null) last = ts;
      var dt = ts - last; last = ts;
      if (playing) {
        t += dt;
        if (t >= DUR + HOLD) {
          if (idx < scenes.length - 1) { idx++; t = 0; }
          else { t = DUR; playing = false; bPlay.textContent = "Play"; }
        }
      }
      render(clamp(t / DUR, 0, 1));
      if (playing) raf = requestAnimationFrame(tick);
    }
    function play() {
      if (raf == null) { last = null; raf = requestAnimationFrame(tick); }
    }
    bPlay.onclick = function () {
      playing = !playing;
      bPlay.textContent = playing ? "Pause" : "Play";
      if (playing) play();
    };

    var m = location.search.match(/[?&]step=(\d+)/);
    if (m) { idx = clamp(parseInt(m[1], 10) - 1, 0, scenes.length - 1); t = 0; }
    render(1);

    el._pwaDestroy = function () {
      if (raf != null) cancelAnimationFrame(raf);
      raf = null;
      if (el.firstChild) el.removeChild(el.firstChild);
      el._pwaDestroy = null;
    };
  }

  window.PaperAnim = { mount: mount };
})();