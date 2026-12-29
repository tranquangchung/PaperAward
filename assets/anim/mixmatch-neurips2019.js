// MixMatch: A Holistic Approach to Semi-Supervised Learning - Berthelot et al., NeurIPS 2019
// assets/anim/mixmatch-neurips2019.js
// engine: edm-neurips2022.js (PaperAnim scene contract)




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

  /* ---------- palette (our own, on a dark card) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", purple: "#a78bfa", gray: "#3d4956"
  };

  /* ---------- shared pieces ---------- */
  function makeCounters(parent, defs) {
    var bigs = [], i;
    for (i = 0; i < defs.length; i++) {
      bigs.push(TX(parent, defs[i].x, 442, "", {
        "font-size": 40, "font-weight": 800, fill: defs[i].c, "text-anchor": "middle"
      }));
      TX(parent, defs[i].x, 468, defs[i].label, { "font-size": 15, "text-anchor": "middle", fill: C.dim });
    }
    return {
      set: function (vals) { for (var i = 0; i < defs.length; i++) bigs[i].textContent = vals[i]; }
    };
  }

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }
  function arrow(g, x1, y1, x2, y2, col, dash) {
    var ln = S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: col, "stroke-width": 2 }, g);
    if (dash) ln.setAttribute("stroke-dasharray", dash);
    var ang = Math.atan2(y2 - y1, x2 - x1), L = 9;
    var p = S("polygon", {
      points: x2 + "," + y2 + " " +
        (x2 - L * Math.cos(ang - 0.45)) + "," + (y2 - L * Math.sin(ang - 0.45)) + " " +
        (x2 - L * Math.cos(ang + 0.45)) + "," + (y2 - L * Math.sin(ang + 0.45)),
      fill: col
    }, g);
    return [ln, p];
  }
  function dot(g, x, y, r, col) { return S("circle", { cx: x, cy: y, r: r, fill: col }, g); }


// ---- scene helpers (local) ----
function panel(g, x, y, w, h, col) {
  return S("rect", { x: x, y: y, width: w, height: h, rx: 8, fill: "none", stroke: col || C.line, "stroke-width": 1.5 }, g);
}
function box(g, x, y, w, h, fill, stroke) {
  return S("rect", { x: x, y: y, width: w, height: h, rx: 5, fill: fill, stroke: stroke || "none", "stroke-width": 1.2 }, g);
}
function barV(g, x, baseY, w, col) {
  return S("rect", { x: x, y: baseY, width: w, height: 0, rx: 3, fill: col }, g);
}

