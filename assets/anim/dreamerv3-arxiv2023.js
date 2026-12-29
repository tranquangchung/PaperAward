/* Mastering Diverse Domains through World Models (DreamerV3)
 * (Hafner, Pasukonis, Ba, Lillicrap - arXiv 2023):
 * a recurrent state-space world model with discrete latents; an actor-critic
 * trains inside 16-step imagined trajectories while a stack of robustness
 * techniques (symlog/symexp, KL balancing + free bits, percentile return
 * scaling, twohot regression) keeps one fixed config working across 150+
 * tasks in eight domains - first agent to mine Minecraft diamonds.

 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/dreamerv3-arxiv2023.js"></script>
 *        PaperAnim.mount(document.getElementById('stage'));
 * Optional: ?step=N (1-based) in the page URL opens the animation paused on that step.
 */
(function () {
  function cl01(v) { return v < 0 ? 0 : (v > 1 ? 1 : v); }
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
  /* deterministic PRNG so every visitor sees the same clip */
  function mulberry32(a) {
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  /* ---------- palette ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0"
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
      set: function (vals) { for (var i = 0; i < bigs.length; i++) bigs[i].textContent = vals[i]; }
    };
  }
  function legend(parent, items, y, x0) {
    var x = x0 || 40, i, it;
    for (i = 0; i < items.length; i++) {
      it = items[i];
      S("rect", { x: x, y: y - 11, width: 13, height: 13, rx: 3, fill: it.c }, parent);
      var t = TX(parent, x + 19, y, it.label, { "font-size": 15 });
      x += 19 + it.label.length * 7.6 + 26;
    }
  }

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }
  /* ---------- scene 1: encode to discrete latents ---------- */
  step("Encode: every observation becomes categorical latent codes",
    "CNN encoder for images, MLP for vectors; straight-through gradients pass through sampling",
    function (g) {
      var i, j, cells = [];
      S("rect", { x: 56, y: 150, width: 86, height: 64, rx: 6, fill: "#182029", stroke: C.sub, "stroke-width": 1.4 }, g);
      TX(g, 99, 180, "x_t", { "font-size": 16, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
      TX(g, 99, 200, "image / vector", { "font-size": 11, fill: C.dim, "text-anchor": "middle" });
      S("line", { x1: 146, y1: 182, x2: 206, y2: 182, stroke: C.sub, "stroke-width": 1.6 }, g);
      S("rect", { x: 210, y: 156, width: 108, height: 52, rx: 6, fill: "#182029", stroke: C.teal, "stroke-width": 1.4 }, g);
      TX(g, 264, 178, "encoder q", { "font-size": 14, fill: C.teal, "text-anchor": "middle" });
      TX(g, 264, 196, "CNN / MLP", { "font-size": 11, fill: C.dim, "text-anchor": "middle" });
      S("line", { x1: 322, y1: 182, x2: 444, y2: 182, stroke: C.sub, "stroke-width": 1.6 }, g);
      TX(g, 392, 132, "z_t : discrete, d/16 categorical codes per latent", { "font-size": 14, fill: C.ink });
      for (i = 0; i < 3; i++) {
        TX(g, 392, 158 + i * 34 + 14, "code " + (i + 1), { "font-size": 12, fill: C.dim });
        for (j = 0; j < 10; j++) {
          cells.push({ el: S("rect", { x: 452 + j * 26, y: 156 + i * 34, width: 22, height: 22, rx: 3,
            fill: C.teal, opacity: 0, stroke: C.teal, "stroke-width": 1 }, g),
            on: j < 3 + i * 2 });
        }
      }
      TX(g, 392, 268, "one cell lights up per categorical draw (sampling)", { "font-size": 13, fill: C.sub });
      TX(g, 56, 330, "Discrete latents resist representational collapse and", { "font-size": 14, fill: C.dim });
      TX(g, 56, 352, "serve images and vectors with the same machinery.", { "font-size": 14, fill: C.dim });
      var hl = S("rect", { x: 448, y: 150, width: 28, height: 108, rx: 4, fill: "none", stroke: C.orange, "stroke-width": 2 }, g);
      return { update: function (t) {
        var n = Math.floor(t * cells.length * 1.4);
        for (var k = 0; k < cells.length; k++) {
          cells[k].el.setAttribute("opacity", (k < n && cells[k].on) ? 0.55 : (k < n ? 0.12 : 0));
        }
        hl.setAttribute("x", 448 + (Math.floor(t * 12) % 10) * 26);
      } };
    });

  /* ---------- scene 2: RSSM posterior vs prior ---------- */
  step("RSSM: one recurrent state, two routes to the latent",
    "Posterior uses the true observation; the prior predicts it from h alone - imagination's engine",
    function (g) {
      S("rect", { x: 300, y: 190, width: 150, height: 56, rx: 8, fill: "#182029", stroke: C.ink, "stroke-width": 1.6 }, g);
      TX(g, 375, 214, "Block GRU", { "font-size": 14, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
      TX(g, 375, 234, "h_t (RMSNorm, SiLu)", { "font-size": 11, fill: C.dim, "text-anchor": "middle" });
      S("rect", { x: 80, y: 120, width: 130, height: 44, rx: 6, fill: "#182029", stroke: C.sub, "stroke-width": 1.2 }, g);
      TX(g, 145, 147, "x_t  (observation)", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
      S("rect", { x: 62, y: 300, width: 168, height: 44, rx: 6, fill: "#182029", stroke: C.sub, "stroke-width": 1.2 }, g);
      TX(g, 146, 327, "h_{t-1}, z_{t-1}, a_{t-1}", { "font-size": 11, fill: C.sub, "text-anchor": "middle" });
      S("line", { x1: 210, y1: 142, x2: 268, y2: 196, stroke: C.teal, "stroke-width": 1.6 }, g);
      TX(g, 80, 186, "posterior q(z|h,x)", { "font-size": 13, fill: C.teal });
      S("line", { x1: 210, y1: 322, x2: 296, y2: 246, stroke: C.sub, "stroke-width": 1.6 }, g);
      S("line", { x1: 450, y1: 218, x2: 540, y2: 218, stroke: C.blue, "stroke-width": 1.6, "stroke-dasharray": "6 4" }, g);
      S("rect", { x: 544, y: 190, width: 160, height: 56, rx: 8, fill: "#182029", stroke: C.blue, "stroke-width": 1.6, "stroke-dasharray": "6 4" }, g);
      TX(g, 624, 214, "prior p(z|h)", { "font-size": 14, fill: C.blue, "text-anchor": "middle" });
      TX(g, 624, 234, "no observation needed", { "font-size": 11, fill: C.dim, "text-anchor": "middle" });
      var p1 = S("circle", { cx: 210, cy: 142, r: 5, fill: C.teal }, g);
      var p2 = S("circle", { cx: 452, cy: 218, r: 5, fill: C.blue }, g);
      TX(g, 80, 396, "Training fits the posterior; imagination runs the dashed prior route.", { "font-size": 14, fill: C.dim });
      return { update: function (t) {
        var u = clamp(t * 1.6, 0, 1);
        p1.setAttribute("cx", 210 + u * 88); p1.setAttribute("cy", 142 + u * 50);
        var v = clamp((t - 0.5) * 2.4, 0, 1);
        p2.setAttribute("cx", 452 + v * 88);
      } };
    });

  /* ---------- scene 3: imagination horizon ---------- */
  step("Imagination: the policy learns inside 16 predicted steps",
    "Prior rolls latents, rewards and continues forward; the real env feeds only the world model",
    function (g) {
      var i, nodes = [], labs = [];
      S("rect", { x: 40, y: 170, width: 96, height: 52, rx: 6, fill: "#182029", stroke: C.sub, "stroke-width": 1.3 }, g);
      TX(g, 88, 192, "real env", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
      TX(g, 88, 210, "steps + replay", { "font-size": 10, fill: C.dim, "text-anchor": "middle" });
      TX(g, 156, 150, "start states from real data and replay buffer", { "font-size": 13, fill: C.ink });
      for (i = 0; i < 16; i++) {
        nodes.push(S("circle", { cx: 176 + i * 36, cy: 196, r: 7, fill: C.blue, opacity: 0 }, g));
        labs.push(TX(g, 176 + i * 36, 232, i % 4 === 0 ? ("t=" + i) : "", { "font-size": 10, fill: C.dim, "text-anchor": "middle" }));
        if (i > 0) {
          S("line", { x1: 183 + (i - 1) * 36, y1: 196, x2: 169 + i * 36, y2: 196, stroke: C.dim, "stroke-width": 1.2 }, g);
        }
      }
      var cnt = TX(g, 176, 292, "imagined steps: 0 / 16", { "font-size": 15, fill: C.teal });
      var rws = [];
      var hnames = ["r_hat (reward)", "c_hat (continue)", "x_hat (reconstruction)"];
      for (i = 0; i < 3; i++) {
        rws.push(TX(g, 168 + i * 200, 330, hnames[i], { "font-size": 12, fill: C.orange, opacity: 0 }));
      }
      TX(g, 40, 396, "Head: reward, continue, reconstruction. Actor + critic train on these", { "font-size": 13, fill: C.dim });
      TX(g, 40, 416, "imagined latents only - every collected frame is reused many times.", { "font-size": 13, fill: C.dim });
      return { update: function (t) {
        var n = Math.min(16, 1 + Math.floor(t * 16));
        for (var k = 0; k < 16; k++) { nodes[k].setAttribute("opacity", k < n ? 0.85 : 0); }
        cnt.textContent = "imagined steps: " + n + " / 16";
        for (var m = 0; m < 3; m++) { rws[m].setAttribute("opacity", n > m * 5 + 3 ? 1 : 0); }
      } };
    });

  /* ---------- scene 4: critic and actor ---------- */
  step("Critic fits distributions; actor climbs the normalized advantage",
    "Twohot critic on lambda-returns; actor weight = (R - v) / max(1, S), S tracks pct 95 - pct 5",
    function (g) {
      var i, bins = [], B = [10, 26, 44, 66, 74, 66, 44, 26, 10];
      TX(g, 60, 128, "critic: distribution over R", { "font-size": 14, fill: C.ink });
      for (i = 0; i < 9; i++) {
        bins.push(S("rect", { x: 64 + i * 26, y: 300, width: 22, height: 0, rx: 2, fill: C.blue, opacity: 0.6 }, g));
      }
      S("line", { x1: 60, y1: 302, x2: 300, y2: 302, stroke: C.dim, "stroke-width": 1.2 }, g);
      TX(g, 60, 322, "symexp bins: symexp(-20 .. +20)", { "font-size": 12, fill: C.dim });
      var tg = S("line", { x1: 180, y1: 150, x2: 180, y2: 302, stroke: C.orange, "stroke-width": 2 }, g);
      TX(g, 226, 152, "twohot target", { "font-size": 12, fill: C.orange });
      TX(g, 380, 128, "actor: REINFORCE + baseline", { "font-size": 14, fill: C.ink });
      var adv = [];
      for (i = 0; i < 5; i++) {
        adv.push(S("rect", { x: 392 + i * 68, y: 260, width: 44, height: 0, rx: 3, fill: i === 4 ? C.teal : C.red, opacity: 0.65 }, g));
        TX(g, 414 + i * 68, 284, ["+", "+", "-", "+", "++"][i], { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
      }
      S("line", { x1: 380, y1: 262, x2: 740, y2: 262, stroke: C.dim, "stroke-width": 1.2 }, g);
      TX(g, 380, 322, "weight = (R - v) / max(1, S);  entropy eta = 3e-4", { "font-size": 12, fill: C.sub });
      TX(g, 60, 396, "Distributional targets keep the critic stable whether returns are", { "font-size": 13, fill: C.dim });
      TX(g, 60, 416, "order 1 or order 1000; S makes the actor's step size scale-free.", { "font-size": 13, fill: C.dim });
      return { update: function (t) {
        for (var k = 0; k < 9; k++) {
          var hgt = B[k] * ease(clamp(t * 1.8 - k * 0.06, 0, 1));
          bins[k].setAttribute("height", hgt); bins[k].setAttribute("y", 300 - hgt);
        }
        tg.setAttribute("x1", 96 + clamp(t * 1.5, 0, 1) * 120);
        tg.setAttribute("x2", 96 + clamp(t * 1.5, 0, 1) * 120);
        for (var m = 0; m < 5; m++) {
          var a = Math.abs(20 + m * 12) * ease(clamp(t * 2 - m * 0.2, 0, 1));
          adv[m].setAttribute("height", a);
          adv[m].setAttribute("y", 262 - a);
        }
      } };
    });

  /* ---------- scene 5: robustness + scaling ---------- */
  step("One fixed config - but compute still buys performance",
    "Ablation order (Fig. 6a): KL + free bits, then return norm, then symexp twohot; size scales",
    function (g) {
      var i, j;
      TX(g, 60, 126, "ablation: what breaks the fixed config (Fig. 6a, order)", { "font-size": 14, fill: C.ink });
      var rows = [["No KL balance + free bits", 250, C.red], ["No return normalization", 200, C.orange], ["No symexp twohot", 150, C.blue]];
      var bars = [];
      for (i = 0; i < 3; i++) {
        bars.push(S("rect", { x: 60, y: 148 + i * 44, width: 0, height: 30, rx: 4, fill: rows[i][2], opacity: 0.5 }, g));
        TX(g, 330, 168 + i * 44, rows[i][0], { "font-size": 13, fill: C.sub });
      }
      TX(g, 470, 126, "model size scaling (Fig. 6c, schematic)", { "font-size": 14, fill: C.ink });
      var curves = [];
      for (i = 0; i < 5; i++) {
        var pts = "";
        for (j = 0; j <= 10; j++) {
          var x = 470 + j * 28, y = 300 - (14 + i * 12) * (1 - Math.exp(-j / 3.2)) * 0.9;
          pts += (j === 0 ? "" : " ") + x + "," + y;
        }
        curves.push(S("polyline", { points: pts, fill: "none", stroke: i === 4 ? C.teal : C.blue,
          "stroke-width": i === 4 ? 2.4 : 1.4, opacity: 0.4 + i * 0.15 }, g));
      }
      S("line", { x1: 466, y1: 302, x2: 760, y2: 302, stroke: C.dim, "stroke-width": 1 }, g);
      TX(g, 742, 260, "400M", { "font-size": 11, fill: C.teal });
      TX(g, 742, 292, "12M", { "font-size": 11, fill: C.dim });
      TX(g, 690, 320, "env steps", { "font-size": 11, fill: C.dim });
      TX(g, 60, 396, "Bar lengths show ablation ordering only, not measured drops; curves show", { "font-size": 13, fill: C.dim });
      TX(g, 60, 416, "the monotonic size trend from 12M to 400M params, shapes schematic.", { "font-size": 13, fill: C.dim });
      return { update: function (t) {
        for (var k = 0; k < 3; k++) {
          bars[k].setAttribute("width", rows[k][1] * ease(clamp(t * 2 - k * 0.35, 0, 1)));
        }
        for (var m = 0; m < 5; m++) {
          curves[m].setAttribute("opacity", clamp(t * 2.2 - m * 0.18, 0.05, 0.4 + m * 0.15));
        }
      } };
    });

  /* ---------- scene 6: Minecraft headline ---------- */
  step("Headline: diamonds in Minecraft from scratch",
    "Diamond return at 100M steps, one fixed config (Table 5); every Dreamer seed finds diamonds",
    function (g) {
      var i, base = 408, sc = 16, hs = [9.1, 7.1, 6.3, 5.1];
      var names = ["Dreamer", "IMPALA", "Rainbow", "PPO"];
      var cols = [C.teal, C.blue, C.dim, C.red];
      var bars = [], labs = [];
      for (i = 0; i < 4; i++) {
        bars.push(S("rect", { x: 90 + i * 150, y: base, width: 92, height: 0, rx: 4, fill: cols[i], opacity: 0.75 }, g));
        labs.push(TX(g, 136 + i * 150, base - 8, hs[i].toFixed(1), { "font-size": 16, fill: C.ink, "text-anchor": "middle", "font-weight": 700 }));
        TX(g, 136 + i * 150, base + 24, names[i], { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
      }
      S("line", { x1: 60, y1: base, x2: 720, y2: base, stroke: C.dim, "stroke-width": 1.2 }, g);
      TX(g, 60, 140, "First agent to obtain diamonds in Minecraft, no human data, no curricula", { "font-size": 15, fill: C.ink });
      TX(g, 60, 172, "VPT milestone: 720 GPUs for 9 days of data. Dreamer: 1 GPU, 9 days training.", { "font-size": 14, fill: C.orange });
      var dmd = S("path", { d: "M 640 130 l 22 0 l 11 16 l -22 24 l -22 -24 Z", fill: "none", stroke: C.teal, "stroke-width": 2 }, g);
      TX(g, 60, 202, "Long horizon: episodes up to 36000 steps (~30 min,", { "font-size": 13, fill: C.dim });
      TX(g, 60, 222, "~12 item milestones) under sparse rewards.", { "font-size": 13, fill: C.dim });
      return { update: function (t) {
        for (var k = 0; k < 4; k++) {
          var h = hs[k] * sc * ease(clamp(t * 1.7 - k * 0.22, 0, 1));
          bars[k].setAttribute("height", h);
          bars[k].setAttribute("y", base - h);
          labs[k].setAttribute("y", base - h - 8);
        }
        dmd.setAttribute("opacity", clamp(t * 2 - 0.6, 0, 1));
      } };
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
TX(svg, 40, 54, "Mastering Diverse Domains through World Models", { "font-size": 16, fill: C.ink });
    TX(svg, 40, 84, "Hafner et al. - arXiv 2023 - one fixed world-model config for 150+ RL tasks", { "font-size": 15, fill: C.sub });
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
