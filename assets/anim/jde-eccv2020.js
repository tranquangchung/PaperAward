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
  // Scene 1: SDE pipeline vs joint pipeline
  step("SDE pipelines run detector and embedding model in sequence; JDE's single detector emits both.",
    "Fig. 1 and Fig. 3: JDE-DN53 22 FPS / 65.8 MOTA vs Cascade-R101+PCB ~6 FPS / 66.2.",
    (g) => {
      TX(g, 60, 162, "(a) separate detection + embedding", { "font-size": 13, fill: C.sub });
      chip(g, 60, 175, 95, 34, "frame", C.sub);
      chip(g, 195, 175, 105, 34, "detector", C.sub);
      chip(g, 340, 175, 115, 34, "re-sampled", C.sub);
      chip(g, 495, 175, 105, 34, "emb CNN", C.sub);
      chip(g, 640, 175, 75, 34, "emb", C.teal);
      arrow(g, 155, 192, 195, 192); arrow(g, 300, 192, 340, 192);
      arrow(g, 455, 192, 495, 192); arrow(g, 600, 192, 640, 192);
      TX(g, 60, 252, "(c) joint detection and embedding", { "font-size": 13, fill: C.sub });
      chip(g, 60, 265, 95, 34, "frame", C.sub);
      chip(g, 195, 265, 125, 34, "JDE detector", C.teal);
      chip(g, 370, 245, 90, 34, "boxes", C.blue);
      chip(g, 370, 292, 105, 34, "embedding", C.teal);
      arrow(g, 155, 282, 195, 282);
      arrow(g, 320, 275, 370, 262); arrow(g, 320, 290, 370, 309);
      TX(g, 60, 352, "runtime", { "font-size": 12, fill: C.dim });
      TX(g, 60, 372, "Cascade-R101 + PCB", { "font-size": 13, fill: C.sub });
      S("rect", { x: 250, y: 360, width: 30, height: 16, fill: C.sub }, g);
      TX(g, 288, 373, "6 FPS", { "font-size": 13, fill: C.sub });
      TX(g, 60, 402, "JDE-DN53", { "font-size": 13, fill: C.teal });
      S("rect", { x: 250, y: 390, width: 110, height: 16, fill: C.teal }, g);
      TX(g, 368, 403, "22 FPS", { "font-size": 13, fill: C.teal });
      var hc = chip(g, 150, 430, 660, 42, "Share the backbone: 6 FPS becomes 22 FPS at equal accuracy", C.teal);
      return { update: function (tt) { hc.setAttribute("opacity", ease(clamp(tt * 2 - 0.8, 0, 1))); } };
    });
  // Scene 2: architecture
  step("JDE attaches prediction heads to FPN scales; each head predicts boxes and a dense embedding map.",
    "Fig. 2a: prediction heads on FPN scales 1/32, 1/16, 1/8; concat marks feature joining.",
    (g) => {
      chip(g, 40, 210, 150, 40, "frame 1088x608", C.sub);
      chip(g, 215, 210, 150, 40, "DarkNet-53 + FPN", C.blue);
      arrow(g, 190, 230, 215, 230);
      var scales = [["1/32", 165], ["1/16", 220], ["1/8", 275]];
      scales.forEach(function (s, i) {
        chip(g, 400, s[1], 90, 32, s[0], C.sub);
        arrow(g, 365, 230, 400, s[1] + 16);
        chip(g, 560, s[1] - 6, 190, 44, "head: cls | reg | emb", i === 2 ? C.teal : C.sub);
        arrow(g, 490, s[1] + 16, 560, s[1] + 16);
        if (i < 2) TX(g, 505, s[1] + 40, "+", { "font-size": 14, fill: C.dim });
      });
      TX(g, 500, 330, "concat features join neighbouring scales", { "font-size": 12, fill: C.dim });
      chip(g, 150, 360, 660, 40, "Each head = multi-task: classification + regression + dense embedding", C.blue);
      var hc = chip(g, 150, 415, 660, 42, "One FPN, three scales, three outputs per head", C.teal);
      return { update: function (tt) { hc.setAttribute("opacity", ease(clamp(tt * 2 - 0.8, 0, 1))); } };
    });
  // Scene 3: uncertainty-balanced losses
  step("Three losses per head are balanced by learnable uncertainties s in Eq. 6.",
    "Eq. 6 and Table 3: 1/e^s * L + s per loss; AP 6.8 (uniform) vs 83.0 (uncertainty).",
    (g) => {
      var rows = [["L_alpha (cls)", "s_alpha", C.blue], ["L_beta (reg)", "s_beta", C.orange], ["L_gamma (emb)", "s_gamma", C.teal]];
      rows.forEach(function (r, i) {
        var y = 170 + i * 55;
        chip(g, 60, y, 160, 36, r[0], r[2]);
        chip(g, 260, y, 90, 36, r[1], C.purple);
        arrow(g, 350, y + 18, 430, 210 + 22);
      });
      chip(g, 430, 210, 160, 44, "L_total (Eq. 6)", C.ink);
      arrow(g, 590, 232, 640, 232);
      chip(g, 640, 170, 190, 36, "Uniform: AP 6.8", C.red);
      chip(g, 640, 225, 190, 36, "Uncertainty: AP 83.0", C.teal);
      TX(g, 640, 285, "Table 3: only uncertainty beats searched weights", { "font-size": 12, fill: C.dim });
      chip(g, 60, 340, 550, 36, "1/e^s * L + s: noisy tasks shrink, good tasks grow", C.purple);
      var hc = chip(g, 150, 400, 660, 42, "Learn each task's uncertainty instead of tuning weights", C.teal);
      return { update: function (tt) { hc.setAttribute("opacity", ease(clamp(tt * 2 - 0.8, 0, 1))); } };
    });
  // Scene 4: embedding loss comparison
  step("The embedding-loss comparison: class-wise cross-entropy reaches 88.2 TPR@FAR=0.1.",
    "Table 3: TPR@FAR=0.1 = 42.2 (triplet), 44.3 (upper), 88.2 (CE); Eq. 4 uses class weights.",
    (g) => {
      TX(g, 60, 168, "embedding loss -> TPR@FAR=0.1", { "font-size": 13, fill: C.sub });
      var rows = [["triplet (Eq. 1)", 42.2, C.sub], ["upper bound (Eq. 2)", 44.3, C.sub], ["cross-entropy (Eq. 4)", 88.2, C.teal]];
      rows.forEach(function (r, i) {
        var y = 195 + i * 50;
        TX(g, 60, y + 16, r[0], { "font-size": 13, fill: r[2] });
        S("rect", { x: 250, y: y, width: r[1] * 4, height: 20, fill: r[2] }, g);
        TX(g, 258 + r[1] * 4, y + 15, String(r[1]), { "font-size": 13, fill: r[2] });
      });
      TX(g, 60, 350, "class weights + all negatives as competitors = far sharper identities", { "font-size": 12, fill: C.dim });
      var hc = chip(g, 150, 385, 660, 42, "Cross-entropy: +46 TPR points over triplet mining", C.teal);
      return { update: function (tt) { hc.setAttribute("opacity", ease(clamp(tt * 2 - 0.8, 0, 1))); } };
    });
  // Scene 5: online association
  step("Association: cosine and Mahalanobis affinities form one cost matrix solved by Hungarian.",
    "Sec. 3.6: one assignment per frame; tracklets born after 2 frames, killed after 30.",
    (g) => {
      TX(g, 60, 162, "tracklet pool", { "font-size": 12, fill: C.dim });
      for (var i = 0; i < 3; i++) chip(g, 60, 175 + i * 40, 150, 30, "tracklet (e, m)", C.sub);
      TX(g, 280, 162, "detections", { "font-size": 12, fill: C.dim });
      chip(g, 280, 175, 110, 30, "det 1", C.blue);
      chip(g, 280, 215, 110, 30, "det 2", C.blue);
      chip(g, 460, 175, 140, 30, "Ae cosine", C.teal);
      chip(g, 460, 215, 160, 30, "Am Mahalanobis", C.orange);
      arrow(g, 210, 190, 460, 190); arrow(g, 390, 190, 460, 190);
      arrow(g, 210, 230, 460, 230); arrow(g, 390, 230, 460, 230);
      chip(g, 460, 270, 220, 34, "C = lam*Ae + (1-lam)*Am", C.ink);
      arrow(g, 530, 205, 530, 270); arrow(g, 560, 245, 560, 270);
      chip(g, 460, 330, 160, 36, "Hungarian", C.purple);
      arrow(g, 540, 304, 540, 330);
      chip(g, 700, 175, 150, 30, "Kalman: motion", C.sub);
      chip(g, 700, 215, 150, 30, "EMA a=0.9: app.", C.sub);
      chip(g, 700, 270, 150, 30, "birth: 2 frames", C.teal);
      chip(g, 700, 310, 150, 30, "kill: 30 frames", C.red);
      arrow(g, 620, 348, 700, 190); arrow(g, 620, 348, 700, 230);
      var hc = chip(g, 150, 400, 660, 42, "One Hungarian assignment per frame, then Kalman + EMA updates", C.teal);
      return { update: function (tt) { hc.setAttribute("opacity", ease(clamp(tt * 2 - 0.8, 0, 1))); } };
    });
  // Scene 6: MOT-16 results
  step("MOT-16 private protocol: JDE trades ~1.7 MOTA for 3-4x the speed of slow systems.",
    "Table 4 (private protocol): JDE-1088 64.4 MOTA / 22.2 FPS; JDE-864 30.3 FPS.",
    (g) => {
      TX(g, 60, 165, "method", { "font-size": 12, fill: C.dim });
      TX(g, 300, 165, "MOTA (bar)", { "font-size": 12, fill: C.dim });
      TX(g, 620, 165, "FPS", { "font-size": 12, fill: C.dim });
      var rows = [["POI", 66.1, "<6", C.sub], ["TAP", 64.8, "<8.2", C.sub], ["JDE-1088", 64.4, "22.2", C.teal], ["JDE-864", 62.1, "30.3", C.teal]];
      rows.forEach(function (r, i) {
        var y = 180 + i * 45;
        TX(g, 60, y + 15, r[0], { "font-size": 13, fill: r[3] });
        S("rect", { x: 200, y: y, width: (r[1] - 50) * 8, height: 18, fill: r[3] }, g);
        TX(g, 208 + (r[1] - 50) * 8, y + 14, String(r[1]), { "font-size": 13, fill: r[3] });
        TX(g, 620, y + 15, r[2], { "font-size": 13, fill: r[3] });
      });
      TX(g, 60, 370, "429K-box private trackers stay below 8.2 FPS; JDE trains on 270K joint boxes", { "font-size": 12, fill: C.dim });
      var hc = chip(g, 150, 395, 660, 42, "64.4 MOTA at 22.2 FPS: 4x speed for 1.7 MOTA vs POI", C.teal);
      return { update: function (tt) { hc.setAttribute("opacity", ease(clamp(tt * 2 - 0.8, 0, 1))); } };
    });function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";
    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;padding:14px 16px 12px;color:" + C.ink + ";font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;";
    el.appendChild(root);
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "Towards Real-Time Multi-Object Tracking", { "font-size": 19, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "One detector outputs boxes and embeddings; uncertainty-balanced losses; one Hungarian assignment per frame.", { "font-size": 16, fill: C.sub });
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

