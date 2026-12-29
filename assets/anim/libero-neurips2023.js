/* LIBERO: Benchmarking Knowledge Transfer in Lifelong Robot Learning — animated explainer.
 * Bo Liu, Yifeng Zhu, ... Peter Stone — NeurIPS 2023 Datasets and Benchmarks.
 * PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Same engine/style as assets/anim/glow-neurips2018.js.
 * Usage: <script src="assets/anim/libero-neurips2023.js"></script>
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
  function ph(t, a, b) { return ease(clamp((t - a) / (b - a), 0, 1)); }
  function path(pts) {
    var d = "M", i;
    for (i = 0; i < pts.length; i++) d += pts[i][0].toFixed(1) + " " + pts[i][1].toFixed(1) + (i < pts.length - 1 ? " L " : "");
    return d;
  }

  /* ---------- palette (same as the paper animations) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", grey: "#3d4956", purple: "#c084fc"
  };

  /* arrow with a proper head */
  function ARR(parent, x1, y1, x2, y2, color, w) {
    var g = S("g", {}, parent);
    S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: color, "stroke-width": w || 3, "stroke-linecap": "round" }, g);
    var ang = Math.atan2(y2 - y1, x2 - x1), L = 11, sp = 0.42;
    var p = [[x2, y2]];
    p.push([x2 - L * Math.cos(ang - sp), y2 - L * Math.sin(ang - sp)]);
    p.push([x2 - L * Math.cos(ang + sp), y2 - L * Math.sin(ang + sp)]);
    var d = "M" + p[0][0].toFixed(1) + " " + p[0][1].toFixed(1) +
      " L" + p[1][0].toFixed(1) + " " + p[1][1].toFixed(1) +
      " L" + p[2][0].toFixed(1) + " " + p[2][1].toFixed(1) + " Z";
    S("path", { d: d, fill: color }, g);
    return g;
  }

  /* rounded card */
  function CARD(g, x, y, w, h, color) {
    return S("rect", { x: x, y: y, width: w, height: h, rx: 10, fill: "#131a22", stroke: color || C.line, "stroke-width": 1.5 }, g);
  }

  /* ============ scene builders ============ */
  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  /* ---- Scene 1: from verbs to 130 tasks ---- */
  step(
    "LIBERO builds tasks automatically: Ego4D verbs and objects fill templates, a PDDL planner turns them into feasible robot tasks.",
    "Step 1 of 5 — task generation",
    function (g) {
      var cols = [];
      function col(x, title, color, lines) {
        var grp = S("g", { opacity: 0 }, g);
        CARD(grp, x, 140, 240, 178, color);
        TX(grp, x + 16, 172, title, { "font-size": 18, "font-weight": 700, fill: color });
        for (var i = 0; i < lines.length; i++) TX(grp, x + 16, 202 + i * 26, lines[i], { "font-size": 14 });
        cols.push(grp);
        return grp;
      }
      col(50, "Ego4D corpus", C.blue, ["everyday verbs: put, open,", "turn off, close, wipe ...", "everyday objects: bowl, kettle,", "basket, mug, wine bottle ..."]);
      col(360, "Language templates", C.purple, ["\"put the {obj} in the", "{basket}\"", "\"turn off the {device}\"", "template slots filled by", "Ego4D verb / object pairs"]);
      col(670, "PDDL + goals", C.teal, ["initial states mu_0 per scene", "goal predicates:", "On, In, Open, TurnOff", "planner checks every task", "is solvable before keeping it"]);
      var a1 = ARR(g, 296, 225, 352, 225, C.dim, 3);
      var a2 = ARR(g, 606, 225, 662, 225, C.dim, 3);
      var out = S("g", { opacity: 0 }, g);
      ARR(out, 480, 324, 480, 356, C.teal, 3);
      CARD(out, 180, 362, 600, 64, C.teal);
      TX(out, 480, 390, "130 tasks: 3 suites of 10 + LIBERO-100 (90 short, 10 long-horizon)", { "font-size": 16, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
      TX(out, 480, 414, "then 50 teleoperated demos per task are collected with a SpaceMouse", { "font-size": 15, "text-anchor": "middle" });
      return {
        update: function (t) {
          cols[0].setAttribute("opacity", ph(t, 0, 0.2));
          a1.setAttribute("opacity", ph(t, 0.18, 0.3));
          cols[1].setAttribute("opacity", ph(t, 0.22, 0.42));
          a2.setAttribute("opacity", ph(t, 0.4, 0.52));
          cols[2].setAttribute("opacity", ph(t, 0.44, 0.64));
          out.setAttribute("opacity", ph(t, 0.66, 0.9));
        }
      };
    }
  );

  /* ---- Scene 2: four suites ---- */
  step(
    "Each suite isolates one kind of knowledge: spatial relations, object instances, goal predicates, or long sequential training.",
    "Step 2 of 5 — the four suites",
    function (g) {
      var cards = [];
      function suite(x, y, name, color, l1, l2) {
        var grp = S("g", { opacity: 0 }, g);
        CARD(grp, x, y, 410, 118, color);
        TX(grp, x + 18, y + 32, name, { "font-size": 19, "font-weight": 800, fill: color });
        TX(grp, x + 18, y + 62, l1, { "font-size": 15 });
        TX(grp, x + 18, y + 88, l2, { "font-size": 15 });
        cards.push(grp);
      }
      suite(50, 128, "LIBERO-SPATIAL", C.blue, "same scenes and objects, different placements", "isolates understanding of spatial relations");
      suite(500, 128, "LIBERO-OBJECT", C.purple, "same task types, unseen object instances", "isolates visual recognition of new objects");
      suite(50, 268, "LIBERO-GOAL", C.orange, "same initial states, different goal predicates", "isolates knowledge of what to accomplish");
      suite(500, 268, "LIBERO-100", C.teal, "90 short tasks + 10 long-horizon tasks", "sequential training stress test (100 tasks in a row)");
      var note = S("g", { opacity: 0 }, g);
      TX(note, 480, 440, "Evaluation everywhere: 20 rollouts per task, max 600 steps, checkpoints every 5 epochs.", { "font-size": 16, fill: C.sub, "text-anchor": "middle" });
      TX(note, 480, 468, "Success = the goal predicate holds at the end of the rollout.", { "font-size": 15, fill: C.dim, "text-anchor": "middle" });
      return {
        update: function (t) {
          for (var i = 0; i < 4; i++) cards[i].setAttribute("opacity", ph(t, i * 0.16, i * 0.16 + 0.22));
          note.setAttribute("opacity", ph(t, 0.7, 0.92));
        }
      };
    }
  );

  /* ---- Scene 3: sequential BC and forgetting ---- */
  step(
    "Train one policy on tasks one at a time: as T5 arrives, the skills of T1 collapse. Every parameter is shared across all tasks.",
    "Step 3 of 5 — lifelong behavior cloning",
    function (g) {
      var i, boxes = [], bars = [], lbls = [];
      for (i = 0; i < 5; i++) {
        var x = 80 + i * 164;
        var grp = S("g", {}, g);
        var box = S("rect", { x: x, y: 130, width: 130, height: 50, rx: 9, fill: "#131a22", stroke: C.line, "stroke-width": 1.5 }, grp);
        TX(grp, x + 65, 162, "Task T" + (i + 1), { "font-size": 17, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
        boxes.push(box);
        var bar = S("rect", { x: x + 35, y: 380, width: 60, height: 0, rx: 4, fill: C.teal }, grp);
        bars.push(bar);
        lbls.push(TX(grp, x + 65, 404, "", { "font-size": 14, fill: C.dim, "text-anchor": "middle" }));
      }
      S("line", { x1: 70, y1: 382, x2: 890, y2: 382, stroke: C.line, "stroke-width": 1.5 }, g);
      var head = S("g", { opacity: 0 }, g);
      ARR(head, 0, 118, 0, 128, C.orange, 3);
      TX(head, 0, 106, "training now", { "font-size": 14, fill: C.orange, "text-anchor": "middle" });
      var note = S("g", { opacity: 0 }, g);
      TX(note, 480, 448, "Policy: CNN -> RNN (FiLM) -> GMM action head. Regularized variants (ER replay, EWC, PACKNET, SEQL) fight the drop.", { "font-size": 15, fill: C.sub, "text-anchor": "middle" });
      return {
        update: function (t) {
          var m = clamp(t / 0.82, 0, 1) * 5; /* tasks trained so far */
          var cur = clamp(Math.floor(m), 0, 4);
          head.setAttribute("opacity", t > 0.02 && t < 0.86 ? 1 : 0);
          head.setAttribute("transform", "translate(" + (80 + cur * 164 + 65) + ",0)");
          for (i = 0; i < 5; i++) {
            var f = clamp(m - i, 0, 1);
            var s = clamp(0.12 + 0.78 * f - 0.155 * clamp(m - i - 1, 0, 4), 0.1, 0.92);
            var h = 175 * s * f;
            bars[i].setAttribute("height", h.toFixed(1));
            bars[i].setAttribute("y", (380 - h).toFixed(1));
            bars[i].setAttribute("fill", s > 0.6 ? C.teal : s > 0.35 ? C.orange : C.red);
            lbls[i].textContent = f > 0.05 ? Math.round(s * 100) + "% success" : "";
            boxes[i].setAttribute("stroke", i === cur && m > 0.5 ? C.orange : C.line);
          }
          note.setAttribute("opacity", ph(t, 0.84, 1));
        }
      };
    }
  );
  /* ---- Scene 4: success matrix + metrics ---- */
  step(
    "Every task is re-tested after every checkpoint: the success matrix c(i,j) feeds three numbers — FWT, forgetting (NBT), and AUC.",
    "Step 4 of 5 — metrics",
    function (g) {
      var R = 5, CC = 11, cw = 36, chh = 26, x0 = 250, y0 = 140, i, j;
      TX(g, x0 + (CC * cw) / 2, y0 - 14, "checkpoints e1 ... e11 (every 5 epochs)", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      for (i = 0; i < R; i++) TX(g, x0 - 16, y0 + i * chh + 18, "T" + (i + 1), { "font-size": 15, fill: C.sub, "text-anchor": "end" });
      var cells = [];
      for (i = 0; i < R; i++) {
        for (j = 0; j < CC; j++) {
          var learned = j >= i * 2;
          var v = learned ? clamp(0.9 - 0.11 * (j - i * 2), 0.15, 0.92) : 0.05;
          var fill = v > 0.65 ? C.teal : v > 0.4 ? "#1f8a6e" : v > 0.2 ? "#3d4956" : "#1a222c";
          var cell = S("rect", { x: x0 + j * cw, y: y0 + i * chh, width: cw - 3, height: chh - 3, rx: 4, fill: fill, opacity: 0 }, g);
          cells.push({ el: cell, i: i, j: j });
        }
      }
      var met = [];
      function metric(x, name, color, l1, l2) {
        var grp = S("g", { opacity: 0 }, g);
        CARD(grp, x, 320, 273, 130, color);
        TX(grp, x + 16, 350, name, { "font-size": 17, "font-weight": 800, fill: color });
        TX(grp, x + 16, 380, l1, { "font-size": 13 });
        TX(grp, x + 16, 404, l2, { "font-size": 13 });
        met.push(grp);
      }
      metric(50, "FWT_k  forward transfer", C.teal, "mean success on tasks j > k", "right after learning task k");
      metric(343, "NBT_k  forgetting", C.red, "c(k,k) minus later success on k", "positive = forgetting; lower is better");
      metric(636, "AUC_k  overall", C.blue, "area under task k's success curve", "over all checkpoints; higher is better");
      return {
        update: function (t) {
          for (var n = 0; n < cells.length; n++) {
            var c = cells[n];
            c.el.setAttribute("opacity", ph(t, 0.05 + c.j * 0.05 + c.i * 0.008, 0.2 + c.j * 0.05));
          }
          for (n = 0; n < 3; n++) met[n].setAttribute("opacity", ph(t, 0.62 + n * 0.1, 0.78 + n * 0.1));
        }
      };
    }
  );

  /* ---- Scene 5: findings ---- */
  step(
    "Headline results: simple task sequencing wins, the network backbone matters as much as the algorithm, and language embeddings barely matter.",
    "Step 5 of 5 — what LIBERO found",
    function (g) {
      var cards = [];
      function finding(y, name, color, body) {
        var grp = S("g", { opacity: 0 }, g);
        CARD(grp, 50, y, 860, 96, color);
        TX(grp, 70, y + 32, name, { "font-size": 18, "font-weight": 800, fill: color });
        TX(grp, 70, y + 62, body, { "font-size": 15 });
        TX(grp, 70, y + 84, "", { "font-size": 13 });
        cards.push(grp);
      }
      finding(128, "1. Sequencing beats regularization", C.teal, "SEQL: best forward transfer in every suite (0.54-0.78). EWC-style penalties: AUC collapses to 0.02-0.16.");
      finding(248, "2. Architecture matters as much as the algorithm", C.purple, "Backbone swap (RNN+FiLM vs Transformers) shifts results as much as the L2 penalty (Table 1).");
      finding(368, "3. Language embeddings are not the bottleneck", C.blue, "BERT, CLIP, GPT-2, and even plain task IDs perform comparably across the three suites (Table 3).");
      var foot = S("g", { opacity: 0 }, g);
      TX(foot, 480, 480, "Multi-task (all data at once) remains the upper bound - LIBERO measures the gap a lifelong policy must close.", { "font-size": 15, fill: C.dim, "text-anchor": "middle" });
      return {
        update: function (t) {
          for (var i = 0; i < 3; i++) cards[i].setAttribute("opacity", ph(t, i * 0.2, i * 0.2 + 0.25));
          foot.setAttribute("opacity", ph(t, 0.72, 0.95));
        }
      };
    }
  );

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
    TX(svg, 40, 54, "LIBERO: lifelong robot learning, benchmarked", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "130 tasks in 4 suites — train one policy task-by-task, then measure forward transfer, forgetting, and AUC.", { "font-size": 17, fill: C.sub });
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