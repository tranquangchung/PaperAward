/* Abstractive Sentence Summarization with Attentive RNNs (See, Liu, Manning - NAACL 2016) - 5 scenes.
   All numbers from the paper (ACL N16-1012): Tables 1-3, Figure 1, Section 5 ablation. */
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
  /* ---- scene 1: task and baseline gap ---- */
  step("Gigaword pairs a news article's first sentence with its headline.",
    "The task",
    function (g) {
      heading(g, "Summarize one sentence into a headline");
      var c1 = card(g, 40, 150, 300, 190, C.dim, "Input x (M words)",
        ["Brazilian defender pepe is", "out for the rest of the", "season with a knee injury,", "his porto coach jesualdo", "ferreira said saturday ."]);
      var c2 = card(g, 620, 150, 300, 190, C.teal, "Headline y (N < M)",
        ["football : pepe out", "for season", "fresh words, same meaning;", "abstractive, not a crop", "of the input"]);
      var ar = arrow(g, 360, 245, 600, 245, C.blue);
      TX(g, 480, 231, "RAS encoder-decoder", { "font-size": 15, fill: C.blue, "text-anchor": "middle" });
      var b1 = TX(g, 480, 395, "ABS (Rush et al. 2015): feed-forward decoder, one fixed context vector.", { "font-size": 15, fill: C.sub, "text-anchor": "middle" });
      var b2 = TX(g, 480, 425, "RAS: recurrent decoder; attention rebuilds the context at EVERY step.", { "font-size": 15, fill: C.ink, "text-anchor": "middle" });
      return {
        update: function (t) {
          c1.setAttribute("opacity", ease(clamp(t / 0.3, 0, 1)));
          c2.setAttribute("opacity", ease(clamp((t - 0.25) / 0.3, 0, 1)));
          ar.setAttribute("opacity", ease(clamp((t - 0.45) / 0.25, 0, 1)));
          b1.setAttribute("opacity", ease(clamp((t - 0.6) / 0.2, 0, 1)));
          b2.setAttribute("opacity", ease(clamp((t - 0.75) / 0.2, 0, 1)));
        }
      };
    });
  /* ---- scene 2: position-aware encoder ---- */
  step("Equation 2: width-5 convolution over word+position embeddings.",
    "Encoder",
    function (g) {
      heading(g, "The encoder knows where each word sits");
      var s1 = card(g, 40, 150, 270, 180, C.blue, "1 - Positions",
        ["a_i = x_i + l_i", "learnable word", "embedding +", "learnable position", "embedding l_i"]);
      var s2 = card(g, 345, 150, 270, 180, C.orange, "2 - Convolve",
        ["z_i^k = sum_h a_(i+h)", "  . b^k_(q/2+h)", "width q = 5,", "d matrices B_k,", "boundary padding"]);
      var s3 = card(g, 650, 150, 270, 180, C.teal, "3 - Aggregate",
        ["z_i = [z_i^1 ... z_i^d]", "word + its context +", "its position in", "the sentence;", "feeds attention"]);
      var a1 = arrow(g, 315, 240, 340, 240, C.sub);
      var a2 = arrow(g, 620, 240, 645, 240, C.sub);
      var abl = TX(g, 480, 385, "Ablation: without position features the encoder's perplexity is 38 vs 29.", { "font-size": 15, fill: C.sub, "text-anchor": "middle" });
      var note = TX(g, 480, 420, "ABS has neither positions nor convolution - order is lost.", { "font-size": 15, fill: C.red, "text-anchor": "middle" });
      return {
        update: function (t) {
          s1.setAttribute("opacity", ease(clamp(t / 0.25, 0, 1)));
          a1.setAttribute("opacity", ease(clamp((t - 0.2) / 0.15, 0, 1)));
          s2.setAttribute("opacity", ease(clamp((t - 0.3) / 0.25, 0, 1)));
          a2.setAttribute("opacity", ease(clamp((t - 0.5) / 0.15, 0, 1)));
          s3.setAttribute("opacity", ease(clamp((t - 0.6) / 0.25, 0, 1)));
          abl.setAttribute("opacity", ease(clamp((t - 0.75) / 0.15, 0, 1)));
          note.setAttribute("opacity", ease(clamp((t - 0.85) / 0.15, 0, 1)));
        }
      };
    });
  /* ---- scene 3: attention loop ---- */
  step("Equations 3-4: context is a weighted average of input words.",
    "Attention at every step",
    function (g) {
      heading(g, "The decoder re-reads the input word by word");
      var s1 = card(g, 40, 150, 270, 180, C.blue, "1 - Score",
        ["alpha_j,t-1 =", "exp(z_j . h_t-1) /", "sum_i exp(z_i . h_t-1)", "softmax over", "input words"]);
      var s2 = card(g, 345, 150, 270, 180, C.orange, "2 - Context",
        ["c_t = sum_j", "  alpha_j,t-1 x_j", "a soft quote of", "the input sentence;", "recomputed each t"]);
      var s3 = card(g, 650, 150, 270, 180, C.teal, "3 - Decode",
        ["h_t = sig(W1 y_t-1", "  + W2 h_t-1 + W3 c_t)", "P_t = softmax", "(W4 h_t + W5 c_t)", "over vocabulary V"]);
      var a1 = arrow(g, 315, 240, 340, 240, C.sub);
      var a2 = arrow(g, 620, 240, 645, 240, C.sub);
      var loop = TX(g, 480, 385, "h_t feeds back: the alignment moves as the summary diverges from the input.", { "font-size": 15, fill: C.sub, "text-anchor": "middle" });
      var train = TX(g, 480, 420, "Trained end-to-end by Eq. 5: negative log-likelihood on headline pairs.", { "font-size": 15, fill: C.red, "text-anchor": "middle" });
      return {
        update: function (t) {
          s1.setAttribute("opacity", ease(clamp(t / 0.25, 0, 1)));
          a1.setAttribute("opacity", ease(clamp((t - 0.2) / 0.15, 0, 1)));
          s2.setAttribute("opacity", ease(clamp((t - 0.3) / 0.25, 0, 1)));
          a2.setAttribute("opacity", ease(clamp((t - 0.5) / 0.15, 0, 1)));
          s3.setAttribute("opacity", ease(clamp((t - 0.6) / 0.25, 0, 1)));
          loop.setAttribute("opacity", ease(clamp((t - 0.75) / 0.15, 0, 1)));
          train.setAttribute("opacity", ease(clamp((t - 0.85) / 0.15, 0, 1)));
        }
      };
    });
  /* ---- scene 4: perplexity bars ---- */
  step("Table 1: validation perplexity on Gigaword; RAS-Elman is lowest.",
    "Perplexity",
    function (g) {
      heading(g, "Recurrent attentive decoding cuts perplexity");
      var rows = [
        ["Bag-of-Words", 43.6, C.dim],
        ["Conv. (TDNN)", 35.9, C.dim],
        ["ABS (attn.)", 27.1, C.orange],
        ["RAS-Elman", 18.9, C.teal],
        ["RAS-LSTM", 20.3, C.teal]
      ];
      var bars = [];
      for (var i = 0; i < rows.length; i++) {
        var y = 160 + i * 56;
        TX(g, 250, y + 22, rows[i][0], { "font-size": 14, fill: C.sub, "text-anchor": "end" });
        S("rect", { x: 270, y: y, width: 400, height: 26, rx: 4, fill: C.line }, g);
        var f = S("rect", { x: 270, y: y, width: 0, height: 26, rx: 4, fill: rows[i][2] }, g);
        var v = TX(g, 682, y + 19, String(rows[i][1]), { "font-size": 15, fill: rows[i][2], "font-weight": 700 });
        bars.push({ f: f, fr: rows[i][1] / 50, i: i, v: v });
      }
      var note = TX(g, 480, 470, "Lower is better: 18.9 vs 27.1 for the feed-forward attention baseline.", { "font-size": 15, fill: C.ink, "text-anchor": "middle" });
      return {
        update: function (t) {
          for (var k = 0; k < bars.length; k++) {
            var e = ease(clamp((t - k * 0.08) / 0.4, 0, 1));
            bars[k].f.setAttribute("width", Math.max(0, 400 * bars[k].fr * e));
            bars[k].v.setAttribute("opacity", e);
          }
          note.setAttribute("opacity", ease(clamp((t - 0.6) / 0.3, 0, 1)));
        }
      };
    });
  /* ---- scene 5: headline results ---- */
  step("Tables 1-2: the gains that made attentional RNNs the default.",
    "Headline result",
    function (g) {
      heading(g, "Better on both benchmarks, no extractive features");
      var t1 = card(g, 40, 160, 280, 150, C.teal, "18.9 vs 27.1",
        ["validation perplexity", "RAS-Elman vs ABS", "(Table 1)"]);
      var t2 = card(g, 340, 160, 280, 150, C.blue, "15.97 vs 11.88",
        ["ROUGE-2 F1, beam 10", "RAS-Elman vs ABS+", "(Table 2)"]);
      var t3 = card(g, 640, 160, 280, 150, C.orange, "33.78 vs 29.76",
        ["ROUGE-1 F1, beam 10", "RAS-Elman vs ABS+", "(Table 2)"]);
      var p1 = TX(g, 480, 370, "RAS-Elman at beam 10 also tops ROUGE-L (31.15) and holds DUC-2004,", { "font-size": 15, fill: C.sub, "text-anchor": "middle" });
      var p2 = TX(g, 480, 400, "where it leads ABS/ABS+ on RG-1 and RG-L (Table 3).", { "font-size": 15, fill: C.sub, "text-anchor": "middle" });
      var p3 = TX(g, 480, 440, "Attention re-read per step + position-aware encoding = the summarizer template.", { "font-size": 15, fill: C.ink, "text-anchor": "middle" });
      return {
        update: function (t) {
          t1.setAttribute("opacity", ease(clamp(t / 0.25, 0, 1)));
          t2.setAttribute("opacity", ease(clamp((t - 0.2) / 0.25, 0, 1)));
          t3.setAttribute("opacity", ease(clamp((t - 0.4) / 0.25, 0, 1)));
          p1.setAttribute("opacity", ease(clamp((t - 0.55) / 0.15, 0, 1)));
          p2.setAttribute("opacity", ease(clamp((t - 0.65) / 0.15, 0, 1)));
          p3.setAttribute("opacity", ease(clamp((t - 0.75) / 0.2, 0, 1)));
        }
      };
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
    TX(svg, 40, 54, "Attentive RNN Summarization", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "See, Liu & Manning, NAACL 2016 — attention rebuilt at every step; positions give order.",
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