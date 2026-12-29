/* Sparse Communication for Distributed Gradient Descent (Aji & Heafield - EMNLP 2017) - 6 scenes.
   All numbers from the paper (arXiv 1704.05021 / ACL D17-1045): Tables 1-2, Figures 1/3/8, Sections 3-5. */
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
  /* ---- scene 1: the problem ---- */
  step("In data-parallel SGD, workers spend a growing share of time just exchanging gradients - 41% on MNIST.",
    "Prior 1-bit tricks (Seide 2014, Dryden 2016) were validated on speech/MNIST, not on real NMT.",
    function (g) {
      heading(g, "Communication eats the speedup");
      var c1 = card(g, 60, 150, 260, 140, C.blue, "NMT, batch 80", [
        "13% of training time", "is pure communication", "(Sec 5.3)"]);
      var c2 = card(g, 350, 150, 260, 140, C.orange, "NMT, batch 32", [
        "smaller batch = more", "comm-heavy steps: 17%", "of time"]);
      var c3 = card(g, 640, 150, 260, 140, C.red, "MNIST", [
        "every parameter used", "every batch: 41% of", "time is communication"]);
      var note = TX(g, 480, 370, "Fix: the model's own gradients are sparse-looking - most entries barely move. Send only the big ones.",
        { fill: C.sub, "font-size": 15, "text-anchor": "middle" });
      var note2 = TX(g, 480, 400, "But do conclusions from MNIST transfer to a 119M-param NMT system? That is the paper's question.",
        { fill: C.dim, "font-size": 14, "text-anchor": "middle" });
      return { update: function (t) {
        c1.setAttribute("opacity", ease(clamp(t / 0.35, 0, 1)));
        c2.setAttribute("opacity", ease(clamp((t - 0.25) / 0.35, 0, 1)));
        c3.setAttribute("opacity", ease(clamp((t - 0.5) / 0.35, 0, 1)));
        note.setAttribute("opacity", ease(clamp((t - 0.7) / 0.3, 0, 1)));
        note2.setAttribute("opacity", ease(clamp((t - 0.8) / 0.2, 0, 1)));
      } };
    });

  /* ---- scene 2: skewed gradients ---- */
  step("Gradient updates are right-skewed: ~99% of entries sit near zero; a handful of entries carry the signal.",
    "Same picture for embedding rows of words absent from this mini-batch - they just do not move.",
    function (g) {
      heading(g, "Why dropping 99% is almost free");
      var base = 430;
      var bars = [];
      var heights = [6, 9, 5, 11, 7, 4, 8, 12, 6, 9, 5, 7, 10, 4, 8, 6, 11, 5, 7, 9, 4, 6, 10, 8, 5, 7, 12, 6, 9, 5, 7, 4, 8, 6, 10, 5];
      for (var i = 0; i < heights.length; i++) {
        bars.push(S("rect", { x: 70 + i * 14, y: base - heights[i], width: 10, height: heights[i], fill: C.line }, g));
      }
      var bigs = [[150, 190], [430, 250], [720, 210]];
      var bigRects = [], bigLbl = [];
      for (var j = 0; j < bigs.length; j++) {
        bigRects.push(S("rect", { x: bigs[j][0], y: base - bigs[j][1], width: 12, height: bigs[j][1], fill: C.teal }, g));
        bigLbl.push(TX(g, bigs[j][0] + 6, base - bigs[j][1] - 10, "kept", { fill: C.teal, "font-size": 13, "text-anchor": "middle", "font-weight": 700 }));
      }
      var thrY = base - 120;
      var thr = S("line", { x1: 60, y1: thrY, x2: 900, y2: thrY, stroke: C.orange, "stroke-width": 2, "stroke-dasharray": "8 6" }, g);
      var thrTx = TX(g, 900, thrY - 8, "threshold tau: keep top (100 - R)% by |grad|", { fill: C.orange, "font-size": 14, "text-anchor": "end" });
      var lbl1 = TX(g, 70, 470, "99% of entries: near zero -> dropped, kept as local residuals", { fill: C.dim, "font-size": 14 });
      var lbl2 = TX(g, 900, 470, "messages ~50x smaller (coordinate-value)", { fill: C.sub, "font-size": 14, "text-anchor": "end" });
      return { update: function (t) {
        var f = ease(clamp(t / 0.5, 0, 1));
        for (var k = 0; k < bars.length; k++) bars[k].setAttribute("opacity", f);
        thr.setAttribute("opacity", ease(clamp((t - 0.3) / 0.3, 0, 1)));
        thrTx.setAttribute("opacity", ease(clamp((t - 0.3) / 0.3, 0, 1)));
        for (var m = 0; m < bigRects.length; m++) {
          var bf = ease(clamp((t - 0.5 - 0.1 * m) / 0.25, 0, 1));
          bigRects[m].setAttribute("opacity", bf);
          bigLbl[m].setAttribute("opacity", bf);
        }
        lbl1.setAttribute("opacity", ease(clamp((t - 0.6) / 0.3, 0, 1)));
        lbl2.setAttribute("opacity", ease(clamp((t - 0.75) / 0.25, 0, 1)));
      } };
    });

  /* ---- scene 3: Algorithm 1 loop ---- */
  step("Algorithm 1: add residuals, threshold from a 0.1% sample, send only surviving (index, value) pairs, remember the rest.",
    "Applied to every exchange; the exact threshold is expensive, so it is estimated from a small sample.",
    function (g) {
      heading(g, "Gradient Dropping (Algorithm 1)");
      var s1 = card(g, 40, 160, 205, 145, C.blue, "1. Add residuals", [
        "grad += r_t", "small updates from", "earlier rounds queue", "up locally"]);
      var s2 = card(g, 275, 160, 205, 145, C.orange, "2. Find threshold", [
        "tau_R from a 0.1%", "sample of |grad|;", "exactly R% of", "entries fall below"]);
      var s3 = card(g, 510, 160, 205, 145, C.teal, "3. Send sparse", [
        "keep entries with", "|grad| > tau_R;", "coordinate-value", "pairs, ~50x smaller"]);
      var s4 = card(g, 745, 160, 175, 145, C.red, "4. Residual", [
        "r_t+1 = grad -", "dropped; the", "dropped values wait", "for the next round"]);
      var ar = [
        arrow(g, 249, 232, 271, 232, C.dim),
        arrow(g, 484, 232, 506, 232, C.dim),
        arrow(g, 719, 232, 741, 232, C.dim)
      ];
      var loop = arrow(g, 832, 315, 832, 350, C.dim);
      var loop2 = arrow(g, 140, 350, 140, 315, C.dim);
      var loopTx = TX(g, 480, 334, "next training step - residuals accumulate until values cross the threshold", { fill: C.dim, "font-size": 14, "text-anchor": "middle" });
      var ln = S("line", { x1: 140, y1: 350, x2: 832, y2: 350, stroke: C.dim, "stroke-width": 1.5, "stroke-dasharray": "6 5" }, g);
      return { update: function (t) {
        for (var i = 0; i < 4; i++) {
          var f = ease(clamp((t - 0.16 * i) / 0.25, 0, 1));
          [s1, s2, s3, s4][i].setAttribute("opacity", f);
          if (i > 0) ar[i - 1].forEach(function (a) { a.setAttribute("opacity", f); });
        }
        var lf = ease(clamp((t - 0.7) / 0.3, 0, 1));
        loop.forEach(function (a) { a.setAttribute("opacity", lf); });
        loop2.forEach(function (a) { a.setAttribute("opacity", lf); });
        loopTx.setAttribute("opacity", lf);
        ln.setAttribute("opacity", lf);
      } };
    });

  /* ---- scene 4: sharded architecture ---- */
  step("Under the hood: parameter sharding (Figure 1). Every worker is a client of all shards and the server of one 1/N piece.",
    "Pulls are deltas from the last pulled copy, stored server-side: constant memory and constant bandwidth per node.",
    function (g) {
      heading(g, "Sharded distributed SGD (Figure 1)");
      function nodeCard(x, name, shardLabel, col) {
        var box = S("g", null, g);
        S("rect", { x: x, y: 150, width: 330, height: 230, rx: 10, fill: "none", stroke: col, "stroke-width": 2 }, box);
        TX(box, x + 165, 178, name, { fill: col, "font-size": 16, "font-weight": 700, "text-anchor": "middle" });
        S("rect", { x: x + 20, y: 195, width: 135, height: 150, rx: 6, fill: C.bg, stroke: C.line }, box);
        TX(box, x + 87, 220, "client", { fill: C.sub, "font-size": 13, "text-anchor": "middle" });
        TX(box, x + 87, 242, "full model", { fill: C.sub, "font-size": 13, "text-anchor": "middle" });
        TX(box, x + 87, 260, "replica", { fill: C.sub, "font-size": 13, "text-anchor": "middle" });
        TX(box, x + 87, 288, "computes", { fill: C.dim, "font-size": 12, "text-anchor": "middle" });
        TX(box, x + 87, 304, "gradients", { fill: C.dim, "font-size": 12, "text-anchor": "middle" });
        S("rect", { x: x + 175, y: 195, width: 135, height: 150, rx: 6, fill: C.bg, stroke: col, "stroke-dasharray": "5 4" }, box);
        TX(box, x + 242, 220, "server", { fill: col, "font-size": 13, "text-anchor": "middle" });
        TX(box, x + 242, 242, "owns shard", { fill: C.sub, "font-size": 13, "text-anchor": "middle" });
        TX(box, x + 242, 260, shardLabel, { fill: C.sub, "font-size": 13, "text-anchor": "middle" });
        TX(box, x + 242, 288, "last pulled", { fill: C.dim, "font-size": 12, "text-anchor": "middle" });
        TX(box, x + 242, 304, "copy per client", { fill: C.dim, "font-size": 12, "text-anchor": "middle" });
        return box;
      }
      var n1 = nodeCard(60, "Worker / server 1", "1/N", C.teal);
      var n2 = nodeCard(570, "Worker / server 2", "2/N", C.blue);
      var a1 = arrow(g, 400, 220, 560, 220, C.orange);
      var t1 = TX(g, 480, 208, "push gradient", { fill: C.orange, "font-size": 13, "text-anchor": "middle" });
      var t1b = TX(g, 480, 238, "pieces (sparse)", { fill: C.orange, "font-size": 13, "text-anchor": "middle" });
      var a2 = arrow(g, 560, 290, 400, 290, C.teal);
      var t2 = TX(g, 480, 278, "pull param", { fill: C.teal, "font-size": 13, "text-anchor": "middle" });
      var t2b = TX(g, 480, 308, "deltas", { fill: C.teal, "font-size": 13, "text-anchor": "middle" });
      var note = TX(g, 480, 430, "Async SGD on 4x Titan X over PCIe 3.0 (15.75 GB/s); per-node bandwidth stays constant as the cluster grows.",
        { fill: C.dim, "font-size": 14, "text-anchor": "middle" });
      return { update: function (t) {
        n1.setAttribute("opacity", ease(clamp(t / 0.3, 0, 1)));
        n2.setAttribute("opacity", ease(clamp((t - 0.15) / 0.3, 0, 1)));
        var af = ease(clamp((t - 0.45) / 0.3, 0, 1));
        a1.forEach(function (a) { a.setAttribute("opacity", af); });
        t1.setAttribute("opacity", af); t1b.setAttribute("opacity", af);
        var bf = ease(clamp((t - 0.65) / 0.25, 0, 1));
        a2.forEach(function (a) { a.setAttribute("opacity", bf); });
        t2.setAttribute("opacity", bf); t2b.setAttribute("opacity", bf);
        note.setAttribute("opacity", ease(clamp((t - 0.85) / 0.15, 0, 1)));
      } };
    });

  /* ---- scene 5: results ---- */
  step("Dropping 99% raises throughput everywhere (Table 1) and barely touches quality: 34.40 vs 34.51 BLEU at batch 80.",
    "Batch 32 is where it pays most: 34.16 -> 34.08 BLEU yet 4.2 -> 3.2 hours, a 23% speedup (Table 2).",
    function (g) {
      heading(g, "NMT throughput vs drop ratio (Table 1)");
      var rows = [
        ["0% drop", 13100, C.dim],
        ["90% drop", 14443, C.blue],
        ["99% drop", 14740, C.teal],
        ["99.9% drop", 14786, C.orange]
      ];
      var bars = [];
      for (var i = 0; i < rows.length; i++) {
        bars.push(hbar(g, 250, 158 + i * 48, 480, 16, rows[i][2], rows[i][0],
          rows[i][1].toLocaleString("en-US") + " words/s"));
      }
      var note = card(g, 250, 365, 540, 100, C.teal, "Quality check (Table 2)", [
        "batch 80: 34.51 -> 34.40 BLEU (2.6 -> 2.7 h)",
        "batch 32: 34.16 -> 34.08 BLEU, but 4.2 -> 3.2 h (-23% time)"]);
      return { update: function (t) {
        for (var i = 0; i < 4; i++) {
          var f = ease(clamp((t - 0.12 * i) / 0.25, 0, 1));
          bars[i].set(rows[i][1] / 15000 * f, t > 0.3 + 0.12 * i);
        }
        note.setAttribute("opacity", ease(clamp((t - 0.7) / 0.3, 0, 1)));
      } };
    });

  /* ---- scene 6: headline ---- */
  step("Headline: 99% of gradient values can go missing without hurting NMT - but 1-bit quantization on top breaks convergence.",
    "MNIST's early-batch accuracy gain under dropping is a caution, not a regularization claim (Sec 5.1).",
    function (g) {
      heading(g, "What actually transfers to NMT");
      var h1 = card(g, 36, 155, 272, 165, C.teal, "~50x smaller messages", [
        "99% of values dropped;", "coordinate-value encoding", "MNIST +50%, NMT +12.5%", "throughput (Table 1)"]);
      var h2 = card(g, 344, 155, 272, 165, C.blue, "Up to 49% faster", [
        "speedup tracks comm share:", "13% -> 11% (NMT b80)", "17% -> 22% (NMT b32)", "41% -> 49% (MNIST)"]);
      var h3 = card(g, 652, 155, 272, 165, C.orange, "1-bit hurts, 2-bit ok", [
        "all 1-bit centers slow", "NMT convergence (Fig 8) -", "unlike MNIST/speech;", "2-bit is sufficient"]);
      var h4 = card(g, 240, 345, 480, 110, C.teal, "Same BLEU", [
        "batch 80: 34.40 vs 34.51 baseline;", "batch 32: 34.08 vs 34.16, 23% faster", "(Table 2, Figure 3)"]);
      return { update: function (t) {
        h1.setAttribute("opacity", ease(clamp(t / 0.3, 0, 1)));
        h2.setAttribute("opacity", ease(clamp((t - 0.25) / 0.3, 0, 1)));
        h3.setAttribute("opacity", ease(clamp((t - 0.5) / 0.3, 0, 1)));
        h4.setAttribute("opacity", ease(clamp((t - 0.75) / 0.25, 0, 1)));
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
    TX(svg, 40, 54, "Sparse Comm: Send 1% of Gradients", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Aji & Heafield, EMNLP 2017 — drop the 99% smallest gradient values; up to 49% faster, same BLEU.",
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