/* RLHF — animated foundations explainer.
 * PaperAward site. Vanilla JS + inline SVG, no libraries. Same engine/style as
 * assets/anim/wav2vec2-neurips2020.js.
 * Usage: <script src="assets/anim/f-rlhf.js"></script>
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

  /* ---- Scene 1: the preference pair ---- */
  step("One prompt, two model answers. A human only says which one is better.",
    "Ranking two answers is fast; writing a perfect one is slow. RLHF uses that asymmetry.",
    function (g) {
      var a = S("g", { opacity: 0 }, g);
      var b = S("g", { opacity: 0 }, g);
      TX(a, 40, 118, "The model answers the same prompt twice.", { "font-size": 16 });
      S("rect", { x: 300, y: 148, width: 360, height: 46, rx: 10, fill: "#141b23", stroke: C.line, "stroke-width": 1.5 }, a);
      TX(a, 480, 177, "prompt: capital of Australia?", { "font-size": 16, fill: C.ink, "text-anchor": "middle" });
      S("rect", { x: 180, y: 236, width: 250, height: 96, rx: 12, fill: "#141b23", stroke: C.teal, "stroke-width": 2 }, a);
      TX(a, 210, 268, "answer A", { "font-size": 13, fill: C.dim });
      TX(a, 210, 302, "Sydney", { "font-size": 20, "font-weight": 700, fill: C.teal });
      S("rect", { x: 530, y: 236, width: 250, height: 96, rx: 12, fill: "#141b23", stroke: C.line, "stroke-width": 1.5 }, a);
      TX(a, 560, 268, "answer B", { "font-size": 13, fill: C.dim });
      TX(a, 560, 302, "Melbourne", { "font-size": 20, "font-weight": 700, fill: C.sub });
      TX(b, 480, 292, "A > B", { "font-size": 24, "font-weight": 800, fill: C.orange, "text-anchor": "middle" });
      TX(b, 480, 322, "human vote", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      TX(g, 90, 380, "The human writes nothing — one click is the whole dataset.", { "font-size": 15, fill: C.sub });
      var counters = makeCounters(g, [
        { label: "answers shown", c: C.ink, x: 260 },
        { label: "comparisons", c: C.orange, x: 500 },
        { label: "answers written", c: C.teal, x: 740 }
      ]);
      counters.set(["2", "1", "0"]);
      return {
        update: function (t) {
          a.setAttribute("opacity", ease(clamp(t * 2.5, 0, 1)).toFixed(2));
          b.setAttribute("opacity", ease(clamp((t - 0.45) * 3, 0, 1)).toFixed(2));
        }
      };
    });

  /* ---- Scene 2: the judge scores ---- */
  step("A reward model learns to score answers the way humans ranked them.",
    "The judge is just a network: prompt + answer in, one number out.",
    function (g) {
      var a = S("g", { opacity: 0 }, g);
      var b = S("g", { opacity: 0 }, g);
      TX(a, 40, 118, "Toy scores after training the judge on many rankings.", { "font-size": 16 });
      TX(a, 90, 196, "score(A)", { "font-size": 16, "font-weight": 700, fill: C.teal });
      S("rect", { x: 240, y: 178, width: 420, height: 26, rx: 6, fill: "#141b23" }, a);
      S("rect", { x: 240, y: 178, width: 280, height: 26, rx: 6, fill: C.teal }, a);
      TX(a, 676, 197, "2", { "font-size": 17, "font-weight": 800, fill: C.teal });
      TX(a, 90, 260, "score(B)", { "font-size": 16, "font-weight": 700, fill: C.sub });
      S("rect", { x: 240, y: 242, width: 420, height: 26, rx: 6, fill: "#141b23" }, a);
      S("rect", { x: 240, y: 242, width: 140, height: 26, rx: 6, fill: C.grey }, a);
      TX(a, 676, 261, "1", { "font-size": 17, "font-weight": 700, fill: C.sub });
      TX(b, 240, 320, "margin = 2 - 1 = 1", { "font-size": 18, "font-weight": 700, fill: C.orange });
      var rp = S("g", { opacity: 0 }, g);
      TX(rp, 700, 178, "trained on", { "font-size": 13, fill: C.dim });
      TX(rp, 700, 202, "thousands of", { "font-size": 14, fill: C.sub });
      TX(rp, 700, 224, "A > B rankings", { "font-size": 14, fill: C.sub });
      TX(rp, 700, 252, "loss pushes the", { "font-size": 14, fill: C.sub });
      TX(rp, 700, 274, "winner's score up", { "font-size": 14, "font-weight": 700, fill: C.teal });
      var counters = makeCounters(g, [
        { label: "score(A)", c: C.teal, x: 260 },
        { label: "score(B)", c: C.grey, x: 500 },
        { label: "margin", c: C.orange, x: 740 }
      ]);
      counters.set(["2", "1", "1"]);
      return {
        update: function (t) {
          a.setAttribute("opacity", ease(clamp(t * 2.5, 0, 1)).toFixed(2));
          b.setAttribute("opacity", ease(clamp((t - 0.5) * 3, 0, 1)).toFixed(2));
          rp.setAttribute("opacity", ease(clamp((t - 0.4) * 3, 0, 1)).toFixed(2));
        }
      };
    });

  /* MORE */

  /* ---- Scene 3: sigmoid of the margin ---- */
  step("Bradley-Terry: the chance A beats B is the sigmoid of the score margin.",
    "Margin 1 becomes a 73% chance that the human's preferred answer wins.",
    function (g) {
      var a = S("g", { opacity: 0 }, g);
      var b = S("g", { opacity: 0 }, g);
      TX(a, 40, 118, "The sigmoid turns any margin into a probability between 0 and 1.", { "font-size": 16 });
      /* axes: x from -4..4 mapped to 140..560, y from 0..1 mapped to 340..180 */
      S("line", { x1: 140, y1: 340, x2: 600, y2: 340, stroke: C.line, "stroke-width": 1.5 }, a);
      S("line", { x1: 140, y1: 340, x2: 140, y2: 160, stroke: C.line, "stroke-width": 1.5 }, a);
      TX(a, 148, 172, "P(A beats B)", { "font-size": 13, fill: C.dim });
      TX(a, 560, 366, "margin", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      TX(a, 128, 344, "0", { "font-size": 12, fill: C.dim, "text-anchor": "end" });
      TX(a, 128, 186, "1", { "font-size": 12, fill: C.dim, "text-anchor": "end" });
      var pts = [], i;
      for (i = 0; i <= 40; i++) {
        var m = -4 + i * 0.2;
        var px = 140 + (m + 4) * 52.5;
        var py = 340 - (1 / (1 + Math.exp(-m))) * 160;
        pts.push(px.toFixed(1) + "," + py.toFixed(1));
      }
      S("polyline", { points: pts.join(" "), fill: "none", stroke: C.blue, "stroke-width": 3 }, a);
      /* dot at margin = 1: px = 140 + 5*52.5 = 402.5, py = 340 - 0.731*160 = 223 */
      S("line", { x1: 402, y1: 340, x2: 402, y2: 223, stroke: C.orange, "stroke-width": 1.5, "stroke-dasharray": "4 4" }, b);
      S("line", { x1: 140, y1: 223, x2: 402, y2: 223, stroke: C.orange, "stroke-width": 1.5, "stroke-dasharray": "4 4" }, b);
      S("circle", { cx: 402, cy: 223, r: 7, fill: C.orange }, b);
      TX(b, 370, 366, "1", { "font-size": 14, "font-weight": 700, fill: C.orange, "text-anchor": "middle" });
      TX(b, 128, 228, "0.731", { "font-size": 14, "font-weight": 700, fill: C.orange, "text-anchor": "end" });
      var rp = S("g", { opacity: 0 }, g);
      TX(rp, 700, 180, "Bradley-Terry model:", { "font-size": 13, fill: C.dim });
      TX(rp, 700, 208, "P(A > B)", { "font-size": 15, fill: C.sub });
      TX(rp, 700, 232, "= sigmoid(2 - 1)", { "font-size": 15, fill: C.sub });
      TX(rp, 700, 260, "= sigmoid(1)", { "font-size": 15, fill: C.sub });
      TX(rp, 700, 288, "= 0.731", { "font-size": 17, "font-weight": 800, fill: C.orange });
      var counters = makeCounters(g, [
        { label: "margin", c: C.ink, x: 260 },
        { label: "P(A beats B)", c: C.orange, x: 500 },
        { label: "curve", c: C.blue, x: 740 }
      ]);
      counters.set(["1", "0.731", "sigmoid"]);
      return {
        update: function (t) {
          a.setAttribute("opacity", ease(clamp(t * 2.5, 0, 1)).toFixed(2));
          b.setAttribute("opacity", ease(clamp((t - 0.5) * 3, 0, 1)).toFixed(2));
          rp.setAttribute("opacity", ease(clamp((t - 0.4) * 3, 0, 1)).toFixed(2));
        }
      };
    });

  /* ---- Scene 4: the loss and the pipeline ---- */
  step("The judge's loss on this pair, then the full RLHF loop it feeds.",
    "The KL penalty is the leash: the policy may chase reward, not run away with it.",
    function (g) {
      var a = S("g", { opacity: 0 }, g);
      var b = S("g", { opacity: 0 }, g);
      TX(a, 90, 190, "loss = -ln(0.731) = 0.313", { "font-size": 22, "font-weight": 800, fill: C.teal });
      TX(a, 90, 224, "cross-entropy on one human comparison", { "font-size": 14, fill: C.dim });
      var boxes = [["rank pairs", C.sub], ["train judge", C.blue], ["PPO policy", C.orange], ["aligned model", C.teal]];
      var i;
      for (i = 0; i < 4; i++) {
        var x = 80 + i * 216;
        S("rect", { x: x, y: 260, width: 176, height: 52, rx: 10, fill: "#141b23", stroke: boxes[i][1], "stroke-width": 1.5 }, b);
        TX(b, x + 88, 292, boxes[i][0], { "font-size": 15, "font-weight": 700, fill: boxes[i][1], "text-anchor": "middle" });
        if (i < 3) TX(b, x + 190, 292, "->", { "font-size": 18, "font-weight": 700, fill: C.dim, "text-anchor": "middle" });
      }
      TX(g, 90, 380, "Each pair retrains the judge; the judge scores; PPO steers the policy toward it.", { "font-size": 15, fill: C.sub });
      var rp = S("g", { opacity: 0 }, g);
      TX(rp, 700, 152, "reward hacking:", { "font-size": 13, fill: C.dim });
      TX(rp, 700, 176, "trick the judge,", { "font-size": 14, fill: C.sub });
      TX(rp, 700, 198, "not the human.", { "font-size": 14, fill: C.sub });
      TX(rp, 700, 226, "KL leash: stay near", { "font-size": 14, fill: C.sub });
      TX(rp, 700, 248, "the reference model", { "font-size": 14, "font-weight": 700, fill: C.teal });
      var counters = makeCounters(g, [
        { label: "loss on pair", c: C.teal, x: 260 },
        { label: "P(A beats B)", c: C.orange, x: 500 },
        { label: "comparisons", c: C.ink, x: 740 }
      ]);
      counters.set(["0.313", "0.731", "1"]);
      return {
        update: function (t) {
          a.setAttribute("opacity", ease(clamp(t * 2.5, 0, 1)).toFixed(2));
          b.setAttribute("opacity", ease(clamp((t - 0.45) * 3, 0, 1)).toFixed(2));
          rp.setAttribute("opacity", ease(clamp((t - 0.55) * 4, 0, 1)).toFixed(2));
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
    TX(svg, 40, 54, "RLHF: humans rank, machines optimize", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "A toy preference pair: scores 2 vs 1 become a judge with loss 0.313.", { "font-size": 17, fill: C.sub });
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
