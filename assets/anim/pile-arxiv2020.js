/* The Pile (arXiv 2020) — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/pile-arxiv2020.js"></script>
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

  /* ---------- palette (shared with the other PaperAward anims) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", purple: "#c084fc", panel: "#141b23"
  };

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  function legend(parent, items, y) {
    var x = 40, i, it;
    for (i = 0; i < items.length; i++) {
      it = items[i];
      S("rect", { x: x, y: y - 11, width: 13, height: 13, rx: 3, fill: it.c }, parent);
      TX(parent, x + 19, y, it.label, { "font-size": 15 });
      x += 19 + it.label.length * 7.6 + 26;
    }
  }
  function makeCounters(parent, defs) {
    var bigs = [], i;
    for (i = 0; i < defs.length; i++) {
      bigs.push(TX(parent, defs[i].x, 442, "", {
        "font-size": 40, "font-weight": 800, fill: defs[i].c, "text-anchor": "middle"
      }));
      TX(parent, defs[i].x, 468, defs[i].label, { "font-size": 15, "text-anchor": "middle", fill: C.dim });
    }
    return {
      set: function (vals) { for (var i = 0; i < bigs.length; i++) bigs[i].textContent = vals[i]; },
      hide: function (v) { for (var i = 0; i < bigs.length; i++) bigs[i].setAttribute("opacity", v); }
    };
  }
  function panel(g, x, y, w, h, title, tc) {
    S("rect", { x: x, y: y, width: w, height: h, rx: 12, fill: C.panel, stroke: C.line }, g);
    TX(g, x + 20, y + 30, title, { "font-size": 19, "font-weight": 700, fill: tc || C.ink });
  }
  function arrow(g, x1, y1, x2, y2, color) {
    S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: color || C.dim, "stroke-width": 2 }, g);
    var a = Math.atan2(y2 - y1, x2 - x1);
    S("path", {
      d: "M " + x2 + " " + y2 + " L " + (x2 - 9 * Math.cos(a - 0.4)) + " " + (y2 - 9 * Math.sin(a - 0.4)) +
         " L " + (x2 - 9 * Math.cos(a + 0.4)) + " " + (y2 - 9 * Math.sin(a + 0.4)) + " Z",
      fill: color || C.dim
    }, g);
  }
  function box(g, x, y, w, h, str, color, fs) {
    var r = S("rect", { x: x, y: y, width: w, height: h, rx: 9, fill: "none", stroke: color || C.line, "stroke-width": 1.8 }, g);
    TX(g, x + w / 2, y + h / 2 + 5, str, { "font-size": fs || 14, fill: color || C.ink, "text-anchor": "middle" });
    return r;
  }
  function polyline(g, pts, color, wdt) {
    return S("polyline", { points: pts.join(" "), fill: "none", stroke: color, "stroke-width": wdt || 2.4 }, g);
  }
  function vbar(g, x, base, w, val, maxv, maxh, color) {
    var h = Math.max(2, val / maxv * maxh);
    S("rect", { x: x, y: base - h, width: w, height: h, rx: 4, fill: color, opacity: 0.9 }, g);
    return base - h;
  }

  /* ---------- scene 1: zero-shot weak spots ---------- */
  step("GPT-3 was never trained on the Pile, yet its zero-shot quality varies wildly by domain: near 0.6 BPB on web prose, over 2 on mathematics. The missing domains are exactly what a diverse mix supplies.",
    "Untuned GPT-3: 0.60 BPB on Wikipedia vs 2.02 on DM Math",
    function (g) {
      panel(g, 40, 110, 880, 300, "Zero-shot GPT-3 (davinci) BPB on Pile components", C.blue);
      var rows = [
        ["Github", 0.5635, C.teal],
        ["Wikipedia (en)", 0.5953, C.teal],
        ["ArXiv", 0.7702, C.orange],
        ["DM Mathematics", 2.0228, C.red]
      ];
      var bars = [], i, y = 175, r;
      for (i = 0; i < rows.length; i++) {
        r = rows[i];
        TX(g, 60, y + 5, r[0], { "font-size": 15, fill: C.sub });
        bars.push(S("rect", { x: 260, y: y - 12, width: 0, height: 22, rx: 4, fill: r[2], opacity: 0.9 }, g));
        TX(g, 260 + r[1] / 2.0228 * 560 + 10, y + 5, r[1].toFixed(4), { "font-size": 14, fill: r[2] });
        y += 52;
      }
      TX(g, 260, y + 6, "bits per UTF-8 byte, lower is better", { "font-size": 13, fill: C.dim });
      return {
        update: function (t) {
          for (var i = 0; i < rows.length; i++) {
            var w = rows[i][1] / 2.0228 * 560 * ease(clamp(t * 1.6 - i * 0.12, 0, 1));
            bars[i].setAttribute("width", w.toFixed(1));
          }
        }
      };
    });

  /* ---------- scene 2: mixing 22 subsets ---------- */
  step("The Pile weights every subset: Pile-CC takes 18.11% of bytes, PubMed Central 14.40%, Books3 12.07%. High-quality subsets repeat up to 3 epochs per pass, lifting 825.18 GiB of raw text into 1254.20 GiB of seen text.",
    "22 subsets, weighted and repeated: 825.18 GiB raw, 1254.20 GiB seen",
    function (g) {
      panel(g, 40, 110, 880, 300, "Raw size vs effective size (GiB), selected subsets", C.purple);
      var rows = [
        ["Pile-CC", 227.12, 227.12],
        ["PubMed Central", 90.27, 180.55],
        ["Books3", 100.96, 151.44],
        ["OpenWebText2", 62.77, 125.54],
        ["Wikipedia x3", 6.38, 19.13]
      ];
      var base = 350, i, x = 100, tops = [];
      for (i = 0; i < rows.length; i++) {
        var t1 = vbar(g, x, base, 42, rows[i][1], 227.12, 180, C.dim);
        var t2 = vbar(g, x + 48, base, 42, rows[i][2], 227.12, 180, C.teal);
        TX(g, x + 45, base + 22, rows[i][0], { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
        TX(g, x + 21, t1 - 8, String(rows[i][1]), { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
        TX(g, x + 69, t2 - 8, String(rows[i][2]), { "font-size": 12, fill: C.teal, "text-anchor": "middle" });
        x += 160;
      }
      legend(g, [{ c: C.dim, label: "raw" }, { c: C.teal, label: "effective (after epochs)" }], 395);
      var ctr = makeCounters(g, [
        { x: 300, c: C.sub, label: "raw GiB" },
        { x: 660, c: C.teal, label: "effective GiB (seen)" }
      ]);
      return {
        update: function (t) {
          if (t > 0.75) { ctr.hide(1); ctr.set(["825.18", "1254.20"]); } else ctr.hide(0);
        }
      };
    });

  /* ---------- scene 3: the BPB yardstick ---------- */
  step("Perplexity depends on the tokenizer, so the paper converts loss into bits per UTF-8 byte: BPB = (LT/LB) · ℓ / ln 2. Over the Pile the token-to-byte ratio is 0.29335 GPT-2 tokens per byte, making every component comparable.",
    "BPB = (LT/LB) · ℓ / ln 2 — tokenizer-invariant loss",
    function (g) {
      panel(g, 40, 120, 880, 250, "One yardstick for every subset", C.orange);
      TX(g, 480, 215, "BPB  =  (L_T / L_B) · ℓ / ln 2", { "font-size": 30, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
      TX(g, 480, 262, "ℓ = per-token loss (nats) · L_T = tokens · L_B = UTF-8 bytes", { "font-size": 15, fill: C.sub, "text-anchor": "middle" });
      TX(g, 480, 300, "same loss, different tokenizer  →  same BPB", { "font-size": 15, fill: C.teal, "text-anchor": "middle" });
      var ctr = makeCounters(g, [{ x: 480, c: C.orange, label: "GPT-2 tokens per byte over the Pile" }]);
      return {
        update: function (t) {
          if (t > 0.6) { ctr.hide(1); ctr.set(["0.29335"]); } else ctr.hide(0);
        }
      };
    });

  /* ---------- scene 4: zero-shot scaling law ---------- */
  step("Plot BPB against model size, GPT-2 and GPT-3 zero-shot scores fall on a single line: slope -0.1674, intercept 2.5516. The power law shows no diminishing returns before any Pile training.",
    "One power law from GPT-2 to GPT-3, zero-shot (slope -0.1674)",
    function (g) {
      panel(g, 40, 110, 880, 270, "BPB on the Pile vs model family (zero-shot)", C.teal);
      var vals = [1.2253, 1.0928, 1.0828, 1.0468, 0.9631, 0.8718, 0.7980, 0.7177];
      var names = ["G2 S", "G2 M", "G2 L", "G2 XL", "ada", "babbage", "curie", "davinci"];
      var pts = [], i, x, y;
      for (i = 0; i < vals.length; i++) {
        x = 120 + i * 96;
        y = 330 - (vals[i] - 0.7) / 0.55 * 170;
        pts.push(x + "," + y.toFixed(1));
        TX(g, x, 358, names[i], { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
      }
      var line = polyline(g, pts, C.teal, 2.6);
      for (i = 0; i < vals.length; i++) {
        x = 120 + i * 96;
        y = 330 - (vals[i] - 0.7) / 0.55 * 170;
        S("circle", { cx: x, cy: y.toFixed(1), r: 5, fill: i < 4 ? C.blue : C.teal }, g);
      }
      TX(g, 700, 150, "slope -0.1674", { "font-size": 14, fill: C.sub });
      TX(g, 700, 172, "intercept 2.5516", { "font-size": 14, fill: C.sub });
      TX(g, 70, 150, "BPB", { "font-size": 13, fill: C.dim });
      TX(g, 70, 335, "0.70", { "font-size": 12, fill: C.dim });
      TX(g, 70, 165, "1.25", { "font-size": 12, fill: C.dim });
      var ctr = makeCounters(g, [{ x: 480, c: C.teal, label: "GPT-3 davinci BPB on the whole Pile" }]);
      return {
        update: function (t) {
          line.setAttribute("opacity", ease(clamp(t * 1.4, 0, 1)).toFixed(2));
          if (t > 0.8) { ctr.hide(1); ctr.set(["0.7177"]); } else ctr.hide(0);
        }
      };
    });

  /* ---------- scene 5: size-controlled training ---------- */
  step("Three architecturally identical 1.3B models, each trained on 40 GB after decontamination: the Pile, CC-100 (en) and raw CC. Size cannot explain the gap — the mix wins on Pile BPB and on WikiText.",
    "Equal 40 GB, equal 1.3B params: data alone decides",
    function (g) {
      panel(g, 40, 110, 430, 280, "Pile test BPB (40 GB)", C.blue);
      var a = [["Pile", 0.9433, C.teal], ["CC-100", 1.3293, C.red], ["Raw CC", 1.1275, C.orange]];
      var i, x = 90;
      for (i = 0; i < 3; i++) {
        var ty = vbar(g, x, 350, 70, a[i][1], 1.4, 170, a[i][2]);
        TX(g, x + 35, 372, a[i][0], { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
        TX(g, x + 35, ty - 8, a[i][1].toFixed(4), { "font-size": 13, fill: a[i][2], "text-anchor": "middle" });
        x += 115;
      }
      panel(g, 500, 110, 420, 280, "WikiText perplexity", C.purple);
      var b = [["Pile", 5.59, C.teal], ["CC-100", 8.27, C.red], ["Raw CC", 11.75, C.orange]];
      x = 550;
      for (i = 0; i < 3; i++) {
        var ty2 = vbar(g, x, 350, 70, b[i][1], 12, 170, b[i][2]);
        TX(g, x + 35, 372, b[i][0], { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
        TX(g, x + 35, ty2 - 8, String(b[i][1]), { "font-size": 13, fill: b[i][2], "text-anchor": "middle" });
        x += 115;
      }
      var ctr = makeCounters(g, [{ x: 255, c: C.teal, label: "Pile test BPB vs 1.3293 CC-100" }]);
      return {
        update: function (t) {
          if (t > 0.7) { ctr.hide(1); ctr.set(["0.9433"]); } else ctr.hide(0);
        }
      };
    });

  /* ---------- scene 6: headline result ---------- */
  step("On every held-out component the Pile-trained model wins, and by the widest margins exactly where crawls are blind: mathematics, multilingual parliament text, code. LAMBADA accuracy also edges up to 50.1.",
    "Pile model beats CC-100 on all 22 components (Table 4)",
    function (g) {
      panel(g, 40, 110, 880, 300, "BPB by component: Pile-trained vs CC-100-trained (1.3B, 40 GB)", C.red);
      var rows = [["ArXiv", 0.7945, 1.8159], ["Github", 0.5597, 1.6509], ["DM Mathematics", 1.5206, 3.1774]];
      var i, x = 150;
      for (i = 0; i < 3; i++) {
        var t1 = vbar(g, x, 360, 60, rows[i][1], 3.2, 180, C.teal);
        var t2 = vbar(g, x + 68, 360, 60, rows[i][2], 3.2, 180, C.red);
        TX(g, x + 64, 382, rows[i][0], { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
        TX(g, x + 30, t1 - 8, rows[i][1].toFixed(4), { "font-size": 12, fill: C.teal, "text-anchor": "middle" });
        TX(g, x + 98, t2 - 8, rows[i][2].toFixed(4), { "font-size": 12, fill: C.red, "text-anchor": "middle" });
        x += 260;
      }
      legend(g, [{ c: C.teal, label: "trained on the Pile" }, { c: C.red, label: "trained on CC-100 (en)" }], 400);
      var ctr = makeCounters(g, [{ x: 480, c: C.teal, label: "held-out components won" }]);
      return {
        update: function (t) {
          if (t > 0.7) { ctr.hide(1); ctr.set(["22 / 22"]); } else ctr.hide(0);
        }
      };
    });

  /* ---------- mount / playback ---------- */
  function mount(el) {
    if (!el) return;
    if (el._pwaDestroy) el._pwaDestroy();
    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border-radius:14px;padding:14px 14px 10px;font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;color:" + C.ink + ";";
    el.appendChild(root);
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;background:" + C.bg + ";border-radius:10px;" }, root);
    TX(svg, 40, 54, "The Pile: diversity as a training corpus", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "825 GiB of 22 weighted subsets beats raw and filtered Common Crawl at equal size", { "font-size": 17, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 16, fill: C.dim });
    var stage = S("g", {}, svg);
    var scenes = STEPS.map(function (s) {
      var g = S("g", { display: "none" }, stage);
      var api = s.build(g, svg);
      return { g: g, api: api, caption: s.caption, footer: s.footer };
    });

    var bar = document.createElement("div");
    bar.style.cssText = "display:flex;align-items:center;gap:10px;margin-top:10px;";
    function btn(label, color) {
      var b = document.createElement("button");
      b.textContent = label;
      b.style.cssText = "min-height:44px;padding:0 16px;border-radius:10px;border:1px solid " + C.line + ";background:" + color + ";color:#08121a;font-weight:700;font-size:15px;cursor:pointer;";
      bar.appendChild(b);
      return b;
    }
    var bPrev = btn("◀ Prev", "#3b82f6");
    var bPlay = btn("Pause", "#2dd4bf");
    var bNext = btn("Next ▶", "#3b82f6");
    var capTx = document.createElement("div");
    capTx.style.cssText = "flex:1;font-size:14px;color:" + C.sub + ";line-height:1.35;";
    var indTx = document.createElement("div");
    indTx.style.cssText = "font-size:13px;color:" + C.dim + ";white-space:nowrap;";
    bar.appendChild(capTx);
    bar.appendChild(indTx);
    root.appendChild(bar);

    var idx = 0, t = 0, playing = true, last = 0, raf = 0;
    var DUR = 2600, HOLD = 500;
    var q = new URLSearchParams(location.search).get("step");
    if (q) { idx = clamp(parseInt(q, 10) - 1, 0, scenes.length - 1); t = 1; playing = false; }
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) { t = 1; playing = false; }

    function render() {
      for (var i = 0; i < scenes.length; i++) scenes[i].g.setAttribute("display", i === idx ? "inline" : "none");
      scenes[idx].api.update(clamp(t, 0, 1));
      capTx.textContent = scenes[idx].caption;
      footerTx.textContent = scenes[idx].footer;
      indTx.textContent = "step " + (idx + 1) + " / " + scenes.length;
      bPlay.textContent = playing ? "Pause" : "Play";
    }
    function tick(ts) {
      raf = requestAnimationFrame(tick);
      if (!last) last = ts;
      var dt = ts - last;
      last = ts;
      if (playing) {
        t += dt / DUR;
        if (t >= 1 + HOLD / DUR) { t = 0; idx = (idx + 1) % scenes.length; }
      }
      render();
    }
    bPrev.onclick = function () { idx = (idx - 1 + scenes.length) % scenes.length; t = 0; playing = true; last = 0; };
    bNext.onclick = function () { idx = (idx + 1) % scenes.length; t = 0; playing = true; last = 0; };
    bPlay.onclick = function () { playing = !playing; last = 0; };
    el._pwaDestroy = function () { cancelAnimationFrame(raf); el.removeChild(root); el._pwaDestroy = null; };
    render();
    raf = requestAnimationFrame(tick);
  }
  window.PaperAnim = { mount: mount };
})();