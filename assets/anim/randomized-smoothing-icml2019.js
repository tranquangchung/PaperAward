// Randomized Smoothing - Cohen, Rosenfeld & Kolter, ICML 2019
// assets/anim/randomized-smoothing-icml2019.js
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


// scenes: randomized-smoothing-icml2019 (Cohen, Rosenfeld & Kolter, ICML 2019)
  function slcg(seed) {
    var s = seed;
    return function () { s = (s * 1664525 + 1013904223) % 4294967296; return s / 4294967296; };
  }

  // ---- Scene 1: decision regions vs the Gaussian noise ball ----
  step("A base classifier's decision regions, and the Gaussian cloud of noisy copies around x",
    "Cohen, Rosenfeld & Kolter - ICML 2019 - arXiv 1902.02918, Fig. 1-2", function (g) {
      S("rect", { x: 60, y: 110, width: 320, height: 150, fill: C.red, opacity: 0.55 }, g);
      S("rect", { x: 380, y: 110, width: 120, height: 80, fill: C.orange, opacity: 0.5 }, g);
      S("rect", { x: 590, y: 110, width: 310, height: 280, fill: C.teal, opacity: 0.4 }, g);
      S("circle", { cx: 480, cy: 250, r: 110, fill: C.blue, opacity: 0.85 }, g);
      var rnd = slcg(7);
      var noise = [];
      var tries = 0;
      while (noise.length < 70 && tries < 400) {
        tries++;
        var dx = (rnd() - 0.5) * 280, dy = (rnd() - 0.5) * 280;
        if (dx * dx + dy * dy > 140 * 140) continue;
        var inside = dx * dx + dy * dy < 110 * 110;
        noise.push({ el: dot(g, 480 + dx, 250 + dy, 3, inside ? C.ink : C.orange), in: inside });
      }
      [35, 70, 105, 140].forEach(function (r) {
        S("circle", { cx: 480, cy: 250, r: r, fill: "none", stroke: C.dim, "stroke-dasharray": "4 5" }, g);
      });
      dot(g, 480, 250, 5, C.ink);
      TX(g, 492, 244, "x", { "font-size": 16, "font-weight": 800, fill: C.ink });
      TX(g, 60, 380, "noisy copies x + eps,  eps ~ N(0, sigma^2 I),  sigma = 0.5", { "font-size": 15, fill: C.sub });
      var vote = TX(g, 60, 350, "majority vote -> g(x)", { "font-size": 16, "font-weight": 800, fill: C.teal });
      return {
        update: function (t) {
          var e = ease(t);
          for (var i = 0; i < noise.length; i++) {
            noise[i].el.setAttribute("opacity", i < e * noise.length ? 1 : 0);
          }
          vote.setAttribute("opacity", clamp(e * 3 - 2.2, 0, 1));
        }
      };
    });

  // ---- Scene 2: the poll (vote counts) ----
  step("One poll of n = 10,000 noisy copies: the vote counts are all the certificate uses",
    "Cohen, Rosenfeld & Kolter - ICML 2019 - sec. 3.2, Table 4 setting", function (g) {
      TX(g, 60, 130, "n = 10,000 noisy copies,  sigma = 0.25", { "font-size": 16, "font-weight": 800, fill: C.ink });
      var bars = [
        { x: 260, v: 9500, col: C.blue, lab: "top class cA" },
        { x: 450, v: 400, col: C.teal, lab: "runner-up cB" },
        { x: 640, v: 100, col: C.red, lab: "third class" }
      ];
      var rects = [], nums = [];
      bars.forEach(function (b) {
        rects.push(S("rect", { x: b.x, y: 360, width: 110, height: 0, fill: b.col, opacity: 0.9 }, g));
        nums.push(TX(g, b.x + 55, 340, "0", { "font-size": 18, "font-weight": 800, fill: C.ink, "text-anchor": "middle" }));
        TX(g, b.x + 55, 385, b.lab, { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
      });
      S("line", { x1: 220, y1: 360, x2: 800, y2: 360, stroke: C.line, "stroke-width": 2 }, g);
      return {
        update: function (t) {
          var e = ease(t);
          bars.forEach(function (b, i) {
            var h = e * (b.v / 9500) * 175;
            rects[i].setAttribute("height", h);
            rects[i].setAttribute("y", 360 - h);
            nums[i].setAttribute("y", 352 - h);
            nums[i].textContent = String(Math.round(e * b.v));
          });
        }
      };
    });

  // ---- Scene 3: the binomial test (PREDICT) ----
  step("PREDICT: a two-sided binomial test on the top-two counts; close polls abstain",
    "Cohen, Rosenfeld & Kolter - ICML 2019 - sec. 3.2.1, Prop. 1", function (g) {
      TX(g, 60, 130, "two-sided binomial test on (nA = 9,500, nB = 400)", { "font-size": 16, "font-weight": 800, fill: C.ink });
      S("rect", { x: 180, y: 250, width: 90, height: 20, fill: C.red, opacity: 0.35 }, g);
      S("rect", { x: 270, y: 250, width: 510, height: 20, fill: C.teal, opacity: 0.3 }, g);
      S("line", { x1: 270, y1: 240, x2: 270, y2: 280, stroke: C.sub, "stroke-width": 2 }, g);
      TX(g, 270, 300, "p = alpha = 0.001", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      TX(g, 225, 230, "abstain", { "font-size": 14, "font-weight": 800, fill: C.red, "text-anchor": "middle" });
      TX(g, 525, 230, "significant: return cA_hat", { "font-size": 14, "font-weight": 800, fill: C.teal, "text-anchor": "middle" });
      TX(g, 480, 330, "schematic: more poll samples -> the vote gap grows -> p-value shrinks", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      var mark = dot(g, 200, 260, 8, C.red);
      var verdict = TX(g, 480, 362, "", { "font-size": 17, "font-weight": 800, fill: C.teal, "text-anchor": "middle" });
      return {
        update: function (t) {
          var e = ease(t);
          var x = 200 + e * 540;
          var sig = x >= 270;
          mark.setAttribute("cx", x);
          mark.setAttribute("fill", sig ? C.teal : C.red);
          verdict.textContent = sig ? "p-value <= alpha = 0.001  ->  return cA_hat" : "poll too close: abstain";
          verdict.setAttribute("fill", sig ? C.teal : C.red);
        }
      };
    });

  // ---- Scene 4: the certified radius ----
  step("The vote margin converts into a certified ell2 radius: nothing inside can flip g",
    "Cohen, Rosenfeld & Kolter - ICML 2019 - Thm. 1, eq. (3)", function (g) {
      var cx = 480, cy = 260, scale = 125;
      var R = 0.82;
      var ball = S("circle", { cx: cx, cy: cy, r: 0, fill: C.teal, opacity: 0.22 }, g);
      [30, 60, 90].forEach(function (r) {
        S("circle", { cx: cx, cy: cy, r: r, fill: "none", stroke: C.dim, "stroke-dasharray": "4 5" }, g);
      });
      var ring = S("circle", { cx: cx, cy: cy, r: 0, fill: "none", stroke: C.teal, "stroke-width": 3 }, g);
      var arr = S("line", { x1: cx, y1: cy, x2: cx + 4, y2: cy, stroke: C.orange, "stroke-width": 2 }, g);
      var wall = S("line", { x1: cx + R * scale, y1: 180, x2: cx + R * scale, y2: 340, stroke: C.red, "stroke-width": 3, opacity: 0 }, g);
      var wlab = TX(g, cx + R * scale + 12, 264, "a delta this long can flip the vote", { "font-size": 13, fill: C.red, opacity: 0 });
      dot(g, cx, cy, 5, C.ink);
      TX(g, 60, 130, "R = sigma (Phi^-1(pA) - Phi^-1(pB)) = 0.25 x (1.645 + 1.645) = 0.82", { "font-size": 16, "font-weight": 800, fill: C.ink });
      TX(g, 60, 392, "inside the ball: prediction provably stays cA   |   outside: no guarantee", { "font-size": 15, fill: C.sub });
      return {
        update: function (t) {
          var e = ease(t);
          var r = e * R * scale;
          ring.setAttribute("r", r);
          ball.setAttribute("r", r);
          var tip = Math.min(r, R * scale - 6);
          arr.setAttribute("x2", cx + tip);
          wall.setAttribute("opacity", e > 0.95 ? 1 : 0);
          wlab.setAttribute("opacity", e > 0.95 ? 1 : 0);
        }
      };
    });

  // ---- Scene 5: the sample ceiling ----
  step("Best case f(x) = cA everywhere: the certifiable radius still grows only slowly in n",
    "Cohen, Rosenfeld & Kolter - ICML 2019 - sec. 3.2.2, Fig. 5 (right)", function (g) {
      var pts = [[2, 1.5], [2.5, 1.9], [3, 2.46], [3.5, 2.86], [4, 3.15], [4.5, 3.44], [5, 3.73], [5.5, 4.05], [6, 4.38]];
      var X = function (lx) { return 200 + (lx - 2) * 140; };
      var Y = function (r) { return 360 - r * 44; };
      S("line", { x1: 200, y1: 360, x2: 900, y2: 360, stroke: C.sub, "stroke-width": 2 }, g);
      S("line", { x1: 200, y1: 360, x2: 200, y2: 130, stroke: C.sub, "stroke-width": 2 }, g);
      [2, 3, 4, 5, 6].forEach(function (lx) {
        TX(g, X(lx), 385, "10^" + lx, { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      });
      [0, 1, 2, 3, 4].forEach(function (r) {
        TX(g, 188, Y(r) + 4, String(r), { "font-size": 13, fill: C.dim, "text-anchor": "end" });
      });
      TX(g, 550, 410, "number of samples n (log scale)", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
      TX(g, 60, 245, "radius R", { "font-size": 14, fill: C.sub });
      TX(g, 60, 130, "R = sigma Phi^-1(alpha^(1/n)),  alpha = 0.001,  sigma = 1", { "font-size": 16, "font-weight": 800, fill: C.ink });
      var path = S("path", { d: "M " + pts.map(function (p) { return X(p[0]) + " " + Y(p[1]); }).join(" L "), fill: "none", stroke: C.blue, "stroke-width": 3 }, g);
      var marks = [[2, 1.5], [4, 3.15], [6, 4.38]];
      var dotsE = marks.map(function (m) { return dot(g, X(m[0]), Y(m[1]), 5, C.blue); });
      var labs = marks.map(function (m, i) {
        dot(g, 660, 262 + i * 26, 5, C.blue);
        return TX(g, 674, 267 + i * 26, "n = 10^" + m[0] + " samples  ->  R = " + m[1], { "font-size": 13, "font-weight": 800, fill: C.teal });
      });
      return {
        update: function (t) {
          var e = ease(t);
          path.setAttribute("opacity", e > 0.05 ? 1 : 0);
          var tot = path.getTotalLength ? path.getTotalLength() : 600;
          if (path.getTotalLength) path.setAttribute("stroke-dasharray", tot + " " + tot), path.setAttribute("stroke-dashoffset", tot * (1 - e));
          dotsE.forEach(function (d, i) { d.setAttribute("opacity", e > (i + 1) / 4 ? 1 : 0); });
          labs.forEach(function (l, i) { l.setAttribute("opacity", e > (i + 1) / 4 ? 1 : 0); });
        }
      };
    });

  // ---- Scene 6: headline ImageNet certified accuracy ----
  step("Headline: certified top-1 accuracy on ImageNet, sigma controls the radius it survives",
    "Cohen, Rosenfeld & Kolter - ICML 2019 - Table 1-2, Fig. 6 (bottom)", function (g) {
      var X = function (r) { return 220 + r * 180; };
      var Y = function (a) { return 360 - a * 300; };
      S("line", { x1: 220, y1: 360, x2: 800, y2: 360, stroke: C.sub, "stroke-width": 2 }, g);
      S("line", { x1: 220, y1: 360, x2: 220, y2: 130, stroke: C.sub, "stroke-width": 2 }, g);
      [0, 0.5, 1, 1.5, 2, 2.5, 3].forEach(function (r) {
        TX(g, X(r), 385, r.toFixed(1), { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      });
      [0, 0.25, 0.5].forEach(function (a) {
        TX(g, 208, Y(a) + 4, a.toFixed(2), { "font-size": 13, fill: C.dim, "text-anchor": "end" });
      });
      TX(g, 510, 410, "ell2 radius r", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
      TX(g, 130, 240, "cert. acc.", { "font-size": 14, fill: C.sub });
      var curves = [
        { col: C.teal, lab: "sigma=0.25", pts: [[0, 0.67], [0.5, 0.49], [1, 0], [1.5, 0], [2, 0], [2.5, 0], [3, 0]] },
        { col: C.orange, lab: "sigma=0.5", pts: [[0, 0.57], [0.5, 0.46], [1, 0.37], [1.5, 0.29], [2, 0], [2.5, 0], [3, 0]] },
        { col: C.blue, lab: "sigma=1.0", pts: [[0, 0.44], [0.5, 0.38], [1, 0.33], [1.5, 0.26], [2, 0.19], [2.5, 0.15], [3, 0.12]] }
      ];
      curves.forEach(function (c, i) {
        c.path = S("path", { d: "M " + c.pts.map(function (p) { return X(p[0]) + " " + Y(p[1]); }).join(" L "), fill: "none", stroke: c.col, "stroke-width": 3 }, g);
        TX(g, 640, 150 + i * 22, c.lab, { "font-size": 14, "font-weight": 800, fill: c.col });
      });
      var ctr = makeCounters(g, [{ x: 480, c: C.teal, label: "certified top-1 at ell2 < 127/255 (sigma=0.25)" }]);
      TX(g, 640, 220, "random guessing: 0.1%", { "font-size": 13, fill: C.dim });
      return {
        update: function (t) {
          var e = ease(t);
          curves.forEach(function (c) { c.path.setAttribute("opacity", e > 0.05 ? 1 : 0); });
          ctr.set([Math.floor(e * 49) + "%"]);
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
    TX(svg, 40, 54, "RANDOMIZED SMOOTHING: CERTIFYING ROBUSTNESS", { fill: C.ink, "font-size": 23, "font-weight": 800 });
    TX(svg, 40, 84, "Certified Adversarial Robustness via Randomized Smoothing (ICML 2019, Cohen, Rosenfeld & Kolter)", { fill: C.sub, "font-size": 16 });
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