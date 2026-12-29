/* Transfer Learning for Low-Resource Neural Machine Translation (Zoph, Yuret, May & Knight - EMNLP 2016) - 6 scenes.
   All numbers from the paper (arXiv 1604.02201 / ACL D16-1163): Tables 1-8, Figures 2-4, Sections 1-5. */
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
  step("Vanilla NMT collapses on low-resource languages: SBMT wins everywhere, e.g. Urdu 17.9 vs 5.2 BLEU.",
    "Children translate into English with 0.2-1.8M training tokens (Tables 1-2).",
    function (g) {
      heading(g, "The problem: neural MT dries up with data");
      var left = card(g, 60, 140, 400, 150, C.red, "Vanilla NMT (from scratch)", [
        "Uzbek: 1.8M tokens -> 10.7 BLEU",
        "Urdu: 0.2M tokens -> 5.2 BLEU",
        "Turkish: 1.4M tokens -> 11.4",
        "loses to SBMT on all four"
      ]);
      var right = card(g, 500, 140, 400, 150, C.blue, "SBMT (phrase-based)", [
        "phrase tables + LMs on the",
        "same tiny parallel data;",
        "Uzbek 17.9 vs 10.7,",
        "Urdu 17.9 vs 5.2 (Tables 1-2)"
      ]);
      arrow(g, 466, 215, 494, 215, C.teal);
      var note = TX(g, 480, 370, "Could a French-English model (~300M tokens, ~26 BLEU) rescue these children?",
        { fill: C.sub, "font-size": 15, "text-anchor": "middle" });
      return { update: function (t) {
        left.setAttribute("opacity", ease(clamp(t / 0.4, 0, 1)));
        right.setAttribute("opacity", ease(clamp((t - 0.3) / 0.4, 0, 1)));
        note.setAttribute("opacity", ease(clamp((t - 0.6) / 0.4, 0, 1)));
      } };
    });

  /* ---- scene 2: the method pipeline ---- */
  step("The recipe: train a French-English parent, copy it, freeze the two target embedding tables, fine-tune the rest.",
    "Child fine-tuning: batch 128, hidden 1000, lr 0.5 (decay 0.9), dropout 0.5, up to 100 epochs.",
    function (g) {
      heading(g, "Transfer NMT in four moves");
      var stages = [
        card(g, 40, 165, 200, 150, C.blue, "1. Parent: Fr-En", [
          "WMT 2015, ~300M", "English tokens, 5", "epochs, dropout 0.2;", "~26 BLEU on dev"]),
        card(g, 272, 165, 200, 150, C.blue, "2. Copy the model", [
          "child = literal copy", "of the parent;", "six parameter blocks", "(Figure 2)"]),
        card(g, 504, 165, 200, 150, C.orange, "3. Freeze t-tables", [
          "target input + output", "embeddings frozen;", "Uzbek word types", "mapped to rows at random"]),
        card(g, 736, 165, 180, 150, C.teal, "4. Fine-tune rest", [
          "source emb, source", "RNN, attention, target", "RNN on 0.2-1.8M", "child tokens"])
      ];
      var arrows = [
        arrow(g, 244, 240, 268, 240, C.dim),
        arrow(g, 476, 240, 500, 240, C.dim),
        arrow(g, 708, 240, 732, 240, C.dim)
      ];
      var note = TX(g, 480, 380, "Optional dictionary init (Berkeley Aligner) reaches dev PPL 25 at epoch 2 vs 4 - but the final result is the same (Figure 4).",
        { fill: C.dim, "font-size": 14, "text-anchor": "middle" });
      return { update: function (t) {
        for (var i = 0; i < 4; i++) {
          stages[i].setAttribute("opacity", ease(clamp((t - 0.14 * i) / 0.3, 0, 1)));
          arrows[i].forEach(function (a) { a.setAttribute("opacity", ease(clamp((t - 0.14 * i - 0.1) / 0.3, 0, 1))); });
        }
        note.setAttribute("opacity", ease(clamp((t - 0.65) / 0.35, 0, 1)));
      } };
    });

  /* ---- scene 3: architecture, what freezes ---- */
  step("Six parameter blocks: the two target embedding tables stay frozen; source side, attention and target RNN retrain.",
    "Table 7: unfreezing target input or output embeddings drops dev BLEU from 15.0 to 14.7 / 13.7.",
    function (g) {
      heading(g, "Which blocks transfer: freeze the English side");
      var bw = 240, bh = 76;
      function block(x, y, label, frozen) {
        var col = frozen ? C.red : C.teal;
        var grp = S("g", null, g);
        var r = S("rect", { x: x, y: y, width: bw, height: bh, rx: 10,
          fill: "#141a22", stroke: col, "stroke-width": 2.5 }, grp);
        if (frozen) r.setAttribute("stroke-dasharray", "7 5");
        TX(grp, x + bw / 2, y + bh / 2 + 6, label, { "font-size": 15.5, fill: C.ink, "text-anchor": "middle", "font-weight": 600 });
        TX(grp, x + bw / 2, y + bh + 22, frozen ? "FROZEN" : "retrain",
          { "font-size": 13, fill: col, "text-anchor": "middle", "font-weight": 700 });
        return grp;
      }
      var bs = [
        block(50, 160, "Source embedding", false),
        block(360, 160, "Source RNN", false),
        block(670, 160, "Attention", false),
        block(50, 305, "Target input emb", true),
        block(360, 305, "Target RNN", false),
        block(670, 305, "Target output emb", true)
      ];
      var ar = [
        arrow(g, 294, 198, 356, 198, C.dim),
        arrow(g, 604, 198, 666, 198, C.dim),
        arrow(g, 294, 343, 356, 343, C.dim),
        arrow(g, 604, 343, 666, 343, C.dim)
      ];
      var note = TX(g, 480, 462, "Every child translating into English shares these two tables - they are the transferable knowledge.",
        { fill: C.sub, "font-size": 14.5, "text-anchor": "middle" });
      return { update: function (t) {
        for (var i = 0; i < 6; i++) {
          bs[i].setAttribute("opacity", ease(clamp((t - 0.1 * i) / 0.3, 0, 1)));
        }
        note.setAttribute("opacity", ease(clamp((t - 0.7) / 0.3, 0, 1)));
      } };
    });

  /* ---- scene 4: Table 7 ablation ---- */
  step("Ablation (Spanish-En, Fr-En parent): unfreeze blocks one by one; the two t-table rows at the bottom HURT.",
    "Dev BLEU / parent = 24.4 / 6.2 PPL; 'all frozen' gives 0.0 BLEU and 112.6 PPL - frozen embeddings cannot read Spanish.",
    function (g) {
      heading(g, "Table 7: which parameters to unfreeze");
      var rows = [
        ["All frozen (PPL 112.6)", 0.0, C.dim],
        ["+ source embeddings", 7.7, C.blue],
        ["+ source RNN", 11.8, C.blue],
        ["+ target RNN", 14.2, C.blue],
        ["+ attention  (optimal)", 15.0, C.teal],
        ["+ target input emb", 14.7, C.red],
        ["+ target output emb", 13.7, C.red]
      ];
      var bars = [];
      for (var i = 0; i < rows.length; i++) {
        bars.push(hbar(g, 270, 148 + i * 46, 460, 15, rows[i][2], rows[i][0], rows[i][1].toFixed(1)));
      }
      return { update: function (t) {
        for (var i = 0; i < rows.length; i++) {
          bars[i].set(ease(clamp((t - 0.08 * i) / 0.4, 0, 1)) * (rows[i][1] / 16), true);
        }
      } };
    });

  /* ---- scene 5: Table 2 main results ---- */
  step("Test BLEU into English: transfer lifts every child (+3.7 to +8.6); the final Hausa system even beats SBMT.",
    "Final = ensemble of 8 transfer models + unknown-word replacement (Luong et al. 2015b); average +7.5 over SBMT.",
    function (g) {
      heading(g, "Table 2: transfer closes the SBMT gap");
      var data = [
        ["Hausa-En", ["SBMT   23.7", "NMT    16.8", "Xfer   21.3", "Final  24.0"], C.teal],
        ["Turkish-En", ["SBMT   20.4", "NMT    11.4", "Xfer   17.0", "Final  18.7"], C.blue],
        ["Uzbek-En", ["SBMT   17.9", "NMT    10.7", "Xfer   14.4", "Final  16.8"], C.blue],
        ["Urdu-En", ["SBMT   17.9", "NMT    5.2", "Xfer   13.8", "Final  14.5"], C.blue]
      ];
      var cards = [];
      for (var i = 0; i < 4; i++) {
        var x = 40 + i * 232;
        cards.push(card(g, x, 150, 212, 148, data[i][2], data[i][0], data[i][1]));
      }
      var note = TX(g, 480, 360, "Hausa is the flip: 24.0 final vs SBMT 23.7. The other three still trail SBMT but gain 4.5-8.6 BLEU over vanilla NMT.",
        { fill: C.sub, "font-size": 14.5, "text-anchor": "middle" });
      var note2 = TX(g, 480, 392, "Transfer also re-scores SBMT's 1000-best lists: +1.1-1.6 BLEU on ALL four languages (Table 3).",
        { fill: C.dim, "font-size": 13.5, "text-anchor": "middle" });
      return { update: function (t) {
        for (var i = 0; i < 4; i++) {
          cards[i].setAttribute("opacity", ease(clamp((t - 0.12 * i) / 0.3, 0, 1)));
        }
        note.setAttribute("opacity", ease(clamp((t - 0.55) / 0.25, 0, 1)));
        note2.setAttribute("opacity", ease(clamp((t - 0.72) / 0.28, 0, 1)));
      } };
    });

  /* ---- scene 6: headline ---- */
  step("Headline: train big, freeze the shared English side, fine-tune small - the pretrain/fine-tune template for translation.",
    "The knowledge lives in translation parameters: an English LM alone transfers 12.9 vs 14.4 BLEU (Table 8).",
    function (g) {
      heading(g, "Transfer learning works - and says where the knowledge lives");
      var c1 = card(g, 36, 150, 272, 170, C.teal, "+5.6 BLEU on average", [
        "transfer vs vanilla NMT", "across 4 child languages:", "Hausa +4.5, Turkish +5.6,", "Uzbek +3.7, Urdu +8.6"]);
      var c2 = card(g, 340, 150, 272, 170, C.blue, "24.0 beats 23.7", [
        "final Hausa system tops", "SBMT: 8-model ensemble", "plus unknown-word", "replacement (Luong 2015b)"]);
      var c3 = card(g, 644, 150, 272, 170, C.orange, "+1.1-1.6 BLEU", [
        "re-scoring SBMT's", "1000-best lists with", "transfer NMT beats SBMT", "on all four languages"]);
      var l1 = TX(g, 480, 380, "Shuffled-vocabulary parents still transfer (+4.3 / +6.7 BLEU): structure, not lexicon.",
        { fill: C.sub, "font-size": 14.5, "text-anchor": "middle" });
      var l2 = TX(g, 480, 412, "1000+ citations: the ancestor of today's pretrain-then-fine-tune pipelines.",
        { fill: C.dim, "font-size": 13.5, "text-anchor": "middle" });
      return { update: function (t) {
        c1.setAttribute("opacity", ease(clamp(t / 0.3, 0, 1)));
        c2.setAttribute("opacity", ease(clamp((t - 0.15) / 0.3, 0, 1)));
        c3.setAttribute("opacity", ease(clamp((t - 0.3) / 0.3, 0, 1)));
        l1.setAttribute("opacity", ease(clamp((t - 0.55) / 0.25, 0, 1)));
        l2.setAttribute("opacity", ease(clamp((t - 0.7) / 0.3, 0, 1)));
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
    TX(svg, 40, 54, "Transfer NMT: Train Big, Tune Small", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Zoph et al., EMNLP 2016 — copy a Fr-En parent, freeze the English side; +5.6 BLEU on tiny corpora.",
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