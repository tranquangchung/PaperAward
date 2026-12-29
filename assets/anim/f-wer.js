/* WER / CER — animated foundations explainer.
 * PaperAward site. Vanilla JS + inline SVG, no libraries. Same engine/style as
 * assets/anim/f-rnn-lstm.js.
 * Usage: <script src="assets/anim/f-wer.js"></script>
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
  /* reveal helper: element starts appearing at e = s, fully on by s + 0.25 */
  function ap(e, s) { return clamp((e - s) * 4, 0, 1); }

  /* ---------- palette (same as the paper animations) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", grey: "#3d4956", purple: "#c084fc"
  };

  /* ---------- shared pieces ---------- */
  function makeCounters(parent, defs) {
    var bigs = [], i;
    for (i = 0; i < defs.length; i++) {
      bigs.push(TX(parent, defs[i].x, 442, "", {
        "font-size": 40, "font-weight": 800, fill: defs[i].c, "text-anchor": "middle"
      }));
      TX(parent, defs[i].x, 468, defs[i].label, { "font-size": 15, "text-anchor": "middle", fill: C.dim });
    }
    return {
      set: function (vals) { for (var i = 0; i < defs.length; i++) bigs[i].textContent = vals[i]; }
    };
  }

  var STEPS = [];
  function step(caption, footer, build) {
    STEPS.push({ caption: caption, footer: footer, build: build });
  }

  /* word token: rounded box with the word centred */
  function token(parent, x, y, w, str, stroke) {
    S("rect", {
      x: x, y: y, width: w, height: 40, rx: 6, fill: C.line,
      stroke: stroke || "none", "stroke-width": stroke ? 2 : 0
    }, parent);
    TX(parent, x + w / 2, y + 26, str, {
      "font-size": 16, fill: C.ink, "text-anchor": "middle", "font-weight": 600
    });
  }
  /* empty alignment slot: dashed outline, no word */
  function slot(parent, x, y, w) {
    S("rect", {
      x: x, y: y, width: w, height: 40, rx: 6, fill: "none",
      stroke: C.dim, "stroke-width": 2, "stroke-dasharray": "6 5"
    }, parent);
  }

  /* ============ scene 1: one substitution ============ */
  step("One wrong word: sat became sit.",
    "Alignment is one-to-one here: every column either matches or substitutes.",
    function (g) {
      TX(g, 480, 112, "six words each; one column disagrees", { "font-size": 15, fill: C.dim, "text-anchor": "middle" });
      TX(g, 90, 196, "ref", { "font-size": 14, fill: C.dim, "text-anchor": "end" });
      TX(g, 90, 316, "hyp", { "font-size": 14, fill: C.dim, "text-anchor": "end" });
      var ref = ["the", "cat", "sat", "on", "the", "mat"];
      var hyp = ["the", "cat", "sit", "on", "the", "mat"];
      var xs = [150, 270, 390, 510, 630, 750];
      var i;
      var rG = S("g", { opacity: 0 }, g);
      for (i = 0; i < 6; i++) token(rG, xs[i], 170, 100, ref[i], null);
      for (i = 0; i < 6; i++) token(rG, xs[i], 290, 100, hyp[i], i === 2 ? C.red : null);
      var lines = [];
      for (i = 0; i < 6; i++) {
        lines.push(S("line", {
          x1: xs[i] + 50, y1: 212, x2: xs[i] + 50, y2: 212,
          stroke: i === 2 ? C.red : C.teal, "stroke-width": 2.5
        }, g));
      }
      var ctr = makeCounters(g, [
        { x: 240, c: C.red, label: "substitution" },
        { x: 500, c: C.blue, label: "reference words" },
        { x: 760, c: C.purple, label: "WER for this pair" }
      ]);
      function update(e) {
        rG.setAttribute("opacity", ease(ap(e, 0.05)));
        for (i = 0; i < 6; i++) {
          lines[i].setAttribute("y2", 212 + 76 * ease(ap(e, 0.25 + i * 0.07)));
        }
        ctr.set(["1", "6", "16.7%"]);
      }
      return { update: update };
    });

  /* ============ scene 2: deletion and insertion gaps ============ */
  step("A missed word and an extra word.",
    "Deletion and insertion appear as gaps in the other row; each costs one edit.",
    function (g) {
      TX(g, 480, 112, "red links mark the two gaps in the alignment", { "font-size": 15, fill: C.dim, "text-anchor": "middle" });
      TX(g, 90, 186, "ref", { "font-size": 14, fill: C.dim, "text-anchor": "end" });
      TX(g, 90, 316, "hyp", { "font-size": 14, fill: C.dim, "text-anchor": "end" });
      var xs = [140, 280, 420, 560, 700];
      var i;
      var rG = S("g", { opacity: 0 }, g);
      token(rG, xs[0], 160, 120, "i", null);
      token(rG, xs[1], 160, 120, "am", null);
      token(rG, xs[2], 160, 120, "a", null);
      token(rG, xs[3], 160, 120, "student", null);
      slot(rG, xs[4], 160, 120);
      token(rG, xs[0], 290, 120, "i", null);
      token(rG, xs[1], 290, 120, "am", null);
      slot(rG, xs[2], 290, 120);
      token(rG, xs[3], 290, 120, "student", null);
      token(rG, xs[4], 290, 120, "now", null);
      var cols = [C.teal, C.teal, C.red, C.teal, C.red];
      var lines = [];
      for (i = 0; i < 5; i++) {
        lines.push(S("line", {
          x1: xs[i] + 60, y1: 202, x2: xs[i] + 60, y2: 202,
          stroke: cols[i], "stroke-width": 2.5
        }, g));
      }
      var ctr = makeCounters(g, [
        { x: 240, c: C.orange, label: "deletion" },
        { x: 500, c: C.blue, label: "insertion" },
        { x: 760, c: C.purple, label: "WER = 2 of 4 words" }
      ]);
      function update(e) {
        rG.setAttribute("opacity", ease(ap(e, 0.05)));
        for (i = 0; i < 5; i++) {
          lines[i].setAttribute("y2", 202 + 86 * ease(ap(e, 0.25 + i * 0.09)));
        }
        ctr.set(["1", "1", "50%"]);
      }
      return { update: update };
    });

  /* ============ scene 3: WER over three examples, stacked edits ============ */
  step("WER across three toy examples.",
    "Stacked edits scaled by reference words; the dashed line marks 100%.",
    function (g) {
      TX(g, 480, 112, "insertions are not capped at the reference word count", { "font-size": 15, fill: C.dim, "text-anchor": "middle" });
      var hs = [10, 30, 240];
      var cs = [C.red, C.orange, C.blue];
      var bx = [200, 460, 720];
      var bars = [], i;
      for (i = 0; i < 3; i++) {
        bars.push(S("rect", { x: bx[i], y: 380, width: 100, height: 0, fill: cs[i], rx: 3 }, g));
      }
      S("line", { x1: 140, y1: 380, x2: 860, y2: 380, stroke: C.line, "stroke-width": 2 }, g);
      var pctG = S("g", { opacity: 0 }, g);
      S("line", { x1: 140, y1: 320, x2: 860, y2: 320, stroke: C.grey, "stroke-width": 2, "stroke-dasharray": "8 6" }, pctG);
      TX(pctG, 866, 325, "100%", { "font-size": 13, fill: C.dim });
      var lgG = S("g", { opacity: 0 }, g);
      S("rect", { x: 560, y: 140, width: 14, height: 14, rx: 3, fill: C.red }, lgG);
      TX(lgG, 582, 152, "wrong word (S)", { "font-size": 13, fill: C.sub });
      S("rect", { x: 560, y: 164, width: 14, height: 14, rx: 3, fill: C.orange }, lgG);
      TX(lgG, 582, 176, "missed word (D)", { "font-size": 13, fill: C.sub });
      S("rect", { x: 560, y: 188, width: 14, height: 14, rx: 3, fill: C.blue }, lgG);
      TX(lgG, 582, 200, "extra word (I)", { "font-size": 13, fill: C.sub });
      var ctr = makeCounters(g, [
        { x: 240, c: C.teal, label: "example 1 WER" },
        { x: 500, c: C.orange, label: "example 2 WER" },
        { x: 760, c: C.red, label: "example 3 WER" }
      ]);
      function update(e) {
        var r = ease(ap(e, 0.15));
        for (i = 0; i < 3; i++) {
          bars[i].setAttribute("height", hs[i] * r);
          bars[i].setAttribute("y", 380 - hs[i] * r);
        }
        pctG.setAttribute("opacity", ap(e, 0.45));
        lgG.setAttribute("opacity", ap(e, 0.55));
        ctr.set(["16.7%", "50.0%", "400%"]);
      }
      return { update: update };
    });

  /* ============ scene 4: word level versus character level ============ */
  step("Words versus characters.",
    "CER repeats the same formula per character, so one letter moves the score less.",
    function (g) {
      TX(g, 480, 112, "the same error reads as one wrong word or one wrong letter", { "font-size": 15, fill: C.dim, "text-anchor": "middle" });
      TX(g, 150, 166, "words", { "font-size": 14, fill: C.dim, "text-anchor": "end" });
      TX(g, 150, 296, "chars", { "font-size": 14, fill: C.dim, "text-anchor": "end" });
      var rG = S("g", { opacity: 0 }, g);
      token(rG, 200, 140, 120, "sat", C.red);
      token(rG, 420, 140, 120, "sit", C.red);
      var rw = ["s", "a", "t"];
      var hw = ["s", "i", "t"];
      var i;
      for (i = 0; i < 3; i++) token(rG, 200 + i * 44, 270, 40, rw[i], i === 1 ? C.red : null);
      for (i = 0; i < 3; i++) token(rG, 420 + i * 44, 270, 40, hw[i], i === 1 ? C.red : null);
      var l1 = S("line", { x1: 320, y1: 160, x2: 320, y2: 160, stroke: C.red, "stroke-width": 2.5 }, g);
      var ticks = S("g", { opacity: 0 }, g);
      var ci;
      for (ci = 0; ci < 3; ci++) {
        S("line", { x1: 220 + ci * 44, y1: 310, x2: 220 + ci * 44, y2: 326, stroke: C.dim, "stroke-width": 2 }, ticks);
        S("line", { x1: 440 + ci * 44, y1: 310, x2: 440 + ci * 44, y2: 326, stroke: C.dim, "stroke-width": 2 }, ticks);
      }
      var l0 = S("line", { x1: 220, y1: 326, x2: 220, y2: 326, stroke: C.teal, "stroke-width": 2.5 }, g);
      var l2 = S("line", { x1: 264, y1: 326, x2: 264, y2: 326, stroke: C.red, "stroke-width": 2.5 }, g);
      var l3 = S("line", { x1: 308, y1: 326, x2: 308, y2: 326, stroke: C.teal, "stroke-width": 2.5 }, g);
      var ctr = makeCounters(g, [
        { x: 240, c: C.red, label: "word-level WER" },
        { x: 500, c: C.teal, label: "character-level CER" },
        { x: 760, c: C.purple, label: "character changed" }
      ]);
      function update(e) {
        rG.setAttribute("opacity", ease(ap(e, 0.05)));
        l1.setAttribute("x2", 320 + 100 * ease(ap(e, 0.3)));
        ticks.setAttribute("opacity", ease(ap(e, 0.35)));
        l0.setAttribute("x2", 220 + 220 * ease(ap(e, 0.4)));
        l2.setAttribute("x2", 264 + 220 * ease(ap(e, 0.5)));
        l3.setAttribute("x2", 308 + 220 * ease(ap(e, 0.6)));
        ctr.set(["100%", "33.3%", "1"]);
      }
      return { update: update };
    });

  var DUR = 2600, HOLD = 500; /* ms per step, pause between steps */

  /* ---------- mount ---------- */
  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";

    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;" +
      "padding:14px 16px 12px;color:" + C.ink + ";font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;";
    el.appendChild(root);

    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "WER: counting the cheapest edits", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Toy: one wrong word = 1/6 = 16.7%; gaps cost one edit each; heavy insertions push WER past 100%.", { "font-size": 17, fill: C.sub });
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