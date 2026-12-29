/* dpo-neurips2023 — animated foundations explainer.
 * PaperAward site. Vanilla JS + inline SVG, no libraries. Same engine/style as
 * assets/anim/wav2vec2-neurips2020.js.
 * Usage: <script src="assets/anim/OUTdpo-neurips2023.js"></script>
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

    /* ============ scene 1 — two pipelines ============ */
  step("RLHF fits a reward model then runs an RL loop; DPO replaces both with one loss.",
    "top: RLHF = reward model + PPO sampling loop; bottom: DPO = binary cross-entropy on preference pairs",
    function (g) {
      function lane(y, col, boxes, note) {
        TX(g, 40, y - 14, note, { "font-size": 15, fill: col });
        for (var i = 0; i < boxes.length; i++) {
          S("rect", { x: 40 + i * 230, y: y, width: 200, height: 52, rx: 8, fill: "#1a222c", stroke: col, opacity: boxes[i][1] }, g);
          TX(g, 140 + i * 230, y + 31, boxes[i][0], { "font-size": 15, "text-anchor": "middle", fill: C.sub });
          if (i < boxes.length - 1)
            S("path", { d: "M" + (240 + i * 230) + " " + (y + 26) + " L" + (266 + i * 230) + " " + (y + 26), stroke: C.dim, "stroke-width": 1.5 }, g);
        }
      }
      lane(150, C.orange, [["prompt + responses", 1], ["reward model", 1], ["PPO RL loop", 1], ["sample, tune", 1]], "RLHF: two models, an RL loop");
      lane(300, C.teal, [["preference pairs", 1], ["policy + frozen ref", 1], ["one BCE loss", 1]], "DPO: one loss, standard gradients");
      S("path", { d: "M870 202 Q900 250 870 298", stroke: C.teal, "stroke-width": 1.5, fill: "none", "stroke-dasharray": "4 4" }, g);
      var ctr = makeCounters(g, [
        { x: 180, c: C.orange, label: "RLHF training stages" },
        { x: 480, c: C.teal, label: "DPO training stages" },
        { x: 780, c: C.blue, label: "RL loop in DPO" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          ctr.set([fmt(4), fmt(3), fmt(0)]);
        }
      };
    });

  /* ============ scene 2 — the closed form ============ */
  step("The KL-constrained objective is maximized by a known policy — no search needed.",
    "optimal π*(y|x) ∝ π_ref(y|x)·exp(r(x,y)/β); invert it: r = β·log(π*/π_ref) + β·log Z(x)",
    function (g) {
      S("rect", { x: 60, y: 140, width: 400, height: 90, rx: 10, fill: "#1a222c", stroke: C.line }, g);
      TX(g, 80, 172, "RLHF objective", { "font-size": 16, "font-weight": 700, fill: C.sub });
      TX(g, 80, 202, "max E[r] − β·KL(π‖π_ref)", { "font-size": 17, fill: C.ink });
      S("path", { d: "M460 185 L500 185", stroke: C.teal, "stroke-width": 2 }, g);
      S("rect", { x: 500, y: 140, width: 400, height: 90, rx: 10, fill: "#1a222c", stroke: C.teal }, g);
      TX(g, 520, 172, "closed-form optimum", { "font-size": 16, "font-weight": 700, fill: C.teal });
      TX(g, 520, 202, "π* ∝ π_ref · exp(r/β)", { "font-size": 17, fill: C.ink });
      S("rect", { x: 60, y: 260, width: 840, height: 90, rx: 10, fill: "#1a222c", stroke: C.orange }, g);
      TX(g, 80, 292, "solve for the reward", { "font-size": 16, "font-weight": 700, fill: C.orange });
      TX(g, 80, 322, "r(x,y) = β·log [ π(y|x) / π_ref(y|x) ] + β·log Z(x)", { "font-size": 17, fill: C.ink });
      TX(g, 60, 385, "the Z(x) term cancels in the preference probability", { "font-size": 15, fill: C.dim });
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "RL iterations needed" },
        { x: 480, c: C.orange, label: "reward model needed" },
        { x: 780, c: C.blue, label: "extra networks" }
      ]);
      return {
        update: function (t) {
          ctr.set([fmt(0), fmt(0), fmt(0)]);
        }
      };
    });

  /* ============ scene 3 — toy scoring ============ */
  step("On a toy pair, DPO is just four log-probs and one margin (toy numbers).",
    "prompt \"This movie was\"; chosen vs rejected; log-ratio vs frozen ref, β = 0.1 → margin 0.07, loss 0.659",
    function (g) {
      S("rect", { x: 60, y: 122, width: 250, height: 34, rx: 8, fill: "#1a222c", stroke: C.line }, g);
      TX(g, 74, 144, "x = \"This movie was\"", { "font-size": 15, fill: C.sub });
      S("rect", { x: 330, y: 122, width: 300, height: 34, rx: 8, fill: "#123528", stroke: C.teal }, g);
      TX(g, 344, 144, "y_w \"…a brilliant, heartwarming film.\"", { "font-size": 14, fill: C.teal });
      S("rect", { x: 650, y: 122, width: 250, height: 34, rx: 8, fill: "#3a1622", stroke: C.red }, g);
      TX(g, 664, 144, "y_l \"…dull and tedious.\"", { "font-size": 14, fill: C.red });
      var rows = [
        ["log π(y_w)", -2.1, C.teal], ["log π_ref(y_w)", -2.6, C.grey],
        ["log π(y_l)", -2.9, C.red], ["log π_ref(y_l)", -2.7, C.grey]
      ];
      var bars = [], labs = [], i;
      for (i = 0; i < 4; i++) {
        TX(g, 60, 205 + i * 42, rows[i][0] + "  (toy)", { "font-size": 15, fill: C.sub });
        bars.push(S("rect", { x: 260, y: 190 + i * 42, width: 0, height: 18, rx: 4, fill: rows[i][2] }, g));
        labs.push(TX(g, 266, 204 + i * 42, rows[i][1].toFixed(1), { "font-size": 15, "font-weight": 700, fill: rows[i][2], opacity: 0 }));
      }
      TX(g, 560, 205, "log-ratio w = +0.5 · l = −0.2", { "font-size": 16, fill: C.sub });
      TX(g, 560, 233, "margin = 0.1 × (0.5 − (−0.2)) = 0.07", { "font-size": 16, fill: C.orange });
      TX(g, 560, 261, "loss = −log sigmoid(0.07) = 0.659", { "font-size": 16, fill: C.ink });
      var ctr = makeCounters(g, [
        { x: 180, c: C.orange, label: "β" },
        { x: 480, c: C.teal, label: "margin (toy)" },
        { x: 780, c: C.red, label: "loss (toy)" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          for (i = 0; i < 4; i++) {
            var w = (-rows[i][1] - 1.5) * 60 * clamp(e * 5 - i, 0, 1);
            bars[i].setAttribute("width", w);
            labs[i].setAttribute("x", 266 + w);
            labs[i].setAttribute("opacity", clamp(e * 5 - i - 0.4, 0, 1));
          }
          ctr.set(["0.1", "0.07", "0.659"]);
        }
      };
    });

  /* ============ scene 4 — the loss curve ============ */
  step("The log-sigmoid loss: once the chosen margin wins, gradients fade automatically.",
    "loss = −log sigmoid(margin); margin ≫ 0 → tiny loss; margin < 0 → strong push up on chosen",
    function (g) {
      var pts = [], i;
      for (i = 0; i <= 60; i++) {
        var m = -3 + i * 0.1;
        var loss = -Math.log(1 / (1 + Math.exp(-m)));
        pts.push((120 + i * 12) + " " + (330 - Math.min(loss, 3) * 55));
      }
      S("path", { d: "M" + pts.join(" L"), stroke: C.teal, "stroke-width": 2.5, fill: "none" }, g);
      S("line", { x1: 120, y1: 330, x2: 860, y2: 330, stroke: C.line, "stroke-width": 1.5 }, g);
      S("line", { x1: 480, y1: 140, x2: 480, y2: 330, stroke: C.line, "stroke-width": 1, "stroke-dasharray": "4 4" }, g);
      TX(g, 488, 150, "margin 0", { "font-size": 14, fill: C.dim });
      TX(g, 130, 355, "margin −3", { "font-size": 14, fill: C.dim });
      TX(g, 850, 355, "margin +3", { "font-size": 14, "text-anchor": "end", fill: C.dim });
      TX(g, 120, 150, "loss = −log sigmoid(margin)", { "font-size": 16, fill: C.sub });
      var mk = S("circle", { cx: 120, cy: 330, r: 8, fill: C.orange }, g);
      TX(g, 540, 200, "toy: margin 0.07 sits here →", { "font-size": 15, fill: C.orange });
      TX(g, 540, 226, "loss already small", { "font-size": 15, fill: C.orange });
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "loss at margin 0" },
        { x: 480, c: C.orange, label: "toy marker margin" },
        { x: 780, c: C.blue, label: "gradient at margin +3" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          var m = lerp(-3, 0.07, ease(t));
          var loss = -Math.log(1 / (1 + Math.exp(-m)));
          mk.setAttribute("cx", 120 + (m + 3) * 120);
          mk.setAttribute("cy", 330 - Math.min(loss, 3) * 55);
          ctr.set(["0.693", "0.07", fmt(0)]);
        }
      };
    });

  /* ============ scene 5 — results ============ */
  step("DPO matches or beats PPO — without a sampling loop, and with β barely tuned.",
    "win rates: TL;DR temp-0 61 vs 57; CNN/DailyMail GPT-4 win 0.36 vs 0.26 (temp 0), 0.31 vs 0.23 (temp 0.25)",
    function (g) {
      var rows = [
        ["TL;DR win, temp 0", 61, 57],
        ["CNN/DM GPT-4 win, t0", 36, 26],
        ["CNN/DM GPT-4 win, t.25", 31, 23]
      ];
      TX(g, 320, 132, "DPO", { "font-size": 15, fill: C.teal });
      TX(g, 560, 132, "PPO", { "font-size": 15, fill: C.grey });
      var a = [], b = [], la = [], lb = [], i;
      for (i = 0; i < 3; i++) {
        TX(g, 40, 172 + i * 70, rows[i][0], { "font-size": 16, fill: C.sub });
        a.push(S("rect", { x: 320, y: 152 + i * 70, width: 0, height: 20, rx: 4, fill: C.teal }, g));
        la.push(TX(g, 326, 167 + i * 70, rows[i][1] + "%", { "font-size": 16, "font-weight": 700, fill: C.teal, opacity: 0 }));
        b.push(S("rect", { x: 560, y: 152 + i * 70, width: 0, height: 20, rx: 4, fill: C.grey }, g));
        lb.push(TX(g, 566, 167 + i * 70, rows[i][2] + "%", { "font-size": 16, "font-weight": 700, fill: C.sub, opacity: 0 }));
      }
      TX(g, 40, 380, "CNN/DM shown in % for one axis; TL;DR row is % too", { "font-size": 14, fill: C.dim });
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "TL;DR DPO win" },
        { x: 480, c: C.blue, label: "human eval preferred DPO" },
        { x: 780, c: C.orange, label: "RL steps used" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          for (i = 0; i < 3; i++) {
            var p = clamp(e * 4 - i, 0, 1);
            a[i].setAttribute("width", rows[i][1] * 3 * p);
            la[i].setAttribute("x", 326 + rows[i][1] * 3 * p);
            la[i].setAttribute("opacity", clamp(e * 4 - i - 0.4, 0, 1));
            b[i].setAttribute("width", rows[i][2] * 3 * p);
            lb[i].setAttribute("x", 566 + rows[i][2] * 3 * p);
            lb[i].setAttribute("opacity", clamp(e * 4 - i - 0.4, 0, 1));
          }
          ctr.set(["61%", "58%", fmt(0)]);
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
    TX(svg, 40, 54, "How DPO skips reinforcement learning", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "The KL-constrained RLHF objective has a closed form \u2014 so reward becomes the policy's own log-probs.", { "font-size": 17, fill: C.sub });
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