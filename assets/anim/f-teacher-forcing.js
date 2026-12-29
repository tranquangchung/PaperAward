/* Teacher forcing — animated foundations explainer.
 * PaperAward site. Vanilla JS + inline SVG, no libraries. Same engine/style as
 * assets/anim/f-attention.js.
 * Usage: <script src="assets/anim/f-teacher-forcing.js"></script>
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

  /* ---------- palette (same as the paper animations) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", grey: "#3d4956", purple: "#c084fc"
  };

  function makeCounters(parent, defs) {
    var bigs = [], i;
    for (i = 0; i < defs.length; i++) {
      bigs.push(TX(parent, defs[i].x, 442, "", {
        "font-size": 40, "font-weight": 800, fill: defs[i].c, "text-anchor": "middle"
      }));
      TX(parent, defs[i].x, 468, defs[i].label, { "font-size": 15, "text-anchor": "middle", fill: C.dim });
    }
    return {
      set: function (vals) { for (var i = 0; i < bigs.length; i++) bigs[i].textContent = vals[i]; }
    };
  }

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  /* ---------- scene 1 — teacher forcing: one parallel pass ---------- */
  step("Teacher forcing: at every step the input is the gold prefix — all positions train in one parallel pass.",
    "gold prefixes · P = 0.70 / 0.60 / 0.50 · losses 0.36 / 0.51 / 0.69 → mean 0.52",
    function (g) {
      TX(g, 480, 128, "TRAINING — one forward pass scores every position", { "font-size": 16, "font-weight": 800, fill: C.teal, "text-anchor": "middle" });
      var cols = [
        { cx: 200, tag: "t = 1", inp: "<bos>", p: "P(I) = 0.70", l: "loss −ln 0.7 = 0.36" },
        { cx: 480, tag: "t = 2", inp: "<bos> I", p: "P(love) = 0.60", l: "loss 0.51" },
        { cx: 760, tag: "t = 3", inp: "<bos> I love", p: "P(cats) = 0.50", l: "loss 0.69" }
      ];
      cols.forEach(function (c) {
        var grp = S("g", { opacity: 0 }, g);
        TX(grp, c.cx, 158, c.tag, { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
        S("rect", { x: c.cx - 88, y: 168, width: 176, height: 42, rx: 10, fill: "#12241e", stroke: C.teal, "stroke-width": 2 }, grp);
        TX(grp, c.cx, 195, c.inp, { "font-size": 16, "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
        S("line", { x1: c.cx, y1: 210, x2: c.cx, y2: 232, stroke: C.teal, "stroke-width": 3 }, grp);
        S("rect", { x: c.cx - 100, y: 232, width: 200, height: 58, rx: 10, fill: "#151b22", stroke: C.blue, "stroke-width": 2 }, grp);
        TX(grp, c.cx, 256, "model", { "font-size": 17, "font-weight": 800, fill: C.blue, "text-anchor": "middle" });
        TX(grp, c.cx, 278, "p(next | gold prefix)", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
        S("line", { x1: c.cx, y1: 290, x2: c.cx, y2: 312, stroke: C.blue, "stroke-width": 3 }, grp);
        TX(grp, c.cx, 336, c.p, { "font-size": 18, "font-weight": 800, fill: C.teal, "text-anchor": "middle" });
        TX(grp, c.cx, 362, c.l, { "font-size": 15, fill: C.sub, "text-anchor": "middle" });
      });
      var note = TX(g, 480, 404, "no waiting for earlier outputs — every position is a classification problem", { "font-size": 16, fill: C.sub, "text-anchor": "middle", opacity: 0 });
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "positions scored" },
        { x: 480, c: C.ink, label: "forward passes" },
        { x: 780, c: C.orange, label: "mean loss" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), kids = g.childNodes;
          /* section TX is child 0; the 3 column groups are children 1..3 */
          for (var i = 0; i < 3; i++) kids[1 + i].setAttribute("opacity", clamp(e * 3.4 - i * 0.6, 0, 1));
          note.setAttribute("opacity", clamp(e * 2 - 1.4, 0, 1));
          ctr.set([e > 0.4 ? "3" : "…", e > 0.7 ? "1" : "…", e > 0.9 ? "0.52" : "…"]);
        }
      };
    });

  /* ---------- scene 2 — free-running inference ---------- */
  step("Free-running inference: the model feeds its own output back — one wrong token poisons the next input.",
    "t=2: model said 'me' (0.30) instead of 'love' · t=3 prefix carries the error → P(love) = 0.25, loss 1.39",
    function (g) {
      TX(g, 480, 128, "INFERENCE — sequential, on the model's own past", { "font-size": 16, "font-weight": 800, fill: C.red, "text-anchor": "middle" });
      function chip(grp, x, y, w, str, col, fs) {
        S("rect", { x: x, y: y, width: w, height: 44, rx: 10, fill: col === C.red ? "#2a1520" : "#12241e", stroke: col, "stroke-width": 2 }, grp);
        TX(grp, x + w / 2, y + 28, str, { "font-size": fs || 15, "font-weight": 700, fill: col, "text-anchor": "middle" });
      }
      function mdl(grp, x, y) {
        S("rect", { x: x, y: y, width: 90, height: 44, rx: 10, fill: "#151b22", stroke: C.blue, "stroke-width": 2 }, grp);
        TX(grp, x + 45, y + 28, "model", { "font-size": 15, "font-weight": 800, fill: C.blue, "text-anchor": "middle" });
      }
      function arr(grp, x1, x2, y) {
        S("line", { x1: x1, y1: y, x2: x2, y2: y, stroke: C.dim, "stroke-width": 3 }, grp);
      }
      var A = S("g", { opacity: 0 }, g); /* row 1: t=1 and t=2 */
      TX(A, 90, 152, "t = 1", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      TX(A, 474, 152, "t = 2", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      chip(A, 40, 160, 100, "<bos>", C.teal);
      arr(A, 140, 166, 182); mdl(A, 168, 160); arr(A, 258, 284, 182);
      chip(A, 286, 160, 110, "I (0.70) ✓", C.teal);
      arr(A, 396, 422, 182);
      chip(A, 424, 160, 100, "I", C.teal);
      arr(A, 524, 550, 182); mdl(A, 552, 160); arr(A, 642, 668, 182);
      chip(A, 670, 160, 200, "me (0.30) ✗  gold: love", C.red, 13);
      var B = S("g", { opacity: 0 }, g); /* feedback 1: own output → next input */
      S("polyline", { points: "341,208 341,238 474,238 474,210", fill: "none", stroke: C.teal, "stroke-width": 3 }, B);
      var Cf = S("g", { opacity: 0 }, g); /* row 2: t=3 on the poisoned prefix */
      S("polyline", { points: "770,208 770,270 474,270 474,296", fill: "none", stroke: C.red, "stroke-width": 3, "stroke-dasharray": "6 5" }, Cf);
      TX(Cf, 474, 292, "t = 3", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      chip(Cf, 424, 300, 100, "me (own)", C.red, 14);
      arr(Cf, 524, 550, 322); mdl(Cf, 552, 300); arr(Cf, 642, 668, 322);
      chip(Cf, 670, 300, 230, "P(love) = 0.25 → loss 1.39", C.red, 14);
      TX(Cf, 50, 326, "one wrong token poisons the next prefix", { "font-size": 15, fill: C.sub });
      var ctr = makeCounters(g, [
        { x: 180, c: C.red, label: "wrong pick at t = 2" },
        { x: 480, c: C.red, label: "P(love) after the error" },
        { x: 780, c: C.orange, label: "loss on the wrong prefix" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          A.setAttribute("opacity", clamp(e * 3, 0, 1));
          B.setAttribute("opacity", clamp(e * 3 - 0.9, 0, 1));
          Cf.setAttribute("opacity", clamp(e * 3 - 1.6, 0, 1));
          ctr.set([e > 0.4 ? "0.30" : "…", e > 0.7 ? "0.25" : "…", e > 0.9 ? "1.39" : "…"]);
        }
      };
    });

  /* ---------- scene 3 — exposure bias ---------- */
  step("Exposure bias: training never shows the model its own mistakes, so inference is out-of-distribution.",
    "teacher forcing guarantees input = gold at train time · free-running cannot · the gap is exposure bias",
    function (g) {
      TX(g, 480, 136, "How often does the input at step t equal the gold token?", { "font-size": 18, fill: C.sub, "text-anchor": "middle" });
      TX(g, 180, 196, "training (teacher forcing)", { "font-size": 15, "font-weight": 700, fill: C.teal });
      S("rect", { x: 180, y: 206, width: 600, height: 46, rx: 10, fill: "#151b22", stroke: C.grey, "stroke-width": 2 }, g);
      var f1 = S("rect", { x: 180, y: 206, width: 0, height: 46, rx: 10, fill: C.teal, opacity: 0 }, g);
      var t1 = TX(g, 480, 236, "P(input = gold) = 1.00 — always", { "font-size": 16, "font-weight": 700, fill: "#0e1217", "text-anchor": "middle", opacity: 0 });
      TX(g, 180, 306, "inference (free-running)", { "font-size": 15, "font-weight": 700, fill: C.red });
      S("rect", { x: 180, y: 316, width: 600, height: 46, rx: 10, fill: "#151b22", stroke: C.grey, "stroke-width": 2 }, g);
      var f2 = S("rect", { x: 180, y: 316, width: 0, height: 46, rx: 10, fill: C.teal, opacity: 0 }, g);
      var f3 = S("rect", { x: 630, y: 316, width: 0, height: 46, rx: 10, fill: C.red, opacity: 0 }, g);
      var t2 = TX(g, 400, 346, "0.75 gold", { "font-size": 15, "font-weight": 700, fill: "#0e1217", "text-anchor": "middle", opacity: 0 });
      var t3 = TX(g, 705, 346, "0.25 own error", { "font-size": 14, "font-weight": 700, fill: "#0e1217", "text-anchor": "middle", opacity: 0 });
      var note = TX(g, 480, 392, "as the sequence grows, more inputs contain earlier mistakes — train and test never match", { "font-size": 16, fill: C.sub, "text-anchor": "middle", opacity: 0 });
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "train: input = gold" },
        { x: 480, c: C.red, label: "inference: input = own ŷ" },
        { x: 780, c: C.ink, label: "the gap widens with T" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          var w1 = clamp(e * 1.6, 0, 1);
          f1.setAttribute("width", 600 * w1); f1.setAttribute("opacity", 0.85 * w1);
          t1.setAttribute("opacity", w1);
          var w2 = clamp(e * 1.6 - 0.6, 0, 1);
          f2.setAttribute("width", 450 * w2); f2.setAttribute("opacity", 0.85 * w2);
          f3.setAttribute("width", 150 * w2); f3.setAttribute("opacity", 0.85 * w2);
          t2.setAttribute("opacity", w2); t3.setAttribute("opacity", w2);
          note.setAttribute("opacity", clamp(e * 2 - 1.5, 0, 1));
          ctr.set([e > 0.3 ? "1.00" : "…", e > 0.7 ? "0.75" : "…", e > 0.9 ? "gap" : "…"]);
        }
      };
    });

  /* ---------- scene 4 — scheduled sampling ---------- */
  step("Scheduled sampling: mix gold and self-predicted inputs during training to close the gap.",
    "ε decays from 1 to 0 · inputs drift from gold to self-predicted while training",
    function (g) {
      S("line", { x1: 100, y1: 370, x2: 470, y2: 370, stroke: C.grey, "stroke-width": 2 }, g);
      S("line", { x1: 100, y1: 370, x2: 100, y2: 140, stroke: C.grey, "stroke-width": 2 }, g);
      TX(g, 110, 152, "ε = 1 (all gold)", { "font-size": 13, fill: C.dim });
      TX(g, 285, 392, "training time →", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      var eps = [1, 0.8, 0.6, 0.4, 0.2, 0];
      var pts = eps.map(function (v, i) { return (100 + i * 70) + "," + (370 - 210 * v); });
      var curve = S("polyline", { points: pts.join(" "), fill: "none", stroke: C.purple, "stroke-width": 4, "stroke-dasharray": 410, "stroke-dashoffset": 410 }, g);
      var dots = eps.map(function (v, i) {
        return S("circle", { cx: 100 + i * 70, cy: 370 - 210 * v, r: 5, fill: C.purple, opacity: 0 }, g);
      });
      S("rect", { x: 520, y: 150, width: 390, height: 96, rx: 12, fill: "#151b22", stroke: C.purple, "stroke-width": 2 }, g);
      TX(g, 715, 188, "inₜ = yₜ₋₁  with prob ε", { "font-size": 18, "font-weight": 800, fill: C.teal, "text-anchor": "middle" });
      TX(g, 715, 222, "inₜ = ŷₜ₋₁  with prob 1 − ε", { "font-size": 18, "font-weight": 800, fill: C.red, "text-anchor": "middle" });
      var rows = [
        ["epoch 1 · ε ≈ 1  →  input = 'I' (gold)", C.teal, "#12241e"],
        ["epoch 10 · ε ≈ 0.5  →  gold or own ŷ", C.purple, "#1a1a24"],
        ["late · ε ≈ 0  →  input = 'me' (own ŷ)", C.red, "#2a1520"]
      ];
      var rgs = rows.map(function (r, i) {
        var grp = S("g", { opacity: 0 }, g);
        S("rect", { x: 520, y: 270 + i * 48, width: 390, height: 40, rx: 10, fill: r[2], stroke: r[1], "stroke-width": 2 }, grp);
        TX(grp, 715, 270 + i * 48 + 26, r[0], { "font-size": 15, "font-weight": 700, fill: r[1], "text-anchor": "middle" });
        return grp;
      });
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "ε early → gold" },
        { x: 480, c: C.purple, label: "ε mid → mixed" },
        { x: 780, c: C.red, label: "ε late → self" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          var w = clamp(e * 1.4, 0, 1);
          curve.setAttribute("stroke-dashoffset", 410 * (1 - w));
          dots.forEach(function (d, i) { d.setAttribute("opacity", clamp(e * 2 - i * 0.25, 0, 1)); });
          rgs.forEach(function (r, i) { r.setAttribute("opacity", clamp(e * 2.2 - 0.5 - i * 0.35, 0, 1)); });
          ctr.set([e > 0.3 ? "1.0" : "…", e > 0.6 ? "0.5" : "…", e > 0.9 ? "0.0" : "…"]);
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
    TX(svg, 40, 54, "Teacher forcing: train on the gold prefix", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "The trick that makes sequence training parallel — and the exposure-bias gap it leaves behind.", { "font-size": 17, fill: C.sub });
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