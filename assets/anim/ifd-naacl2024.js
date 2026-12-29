/* IFD cherry-data instruction tuning (Li et al. - NAACL 2024) - 5 scenes.
   All numbers from the paper (2024.naacl-long.421): Tables 1-2; Figures 2-4, 6. */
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
  function lerp(a, b, t) { return a + (b - a) * (t < 0 ? 0 : t > 1 ? 1 : t); }
  function ease(t) { return t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t); }

  /* ---------- palette ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0"
  };

  var DUR = 2600, HOLD = 500;
  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }
  function heading(g, str) { TX(g, 480, 118, str, { fill: C.ink, "font-size": 17, "font-weight": 600, "text-anchor": "middle", "font-family": "system-ui, sans-serif" }); }

  /* horizontal bar with label above + value at end */
  function hbar(g, x, y, w, h, col, label, valueText) {
    var grp = S("g", null, g);
    TX(grp, x, y - 7, label, { "font-size": 15, fill: C.sub });
    S("rect", { x: x, y: y, width: w, height: h, rx: 5, fill: C.line }, grp);
    var fill = S("rect", { x: x, y: y, width: 0, height: h, rx: 5, fill: col }, grp);
    var val = TX(grp, x + w + 10, y + h - 6, valueText, { "font-size": 15, "font-weight": 700, fill: col });
    val.setAttribute("opacity", 0);
    return {
      set: function (frac, showVal) {
        fill.setAttribute("width", Math.max(0, w * frac));
        if (showVal) val.setAttribute("opacity", 1);
      }
    };
  }

  /* card box with title + lines; returns group (for fading) */
  function card(g, x, y, w, h, col, title, lines) {
    var grp = S("g", null, g);
    S("rect", { x: x, y: y, width: w, height: h, rx: 10, fill: "#141a22", stroke: col, "stroke-width": 1.5 }, grp);
    TX(grp, x + w / 2, y + 26, title, { "font-size": 16, "font-weight": 700, fill: col, "text-anchor": "middle" });
    for (var i = 0; i < lines.length; i++) {
      TX(grp, x + 14, y + 54 + i * 22, lines[i], { "font-size": 13.5, fill: C.sub });
    }
    return grp;
  }

  /* arrow with head from (x1,y1) to (x2,y2) */
  function arrow(g, x1, y1, x2, y2, col) {
    var ln = S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: col || C.dim, "stroke-width": 2 }, g);
    var ang = Math.atan2(y2 - y1, x2 - x1);
    var p = S("polygon", {
      points: x2 + "," + y2 + " " +
        (x2 - 9 * Math.cos(ang - 0.45)) + "," + (y2 - 9 * Math.sin(ang - 0.45)) + " " +
        (x2 - 9 * Math.cos(ang + 0.45)) + "," + (y2 - 9 * Math.sin(ang + 0.45)),
      fill: col || C.dim
    }, g);
    return [ln, p];
  }

  /* graph node: circle + label */
  function node(g, cx, cy, r, label, col, fillCol) {
    var grp = S("g", null, g);
    S("circle", { cx: cx, cy: cy, r: r, fill: fillCol || "#141a22", stroke: col, "stroke-width": 2 }, grp);
    TX(grp, cx, cy + r + 20, label, { "font-size": 13.5, fill: C.ink, "text-anchor": "middle", "font-weight": 600 });
    return grp;
  }
  /* ---- scene 1: three stages, one metric ---- */
  step("The recipe in one line: probe, score, cherry-pick", "No humans, no reward model — the base model's own losses rank the data.", function (g, t) {
    heading(g, "Three stages, one metric");
    card(g, 40, 150, 280, 210, C.blue, "1. Brief experience", ["100 K-means clusters on", "instruction embeddings,", "10 samples each = 1000", "pairs; one epoch trains", "the probe model."]);
    card(g, 340, 150, 280, 210, C.teal, "2. Score the pool", ["IFD = s(A|Q) / s(A):", "answer loss with vs", "without the instruction;", "drop IFD > 1 as", "misaligned pairs."]);
    card(g, 640, 150, 280, 210, C.orange, "3. Cherry fine-tune", ["keep the top 5% (or 10%)", "of Alpaca's 52,002 pairs", "and fine-tune LLaMA-7B", "on that slice only -", "no more human labels."]);
    arrow(g, 320, 255, 338, 255, C.dim);
    arrow(g, 620, 255, 638, 255, C.dim);
    TX(g, 480, 420, "The probe only has to speak a little instruction language - 1000 samples, one epoch.", { "text-anchor": "middle", fill: C.sub, "font-size": 13 });
    TX(g, 480, 452, "Alpaca pool = 52,002 pairs; cherry slices = top 5%, 10%, 15% or 20%.", { "text-anchor": "middle", fill: C.sub, "font-size": 13 });
    return { update: function (tt) { } };
  });

  /* ---- scene 2: what the ratio sees ---- */
  step("Same answer, two losses", "The ratio cancels how hard the answer is and keeps how much the instruction helps.", function (g, t) {
    heading(g, "What the IFD ratio sees");
    S("rect", { x: 330, y: 148, width: 14, height: 10, fill: C.blue }, g);
    TX(g, 350, 157, "answer loss WITH instruction  s(A|Q)", { fill: C.sub, "font-size": 12 });
    S("rect", { x: 330, y: 164, width: 14, height: 10, fill: C.orange }, g);
    TX(g, 350, 173, "answer loss WITHOUT instruction  s(A)", { fill: C.sub, "font-size": 12 });
    var rows = [
      ["Cherry pair: instruction helps", [70, 240], C.teal, "IFD high  ->  keep"],
      ["Easy pair: model already follows", [60, 66], C.dim, "IFD ~ 1  ->  no signal"],
      ["Misaligned pair: question disagrees", [250, 80], C.red, "IFD > 1  ->  drop"]
    ];
    var bars = [];
    for (var r = 0; r < 3; r++) {
      var y = 205 + r * 88;
      TX(g, 48, y + 16, rows[r][0], { fill: C.ink, "font-size": 13, "font-weight": 600 });
      bars.push(S("rect", { x: 330, y: y, width: 0, height: 14, fill: C.blue }, g));
      bars.push(S("rect", { x: 330, y: y + 20, width: 0, height: 14, fill: C.orange }, g));
      TX(g, 620, y + 22, rows[r][3], { fill: rows[r][2], "font-size": 13, "font-weight": 600 });
    }
    TX(g, 480, 470, "With the instruction, prediction should be easier - unless instruction and answer disagree.", { "text-anchor": "middle", fill: C.sub, "font-size": 13 });
    return {
      update: function (tt) {
        for (var r = 0; r < 3; r++) {
          var e = ease(clamp((tt - 0.1 - r * 0.12) / 0.4, 0, 1));
          bars[r * 2].setAttribute("width", rows[r][1][0] * e);
          bars[r * 2 + 1].setAttribute("width", rows[r][1][1] * e);
        }
      }
    };
  });

  /* ---- scene 3: 10% beats 100% ---- */
  step("Winning score vs data share", "Above the parity line means better than the full-data model.", function (g, t) {
    heading(g, "10% of the data beats 100%");
    var xs = [140, 260, 380, 500, 760];
    var al = [[265, "1.05"], [220, "1.10"], [247, "1.07"], [238, "1.08"], [310, "1.00"]];
    var wz = [[346, "0.96"], [274, "1.04"], [301, "1.01"], [283, "1.03"], [310, "1.00"]];
    S("rect", { x: 120, y: 309, width: 680, height: 2, fill: C.dim }, g);
    TX(g, 812, 314, "parity 1.00", { fill: C.dim, "font-size": 11 });
    TX(g, 96, 200, "winning", { fill: C.sub, "font-size": 12 });
    TX(g, 96, 214, "score", { fill: C.sub, "font-size": 12 });
    var labs = ["5%", "10%", "15%", "20%", "100%"];
    for (var i = 0; i < 5; i++) TX(g, xs[i], 432, labs[i], { "text-anchor": "middle", fill: C.sub, "font-size": 12 });
    var dots = [];
    for (var i = 0; i < 5; i++) {
      dots.push(S("circle", { cx: xs[i], cy: al[i][0], r: 0, fill: C.blue }, g));
      dots.push(S("circle", { cx: xs[i], cy: wz[i][0], r: 0, fill: C.orange }, g));
    }
    TX(g, xs[1] + 14, al[1][0] - 12, "1.10", { fill: C.blue, "font-size": 13, "font-weight": 700 });
    TX(g, xs[1] + 14, wz[1][0] - 12, "1.04", { fill: C.orange, "font-size": 13, "font-weight": 700 });
    S("rect", { x: 140, y: 462, width: 12, height: 10, fill: C.blue }, g);
    TX(g, 158, 471, "vs official Alpaca (100%)", { fill: C.sub, "font-size": 12 });
    S("rect", { x: 380, y: 462, width: 12, height: 10, fill: C.orange }, g);
    TX(g, 398, 471, "vs reimplemented WizardLM (100%)", { fill: C.sub, "font-size": 12 });
    return {
      update: function (tt) {
        for (var i = 0; i < 10; i++) {
          dots[i].setAttribute("r", 6 * ease(clamp((tt - 0.1 - (i >> 1) * 0.1) / 0.35, 0, 1)));
        }
      }
    };
  });

  /* ---- scene 4: direction matters ---- */
  step("Ablation at 5% data, ChatGPT judge", "Inverting the metric collapses below random selection.", function (g, t) {
    heading(g, "Direction matters: ablation at 5% data");
    var rows = [
      ["Ours (high IFD)", 1.05, C.teal],
      ["Random", 0.93, C.dim],
      ["Diversity", 0.90, C.dim],
      ["High CA score", 0.51, C.orange],
      ["Low IFD score", 0.32, C.red]
    ];
    var W = 520, x0 = 260;
    var bars = [];
    for (var i = 0; i < 5; i++) {
      var y = 160 + i * 54;
      TX(g, 248, y + 17, rows[i][0], { "text-anchor": "end", fill: C.ink, "font-size": 13 });
      S("rect", { x: x0, y: y, width: W, height: 24, fill: "#232a35" }, g);
      bars.push(S("rect", { x: x0, y: y, width: 0, height: 24, fill: rows[i][2] }, g));
      TX(g, x0 + W + 12, y + 17, rows[i][1].toFixed(2), { fill: C.ink, "font-size": 13, "font-weight": 600 });
    }
    S("rect", { x: x0 + W / 1.2, y: 152, width: 2, height: 278, fill: C.dim }, g);
    TX(g, x0 + W / 1.2, 452, "parity 1.00", { "text-anchor": "middle", fill: C.dim, "font-size": 11 });
    TX(g, 480, 486, "Low-IFD training keeps the pairs the model already masters - it learns nothing new.", { "text-anchor": "middle", fill: C.sub, "font-size": 13 });
    return {
      update: function (tt) {
        for (var i = 0; i < 5; i++) {
          bars[i].setAttribute("width", Math.max(0, W * (rows[i][1] / 1.2) * ease(clamp((tt - 0.1 - i * 0.08) / 0.4, 0, 1))));
        }
      }
    };
  });

  /* ---- scene 5: headline ---- */
  step("Headline result", "Tables 1 and 3: fewer samples, higher scores.", function (g, t) {
    heading(g, "Headline: 5% of the data, a better model");
    var rows = [
      ["Leaderboard avg, official Alpaca", 50.21, C.dim],
      ["Leaderboard avg, Ours (5%)", 52.06, C.teal],
      ["AlpacaEval, official Alpaca", 26.46, C.dim],
      ["AlpacaEval, Ours (5%)", 34.74, C.orange]
    ];
    var W = 420, x0 = 320;
    var bars = [];
    for (var i = 0; i < 4; i++) {
      var y = 165 + i * 62;
      TX(g, 308, y + 17, rows[i][0], { "text-anchor": "end", fill: C.ink, "font-size": 12.5 });
      S("rect", { x: x0, y: y, width: W, height: 26, fill: "#232a35" }, g);
      bars.push(S("rect", { x: x0, y: y, width: 0, height: 26, fill: rows[i][2] }, g));
      TX(g, x0 + W + 12, y + 18, rows[i][1].toFixed(2), { fill: C.ink, "font-size": 13, "font-weight": 600 });
    }
    TX(g, 480, 448, "GPT-4 judge on LIMA: cherry model wins 165 vs 76; LLaMA2-13B average 58.78 -> 61.21.", { "text-anchor": "middle", fill: C.sub, "font-size": 13 });
    TX(g, 480, 480, "Quality beats quantity - with the right yardstick.", { "text-anchor": "middle", fill: C.ink, "font-size": 14, "font-weight": 600 });
    return {
      update: function (tt) {
        for (var i = 0; i < 4; i++) {
          bars[i].setAttribute("width", Math.max(0, W * (rows[i][1] / 60) * ease(clamp((tt - 0.1 - i * 0.1) / 0.4, 0, 1))));
        }
    } };
  }
  );  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";

    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;" +
      "padding:14px 16px 12px;color:" + C.ink + ";font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;";
    el.appendChild(root);

    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "IFD: Cherry-Data Instruction Tuning", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Li et al., NAACL 2024 — score instruction pairs by what the instruction helps, train on the top 5-10%.",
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
      ".pwa-play{background:" + C.teal + ";color:#08302a}" +
      ".pwa-nav{background:#1b2530;color:" + C.sub + "}";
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
      footerTx.setAttribute("font-size", sc.footer.length > 100 ? 14 : 16);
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