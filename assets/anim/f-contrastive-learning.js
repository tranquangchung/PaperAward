/* Contrastive Learning — animated foundations explainer.
 * PaperAward site. Vanilla JS + inline SVG, no libraries. Same engine/style as
 * assets/anim/wav2vec2-neurips2020.js.
 * Usage: <script src="assets/anim/f-contrastive learning.js.js"></script>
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

  /* ---------- palette (same as the paper animations) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", grey: "#3d4956", purple: "#c084fc"
  };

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

  /* ============ scene 1 — two views of the same image ============ */
  step("One image, two random views, one shared encoder.",
    "augmentations (toy): random crop, colour jitter, blur — the label is just 'these two came from the same image'",
    function (g) {
      function viewBox(x, name) {
        S("rect", { x: x, y: 130, width: 190, height: 130, rx: 10, fill: "#151b23", stroke: C.line }, g);
        var crop = S("rect", { x: x + (name === "A" ? 22 : 60), y: 152, width: 110, height: 86, rx: 6, fill: "none", stroke: C.blue, "stroke-width": 2, "stroke-dasharray": "6 5" }, g);
        TX(g, x + 95, 122, "view " + name, { "font-size": 16, "font-weight": 700, fill: C.blue, "text-anchor": "middle" });
        S("circle", { cx: x + 70, cy: 190, r: 16, fill: C.orange, opacity: 0.85 }, g);
        S("circle", { cx: x + 118, cy: 214, r: 11, fill: C.teal, opacity: 0.85 }, g);
        return crop;
      }
      viewBox(120, "A");
      viewBox(390, "B");
      S("rect", { x: 220, y: 310, width: 260, height: 58, rx: 10, fill: "#151b23", stroke: C.teal, "stroke-width": 2 }, g);
      TX(g, 350, 346, "encoder  f( · )", { "font-size": 20, "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
      var a1 = S("path", { d: "M215 268 L300 306", stroke: C.sub, "stroke-width": 2.5, fill: "none" }, g);
      var a2 = S("path", { d: "M485 268 L400 306", stroke: C.sub, "stroke-width": 2.5, fill: "none" }, g);
      function outArrow(x, lab) {
        S("path", { d: "M" + (x - 60) + " 339 L" + x + " 339", stroke: C.teal, "stroke-width": 4, fill: "none" }, g);
        S("path", { d: "M" + x + " 339 l-9 -6 M" + x + " 339 l-9 6", stroke: C.teal, "stroke-width": 3, fill: "none" }, g);
        TX(g, x + 10, 345, lab, { "font-size": 18, "font-weight": 700, fill: C.ink });
      }
      outArrow(560, "z₁");
      outArrow(760, "z₂");
      TX(g, 640, 300, "same encoder, two embeddings —", { "font-size": 15, fill: C.dim });
      TX(g, 640, 322, "they should end up close", { "font-size": 15, fill: C.dim });
      var ctr = makeCounters(g, [
        { x: 180, c: C.blue, label: "views per image" },
        { x: 480, c: C.teal, label: "shared encoders" },
        { x: 780, c: C.orange, label: "labels needed" }
      ]);
      ctr.set(["2", "1", "0"]);
      return { update: function () {} };
    });

  /* ============ scene 2 — embedding space ============ */
  step("Trained this way, same-image embeddings land next to each other.",
    "anchor · positive = other view of the SAME image · negatives = embeddings of other images (toy 2-D sketch)",
    function (g) {
      var anchor = [380, 250], pos = [452, 214];
      var negs = [[200, 330], [700, 170], [640, 350], [200, 172], [760, 300]];
      function dot(x, y, r, c) { return S("circle", { cx: x, cy: y, r: r, fill: c }, g); }
      var dLink = S("line", {
        x1: anchor[0], y1: anchor[1], x2: pos[0], y2: pos[1],
        stroke: C.teal, "stroke-width": 3, "stroke-dasharray": "7 6", opacity: 0
      }, g);
      var dA = dot(anchor[0], anchor[1], 13, C.orange);
      var dP = dot(pos[0], pos[1], 13, C.teal);
      TX(g, anchor[0] - 30, anchor[1] + 36, "anchor", { "font-size": 16, "font-weight": 700, fill: C.orange });
      TX(g, pos[0] + 20, pos[1] - 8, "positive", { "font-size": 16, "font-weight": 700, fill: C.teal });
      var dN = [], i;
      for (i = 0; i < negs.length; i++) dN.push(dot(negs[i][0], negs[i][1], 9, C.grey));
      TX(g, 640, 386, "negatives", { "font-size": 16, "font-weight": 700, fill: C.dim });
      var dTxt = TX(g, 40, 150, "the loss has one rule: positives close, negatives far.", { "font-size": 16, fill: C.sub });
      var ctr = makeCounters(g, [
        { x: 180, c: C.orange, label: "anchor" },
        { x: 480, c: C.teal, label: "positives (same image)" },
        { x: 780, c: C.grey, label: "negatives (other images)" }
      ]);
      ctr.set(["1", "1", fmt(negs.length)]);
      return {
        update: function (t) {
          var e = ease(t);
          dLink.setAttribute("opacity", clamp(e * 2 - 0.6, 0, 1) * 0.95);
          for (i = 0; i < dN.length; i++) dN[i].setAttribute("opacity", 0.55 + 0.45 * clamp(e * 2 - 0.6, 0, 1));
        }
      };
    });

  /* ============ scene 3 — similarities (toy) ============ */
  step("Score the anchor against every candidate: cosine similarity.",
    "toy similarities: pos 0.9 · neg₁ 0.65 · neg₂ 0.3 · neg₃ 0.2 · neg₄ 0.1 · neg₅ 0.0",
    function (g) {
      var rows = [
        { name: "pos", v: 0.9, c: C.teal },
        { name: "neg₁", v: 0.65, c: C.grey },
        { name: "neg₂", v: 0.3, c: C.grey },
        { name: "neg₃", v: 0.2, c: C.grey },
        { name: "neg₄", v: 0.1, c: C.grey },
        { name: "neg₅", v: 0.0, c: C.grey }
      ], x0 = 300, y0 = 138, rh = 46, bw = 430, maxV = 1.0, i;
      TX(g, 40, 118, "cos( anchor , candidate )   (toy numbers):", { "font-size": 16, fill: C.sub });
      var bars = [], labs = [];
      for (i = 0; i < rows.length; i++) {
        var y = y0 + i * rh;
        TX(g, 40, y + 24, rows[i].name, { "font-size": 18, "font-weight": 700, fill: rows[i].c === C.teal ? C.teal : C.sub });
        bars.push(S("rect", { x: x0, y: y, width: 0, height: 30, rx: 5, fill: rows[i].c }, g));
        labs.push(TX(g, x0 + 10, y + 23, rows[i].v.toFixed(2), { "font-size": 17, "font-weight": 700, fill: C.ink, opacity: 0 }));
      }
      S("line", { x1: x0, y1: y0 - 10, x2: x0, y2: y0 + 6 * rh - 24, stroke: C.line, "stroke-width": 1 }, g);
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "positive similarity" },
        { x: 480, c: C.grey, label: "candidates scored" },
        { x: 780, c: C.orange, label: "temperature κ" }
      ]);
      ctr.set(["0.90", "6", "0.1"]);
      return {
        update: function (t) {
          var e = ease(t), i2;
          for (i2 = 0; i2 < rows.length; i2++) {
            var on = clamp(e * 7 - i2, 0, 1);
            var w = bw * (rows[i2].v / maxV) * on;
            bars[i2].setAttribute("width", Math.max(0, w));
            labs[i2].setAttribute("opacity", on);
            labs[i2].setAttribute("x", x0 + Math.max(0, w) + 10);
          }
        }
      };
    });

  /* ============ scene 4 — InfoNCE softmax ============ */
  step("InfoNCE: softmax over similarities ÷ κ. Chase the positive's probability.",
    "κ = 0.1 · s/κ = 9, 6.5, 3, 2, 1, 0 · Σ e^(s/κ) = 8799.42 · p(pos) = 8103.08 / 8799.42 = 0.921 · loss = −ln p = 0.082   (toy)",
    function (g) {
      var SK = ["9.0", "6.5", "3.0", "2.0", "1.0", "0.0"];
      var EK = ["8103", "665", "20.1", "7.4", "2.7", "1.0"];
      var x0 = 150, y0 = 140, cw = 118, i;
      TX(g, 40, 122, "divide by κ, exponentiate (toy):", { "font-size": 16, fill: C.sub });
      TX(g, x0 - 10, y0 + 18, "s / κ", { "font-size": 15, fill: C.dim, "text-anchor": "end" });
      TX(g, x0 - 10, y0 + 58, "e^(s/κ)", { "font-size": 15, fill: C.dim, "text-anchor": "end" });
      for (i = 0; i < 6; i++) {
        var x = x0 + i * cw;
        TX(g, x + 40, y0 + 18, SK[i], { "font-size": 18, "font-weight": 700, fill: i === 0 ? C.teal : C.ink, "text-anchor": "middle" });
        TX(g, x + 40, y0 + 58, EK[i], { "font-size": 18, "font-weight": 700, fill: i === 0 ? C.teal : C.sub, "text-anchor": "middle" });
      }
      TX(g, 40, 246, "p(pos) = e^(0.9/0.1) / Σ e^(s/κ)  — the temperature makes the top candidate dominate:", { "font-size": 16, fill: C.sub });
      var bx = 150, by = 268, bwid = 580, bh = 46;
      S("rect", { x: bx, y: by, width: bwid, height: bh, rx: 8, fill: C.grey }, g);
      var pbar = S("rect", { x: bx, y: by, width: 0, height: bh, rx: 8, fill: C.teal }, g);
      var pLab = TX(g, bx + bwid + 16, by + 31, "p(pos) = 0.921", { "font-size": 20, "font-weight": 800, fill: C.teal, opacity: 0 });
      TX(g, bx, by + 76, "5 negatives share the remaining 7.9%", { "font-size": 15, fill: C.dim });
      var lossTx = TX(g, 40, 400, "loss = −ln p(pos) = −ln(0.921) = 0.082   →   gradient pushes the pair even closer", { "font-size": 17, "font-weight": 700, fill: C.orange, opacity: 0 });
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "p(pos)" },
        { x: 480, c: C.orange, label: "loss  −ln p(pos)" },
        { x: 780, c: C.blue, label: "temperature κ" }
      ]);
      ctr.set(["0.921", "0.082", "0.1"]);
      return {
        update: function (t) {
          var e = ease(t);
          var on = clamp(e * 2 - 0.5, 0, 1);
          pbar.setAttribute("width", bwid * 0.921 * on);
          pLab.setAttribute("opacity", on);
          lossTx.setAttribute("opacity", clamp(e * 2 - 1.2, 0, 1));
        }
      };
    });

  /* ============ scene 5 — training effect ============ */
  step("Every gradient step pulls the pair together and shoves negatives away.",
    "no labels needed: SimCLR (images) · CLIP (image–text) · wav2vec 2.0 (masked audio vs distractors)",
    function (g) {
      function panel(x, title) {
        S("rect", { x: x, y: 130, width: 320, height: 240, rx: 12, fill: "#151b23", stroke: C.line }, g);
        TX(g, x + 160, 160, title, { "font-size": 17, "font-weight": 700, fill: C.sub, "text-anchor": "middle" });
      }
      panel(100, "start of training");
      panel(540, "after contrastive training");
      /* before: pair far apart, negative between */
      var bA = S("circle", { cx: 170, cy: 330, r: 12, fill: C.orange }, g);
      var bP = S("circle", { cx: 250, cy: 200, r: 12, fill: C.teal }, g);
      var bN1 = S("circle", { cx: 240, cy: 290, r: 9, fill: C.grey }, g);
      var bN2 = S("circle", { cx: 350, cy: 250, r: 9, fill: C.grey }, g);
      /* after: pair merged, negatives pushed out */
      var aA = S("circle", { cx: 620, cy: 300, r: 12, fill: C.orange }, g);
      var aP = S("circle", { cx: 700, cy: 310, r: 12, fill: C.teal }, g);
      var aN1 = S("circle", { cx: 580, cy: 190, r: 9, fill: C.grey }, g);
      var aN2 = S("circle", { cx: 800, cy: 200, r: 9, fill: C.grey }, g);
      var mergeTx = TX(g, 600, 268, "same image → same point", { "font-size": 15, fill: C.teal, opacity: 0 });
      S("path", { d: "M440 250 L520 250", stroke: C.orange, "stroke-width": 4, fill: "none" }, g);
      S("path", { d: "M520 250 l-11 -7 M520 250 l-11 7", stroke: C.orange, "stroke-width": 3, fill: "none" }, g);
      TX(g, 424, 226, "gradient", { "font-size": 15, "font-weight": 700, fill: C.orange });
      TX(g, 424, 284, "steps", { "font-size": 15, "font-weight": 700, fill: C.orange });
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "pair pulled together" },
        { x: 480, c: C.grey, label: "negatives pushed apart" },
        { x: 780, c: C.orange, label: "labels used" }
      ]);
      ctr.set(["↑", "↓", "0"]);
      return {
        update: function (t) {
          var e = ease(t);
          aP.setAttribute("cx", 700 - 68 * e);
          aP.setAttribute("cy", 310 - 6 * e);
          aN1.setAttribute("cx", 580 - 20 * e);
          aN2.setAttribute("cx", 800 + 20 * e);
          mergeTx.setAttribute("opacity", clamp(e * 2 - 0.8, 0, 1));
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
    TX(svg, 40, 54, "How contrastive learning works without labels", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Two views of the same thing should embed close together; everything else gets pushed away.", { "font-size": 17, fill: C.sub });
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