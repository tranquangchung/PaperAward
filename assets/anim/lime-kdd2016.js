/* LIME ("Why Should I Trust You?") - animated explainer.
 * Marco Tulio Ribeiro, Sameer Singh, Carlos Guestrin - KDD 2016.
 * PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Same engine/style as assets/anim/distilling-step-by-step-acl2023.js.
 * Usage: <script src="assets/anim/lime-kdd2016.js"></script>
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
  /* ---- Scene 1: the black box makes one prediction ---- */
  step(
    "Step 1 (illustrative review, not from the paper): a black-box classifier says Positive with p = 0.99 - but gives no reason why.",
    "Step 1 of 6 — one prediction, no explanation",
    function (g) {
      var inp = S("g", { opacity: 0 }, g);
      CARD(inp, 50, 130, 380, 250, C.blue);
      TX(inp, 72, 162, "Review x", { "font-size": 18, "font-weight": 800, fill: C.blue });
      TX(inp, 72, 198, "The pizza was great, but", { "font-size": 16, fill: C.ink });
      TX(inp, 72, 224, "delivery took forever and", { "font-size": 16, fill: C.ink });
      TX(inp, 72, 250, "the crust was soggy.", { "font-size": 16, fill: C.ink });
      TX(inp, 72, 292, "... and 40 more words", { "font-size": 14, fill: C.dim });
      TX(inp, 72, 330, "Deep nets, ensembles, GBMs -", { "font-size": 14, fill: C.dim });
      TX(inp, 72, 352, "too tangled to read", { "font-size": 14, fill: C.dim });

      var arrow1 = ARR(g, 442, 255, 512, 255, C.dim, 3);

      var box = S("g", { opacity: 0 }, g);
      CARD(box, 520, 155, 190, 200, C.purple);
      TX(box, 615, 195, "BLACK BOX", { "font-size": 20, "font-weight": 800, fill: C.purple, "text-anchor": "middle" });
      TX(box, 615, 228, "any classifier", { "font-size": 15, fill: C.sub, "text-anchor": "middle" });
      TX(box, 615, 266, "f(x) = ?", { "font-size": 26, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
      TX(box, 615, 308, "emits no reason", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });

      var arrow2 = ARR(g, 722, 255, 782, 255, C.dim, 3);

      var out = S("g", { opacity: 0 }, g);
      CARD(out, 790, 185, 130, 140, C.teal);
      TX(out, 855, 225, "Positive", { "font-size": 19, "font-weight": 800, fill: C.teal, "text-anchor": "middle" });
      TX(out, 855, 262, "p = 0.99", { "font-size": 18, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
      TX(out, 855, 296, "why?", { "font-size": 15, fill: C.orange, "text-anchor": "middle" });

      var note = S("g", { opacity: 0 }, g);
      CARD(note, 50, 410, 870, 52, C.line);
      TX(note, 485, 442, "Nobody trusts what they cannot read - so LIME asks the box itself, many times.", { "font-size": 16, fill: C.sub, "text-anchor": "middle" });
      return {
        update: function (t) {
          inp.setAttribute("opacity", ph(t, 0, 0.28));
          arrow1.setAttribute("opacity", ph(t, 0.3, 0.45));
          box.setAttribute("opacity", ph(t, 0.4, 0.62));
          arrow2.setAttribute("opacity", ph(t, 0.62, 0.74));
          out.setAttribute("opacity", ph(t, 0.7, 0.85));
          note.setAttribute("opacity", ph(t, 0.86, 0.98));
        }
      };
    }
  );

  /* ---- Scene 2: interpretable representation, then sample neighbors ---- */
  step(
    "Step 2: rewrite x as binary word presence, then sample thousands of perturbed copies by randomly keeping or deleting words.",
    "Step 2 of 6 — sample the neighborhood",
    function (g) {
      var words = ["great", "pizza", "fast", "soggy", "forever", "amazing"];
      var xvec = [1, 1, 0, 1, 1, 0];
      var rep = S("g", { opacity: 0 }, g);
      CARD(rep, 50, 125, 380, 300, C.blue);
      TX(rep, 72, 158, "Interpretable x", { "font-size": 18, "font-weight": 800, fill: C.blue });
      TX(rep, 72, 186, "words present in the review:", { "font-size": 14, fill: C.dim });
      for (var i = 0; i < words.length; i++) {
        TX(rep, 72, 220 + i * 31, words[i], { "font-size": 16, fill: C.ink });
        TX(rep, 240, 220 + i * 31, xvec[i] ? "1" : "0", { "font-size": 16, "font-weight": 700, fill: xvec[i] ? C.teal : C.dim });
      }
      TX(rep, 300, 220, "binary bag of words", { "font-size": 13, fill: C.dim });
      TX(rep, 72, 404, "1 = present, 0 = deleted", { "font-size": 13, fill: C.dim });

      var samp = S("g", { opacity: 0 }, g);
      CARD(samp, 470, 125, 450, 300, C.line);
      TX(samp, 492, 158, "Perturbed samples z", { "font-size": 18, "font-weight": 800, fill: C.orange });
      TX(samp, 492, 184, "flip each word at random", { "font-size": 13, fill: C.dim });
      var rows = [
        [1, 1, 0, 1, 1, 0],
        [1, 0, 0, 1, 1, 0],
        [0, 1, 0, 1, 0, 1],
        [1, 1, 1, 0, 1, 0],
        [1, 1, 0, 1, 1, 1],
        [0, 0, 1, 1, 1, 0]
      ];
      var ab = ["gre", "piz", "fas", "sog", "for", "ama"];
      for (var c = 0; c < 6; c++) TX(samp, 546 + c * 58, 216, ab[c], { "font-size": 13, fill: C.dim });
      for (var r = 0; r < 6; r++) {
        TX(samp, 492, 242 + r * 30, r === 0 ? "z1 = x" : "z" + (r + 1), { "font-size": 14, fill: C.sub });
        for (var c2 = 0; c2 < 6; c2++) {
          var v = rows[r][c2];
          TX(samp, 556 + c2 * 58, 242 + r * 30, v ? "1" : "0",
            { "font-size": 15, "font-weight": 700, fill: v === xvec[c2] ? C.teal : C.orange });
        }
      }
      TX(samp, 492, 404, "orange = flipped from x;  teal = same as x", { "font-size": 13, fill: C.dim });

      var note = S("g", { opacity: 0 }, g);
      CARD(note, 50, 442, 870, 48, C.line);
      TX(note, 485, 472, "N ~ 5000 samples: each one is a tiny random edit of the original review.", { "font-size": 15, fill: C.sub, "text-anchor": "middle" });
      return {
        update: function (t) {
          rep.setAttribute("opacity", ph(t, 0, 0.3));
          samp.setAttribute("opacity", ph(t, 0.35, 0.75));
          note.setAttribute("opacity", ph(t, 0.82, 0.96));
        }
      };
    }
  );

  /* ---- Scene 3: query the black box on every sample ---- */
  step(
    "Step 3: every perturbed sample is scored by the very model we explain - it acts as a label oracle for the neighborhood.",
    "Step 3 of 6 — query the box on every sample",
    function (g) {
      var samples = S("g", { opacity: 0 }, g);
      CARD(samples, 50, 130, 280, 300, C.line);
      TX(samples, 72, 162, "Perturbed samples", { "font-size": 17, "font-weight": 800, fill: C.orange });
      var zs = ["z1 = x", "z2", "z3", "z4", "z5"];
      for (var i = 0; i < 5; i++) TX(samples, 72, 202 + i * 42, zs[i] + "  (word pattern)", { "font-size": 14, fill: C.sub });

      var arrowA = ARR(g, 342, 280, 410, 280, C.dim, 3);

      var box = S("g", { opacity: 0 }, g);
      CARD(box, 418, 200, 170, 160, C.purple);
      TX(box, 503, 240, "BLACK BOX", { "font-size": 17, "font-weight": 800, fill: C.purple, "text-anchor": "middle" });
      TX(box, 503, 272, "the very model", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
      TX(box, 503, 294, "we explain", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
      TX(box, 503, 332, "f(z) = ?", { "font-size": 22, fill: C.ink, "text-anchor": "middle" });

      var arrowB = ARR(g, 598, 280, 666, 280, C.dim, 3);

      var outs = S("g", { opacity: 0 }, g);
      CARD(outs, 674, 130, 246, 300, C.line);
      TX(outs, 696, 162, "Labels + scores", { "font-size": 17, "font-weight": 800, fill: C.teal });
      var ps = [["z1", "p = 0.97", "+"], ["z2", "p = 0.81", "+"], ["z3", "p = 0.93", "+"], ["z4", "p = 0.22", "-"], ["z5", "p = 0.88", "+"]];
      for (var j = 0; j < 5; j++) {
        TX(outs, 696, 202 + j * 42, ps[j][0], { "font-size": 14, fill: C.sub });
        TX(outs, 742, 202 + j * 42, ps[j][1], { "font-size": 14, fill: C.ink });
        TX(outs, 848, 204 + j * 42, ps[j][2], { "font-size": 19, "font-weight": 800, fill: ps[j][2] === "+" ? C.teal : C.red });
      }

      var note = S("g", { opacity: 0 }, g);
      CARD(note, 50, 448, 870, 46, C.line);
      TX(note, 485, 477, "Thousands of queries, zero access to internals - the box is only ever asked what it predicts.", { "font-size": 15, fill: C.sub, "text-anchor": "middle" });
      return {
        update: function (t) {
          samples.setAttribute("opacity", ph(t, 0, 0.25));
          arrowA.setAttribute("opacity", ph(t, 0.28, 0.42));
          box.setAttribute("opacity", ph(t, 0.38, 0.6));
          arrowB.setAttribute("opacity", ph(t, 0.6, 0.72));
          outs.setAttribute("opacity", ph(t, 0.68, 0.86));
          note.setAttribute("opacity", ph(t, 0.88, 0.98));
        }
      };
    }
  );

  /* ---- Scene 4: weight samples by proximity (Gaussian kernel) ---- */
  step(
    "Step 4: weight every sample by a Gaussian kernel around x - samples near the original review dominate the fit, far ones barely matter.",
    "Step 4 of 6 — proximity weights pi(z) = exp(-D^2 / sigma^2)",
    function (g) {
      var ker = S("g", { opacity: 0 }, g);
      TX(ker, 120, 140, "Proximity kernel", { "font-size": 19, "font-weight": 800, fill: C.teal });
      TX(ker, 880, 142, "pi(z) = exp( -D(x, z)^2 / sigma^2 )", { "font-size": 16, fill: C.ink, "text-anchor": "end" });
      S("line", { x1: 120, y1: 410, x2: 880, y2: 410, stroke: C.line, "stroke-width": 2 }, ker);
      S("line", { x1: 120, y1: 410, x2: 120, y2: 200, stroke: C.line, "stroke-width": 2 }, ker);
      TX(ker, 500, 442, "distance D(x, z) from the original review", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      TX(ker, 108, 210, "weight", { "font-size": 13, fill: C.dim, "text-anchor": "end" });

      var pts = [];
      for (var d = 0; d <= 40; d++) {
        var xx = 120 + (760 * d) / 40;
        var yy = 410 - 220 * Math.exp(-(d * d) / 95);
        pts.push((d === 0 ? "M" : "L") + xx.toFixed(1) + " " + yy.toFixed(1));
      }
      S("path", { d: pts.join(" "), fill: "none", stroke: C.teal, "stroke-width": 3 }, ker);

      var dots = [[0, 1.0], [2, 0.96], [4, 0.85], [6, 0.68], [9, 0.42], [13, 0.17]];
      for (var k = 0; k < dots.length; k++) {
        var dd = dots[k][0], w = dots[k][1];
        var cx = 120 + (760 * dd) / 40;
        var cy = 410 - 220 * Math.exp(-(dd * dd) / 95);
        S("circle", { cx: cx, cy: cy, r: (4 + 9 * w).toFixed(1), fill: C.orange, opacity: (0.35 + 0.65 * w).toFixed(2) }, ker);
        TX(ker, cx, cy - 14 - 9 * w, "w = " + w.toFixed(2), { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
      }

      var note = S("g", { opacity: 0 }, g);
      CARD(note, 50, 452, 870, 44, C.line);
      TX(note, 485, 480, "Dot size = weight. The fit sees only the neighborhood of x, so the surrogate stays local and faithful.", { "font-size": 15, fill: C.sub, "text-anchor": "middle" });
      return {
        update: function (t) {
          ker.setAttribute("opacity", ph(t, 0, 0.35));
          note.setAttribute("opacity", ph(t, 0.8, 0.96));
        }
      };
    }
  );

  /* ---- Scene 5: fit the K-sparse weighted surrogate ---- */
  step(
    "Step 5: fit a weighted sparse linear model - the L1/L0 sparsity penalty drives unimportant words to exactly zero.",
    "Step 5 of 6 — fit a K-sparse surrogate",
    function (g) {
      var words = ["great", "pizza", "fast", "amazing", "order", "cold", "wait", "delivery", "forever", "soggy"];
      var dense = [0.12, 0.08, 0.15, 0.05, 0.11, 0.07, 0.13, 0.06, 0.09, 0.04];
      var fin = [0.31, 0.18, 0.12, 0.09, -0.02, -0.04, -0.03, -0.08, -0.15, -0.22];
      var panel = S("g", { opacity: 0 }, g);
      CARD(panel, 150, 118, 660, 336, C.line);
      TX(panel, 172, 150, "Weighted Lasso on (z, label, proximity weight)", { "font-size": 16, "font-weight": 800, fill: C.ink });
      TX(panel, 172, 174, "minimize  loss(g, z) + lambda * ||g||_0,   at most K = 10 nonzero words", { "font-size": 13, fill: C.dim });
      var x0 = 480, scale = 620;
      S("line", { x1: x0, y1: 188, x2: x0, y2: 436, stroke: C.grey, "stroke-width": 2 }, panel);
      var bars = [];
      for (var i = 0; i < words.length; i++) {
        var y = 196 + i * 23.5;
        TX(panel, 172, y + 13, words[i], { "font-size": 14, fill: C.sub });
        bars.push(S("rect", { x: x0, y: y, width: 0, height: 14, rx: 3, fill: C.grey }, panel));
      }
      var note = S("g", { opacity: 0 }, g);
      TX(note, 480, 478, "What survives the penalty is a model a human can read.", { "font-size": 15, fill: C.sub, "text-anchor": "middle" });
      return {
        update: function (t) {
          panel.setAttribute("opacity", ph(t, 0, 0.18));
          note.setAttribute("opacity", ph(t, 0.85, 0.97));
          var p = ph(t, 0.18, 0.82);
          for (var i = 0; i < bars.length; i++) {
            var v = dense[i] + (fin[i] - dense[i]) * p;
            var w = Math.abs(v) * scale;
            if (v >= 0) {
              bars[i].setAttribute("x", x0);
              bars[i].setAttribute("fill", C.teal);
            } else {
              bars[i].setAttribute("x", (x0 - w).toFixed(1));
              bars[i].setAttribute("fill", C.red);
            }
            bars[i].setAttribute("width", Math.max(0, w).toFixed(1));
          }
        }
      };
    }
  );

  /* ---- Scene 6: read the explanation ---- */
  step(
    "Step 6: read the surrogate - the words that pushed this one prediction up and down, in seconds, with no model internals.",
    "Step 6 of 6 — the explanation: ten words, one prediction",
    function (g) {
      var words = ["great", "pizza", "fast", "amazing", "order", "cold", "wait", "delivery", "forever", "soggy"];
      var fin = [0.31, 0.18, 0.12, 0.09, -0.02, -0.04, -0.03, -0.08, -0.15, -0.22];
      var panel = S("g", { opacity: 0 }, g);
      CARD(panel, 150, 118, 660, 336, C.line);
      TX(panel, 172, 150, "Local explanation g for this prediction", { "font-size": 16, "font-weight": 800, fill: C.ink });
      TX(panel, 172, 174, "weight of each word around x", { "font-size": 13, fill: C.dim });
      var x0 = 480, scale = 620;
      S("line", { x1: x0, y1: 188, x2: x0, y2: 436, stroke: C.grey, "stroke-width": 2 }, panel);
      var bars = [], valTx = [];
      for (var i = 0; i < words.length; i++) {
        var y = 196 + i * 23.5;
        TX(panel, 172, y + 13, words[i], { "font-size": 14, fill: C.sub });
        bars.push(S("rect", { x: x0, y: y, width: 0, height: 14, rx: 3, fill: fin[i] >= 0 ? C.teal : C.red }, panel));
        valTx.push(TX(panel, 0, y + 13, "", { "font-size": 12, fill: C.dim }));
      }
      TX(panel, 700, 205, "pushed p up", { "font-size": 14, "font-weight": 700, fill: C.teal });
      TX(panel, 700, 425, "pulled p down", { "font-size": 14, "font-weight": 700, fill: C.red });

      var note = S("g", { opacity: 0 }, g);
      TX(note, 480, 478, "Swap in another review and refit - that is the whole method.", { "font-size": 15, fill: C.sub, "text-anchor": "middle" });
      return {
        update: function (t) {
          panel.setAttribute("opacity", ph(t, 0, 0.2));
          note.setAttribute("opacity", ph(t, 0.85, 0.97));
          var p = ph(t, 0.2, 0.8);
          for (var i = 0; i < bars.length; i++) {
            var v = fin[i] * p;
            var w = Math.abs(v) * scale;
            bars[i].setAttribute("x", v >= 0 ? x0 : (x0 - w).toFixed(1));
            bars[i].setAttribute("width", Math.max(0, w).toFixed(1));
            valTx[i].setAttribute("x", v >= 0 ? (x0 + w + 8).toFixed(1) : (x0 - w - 8).toFixed(1));
            valTx[i].setAttribute("text-anchor", v >= 0 ? "start" : "end");
            valTx[i].textContent = p > 0.9 ? (fin[i] >= 0 ? "+" : "") + fin[i].toFixed(2) : "";
          }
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
    TX(svg, 40, 54, "Explain one prediction with ten words", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Perturb the input, weight samples by proximity, fit a K-word sparse surrogate - then read it.", { "font-size": 17, fill: C.sub });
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