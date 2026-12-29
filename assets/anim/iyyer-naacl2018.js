/* Adversarial Example Generation with Syntactically Controlled Paraphrase Networks (NAACL 2018)
 * Animated explainer for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/iyyer-naacl2018.js"></script>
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
  function seg(t, a, b) { return ease(clamp((t - a) / (b - a), 0, 1)); }

  /* ---------- palette ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0"
  };

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }
  function heading(g, str) { TX(g, 480, 118, str, { fill: C.ink, "font-size": 17, "font-weight": "600", "text-anchor": "middle", "font-family": "system-ui, sans-serif" }); }

  /* rounded chip with centered label */
  function chip(g, cx, cy, w, h, label, col, fs) {
    var grp = S("g", null, g);
    S("rect", { x: cx - w / 2, y: cy - h / 2, width: w, height: h, rx: h / 2,
      fill: "none", stroke: col, "stroke-width": 1.6 }, grp);
    TX(grp, cx, cy + (fs || 14) * 0.36, label, { "font-size": fs || 14, fill: col,
      "text-anchor": "middle", "font-weight": "600" });
    return grp;
  }

  /* panel with title inside a rounded rect */
  function panel(g, x, y, w, h, title, col) {
    var grp = S("g", null, g);
    S("rect", { x: x, y: y, width: w, height: h, rx: 12, fill: "#131a22",
      stroke: col, "stroke-width": 1.6 }, grp);
    TX(grp, x + w / 2, y + 26, title, { "font-size": 16, "font-weight": "700",
      fill: col, "text-anchor": "middle" });
    return grp;
  }

  /* arrow with marker */
  function arrow(g, x1, y1, x2, y2, col, dash) {
    var a = S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: col || C.dim,
      "stroke-width": 2.2, "marker-end": "url(#pwaArr)" }, g);
    if (dash) a.setAttribute("stroke-dasharray", dash);
    return a;
  }

  /* horizontal bar; width animates via set(frac) */
  function hbar(g, x, y, wFull, h, col) {
    var r = S("rect", { x: x, y: y, width: 0, height: h, rx: 4, fill: col }, g);
    return { el: r, set: function (frac) { r.setAttribute("width", Math.max(0, wFull * clamp(frac, 0, 1))); } };
  }

  var S1 = "I\u2019d have to say the star and director are the big problems here";
  var P1 = "(S (S (NP I\u2019d ...) (VP (VP have to say) ...) ...) ...)";
  var T2 = "(S (ADVP) (NP) (VP))";
  var P2 = "(S (ADVP By the way , you know) (NP the star and director) (VP are the big problems))";
  var S2 = "By the way, you know, the star and director are the big problems";

  /* ============ step 1 - a correct classifier, for now ============ */
  step("A sentiment classifier labels this SST review \"negative\" and is right. The question: what happens if we rewrite the same sentence into a different syntax?",
    "SST review + its constituency parse p1; a bidirectional LSTM (GloVe init) predicts the true label.",
    function (g) {
      heading(g, "A classifier that is right \u2014 for now");
      var inp = panel(g, 60, 160, 430, 130, "input sentence s1", C.blue);
      TX(inp, 275, 215, S1, { "font-size": 13, fill: C.ink, "text-anchor": "middle" });
      TX(inp, 275, 238, "(Stanford Sentiment Treebank)", { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
      var lab = chip(inp, 275, 268, 200, 34, "true label: negative \u2713", C.teal, 13);
      var prs = panel(g, 60, 310, 430, 92, "parse p1", C.line);
      TX(prs, 275, 366, P1, { "font-size": 12.5, fill: C.sub, "text-anchor": "middle" });
      var clf = panel(g, 560, 190, 320, 130, "target classifier", C.line);
      TX(clf, 720, 240, "bidirectional LSTM", { "font-size": 15, "font-weight": "600", fill: C.ink, "text-anchor": "middle" });
      TX(clf, 720, 262, "trained on SST, GloVe init", { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
      var pred = chip(clf, 720, 292, 220, 34, "predicts: negative \u2713", C.teal, 13);
      var a1 = arrow(g, 494, 235, 556, 245, C.dim);
      var note = TX(g, 480, 452, "Meaning is what the label depends on \u2014 but the model leans on word order and phrasing.",
        { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
      note.setAttribute("opacity", 0);
      return {
        update: function (t) {
          inp.setAttribute("opacity", seg(t, 0, 0.2));
          lab.setAttribute("opacity", seg(t, 0.15, 0.3));
          prs.setAttribute("opacity", seg(t, 0.3, 0.45));
          clf.setAttribute("opacity", seg(t, 0.45, 0.6));
          a1.setAttribute("opacity", seg(t, 0.42, 0.55));
          pred.setAttribute("opacity", seg(t, 0.58, 0.72));
          note.setAttribute("opacity", seg(t, 0.75, 0.9));
        }
      };
    });

  /* ============ step 2 - pick a template ============ */
  step("Choose the target structure on purpose: a template is just the top two levels of a parse. SCPN must preserve the meaning while fitting the sentence into it.",
    "Template = top 2 parse levels; the 20 most frequent ones in PARANMT-50M cover common syntactic phenomena.",
    function (g) {
      heading(g, "Turn syntax into a dial: pick a template");
      var s = chip(g, 220, 190, 320, 44, "s1: same review sentence", C.blue, 14);
      var dial = panel(g, 320, 260, 460, 110, "target template t2", C.orange);
      TX(dial, 550, 330, T2, { "font-size": 21, "font-weight": "700", fill: C.orange, "text-anchor": "middle", "font-family": "ui-monospace, monospace" });
      var advp = TX(dial, 550, 352, "an opening adverbial slot the original lacks", { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
      var opts = panel(g, 60, 280, 220, 150, "other templates", C.line);
      ["(S (SBAR) (S))", "(S (, ) (CC) (S))", "(S (FRAG) (,))"].forEach(function (str, i) {
        TX(opts, 170, 320 + i * 34, str, { "font-size": 13, fill: C.dim, "text-anchor": "middle", "font-family": "ui-monospace, monospace" });
      });
      var a1 = arrow(g, 220, 216, 220, 274, C.dim);
      var a2 = arrow(g, 300, 330, 314, 322, C.dim);
      var a3 = arrow(g, 550, 216, 550, 254, C.dim);
      var note = TX(g, 480, 452, "The 20 most frequent templates in PARANMT-50M give training pairs for each transformation \u2014 no hand-labeling needed.",
        { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
      note.setAttribute("opacity", 0);
      return {
        update: function (t) {
          s.setAttribute("opacity", seg(t, 0, 0.18));
          a3.setAttribute("opacity", seg(t, 0.12, 0.26));
          dial.setAttribute("opacity", seg(t, 0.2, 0.38));
          advp.setAttribute("opacity", seg(t, 0.4, 0.55));
          opts.setAttribute("opacity", seg(t, 0.5, 0.65));
          a1.setAttribute("opacity", seg(t, 0.35, 0.5));
          a2.setAttribute("opacity", seg(t, 0.45, 0.6));
          note.setAttribute("opacity", seg(t, 0.7, 0.88));
        }
      };
    });

  /* ============ step 3 - parse generator ============ */
  step("Templates fix only two levels \u2014 too coarse to decode from. A second, separately trained seq2seq model expands the template into a full target parse p2.",
    "Parse generator matches the requested template exactly 99.9% of the time.",
    function (g) {
      heading(g, "Parse generator: template \u2192 full target parse");
      var t = chip(g, 150, 280, 200, 48, T2, C.orange, 15);
      var gen = panel(g, 300, 210, 260, 140, "parse generator", C.line);
      TX(gen, 430, 262, "seq2seq + attention", { "font-size": 15, "font-weight": "600", fill: C.ink, "text-anchor": "middle" });
      TX(gen, 430, 286, "trained separately", { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
      var p1in = TX(gen, 430, 312, "also reads parse p1", { "font-size": 12.5, fill: C.sub, "text-anchor": "middle" });
      var out = panel(g, 620, 210, 290, 170, "target parse p2", C.teal);
      var words = P2.split(" ");
      TX(out, 765, 268, words.slice(0, 4).join(" "), { "font-size": 13.5, fill: C.ink, "text-anchor": "middle", "font-family": "ui-monospace, monospace" });
      TX(out, 765, 292, words.slice(4, 9).join(" "), { "font-size": 13.5, fill: C.ink, "text-anchor": "middle", "font-family": "ui-monospace, monospace" });
      TX(out, 765, 316, words.slice(9, 14).join(" "), { "font-size": 13.5, fill: C.ink, "text-anchor": "middle", "font-family": "ui-monospace, monospace" });
      TX(out, 765, 340, words.slice(14).join(" "), { "font-size": 13.5, fill: C.ink, "text-anchor": "middle", "font-family": "ui-monospace, monospace" });
      var stat = chip(g, 765, 410, 250, 38, "99.9% exact template match", C.teal, 13);
      var a1 = arrow(g, 254, 280, 296, 280, C.dim);
      var a2 = arrow(g, 564, 280, 614, 280, C.dim);
      var note = TX(g, 220, 430, "at test time this runs automatically:", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      var note2 = TX(g, 220, 452, "parse s1 \u2192 expand t2 \u2192 decode s2", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
      note.setAttribute("opacity", 0); note2.setAttribute("opacity", 0);
      return {
        update: function (tt) {
          t.setAttribute("opacity", seg(tt, 0, 0.16));
          a1.setAttribute("opacity", seg(tt, 0.1, 0.24));
          gen.setAttribute("opacity", seg(tt, 0.18, 0.34));
          p1in.setAttribute("opacity", seg(tt, 0.3, 0.42));
          a2.setAttribute("opacity", seg(tt, 0.38, 0.52));
          out.setAttribute("opacity", seg(tt, 0.46, 0.62));
          stat.setAttribute("opacity", seg(tt, 0.62, 0.76));
          note.setAttribute("opacity", seg(tt, 0.78, 0.9));
          note2.setAttribute("opacity", seg(tt, 0.82, 0.94));
        }
      };
    });

  /* ============ step 4 - SCPN decodes toward the tree ============ */
  step("SCPN is an encoder-decoder whose input at step t mixes attention over the sentence (a_t) with attention over the target parse (z_t); a copy mechanism emits input words verbatim.",
    "Decoder input: h_t = LSTM([w_{t-1}; a_t; z_t]) with bilinear attention scores u^T W v.",
    function (g) {
      heading(g, "Decode with attention to both the sentence and the target tree");
      var enc = panel(g, 50, 160, 250, 120, "BiLSTM encoder", C.blue);
      TX(enc, 175, 216, "input s1 (BPE subwords)", { "font-size": 13.5, fill: C.ink, "text-anchor": "middle" });
      TX(enc, 175, 240, "source parse p1 linearized", { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
      var dec = panel(g, 360, 150, 260, 150, "LSTM decoder", C.ink === "" ? C.line : "#3a4756");
      TX(dec, 490, 208, "h_t = LSTM([w_{t-1};", { "font-size": 15, "font-weight": "600", fill: C.ink, "text-anchor": "middle", "font-family": "ui-monospace, monospace" });
      TX(dec, 490, 230, "a_t; z_t])", { "font-size": 15, "font-weight": "600", fill: C.ink, "text-anchor": "middle", "font-family": "ui-monospace, monospace" });
      TX(dec, 490, 262, "2 layers + beam search", { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
      var at = chip(g, 175, 330, 220, 40, "a_t: attention over s1", C.blue, 13);
      var zt = chip(g, 175, 388, 220, 40, "z_t: attention over p2", C.orange, 13);
      var cp = chip(g, 175, 446, 220, 40, "copy: s1 words verbatim", C.teal, 13);
      var a1 = arrow(g, 304, 220, 356, 220, C.dim);
      var a2 = arrow(g, 288, 330, 400, 302, C.blue, "4 3");
      var a3 = arrow(g, 288, 388, 400, 302, C.orange, "4 3");
      var outp = panel(g, 500, 330, 410, 120, "generated paraphrase s2", C.teal);
      TX(outp, 705, 376, "By the way, you know, the star and director", { "font-size": 13.5, "font-weight": "600", fill: C.orange, "text-anchor": "middle" });
      var s2tx = TX(outp, 705, 396, "are the big problems", { "font-size": 13.5, "font-weight": "600", fill: C.orange, "text-anchor": "middle" });
      var pred2 = chip(outp, 705, 426, 350, 34, "classifier now predicts: positive \u2717 (true: negative)", C.red, 12);
      var a4 = arrow(g, 624, 304, 660, 326, C.dim);
      return {
        update: function (tt) {
          enc.setAttribute("opacity", seg(tt, 0, 0.14));
          a1.setAttribute("opacity", seg(tt, 0.1, 0.22));
          dec.setAttribute("opacity", seg(tt, 0.16, 0.3));
          at.setAttribute("opacity", seg(tt, 0.26, 0.38));
          a2.setAttribute("opacity", seg(tt, 0.3, 0.42));
          zt.setAttribute("opacity", seg(tt, 0.38, 0.5));
          a3.setAttribute("opacity", seg(tt, 0.42, 0.54));
          cp.setAttribute("opacity", seg(tt, 0.5, 0.62));
          outp.setAttribute("opacity", seg(tt, 0.58, 0.72));
          a4.setAttribute("opacity", seg(tt, 0.66, 0.78));
          s2tx.setAttribute("opacity", seg(tt, 0.62, 0.78));
          pred2.setAttribute("opacity", seg(tt, 0.78, 0.92));
        }
      };
    });

  /* ============ step 5 - filter, then measure ============ */
  step("Candidates are filtered for meaning (n-gram overlap, embedding similarity). On SST, SCPN breaks twice as many correct predictions as back-translation \u2014 and adding those paraphrases to training recovers robustness.",
    "SST dev: validity 77.1% crowd-rated; Dev Broken 41.8% (SCPN) vs 20.2% (NMT-BT) vs 31.4% after augmentation.",
    function (g) {
      heading(g, "Filter for meaning, then measure the damage");
      var f1 = chip(g, 240, 178, 230, 40, "n-gram overlap \u2265 0.5", C.teal, 13);
      var f2 = chip(g, 490, 178, 230, 40, "similarity \u2265 0.7", C.teal, 13);
      var val = TX(g, 720, 183, "validity: 77.1% (crowd)", { "font-size": 13.5, fill: C.sub });
      var rows = [
        ["NMT-BT (back-translation)", 20.2, C.blue],
        ["SCPN (controlled syntax)", 41.8, C.red],
        ["SCPN + augmentation", 31.4, C.orange]
      ];
      var bars = [];
      rows.forEach(function (r, i) {
        var y = 246 + i * 62;
        TX(g, 90, y, r[0], { "font-size": 14, fill: C.ink, "font-weight": "600" });
        var b = hbar(g, 360, y - 16, 420, 20, r[2]);
        var v = TX(g, 360 + 420 * (r[1] / 45) + 12, y, r[1].toFixed(1) + "%", { "font-size": 14, "font-weight": "700", fill: r[2] });
        v.setAttribute("opacity", 0);
        bars.push({ b: b, v: v, pct: r[1] });
      });
      var acc = TX(g, 90, 452, "Test accuracy stays 83.0% after augmentation \u2014 robustness is free.", { "font-size": 14, fill: C.sub });
      acc.setAttribute("opacity", 0);
      var ttl = TX(g, 360, 218, "% of correctly-classified dev examples broken", { "font-size": 12.5, fill: C.dim });
      return {
        update: function (tt) {
          f1.setAttribute("opacity", seg(tt, 0, 0.12));
          f2.setAttribute("opacity", seg(tt, 0.08, 0.2));
          val.setAttribute("opacity", seg(tt, 0.14, 0.26));
          ttl.setAttribute("opacity", seg(tt, 0.2, 0.3));
          bars.forEach(function (row, i) {
            var t0 = 0.26 + i * 0.14;
            row.b.set(row.pct / 45 * seg(tt, t0, t0 + 0.16));
            row.v.setAttribute("opacity", seg(tt, t0 + 0.12, t0 + 0.22));
          });
          acc.setAttribute("opacity", seg(tt, 0.74, 0.9));
        }
      };
    });

  /* ---------- mount ---------- */
  var DUR = 2600, HOLD = 500;

  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";

    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;" +
      "padding:14px 16px 12px;color:" + C.ink + ";font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;";
    el.appendChild(root);

    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    var defs = S("defs", null, svg);
    var mk = S("marker", { id: "pwaArr", viewBox: "0 0 10 10", refX: 9, refY: 5, markerWidth: 7, markerHeight: 7, orient: "auto-start-reverse" }, defs);
    S("path", { d: "M0 0 L10 5 L0 10 z", fill: C.dim }, mk);
    TX(svg, 40, 54, "Syntactically Controlled Paraphrase Networks", { "font-size": 30, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Iyyer et al., NAACL 2018 - template-controlled paraphrases break 41.8% of SST predictions (NMT-BT: 20.2%).",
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