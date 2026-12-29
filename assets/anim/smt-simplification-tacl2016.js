/* smt-simplification-tacl2016.js - step-by-step animation.
 * Paper: "Optimizing Statistical Machine Translation for Text Simplification"
 * Xu, Napoles, Pavlick, Chen, Callison-Burch. TACL 2016 (vol 4, pp 401-415).
 * FKBLEU + SARI metrics, PPDB rules, PRO tuning; 8 crowdsourced references.
 * Usage: PaperAnim.mount(document.getElementById('anim'))
 * Snapshots: ?step=N (1-based) on the anim-test harness.
 * Engine (S/TX/CARD/BAR/ARR/ph/step) shared with distilling-step-by-step-acl2023.js.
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
  function ph(t, a, b) { return ease(clamp((t - a) / (b - a), 0, 1)); }

  /* ---------- palette (same as the paper animations) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", grey: "#3d4956", purple: "#c084fc"
  };

  /* arrow with a proper head */
  function ARR(parent, x1, y1, x2, y2, color, w) {
    var g = S("g", {}, parent);
    S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: color, "stroke-width": w || 3, "stroke-linecap": "round" }, g);
    var ang = Math.atan2(y2 - y1, x2 - x1), L = 11, sp = 0.42;
    var p = [[x2, y2]];
    p.push([x2 - L * Math.cos(ang - sp), y2 - L * Math.sin(ang - sp)]);
    p.push([x2 - L * Math.cos(ang + sp), y2 + L * Math.sin(ang + sp) * -1]);
    var d = "M" + p[0][0].toFixed(1) + " " + p[0][1].toFixed(1) +
      " L" + p[1][0].toFixed(1) + " " + p[1][1].toFixed(1) +
      " L" + p[2][0].toFixed(1) + " " + p[2][1].toFixed(1) + " Z";
    S("path", { d: d, fill: color }, g);
    return g;
  }

  /* rounded card */
  function CARD(g, x, y, w, h, color) {
    return S("rect", { x: x, y: y, width: w, height: h, rx: 10, fill: "#131a22", stroke: color || C.line, "stroke-width": 1.5 }, g);
  }

  /* horizontal bar growing left to right */
  function BAR(g, x, y, wMax, h, color) {
    var r = S("rect", { x: x, y: y, width: 0, height: h, rx: 5, fill: color }, g);
    return {
      set: function (frac) { r.setAttribute("width", Math.max(0, wMax * frac).toFixed(1)); },
      el: r
    };
  }

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }
  /* ---- Scene 1: BLEU tuning collapses into copying ---- */
  function op(el, v) { el.setAttribute("opacity", v.toFixed(3)); }
  step(
    "Step 1: tuned on BLEU with 8 references, the same decoder learns to change NOTHING - the best BLEU output is the input itself.",
    "Step 1 of 5 — the metric decides what the system learns",
    function (g) {
      var inp = S("g", {}, g);
      CARD(inp, 60, 112, 840, 56, C.blue);
      TX(inp, 76, 134, "INPUT  (Normal Wikipedia)", { "font-size": 12, fill: C.dim });
      TX(inp, 76, 158, "About 95 species are currently accepted.", { "font-size": 17, fill: C.ink });

      var bleu = S("g", {}, g);
      CARD(bleu, 60, 192, 840, 56, C.red);
      TX(bleu, 76, 214, "TUNED ON BLEU  ->  BLEU 99.05", { "font-size": 12, fill: C.red });
      TX(bleu, 76, 238, "About 95 species are currently accepted.   (identical - zero edits)", { "font-size": 16, fill: C.ink });

      var sari = S("g", {}, g);
      CARD(sari, 60, 272, 840, 56, C.teal);
      TX(sari, 76, 294, "TUNED ON SARI  ->  SARI 37.91", { "font-size": 12, fill: C.teal });
      TX(sari, 76, 318, "About 95 species are now accepted.   (currently -> now)", { "font-size": 16, fill: C.ink });

      var note = TX(g, 60, 372, "BLEU never compares the output to the input, so copying the input scores highest.", { "font-size": 15, fill: C.sub });
      var note2 = TX(g, 60, 398, "Same decoder, same data, same tuning algorithm (PRO) - only the objective differs.", { "font-size": 15, fill: C.dim });
      return {
        update: function (t) {
          op(inp, ph(t, 0.02, 0.2));
          op(bleu, ph(t, 0.24, 0.46));
          op(sari, ph(t, 0.52, 0.74));
          op(note, ph(t, 0.76, 0.9));
          op(note2, ph(t, 0.86, 1.0));
        }
      };
    }
  );

  /* ---- Scene 2: FKBLEU = iBLEU x FKdiff ---- */
  step(
    "Step 2: FKBLEU multiplies reference-similarity (minus input-similarity) by a readability gate - an output must both match the references AND be easier to read.",
    "Step 2 of 5 — FKBLEU: similarity gated by readability",
    function (g) {
      var b1 = S("g", {}, g);
      CARD(b1, 60, 110, 410, 104, C.blue);
      TX(b1, 78, 136, "iBLEU(I, R, O)", { "font-size": 17, "font-weight": 800, fill: C.blue });
      TX(b1, 78, 162, "0.9 x BLEU(O,R)  -  0.1 x BLEU(O,I)", { "font-size": 15, fill: C.ink });
      TX(b1, 78, 190, "rewards references, punishes copying input", { "font-size": 13, fill: C.sub });

      var b2 = S("g", {}, g);
      CARD(b2, 490, 110, 410, 104, C.purple);
      TX(b2, 508, 136, "FKdiff(I, O)", { "font-size": 17, "font-weight": 800, fill: C.purple });
      TX(b2, 508, 162, "sigmoid( FK(O) - FK(I) )", { "font-size": 15, fill: C.ink });
      TX(b2, 508, 190, "readability gate: only if easier than input", { "font-size": 13, fill: C.sub });

      var times = TX(g, 472, 170, "x", { "font-size": 26, "font-weight": 800, fill: C.ink });
      var res = S("g", {}, g);
      CARD(res, 250, 240, 460, 50, C.teal);
      TX(res, 268, 272, "FKBLEU  =  iBLEU  x  FKdiff", { "font-size": 18, "font-weight": 800, fill: C.teal });

      var l1 = TX(g, 60, 350, "copy of the input:", { "font-size": 14, fill: C.sub });
      var bar1 = BAR(g, 250, 338, 420, 16, C.red); bar1.set(0);
      var v1 = TX(g, 680, 350, "~0  (iBLEU collapses)", { "font-size": 13, fill: C.red });
      var l2 = TX(g, 60, 400, "simpler AND readable:", { "font-size": 14, fill: C.sub });
      var bar2 = BAR(g, 250, 388, 420, 16, C.teal); bar2.set(0);
      var v2 = TX(g, 680, 400, "high  (both terms pass)", { "font-size": 13, fill: C.teal });
      return {
        update: function (t) {
          op(b1, ph(t, 0.04, 0.22));
          op(b2, ph(t, 0.24, 0.42));
          op(times, ph(t, 0.4, 0.5));
          op(res, ph(t, 0.48, 0.62));
          var f1 = ph(t, 0.64, 0.78), f2 = ph(t, 0.74, 0.92);
          op(l1, f1); op(v1, f1); bar1.set(0.12 * f1);
          op(l2, f2); op(v2, f2); bar2.set(0.8 * f2);
        }
      };
    }
  );

  /* ---- Scene 3: SARI scores add / keep / delete separately ---- */
  step(
    "Step 3: SARI averages F-score for ADDED n-grams, F-score for KEPT n-grams and precision for DELETED n-grams - so it separates outputs BLEU ties.",
    "Step 3 of 5 — SARI: additions, keeps and deletions",
    function (g) {
      var ex = S("g", {}, g);
      TX(ex, 60, 128, "INPUT:", { "font-size": 12, fill: C.dim });
      TX(ex, 130, 128, "About 95 species are currently accepted.", { "font-size": 15, fill: C.ink });
      TX(ex, 60, 156, "REFS (x8):", { "font-size": 12, fill: C.dim });
      TX(ex, 130, 156, "...are currently known. / ...are now accepted. / 95 species are now accepted.", { "font-size": 15, fill: C.sub });

      var t1 = S("g", {}, g);
      CARD(t1, 60, 180, 270, 76, C.teal);
      TX(t1, 74, 204, "ADD", { "font-size": 14, "font-weight": 800, fill: C.teal });
      TX(t1, 74, 226, "n-grams in output, not input:", { "font-size": 12.5, fill: C.sub });
      TX(t1, 74, 244, "rewarded iff a reference has them", { "font-size": 12.5, fill: C.sub });

      var t2 = S("g", {}, g);
      CARD(t2, 345, 180, 270, 76, C.orange);
      TX(t2, 359, 204, "KEEP", { "font-size": 14, "font-weight": 800, fill: C.orange });
      TX(t2, 359, 226, "input n-grams kept in output:", { "font-size": 12.5, fill: C.sub });
      TX(t2, 359, 244, "weighted by fraction of refs", { "font-size": 12.5, fill: C.sub });

      var t3 = S("g", {}, g);
      CARD(t3, 630, 180, 270, 76, C.blue);
      TX(t3, 644, 204, "DELETE", { "font-size": 14, "font-weight": 800, fill: C.blue });
      TX(t3, 644, 226, "input n-grams dropped:", { "font-size": 12.5, fill: C.sub });
      TX(t3, 644, 244, "precision only - over-deleting hurts", { "font-size": 12.5, fill: C.sub });

      var o2 = S("g", {}, g);
      TX(o2, 60, 306, "OUTPUT-2:", { "font-size": 12, fill: C.dim });
      TX(o2, 160, 306, "About 95 species are now agreed.", { "font-size": 15, fill: C.ink });
      TX(o2, 560, 306, "SARI 0.7594", { "font-size": 16, "font-weight": 800, fill: C.teal });
      var o3 = S("g", {}, g);
      TX(o3, 60, 342, "OUTPUT-3:", { "font-size": 12, fill: C.dim });
      TX(o3, 160, 342, "About 95 species are currently agreed.", { "font-size": 15, fill: C.ink });
      TX(o3, 560, 342, "SARI 0.5890", { "font-size": 16, "font-weight": 800, fill: C.orange });

      var tie = S("g", {}, g);
      CARD(tie, 60, 370, 840, 44, C.line);
      TX(tie, 76, 398, "BLEU ties them (0.6435 each) - but OUTPUT-3 kept \"currently\", a word both refs dropped.", { "font-size": 14.5, fill: C.sub });
      return {
        update: function (t) {
          op(ex, ph(t, 0.02, 0.16));
          op(t1, ph(t, 0.18, 0.3));
          op(t2, ph(t, 0.28, 0.4));
          op(t3, ph(t, 0.38, 0.5));
          op(o2, ph(t, 0.54, 0.68));
          op(o3, ph(t, 0.64, 0.78));
          op(tie, ph(t, 0.8, 0.96));
        }
      };
    }
  );

  /* ---- Scene 4: the pipeline - PPDB + features + PRO ---- */
  step(
    "Step 4: the system itself - Joshua SBMT decoding PPDB's 220M paraphrase rules with 42 features per rule, weights tuned by PRO toward the chosen objective.",
    "Step 4 of 5 — paraphrase rules + simplification features + PRO tuning",
    function (g) {
      var pp = S("g", {}, g);
      CARD(pp, 60, 108, 400, 92, C.purple);
      TX(pp, 76, 132, "PPDB paraphrase database", { "font-size": 15, "font-weight": 800, fill: C.purple });
      TX(pp, 76, 154, "220M+ rules: 8M lexical / 73M phrasal / 140M syntactic", { "font-size": 12.5, fill: C.sub });
      TX(pp, 76, 172, "from 106M sentence pairs - ~1000x Wikipedia pairs", { "font-size": 12.5, fill: C.sub });
      TX(pp, 76, 190, "(e.g. 214 paraphrases for \"ancient\")", { "font-size": 12.5, fill: C.dim });

      var ft = S("g", {}, g);
      CARD(ft, 500, 108, 400, 92, C.orange);
      TX(ft, 516, 132, "42 features per rule", { "font-size": 15, "font-weight": 800, fill: C.orange });
      TX(ft, 516, 154, "33 from PPDB 1.0  +  9 new simplification feats", { "font-size": 12.5, fill: C.sub });
      TX(ft, 516, 172, "syllables, lengths, Gigaword + Simple-Wiki LMs,", { "font-size": 12.5, fill: C.sub });
      TX(ft, 516, 190, "fraction of common English words (both sides)", { "font-size": 12.5, fill: C.sub });

      var dec = S("g", {}, g);
      CARD(dec, 280, 244, 400, 56, C.teal);
      TX(dec, 298, 268, "Joshua SBMT decoder", { "font-size": 15, "font-weight": 800, fill: C.teal });
      TX(dec, 298, 288, "score = w . phi(i, j) per paraphrase rule", { "font-size": 12.5, fill: C.sub });

      var pro = S("g", {}, g);
      CARD(pro, 60, 344, 400, 88, C.blue);
      TX(pro, 76, 368, "PRO tuning (pairwise ranking)", { "font-size": 15, "font-weight": 800, fill: C.blue });
      TX(pro, 76, 390, "objective:  BLEU  |  FKBLEU  |  SARI", { "font-size": 13, fill: C.ink });
      TX(pro, 76, 410, "2000 sentences -> resample, rank, update w", { "font-size": 12.5, fill: C.sub });

      var ev = S("g", {}, g);
      CARD(ev, 500, 344, 400, 88, C.grey);
      TX(ev, 516, 368, "Evaluation set", { "font-size": 15, "font-weight": 800, fill: C.ink });
      TX(ev, 516, 390, "8 crowdsourced refs x 2350 sentences", { "font-size": 12.5, fill: C.sub });
      TX(ev, 516, 410, "350 held out for evaluation", { "font-size": 12.5, fill: C.sub });

      var a1 = ARR(g, 260, 204, 380, 240, C.purple, 2.5);
      var a2 = ARR(g, 700, 204, 580, 240, C.orange, 2.5);
      var a3 = ARR(g, 260, 388, 340, 304, C.blue, 2.5);
      var a4 = ARR(g, 680, 300, 700, 340, C.teal, 2.5);
      var lab = TX(g, 300, 336, "weights w", { "font-size": 12, fill: C.blue });
      return {
        update: function (t) {
          op(pp, ph(t, 0.02, 0.16));
          op(ft, ph(t, 0.14, 0.28));
          op(dec, ph(t, 0.3, 0.44));
          op(a1, ph(t, 0.2, 0.3)); op(a2, ph(t, 0.28, 0.38));
          op(pro, ph(t, 0.48, 0.64));
          op(ev, ph(t, 0.56, 0.7));
          op(a3, ph(t, 0.62, 0.74)); op(a4, ph(t, 0.7, 0.8));
          op(lab, ph(t, 0.76, 0.88));
        }
      };
    }
  );

  /* ---- Scene 5: SARI ranks systems exactly like humans ---- */
  step(
    "Step 5: on the held-out 350 sentences, SARI ranks all 5 systems and 3 human references in the same order humans judge them - at 0.155 ms per sentence.",
    "Step 5 of 5 — the payoff: SARI matches human assessment",
    function (g) {
      var rows = [
        ["Mechanical Turk refs", 43.71, C.teal],
        ["Simple Wikipedia", 38.42, C.teal],
        ["SBMT + SARI", 37.91, C.teal],
        ["SBMT + FKBLEU", 34.18, C.orange],
        ["PBMT-R (Wubben 2012)", 33.77, C.orange],
        ["SBMT + BLEU (=input)", 26.05, C.red]
      ];
      var els = [];
      for (var i = 0; i < rows.length; i++) {
        var y = 118 + i * 46;
        var lab = TX(g, 60, y + 18, rows[i][0], { "font-size": 14, fill: C.sub });
        var bar = BAR(g, 260, y, 300, 22, rows[i][2]); bar.set(0);
        var val = TX(g, 572, y + 17, rows[i][1].toFixed(2), { "font-size": 14, "font-weight": 700, fill: C.ink, opacity: 0 });
        els.push([lab, bar, val, rows[i][1] / 50]);
      }
      var note = S("g", {}, g);
      CARD(note, 60, 408, 840, 62, C.line);
      TX(note, 76, 432, "Human check: SBMT+SARI beats PBMT-R on Grammar 3.50 vs 3.18, Meaning 3.16 vs 2.83,", { "font-size": 14, fill: C.ink });
      TX(note, 76, 454, "Simplicity+ 0.65 vs 0.47.  Spearman vs human Simplicity+: SARI 0.343 vs BLEU 0.111.", { "font-size": 14, fill: C.sub });
      return {
        update: function (t) {
          for (var i = 0; i < els.length; i++) {
            var f = ph(t, 0.04 + i * 0.1, 0.16 + i * 0.1);
            els[i][1].set(els[i][3] * f);
            op(els[i][0], f);
            op(els[i][2], ph(t, 0.14 + i * 0.1, 0.24 + i * 0.1));
          }
          op(note, ph(t, 0.72, 0.92));
        }
      };
    }
  );

  var DUR = 2600, HOLD = 500; /* ms per step, pause between steps */

  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";

    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;" +
      "padding:14px 16px 12px;color:" + C.ink + ";font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;";
    el.appendChild(root);

    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "Tune Simplification with SARI, not BLEU", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "The same SMT decoder - only the tuning objective changes: FKBLEU, then SARI.", { "font-size": 17, fill: C.sub });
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