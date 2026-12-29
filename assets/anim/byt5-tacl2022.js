/* ByT5: Towards a Token-Free Future with Pre-trained Byte-to-Byte Models
   Xue, Barua, Constant, Al-Rfou, Narang, Kale, Roberts & Raffel - TACL 2022 - 5 scenes.
   All numbers from the paper (aclanthology 2022.tacl-1.17): Tables 1-10; Figures 1-3. */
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
  /* ---- scene 1: the tokenizer tax ---- */
  step("Two ways to feed text to a Transformer", "mT5 pays a tokenizer tax; ByT5 pays a length tax instead.", function (g, t) {
    heading(g, "Two ways to feed text to a Transformer");
    card(g, 60, 160, 380, 200, C.sub, "mT5: subword tokens", [
      "Text -> SentencePiece tokens",
      "256M params on vocab tables",
      "(66% of mT5-Base)",
      "New script -> new vocab file",
      "Preprocessing = tech debt"
    ]);
    card(g, 520, 160, 380, 200, C.teal, "ByT5: raw UTF-8 bytes", [
      "Bytes in, bytes out",
      "259 IDs, 0 out-of-vocab",
      "Any script works instantly",
      "Cost: sequences grow 2.5-9x",
      "(bytes per token, Fig. 2)"
    ]);
    arrow(g, 442, 260, 518, 260, C.dim);
    TX(g, 250, 420, "Tokenizers compress text but hide it from the model.", { "text-anchor": "middle", "font-size": 15, fill: C.sub });
    TX(g, 710, 420, "Bytes show every character - at a length price.", { "text-anchor": "middle", "font-size": 15, fill: C.sub });
    TX(g, 480, 452, "ByT5 keeps a standard T5; only the input changes.", { "text-anchor": "middle", "font-size": 15, fill: C.dim });
    return { update: function (tt) { } };
  });

  /* ---- scene 2: delete the vocab, keep the size ---- */
  step("Parameter matching: same budget, new address", "The 256M vocab parameters move into transformer layers.", function (g, t) {
    heading(g, "Delete the vocab, keep the size");
    card(g, 60, 160, 380, 210, C.sub, "mT5-Base (582M)", [
      "Vocab + softmax: 66%",
      "d_model / d_ff: 768 / 2048",
      "Encoder / decoder: 12 / 12",
      "Vocab rows touched only",
      "when a token appears"
    ]);
    card(g, 520, 160, 380, 210, C.blue, "ByT5-Base (582M)", [
      "Vocab + softmax: 0.1%",
      "d_model / d_ff: 1536 / 3968",
      "Encoder / decoder: 18 / 6",
      "Dense params activated",
      "on every example"
    ]);
    arrow(g, 442, 265, 518, 265, C.teal);
    TX(g, 480, 400, "Small -> XXL: 300M, 582M, 1.23B, 3.74B, 12.9B - all matched.", { "text-anchor": "middle", "font-size": 15, fill: C.sub });
    TX(g, 480, 432, "Freed budget: wider layers (2.5x d_ff) + deeper encoder.", { "text-anchor": "middle", "font-size": 15, fill: C.dim });
    return { update: function (tt) { } };
  });

  /* ---- scene 3: heavy encoder, light decoder ---- */
  step("The 3:1 tilt that makes bytes work", "Encoder = 36 blocks (3x), decoder = 12, at ByT5-Large.", function (g, t) {
    heading(g, "Heavy encoder, light decoder");
    var cell = 28, gap = 5, x0 = 210, yE = 165;
    for (var r = 0; r < 3; r++) {
      for (var c = 0; c < 12; c++) {
        S("rect", { x: x0 + c * (cell + gap), y: yE + r * (cell + gap), width: cell, height: cell, rx: 4, fill: C.blue, opacity: 0.55 + 0.15 * r }, g);
      }
    }
    TX(g, x0 - 16, yE + 50, "Encoder", { "text-anchor": "end", "font-size": 15, "font-weight": 700, fill: C.ink });
    TX(g, x0 - 16, yE + 70, "36 layers", { "text-anchor": "end", "font-size": 13, fill: C.sub });
    var yD = yE + 3 * (cell + gap) + 40;
    for (var c2 = 0; c2 < 12; c2++) {
      S("rect", { x: x0 + c2 * (cell + gap), y: yD, width: cell, height: cell, rx: 4, fill: C.orange, opacity: 0.85 }, g);
    }
    TX(g, x0 - 16, yD + 12, "Decoder", { "text-anchor": "end", "font-size": 15, "font-weight": 700, fill: C.ink });
    TX(g, x0 - 16, yD + 32, "12 layers", { "text-anchor": "end", "font-size": 13, fill: C.sub });
    arrow(g, 380, yE + 3 * (cell + gap) + 6, 380, yD - 8, C.dim);
    TX(g, 640, 200, "Encoder learns a", { "font-size": 15, fill: C.sub });
    TX(g, 640, 222, "\"soft lexicon\" the", { "font-size": 15, fill: C.sub });
    TX(g, 640, 244, "deleted vocab used to", { "font-size": 15, fill: C.sub });
    TX(g, 640, 266, "store. 24/24 and 12/36", { "font-size": 15, fill: C.dim });
    TX(g, 640, 288, "variants lose (Table 8).", { "font-size": 15, fill: C.dim });
    TX(g, 640, 330, "Decoder runs once per", { "font-size": 15, fill: C.sub });
    TX(g, 640, 352, "byte: 2-9x more passes,", { "font-size": 15, fill: C.sub });
    TX(g, 640, 374, "so it can stay shallow.", { "font-size": 15, fill: C.sub });
    return { update: function (tt) { } };
  });

  /* ---- scene 4: word-level wins (bar scene) ---- */
  step("Where bytes dominate: words and noise", "XXL models: inflection accuracy vs Dakshina CER (lower better).", function (g, t) {
    heading(g, "Where bytes dominate");
    var rows = [
      ["Inflection mT5", 78.0, C.sub],
      ["Inflection ByT5", 90.9, C.teal],
      ["Dakshina mT5", 16.6, C.sub],
      ["Dakshina ByT5", 9.6, C.orange]
    ];
    var x0 = 340, W = 420, SCALE = 100, y0 = 170, h = 34, sp = 52;
    var bars = [];
    for (var i = 0; i < rows.length; i++) {
      TX(g, x0 - 14, y0 + i * sp + 23, rows[i][0], { "text-anchor": "end", "font-size": 15, fill: C.ink });
      S("rect", { x: x0, y: y0 + i * sp, width: W, height: h, rx: 6, fill: C.sub, opacity: 0.15 }, g);
      bars.push(S("rect", { x: x0, y: y0 + i * sp, width: 0, height: h, rx: 6, fill: rows[i][2], opacity: 0.9 }, g));
      var vt = TX(g, x0 + W + 16, y0 + i * sp + 23, "", { "font-size": 15, "font-weight": 700, fill: C.ink });
      bars.push(vt);
    }
    TX(g, 480, 420, "Accuracy: 90.9 vs 78.0 - and Dakshina CER: 9.6 vs 16.6.", { "text-anchor": "middle", "font-size": 15, fill: C.sub });
    TX(g, 480, 452, "Random-case noise: ByT5 drops 1.5 pts, mT5 drops 25.7.", { "text-anchor": "middle", "font-size": 15, fill: C.dim });
    return {
      update: function (tt) {
        for (var i = 0; i < rows.length; i++) {
          var p = ease(clamp((tt - 0.1 - i * 0.13) / 0.35, 0, 1));
          bars[i * 2].setAttribute("width", String(W * rows[i][1] / SCALE * p));
          bars[i * 2 + 1].textContent = (rows[i][1] * p).toFixed(1);
        }
      }
    };
  });

  /* ---- scene 5: headline ---- */
  step("The trade-off, priced honestly", "Quality gains vs compute costs, all from the paper.", function (g, t) {
    heading(g, "Token-free, and priced");
    card(g, 60, 170, 260, 160, C.teal, "Wins", [
      "Every generation task",
      "Inflection: 90.9 vs 78.0",
      "Noise: -1.5 vs -25.7"
    ]);
    card(g, 350, 170, 260, 160, C.blue, "Zero vocab", [
      "259 byte IDs",
      "No OOV, no script gaps",
      "No tokenizer to ship"
    ]);
    card(g, 640, 170, 260, 160, C.orange, "Cost", [
      "~1.2x pre-train FLOPs",
      "Inference up to 9.5x",
      "slower on long inputs"
    ]);
    TX(g, 480, 400, "github.com/google-research/byt5", { "text-anchor": "middle", "font-size": 15, fill: C.dim });
    TX(g, 480, 472, "You can delete the tokenizer. It just costs some FLOPs.", { "text-anchor": "middle", "font-size": 17, "font-weight": 700, fill: C.ink });
    return { update: function (tt) { } };
  }  );  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";

    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;" +
      "padding:14px 16px 12px;color:" + C.ink + ";font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;";
    el.appendChild(root);

    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "ByT5: Towards a Token-Free Future with Pre-trained Byte-to-Byte Models", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Xue et al., TACL 2022 — raw UTF-8 bytes into a standard T5; token-free wins on generation, words and noise.",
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