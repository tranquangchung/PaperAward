/* Open X-Embodiment / RT-X (arXiv 2310.08864, ICRA 2024) — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/openx-embodiment-icra2024.js"></script>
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
  function box(parent, x, y, w, h, color, label, fs) {
    var r = S("rect", { x: x, y: y, width: w, height: h, rx: 8, fill: "#141b23", stroke: color, "stroke-width": 1.6 }, parent);
    if (label) TX(parent, x + w / 2, y + h / 2 + (fs || 15) * 0.35, label,
      { "font-size": fs || 15, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
    return r;
  }
  function arrow(parent, x1, y1, x2, y2, color) {
    S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: color || C.dim, "stroke-width": 1.8 }, parent);
    var ang = Math.atan2(y2 - y1, x2 - x1), a1 = ang + 2.6, a2 = ang - 2.6;
    S("line", { x1: x2, y1: y2, x2: x2 + 8 * Math.cos(a1), y2: y2 + 8 * Math.sin(a1), stroke: color || C.dim, "stroke-width": 1.8 }, parent);
    S("line", { x1: x2, y1: y2, x2: x2 + 8 * Math.cos(a2), y2: y2 + 8 * Math.sin(a2), stroke: color || C.dim, "stroke-width": 1.8 }, parent);
  }

  /* ---------- palette (our own, on a dark card) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", violet: "#c084fc"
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
      set: function (vals) { for (var i = 0; i < bigs.length; i++) bigs[i].textContent = vals[i]; },
      hide: function (v) { for (var i = 0; i < bigs.length; i++) bigs[i].setAttribute("opacity", v); }
    };
  }

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }
    /* ============ scene 1 — pool the siloed datasets ============ */
  step("Robot data was siloed: 21 institutions pool 60 datasets into one standardized RLDS corpus.",
    "From single arms to bimanual robots and quadrupeds — one data format for all",
    function (g) {
      TX(g, 60, 122, "The problem: every lab trained on its own robot", { "font-size": 19, fill: C.ink, "font-weight": 800 });
      var names = ["Bridge (WidowX)", "RT-1 (Google Robot)", "QT-Opt (Franka)", "RoboTurk", "Cable Routing", "Robot Play"];
      var cards = [];
      names.forEach(function (nm, i) {
        var col = i % 3, row = Math.floor(i / 3);
        var x = 60 + col * 250, y = 148 + row * 74;
        var cg = S("g", {}, g);
        cards.push(cg);
        S("rect", { x: x, y: y, width: 232, height: 58, rx: 8, fill: "#141b23", stroke: C.line, "stroke-width": 1.4 }, cg);
        TX(cg, x + 12, y + 24, nm, { "font-size": 14, fill: C.teal, "font-weight": 700 });
        TX(cg, x + 12, y + 44, "own robot · own format", { "font-size": 12, fill: C.dim });
      });
      var arrowG = S("g", {}, g);
      S("line", { x1: 440, y1: 292, x2: 440, y2: 312, stroke: C.orange, "stroke-width": 3 }, arrowG);
      S("polygon", { points: "430,316 450,316 440,332", fill: C.orange }, arrowG);
      var oxe = S("g", {}, g);
      S("rect", { x: 170, y: 332, width: 540, height: 52, rx: 10, fill: "#101d1a", stroke: C.teal, "stroke-width": 2 }, oxe);
      TX(oxe, 440, 354, "Open X-Embodiment — RLDS format", { "font-size": 17, fill: C.teal, "font-weight": 800, "text-anchor": "middle" });
      TX(oxe, 440, 374, "60 datasets · 34 labs · 21 institutions pooled", { "font-size": 12.5, fill: C.sub, "text-anchor": "middle" });
      var ctr = makeCounters(g, [
        { x: 240, c: C.teal, label: "datasets" },
        { x: 480, c: C.blue, label: "embodiments" },
        { x: 720, c: C.orange, label: "institutions" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          cards.forEach(function (n, i) { n.setAttribute("opacity", clamp(e * 8 - i * 0.7, 0, 1)); });
          arrowG.setAttribute("opacity", clamp(e * 3 - 1, 0, 1));
          oxe.setAttribute("opacity", clamp(e * 3 - 1.4, 0, 1));
          ctr.set(["60", "22", "21"]);
        }
      };
    });

  /* ============ scene 2 — what is inside the corpus ============ */
  step("The pooled corpus holds 1M+ real trajectories spanning 22 embodiments and 527 skills.",
    "Franka dominates scene diversity; xArm and Google Robot contribute the most trajectories",
    function (g) {
      TX(g, 60, 122, "Open X-Embodiment at a glance", { "font-size": 19, fill: C.ink, "font-weight": 800 });
      var ctr = makeCounters(g, [
        { x: 200, c: C.teal, label: "trajectories (1M+)" },
        { x: 480, c: C.blue, label: "skills" },
        { x: 740, c: C.orange, label: "tasks" }
      ]);
      var facts = [];
      var lines = [
        "22 embodiments: single arms, bimanual robots, quadrupeds",
        "60 datasets from 34 robotic research labs, 21 institutions",
        "Visually distinct scenes: Franka dominates (many Franka datasets)",
        "Most trajectories: xArm and Google Robot (a few large datasets)",
        "Objects and behaviors extracted with PaLM over language tags",
        "Released with pre-trained RT-X checkpoints for finetuning"
      ];
      lines.forEach(function (ln, i) {
        var fg = S("g", {}, g);
        facts.push(fg);
        S("circle", { cx: 74, cy: 205 + i * 30, r: 4, fill: C.teal }, fg);
        TX(fg, 92, 210 + i * 30, ln, { "font-size": 15, fill: C.sub });
      });
      return {
        update: function (t) {
          var e = ease(t);
          facts.forEach(function (n, i) { n.setAttribute("opacity", clamp(e * 7 - i * 0.8, 0, 1)); });
          ctr.set(["1M+", "527", "160266"]);
        }
      };
    });

  /* ============ scene 3 — actions become tokens ============ */
  step("Both policies output discretized actions: 8 dimensions, 256 uniform bins each.",
    "Dimension 1 terminates the episode; 7 dimensions move the end-effector",
    function (g) {
      TX(g, 60, 122, "Control as a language: tokenize the action", { "font-size": 19, fill: C.ink, "font-weight": 800 });
      TX(g, 60, 168, "continuous end-effector action", { "font-size": 15, fill: C.dim });
      var a = S("line", { x1: 60, y1: 190, x2: 760, y2: 190, stroke: C.blue, "stroke-width": 3 }, g);
      TX(g, 60, 226, "cut into 8 dimensions × 256 bins:", { "font-size": 15, fill: C.sub });
      var dims = [];
      for (var i = 0; i < 8; i++) {
        var x = 60 + i * 88;
        var dg = S("g", {}, g);
        dims.push(dg);
        S("rect", { x: x, y: 244, width: 74, height: 46, rx: 7, fill: i === 0 ? "#1d1420" : "#141b23", stroke: i === 0 ? C.violet : C.line, "stroke-width": 1.4 }, dg);
        TX(dg, x + 37, 264, i === 0 ? "b1" : "b" + (i + 1), { "font-size": 14, fill: i === 0 ? C.violet : C.teal, "text-anchor": "middle", "font-weight": 700 });
        TX(dg, x + 37, 282, "1–256", { "font-size": 11, fill: C.dim, "text-anchor": "middle" });
      }
      TX(g, 60, 318, "b1 = terminate episode", { "font-size": 13.5, fill: C.violet });
      TX(g, 240, 318, "b2–b8 = end-effector movement (7 dims)", { "font-size": 13.5, fill: C.teal });
      var tok = S("g", {}, g);
      S("rect", { x: 60, y: 348, width: 700, height: 54, rx: 9, fill: "#101d1a", stroke: C.teal, "stroke-width": 1.6 }, tok);
      TX(tok, 84, 382, "RT-2-X speaks actions as text:  \"1 128 …\"  — same vocabulary as words", { "font-size": 16, fill: C.teal, "font-weight": 700 });
      TX(g, 60, 442, "One pretrained VLM that predicts words can also predict gripper movements.", { "font-size": 15, fill: C.sub });
      return {
        update: function (t) {
          var e = ease(t);
          a.setAttribute("opacity", clamp(e * 6, 0, 1));
          dims.forEach(function (n, i) { n.setAttribute("opacity", clamp(e * 9 - i * 0.9, 0, 1)); });
          tok.setAttribute("opacity", clamp(e * 3 - 1.6, 0, 1));
        }
      };
    });

  /* ============ scene 4 — two policies, one mixture ============ */
  step("RT-1-X (35M) and RT-2-X (55B) are both co-trained on a 9-robot data mixture.",
    "RT-1-X: robotics mixture only · RT-2-X: co-fine-tuned ~1:1 with web vision-language data",
    function (g) {
      TX(g, 60, 122, "Two policies trained on the same robotics mixture", { "font-size": 19, fill: C.ink, "font-weight": 800 });
      var left = S("g", {}, g), right = S("g", {}, g);
      S("rect", { x: 60, y: 146, width: 375, height: 250, rx: 10, fill: "#141b23", stroke: C.line, "stroke-width": 1.4 }, left);
      S("rect", { x: 455, y: 146, width: 375, height: 250, rx: 10, fill: "#141b23", stroke: C.blue, "stroke-width": 1.6 }, right);
      TX(left, 80, 178, "RT-1-X — 35M params", { "font-size": 16, fill: C.teal, "font-weight": 800 });
      TX(left, 80, 208, "15-image history → EfficientNet", { "font-size": 13.5, fill: C.sub });
      TX(left, 80, 232, "instruction → USE embedding", { "font-size": 13.5, fill: C.sub });
      TX(left, 80, 256, "interwoven with FiLM → 81 tokens", { "font-size": 13.5, fill: C.sub });
      TX(left, 80, 280, "decoder-only Transformer → actions", { "font-size": 13.5, fill: C.sub });
      TX(left, 80, 316, "trained on robotics mixture only", { "font-size": 13.5, fill: C.orange, "font-weight": 700 });
      TX(right, 475, 178, "RT-2-X — 55B params", { "font-size": 16, fill: C.blue, "font-weight": 800 });
      TX(right, 475, 208, "web-pretrained vision-language model", { "font-size": 13.5, fill: C.sub });
      TX(right, 475, 232, "actions cast to text tokens", { "font-size": 13.5, fill: C.sub });
      TX(right, 475, 256, "co-fine-tuned ~1:1 web : robotics", { "font-size": 13.5, fill: C.sub });
      TX(right, 475, 280, "runs on a cloud service (3–10 Hz)", { "font-size": 13.5, fill: C.sub });
      TX(right, 475, 316, "keeps web knowledge while adding skills", { "font-size": 13.5, fill: C.orange, "font-weight": 700 });
      var mix = S("g", {}, g);
      S("rect", { x: 60, y: 416, width: 770, height: 46, rx: 9, fill: "#101d1a", stroke: C.teal, "stroke-width": 1.4 }, mix);
      TX(mix, 445, 445, "mixture = 9 manipulators: RT-1 · QT-Opt · Bridge · Robot Play · Cable Routing · … (of 22 in OXE)", { "font-size": 14, fill: C.teal, "text-anchor": "middle", "font-weight": 700 });
      return {
        update: function (t) {
          var e = ease(t);
          left.setAttribute("opacity", clamp(e * 4 - 0.4, 0, 1));
          right.setAttribute("opacity", clamp(e * 4 - 1.2, 0, 1));
          mix.setAttribute("opacity", clamp(e * 4 - 2.2, 0, 1));
        }
      };
    });

  /* ============ scene 5 — small-scale domains: +50% ============ */
  step("Where data is scarce, co-training pays off: RT-1-X wins 4 of 5 small-scale domains.",
    "Same architecture as RT-1 — the gain comes from the multi-robot mixture alone",
    function (g) {
      TX(g, 60, 122, "Figure 4: data-poor domains benefit most", { "font-size": 19, fill: C.ink, "font-weight": 800 });
      var chips = ["Kitchen Manipulation", "Cable Routing", "NYU Door Opening", "AUTOLab UR5", "Robot Play"];
      var cg = [];
      chips.forEach(function (nm, i) {
        var col = i % 3, row = Math.floor(i / 3);
        var x = 60 + col * 255, y = 150 + row * 56;
        var q = S("g", {}, g);
        cg.push(q);
        S("rect", { x: x, y: y, width: 240, height: 42, rx: 21, fill: "#141b23", stroke: C.line, "stroke-width": 1.3 }, q);
        TX(q, x + 120, y + 27, nm, { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
      });
      var big = S("g", {}, g);
      S("rect", { x: 60, y: 290, width: 770, height: 92, rx: 12, fill: "#101d1a", stroke: C.teal, "stroke-width": 2 }, big);
      TX(big, 445, 332, "+50% mean success rate", { "font-size": 30, fill: C.teal, "font-weight": 800, "text-anchor": "middle" });
      TX(big, 445, 362, "RT-1-X vs the dataset creators' Original Method (and single-dataset RT-1)", { "font-size": 14.5, fill: C.sub, "text-anchor": "middle" });
      TX(g, 60, 420, "RT-1-X outperforms the Original Method on 4 of the 5 datasets, each with its own lab and robot.", { "font-size": 15, fill: C.sub });
      TX(g, 60, 448, "Baselines: Original Method = dataset creators' policy · RT-1 = same net trained on one dataset.", { "font-size": 13.5, fill: C.dim });
      return {
        update: function (t) {
          var e = ease(t);
          cg.forEach(function (n, i) { n.setAttribute("opacity", clamp(e * 7 - i * 0.9, 0, 1)); });
          big.setAttribute("opacity", clamp(e * 3 - 1.6, 0, 1));
        }
      };
    });

  /* ============ scene 6 — emergent skills: ~3x transfer ============ */
  step("Bridge (WidowX) data gives the Google Robot skills it never saw: 27.3% → 75.8% emergent success.",
    "Remove Bridge data → 42.8% · no web pre-training → 0% · no image history → 14.5%",
    function (g) {
      TX(g, 60, 122, "Table II: transfer shows up as emergent skills", { "font-size": 19, fill: C.ink, "font-weight": 800 });
      var py = 160, ph = 240;
      S("line", { x1: 100, y1: py + ph, x2: 640, y2: py + ph, stroke: C.line, "stroke-width": 1.6 }, g);
      var bars = [
        { v: 27.3, c: C.dim, lb: "RT-2\n(Google data)" },
        { v: 75.8, c: C.teal, lb: "RT-2-X\n(+ mixture)" },
        { v: 42.8, c: C.orange, lb: "RT-2-X\nno Bridge" }
      ];
      var bg = [];
      bars.forEach(function (b, i) {
        var x = 140 + i * 180, h = ph * b.v / 100;
        var q = S("g", {}, g);
        bg.push({ q: q, h: h, x: x, b: b });
        S("rect", { x: x, y: py + ph - h, width: 96, height: h, rx: 5, fill: b.c, "fill-opacity": 0.85 }, q);
        TX(q, x + 48, py + ph - h - 12, b.v + "%", { "font-size": 17, fill: b.c, "text-anchor": "middle", "font-weight": 800 });
        var parts = b.lb.split("\n");
        TX(g, x + 48, py + ph + 24, parts[0], { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
        TX(g, x + 48, py + ph + 42, parts[1], { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
      });
      var note = S("g", {}, g);
      TX(note, 278, 262, "≈ 3×", { "font-size": 22, fill: C.orange, "font-weight": 800, "text-anchor": "middle" });
      TX(note, 660, 176, "5B ablations:", { "font-size": 14, fill: C.sub, "font-weight": 700 });
      TX(note, 660, 200, "history 2: 44.4%", { "font-size": 13.5, fill: C.sub });
      TX(note, 660, 222, "no history: 14.5%", { "font-size": 13.5, fill: C.dim });
      TX(note, 660, 244, "from scratch: 0%", { "font-size": 13.5, fill: C.red });
      TX(note, 660, 266, "web-pretrained: 48.7%", { "font-size": 13.5, fill: C.sub });
      TX(g, 60, 460, "Emergent skills = Bridge tasks performed on the Google Robot; generalization col: 62% vs 61% (unseen objects/backgrounds).", { "font-size": 13.5, fill: C.dim });
      return {
        update: function (t) {
          var e = ease(t);
          bg.forEach(function (o, i) {
            var k = clamp(e * 2.4 - i * 0.35, 0, 1);
            o.q.setAttribute("transform", "translate(0," + (o.h * (1 - k)) + ")");
            o.q.setAttribute("opacity", k);
          });
          note.setAttribute("opacity", clamp(e * 3 - 1.8, 0, 1));
        }
      };
    });

  /* ============ scene 7 — headline results ============ */
  step("Headline: pooled robot data transfers — but data-rich domains need a 55B model.",
    "3600 evaluation trials across 6 robots · ICRA 2024 · arXiv 2310.08864",
    function (g) {
      TX(g, 60, 122, "What the X-embodiment bet bought", { "font-size": 19, fill: C.ink, "font-weight": 800 });
      var rows = [];
      var data = [
        { k: "+50% mean success", v: "RT-1-X vs Original Method on data-poor domains (Fig. 4)", c: C.teal },
        { k: "≈ 3× emergent skills", v: "75.8% vs 27.3% for the Google Robot (Table II)", c: C.teal },
        { k: "50 / 30 / 91%", v: "RT-2-X beats baselines on Bridge & RT-1 data (Table I)", c: C.blue },
        { k: "27 / 27 / 73%", v: "RT-1-X underfits — 35M is too small for data-rich domains", c: C.red },
        { k: "0% from scratch", v: "web pre-training is critical at 5B (Table II row 6)", c: C.orange }
      ];
      data.forEach(function (r, i) {
        var y = 152 + i * 62;
        var q = S("g", {}, g);
        rows.push(q);
        S("rect", { x: 60, y: y, width: 770, height: 52, rx: 8, fill: "#141b23", stroke: C.line, "stroke-width": 1.2 }, q);
        TX(q, 80, y + 33, r.k, { "font-size": 17, fill: r.c, "font-weight": 800 });
        TX(q, 320, y + 33, r.v, { "font-size": 14, fill: C.sub });
      });
      return {
        update: function (t) {
          var e = ease(t);
          rows.forEach(function (n, i) { n.setAttribute("opacity", clamp(e * 6 - i * 0.9, 0, 1)); });
        }
      };
    });/* ============ mount ============ */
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
    TX(svg, 40, 54, "Open X-Embodiment: 22 robots, one corpus", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "21 institutions pool 60 datasets; co-trained policies transfer skills across robot bodies.",
      { "font-size": 17, fill: C.sub });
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