// ---- scene 1: the problem ----
step("The setup: 250 labeled images, ~50,000 unlabeled ones. Three semi-supervised ingredients existed - consistency, entropy minimization, MixUp - but every method used at most one, and all stalled between 36% and 53% error on CIFAR-10.", "Scene 1 - three ingredients, no combination", function (svg) {
  var g = S("g", {}, svg);
  panel(g, 60, 120, 300, 250, C.line);
  TX(g, 210, 148, "the label budget", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
  var teals = [];
  for (var i = 0; i < 10; i++) {
    teals.push(dot(g, 95 + i * 23, 185, 6, C.teal));
  }
  TX(g, 210, 218, "250 labeled (teal)", { "font-size": 13, fill: C.teal, "text-anchor": "middle" });
  for (var r = 0; r < 6; r++) {
    for (var c = 0; c < 14; c++) {
      dot(g, 90 + c * 18, 250 + r * 16, 4, C.gray);
    }
  }
  TX(g, 210, 355, "~49,750 unlabeled (gray)", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
  panel(g, 420, 120, 480, 250, C.line);
  TX(g, 440, 150, "each ingredient alone, CIFAR-10 @ 250 labels:", { "font-size": 14, fill: C.sub });
  var cards = [
    ["Consistency (Mean Teacher)", "47.32%", C.blue],
    ["Entropy min. (VAT + pseudo-label)", "36.03%", C.purple],
    ["Interpolation (MixUp alone)", "47.43%", C.orange]
  ];
  var cts = [];
  cards.forEach(function (cd, i) {
    box(g, 440, 170 + i * 52, 440, 42, "#131a22", cd[2]);
    var tx = TX(g, 458, 197 + i * 52, cd[0], { "font-size": 15, fill: C.ink });
    var vv = TX(g, 860, 197 + i * 52, cd[1], { "font-size": 16, fill: cd[2], "font-weight": 700, "text-anchor": "end" });
    cts.push(tx); cts.push(vv);
  });
  var note = TX(g, 440, 350, "no method combined them -> error stuck at 36-53%", { "font-size": 14, fill: C.red });
  return {
    update: function (t) {
      teals.forEach(function (d, i) { d.setAttribute("opacity", clamp(t * 4 - i * 0.06, 0, 1)); });
      cts.forEach(function (r, i) { r.setAttribute("opacity", clamp(t * 2.5 - 0.3 - Math.floor(i / 2) * 0.4, 0, 1)); });
      note.setAttribute("opacity", clamp(t * 2 - 1.2, 0, 1));
    }
  };
});

// ---- scene 2: label guessing ----
step("Ingredient 1+2 together - label guessing (Figure 1): augment each unlabeled image K = 2 times, classify each view, AVERAGE the predictions (consistency), then sharpen the average at temperature T = 0.5 (entropy minimization). Example: a car image.", "Scene 2 - the label-guessing pipeline", function (svg) {
  var g = S("g", {}, svg);
  box(g, 60, 160, 90, 70, "#131a22", C.teal);
  TX(g, 105, 190, "unlabeled", { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
  TX(g, 105, 208, "car image", { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
  arrow(g, 155, 195, 195, 165, C.line);
  arrow(g, 155, 195, 195, 235, C.line);
  box(g, 200, 140, 110, 40, "#131a22", C.blue);
  TX(g, 255, 165, "view 1 (flip)", { "font-size": 12, fill: C.blue, "text-anchor": "middle" });
  box(g, 200, 218, 110, 40, "#131a22", C.blue);
  TX(g, 255, 243, "view 2 (crop)", { "font-size": 12, fill: C.blue, "text-anchor": "middle" });
  arrow(g, 315, 160, 355, 160, C.line);
  arrow(g, 315, 238, 355, 238, C.line);
  var p1 = TX(g, 360, 155, "[0.45 cat  0.50 car  0.05 dog]", { "font-size": 13, fill: C.ink });
  var p2 = TX(g, 360, 233, "[0.55 cat  0.40 car  0.05 dog]", { "font-size": 13, fill: C.ink });
  arrow(g, 560, 170, 610, 195, C.line);
  arrow(g, 560, 225, 610, 205, C.line);
  box(g, 615, 175, 130, 40, "#131a22", C.purple);
  TX(g, 680, 200, "Average (Eq. 6)", { "font-size": 13, fill: C.purple, "text-anchor": "middle" });
  var av = TX(g, 60, 300, "average:  [0.50 cat  0.45 car  0.05 dog]", { "font-size": 14, fill: C.ink });
  arrow(g, 745, 195, 800, 195, C.orange);
  box(g, 800, 170, 110, 50, "#131a22", C.orange);
  TX(g, 855, 190, "Sharpen", { "font-size": 13, fill: C.orange, "text-anchor": "middle" });
  TX(g, 855, 208, "T = 0.5", { "font-size": 13, fill: C.orange, "text-anchor": "middle" });
  var q = TX(g, 60, 335, "guess q:  [0.55 cat  0.44 car  0.01 dog]   (frozen target, no gradient)", { "font-size": 14, fill: C.teal });
  var note = TX(g, 60, 400, "K = 2 views cancel augmentation noise; sharpening makes the guess", { "font-size": 13, fill: C.dim });
  var note2 = TX(g, 60, 422, "confident enough to steer the decision boundary. This is Fig. 1.", { "font-size": 13, fill: C.dim });
  return {
    update: function (t) {
      p1.setAttribute("opacity", clamp(t * 3 - 0.4, 0, 1));
      p2.setAttribute("opacity", clamp(t * 3 - 0.6, 0, 1));
      av.setAttribute("opacity", clamp(t * 2.5 - 0.9, 0, 1));
      q.setAttribute("opacity", clamp(t * 2.5 - 1.3, 0, 1));
      note.setAttribute("opacity", clamp(t * 2 - 1.6, 0, 1));
      note2.setAttribute("opacity", clamp(t * 2 - 1.8, 0, 1));
    }
  };
});

// ---- scene 3: sharpening math ----
step("The sharpening operator (Eq. 7): p_i^(1/T) / sum_j p_j^(1/T). With T = 0.5 every probability is squared and renormalized - the average is pushed toward the model's own majority view, but stays soft because the loss against q is bounded L2 (Brier), not cross-entropy.", "Scene 3 - sharpen: square and renormalize", function (svg) {
  var g = S("g", {}, svg);
  TX(g, 60, 150, "Eq. 7:   q_i = p_i^(1/T) / sum_j p_j^(1/T),    T = 0.5", { "font-size": 16, fill: C.ink });
  var labels = ["cat", "car", "dog"];
  var before = [0.50, 0.45, 0.05];
  var after = [0.549, 0.445, 0.005];
  var xs = [140, 300, 460];
  var baseY = 400, maxH = 170;
  var bBars = [], aBars = [], bTxt = [], aTxt = [];
  for (var i = 0; i < 3; i++) {
    TX(g, xs[i] + 33, 430, labels[i], { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
    bBars.push(barV(g, xs[i], baseY, 66, C.dim));
    aBars.push(barV(g, xs[i] + 70, baseY, 66, C.teal));
    bTxt.push(TX(g, xs[i] + 33, baseY - 8, before[i].toFixed(2), { "font-size": 12, fill: C.dim, "text-anchor": "middle" }));
    aTxt.push(TX(g, xs[i] + 103, baseY - 8, after[i].toFixed(2), { "font-size": 12, fill: C.teal, "text-anchor": "middle" }));
  }
  TX(g, 173, 205, "averaged p (before)", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
  TX(g, 373, 205, "sharpened q (after)", { "font-size": 13, fill: C.teal, "text-anchor": "middle" });
  panel(g, 600, 130, 300, 210, C.line);
  TX(g, 620, 158, "why L2 and not cross-entropy?", { "font-size": 14, fill: C.sub });
  var l1 = TX(g, 620, 190, "q comes from the model itself,", { "font-size": 13, fill: C.dim });
  var l2 = TX(g, 620, 212, "so it can be confidently WRONG.", { "font-size": 13, fill: C.dim });
  var l3 = TX(g, 620, 244, "CE punishes divergence from a", { "font-size": 13, fill: C.dim });
  var l4 = TX(g, 620, 266, "wrong target without bound;", { "font-size": 13, fill: C.dim });
  var l5 = TX(g, 620, 288, "L2 (Eq. 4) caps the damage.", { "font-size": 13, fill: C.teal });
  var note = TX(g, 60, 470, "T = 1 (no sharpening): 27.83% error vs 11.80% full - sharpening is worth 16 points (Table 4).", { "font-size": 14, fill: C.orange });
  return {
    update: function (t) {
      var e = ease(clamp(t * 1.8, 0, 1));
      bBars.forEach(function (b, i) {
        var h = maxH * before[i] * e;
        b.setAttribute("y", (baseY - h).toFixed(1));
        b.setAttribute("height", h.toFixed(1));
        bTxt[i].setAttribute("y", (baseY - h - 8).toFixed(1));
        bTxt[i].setAttribute("opacity", e);
      });
      aBars.forEach(function (b, i) {
        var h = maxH * after[i] * e;
        b.setAttribute("y", (baseY - h).toFixed(1));
        b.setAttribute("height", h.toFixed(1));
        aTxt[i].setAttribute("y", (baseY - h - 8).toFixed(1));
        aTxt[i].setAttribute("opacity", e);
      });
      [l1, l2, l3, l4, l5].forEach(function (l, i) { l.setAttribute("opacity", clamp(t * 2.5 - 0.5 - i * 0.25, 0, 1)); });
      note.setAttribute("opacity", clamp(t * 2 - 1.5, 0, 1));
    }
  };
});

// ---- scene 4: MixUp plumbing ----
step("Ingredient 3 - the plumbing. Augmented labeled pairs and guessed-label pairs are concatenated into ONE shuffled pool W; MixUp mixes each pair with a random pool member, lambda' = max(lambda, 1 - lambda) keeps each output near its source, and one batch feeds both losses: L = CE + lambda_U * L2, with lambda_U ramped over 16,000 steps.", "Scene 4 - one shuffled pool, two losses", function (svg) {
  var g = S("g", {}, svg);
  box(g, 60, 140, 180, 44, "#131a22", C.teal);
  TX(g, 150, 167, "X-hat: labeled + augment", { "font-size": 12, fill: C.teal, "text-anchor": "middle" });
  box(g, 60, 200, 180, 44, "#131a22", C.blue);
  TX(g, 150, 227, "U-hat: unlabeled + guess", { "font-size": 12, fill: C.blue, "text-anchor": "middle" });
  arrow(g, 245, 162, 300, 185, C.line);
  arrow(g, 245, 222, 300, 200, C.line);
  box(g, 305, 155, 150, 70, "#1a1626", C.purple);
  TX(g, 380, 182, "pool W", { "font-size": 14, fill: C.purple, "text-anchor": "middle" });
  TX(g, 380, 204, "shuffle (line 12)", { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
  arrow(g, 460, 190, 520, 190, C.line);
  TX(g, 525, 150, "MixUp (Eqs. 8-11)", { "font-size": 14, fill: C.ink });
  var lam = TX(g, 525, 178, "lambda ~ Beta(0.75, 0.75)", { "font-size": 13, fill: C.dim });
  var lam2 = TX(g, 525, 200, "lambda' = max(lambda, 1 - lambda)", { "font-size": 13, fill: C.orange });
  var lam3 = TX(g, 525, 222, "-> each mix stays near its source", { "font-size": 13, fill: C.dim });
  // blend visual
  var bl = box(g, 525, 240, 60, 44, "rgba(58,167,109,0.55)", C.teal);
  var br = box(g, 560, 240, 60, 44, "rgba(90,167,240,0.45)", C.blue);
  panel(g, 60, 320, 840, 130, C.line);
  TX(g, 80, 348, "Eq. 5:   L = L_X  +  lambda_U * L_U", { "font-size": 16, fill: C.ink });
  var e1 = TX(g, 80, 380, "L_X: cross-entropy on mixed LABELED pairs (supervised anchor)", { "font-size": 13, fill: C.teal });
  var e2 = TX(g, 80, 404, "L_U: L2 vs frozen guesses (bounded, so wrong guesses hurt less)", { "font-size": 13, fill: C.blue });
  var e3 = TX(g, 80, 428, "lambda_U: 75 (CIFAR-10), ramped 0 -> full over 16,000 steps", { "font-size": 13, fill: C.orange });
  return {
    update: function (t) {
      var e = ease(clamp(t * 1.6, 0, 1));
      bl.setAttribute("x", (525 + 20 * (1 - e)).toFixed(1));
      br.setAttribute("x", (560 + 20 * (1 - e)).toFixed(1));
      lam.setAttribute("opacity", clamp(t * 3 - 0.5, 0, 1));
      lam2.setAttribute("opacity", clamp(t * 3 - 0.8, 0, 1));
      lam3.setAttribute("opacity", clamp(t * 3 - 1.1, 0, 1));
      [e1, e2, e3].forEach(function (l, i) { l.setAttribute("opacity", clamp(t * 2.5 - 0.9 - i * 0.3, 0, 1)); });
    }
  };
});

// ---- scene 5: ablation ----
step("Every ingredient earns its place (Table 4, CIFAR-10 at 250 labels). Remove sharpening (T = 1): +16 points. Remove mixing entirely: +27. Mix labeled data only, without the shuffle: +20. The single view K = 1 costs 5 - the smallest of the three, but real.", "Scene 5 - the ablation: nothing is decorative", function (svg) {
  var g = S("g", {}, svg);
  var rows = [
    ["MixMatch (full)", 11.80, C.teal],
    ["+ EMA of params", 11.86, C.teal],
    ["K = 1 (one view)", 17.09, C.blue],
    ["T = 1 (no sharpen)", 27.83, C.purple],
    ["MixUp, labeled only", 32.16, C.orange],
    ["ICT / no mixing", 39.11, C.red]
  ];
  var x0 = 300, maxW = 480, baseX = 300;
  var maxV = 40;
  var bars = [], vals = [], labs = [];
  rows.forEach(function (r, i) {
    var y = 140 + i * 52;
    labs.push(TX(g, 40, y + 24, r[0], { "font-size": 14, fill: C.ink }));
    bars.push(S("rect", { x: baseX, y: y + 6, width: 0, height: 26, rx: 4, fill: r[2] }, g));
    vals.push(TX(g, baseX + 10, y + 24, "", { "font-size": 14, fill: r[2], "font-weight": 700 }));
  });
  TX(g, 300, 128, "test error % at 250 labels (lower = better)", { "font-size": 13, fill: C.dim });
  return {
    update: function (t) {
      var e = ease(clamp(t * 1.5, 0, 1));
      rows.forEach(function (r, i) {
        var w = maxW * (r[1] / maxV) * e;
        bars[i].setAttribute("width", w.toFixed(1));
        vals[i].setAttribute("x", (baseX + w + 8).toFixed(1));
        vals[i].textContent = (r[1] * e).toFixed(2) + "%";
        labs[i].setAttribute("opacity", clamp(t * 3 - i * 0.12, 0, 1));
      });
    }
  };
});

// ---- scene 6: headline ----
step("The headline (Table 5): on CIFAR-10 with 250 labels MixMatch reaches 11.08% error - a 3.2x improvement over the best single-paradigm baseline (VAT, 36.03%), and better than every baseline at 10,000 labels. One recipe, five datasets, a handful of hyperparameters.", "Scene 6 - the result: 11.08% vs 36.03%", function (svg) {
  var g = S("g", {}, svg);
  var rows = [
    ["MixMatch", 11.08, C.teal],
    ["VAT + PseudoLabel", 36.03, C.orange],
    ["Mean Teacher", 47.32, C.dim],
    ["MixUp", 47.43, C.dim],
    ["Pseudo-Label", 49.98, C.dim],
    ["Pi Model", 53.02, C.dim]
  ];
  var baseY = 420, maxH = 250, maxV = 56;
  var xs = [100, 235, 370, 505, 640, 775];
  var bars = [], vals = [];
  rows.forEach(function (r, i) {
    bars.push(barV(g, xs[i], baseY, 90, r[2]));
    vals.push(TX(g, xs[i] + 45, baseY - 8, "", { "font-size": 14, fill: r[2], "font-weight": 700, "text-anchor": "middle" }));
    TX(g, xs[i] + 45, 445, r[0], { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
  });
  TX(g, 60, 130, "CIFAR-10 test error %, 250 labeled examples (Table 5)", { "font-size": 14, fill: C.sub });
  var l1 = TX(g, 60, 470, "250-label MixMatch ~ next-best method at 4000 labels (Fig. 2);  fully supervised: 4.13%.", { "font-size": 13, fill: C.dim });
  return {
    update: function (t) {
      var e = ease(clamp(t * 1.4, 0, 1));
      rows.forEach(function (r, i) {
        var h = maxH * (r[1] / maxV) * e;
        bars[i].setAttribute("y", (baseY - h).toFixed(1));
        bars[i].setAttribute("height", h.toFixed(1));
        vals[i].setAttribute("y", (baseY - h - 8).toFixed(1));
        vals[i].textContent = (r[1] * e).toFixed(2) + "%";
      });
      l1.setAttribute("opacity", clamp(t * 2 - 1.2, 0, 1));
    }
  };
});

  /* ============ mount ============ */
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
    TX(svg, 40, 54, "MixMatch: THREE INGREDIENTS, ONE LOOP", { fill: C.ink, "font-size": 23, "font-weight": 800 });
    TX(svg, 40, 84, "Consistency + sharpened guesses + MixUp (NeurIPS 2019, Berthelot et al., Google Brain)", { fill: C.sub, "font-size": 16 });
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
    bNext.onclick = function () { idx = (idx + scenes.length - 1) % scenes.length; t = playing ? 0 : 1; render(); };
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