/* BLEU & ROUGE — n-gram overlap metrics. Animated foundations explainer.
 * PaperAward site. Vanilla JS + inline SVG, no libraries. Same engine/style as
 * assets/anim/f-attention.js.
 * Usage: <script src="assets/anim/f-bleu-rouge.js"></script>
 *        PaperAnim.mount(document.getElementById('stage'));
 * Optional: ?step=N (1-based) opens paused on that step.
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

  /* ---------- palette (same as the paper animations) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", grey: "#3d4956", purple: "#c084fc"
  };

  function makeCounters(parent, defs) {
    var bigs = [], i;
    for (i = 0; i < defs.length; i++) {
      bigs.push(TX(parent, defs[i].x, 442, "", {
        "font-size": defs[i].fs || 40, "font-weight": 800, fill: defs[i].c, "text-anchor": "middle"
      }));
      TX(parent, defs[i].x, 468, defs[i].label, { "font-size": 15, "text-anchor": "middle", fill: C.dim });
    }
    return {
      set: function (vals) { for (var i = 0; i < bigs.length; i++) bigs[i].textContent = vals[i]; }
    };
  }

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  var MONO = "ui-monospace,SFMono-Regular,Menlo,monospace";

  /* shared toy sentence tokens */
  var REF = ["the", "cat", "is", "on", "the", "mat"];
  var CAND = ["the", "cat", "sat", "on", "the", "mat"];

  /* token box row helper: returns group of boxes, matched set colors */
  function tokenRow(g, x0, y, toks, w, h, gap, colorFn) {
    var i;
    for (i = 0; i < toks.length; i++) {
      var col = colorFn ? colorFn(toks[i], i) : { fill: "#1a222c", stroke: C.grey };
      S("rect", { x: x0 + i * (w + gap), y: y, width: w, height: h, rx: 8, fill: col.fill, stroke: col.stroke, "stroke-width": 2 }, g);
      TX(g, x0 + i * (w + gap) + w / 2, y + h / 2 + 6, toks[i], { "font-size": 16, fill: col.text || C.ink, "text-anchor": "middle", "font-family": MONO });
    }
  }

  /* ---------- scene 1 — clipped unigram matching ---------- */
  step("Scene 1 — BLEU's raw material: for every candidate n-gram, count how many times the reference contains it (clipped). Unigrams: 'sat' matches nothing, the other 5 do — 5/6.",
    "Clipping stops 'the the the the…' from scoring perfect unigram precision.",
    function (g) {
      TX(g, 40, 128, "match each candidate word against the reference", { "font-size": 17, fill: C.ink, "font-weight": 700 });
      var W = 70, H = 44, GAP = 12, X0 = 150;
      TX(g, 40, 182, "reference", { "font-size": 15, fill: C.teal, "font-family": MONO });
      tokenRow(g, X0, 160, REF, W, H, GAP, function (t) { return { fill: "#12241f", stroke: C.teal, text: C.teal }; });
      TX(g, 40, 282, "candidate", { "font-size": 15, fill: C.blue, "font-family": MONO });
      var gHit = S("g", { opacity: 0 }, g);
      tokenRow(g, X0, 260, CAND, W, H, GAP, function (t, i) {
        if (t === "sat") return { fill: "#2a1520", stroke: C.red, text: C.red };
        return { fill: "#13202e", stroke: C.blue, text: C.blue };
      });
      TX(gHit, X0 + 2 * (W + GAP) + W / 2, 330, "'sat' matches nothing", { "font-size": 14, fill: C.red, "text-anchor": "middle", "font-family": MONO });
      var gCnt = S("g", { opacity: 0 }, g);
      TX(gCnt, 40, 372, "5 of 6 candidate unigrams appear in the reference  →  p1 = 5/6 = 0.833", { "font-size": 16, fill: C.ink, "font-family": MONO });
      var cnt = makeCounters(gCnt, [
        { x: 180, label: "candidate words", c: C.blue },
        { x: 480, label: "matched (clipped)", c: C.teal },
        { x: 780, label: "unigram precision p1", c: C.orange }
      ]);
      cnt.set(["6", "5", "0.833"]);
      return {
        update: function (t) {
          var p = ease(t);
          gHit.setAttribute("opacity", clamp(p * 2 - 0.6, 0, 1));
          gCnt.setAttribute("opacity", clamp(p * 2 - 1.2, 0, 1));
        }
      };
    });

  /* ---------- scene 2 — precisions n=1..4 and the geometric mean ---------- */
  step("Scene 2 — repeat for n-grams of every length: p1 = 0.833, p2 = 3/5, p3 = 1/4, p4 = 0. One zero kills the raw geometric mean, so BLEU smooths (floor 0.01) — BLEU = 0.188 here.",
    "A geometric mean punishes any zero: the chain must hold at every length.",
    function (g) {
      TX(g, 40, 128, "clipped precision at every n-gram length", { "font-size": 17, fill: C.ink, "font-weight": 700 });
      var rows = [
        { n: "unigrams  n=1", p: 0.833, frac: "5/6", col: C.teal },
        { n: "bigrams   n=2", p: 0.6, frac: "3/5", col: C.blue },
        { n: "trigrams  n=3", p: 0.25, frac: "1/4", col: C.purple },
        { n: "4-grams   n=4", p: 0, frac: "0/3", col: C.red }
      ];
      var gBars = S("g", { opacity: 0 }, g), i;
      for (i = 0; i < rows.length; i++) {
        var y = 156 + i * 46, r = rows[i];
        TX(gBars, 60, y + 20, r.n, { "font-size": 15, fill: C.sub, "font-family": MONO });
        S("rect", { x: 250, y: y, width: 480, height: 28, rx: 6, fill: "#161d26" }, gBars);
        if (r.p > 0) S("rect", { x: 250, y: y, width: 480 * r.p, height: 28, rx: 6, fill: r.col, opacity: 0.85 }, gBars);
        else TX(gBars, 262, y + 20, "0 — nothing matched", { "font-size": 14, fill: C.red, "font-family": MONO });
        TX(gBars, 750, y + 20, r.frac + " = " + r.p, { "font-size": 15, fill: r.col, "font-family": MONO });
      }
      var gGeo = S("g", { opacity: 0 }, g);
      TX(gGeo, 60, 366, "geo-mean(smoothed) = exp(mean(ln[0.833, 0.6, 0.25, 0.01])) = 0.188", { "font-size": 16, fill: C.ink, "font-family": MONO });
      TX(gGeo, 60, 392, "one zero would drag the whole product to 0 — the 0.01 floor is what lets it live.", { "font-size": 15, fill: C.sub });
      var cnt = makeCounters(gGeo, [
        { x: 180, label: "raw geometric mean", c: C.red },
        { x: 480, label: "smoothing floor", c: C.orange },
        { x: 780, label: "BLEU (smoothed, BP=1)", c: C.teal }
      ]);
      cnt.set(["0", "0.01", "0.188"]);
      return {
        update: function (t) {
          var p = ease(t);
          gBars.setAttribute("opacity", clamp(p * 1.6, 0, 1));
          gGeo.setAttribute("opacity", clamp(p * 1.6 - 0.7, 0, 1));
        }
      };
    });
  /* ---------- scene 3 — brevity penalty ---------- */
  step("Scene 3 — a lazy system can win by outputting little. The brevity penalty shrinks the score when the candidate is shorter than the reference: 3 words vs 6 → BP = exp(1 − 6/3) = 0.368.",
    "Length alone cannot buy a high BLEU: short outputs are shrunk, long ones are not rewarded.",
    function (g) {
      TX(g, 40, 128, "short outputs get shrunk: the brevity penalty", { "font-size": 17, fill: C.ink, "font-weight": 700 });
      var W = 70, H = 44, GAP = 12, X0 = 150;
      TX(g, 40, 182, "reference", { "font-size": 15, fill: C.teal, "font-family": MONO });
      tokenRow(g, X0, 160, REF, W, H, GAP, function () { return { fill: "#12241f", stroke: C.teal, text: C.teal }; });
      TX(g, 40, 282, "short cand", { "font-size": 15, fill: C.blue, "font-family": MONO });
      tokenRow(g, X0, 260, ["the", "cat", "sat"], W, H, GAP, function () { return { fill: "#13202e", stroke: C.blue, text: C.blue }; });
      S("line", { x1: X0 + 3 * (W + GAP), y1: 250, x2: X0 + 3 * (W + GAP), y2: 320, stroke: C.red, "stroke-width": 2, "stroke-dasharray": "5 4" }, g);
      TX(g, X0 + 3 * (W + GAP) + 16, 292, "3 missing words", { "font-size": 14, fill: C.red, "font-family": MONO });
      var gBp = S("g", { opacity: 0 }, g);
      TX(gBp, 60, 360, "BP = exp(1 − r/c) = exp(1 − 6/3) = exp(−1) = 0.368", { "font-size": 16, fill: C.ink, "font-family": MONO });
      TX(gBp, 60, 388, "BLEU = BP × geo-mean — here 0.368 × 0.188 would be 0.069.", { "font-size": 15, fill: C.sub });
      var cnt = makeCounters(gBp, [
        { x: 180, label: "reference words", c: C.teal },
        { x: 480, label: "candidate words", c: C.blue },
        { x: 780, label: "brevity penalty", c: C.red }
      ]);
      cnt.set(["6", "3", "0.368"]);
      return {
        update: function (t) { gBp.setAttribute("opacity", clamp(ease(t) * 1.6 - 0.4, 0, 1)); }
      };
    });

  /* ---------- scene 4 — ROUGE flips to recall ---------- */
  step("Scene 4 — ROUGE asks the mirror question: of the REFERENCE n-grams, how many did we capture? ROUGE-1 recall = 5/6 = 0.833; ROUGE-L uses the longest common subsequence 'the cat on the mat' (5).",
    "Summaries are graded on recall — cover the reference — not on how much extra you wrote.",
    function (g) {
      TX(g, 40, 128, "ROUGE: recall against the reference, not precision", { "font-size": 17, fill: C.ink, "font-weight": 700 });
      var W = 70, H = 44, GAP = 12, X0 = 150;
      TX(g, 40, 182, "reference", { "font-size": 15, fill: C.teal, "font-family": MONO });
      tokenRow(g, X0, 160, REF, W, H, GAP, function (t, i) {
        if (t === "is") return { fill: "#2a1520", stroke: C.red, text: C.red };
        return { fill: "#12241f", stroke: C.teal, text: C.teal };
      });
      var gMiss = S("g", { opacity: 0 }, g);
      TX(gMiss, X0 + 2 * (W + GAP) + W / 2, 232, "'is' missed", { "font-size": 14, fill: C.red, "text-anchor": "middle", "font-family": MONO });
      var gR = S("g", { opacity: 0 }, g);
      TX(gR, 60, 296, "ROUGE-1 recall = matched reference unigrams / 6 = 5/6 = 0.833", { "font-size": 16, fill: C.ink, "font-family": MONO });
      TX(gR, 60, 326, "ROUGE-L: LCS = 'the cat on the mat' (5) → R = P = 5/6 → F1 = 0.833", { "font-size": 16, fill: C.ink, "font-family": MONO });
      TX(gR, 60, 368, "BLEU guards precision (don't write junk); ROUGE guards recall (don't miss the point).", { "font-size": 15, fill: C.sub });
      var cnt = makeCounters(gR, [
        { x: 180, label: "ROUGE-1 recall", c: C.teal },
        { x: 480, label: "ROUGE-L F1", c: C.purple },
        { x: 780, label: "direction", c: C.orange }
      ]);
      cnt.set(["0.833", "0.833", "recall"]);
      return {
        update: function (t) {
          var p = ease(t);
          gMiss.setAttribute("opacity", clamp(p * 2 - 0.6, 0, 1));
          gR.setAttribute("opacity", clamp(p * 2 - 1.1, 0, 1));
        }
      };
    });

  /* ---------- timing + mount ---------- */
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
    TX(svg, 40, 54, "BLEU & ROUGE: scored by n-gram overlap", { "font-size": 30, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Count clipped n-grams against the reference, average the precisions — ROUGE flips to recall.", { "font-size": 17, fill: C.sub });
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