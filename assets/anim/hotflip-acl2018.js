/* PaperAward animation — HotFlip: White-Box Adversarial Examples for Text Classification,
   id: hotflip-acl2018. Engine: vanilla JS + inline SVG, 5 scenes. */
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
  function field(n, x0, x1, y0, y1, seed) {
    var pts = [];
    for (var i = 0; i < n; i++) {
      var a = Math.sin((i + 1) * seed) * 43758.5453;
      var b = Math.sin((i + 1) * seed * 1.7 + 3.1) * 24634.6345;
      pts.push([x0 + (a - Math.floor(a)) * (x1 - x0), y0 + (b - Math.floor(b)) * (y1 - y0)]);
    }
    return pts;
  }
  function chip(g, x, y, w, h, label, col) {
    var gg = S("g", {}, g);
    S("rect", { x: x, y: y, width: w, height: h, rx: 8, fill: "none", stroke: col || C.line, "stroke-width": 2 }, gg);
    TX(gg, x + w / 2, y + h / 2 + 5, label, { "font-size": 14, fill: col || C.sub, "text-anchor": "middle", "font-weight": 700 });
    return gg;
  }
  function head(g, s) { TX(g, 40, 128, s, { "font-size": 22, "font-weight": 800, fill: C.ink }); }

  step("A single character flip moves the prediction from World to Sci/Tech with high confidence.",
    "AG's News + CharCNN-LSTM: one character edit flips the label and the confidence.",
    function (g) {
      head(g, "One letter changes the label");
      chip(g, 60, 170, 560, 52, "...marks its 100th birthday in a mood of optimism.", C.blue);
      chip(g, 650, 170, 150, 52, "57% World", C.blue);
      var ag = arrow(g, 340, 232, 340, 288, C.orange);
      TX(g, 360, 266, "flip  d → P", { "font-size": 15, fill: C.orange, "font-weight": 700 });
      var hi = chip(g, 60, 300, 560, 52, "...marks its 100th birthday in a moo", C.teal);
      var hp = TX(g, 480, 332, "P", { "font-size": 16, fill: C.orange, "font-weight": 800 });
      TX(g, 496, 332, " of optimism.", { "font-size": 16, fill: C.teal });
      chip(g, 650, 300, 150, 52, "95% Sci/Tech", C.red);
      TX(g, 60, 400, "CharCNN-LSTM on AG's News: single-character edits reach confident misclassifications.", { "font-size": 15, fill: C.dim });
      return { update: function (t) { hp.setAttribute("opacity", 0.35 + 0.65 * ease(t)); } };
    });

  step("Each character slot is one-hot; a flip is the direction that removes a and adds b.",
    "One backward pass gives the gradient matrix; flips are directions in that space.",
    function (g) {
      head(g, "Text as one-hot slots; a flip is a direction");
      var word = ["m", "o", "o", "d"];
      for (var i = 0; i < 4; i++) {
        var col = i === 3 ? C.orange : C.line;
        chip(g, 70 + i * 62, 170, 52, 52, word[i], col);
      }
      TX(g, 70, 250, "word i, chars j = 1..n", { "font-size": 14, fill: C.dim });
      arrow(g, 330, 196, 400, 196, C.sub);
      TX(g, 410, 186, "flip vector", { "font-size": 15, fill: C.ink, "font-weight": 700 });
      var rows = [["a = d", "-1", C.red], ["b = P", "+1", C.teal]];
      for (var r = 0; r < 2; r++) {
        chip(g, 410, 205 + r * 46, 90, 38, rows[r][0], C.line);
        TX(g, 520, 230 + r * 46, rows[r][1], { "font-size": 16, fill: rows[r][2], "font-weight": 800 });
      }
      arrow(g, 570, 228, 640, 228, C.sub);
      TX(g, 650, 186, "gradient matrix  grad J", { "font-size": 15, fill: C.ink, "font-weight": 700 });
      for (var rr = 0; rr < 4; rr++) {
        for (var cc = 0; cc < 5; cc++) {
          var fill = C.line, op = 0.55;
          if (rr === 3 && cc === 1) { fill = C.red; op = 0.85; }
          if (rr === 3 && cc === 3) { fill = C.teal; op = 0.85; }
          S("rect", { x: 650 + cc * 46, y: 200 + rr * 40, width: 40, height: 34, rx: 4, fill: fill, opacity: op }, g);
        }
      }
      TX(g, 650, 380, "row of slot d: red = a-entry, teal = b-entry", { "font-size": 14, fill: C.dim });
      TX(g, 70, 400, "Inserts and deletes become flips plus shifts; directions are L2-normalized.", { "font-size": 15, fill: C.dim });
      return { update: function () {} };
    });

  step("The best flip is the largest difference of partial derivatives - free from one gradient.",
    "Naive search needs O(L|V|) forward passes per step; HotFlip needs one gradient.",
    function (g) {
      head(g, "Ranking every flip costs one gradient");
      var cands = [["d → P", 0.92, C.teal], ["d → T", 0.61, C.blue], ["o → (del)", 0.44, C.blue],
                   ["d → !", 0.30, C.blue], ["m → (del)", 0.12, C.blue]];
      var bars = [];
      for (var i = 0; i < cands.length; i++) {
        var y = 170 + i * 52;
        TX(g, 70, y + 22, cands[i][0], { "font-size": 15, fill: cands[i][2], "font-weight": 700 });
        var rect = S("rect", { x: 210, y: y, width: 0, height: 30, rx: 5, fill: cands[i][1] === 0.92 ? C.teal : C.line, opacity: 0.85 }, g);
        var val = TX(g, 220, y + 22, "", { "font-size": 14, fill: C.ink, "font-weight": 700 });
        bars.push({ rect: rect, val: val, s: cands[i][1] });
      }
      TX(g, 70, 440, "Score = grad[b] - grad[a] at each slot (Eq. 1); the max is the flip to apply.", { "font-size": 15, fill: C.dim });
      return { update: function (t) {
        for (var i = 0; i < bars.length; i++) {
          var w = 480 * bars[i].s * ease(clamp(t * 1.4 - i * 0.08, 0, 1));
          bars[i].rect.setAttribute("width", w);
          bars[i].val.setAttribute("x", 220 + w);
          bars[i].val.textContent = "+" + bars[i].s.toFixed(2);
        }
      } };
    });

  step("Beam search re-gradients after each applied flip and keeps the b best partials.",
    "O(br) queries for budget r and beam width b; average cost 4.18% of characters.",
    function (g) {
      head(g, "Beam search over flips");
      chip(g, 410, 160, 140, 46, "x0  original", C.line);
      var n1 = [chip(g, 250, 260, 150, 46, "x1: flip d→P", C.teal), chip(g, 560, 260, 150, 46, "x1: flip o→0", C.teal)];
      var n2 = [chip(g, 150, 360, 160, 46, "x2: + del", C.orange), chip(g, 350, 360, 160, 46, "x2: + flip m→", C.orange),
                chip(g, 560, 360, 160, 46, "x2: + ins", C.orange), chip(g, 760, 360, 150, 46, "pruned", C.dim)];
      arrow(g, 450, 206, 330, 258, C.sub);
      arrow(g, 500, 206, 630, 258, C.sub);
      arrow(g, 300, 306, 230, 358, C.sub);
      arrow(g, 350, 306, 430, 358, C.sub);
      arrow(g, 620, 306, 640, 358, C.sub);
      arrow(g, 660, 306, 830, 358, C.line);
      TX(g, 760, 344, "b = 2 kept", { "font-size": 14, fill: C.dim });
      TX(g, 70, 440, "Each level re-computes gradients on the modified text: O(b r) queries total.", { "font-size": 15, fill: C.dim });
      return { update: function () {} };
    });

  step("Adversarial training on HotFlip flips cuts success 98.16% to 69.32% and clean error too.",
    "Table 2: real discrete flips defend better than embedding-noise or black-box training.",
    function (g) {
      head(g, "Train on real flips: success 98% to 69%");
      var data = [["Baseline", 98.16, C.red], ["Adv-tr noise", 87.43, C.blue], ["Adv-tr Key*", 95.63, C.blue], ["Adv-tr HotFlip", 69.32, C.teal]];
      var bars = [];
      for (var i = 0; i < 4; i++) {
        var x = 110 + i * 200;
        var h = (data[i][1] - 60) * 6;
        var rect = S("rect", { x: x, y: 430, width: 120, height: 0, rx: 5, fill: data[i][2], opacity: 0.9 }, g);
        var val = TX(g, x + 60, 420, "", { "font-size": 14, fill: C.ink, "font-weight": 700, "text-anchor": "middle" });
        TX(g, x + 60, 456, data[i][0], { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
        bars.push({ rect: rect, val: val, h: h, v: data[i][1] });
      }
      S("line", { x1: 80, y1: 430, x2: 900, y2: 430, stroke: C.line, "stroke-width": 1 }, g);
      TX(g, 80, 170, "Adversary success rate (%)", { "font-size": 14, fill: C.dim });
      TX(g, 560, 170, "clean error also drops: 8.27% to 7.65%", { "font-size": 14, fill: C.dim });
      return { update: function (t) {
        for (var i = 0; i < bars.length; i++) {
          var h = bars[i].h * ease(clamp(t * 1.3 - i * 0.07, 0, 1));
          bars[i].rect.setAttribute("height", h);
          bars[i].rect.setAttribute("y", 430 - h);
          bars[i].val.setAttribute("y", 420 - h);
          bars[i].val.textContent = bars[i].v.toFixed(2);
        }
      } };
    });

  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";
    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;padding:14px 16px 12px;color:" + C.ink + ";font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;";
    el.appendChild(root);
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "HotFlip: One Letter Breaks a Classifier", { "font-size": 27, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Gradient-ranked character flips fool a char-level classifier - and train it to resist them.", { "font-size": 16, fill: C.sub });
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