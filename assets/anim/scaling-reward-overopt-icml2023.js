// Scaling Laws for Reward Model Overoptimization - Gao, Schulman, Hilton, ICML 2023
// assets/anim/scaling-reward-overopt-icml2023.js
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
function curvePath(pts) {
  var s = "";
  for (var i = 0; i < pts.length; i++) s += (i ? " L " : "M ") + pts[i][0].toFixed(1) + " " + pts[i][1].toFixed(1);
  return s;
}
function axes(g, x0, y0, w, h, xlab, ylab) {
  arrow(g, x0, y0 + h, x0 + w, y0 + h, C.dim);
  arrow(g, x0, y0 + h, x0, y0, C.dim);
  TX(g, x0 + w / 2, y0 + h + 30, xlab, { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
  var yl = TX(g, x0 - 34, y0 + h / 2, ylab, { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
  yl.setAttribute("transform", "rotate(-90 " + (x0 - 34) + " " + (y0 + h / 2) + ")");
}

// ---- S1: synthetic rig ----
step("A fixed 6B gold reward model stands in for humans, labeling 100,000 synthetic comparisons that train proxy RMs from 3M to 3B parameters.",
  "Scene 1 - the measurement rig", function (svg) {
    var g = S("g", {}, svg);
    var boxes = [
      { x: 60, y: 130, w: 170, h: 64, t1: "Gold RM (6B)", t2: "ground truth", col: C.teal },
      { x: 300, y: 130, w: 170, h: 64, t1: "100k comparisons", t2: "10% held out", col: C.blue },
      { x: 540, y: 130, w: 170, h: 64, t1: "Proxy RMs", t2: "3M - 3B params", col: C.purple },
      { x: 780, y: 130, w: 130, h: 64, t1: "BoN / PPO", t2: "optimize", col: C.orange },
      { x: 420, y: 300, w: 220, h: 64, t1: "gold score vs d", t2: "rise, peak, fall", col: C.red }
    ];
    var els = boxes.map(function (b) {
      var r = S("rect", { x: b.x, y: b.y, width: b.w, height: b.h, rx: 10, fill: C.bg, stroke: b.col, "stroke-width": 2 }, g);
      var a = TX(g, b.x + b.w / 2, b.y + 28, b.t1, { "font-size": 16, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
      var c = TX(g, b.x + b.w / 2, b.y + 50, b.t2, { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
      return [r, a, c];
    });
    var ars = [
      arrow(g, 230, 162, 300, 162, C.sub), arrow(g, 470, 162, 540, 162, C.sub),
      arrow(g, 710, 162, 780, 162, C.sub), arrow(g, 845, 194, 640, 300, C.sub)
    ];
    var note = TX(g, 60, 250, "labels are deterministic: higher gold score wins", { "font-size": 14, fill: C.dim });
    var note2 = TX(g, 60, 400, "proxy scores recentered to 0 at the initial policy, then recalibrated on soft labels", { "font-size": 14, fill: C.dim });
    return {
      update: function (t) {
        for (var i = 0; i < els.length; i++) {
          var on = t > i * 0.16;
          for (var k = 0; k < 3; k++) els[i][k].setAttribute("opacity", on ? 1 : 0);
        }
        for (var j = 0; j < ars.length; j++) ars[j].forEach(function (e) { e.setAttribute("opacity", t > 0.1 + j * 0.16 ? 1 : 0); });
        note.setAttribute("opacity", t > 0.5 ? 1 : 0);
        note2.setAttribute("opacity", t > 0.75 ? 1 : 0);
      }
    };
  });

// ---- S2: BoN parabola ----
step("Best-of-n gold score is a downward parabola in d = sqrt(KL): it climbs, peaks at d* = alpha/2beta, then falls while the dashed proxy score keeps climbing.",
  "Scene 2 - the BoN law, R(d) = d (alpha - beta d)", function (svg) {
    var g = S("g", {}, svg);
    var X0 = 110, Y0 = 380, W = 700, H = 250, KMAX = 38;
    axes(g, X0, Y0 - H, W, H, "KL divergence (nats): 0 - 38", "gold / proxy score");
    var aB = 0.8, bB = 0.13, klPk = Math.pow(aB / (2 * bB), 2);
    var gp = S("path", { d: "", fill: "none", stroke: C.teal, "stroke-width": 3 }, g);
    var pp = S("path", { d: "", fill: "none", stroke: C.dim, "stroke-width": 2, "stroke-dasharray": "6 5" }, g);
    var leg1 = TX(g, X0 + 20, Y0 - H + 24, "gold (BoN)", { "font-size": 14, fill: C.teal });
    var leg2 = TX(g, X0 + 20, Y0 - H + 46, "proxy (0.42 d)", { "font-size": 14, fill: C.sub });
    var pk = dot(g, X0 + klPk / KMAX * W, Y0 - (aB * aB / (4 * bB)) / 2.8 * H, 6, C.orange);
    var pkl = TX(g, X0 + klPk / KMAX * W + 14, Y0 - (aB * aB / (4 * bB)) / 2.8 * H - 12, "peak: stop here", { "font-size": 14, fill: C.orange });
    function yOf(R) { return Y0 - clamp(R / 2.8, 0, 1) * H; }
    function xOf(kl) { return X0 + clamp(kl / KMAX, 0, 1) * W; }
    return {
      update: function (t) {
        var n = Math.floor(t * 60) + 2, gp_s = "", pp_s = "";
        for (var i = 0; i < n; i++) {
          var kl = i / 59 * KMAX * t;
          var d = Math.sqrt(kl);
          var R = d * (aB - bB * d);
          gp_s += (i ? " L " : "M ") + xOf(kl).toFixed(1) + " " + yOf(R).toFixed(1);
          var Rp = 0.42 * d;
          pp_s += (i ? " L " : "M ") + xOf(kl).toFixed(1) + " " + yOf(Rp).toFixed(1);
        }
        gp.setAttribute("d", gp_s); pp.setAttribute("d", pp_s);
        var on = t > 0.85;
        pk.setAttribute("opacity", on ? 1 : 0); pkl.setAttribute("opacity", on ? 1 : 0);
      }
    };
  });

// ---- S3: RL log law ----
step("PPO overoptimization follows R(d) = d (alpha - beta log d): the same rise-and-fall shape, but the log penalty makes RL spend far more KL than BoN for the same effect.",
  "Scene 3 - the RL law, R(d) = d (alpha - beta log d)", function (svg) {
    var g = S("g", {}, svg);
    var X0 = 110, Y0 = 380, W = 700, H = 250;
    axes(g, X0, Y0 - H, W, H, "KL divergence (nats): 0 - 100", "gold score");
    var aR = 0.52, bR = 0.2;
    var gp = S("path", { d: "", fill: "none", stroke: C.purple, "stroke-width": 3 }, g);
    function yOf(R) { return Y0 - clamp(R / 1.15, 0, 1) * H; }
    function xOf(kl) { return X0 + clamp(kl / 100, 0, 1) * W; }
    var n1 = TX(g, X0 + W - 16, Y0 - H + 26, "alpha_RL nearly constant across RM sizes", { "font-size": 14, fill: C.sub, "text-anchor": "end" });
    var n2 = TX(g, X0 + W - 16, Y0 - H + 48, "beta_RL falls smoothly as RM size grows", { "font-size": 14, fill: C.sub, "text-anchor": "end" });
    var pk = dot(g, xOf(25), yOf(5 * (aR - bR * Math.log(5))), 6, C.orange);
    var pkl = TX(g, xOf(25) + 12, yOf(5 * (aR - bR * Math.log(5))) - 12, "peak ~ KL 25", { "font-size": 14, fill: C.orange });
    return {
      update: function (t) {
        var n = Math.floor(t * 60) + 2, s = "";
        for (var i = 0; i < n; i++) {
          var kl = i / 59 * 100 * t;
          var d = Math.sqrt(kl);
          var R = d > 0.01 ? d * (aR - bR * Math.log(d)) : 0;
          s += (i ? " L " : "M ") + xOf(kl).toFixed(1) + " " + yOf(Math.max(0, R)).toFixed(1);
        }
        gp.setAttribute("d", s);
        var on = t > 0.85;
        pk.setAttribute("opacity", on ? 1 : 0); pkl.setAttribute("opacity", on ? 1 : 0);
      }
    };
  });

// ---- S4: coefficient scaling ----
step("Holding policy (1.2B) and data (90k) fixed, the fitted coefficients move smoothly with reward-model size from 3M to 3B: alpha_bon rises, beta_bon and beta_RL fall.",
  "Scene 4 - coefficients scale with RM size", function (svg) {
    var g = S("g", {}, svg);
    var defs = [
      { x: 70, t: "alpha_bon", dir: 1, col: C.teal },
      { x: 370, t: "beta_bon", dir: -1, col: C.orange },
      { x: 670, t: "beta_RL", dir: -1, col: C.purple }
    ];
    var lines = [], dots = [], labs = [];
    defs.forEach(function (d) {
      var X0 = d.x, Y0 = 360, W = 220, H = 170;
      arrow(g, X0, Y0, X0 + W, Y0, C.dim);
      arrow(g, X0, Y0, X0, Y0 - H, C.dim);
      TX(g, X0 + W, Y0 + 24, "3B", { "font-size": 13, fill: C.sub, "text-anchor": "end" });
      TX(g, X0 + 8, Y0 + 24, "3M", { "font-size": 13, fill: C.sub });
      TX(g, X0 + W / 2, Y0 - H - 14, d.t, { "font-size": 16, "font-weight": 700, fill: d.col, "text-anchor": "middle" });
      var y1 = d.dir > 0 ? Y0 - H * 0.35 : Y0 - H * 0.75;
      var y2 = d.dir > 0 ? Y0 - H * 0.8 : Y0 - H * 0.3;
      lines.push(S("line", { x1: X0 + 12, y1: y1, x2: X0 + 12, y2: y1, stroke: d.col, "stroke-width": 3 }, g));
      for (var i = 0; i < 5; i++) {
        dots.push(dot(g, X0 + 12 + i * (W - 30) / 4, y1 + (y2 - y1) * i / 4 + (i % 2 ? 8 : -8), 4, d.col));
      }
      labs.push(TX(g, X0 + W / 2, Y0 + 46, d.dir > 0 ? "rises with size" : "falls with size", { "font-size": 13, fill: C.dim, "text-anchor": "middle" }));
    });
    return {
      update: function (t) {
        for (var i = 0; i < lines.length; i++) {
          var d = defs[i];
          var y1 = d.dir > 0 ? 360 - 170 * 0.35 : 360 - 170 * 0.75;
          var y2 = d.dir > 0 ? 360 - 170 * 0.8 : 360 - 170 * 0.3;
          lines[i].setAttribute("x2", 70 + i * 300 + 12 + (220 - 30) * t);
          lines[i].setAttribute("y2", y1 + (y2 - y1) * t);
          for (var k = 0; k < 5; k++) dots[i * 5 + k].setAttribute("opacity", t > (k + 1) / 6 ? 1 : 0);
          labs[i].setAttribute("opacity", t > 0.8 ? 1 : 0);
        }
      }
    };
  });

// ---- S5: KL efficiency ----
step("BoN buys optimization cheaply: its KL is log n - (n-1)/n, so n=1,000 costs about 6 nats and n=60,000 only about 10. RL KL grows roughly quadratically with steps.",
  "Scene 5 - KL efficiency: BoN vs PPO", function (svg) {
    var g = S("g", {}, svg);
    var X0 = 110, Y0 = 380, W = 700, H = 250;
    axes(g, X0, Y0 - H, W, H, "optimization pressure (BoN: n samples; RL: steps)", "KL (nats)");
    var bon = S("path", { d: "", fill: "none", stroke: C.teal, "stroke-width": 3 }, g);
    var rl = S("path", { d: "", fill: "none", stroke: C.red, "stroke-width": 3 }, g);
    function xOf(u) { return X0 + clamp(u, 0, 1) * W; }
    function yOf(k) { return Y0 - clamp(k / 40, 0, 1) * H; }
    var d1 = dot(g, xOf(Math.log(1000) / Math.log(60000)), yOf(6), 5, C.teal);
    var l1 = TX(g, xOf(Math.log(1000) / Math.log(60000)) + 10, yOf(6) - 10, "n=1,000 ~ 6 nats", { "font-size": 14, fill: C.teal });
    var d2 = dot(g, xOf(1), yOf(10), 5, C.teal);
    var l2 = TX(g, xOf(1) - 10, yOf(10) - 12, "n=60,000 ~ 10 nats", { "font-size": 14, fill: C.teal, "text-anchor": "end" });
    var l3 = TX(g, X0 + W - 10, yOf(38) + 22, "RL: ~ quadratic in steps", { "font-size": 14, fill: C.red, "text-anchor": "end" });
    return {
      update: function (t) {
        var n = Math.floor(t * 50) + 2, s1 = "", s2 = "";
        for (var i = 0; i < n; i++) {
          var u = i / (n - 1) * t;
          var nn = Math.exp(u * Math.log(60000));
          s1 += (i ? " L " : "M ") + xOf(u).toFixed(1) + " " + yOf(Math.log(nn) - (nn - 1) / nn).toFixed(1);
          s2 += (i ? " L " : "M ") + xOf(u).toFixed(1) + " " + yOf(40 * u * u).toFixed(1);
        }
        bon.setAttribute("d", s1); rl.setAttribute("d", s2);
        var on = t > 0.9;
        [d1, l1, d2, l2, l3].forEach(function (e) { e.setAttribute("opacity", on ? 1 : 0); });
      }
    };
  });

// ---- S6: headline ----
step("Headline: the laws predict out of sample - fitted from runs up to n=1,000, they advanced-predicted an n=60,000 run at about 10 nats of KL.",
  "Scene 6 - the headline result", function (svg) {
    var g = S("g", {}, svg);
    var X0 = 140, Y0 = 300, W = 680, H = 170;
    axes(g, X0, Y0 - H, W, H, "KL divergence (nats)", "gold score");
    var aB = 0.8, bB = 0.13;
    var gp = S("path", { d: "", fill: "none", stroke: C.teal, "stroke-width": 3 }, g);
    function yOf(R) { return Y0 - clamp(R / 1.35, 0, 1) * H; }
    function xOf(kl) { return X0 + clamp(kl / 10, 0, 1) * W; }
    var pk = dot(g, xOf(9.5), yOf(Math.sqrt(9.5) * (aB - bB * Math.sqrt(9.5))), 6, C.orange);
    var pkl = TX(g, xOf(9.5) - 12, yOf(Math.sqrt(9.5) * (aB - bB * Math.sqrt(9.5))) - 14, "predicted peak region", { "font-size": 14, fill: C.orange, "text-anchor": "end" });
    var cnt = makeCounters(g, [
      { x: 200, c: C.teal, label: "n validated out-of-sample" },
      { x: 480, c: C.orange, label: "nats of KL at that n" },
      { x: 760, c: C.blue, label: "comparisons before RM gains stall" }
    ]);
    return {
      update: function (t) {
        var n = Math.floor(t * 60) + 2, s = "";
        for (var i = 0; i < n; i++) {
          var kl = i / 59 * 10 * t;
          var d = Math.sqrt(kl);
          s += (i ? " L " : "M ") + xOf(kl).toFixed(1) + " " + yOf(d * (aB - bB * d)).toFixed(1);
        }
        gp.setAttribute("d", s);
        var on = t > 0.7;
        pk.setAttribute("opacity", on ? 1 : 0); pkl.setAttribute("opacity", on ? 1 : 0);
        cnt.set([String(Math.round(60000 * ease(t))), String(Math.round(10 * ease(t))), String(Math.round(2000 * ease(t)))]);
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
    TX(svg, 40, 54, "REWARD-MODEL OVEROPTIMIZATION: A SCALING LAW", { fill: C.ink, "font-size": 23, "font-weight": 800 });
    TX(svg, 40, 84, "Gold vs proxy reward as optimization pressure grows (ICML 2023, Gao, Schulman, Hilton)", { fill: C.sub, "font-size": 16 });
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