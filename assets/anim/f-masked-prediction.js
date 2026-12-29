/* Masked prediction — animated foundations explainer.
 * PaperAward site. Vanilla JS + inline SVG, no libraries. Same engine/style as
 * assets/anim/wav2vec2-neurips2020.js.
 * Usage: <script src="assets/anim/f-masked-prediction.js"></script>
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



  /* SCENES */

  /* ---- Scene 1: hide one token ---- */
  step("Take a sentence and hide one token behind the special [MASK] symbol.",
    "The hidden word stays in the data — it is the answer key, written by nobody.",
    function (g) {
      var toks = ["the", "cat", "sat", "on", "the", "mat"];
      var a = S("g", { opacity: 0 }, g);
      var b = S("g", { opacity: 0 }, g);
      var note = S("g", { opacity: 0 }, g);
      TX(a, 40, 118, "Original sentence — every token visible to the reader.", { "font-size": 16 });
      TX(a, 90, 160, "original", { "font-size": 13, fill: C.dim });
      var i;
      for (i = 0; i < 6; i++) {
        var x = 90 + i * 106;
        S("rect", { x: x, y: 172, width: 96, height: 44, rx: 8, fill: "#141b23", stroke: C.line, "stroke-width": 1.5 }, a);
        TX(a, x + 48, 200, toks[i], { "font-size": 16, fill: i === 2 ? C.orange : C.ink, "font-weight": i === 2 ? 700 : 400, "text-anchor": "middle" });
      }
      TX(b, 90, 262, "what the model sees", { "font-size": 13, fill: C.dim });
      for (i = 0; i < 6; i++) {
        var x2 = 90 + i * 106;
        var isHole = i === 2;
        S("rect", { x: x2, y: 274, width: 96, height: 44, rx: 8, fill: isHole ? "#241c10" : "#141b23", stroke: isHole ? C.orange : C.line, "stroke-width": isHole ? 2 : 1.5 }, b);
        TX(b, x2 + 48, 302, isHole ? "[MASK]" : toks[i], { "font-size": isHole ? 15 : 16, fill: isHole ? C.orange : C.ink, "font-weight": isHole ? 700 : 400, "text-anchor": "middle" });
      }
      S("line", { x1: 350, y1: 218, x2: 350, y2: 270, stroke: C.orange, "stroke-width": 1.5, "stroke-dasharray": "4 4" }, b);
      TX(note, 90, 372, "The true word 'sat' was never removed from the data — it is the label.", { "font-size": 15, fill: C.sub });
      var counters = makeCounters(g, [
        { label: "tokens", c: C.ink, x: 260 },
        { label: "holes", c: C.orange, x: 500 },
        { label: "BERT mask rate", c: C.teal, x: 740 }
      ]);
      counters.set(["6", "1", "15%"]);
      return {
        update: function (t) {
          a.setAttribute("opacity", ease(clamp(t * 2.5, 0, 1)).toFixed(2));
          b.setAttribute("opacity", ease(clamp((t - 0.3) * 3, 0, 1)).toFixed(2));
          note.setAttribute("opacity", ease(clamp((t - 0.7) * 5, 0, 1)).toFixed(2));
        }
      };
    });

  /* ---- Scene 2: bidirectional context ---- */
  step("The hole reads both directions at once — left context and right context.",
    "A left-to-right model would only see 'the cat' — half the picture.",
    function (g) {
      var toks = ["the", "cat", "[MASK]", "on", "the", "mat"];
      var defs = S("defs", {}, g);
      var mk = S("marker", { id: "mp-a2", viewBox: "0 0 10 10", refX: 8, refY: 5, markerWidth: 7, markerHeight: 7, orient: "auto" }, defs);
      S("path", { d: "M 0 0 L 10 5 L 0 10 z", fill: C.sub }, mk);
      var a = S("g", { opacity: 0 }, g);
      var b = S("g", { opacity: 0 }, g);
      TX(a, 40, 118, "One pass over the sentence: every token can look at every other token.", { "font-size": 16 });
      var i;
      for (i = 0; i < 6; i++) {
        var x = 90 + i * 106;
        var isHole = i === 2;
        S("rect", { x: x, y: 200, width: 96, height: 44, rx: 8, fill: isHole ? "#241c10" : "#141b23", stroke: isHole ? C.orange : C.line, "stroke-width": isHole ? 2 : 1.5 }, a);
        TX(a, x + 48, 228, toks[i], { "font-size": isHole ? 15 : 16, fill: isHole ? C.orange : C.ink, "font-weight": isHole ? 700 : 400, "text-anchor": "middle" });
      }
      S("line", { x1: 90, y1: 258, x2: 292, y2: 258, stroke: C.blue, "stroke-width": 3 }, b);
      S("line", { x1: 90, y1: 252, x2: 90, y2: 264, stroke: C.blue, "stroke-width": 3 }, b);
      S("line", { x1: 292, y1: 252, x2: 292, y2: 264, stroke: C.blue, "stroke-width": 3 }, b);
      TX(b, 90, 288, "left: 'the cat'", { "font-size": 15, fill: C.blue });
      S("line", { x1: 408, y1: 258, x2: 716, y2: 258, stroke: C.purple, "stroke-width": 3 }, b);
      S("line", { x1: 408, y1: 252, x2: 408, y2: 264, stroke: C.purple, "stroke-width": 3 }, b);
      S("line", { x1: 716, y1: 252, x2: 716, y2: 264, stroke: C.purple, "stroke-width": 3 }, b);
      TX(b, 408, 288, "right: 'on the mat'", { "font-size": 15, fill: C.purple });
      S("path", { d: "M 191 316 Q 250 350 336 330", stroke: C.blue, "stroke-width": 2, fill: "none", "marker-end": "url(#mp-a2)" }, b);
      S("path", { d: "M 562 316 Q 500 350 366 330", stroke: C.purple, "stroke-width": 2, fill: "none", "marker-end": "url(#mp-a2)" }, b);
      TX(b, 300, 378, "both sides feed the hole", { "font-size": 15, fill: C.sub, "text-anchor": "middle" });
      var counters = makeCounters(g, [
        { label: "left tokens", c: C.blue, x: 260 },
        { label: "hole", c: C.orange, x: 500 },
        { label: "right tokens", c: C.purple, x: 740 }
      ]);
      counters.set(["2", "1", "3"]);
      return {
        update: function (t) {
          a.setAttribute("opacity", ease(clamp(t * 2.5, 0, 1)).toFixed(2));
          b.setAttribute("opacity", ease(clamp((t - 0.4) * 3, 0, 1)).toFixed(2));
        }
      };
    });

  /* MORE */

  /* ---- Scene 3: score the vocabulary ---- */
  step("The model outputs a logit for every vocabulary word; softmax turns them into probabilities.",
    "Softmax over the whole vocabulary: the probabilities sum to exactly 1.",
    function (g) {
      var words = [["sat", "2", 0.636, C.teal], ["mat", "1", 0.234, C.grey], ["cat", "0", 0.086, C.grey], ["run", "-1", 0.032, C.grey], ["the", "-2", 0.012, C.grey]];
      var a = S("g", { opacity: 0 }, g);
      var b = S("g", { opacity: 0 }, g);
      TX(a, 40, 118, "Logits at the hole, then softmax over 5 candidate words.", { "font-size": 16 });
      var i;
      for (i = 0; i < 5; i++) {
        var y = 164 + i * 44;
        var top = words[i][0] === "sat";
        TX(a, 90, y + 18, words[i][0], { "font-size": 17, "font-weight": top ? 800 : 400, fill: top ? C.teal : C.ink });
        TX(a, 150, y + 18, "logit " + words[i][1], { "font-size": 13, fill: C.dim });
        S("rect", { x: 240, y: y, width: 300, height: 24, rx: 6, fill: "#141b23" }, a);
        S("rect", { x: 240, y: y, width: Math.max(6, Math.round(words[i][2] * 300)), height: 24, rx: 6, fill: top ? C.teal : C.grey }, a);
        TX(a, 556, y + 18, words[i][2].toFixed(3), { "font-size": 16, "font-weight": top ? 800 : 400, fill: top ? C.teal : C.sub });
      }
      TX(b, 90, 384, "'sat' gets 64% of the probability mass — the model's best guess is right.", { "font-size": 15, fill: C.sub });
      var rp = S("g", { opacity: 0 }, g);
      TX(rp, 700, 168, "how softmax works:", { "font-size": 13, fill: C.dim });
      TX(rp, 700, 196, "1. exp: 7.39, 2.72, 1,", { "font-size": 14, fill: C.sub });
      TX(rp, 700, 218, "   0.37, 0.14", { "font-size": 14, fill: C.sub });
      TX(rp, 700, 246, "2. sum = 11.61", { "font-size": 14, fill: C.sub });
      TX(rp, 700, 274, "3. 7.39 / 11.61", { "font-size": 14, fill: C.sub });
      TX(rp, 700, 302, "= 0.636 for 'sat'", { "font-size": 15, "font-weight": 700, fill: C.teal });
      var counters = makeCounters(g, [
        { label: "p(sat)", c: C.teal, x: 260 },
        { label: "candidates", c: C.ink, x: 500 },
        { label: "rank of true word", c: C.orange, x: 740 }
      ]);
      counters.set(["0.636", "5", "1"]);
      return {
        update: function (t) {
          a.setAttribute("opacity", ease(clamp(t * 2.5, 0, 1)).toFixed(2));
          b.setAttribute("opacity", ease(clamp((t - 0.55) * 4, 0, 1)).toFixed(2));
          rp.setAttribute("opacity", ease(clamp((t - 0.4) * 3, 0, 1)).toFixed(2));
        }
      };
    });

  /* ---- Scene 4: only the hole learns ---- */
  step("Cross-entropy at the masked positions only — every other token contributes exactly zero.",
    "Masking is cheap: the whole sentence is the input, one token is the loss.",
    function (g) {
      var a = S("g", { opacity: 0 }, g);
      var b = S("g", { opacity: 0 }, g);
      TX(a, 90, 200, "loss = -ln(0.636) = 0.452", { "font-size": 22, "font-weight": 800, fill: C.teal });
      var toks4 = ["the", "cat", "sat", "on", "the", "mat"];
      var i;
      for (i = 0; i < 6; i++) {
        var x = 90 + i * 84;
        var isHole = i === 2;
        S("rect", { x: x, y: 240, width: 64, height: 64, rx: 10, fill: isHole ? "#241c10" : "#141b23", stroke: isHole ? C.orange : C.line, "stroke-width": isHole ? 2 : 1.5 }, a);
        TX(a, x + 32, 278, isHole ? "0.452" : "0", { "font-size": isHole ? 15 : 16, "font-weight": 700, fill: isHole ? C.orange : C.dim, "text-anchor": "middle" });
        TX(a, x + 32, 330, isHole ? "[MASK]" : toks4[i], { "font-size": 13, fill: isHole ? C.orange : C.dim, "text-anchor": "middle" });
      }
      TX(b, 90, 372, "Gradient flows only through the hole — the other five positions are silent.", { "font-size": 15, fill: C.sub });
      var rp = S("g", { opacity: 0 }, g);
      TX(rp, 640, 240, "training signal:", { "font-size": 13, fill: C.dim });
      TX(rp, 640, 268, "input: 6 tokens", { "font-size": 14, fill: C.sub });
      TX(rp, 640, 292, "loss: 1 term", { "font-size": 14, fill: C.sub });
      TX(rp, 640, 316, "labels: free", { "font-size": 14, "font-weight": 700, fill: C.teal });
      var counters = makeCounters(g, [
        { label: "loss", c: C.orange, x: 260 },
        { label: "scored positions", c: C.teal, x: 500 },
        { label: "silent positions", c: C.dim, x: 740 }
      ]);
      counters.set(["0.452", "1", "5"]);
      return {
        update: function (t) {
          a.setAttribute("opacity", ease(clamp(t * 2.5, 0, 1)).toFixed(2));
          b.setAttribute("opacity", ease(clamp((t - 0.55) * 4, 0, 1)).toFixed(2));
          rp.setAttribute("opacity", ease(clamp((t - 0.4) * 3, 0, 1)).toFixed(2));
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
    TX(svg, 40, 54, "Masked prediction: fill the hole", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Hide a token, read both sides, score only the hole.", { "font-size": 17, fill: C.sub });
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
