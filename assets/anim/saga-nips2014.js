/* SAGA: one unbiased step at a time — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Engine shared with assets/anim/wav2vec2-neurips2020.js.
 * Usage: <script src="assets/anim/saga-nips2014.js"></script>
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
  function fmt(n) { return Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ","); }
  /* deterministic PRNG so every visitor sees the same clip */
  function mulberry32(a) {
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  /* arrow: horizontal line with head at right end; .grow(e) animates it 0→1 */
  function arrow(g, x, y, len, color, w) {
    var grp = S("g", {}, g);
    var ln = S("line", { x1: x, y1: y, x2: x + 2, y2: y, stroke: color, "stroke-width": w || 3 }, grp);
    var hd = S("path", { d: "M" + (x + len) + " " + y + " l-9 -5 v10 z", fill: color, opacity: 0 }, grp);
    return {
      g: grp,
      grow: function (e) {
        ln.setAttribute("x2", x + Math.max(2, len * e - 9));
        hd.setAttribute("transform", "translate(" + (-(1 - e) * len) + ",0)");
        hd.setAttribute("opacity", e > 0.03 ? 1 : 0);
      }
    };
  }

  /* ---------- palette (our own, on a dark card) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0"
  };
  var UNITS = ["#f5a623", "#2dd4a7", "#5aa7f0", "#c084fc", "#f472b6", "#facc15", "#34d399", "#fb923c"];

  /* ---------- shared pieces ---------- */
  function legend(parent, items, y) {
    var x = 40, i, it;
    for (i = 0; i < items.length; i++) {
      it = items[i];
      S("rect", { x: x, y: y - 11, width: 13, height: 13, rx: 3, fill: it.c }, parent);
      var t = TX(parent, x + 19, y, it.label, { "font-size": 15 });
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

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

function varrow(g, x, y1, y2, color, w) {
  var grp = S("g", {}, g);
  var ln = S("line", {x1: x, y1: y1, x2: x, y2: y1, stroke: color, "stroke-width": w || 3}, grp);
  var dir = y2 >= y1 ? 1 : -1;
  var head = S("polygon", {points: (x - 6) + "," + (y2 - 8 * dir) + " " + (x + 6) + "," + (y2 - 8 * dir) + " " + x + "," + y2, fill: color, opacity: 0}, grp);
  return { g: grp, grow: function (e) {
    ln.setAttribute("y2", lerp(y1, y2, e));
    head.setAttribute("opacity", e > 0.95 ? 1 : 0);
  } };
}
function box(g, x, y, w, h, fill, stroke) {
  return S("rect", {x: x, y: y, width: w, height: h, rx: 8, fill: fill, stroke: stroke, "stroke-width": 1.5}, g);
}
function curve(g, pts, color, w, dash) {
  var grp = S("g", {}, g);
  var attrs = {stroke: color, "stroke-width": w || 2.5, fill: "none"};
  if (dash) attrs["stroke-dasharray"] = dash;
  var segs = [];
  for (var i = 1; i < pts.length; i++) {
    segs.push(S("line", {x1: pts[i - 1][0], y1: pts[i - 1][1], x2: pts[i][0], y2: pts[i][1], stroke: color, "stroke-width": w || 2.5}, grp));
    if (dash) segs[i - 1].setAttribute("stroke-dasharray", dash);
  }
  return { g: grp, show: function (e) {
    var n = Math.ceil(e * segs.length);
    for (var i = 0; i < segs.length; i++) segs[i].setAttribute("opacity", i < n ? 1 : 0);
  } };
}
function prog(t, a, b) { return ease(clamp((t - a) / (b - a), 0, 1)); }

step("Full-gradient descent pays n gradients per step; SGD pays one, but its path jitters around the valley.", "The goal: SGD's cost with the full-gradient's clean trajectory.", function (g) {
  var valley = S("path", {d: "M 360 110 Q 480 330 600 110", fill: "none", stroke: C.line, "stroke-width": 2}, g);
  var ctr = S("line", {x1: 480, y1: 110, x2: 480, y2: 330, stroke: C.dim, "stroke-width": 1, "stroke-dasharray": "4 5"}, g);
  TX(g, 480, 352, "optimum x*", {fill: C.sub, "font-size": 14, "text-anchor": "middle"});
  var fb = arrow(g, 110, 160, 180, C.teal, 4);
  TX(g, 110, 138, "full gradient: n evals / step", {fill: C.ink, "font-size": 15, "font-weight": 700});
  TX(g, 110, 190, "smooth, straight path", {fill: C.sub, "font-size": 13});
  var pts = [], x = 660, y = 140;
  for (var i = 0; i < 14; i++) { pts.push([x, y]); x += 18; y += (i % 2 === 0 ? 26 : -22) + (i % 4 === 1 ? 8 : 0); }
  var sg = curve(g, pts, C.red, 2.5);
  TX(g, 660, 118, "SGD: 1 eval / step", {fill: C.ink, "font-size": 15, "font-weight": 700});
  TX(g, 660, 320, "same budget, jittery path", {fill: C.sub, "font-size": 13});
  var faders = [[fb, 0.0, 0.45], [sg, 0.35, 1.0]];
  return { update: function (t) {
    for (var i = 0; i < faders.length; i++) {
      var e = prog(t, faders[i][1], faders[i][2]);
      if (faders[i][0].grow) faders[i][0].grow(e); else faders[i][0].show(e);
    }
    valley.setAttribute("opacity", 0.4 + 0.6 * prog(t, 0, 0.2));
    ctr.setAttribute("opacity", prog(t, 0, 0.2));
  } };
});

step("SAG and SAGA both keep a table: one stored gradient f'_i(phi_i) per sample. Each step refreshes exactly one row.", "Cost per step: a single gradient evaluation, like SGD.", function (g) {
  TX(g, 80, 130, "stored-gradient table", {fill: C.ink, "font-size": 17, "font-weight": 700});
  var rows = [];
  for (var i = 0; i < 6; i++) {
    var y = 150 + i * 46;
    var r = S("g", {}, g);
    box(r, 80, y, 90, 36, "#141b23", C.line);
    TX(r, 125, y + 23, "phi_" + (i + 1), {fill: C.sub, "font-size": 14, "text-anchor": "middle"});
    box(r, 190, y, 150, 36, "#141b23", C.line);
    TX(r, 265, y + 23, "f'_" + (i + 1) + "(phi_" + (i + 1) + ")", {fill: C.sub, "font-size": 14, "text-anchor": "middle"});
    rows.push(r);
  }
  var hi = S("g", {opacity: 0}, g);
  box(hi, 74, 144, 272, 48, "none", C.orange);
  TX(hi, 370, 173, "row j refreshed at x^k", {fill: C.orange, "font-size": 15, "font-weight": 700});
  var st = TX(g, 560, 150, "step k: pick j, refresh row j, step", {fill: C.sub, "font-size": 15});
  var cost = box(g, 560, 180, 300, 90, "#141b23", C.teal);
  TX(g, 580, 212, "1 gradient eval / step", {fill: C.teal, "font-size": 18, "font-weight": 800});
  TX(g, 580, 240, "table: n rows (n x d floats;", {fill: C.sub, "font-size": 13});
  TX(g, 580, 258, "one float each for binary / least squares)", {fill: C.sub, "font-size": 13});
  return { update: function (t) {
    var j = Math.floor(clamp(t * 6, 0, 5.999));
    hi.setAttribute("transform", "translate(0," + (j * 46) + ")");
    hi.setAttribute("opacity", prog(t, 0.1, 0.3));
    st.setAttribute("opacity", prog(t, 0, 0.15));
    cost.setAttribute("opacity", prog(t, 0.4, 0.6));
  } };
});

step("SAGA's estimator: fresh gradient at x^k, minus the stale row it replaces, plus the table average. That combination is unbiased.", "Variance falls because the stored gradient is highly correlated with the fresh one.", function (g) {
  var chips = [];
  var defs = [["fresh f'_j(x^k)", C.teal, 70], ["minus stale f'_j(phi_j)", C.sub, 268], ["plus table mean", C.blue, 466]];
  for (var i = 0; i < 3; i++) {
    var c = S("g", {opacity: 0}, g);
    box(c, defs[i][2], 120, 180, 56, "#141b23", defs[i][1]);
    TX(c, defs[i][2] + 90, 145, defs[i][0], {fill: C.ink, "font-size": 13, "text-anchor": "middle"});
    chips.push(c);
  }
  var out = S("g", {opacity: 0}, g);
  box(out, 250, 210, 460, 60, "#0e2a22", C.teal);
  TX(out, 480, 237, "= unbiased estimate of f'(x^k)", {fill: C.teal, "font-size": 18, "font-weight": 800, "text-anchor": "middle"});
  TX(out, 480, 258, "expectation equals the true full gradient at the current point", {fill: C.sub, "font-size": 13, "text-anchor": "middle"});
  var vb = S("rect", {x: 150, y: 420, width: 70, height: 0, fill: C.red}, g);
  var tb = S("rect", {x: 260, y: 420, width: 70, height: 0, fill: C.teal}, g);
  var lb1 = TX(g, 185, 440, "SGD var", {fill: C.sub, "font-size": 13, "text-anchor": "middle"});
  var lb2 = TX(g, 295, 440, "SAGA var", {fill: C.sub, "font-size": 13, "text-anchor": "middle"});
  var note = TX(g, 380, 380, "Var(theta) = alpha^2 [ Var(X) + Var(Y) - 2 Cov(X, Y) ]", {fill: C.sub, "font-size": 15});
  TX(g, 380, 404, "Cov(X, Y) big -> the -2 Cov term eats the noise", {fill: C.dim, "font-size": 13});
  return { update: function (t) {
    for (var i = 0; i < 3; i++) chips[i].setAttribute("opacity", prog(t, 0.05 + i * 0.12, 0.17 + i * 0.12));
    out.setAttribute("opacity", prog(t, 0.45, 0.6));
    note.setAttribute("opacity", prog(t, 0.55, 0.7));
    var e = prog(t, 0.6, 0.95);
    vb.setAttribute("height", 120 * e); vb.setAttribute("y", 420 - 120 * e);
    tb.setAttribute("height", 34 * e); tb.setAttribute("y", 420 - 34 * e);
    lb1.setAttribute("opacity", e); lb2.setAttribute("opacity", e);
  } };
});

step("One lens for the whole family: theta_alpha = alpha (X - Y) + E[Y]. Turn the dial alpha and bias trades against variance.", "SAG sits at alpha = 1/n (biased); SAGA and SVRG at alpha = 1 (unbiased).", function (g) {
  var bias = [], varc = [];
  for (var i = 0; i <= 40; i++) {
    var u = i / 40, x = 140 + 680 * u;
    bias.push([x, 300 - 120 * Math.exp(-3 * u) - 20]);
    varc.push([x, 300 - 30 - 90 * u]);
  }
  var cb = curve(g, bias, C.red, 3);
  var cv = curve(g, varc, C.blue, 3);
  TX(g, 830, 278, "bias", {fill: C.red, "font-size": 15, "font-weight": 700});
  TX(g, 830, 184, "variance", {fill: C.blue, "font-size": 15, "font-weight": 700});
  var track = S("line", {x1: 140, y1: 380, x2: 820, y2: 380, stroke: C.line, "stroke-width": 4}, g);
  var knob = S("circle", {cx: 140, cy: 380, r: 12, fill: C.orange}, g);
  TX(g, 140, 412, "alpha = 0: pure E[Y], stale", {fill: C.sub, "font-size": 13});
  TX(g, 820, 412, "alpha = 1: unbiased", {fill: C.sub, "font-size": 13, "text-anchor": "end"});
  var mSag = S("g", {opacity: 0}, g);
  varrow(mSag, 205, 300, 362, C.sub, 2);
  TX(mSag, 205, 300, "SAG 1/n", {fill: C.sub, "font-size": 13, "text-anchor": "middle"});
  var mSaga = S("g", {opacity: 0}, g);
  varrow(mSaga, 760, 250, 362, C.teal, 2);
  TX(mSaga, 760, 240, "SAGA, SVRG  1", {fill: C.teal, "font-size": 13, "text-anchor": "middle"});
  return { update: function (t) {
    var e = prog(t, 0.05, 0.75);
    cb.show(e); cv.show(e);
    knob.setAttribute("cx", lerp(140, 820, e));
    mSag.setAttribute("opacity", prog(t, 0.35, 0.5) * (1 - prog(t, 0.8, 0.9)));
    mSaga.setAttribute("opacity", prog(t, 0.8, 0.95));
    track.setAttribute("opacity", prog(t, 0, 0.15));
  } };
});

step("The payoff in theory: a potential that contracts every step under strong convexity, and O(1/k) even without it.", "gamma = 1/(2(mu n + L)) linear; gamma = 1/(3L) convex, and adaptive to hidden mu.", function (g) {
  TX(g, 90, 118, "strongly convex: E[T^{k+1}] <= (1 - 1/kappa) T^k", {fill: C.ink, "font-size": 16, "font-weight": 700});
  var ax1 = S("g", {}, g);
  S("line", {x1: 100, y1: 160, x2: 100, y2: 400, stroke: C.line, "stroke-width": 1.5}, ax1);
  S("line", {x1: 100, y1: 400, x2: 440, y2: 400, stroke: C.line, "stroke-width": 1.5}, ax1);
  var p1 = [];
  for (var i = 0; i <= 30; i++) { var u = i / 30; p1.push([100 + 340 * u, 170 + 220 * (1 - Math.exp(-4.5 * u))]); }
  var c1 = curve(g, p1, C.teal, 3);
  TX(g, 450, 396, "k", {fill: C.sub, "font-size": 13});
  TX(g, 60, 170, "T^k", {fill: C.sub, "font-size": 13});
  TX(g, 90, 146, "convex: E[F(xbar^k)] - F(x*) <= 4n/k * gap", {fill: C.ink, "font-size": 16, "font-weight": 700});
  S("line", {x1: 550, y1: 160, x2: 550, y2: 400, stroke: C.line, "stroke-width": 1.5}, g);
  S("line", {x1: 550, y1: 400, x2: 890, y2: 400, stroke: C.line, "stroke-width": 1.5}, g);
  var p2 = [];
  for (var i = 0; i <= 30; i++) { var u = i / 30; p2.push([550 + 340 * u, 170 + 220 * (1 - 1 / (1 + 6 * u))]); }
  var c2 = curve(g, p2, C.red, 3);
  TX(g, 900, 396, "k", {fill: C.sub, "font-size": 13});
  var adapt = TX(g, 430, 440, "same gamma adapts to hidden mu: rate (1 - min{1/(4n), mu/(3L)})^k", {fill: C.orange, "font-size": 14});
  return { update: function (t) {
    c1.show(prog(t, 0.05, 0.5));
    c2.show(prog(t, 0.4, 0.85));
    adapt.setAttribute("opacity", prog(t, 0.85, 1));
  } };
});

step("Figure 2 in miniature: on MNIST, COVTYPE, IJCNN1 and MILLIONSONG, SAGA tracks the best methods at one gradient per step.", "Finito (perm) fastest per epoch but costliest per step; SAG lags early; SVRG pays double the gradients per epoch.", function (g) {
  S("line", {x1: 100, y1: 110, x2: 100, y2: 420, stroke: C.line, "stroke-width": 1.5}, g);
  S("line", {x1: 100, y1: 420, x2: 700, y2: 420, stroke: C.line, "stroke-width": 1.5}, g);
  var ticks = [["10^0", 120], ["10^-4", 200], ["10^-8", 290], ["10^-12", 380]];
  for (var i = 0; i < ticks.length; i++) {
    TX(g, 92, ticks[i][1] + 4, ticks[i][0], {fill: C.sub, "font-size": 12, "text-anchor": "end"});
    S("line", {x1: 100, y1: ticks[i][1], x2: 700, y2: ticks[i][1], stroke: C.line, "stroke-width": 0.5, opacity: 0.5}, g);
  }
  TX(g, 400, 448, "gradient evaluations / n", {fill: C.sub, "font-size": 13, "text-anchor": "middle"});
  function mk(col, dash, f) {
    var p = [];
    for (var i = 0; i <= 40; i++) { var u = i / 40; p.push([100 + 600 * u, clamp(120 + f(u) * 260, 118, 418)]); }
    return curve(g, p, col, 2.5, dash);
  }
  var cF = mk(C.blue, "3 4", function (u) { return 0.15 + 3.1 * Math.pow(u, 0.55); });
  var cS = mk("#e8eef4", null, function (u) { return 0.1 + 3.2 * Math.pow(u, 0.62); });
  var cV = mk(C.teal, "6 4", function (u) { return 0.2 + 2.6 * Math.pow(u, 0.7); });
  var cG = mk(C.red, null, function (u) { return 0.35 + 3.0 * Math.pow(u, 1.5); });
  var lg = [["Finito perm", C.blue, "3 4"], ["SAGA", "#e8eef4", null], ["SVRG", C.teal, "6 4"], ["SAG", C.red, null]];
  for (var i = 0; i < 4; i++) {
    var y = 130 + i * 34;
    S("line", {x1: 740, y1: y, x2: 775, y2: y, stroke: lg[i][1], "stroke-width": 3}, g);
    if (lg[i][2]) g.lastChild.setAttribute("stroke-dasharray", lg[i][2]);
    TX(g, 785, y + 4, lg[i][0], {fill: C.sub, "font-size": 13});
  }
  var stat = S("g", {opacity: 0}, g);
  box(stat, 740, 300, 180, 96, "#0e2a22", C.teal);
  TX(stat, 830, 336, "1 grad / step", {fill: C.teal, "font-size": 19, "font-weight": 800, "text-anchor": "middle"});
  TX(stat, 830, 362, "linear rates without", {fill: C.ink, "font-size": 13, "text-anchor": "middle"});
  TX(stat, 830, 380, "strong convexity", {fill: C.ink, "font-size": 13, "text-anchor": "middle"});
  return { update: function (t) {
    cF.show(prog(t, 0.05, 0.6));
    cS.show(prog(t, 0.15, 0.7));
    cV.show(prog(t, 0.25, 0.8));
    cG.show(prog(t, 0.35, 0.9));
    stat.setAttribute("opacity", prog(t, 0.85, 1));
  } };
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
    TX(svg, 40, 54, "SAGA: one unbiased step at a time", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Variance reduction with a stored-gradient table, for composite objectives", { "font-size": 17, fill: C.sub });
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