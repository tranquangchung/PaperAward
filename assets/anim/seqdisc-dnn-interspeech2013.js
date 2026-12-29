(function () {
  "use strict";
  var NS = "http://www.w3.org/2000/svg";
  var C = { bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f", line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623", blue: "#5aa7f0", grey: "#3d4956", purple: "#c084fc" };

  function S(tag, attrs, parent) {
    var e = document.createElementNS(NS, tag);
    for (var k in attrs) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  }
  function TX(parent, x, y, str, attrs) {
    attrs = attrs || {};
    attrs.x = x; attrs.y = y;
    var t = S("text", attrs, parent);
    t.textContent = str;
    if (!attrs.fill) t.setAttribute("fill", C.sub);
    if (!attrs["font-size"]) t.setAttribute("font-size", 16);
    return t;
  }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function ease(t) { return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }

  function arrow(g, x1, y1, x2, y2, col, w) {
    col = col || C.sub; w = w || 2;
    S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: col, "stroke-width": w }, g);
    var ang = Math.atan2(y2 - y1, x2 - x1), L = 9;
    var p1x = x2 - L * Math.cos(ang - 0.42), p1y = y2 - L * Math.sin(ang - 0.42);
    var p2x = x2 - L * Math.cos(ang + 0.42), p2y = y2 - L * Math.sin(ang + 0.42);
    S("path", { d: "M" + x2 + " " + y2 + " L" + p1x + " " + p1y + " L" + p2x + " " + p2y + " Z", fill: col }, g);
  }

  function box(g, x, y, w, h, title, sub, col) {
    var bg = S("g", {}, g);
    S("rect", { x: x, y: y, width: w, height: h, rx: 10, fill: "#131a22", stroke: col || C.line, "stroke-width": 1.5 }, bg);
    TX(bg, x + w / 2, sub ? y + 27 : y + h / 2 + 6, title, { "font-size": 17, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
    if (sub) TX(bg, x + w / 2, y + 48, sub, { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
    return bg;
  }

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  /* ---- Scene 1: CE looks per frame, errors happen per sequence ---- */
  step("Cross-entropy trains each frame against one label — but recognition errors are sequence-level: one swapped word poisons the whole utterance.",
    "Frame CE gradient: y - delta(s). The right target, wrong question.",
    function (g) {
      TX(g, 40, 122, "Utterance (phones):", { "font-size": 15, fill: C.ink, "font-weight": 700 });
      var phones = ["S", "AH", "1", "K", "IH", "1", "NG"];
      var bad = 3;
      for (var i = 0; i < phones.length; i++) {
        var x = 40 + i * 96;
        var col = i === bad ? C.red : C.teal;
        S("rect", { x: x, y: 136, width: 84, height: 44, rx: 8, fill: "#131a22", stroke: col, "stroke-width": 2 }, g);
        TX(g, x + 42, 164, phones[i], { "font-size": 18, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
      }
      TX(g, 40 + bad * 96 + 42, 200, "heard as K", { "font-size": 13, fill: C.red, "text-anchor": "middle" });
      arrow(g, 40 + bad * 96 + 42, 208, 40 + bad * 96 + 42, 228, C.red, 2);
      box(g, 60, 240, 340, 118, "Frame CE: gradient = y - delta(s)", "only this frame's label vs. its posterior", C.teal);
      var bars = [];
      for (var j = 0; j < 7; j++) {
        var bx = 470 + j * 56;
        var hgt = j === bad ? 66 : 22;
        var b = S("rect", { x: bx, y: 400, width: 34, height: 0, rx: 4, fill: j === bad ? C.red : C.grey }, g);
        bars.push(b);
      }
      TX(g, 40 + 6 * 56 + 30, 424, "per-frame gradient size:", { "font-size": 14, fill: C.dim });
      TX(g, 60, 392, "the CE update for the wrong frame looks almost normal —", { "font-size": 14, fill: C.sub });
      TX(g, 60, 412, "yet the decoded sequence is wrong end to end.", { "font-size": 14, fill: C.sub });
      var up = [];
      for (var k = 0; k < 3; k++) up.push(S("path", { d: "M0 0", fill: "none" }, g));
      return {
        update: function (t) {
          for (var j = 0; j < 7; j++) {
            var hgt = (j === bad ? 66 : 22) * ease(clamp(t * 1.6 - j * 0.08, 0, 1));
            bars[j].setAttribute("height", hgt);
            bars[j].setAttribute("y", 400 - hgt);
          }
        }
      };
    });

  /* ---- Scene 2: the lattice = numerator vs denominator ---- */
  step("Sequence training scores the reference against every competing hypothesis in a decoding lattice — the denominator occupancies are the negative examples.",
    "gamma^DEN(t,s): what the model currently believes, summed over all lattice paths.",
    function (g) {
      TX(g, 40, 122, "Decoding lattice for one utterance:", { "font-size": 15, fill: C.ink, "font-weight": 700 });
      var y0 = 150, xs = [60, 220, 380, 540, 700], ye = 860;
      var refY = [y0 + 40, y0 + 40, y0 + 40, y0 + 40, y0 + 40];
      var altY = [y0 + 130, y0 + 100, y0 + 130, y0 + 100, y0 + 130];
      var alt2Y = [y0 + 210, y0 + 240, y0 + 210, y0 + 240, y0 + 210];
      function path(ys, col, w, dash) {
        var d = "M" + xs[0] + " " + ys[0];
        for (var i = 1; i < 5; i++) d += " L" + xs[i] + " " + ys[i];
        S("path", { d: d, fill: "none", stroke: col, "stroke-width": w, "stroke-dasharray": dash || "" }, g);
      }
      path(altY, C.red, 2, "6 4");
      path(alt2Y, C.orange, 2, "6 4");
      var ref = S("path", { d: "", fill: "none", stroke: C.teal, "stroke-width": 3.5 }, g);
      var refTx = TX(g, 870, 200, "reference S UH N T", { "font-size": 13, fill: C.teal });
      TX(g, 770, 285, "hyp 1: S UH M T", { "font-size": 13, fill: C.red });
      TX(g, 770, 395, "hyp 2: S AH N D", { "font-size": 13, fill: C.orange });
      S("line", { x1: 40, y1: y0 + 30, x2: 920, y2: y0 + 30, stroke: C.line, "stroke-width": 1 }, g);
      var nodes = [];
      for (var i = 0; i < 5; i++) {
        var n1 = S("circle", { cx: xs[i], cy: refY[i], r: 7, fill: C.teal }, g);
        var n2 = S("circle", { cx: xs[i], cy: altY[i], r: 5, fill: C.red }, g);
        var n3 = S("circle", { cx: xs[i], cy: alt2Y[i], r: 5, fill: C.orange }, g);
        nodes.push([n1, n2, n3]);
      }
      var num = box(g, 60, 410, 250, 84, "NUMERATOR: p(ref | O)", "the hypothesis we want to win", C.teal);
      var den = box(g, 350, 410, 330, 84, "DENOMINATOR: sum over ALL paths", "gamma^DEN(t,s) = belief mass at (t,s)", C.red);
      TX(g, 316, 458, "vs", { "font-size": 18, fill: C.dim });
      TX(g, 710, 435, "MMI objective:", { "font-size": 15, fill: C.ink, "font-weight": 700 });
      TX(g, 710, 458, "F = sum_u log p(ref)/sum p(all)", { "font-size": 15, fill: C.sub });
      TX(g, 710, 480, "push the ratio up over epochs", { "font-size": 13, fill: C.dim });
      return {
        update: function (t) {
          var pr = ease(clamp(t * 1.4, 0, 1));
          var d = "M" + xs[0] + " " + refY[0];
          for (var i = 1; i < 5; i++) d += " L" + xs[i] + " " + lerp(altY[i], refY[i], pr);
          ref.setAttribute("d", d);
          var pulse = 0.5 + 0.5 * Math.sin(t * 12);
          den.setAttribute("opacity", 0.75 + 0.25 * pulse);
        }
      };
    });

  /* ---- Scene 3: MMI gradient = push up ref, push down belief ---- */
  step("Differentiating the ratio gives a one-line gradient: kappa * (delta - gamma^DEN). Push the reference state up, push down whatever the model currently believes.",
    "Same backprop as CE — only the output-layer target changed.",
    function (g) {
      TX(g, 40, 126, "For each (time t, state s):", { "font-size": 15, fill: C.ink, "font-weight": 700 });
      box(g, 60, 150, 380, 92, "d F_MMI / d a(t,s)", "= kappa * ( delta(s; ref)  -  gamma^DEN(t,s) )", C.teal);
      TX(g, 470, 178, "two terms, opposite signs:", { "font-size": 14, fill: C.sub });
      var pos = TX(g, 470, 204, "+kappa on the reference state", { "font-size": 15, fill: C.teal, "font-weight": 700 });
      var neg = TX(g, 470, 228, "-kappa * gamma^DEN on all states", { "font-size": 15, fill: C.red, "font-weight": 700 });
      TX(g, 60, 280, "Example frame where the model wrongly prefers hyp \"UH M\":", { "font-size": 14, fill: C.sub });
      var states = ["S", "AH", "N", "T", "UH", "M"];
      var belief = [0.05, 0.08, 0.07, 0.10, 0.45, 0.25];
      var isRef = [0, 1, 2, 3, 0, 0];
      var rects = [], bars = [];
      for (var i = 0; i < 6; i++) {
        var x = 80 + i * 140;
        TX(g, x + 24, 316, states[i], { "font-size": 16, fill: C.ink, "font-weight": 700 });
        bars.push(S("rect", { x: x, y: 440, width: 48, height: 0, rx: 3, fill: isRef[i] ? C.teal : C.grey }, g));
      }
      TX(g, 40, 470, "teal = reference states (get +kappa)   grey = other states (get -kappa*belief)", { "font-size": 13, fill: C.dim });
      var gradTx = TX(g, 470, 256, "", { "font-size": 15, fill: C.ink, "font-weight": 700 });
      return {
        update: function (t) {
          var e = ease(clamp(t * 1.5, 0, 1));
          for (var i = 0; i < 6; i++) {
            var h = belief[i] * 220 * e;
            bars[i].setAttribute("height", h);
            bars[i].setAttribute("y", 440 - h);
          }
          var i2 = 4;
          var gv = lerp(0, -1, e);
          gradTx.textContent = "grad(UH) = kappa*(0 - " + belief[i2].toFixed(2) + ") = " + (gv * 0.1).toFixed(3);
        }
      };
    });

  /* ---- Scene 4: frame rejection ---- */
  step("Frame rejection: when the reference state is absent from the lattice, gamma^DEN = 0 and the gradient becomes a huge one-sided push. Drop those frames (2.5% of data).",
    "78% of rejected frames sit in silence/short intervals < 50 frames.",
    function (g) {
      TX(g, 40, 124, "Frame timeline (x = time, color = update size):", { "font-size": 15, fill: C.ink, "font-weight": 700 });
      var n = 60, x0 = 60, w = 13.4;
      var rej = [4, 5, 6, 31, 32, 55, 56, 57];
      var rects = [];
      for (var i = 0; i < n; i++) {
        var bad = rej.indexOf(i) >= 0;
        var h = bad ? 84 : 26 + 10 * Math.sin(i * 0.7);
        rects.push({ el: S("rect", { x: x0 + i * w, y: 250, width: 9, height: 0, rx: 2, fill: bad ? C.red : C.teal }, g), h: h, bad: bad });
      }
      TX(g, x0 + 5 * w, 236, "gamma^DEN = 0 frames:", { "font-size": 13, fill: C.red, "text-anchor": "middle" });
      arrow(g, x0 + 5 * w, 242, x0 + 5 * w, 252, C.red, 1.5);
      var b1 = box(g, 60, 372, 300, 96, "Before: 2.5% oversized frames", "one-sided +kappa, no cancellation", C.red);
      var b2 = box(g, 400, 372, 300, 96, "Fix: skip these frames", "recompute occupancy after rejection", C.teal);
      var b3 = box(g, 740, 372, 180, 96, "Result", "stable MMI", C.blue);
      var stat = TX(g, 60, 340, "", { "font-size": 15, fill: C.ink, "font-weight": 700 });
      return {
        update: function (t) {
          var e = ease(clamp(t * 1.3, 0, 1));
          for (var i = 0; i < n; i++) {
            var r = rects[i];
            var h = r.h * e;
            if (r.bad && t > 0.45) h = 26 * e * (1 - (t - 0.45) / 0.2);
            if (r.bad && t > 0.65) { h = 0; }
            r.el.setAttribute("height", Math.max(0, h));
            r.el.setAttribute("y", 250 - Math.max(0, h));
          }
          stat.textContent = t < 0.45 ? "rejected frames tower over the rest" : "after rejection: only normal frames remain";
          b2.setAttribute("opacity", t > 0.4 ? 1 : 0.35);
          b3.setAttribute("opacity", t > 0.65 ? 1 : 0.35);
        }
      };
    });

  /* ---- Scene 5: plain MMI overfits, MMI + FR keeps improving ---- */
  step("Without frame rejection, plain MMI overfits after ~2 iterations and WER climbs back up. With FR, the same objective keeps improving.",
    "Dev WER over training iterations (110h GMM-scale, Figure 1 pattern).",
    function (g) {
      var X0 = 90, Y0 = 420, W = 560, H = 250;
      var yMin = 20, yMax = 24;
      function px(i, n) { return X0 + (i / n) * W; }
      function py(v) { return Y0 - ((v - yMin) / (yMax - yMin)) * H; }
      S("line", { x1: X0, y1: Y0, x2: X0 + W, y2: Y0, stroke: C.line, "stroke-width": 1.5 }, g);
      S("line", { x1: X0, y1: Y0, x2: X0, y2: Y0 - H, stroke: C.line, "stroke-width": 1.5 }, g);
      for (var v = 20; v <= 24; v += 2) TX(g, X0 - 12, py(v) + 5, v + "%", { "font-size": 13, fill: C.dim, "text-anchor": "end" });
      TX(g, X0 + W / 2, Y0 + 34, "training iteration", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      TX(g, 30, Y0 - H / 2, "dev WER", { "font-size": 14, fill: C.dim, transform: "rotate(-90 30 " + (Y0 - H / 2) + ")" });
      var mmi = [23.9, 22.9, 22.6, 23.0, 23.4, 23.7];
      var fr = [23.9, 22.9, 22.5, 22.35, 22.3, 22.3];
      var n = 5;
      function poly(vals, col, dash) {
        var p = S("path", { d: "", fill: "none", stroke: col, "stroke-width": 3, "stroke-dasharray": dash || "" }, g);
        return p;
      }
      var pm = poly(mmi, C.red), pf = poly(fr, C.teal);
      TX(g, 700, 150, "plain MMI", { "font-size": 15, fill: C.red, "font-weight": 700 });
      TX(g, 700, 172, "peaks at iter 2, then degrades", { "font-size": 13, fill: C.sub });
      TX(g, 700, 210, "MMI + frame rejection", { "font-size": 15, fill: C.teal, "font-weight": 700 });
      TX(g, 700, 232, "keeps improving, then plateaus", { "font-size": 13, fill: C.sub });
      var mk = [];
      function dots(vals, col) { for (var i = 0; i <= n; i++) mk.push({ el: S("circle", { cx: px(i, n), cy: py(vals[i]), r: 4.5, fill: col }, g), i: i, vals: vals }); }
      dots(mmi, C.red); dots(fr, C.teal);
      return {
        update: function (t) {
          var f = ease(clamp(t * 1.2, 0, 1)) * n;
          function d(vals) {
            var s = "";
            for (var i = 0; i <= Math.floor(f); i++) s += (i ? " L" : "M") + px(i, n) + " " + py(vals[i]);
            var ip = Math.floor(f);
            if (ip < n) { var fr2 = f - ip; s += " L" + lerp(px(ip, n), px(ip + 1, n), fr2) + " " + lerp(py(vals[ip]), py(vals[ip + 1]), fr2); }
            return s;
          }
          pm.setAttribute("d", d(mmi));
          pf.setAttribute("d", d(fr));
          for (var k = 0; k < mk.length; k++) mk[k].el.setAttribute("opacity", mk[k].i <= f ? 1 : 0);
        }
      };
    });

  /* ---- Scene 6: headline result ---- */
  step("Headline: on 300h Switchboard, sequence training cuts Hub5'00 WER from 20.0% (CE) to 18.4% (sMBR) — all four criteria land within ~0.4%.",
    "Table 3: DNN acoustic models, 300h Switchboard, Hub5'00 / Hub5'01.",
    function (g) {
      var rows = [
        { name: "DNN + CE", h0: 20.0, h1: 19.8, col: C.grey },
        { name: "DNN + MMI", h0: 18.8, h1: 18.4, col: C.blue },
        { name: "DNN + MPE", h0: 18.5, h1: 18.2, col: C.purple },
        { name: "DNN + BMMI", h0: 18.7, h1: 18.3, col: C.orange },
        { name: "DNN + sMBR", h0: 18.4, h1: 18.0, col: C.teal }
      ];
      var X0 = 200, scale = 13, X1 = 560, yBase0 = 150, rowH = 58;
      TX(g, X0, 118, "Hub5'00 total WER (%)", { "font-size": 15, fill: C.ink, "font-weight": 700 });
      TX(g, X1, 118, "Hub5'01 total WER (%)", { "font-size": 15, fill: C.ink, "font-weight": 700 });
      var bars = [];
      for (var i = 0; i < rows.length; i++) {
        var y = yBase0 + i * rowH;
        TX(g, 40, y + 20, rows[i].name, { "font-size": 15, fill: C.ink, "font-weight": i === 4 ? 800 : 400 });
        var b0 = S("rect", { x: X0, y: y, width: 0, height: 26, rx: 4, fill: rows[i].col }, g);
        var t0 = TX(g, X0, y + 44, "", { "font-size": 14, fill: C.sub, "font-weight": 700 });
        var b1 = S("rect", { x: X1, y: y, width: 0, height: 26, rx: 4, fill: rows[i].col }, g);
        var t1 = TX(g, X1, y + 44, "", { "font-size": 14, fill: C.sub, "font-weight": 700 });
        bars.push({ b0: b0, b1: b1, t0: t0, t1: t1, r: rows[i] });
      }
      var note = TX(g, 40, 470, "sMBR: -1.6 pts on Hub5'00, -1.8 pts on Hub5'01 vs CE — same pipeline as frame CE.", { "font-size": 15, fill: C.ink, "font-weight": 700 });
      note.setAttribute("opacity", 0);
      var best = S("rect", { x: 34, y: yBase0 + 4 * rowH - 6, width: 890, height: 38, rx: 8, fill: "none", stroke: C.teal, "stroke-width": 2, opacity: 0 }, g);
      return {
        update: function (t) {
          var e = ease(clamp(t * 1.3, 0, 1));
          for (var i = 0; i < bars.length; i++) {
            var b = bars[i];
            b.b0.setAttribute("width", b.r.h0 * scale * e);
            b.b1.setAttribute("width", b.r.h1 * scale * e);
            b.t0.textContent = (b.r.h0 * (0.4 + 0.6 * e)).toFixed(1);
            b.t1.textContent = (b.r.h1 * (0.4 + 0.6 * e)).toFixed(1);
          }
          best.setAttribute("opacity", t > 0.7 ? 1 : 0);
          note.setAttribute("opacity", t > 0.7 ? 1 : 0);
        }
      };
    });

  var DUR = 2800, HOLD = 500;
  var TITLE = "Sequence-discriminative training of DNNs";
  var SUBTITLE = "Lattice-based sequence gradients on a frame-CE machine (Interspeech 2013)";

  function mount(el) {
    var root = document.createElement("div");
    root.setAttribute("style", "background:" + C.bg + ";border-radius:14px;overflow:hidden;font-family:system-ui,sans-serif;");
    el.appendChild(root);
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block" });
    root.appendChild(svg);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, TITLE, { "font-size": 31, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, SUBTITLE, { "font-size": 17, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 16, fill: C.dim });
    var indTx = TX(svg, 880, 522, "", { "font-size": 15, fill: C.dim, "text-anchor": "end" });
    var stage = S("g", {}, svg);

    function btn(label) {
      var b = document.createElement("button");
      b.textContent = label;
      b.setAttribute("style", "background:#131a22;color:#eef3f8;border:1px solid #27313d;border-radius:8px;padding:6px 14px;font:14px system-ui;cursor:pointer;margin-right:8px;");
      return b;
    }
    var bar = document.createElement("div");
    bar.setAttribute("style", "padding:10px 16px 4px;background:#0b0f14;");
    var bPrev = btn("Prev"), bPlay = btn("Pause"), bNext = btn("Next");
    bar.appendChild(bPrev); bar.appendChild(bPlay); bar.appendChild(bNext);
    root.appendChild(bar);
    var capDiv = document.createElement("div");
    capDiv.setAttribute("style", "padding:2px 16px 12px;background:#0b0f14;font:13px system-ui;color:" + C.sub + ";line-height:1.45;");
    root.appendChild(capDiv);

    var state = { idx: 0, t: 0, playing: true, cur: null };
    var m = /[?&]step=(\d+)/.exec((window.location && window.location.search) || "");
    if (m) { state.idx = clamp(parseInt(m[1], 10) - 1, 0, STEPS.length - 1); state.t = 1; state.playing = false; }
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) { state.t = 1; state.playing = false; }
    bPlay.textContent = state.playing ? "Pause" : "Play";

    function build() {
      while (stage.firstChild) stage.removeChild(stage.firstChild);
      state.cur = STEPS[state.idx].build(stage);
      footerTx.textContent = STEPS[state.idx].footer;
      capDiv.textContent = STEPS[state.idx].caption;
      indTx.textContent = (state.idx + 1) + " / " + STEPS.length;
    }
    bPrev.onclick = function () { state.idx = (state.idx - 1 + STEPS.length) % STEPS.length; state.t = 0; build(); };
    bNext.onclick = function () { state.idx = (state.idx + 1) % STEPS.length; state.t = 0; build(); };
    bPlay.onclick = function () { state.playing = !state.playing; bPlay.textContent = state.playing ? "Pause" : "Play"; };
    build();

    var last = null;
    function tick(ts) {
      if (last === null) last = ts;
      var dt = ts - last; last = ts;
      if (state.playing) {
        state.t += dt / DUR;
        if (state.t >= 1 + HOLD / DUR) { state.t = 0; state.idx = (state.idx + 1) % STEPS.length; build(); }
      }
      if (state.cur && state.cur.update) state.cur.update(clamp(state.t, 0, 1));
      if (window.requestAnimationFrame) window.requestAnimationFrame(tick);
    }
    if (window.requestAnimationFrame) window.requestAnimationFrame(tick);
  }

  window.PaperAnim = { mount: mount };
})();