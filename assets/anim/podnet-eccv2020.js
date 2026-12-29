(function () {
  "use strict";
  var NS = "http://www.w3.org/2000/svg";
  function S(tag, attrs, parent) {
    var e = document.createElementNS(NS, tag);
    for (var k in attrs) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  }
  function TX(parent, x, y, str, attrs) {
    var a = { x: x, y: y, fill: "#9aa8b6", "font-size": 16 };
    for (var k in attrs) a[k] = attrs[k];
    var t = S("text", a, parent);
    t.textContent = str;
    return t;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function ease(t) { return t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t); }
  function lerp(a, b, t) { return a + (b - a) * t; }
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f", line: "#27313d",
    teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623", blue: "#5aa7f0", purple: "#a78bfa"
  };
  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }
  function arrow(g, x1, y1, x2, y2, col) {
    var ag = S("g", {}, g);
    var col2 = col || C.sub;
    var dx = x2 - x1, dy = y2 - y1, len = Math.sqrt(dx * dx + dy * dy) || 1;
    var ux = dx / len, uy = dy / len;
    var bx = x2 - 12 * ux, by = y2 - 12 * uy;
    S("line", { x1: x1, y1: y1, x2: bx, y2: by, stroke: col2, "stroke-width": 2 }, ag);
    var px = -uy, py = ux;
    S("path", { d: "M " + x2 + " " + y2 + " L " + (bx + 5 * px) + " " + (by + 5 * py) + " L " + (bx - 5 * px) + " " + (by - 5 * py) + " Z", fill: col2 }, ag);
    return ag;
  }
  function chip(g, x, y, w, h, label, col) {
    var gg = S("g", {}, g);
    S("rect", { x: x, y: y, width: w, height: h, rx: 8, fill: "none", stroke: col || C.line, "stroke-width": 2 }, gg);
    TX(gg, x + w / 2, y + h / 2 + 5, label, { "font-size": 14, fill: col || C.sub, "text-anchor": "middle", "font-weight": 700 });
    return gg;
  }
  function head(g, s) { TX(g, 40, 128, s, { "font-size": 22, "font-weight": 800, fill: C.ink }); }
  // Scene 1: incremental protocol
  step("Tasks add classes in small steps; a memory of old exemplars is the only bridge between tasks.",
    "Fig. 1: training protocol; memory grows from 50 to 70 samples per class.",
    (g) => {
      chip(g, 60, 170, 150, 36, "task 1: classes 1-50", C.sub);
      chip(g, 260, 170, 150, 36, "task 2: +10 classes", C.sub);
      chip(g, 460, 170, 140, 36, "task 3: +10", C.sub);
      TX(g, 620, 195, "...", { "font-size": 16, fill: C.dim });
      arrow(g, 210, 188, 260, 188); arrow(g, 410, 188, 460, 188);
      chip(g, 60, 250, 150, 36, "memory: 50 / class", C.blue);
      chip(g, 260, 250, 150, 36, "memory: 60 / class", C.blue);
      chip(g, 460, 250, 150, 36, "memory: 70 / class", C.blue);
      arrow(g, 135, 206, 135, 250); arrow(g, 335, 206, 335, 250); arrow(g, 530, 206, 530, 250);
      chip(g, 60, 320, 250, 36, "g of f retrained each task", C.teal);
      TX(g, 340, 343, "old classes re-enter only via memory", { "font-size": 13, fill: C.sub });
      TX(g, 60, 390, "CIFAR100, 50 steps of one new class: tiny drift, compounding.", { "font-size": 13, fill: C.dim });
      var hc = chip(g, 150, 420, 660, 42, "Small tasks are the realistic setting: years, one class at a time", C.teal);
      return { update: function (tt) { hc.setAttribute("opacity", ease(clamp(tt * 2 - 0.8, 0, 1))); } };
    });
  // Scene 2: pooling variants
  step("Five poolings differ only in which axes are summed before the distance.",
    "Fig. 2 and Eqs. 1-5: pixel, channel, gap, width, height, spatial.",
    (g) => {
      var v = [["no pool", "c, w, h"], ["channels", "w, h"], ["GAP", "c"], ["width", "c, h"], ["height", "c, w"]];
      v.forEach(function (e, i) {
        var x = 60 + i * 165;
        TX(g, x, 172, e[0], { "font-size": 14, fill: i === 3 || i === 4 ? C.teal : C.sub });
        S("rect", { x: x, y: 185, width: 120, height: 64, fill: C.blue, opacity: i === 3 || i === 4 ? 0.9 : 0.45 }, g);
        TX(g, x + 30, 272, e[1] + " left", { "font-size": 12, fill: C.dim });
      });
      chip(g, 250, 310, 400, 40, "POD-spatial = POD-width + POD-height", C.teal);
      arrow(g, 555, 249, 500, 310); arrow(g, 720, 249, 600, 310);
      TX(g, 60, 380, "Sum an axis first = free reorganization along it = more plasticity.", { "font-size": 13, fill: C.sub });
      var hc = chip(g, 150, 420, 660, 42, "Where you pool decides rigidity vs plasticity", C.teal);
      return { update: function (tt) { hc.setAttribute("opacity", ease(clamp(tt * 2 - 0.8, 0, 1))); } };
    });
  // Scene 3: architecture
  step("POD constrains every stage and the embedding; LSC scores classes with K proxies.",
    "Fig. 3: architecture of PODNet; frozen teacher on the left, losses on the right.",
    (g) => {
      chip(g, 60, 240, 50, 36, "x", C.sub);
      chip(g, 160, 190, 140, 36, "f^t (train)", C.teal);
      chip(g, 160, 280, 160, 36, "f^(t-1) frozen", C.sub);
      arrow(g, 110, 250, 160, 208); arrow(g, 110, 262, 160, 298);
      chip(g, 380, 170, 160, 36, "stage maps h_l", C.blue);
      chip(g, 380, 240, 140, 36, "embedding h", C.blue);
      chip(g, 380, 310, 150, 36, "K proxies / class", C.purple);
      arrow(g, 300, 200, 380, 188); arrow(g, 300, 215, 380, 250);
      arrow(g, 300, 298, 340, 320); arrow(g, 340, 328, 380, 328);
      chip(g, 620, 165, 160, 36, "L_POD-spatial", C.orange);
      chip(g, 620, 225, 150, 36, "L_POD-flat", C.orange);
      chip(g, 620, 285, 120, 36, "L_LSC", C.teal);
      arrow(g, 540, 188, 620, 183); arrow(g, 520, 258, 620, 243); arrow(g, 530, 328, 620, 303);
      TX(g, 620, 350, "POD Distillation", { "font-size": 12, fill: C.dim });
      var hc = chip(g, 150, 420, 660, 42, "Distill every stage, plus the flat embedding", C.teal);
      return { update: function (tt) { hc.setAttribute("opacity", ease(clamp(tt * 2 - 0.8, 0, 1))); } };
    });
  // Scene 4: LSC drift
  step("One prototype per class misses a drifted embedding; K proxies cover the modes.",
    "Eqs. 8-9: softmax-weighted proxy similarities with a hinge NCA loss.",
    (g) => {
      TX(g, 60, 172, "(a) 1 proxy / class", { "font-size": 14, fill: C.red });
      S("circle", { cx: 150, cy: 270, r: 34, fill: "none", stroke: C.sub, "stroke-width": 2 }, g);
      S("circle", { cx: 140, cy: 262, r: 4, fill: C.sub }, g);
      S("circle", { cx: 160, cy: 278, r: 4, fill: C.sub }, g);
      S("circle", { cx: 210, cy: 240, r: 5, fill: C.red }, g);
      TX(g, 230, 245, "drifted: miss", { "font-size": 13, fill: C.red });
      TX(g, 60, 330, "proxy moves away from the class", { "font-size": 12, fill: C.dim });
      TX(g, 480, 172, "(b) K = 3 proxies / class", { "font-size": 14, fill: C.teal });
      S("circle", { cx: 570, cy: 270, r: 34, fill: "none", stroke: C.teal, "stroke-width": 2 }, g);
      S("circle", { cx: 555, cy: 258, r: 4, fill: C.teal }, g);
      S("circle", { cx: 585, cy: 262, r: 4, fill: C.teal }, g);
      S("circle", { cx: 570, cy: 288, r: 4, fill: C.teal }, g);
      S("circle", { cx: 592, cy: 280, r: 5, fill: C.teal }, g);
      TX(g, 620, 245, "drifted: covered", { "font-size": 13, fill: C.teal });
      TX(g, 480, 330, "score = softmax-weighted proxy similarities", { "font-size": 12, fill: C.dim });
      TX(g, 60, 380, "y_c = sum_k s_{c,k} * sim(theta_{c,k}, h)   (Eq. 8-9: hinge NCA).", { "font-size": 13, fill: C.sub });
      var hc = chip(g, 150, 420, 660, 42, "Multi-proxy scoring absorbs embedding drift", C.teal);
      return { update: function (tt) { hc.setAttribute("opacity", ease(clamp(tt * 2 - 0.8, 0, 1))); } };
    });
  // Scene 5: loss assembly
  step("The task objective adds multi-proxy classification and pooled distillation.",
    "Eq. 7 and total loss; lambda_c and lambda_f balance the two terms.",
    (g) => {
      TX(g, 60, 180, "L = L_LSC + (lambda_c / (L-1)) sum_l POD-spatial + lambda_f POD-flat", { "font-size": 14, fill: C.ink });
      chip(g, 80, 220, 210, 36, "L_LSC: K proxies, Eq. 9", C.teal);
      chip(g, 80, 270, 210, 36, "L_POD-final: Eq. 7", C.orange);
      arrow(g, 290, 238, 360, 252); arrow(g, 290, 288, 360, 268);
      chip(g, 360, 240, 120, 36, "total loss", C.sub);
      arrow(g, 480, 258, 540, 258);
      chip(g, 540, 240, 170, 36, "update f^t, g^t", C.blue);
      TX(g, 80, 340, "Teacher frozen; memory and new classes share every batch.", { "font-size": 13, fill: C.sub });
      TX(g, 80, 370, "Ablation: POD-spatial alone 61.42; + flat 61.40; + LSC 57.98 (CNN).", { "font-size": 12, fill: C.dim });
      var hc = chip(g, 150, 420, 660, 42, "One objective: multi-proxy loss + pooled distillation", C.teal);
      return { update: function (tt) { hc.setAttribute("opacity", ease(clamp(tt * 2 - 0.8, 0, 1))); } };
    });
  // Scene 6: results
  step("Average incremental accuracy on CIFAR100 with 50 steps of one class.",
    "Table 1: PODNet 61.40 vs UCIR 49.30 (CNN backbone).",
    (g) => {
      var rows = [["iCaRL", 44.20, C.sub], ["BiC", 47.09, C.sub], ["UCIR (NME)", 48.57, C.sub], ["UCIR (CNN)", 49.30, C.sub], ["PODNet (NME)", 61.40, C.teal]];
      rows.forEach(function (r, i) {
        var y = 180 + i * 42;
        TX(g, 60, y + 16, r[0], { "font-size": 13, fill: r[2] });
        S("rect", { x: 230, y: y, width: (r[1] - 30) * 7, height: 20, fill: r[2] }, g);
        TX(g, 238 + (r[1] - 30) * 7, y + 16, r[1].toFixed(2), { "font-size": 13, fill: r[2] });
      });
      TX(g, 60, 400, "Average incremental accuracy, mean over three class orders (Table 1).", { "font-size": 12, fill: C.dim });
      var hc = chip(g, 150, 425, 660, 42, "+12.1 points over UCIR on CIFAR100, 50 steps", C.teal);
      return { update: function (tt) { hc.setAttribute("opacity", ease(clamp(tt * 2 - 0.8, 0, 1))); } };
    });function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";
    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;padding:14px 16px 12px;color:" + C.ink + ";font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;";
    el.appendChild(root);
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "PODNet: Pooled Outputs Distillation for Small-Tasks Incremental Learning", { "font-size": 19, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Pool one spatial axis at a time; distill every stage; score classes with K proxies.", { "font-size": 16, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 16, fill: C.dim });
    var scenes = STEPS.map(function (st) {
      var g = S("g", { display: "none" }, svg);
      return { g: g, api: st.build(g) };
    });
    var stx = document.createElement("style");
    stx.textContent =
      ".pwa-ctl{display:flex;flex-wrap:wrap;align-items:center;gap:10px;margin-top:12px}" +
      ".pwa-ctl button{min-height:44px;padding:10px 20px;font-size:16px;font-weight:700;line-height:1;border:0;border-radius:10px;cursor:pointer;font-family:inherit;transition:filter .15s ease}" +
      ".pwa-ctl button:hover{filter:brightness(1.15)}" +
      ".pwa-ctl button:active{transform:translateY(1px)}" +
      ".pwa-ctl button:focus-visible{outline:3px solid #ffffff;outline-offset:2px}" +
      ".pwa-ctl .pwa-nav{background:#3b82f6;color:#ffffff}" +
      ".pwa-ctl .pwa-play{background:#2dd4bf;color:#04231c}";
    root.appendChild(stx);
    var ctl = document.createElement("div");
    ctl.className = "pwa-ctl";
    root.appendChild(ctl);
    var bPrev = document.createElement("button");
    bPrev.className = "pwa-nav"; bPrev.textContent = "◀ Prev"; bPrev.setAttribute("aria-label", "Previous step");
    var bPlay = document.createElement("button");
    bPlay.className = "pwa-play"; bPlay.textContent = "Pause"; bPlay.setAttribute("aria-label", "Play / pause");
    var bNext = document.createElement("button");
    bNext.className = "pwa-nav"; bNext.textContent = "Next ▶"; bNext.setAttribute("aria-label", "Next step");
    var capTx = document.createElement("div");
    capTx.style.cssText = "flex:1 1 240px;font-size:15px;color:#c6d0da;min-width:0;";
    var indTx = document.createElement("div");
    indTx.style.cssText = "font-size:14px;color:" + C.dim + ";font-variant-numeric:tabular-nums;white-space:nowrap;";
    ctl.appendChild(bPrev); ctl.appendChild(bPlay); ctl.appendChild(bNext);
    ctl.appendChild(capTx); ctl.appendChild(indTx);
    var idx = 0, t = 0, playing = true, last = null, raf = 0;
    var qStep = parseInt(new URLSearchParams(location.search).get("step"), 10);
    if (!isNaN(qStep)) { idx = clamp(qStep - 1, 0, scenes.length - 1); t = 1; playing = false; }
    else if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) { t = 1; playing = false; }
    function render() {
      for (var i = 0; i < scenes.length; i++) scenes[i].g.setAttribute("display", i === idx ? "inline" : "none");
      scenes[idx].api.update(clamp(t, 0, 1));
      footerTx.textContent = STEPS[idx].footer;
      capTx.textContent = STEPS[idx].caption;
      indTx.textContent = "step " + (idx + 1) + " / " + scenes.length;
      bPlay.textContent = playing ? "Pause" : "Play";
    }
    var DUR = 2600, HOLD = 500;
    function tick(ts) {
      raf = requestAnimationFrame(tick);
      if (last === null) { last = ts; return; }
      var dt = ts - last; last = ts;
      if (!playing) return;
      t += dt / DUR;
      if (t >= 1 + HOLD / DUR) { t = 0; idx = (idx + 1) % scenes.length; }
      render();
    }
    bPrev.onclick = function () { idx = (idx - 1 + scenes.length) % scenes.length; t = playing ? 0 : 1; render(); };
    bNext.onclick = function () { idx = (idx + 1) % scenes.length; t = playing ? 0 : 1; render(); };
    bPlay.onclick = function () { playing = !playing; last = null; if (playing && t >= 1) t = 0; render(); };
    render();
    raf = requestAnimationFrame(tick);
    el._pwaDestroy = function () { cancelAnimationFrame(raf); el.innerHTML = ""; el._pwaDestroy = null; };
    return { destroy: el._pwaDestroy };
  }

  window.PaperAnim = { mount: mount };
})();

