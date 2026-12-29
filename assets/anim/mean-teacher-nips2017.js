/* DeViSE: A Deep Visual-Semantic Embedding Model (NeurIPS 2013) — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/mean-teacher-nips2017.js"></script>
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

  /* ---------- palette ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0"
  };

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  /* ---------- local helpers ---------- */
  function box(g, x, y, w, h, label, col, fs) {
    var r = S("rect", { x: x, y: y, width: w, height: h, rx: 8, fill: "#131a22", stroke: col, "stroke-width": 1.5, opacity: 0 }, g);
    var lines = String(label).split("\n");
    var lh = (fs || 12.5) + 4;
    var y0 = y + h / 2 + 5 - (lines.length - 1) * lh / 2;
    var ts = [];
    for (var i = 0; i < lines.length; i++) {
      ts.push(TX(g, x + w / 2, y0 + i * lh, lines[i], { "font-size": fs || 12.5, "font-weight": 700, fill: col === C.dim ? C.sub : col, "text-anchor": "middle", opacity: 0 }));
    }
    return [r, ts];
  }
  function arrow(g, x1, y1, x2, y2, col) {
    var c = col || C.dim;
    var p = S("path", { d: "M" + x1 + " " + y1 + " L" + x2 + " " + y2, stroke: c, "stroke-width": 1.5, fill: "none", opacity: 0 }, g);
    var a = Math.atan2(y2 - y1, x2 - x1);
    var q = S("path", { d: "M" + (x2 - 8 * Math.cos(a - 0.45)) + " " + (y2 - 8 * Math.sin(a - 0.45)) + " L" + x2 + " " + y2 + " L" + (x2 - 8 * Math.cos(a + 0.45)) + " " + (y2 - 8 * Math.sin(a + 0.45)), stroke: c, "stroke-width": 1.5, fill: "none", opacity: 0 }, g);
    return [p, q];
  }
  function show(nodes, v) {
    if (!Array.isArray(nodes)) nodes = [nodes];
    for (var i = 0; i < nodes.length; i++) {
      var n = nodes[i];
      if (Array.isArray(n)) show(n, v); else n.setAttribute("opacity", v);
    }
  }
  /* one bar in a bar chart; grows from baseline */
  function bar(g, x, baseY, w, col, val, maxV, maxH, txt) {
    var r = S("rect", { x: x, y: baseY, width: w, height: 0, fill: col, rx: 2, opacity: 0 }, g);
    var vt = TX(g, x + w / 2, baseY - 6, txt != null ? txt : String(val), { "font-size": 12, "font-weight": 700, fill: col, "text-anchor": "middle", opacity: 0 });
    var h = val / maxV * maxH;
    function set(e) {
      var hh = h * ease(e);
      r.setAttribute("height", hh);
      r.setAttribute("y", baseY - hh);
      vt.setAttribute("y", baseY - hh - 6);
    }
    return { rect: r, val: vt, set: set };
  }

    /* ============ scene 1 — teacher starts as a copy of the student ============ */
  step("Step 1 — two copies of one network. Student weights θ do the learning; teacher weights θ′ are initialized as an exact copy and will only ever become an exponential moving average of the student. Nothing extra is stored — the teacher is just a lagging copy.",
    "Mean Teacher: one network trains, its EMA copy supplies targets",
    function (g) {
      var inB = box(g, 90, 235, 130, 70, "input x\n(labeled + unlabeled)", C.dim, 12);
      var stB = box(g, 340, 160, 230, 84, "STUDENT\nf(x, θ, η)", C.blue, 14);
      var teB = box(g, 340, 340, 230, 84, "TEACHER\nf(x, θ′, η′)", C.orange, 14);
      var a1 = arrow(g, 220, 262, 336, 210, C.dim);
      var a2 = arrow(g, 220, 282, 336, 374, C.dim);
      var a3 = arrow(g, 455, 248, 455, 334, C.teal);
      var cpTx = TX(g, 475, 296, "θ′ starts as a copy of θ", { fill: C.teal, "font-size": 13, opacity: 0 });
      var note = TX(g, 640, 190, "Student θ: updated by SGD", { fill: C.sub, "font-size": 13, opacity: 0 });
      var note2 = [TX(g, 640, 368, "Teacher θ′: only ever an EMA", { fill: C.sub, "font-size": 13, opacity: 0 }), TX(g, 640, 388, "of the student's weights", { fill: C.sub, "font-size": 13, opacity: 0 })];
      var sub = [TX(g, 640, 428, "No extra data storage —", { fill: C.dim, "font-size": 12.5, opacity: 0 }), TX(g, 640, 448, "just a second weight vector", { fill: C.dim, "font-size": 12.5, opacity: 0 })];
      var all = [inB, stB, teB, a1, a2, a3, cpTx, note, note2, sub];
      return { update: function (e) {
        show([inB], ease(e * 6));
        show([stB, a1], ease(e * 6 - 1));
        show([teB, a2], ease(e * 6 - 2));
        show([a3, cpTx], ease(e * 6 - 3));
        show([note], ease(e * 6 - 4));
        show([note2, sub], ease(e * 6 - 4.5));
      } };
    });

  /* ============ scene 2 — two noisy forwards ============ */
  step("Step 2 — noisy forwards. The same input passes through both branches with independent perturbations η and η′: random translations, horizontal flips, Gaussian input noise, and dropout applied inside the teacher's forward pass. The noise is what makes the consistency requirement meaningful.",
    "Two forwards, same input, different noise: f(x, θ, η) vs f(x, θ′, η′)",
    function (g) {
      var inB = box(g, 60, 240, 110, 66, "x", C.dim, 15);
      var stB = box(g, 280, 150, 190, 70, "student\nf(x, θ, η)", C.blue, 13);
      var teB = box(g, 280, 330, 190, 70, "teacher\nf(x, θ′, η′)", C.orange, 13);
      var psB = box(g, 590, 150, 170, 70, "p_student", C.blue, 13);
      var ptB = box(g, 590, 330, 170, 70, "p_teacher", C.orange, 13);
      var a0 = arrow(g, 170, 258, 276, 195, C.dim);
      var a0b = arrow(g, 170, 288, 276, 355, C.dim);
      var a1 = arrow(g, 470, 185, 586, 185, C.blue);
      var a2 = arrow(g, 470, 365, 586, 365, C.orange);
      var n1 = [TX(g, 55, 150, "η: shift, flip,", { fill: C.sub, "font-size": 12, opacity: 0 }), TX(g, 55, 168, "input noise, dropout", { fill: C.sub, "font-size": 12, opacity: 0 })];
      var n2 = [TX(g, 210, 442, "η′: independent draw", { fill: C.sub, "font-size": 12, opacity: 0 }), TX(g, 210, 460, "(+ dropout in teacher)", { fill: C.sub, "font-size": 12, opacity: 0 })];
      var all = [inB, stB, teB, psB, ptB, a0, a0b, a1, a2, n1, n2];
      return { update: function (e) {
        show([inB], ease(e * 7));
        show([stB, a0, n1], ease(e * 7 - 1));
        show([psB, a1], ease(e * 7 - 2));
        show([teB, a0b, n2], ease(e * 7 - 3));
        show([ptB, a2], ease(e * 7 - 4));
      } };
    });

  /* ============ scene 3 — classification cost on labels ============ */
  step("Step 3 — classification cost. Where labels exist, cross-entropy between the student's softmax output and the one-hot label pulls θ toward the truth. On unlabeled examples this term is simply zero.",
    "CE(y, p_student): labels anchor the student",
    function (g) {
      var yB = box(g, 90, 150, 180, 70, "label y\n(one-hot, if present)", C.teal, 13);
      var psB = box(g, 90, 330, 180, 70, "p_student", C.blue, 13);
      var ceB = box(g, 420, 235, 220, 90, "classification cost\nCE(y, p_student)", C.red, 13.5);
      var a1 = arrow(g, 270, 190, 416, 260, C.teal);
      var a2 = arrow(g, 270, 360, 416, 300, C.blue);
      var a3 = arrow(g, 640, 280, 736, 280, C.red);
      var upB = box(g, 740, 245, 150, 70, "SGD on θ", C.red, 13);
      var n1 = TX(g, 420, 175, "labeled examples only;", { fill: C.dim, "font-size": 12.5, opacity: 0 });
      var n2 = TX(g, 420, 195, "unlabeled: term = 0", { fill: C.dim, "font-size": 12.5, opacity: 0 });
      var all = [yB, psB, ceB, a1, a2, a3, upB, n1, n2];
      return { update: function (e) {
        show([psB], ease(e * 6));
        show([yB], ease(e * 6 - 1));
        show([ceB, a1, a2], ease(e * 6 - 2));
        show([n1, n2], ease(e * 6 - 3.5));
        show([a3, upB], ease(e * 6 - 4.5));
      } };
    });

  /* ============ scene 4 — consistency cost on every example ============ */
  step("Step 4 — consistency cost, the heart of the method. For labeled and unlabeled inputs alike, the squared distance between teacher and student softmax outputs is penalized, scaled by a weight ramped from 0 over the first 80 epochs. Unlabeled data now shapes the function everywhere, not just at labeled points.",
    "J(θ) = E‖f(x, θ′, η′) − f(x, θ, η)‖²  — applied to ALL examples",
    function (g) {
      var psB = box(g, 90, 160, 180, 70, "p_student", C.blue, 13);
      var ptB = box(g, 90, 340, 180, 70, "p_teacher", C.orange, 13);
      var mseB = box(g, 420, 245, 230, 96, "consistency cost\nJ(θ) = E‖pₜ − pₛ‖²", C.red, 13.5);
      var a1 = arrow(g, 270, 200, 416, 270, C.blue);
      var a2 = arrow(g, 270, 370, 416, 316, C.orange);
      var a3 = arrow(g, 650, 293, 726, 293, C.red);
      var upB = box(g, 730, 258, 150, 70, "SGD on θ", C.red, 13);
      var eq = TX(g, 420, 160, "MSE beats KL divergence in ablations", { fill: C.dim, "font-size": 12.5, opacity: 0 });
      var ramp = [TX(g, 420, 398, "weight λₜ: 0 → final over the first", { fill: C.dim, "font-size": 12.5, opacity: 0 }), TX(g, 420, 416, "80 epochs (40,000 SVHN steps)", { fill: C.dim, "font-size": 12.5, opacity: 0 })];
      var all = [psB, ptB, mseB, a1, a2, a3, upB, eq, ramp];
      return { update: function (e) {
        show([psB, ptB], ease(e * 6));
        show([mseB, a1, a2], ease(e * 6 - 1.5));
        show([eq], ease(e * 6 - 3));
        show([ramp], ease(e * 6 - 3.5));
        show([a3, upB], ease(e * 6 - 4.5));
      } };
    });

  /* ============ scene 5 — SGD on the student, EMA on the teacher ============ */
  step("Step 5 — the two updates. The student takes one gradient step on the summed loss. Then the teacher's weights become θ′ ← αθ′ + (1−α)θ with α = 0.99 during ramp-up and 0.999 after — an average over roughly the last 1000 updates, an implicit ensemble of past students.",
    "SGD on the student, then θ′ ← αθ′ + (1−α)θ — the teacher lags, smoothly",
    function (g) {
      var stB = box(g, 90, 250, 170, 76, "student θ", C.blue, 14);
      var sgdB = box(g, 330, 250, 180, 76, "SGD step\nθ − lr·∇L(θ)", C.red, 13);
      var emaB = box(g, 590, 250, 250, 76, "EMA update\nθ′ ← αθ′ + (1−α)θ", C.orange, 13.5);
      var a1 = arrow(g, 260, 288, 326, 288, C.red);
      var a2 = arrow(g, 510, 288, 586, 288, C.orange);
      var a3 = arrow(g, 175, 330, 175, 420, C.dim);
      var a4 = arrow(g, 175, 420, 700, 420, C.dim);
      var a5 = arrow(g, 700, 420, 700, 330, C.dim);
      var n1 = TX(g, 195, 405, "updated weights flow back to the teacher's EMA", { fill: C.dim, "font-size": 12, opacity: 0 });
      var n2 = TX(g, 590, 160, "α = 0.99 during ramp-up, 0.999 after", { fill: C.sub, "font-size": 12.5, opacity: 0 });
      var n3 = TX(g, 590, 185, "≈ averaging the last ~1000 updates", { fill: C.sub, "font-size": 12.5, opacity: 0 });
      var n4 = [TX(g, 90, 158, "gradients flow only", { fill: C.dim, "font-size": 12.5, opacity: 0 }), TX(g, 90, 176, "through the student;", { fill: C.dim, "font-size": 12.5, opacity: 0 })];
      var n5 = TX(g, 90, 205, "the teacher is constant", { fill: C.dim, "font-size": 12.5, opacity: 0 });
      var all = [stB, sgdB, emaB, a1, a2, a3, a4, a5, n1, n2, n3, n4, n5];
      return { update: function (e) {
        show([stB], ease(e * 7));
        show([sgdB, a1, n4, n5], ease(e * 7 - 1));
        show([emaB, a2], ease(e * 7 - 2.5));
        show([n2, n3], ease(e * 7 - 3.5));
        show([a3, a4, a5, n1], ease(e * 7 - 5));
      } };
    });

  /* ============ scene 6 — headline results ============ */
  step("Step 6 — the payoff. Weight-averaged targets cut SVHN 250-label error from 9.69% (Π-model) to 4.35% — better than Temporal Ensembling trained with 1000 labels. The gain transfers: CIFAR-10 with 4000 labels drops from 10.55% to 6.28%, and ImageNet with 10% of labels from 35.24% to 9.11%.",
    "Test error % (lower is better) — Tables 1, 2, 4",
    function (g) {
      var head = TX(g, 480, 130, "Test error % — lower is better", { fill: C.ink, "font-size": 17, "font-weight": 700, "text-anchor": "middle", opacity: 0 });
      var baseY = 420, maxV = 36, maxH = 245;
      var groups = [
        { cx: 190, title: "SVHN\n250 labels", bars: [["9.69", 9.69, C.red], ["4.35", 4.35, C.teal]] },
        { cx: 480, title: "CIFAR-10\n4000 labels", bars: [["10.55", 10.55, C.red], ["6.28", 6.28, C.teal]] },
        { cx: 770, title: "ImageNet 2012\n10% labels", bars: [["35.24", 35.24, C.red], ["9.11", 9.11, C.teal]] }
      ];
      var allBars = [], labels = [];
      var baseLn = S("line", { x1: 60, y1: baseY, x2: 900, y2: baseY, stroke: C.line, "stroke-width": 1.5, opacity: 0 }, g);
      allBars.push(baseLn);
      for (var i = 0; i < groups.length; i++) {
        var gr = groups[i];
        for (var j = 0; j < 2; j++) {
          var bx = gr.cx - 64 + j * 70;
          var b = bar(g, bx, baseY, 56, gr.bars[j][2], gr.bars[j][1], maxV, maxH, gr.bars[j][0]);
          allBars.push(b.rect, b.val);
          gr["b" + j] = b;
        }
        labels.push(TX(g, gr.cx, baseY + 24, gr.title.split("\n")[0], { "font-size": 12.5, fill: C.sub, "text-anchor": "middle", opacity: 0 }));
        labels.push(TX(g, gr.cx, baseY + 42, gr.title.split("\n")[1], { "font-size": 12.5, fill: C.sub, "text-anchor": "middle", opacity: 0 }));
      }
      var leg1 = TX(g, 320, 160, "■ baseline (Π-model / SOTA)", { fill: C.red, "font-size": 12.5, opacity: 0 });
      var leg2 = TX(g, 320, 182, "■ Mean Teacher", { fill: C.teal, "font-size": 12.5, opacity: 0 });
      var note = TX(g, 480, 215, "SVHN-250: MT beats Temporal Ensembling trained with 1000 labels", { fill: C.dim, "font-size": 12.5, "text-anchor": "middle", opacity: 0 });
      return { update: function (e) {
        show([head], ease(e * 8));
        show([leg1, leg2, note], ease(e * 8 - 1));
        for (var i = 0; i < groups.length; i++) {
          groups[i].b0.set(e * 8 - 2 - i);
          show([groups[i].b0.rect, groups[i].b0.val], ease(e * 8 - 2 - i));
          groups[i].b1.set(e * 8 - 2.7 - i);
          show([groups[i].b1.rect, groups[i].b1.val], ease(e * 8 - 2.7 - i));
          show([labels[2 * i], labels[2 * i + 1]], ease(e * 8 - 3 - i));
        }
      } };
    });
  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    var root = document.createElement("div");
    root.style.cssText = "width:100%;max-width:1000px;margin:0 auto;position:relative;";
    el.appendChild(root);
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", role: "img" });
    svg.style.cssText = "display:block;width:100%;height:auto;background:" + C.bg + ";border-radius:12px;";
    root.appendChild(svg);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "Mean Teacher: Weight-Averaged Consistency Targets", { "font-size": 26, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "The student's EMA copy supplies consistency targets — SVHN 250-label error: 9.69% → 4.35%", { "font-size": 17, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 16, fill: C.dim });

    var scenes = STEPS.map(function (st) {
      var grp = S("g", { display: "none" }, svg);
      return { def: st, grp: grp, api: st.build(grp) };
    });

    var ctl = document.createElement("style");
    ctl.textContent = ".pwa-ctl{display:flex;align-items:center;gap:10px;padding:10px 4px;font:14px/1.4 system-ui,sans-serif;color:#9aa8b6;}" +
      ".pwa-ctl button{background:#1a222c;color:#eef3f8;border:1px solid #27313d;border-radius:8px;padding:6px 14px;cursor:pointer;font:inherit;}" +
      ".pwa-ctl button:hover{border-color:#2dd4a7;}" +
      ".pwa-ctl .pwa-cap{flex:1;text-align:center;color:#eef3f8;}" +
      ".pwa-ctl .pwa-ind{font-variant-numeric:tabular-nums;color:#66737f;}";
    document.head.appendChild(ctl);
    var bar = document.createElement("div");
    bar.className = "pwa-ctl";
    var bPrev = document.createElement("button"); bPrev.textContent = "\u25c0 Prev";
    var bPlay = document.createElement("button"); bPlay.textContent = "Pause";
    var bNext = document.createElement("button"); bNext.textContent = "Next \u25b6";
    var capTx = document.createElement("span"); capTx.className = "pwa-cap";
    var indTx = document.createElement("span"); indTx.className = "pwa-ind";
    bar.appendChild(bPrev); bar.appendChild(bPlay); bar.appendChild(bNext);
    bar.appendChild(capTx); bar.appendChild(indTx);
    root.appendChild(bar);

    var idx = 0, t = 0, playing = true, last = null, raf = 0;
    var DUR = 2600, HOLD = 500;
    try {
      var q = new URLSearchParams(window.location.search).get("step");
      if (q) { idx = clamp(parseInt(q, 10) - 1 || 0, 0, scenes.length - 1); t = 1; playing = false; }
    } catch (e) { /* ignore */ }
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) { playing = false; t = 1; }

    function render() {
      for (var i = 0; i < scenes.length; i++) scenes[i].grp.setAttribute("display", i === idx ? "inline" : "none");
      footerTx.textContent = scenes[idx].def.footer;
      capTx.textContent = scenes[idx].def.caption;
      indTx.textContent = "step " + (idx + 1) + " / " + scenes.length;
      bPlay.textContent = playing ? "Pause" : "Play";
      scenes[idx].api.update(t);
    }
    function tick(ts) {
      if (last == null) last = ts;
      var dt = Math.min(ts - last, 100); last = ts;
      if (playing) {
        t += dt / DUR;
        if (t >= 1 + HOLD / DUR) { t = 0; idx = (idx + 1) % scenes.length; }
        scenes[idx].api.update(clamp(t, 0, 1));
      }
      raf = requestAnimationFrame(tick);
    }
    bPrev.addEventListener("click", function () { idx = (idx + scenes.length - 1) % scenes.length; t = 1; render(); });
    bNext.addEventListener("click", function () { idx = (idx + 1) % scenes.length; t = 0; playing = true; render(); });
    bPlay.addEventListener("click", function () { playing = !playing; last = null; render(); });
    el._pwaDestroy = function () {
      cancelAnimationFrame(raf);
      if (ctl.parentNode) ctl.parentNode.removeChild(ctl);
      if (root.parentNode) root.parentNode.removeChild(root);
      el._pwaDestroy = null;
    };
    render();
    raf = requestAnimationFrame(tick);
  }

  window.PaperAnim = { mount: mount };
})();