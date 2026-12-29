// Calibrate Before Use - Zhao et al., ICML 2021
// assets/anim/calibrate-before-use-icml2021.js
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


// scenes: calibrate-before-use-icml2021 (Zhao et al., ICML 2021)
  function Y60(a) { return 360 - (a - 40) * 3.8; }

  // ---- Scene 1: permutation instability ----
  step("Same four SST-2 examples, ten different orders: the score swings by tens of points",
    "Zhao et al. - ICML 2021 - arXiv 2102.09690, Fig. 2", function (g) {
      TX(g, 60, 122, "GPT-3 2.7B, 4-shot SST-2, one fixed set of examples", { "font-size": 15, fill: C.sub });
      S("line", { x1: 120, y1: 360, x2: 860, y2: 360, stroke: C.line, "stroke-width": 2 }, g);
      S("line", { x1: 120, y1: 130, x2: 120, y2: 360, stroke: C.line, "stroke-width": 2 }, g);
      TX(g, 60, 366, "40%", { "font-size": 12, fill: C.dim });
      TX(g, 52, Y60(70) + 4, "70%", { "font-size": 12, fill: C.dim });
      TX(g, 52, Y60(100) + 4, "100%", { "font-size": 12, fill: C.dim });
      var vals = [78, 61, 88, 54.3, 72, 93.4, 66, 84, 59, 81];
      var dots = [];
      vals.forEach(function (v, i) {
        dots.push(dot(g, 160 + i * 76, Y60(v), 7, v < 60 ? C.red : C.teal));
        TX(g, 160 + i * 76, 384, "#" + (i + 1), { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
      });
      var lo = TX(g, 160 + 3 * 76, Y60(54.3) + 30, "54.3%", { "font-size": 14, "font-weight": 800, fill: C.red, "text-anchor": "middle", opacity: 0 });
      var hi = TX(g, 160 + 5 * 76, Y60(93.4) - 16, "93.4%", { "font-size": 14, "font-weight": 800, fill: C.teal, "text-anchor": "middle", opacity: 0 });
      var note = TX(g, 480, 408, "nothing about the task changed - only the order", { "font-size": 15, fill: C.sub, "text-anchor": "middle", opacity: 0 });
      return {
        update: function (t) {
          var e = ease(t);
          for (var i = 0; i < dots.length; i++) {
            dots[i].setAttribute("opacity", clamp(e * 12 - i, 0, 1));
          }
          lo.setAttribute("opacity", clamp(e * 12 - 4, 0, 1));
          hi.setAttribute("opacity", clamp(e * 12 - 6, 0, 1));
          note.setAttribute("opacity", clamp(e * 4 - 3, 0, 1));
        }
      };
    });

  // ---- Scene 2: the prompt decides the answer ----
  step("Diagnosis: majority-label and recency bias - the prompt alone steers p(Positive)",
    "Zhao et al. - ICML 2021 - arXiv 2102.09690, Fig. 4", function (g) {
      TX(g, 60, 122, "4-shot SST-2 prompts; bar = how often GPT-3 2.7B says Positive on balanced inputs", { "font-size": 15, fill: C.sub });
      var bars = [
        { lab: "P P P P", v: 1.0 },
        { lab: "N P P P", v: 0.91 },
        { lab: "P N P P", v: 0.62 },
        { lab: "P P N P", v: 0.61 },
        { lab: "P P P N", v: 0.15 }
      ];
      var rects = [], nums = [];
      bars.forEach(function (b, i) {
        var x = 150 + i * 140;
        rects.push(S("rect", { x: x, y: 360, width: 84, height: 0, fill: i === 4 ? C.red : C.teal, opacity: 0.9 }, g));
        nums.push(TX(g, x + 42, 340, "", { "font-size": 15, "font-weight": 800, fill: C.ink, "text-anchor": "middle" }));
        TX(g, x + 42, 384, b.lab, { "font-size": 15, "font-weight": 700, fill: C.sub, "text-anchor": "middle" });
      });
      S("line", { x1: 120, y1: 360, x2: 880, y2: 360, stroke: C.line, "stroke-width": 2 }, g);
      var n1 = TX(g, 150, 142, "all-Positive -> always Positive", { "font-size": 14, fill: C.orange, opacity: 0 });
      var n2 = TX(g, 880, 142, "Negative at the end wins: recency", { "font-size": 14, fill: C.red, "text-anchor": "end", opacity: 0 });
      return {
        update: function (t) {
          var e = ease(t);
          for (var i = 0; i < rects.length; i++) {
            var h = e * bars[i].v * 200;
            rects[i].setAttribute("height", h);
            rects[i].setAttribute("y", 360 - h);
            nums[i].setAttribute("y", 352 - h);
            nums[i].textContent = (bars[i].v).toFixed(2);
            nums[i].setAttribute("opacity", clamp(e * 6 - 3, 0, 1));
          }
          n1.setAttribute("opacity", clamp(e * 3 - 2, 0, 1));
          n2.setAttribute("opacity", clamp(e * 3 - 2.4, 0, 1));
        }
      };
    });

  // ---- Scene 3: content-free probe ----
  step("Measure the bias: ask the model with inputs that carry no content at all",
    "Zhao et al. - ICML 2021 - arXiv 2102.09690, sec. 4.2", function (g) {
      TX(g, 60, 128, "content-free probes on SST-2:", { "font-size": 16, "font-weight": 800, fill: C.ink });
      var chips = ["\"N/A\"", "\"[MASK]\"", "\"\""];
      chips.forEach(function (c, i) {
        S("rect", { x: 60, y: 150 + i * 46, width: 130, height: 34, rx: 8, fill: C.line }, g);
        TX(g, 125, 172 + i * 46, c, { "font-size": 16, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
      });
      var arr = S("line", { x1: 210, y1: 200, x2: 430, y2: 200, stroke: C.dim, "stroke-width": 2 }, g);
      TX(g, 320, 188, "same template,", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      TX(g, 320, 226, "examples removed", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      // gauge: 50% neutral vs measured 61.8%
      var gx = 640, gy = 250, gr = 120;
      S("path", { d: "M " + (gx - gr) + " " + gy + " A " + gr + " " + gr + " 0 0 1 " + (gx + gr) + " " + gy, fill: "none", stroke: C.line, "stroke-width": 14 }, g);
      var arc = S("path", { d: "M " + (gx - gr) + " " + gy + " A " + gr + " " + gr + " 0 0 1 " + gx + " " + (gy - gr), fill: "none", stroke: C.teal, "stroke-width": 14 }, g);
      var mid = S("line", { x1: gx, y1: gy - gr - 12, x2: gx, y2: gy - gr + 12, stroke: C.sub, "stroke-width": 2 }, g);
      TX(g, gx, gy - gr - 20, "50% neutral", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
      var val = TX(g, gx, gy + 34, "50.0%", { "font-size": 26, "font-weight": 800, fill: C.ink, "text-anchor": "middle" });
      TX(g, gx, gy + 62, "p(Positive) with nothing to read", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
      var warn = TX(g, gx, gy + 92, "61.8%: the prior is already skewed", { "font-size": 14, "font-weight": 700, fill: C.red, "text-anchor": "middle", opacity: 0 });
      return {
        update: function (t) {
          var e = ease(t);
          var p = 50 + e * 11.8;
          var ang = Math.PI * (1 - (p - 40) / 25);  // 40..65% mapped over semicircle
          var cx = gx - Math.cos(Math.PI - ang) * 0;
          void cx;
          var fx = gx - gr * Math.cos(Math.PI * ((p - 40) / 25));
          var fy = gy - gr * Math.sin(Math.PI * ((p - 40) / 25));
          arc.setAttribute("d", "M " + (gx - gr) + " " + gy + " A " + gr + " " + gr + " 0 0 1 " + fx.toFixed(1) + " " + fy.toFixed(1));
          val.textContent = p.toFixed(1) + "%";
          val.setAttribute("fill", p > 55 ? C.red : C.ink);
          warn.setAttribute("opacity", clamp(e * 3 - 2, 0, 1));
        }
      };
    });

  // ---- Scene 4: divide the prior out ----
  step("Contextual calibration: divide raw label probabilities by the content-free prior",
    "Zhao et al. - ICML 2021 - arXiv 2102.09690, Eq. 1 (toy numbers)", function (g) {
      TX(g, 60, 122, "q_hat = softmax(W p_hat + b),   W = diag(p_cf)^-1,   b = 0", { "font-size": 17, "font-weight": 800, fill: C.teal });
      function panel(x0, title, pos, neg, col) {
        TX(g, x0 + 90, 152, title, { "font-size": 15, "font-weight": 700, fill: C.sub, "text-anchor": "middle" });
        S("line", { x1: x0, y1: 350, x2: x0 + 180, y2: 350, stroke: C.line, "stroke-width": 2 }, g);
        var r1 = S("rect", { x: x0 + 20, y: 350, width: 60, height: 0, fill: col, opacity: 0.9 }, g);
        var r2 = S("rect", { x: x0 + 100, y: 350, width: 60, height: 0, fill: C.blue, opacity: 0.9 }, g);
        TX(g, x0 + 50, 372, "Pos", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
        TX(g, x0 + 130, 372, "Neg", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
        var n1 = TX(g, x0 + 50, 330, "", { "font-size": 14, "font-weight": 800, fill: C.ink, "text-anchor": "middle" });
        var n2 = TX(g, x0 + 130, 330, "", { "font-size": 14, "font-weight": 800, fill: C.ink, "text-anchor": "middle" });
        return { r1: r1, r2: r2, n1: n1, n2: n2, pos: pos, neg: neg };
      }
      var A = panel(120, "raw  p_hat", 0.55, 0.45, C.teal);
      var B = panel(660, "calibrated  q_hat", 0.43, 0.57, C.orange);
      var mid = TX(g, 480, 240, "divide by p_cf =", { "font-size": 15, fill: C.sub, "text-anchor": "middle", opacity: 0 });
      var mid2 = TX(g, 480, 266, "(0.618, 0.382)", { "font-size": 15, "font-weight": 700, fill: C.ink, "text-anchor": "middle", opacity: 0 });
      var flip = TX(g, 480, 320, "verdict flips to Negative", { "font-size": 15, "font-weight": 800, fill: C.red, "text-anchor": "middle", opacity: 0 });
      return {
        update: function (t) {
          var e = ease(t);
          var ea = clamp(e * 2.2, 0, 1);
          var eb = clamp(e * 2.2 - 1.2, 0, 1);
          function put(P, pos, neg, a) {
            var h1 = a * pos * 300, h2 = a * neg * 300;
            P.r1.setAttribute("height", h1); P.r1.setAttribute("y", 350 - h1);
            P.r2.setAttribute("height", h2); P.r2.setAttribute("y", 350 - h2);
            P.n1.setAttribute("y", 342 - h1); P.n2.setAttribute("y", 342 - h2);
            P.n1.textContent = pos.toFixed(2); P.n2.textContent = neg.toFixed(2);
          }
          put(A, A.pos, A.neg, ea);
          put(B, B.pos, B.neg, eb);
          mid.setAttribute("opacity", clamp(e * 3 - 1.4, 0, 1));
          mid2.setAttribute("opacity", clamp(e * 3 - 1.6, 0, 1));
          flip.setAttribute("opacity", clamp(e * 3 - 2.4, 0, 1));
        }
      };
    });

  // ---- Scene 5: variance collapses ----
  step("What it buys: mean climbs and the spread over training sets collapses",
    "Zhao et al. - ICML 2021 - arXiv 2102.09690, Table 1 (AGNews, GPT-3 175B, 4-shot)", function (g) {
      TX(g, 60, 122, "AGNews, GPT-3 175B, 4-shot: mean accuracy and std over 5 random example sets", { "font-size": 15, fill: C.sub });
      function bar(x0, mean, std, col, lab) {
        var ym = Y60(mean), yl = Y60(mean - std), yh = Y60(mean + std);
        var r = S("rect", { x: x0, y: 360, width: 90, height: 0, fill: col, opacity: 0.85 }, g);
        var w = S("line", { x1: x0 + 45, y1: 360, x2: x0 + 45, y2: 360, stroke: C.ink, "stroke-width": 3 }, g);
        var c1 = S("line", { x1: x0 + 20, y1: 360, x2: x0 + 70, y2: 360, stroke: C.ink, "stroke-width": 3 }, g);
        var c2 = S("line", { x1: x0 + 20, y1: 360, x2: x0 + 70, y2: 360, stroke: C.ink, "stroke-width": 3 }, g);
        var t = TX(g, x0 + 45, 340, "", { "font-size": 15, "font-weight": 800, fill: C.ink, "text-anchor": "middle" });
        TX(g, x0 + 45, 384, lab, { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
        return { r: r, w: w, c1: c1, c2: c2, t: t, ym: ym, yl: yl, yh: yh, mean: mean };
      }
      var A = bar(240, 61.0, 10.9, C.red, "baseline  61.0 +/- 10.9");
      var B = bar(620, 85.9, 1.3, C.teal, "calibrated  85.9 +/- 1.3");
      S("line", { x1: 120, y1: 360, x2: 880, y2: 360, stroke: C.line, "stroke-width": 2 }, g);
      return {
        update: function (t) {
          var e = ease(t);
          var ea = clamp(e * 2.2, 0, 1);
          var eb = clamp(e * 2.2 - 1.2, 0, 1);
          function put(P, a) {
            var h = a * (P.ym - 130 + 130);
            var top = 360 - a * (360 - P.ym);
            P.r.setAttribute("y", top); P.r.setAttribute("height", a * (360 - P.ym));
            var wl = 360 - a * (360 - P.yl), wh = 360 - a * (360 - P.yh);
            P.w.setAttribute("y1", wl); P.w.setAttribute("y2", wh);
            P.c1.setAttribute("y1", wl); P.c1.setAttribute("y2", wl);
            P.c2.setAttribute("y1", wh); P.c2.setAttribute("y2", wh);
            P.t.setAttribute("y", wh - 10);
            P.t.textContent = P.mean.toFixed(1) + " +/- " + (P === A ? (10.9 * a).toFixed(1) : (1.3).toFixed(1));
            void h;
          }
          put(A, ea); put(B, eb);
        }
      };
    });

  // ---- Scene 6: headline ----
  step("Headline: training-free calibration beats a 64x larger model",
    "Zhao et al. - ICML 2021 - arXiv 2102.09690, sec. 5.1, Tables 1 and 4", function (g) {
      TX(g, 60, 130, "q_hat = softmax(diag(p_cf)^-1  p_hat):  one division per label,", { "font-size": 17, "font-weight": 700, fill: C.ink });
      TX(g, 60, 158, "estimated from a few content-free forward passes - no training.", { "font-size": 17, "font-weight": 700, fill: C.ink });
      var counters = makeCounters(g, [
        { x: 200, c: C.teal, label: "max gain, abs points" },
        { x: 480, c: C.orange, label: "2.7B beats 175B, pts" },
        { x: 760, c: C.blue, label: "AGNews std after: 1.3" }
      ]);
      TX(g, 480, 330, "and the 0-shot to 1-shot drop disappears on 3 of 4 datasets", { "font-size": 15, fill: C.sub, "text-anchor": "middle" });
      return {
        update: function (t) {
          var e = ease(t);
          counters.set([
            (30.0 * e).toFixed(1),
            (19.3 * e).toFixed(1),
            (10.9 - 9.6 * e).toFixed(1)
          ]);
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
    TX(svg, 40, 54, "CALIBRATE BEFORE USE: FIXING FEW-SHOT PROMPTS", { fill: C.ink, "font-size": 23, "font-weight": 800 });
    TX(svg, 40, 84, "Contextual calibration: divide out the label bias a prompt induces (ICML 2021, Zhao et al.)", { fill: C.sub, "font-size": 16 });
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